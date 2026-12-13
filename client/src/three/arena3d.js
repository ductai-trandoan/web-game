// 3D Three.js Arena Renderer + Synced 2D Tactical HUD Overlay for Teamfight Craftic
// Features authentic 3D Minecraft voxel mobs, unique 3D per-mob VFX, beveled hex board,
// extended Minecraft island scenery, 3D carousel ring, camera presets, and exact 3D raycasting.

import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { COST_COLORS } from '../constants/hexGrid.js';
import { createMob3D, animateMob3D } from './mobModels3d.js';
import { createVFXSystem } from './vfx3d.js';

const HEX_RAD = 0.72;
const HEX_DX = Math.sqrt(3) * HEX_RAD; // ~1.247
const HEX_DZ = 1.5 * HEX_RAD; // ~1.08
const BOARD_Z_SHIFT = -0.58;
const BENCH_DX = 1.12;
const BENCH_Z = 4.92;
const BENCH_Y = 0.14;

const CAROUSEL_R = 3.55;
const CAROUSEL_Y = 0.35;

// Camera presets (target + spherical offsets)
const CAMERA_PRESETS = {
	tactical: { yaw: 0, pitch: 0.94, dist: 15.2, targetX: 0, targetY: 0.15, targetZ: 0.65 },
	closeup: { yaw: 0.18, pitch: 0.64, dist: 10.6, targetX: 0, targetY: 0.35, targetZ: 1.05 },
	topdown: { yaw: 0, pitch: 1.38, dist: 14.8, targetX: 0, targetY: 0.0, targetZ: 0.55 },
};

// Reusable scratch objects (zero allocations in render loop)
const _projVec = new THREE.Vector3();
const _ndc = new THREE.Vector2();
const _rayHit = new THREE.Vector3();
const _dragPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.15);

export function hexWorld(vr, c) {
	const stagger = vr % 2 === 1 ? 0.5 : 0;
	return {
		x: (c + 0.5 + stagger - 3.75) * HEX_DX,
		z: (vr - 3.5) * HEX_DZ + BOARD_Z_SHIFT,
	};
}

export function tileToWorld(tileX, tileZ, y = 0) {
	const vrFloat = 7.5 - tileZ;
	const stagger = 0.25 * (1 - Math.cos(Math.PI * vrFloat));
	return new THREE.Vector3(
		(tileX + stagger - 3.75) * HEX_DX,
		y,
		(vrFloat - 3.5) * HEX_DZ + BOARD_Z_SHIFT
	);
}

export function benchWorld(slot) {
	return {
		x: (slot - 4) * BENCH_DX,
		z: BENCH_Z,
	};
}

function detectSoftwareWebGL(renderer) {
	try {
		const gl = renderer.getContext();
		const dbg = gl.getExtension('WEBGL_debug_renderer_info');
		const info = dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : '';
		return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(String(info || ''));
	} catch (_) {
		return false;
	}
}

export function createArena3DRenderer() {
	let glContainer = null;
	let hudCanvas = null;
	let hudCtx = null;
	let renderer = null;
	let scene = null;
	let camera = null;
	let pmrem = null;
	let envRT = null;
	let vfx = null;
	let isSoftwareGl = false;
	let contextLost = false;
	let initialized = false;
	let lastInitError = '';
	let width = 860;
	let height = 620;

	const raycaster = new THREE.Raycaster();
	raycaster.layers.set(1);

	const tileHitMeshes = [];
	const tileVisuals = new Map(); // "vr_c" -> { mesh, rim, baseColor, isPlayer }
	const benchHitMeshes = [];
	const benchVisuals = []; // index 0..8 -> { mesh, rim }

	const boardGroup = new THREE.Group();
	const unitsGroup = new THREE.Group();
	const carouselGroup = new THREE.Group();
	let carouselRingGroup = null;
	let waterMesh = null;
	let waterGeoBaseY = null;
	const crystalMeshes = [];
	const cloudMeshes = [];
	const arenaTextures = [];

	function makeArenaTexture(kind, repeatX = 1, repeatY = 1) {
		const size = 128;
		const cv = document.createElement('canvas');
		cv.width = size;
		cv.height = size;
		const ctx = cv.getContext('2d');
		const step = 8;

		if (kind === 'player_a' || kind === 'player_b') {
			// Bright sunlit turquoise-prismarine / quartz hex tiles
			const base = kind === 'player_a' ? '#2c6f7a' : '#245d68';
			const hi = kind === 'player_a' ? '#3a8b96' : '#317682';
			const lo = kind === 'player_a' ? '#1f545e' : '#1b4750';
			ctx.fillStyle = base;
			ctx.fillRect(0, 0, size, size);
			for (let y = 0; y < size; y += step) {
				for (let x = 0; x < size; x += step) {
					const h = (x * 7 + y * 13) % 11;
					if (h === 0 || h === 5) ctx.fillStyle = hi;
					else if (h === 2 || h === 8) ctx.fillStyle = lo;
					else continue;
					ctx.fillRect(x, y, step, step);
				}
			}
			// Crisp carved stone bevel + subtle rune inlay
			ctx.strokeStyle = 'rgba(186, 250, 255, 0.28)';
			ctx.lineWidth = 4;
			ctx.strokeRect(6, 6, size - 12, size - 12);
			ctx.strokeStyle = 'rgba(125, 211, 252, 0.16)';
			ctx.lineWidth = 2;
			ctx.strokeRect(22, 22, size - 44, size - 44);
		} else if (kind === 'enemy_a' || kind === 'enemy_b') {
			// Rich royal sapphire-amethyst enemy hex tiles
			const base = kind === 'enemy_a' ? '#3a3466' : '#312b59';
			const hi = kind === 'enemy_a' ? '#4c4582' : '#403970';
			const lo = kind === 'enemy_a' ? '#28234a' : '#231e42';
			ctx.fillStyle = base;
			ctx.fillRect(0, 0, size, size);
			for (let y = 0; y < size; y += step) {
				for (let x = 0; x < size; x += step) {
					const h = (x * 11 + y * 7) % 11;
					if (h === 1 || h === 6) ctx.fillStyle = hi;
					else if (h === 3 || h === 9) ctx.fillStyle = lo;
					else continue;
					ctx.fillRect(x, y, step, step);
				}
			}
			ctx.strokeStyle = 'rgba(216, 180, 254, 0.24)';
			ctx.lineWidth = 4;
			ctx.strokeRect(6, 6, size - 12, size - 12);
			ctx.strokeStyle = 'rgba(167, 139, 250, 0.15)';
			ctx.lineWidth = 2;
			ctx.strokeRect(22, 22, size - 44, size - 44);
		} else if (kind === 'bench_wood') {
			// Warm Minecraft polished oak plank pedestals
			ctx.fillStyle = '#9c6e3b';
			ctx.fillRect(0, 0, size, size);
			for (let y = 0; y < size; y += 32) {
				ctx.fillStyle = '#7c5328';
				ctx.fillRect(0, y, size, 3);
				ctx.fillStyle = '#b4834b';
				ctx.fillRect(0, y + 3, size, 4);
				for (let x = 0; x < size; x += 8) {
					if (((x + y) * 5) % 16 === 0) {
						ctx.fillStyle = '#8b5e30';
						ctx.fillRect(x, y + 8, 16, 6);
					}
				}
			}
			ctx.strokeStyle = '#f5c451';
			ctx.lineWidth = 6;
			ctx.strokeRect(3, 3, size - 6, size - 6);
		} else if (kind === 'mc_grass') {
			// Vibrant sunlit Minecraft grass block top
			ctx.fillStyle = '#4aa83b';
			ctx.fillRect(0, 0, size, size);
			for (let y = 0; y < size; y += 8) {
				for (let x = 0; x < size; x += 8) {
					const n = (x * 13 + y * 17) % 9;
					if (n === 0 || n === 4) ctx.fillStyle = '#5ec44b';
					else if (n === 2 || n === 7) ctx.fillStyle = '#388a2c';
					else if (n === 6) ctx.fillStyle = '#73d65c';
					else continue;
					ctx.fillRect(x, y, 8, 8);
				}
			}
		} else if (kind === 'mc_stonebrick') {
			// Crisp Minecraft stone brick masonry
			ctx.fillStyle = '#64748b';
			ctx.fillRect(0, 0, size, size);
			for (let row = 0; row < 4; row++) {
				const y = row * 32;
				const off = (row % 2) * 32;
				for (let col = -1; col < 3; col++) {
					const x = col * 64 + off;
					ctx.fillStyle = (row + col) % 2 === 0 ? '#73859c' : '#5b6c82';
					ctx.fillRect(x + 2, y + 2, 60, 28);
					ctx.fillStyle = '#889bb3';
					ctx.fillRect(x + 2, y + 2, 60, 4);
					ctx.fillStyle = '#3b4757';
					ctx.fillRect(x, y, 64, 2);
					ctx.fillRect(x, y, 2, 32);
				}
			}
		} else if (kind === 'mc_water') {
			// Sunlit sparkling turquoise Minecraft ocean
			ctx.fillStyle = '#1888b8';
			ctx.fillRect(0, 0, size, size);
			for (let y = 0; y < size; y += 8) {
				for (let x = 0; x < size; x += 8) {
					const n = (x * 9 + y * 15) % 10;
					if (n === 0 || n === 5) ctx.fillStyle = '#25a7d9';
					else if (n === 2) ctx.fillStyle = '#67e8f9';
					else if (n === 7) ctx.fillStyle = '#0e6d99';
					else continue;
					ctx.fillRect(x, y, 8, 8);
				}
			}
		} else if (kind === 'sky_dome') {
			const grad = ctx.createLinearGradient(0, 0, 0, size);
			grad.addColorStop(0.0, '#0ea5e9');
			grad.addColorStop(0.36, '#38bdf8');
			grad.addColorStop(0.58, '#93e1ff');
			grad.addColorStop(0.75, '#fde68a');
			grad.addColorStop(1.0, '#1e4d7b');
			ctx.fillStyle = grad;
			ctx.fillRect(0, 0, size, size);
		}

		const tex = new THREE.CanvasTexture(cv);
		tex.colorSpace = THREE.SRGBColorSpace;
		if (kind !== 'sky_dome') {
			tex.wrapS = THREE.RepeatWrapping;
			tex.wrapT = THREE.RepeatWrapping;
			tex.repeat.set(repeatX, repeatY);
			tex.magFilter = THREE.NearestFilter;
			tex.minFilter = THREE.LinearMipmapLinearFilter;
			if (renderer) {
				tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
			}
		}
		arenaTextures.push(tex);
		return tex;
	}

	// Keyed 3D mob cache: key -> { root, sig, champId, star, hitMesh, wx, wy, wz, yaw, topY }
	const mobPool = new Map();
	const unitAnim = new Map();
	const imgCache = new Map();

	let lastFrameTime = performance.now();
	let smoothCarouselAngle = 0;
	let lastServerCarouselKey = '';

	// Camera state (damped lerp)
	const camTarget = { ...CAMERA_PRESETS.tactical };
	const camCurr = { ...CAMERA_PRESETS.tactical };

	// Last-rendered interactive lookup maps for 3D raycasting
	const combatUnitById = new Map();
	const carouselEntryByIndex = new Map();
	const activeCombatHitMeshes = [];
	const activeCarouselHitMeshes = [];

	function getImg(src) {
		if (!src) return null;
		let img = imgCache.get(src);
		if (!img) {
			img = new Image();
			img.src = src;
			imgCache.set(src, img);
		}
		return img.complete && img.naturalWidth > 0 ? img : null;
	}

	function preloadManifest(m) {
		if (!m) return;
		const urls = new Set([
			...Object.values(m.mobs || {}),
			...Object.values(m.traits || {}),
			...Object.values(m.items || {}).map((x) => x.src),
		]);
		for (const u of urls) getImg(u);
	}

	function getAnim(uid, wx = 0, wz = 0) {
		let a = unitAnim.get(uid);
		if (!a) {
			a = {
				rx: wx,
				rz: wz,
				fromX: wx,
				fromZ: wz,
				srvX: wx,
				srvZ: wz,
				moveT: 1,
				moveDur: 0.06,
				yaw: 0,
				targetYaw: 0,
				yawInitialized: false,
				actionTargetYaw: 0,
				actionFaceLockT: 0,
				isRanged: false,
				moving: false,
				walkBlend: 0,
				lungeT: 0,
				castT: 0,
				hitFlashT: 0,
				shakeT: 0,
				phase: Math.random() * Math.PI * 2,
			};
			unitAnim.set(uid, a);
		}
		return a;
	}

	function buildEnvironment() {
		// Bright sunlit sky-island horizon & atmospheric fog
		scene.background = new THREE.Color(0x56b9eb);
		scene.fog = new THREE.FogExp2(0x6ec7f0, 0.0072);

		// Radiant sky gradient dome
		const skyTex = makeArenaTexture('sky_dome');
		const skyGeo = new THREE.SphereGeometry(72, 24, 16);
		const skyMat = new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false, depthWrite: false });
		const skyDome = new THREE.Mesh(skyGeo, skyMat);
		scene.add(skyDome);

		// Floating blocky Minecraft clouds drifting gently overhead
		const cloudMat = new THREE.MeshStandardMaterial({
			color: 0xffffff,
			emissive: 0xe0f2fe,
			emissiveIntensity: 0.35,
			roughness: 0.9,
			fog: false,
		});
		const cloudDefs = [
			[-22, 12.5, -24, 6.4, 0.7, 3.0],
			[4, 14.0, -28, 8.2, 0.8, 3.4],
			[24, 11.8, -20, 5.8, 0.7, 2.8],
			[-18, 13.2, -10, 4.8, 0.65, 2.4],
			[21, 13.6, -8, 5.4, 0.65, 2.6],
		];
		for (const [cx, cy, cz, cw, ch, cd] of cloudDefs) {
			const cloud = new THREE.Mesh(new THREE.BoxGeometry(cw, ch, cd), cloudMat);
			cloud.position.set(cx, cy, cz);
			cloud.userData.baseX = cx;
			cloud.userData.speed = 0.25 + (Math.abs(cx) % 3) * 0.12;
			scene.add(cloud);
			cloudMeshes.push(cloud);
		}

		// Crisp HD 3-point sunlit studio + sky lighting
		const hemi = new THREE.HemisphereLight(0xe0f7ff, 0x3b7a4a, 1.18);
		scene.add(hemi);

		const keyLight = new THREE.DirectionalLight(0xfff5db, 1.85);
		keyLight.position.set(9, 18, 11);
		if (!isSoftwareGl) {
			keyLight.castShadow = true;
			keyLight.shadow.mapSize.set(2048, 2048);
			keyLight.shadow.camera.near = 2;
			keyLight.shadow.camera.far = 42;
			keyLight.shadow.camera.left = -11;
			keyLight.shadow.camera.right = 11;
			keyLight.shadow.camera.top = 11;
			keyLight.shadow.camera.bottom = -11;
			keyLight.shadow.bias = -0.0003;
			keyLight.shadow.normalBias = 0.02;
		}
		scene.add(keyLight);

		const rimLight = new THREE.DirectionalLight(0x7dd3fc, 0.85);
		rimLight.position.set(-11, 10, -12);
		scene.add(rimLight);

		const warmAccent = new THREE.PointLight(0xfde68a, 0.9, 20);
		warmAccent.position.set(0, 4.0, 6.2);
		scene.add(warmAccent);

		// Sunlit sparkling turquoise ocean plane surrounding the island
		const waterTex = makeArenaTexture('mc_water', 18, 18);
		const waterGeo = new THREE.PlaneGeometry(110, 110, 26, 26);
		waterGeo.rotateX(-Math.PI / 2);
		const posAttr = waterGeo.attributes.position;
		waterGeoBaseY = new Float32Array(posAttr.count);
		for (let i = 0; i < posAttr.count; i++) waterGeoBaseY[i] = posAttr.getY(i);
		const waterMat = new THREE.MeshStandardMaterial({
			map: waterTex,
			color: 0xffffff,
			roughness: 0.22,
			metalness: 0.18,
		});
		waterMesh = new THREE.Mesh(waterGeo, waterMat);
		waterMesh.position.y = -0.95;
		waterMesh.receiveShadow = !isSoftwareGl;
		scene.add(waterMesh);

		// Subtle bright ocean foam rim hugging the island cliffs
		const foamMat = new THREE.MeshBasicMaterial({ color: 0xe0f7ff, transparent: true, opacity: 0.55 });
		const foamRing = new THREE.Mesh(new THREE.BoxGeometry(17.4, 0.04, 16.4), foamMat);
		foamRing.position.set(0, -0.88, 0.35);
		scene.add(foamRing);

		// Textured Minecraft block materials for the tiered island arena
		const stoneTex = makeArenaTexture('mc_stonebrick', 6, 1);
		const grassTex = makeArenaTexture('mc_grass', 7, 7);
		const stoneMat = new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.78, metalness: 0.08 });
		const deepslateMat = new THREE.MeshStandardMaterial({ color: 0x263448, roughness: 0.72, metalness: 0.15 });
		const grassMat = new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.85, metalness: 0.02 });
		const goldTrimMat = new THREE.MeshStandardMaterial({
			color: 0xf5c451,
			emissive: 0x92400e,
			emissiveIntensity: 0.25,
			roughness: 0.28,
			metalness: 0.72,
		});
		const lanternMat = new THREE.MeshStandardMaterial({
			color: 0xa5f3fc,
			emissive: 0x22d3ee,
			emissiveIntensity: 1.05,
			roughness: 0.2,
		});
		const torchMat = new THREE.MeshStandardMaterial({
			color: 0xfef08a,
			emissive: 0xf59e0b,
			emissiveIntensity: 1.1,
			roughness: 0.22,
		});

		const baseSlab = new THREE.Mesh(new THREE.BoxGeometry(13.2, 0.78, 12.6), deepslateMat);
		baseSlab.position.set(0, -0.46, 0.35);
		baseSlab.receiveShadow = !isSoftwareGl;
		scene.add(baseSlab);

		const lowerIsland = new THREE.Mesh(new THREE.BoxGeometry(16.6, 0.72, 15.6), stoneMat);
		lowerIsland.position.set(0, -0.92, 0.35);
		lowerIsland.receiveShadow = !isSoftwareGl;
		scene.add(lowerIsland);

		const grassBorder = new THREE.Mesh(new THREE.BoxGeometry(15.2, 0.18, 14.2), grassMat);
		grassBorder.position.set(0, -0.52, 0.35);
		grassBorder.receiveShadow = !isSoftwareGl;
		scene.add(grassBorder);

		// Vibrant Golden Arena Frame + Luminous Center Territory Divider!
		const frameN = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.14, 0.18), goldTrimMat);
		frameN.position.set(0, -0.01, -5.25);
		scene.add(frameN);
		const frameS = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.14, 0.18), goldTrimMat);
		frameS.position.set(0, -0.01, 5.75);
		scene.add(frameS);
		for (const sx of [-5.65, 5.65]) {
			const frameSide = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 11.18), goldTrimMat);
			frameSide.position.set(sx, -0.01, 0.25);
			scene.add(frameSide);
		}
		// Glowing territory battle line between enemy (top 4 rows) & player (bottom 4 rows)
		const dividerMat = new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.78 });
		const dividerLine = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.04, 0.07), dividerMat);
		dividerLine.position.set(0, 0.08, BOARD_Z_SHIFT);
		scene.add(dividerLine);

		// Four Minecraft Beacon Obelisks with glowing Sea Lanterns / Glowstone at arena corners
		const cornerCoords = [
			[-6.1, -5.3],
			[6.1, -5.3],
			[-6.1, 5.6],
			[6.1, 5.6],
		];
		for (const [cx, cz] of cornerCoords) {
			const pillar = new THREE.Group();
			const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.72, 1.15), stoneMat);
			plinth.position.y = 0.15;
			pillar.add(plinth);
			const col = new THREE.Mesh(new THREE.BoxGeometry(0.72, 1.62, 0.72), stoneMat);
			col.position.y = 1.2;
			col.castShadow = !isSoftwareGl;
			pillar.add(col);
			const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.58, 0.58), cz < 0 ? lanternMat : torchMat);
			lamp.position.y = 2.26;
			pillar.add(lamp);
			const cap = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.2, 0.82), goldTrimMat);
			cap.position.y = 2.64;
			pillar.add(cap);
			pillar.position.set(cx, -0.2, cz);
			scene.add(pillar);
		}

		// Lush Oak & Cherry Blossom Minecraft Voxel Trees + Wildflowers!
		const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6e4726, roughness: 0.88 });
		const cherryTrunkMat = new THREE.MeshStandardMaterial({ color: 0x45242d, roughness: 0.88 });
		const oakLeafMat = new THREE.MeshStandardMaterial({ color: 0x3da83e, roughness: 0.78 });
		const cherryLeafMat = new THREE.MeshStandardMaterial({
			color: 0xf9a8d4,
			emissive: 0xec4899,
			emissiveIntensity: 0.12,
			roughness: 0.75,
		});
		const crystalMat = new THREE.MeshStandardMaterial({
			color: 0xc084fc,
			emissive: 0x9333ea,
			emissiveIntensity: 0.65,
			roughness: 0.18,
			metalness: 0.35,
		});

		const treeSpots = [
			[-8.4, -4.6, 1.12, true],
			[-9.3, 0.5, 0.96, false],
			[-8.6, 4.9, 1.02, false],
			[8.6, -4.2, 1.08, true],
			[9.4, 1.2, 0.94, false],
			[8.4, 5.1, 1.06, true],
			[-4.2, -7.9, 1.15, false],
			[4.5, -7.7, 1.12, true],
		];
		for (const [tx, tz, sc, isCherry] of treeSpots) {
			const rock = new THREE.Mesh(new THREE.BoxGeometry(2.2 * sc, 0.68, 2.2 * sc), stoneMat);
			rock.position.set(tx, -0.82, tz);
			scene.add(rock);
			const topG = new THREE.Mesh(new THREE.BoxGeometry(2.0 * sc, 0.18, 2.0 * sc), grassMat);
			topG.position.set(tx, -0.44, tz);
			scene.add(topG);

			const trunk = new THREE.Mesh(new THREE.BoxGeometry(0.42 * sc, 1.38 * sc, 0.42 * sc), isCherry ? cherryTrunkMat : trunkMat);
			trunk.position.set(tx, 0.26 * sc, tz);
			trunk.castShadow = !isSoftwareGl;
			scene.add(trunk);

			const lMat = isCherry ? cherryLeafMat : oakLeafMat;
			const crown1 = new THREE.Mesh(new THREE.BoxGeometry(1.52 * sc, 0.74 * sc, 1.52 * sc), lMat);
			crown1.position.set(tx, 1.18 * sc, tz);
			crown1.castShadow = !isSoftwareGl;
			scene.add(crown1);
			const crown2 = new THREE.Mesh(new THREE.BoxGeometry(0.98 * sc, 0.58 * sc, 0.98 * sc), lMat);
			crown2.position.set(tx, 1.76 * sc, tz);
			scene.add(crown2);
		}

		// Vibrant Minecraft wildflowers dotting the grass rim
		const poppyMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e });
		const dandelionMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
		const orchidMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
		const flowerMats = [poppyMat, dandelionMat, orchidMat];
		const flowerSpots = [
			[-6.8, -2.2], [-7.0, 1.8], [-6.6, 3.6], [6.8, -2.5], [7.1, 0.9], [6.7, 3.4],
			[-2.8, -6.2], [2.8, -6.2], [-3.4, 6.5], [3.6, 6.5],
		];
		flowerSpots.forEach(([fx, fz], idx) => {
			const fl = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 0.16), flowerMats[idx % flowerMats.length]);
			fl.position.set(fx, -0.32, fz);
			scene.add(fl);
		});

		// Floating amethyst rune crystals near the back edge
		const crystalSpots = [
			[-6.8, -7.2],
			[0, -8.1],
			[6.8, -7.2],
		];
		for (const [cx, cz] of crystalSpots) {
			const c = new THREE.Mesh(new THREE.OctahedronGeometry(0.52, 0), crystalMat);
			c.position.set(cx, 1.25, cz);
			c.scale.set(0.85, 1.6, 0.85);
			scene.add(c);
			crystalMeshes.push(c);
		}
	}

	function buildHexBoardAndBench() {
		const tileGeo = new THREE.CylinderGeometry(HEX_RAD * 0.94, HEX_RAD * 0.98, 0.16, 6);
		const rimGeo = new THREE.RingGeometry(HEX_RAD * 0.84, HEX_RAD * 0.96, 6);
		rimGeo.rotateX(-Math.PI / 2);
		rimGeo.rotateY(Math.PI / 6);

		const hitGeo = new THREE.CylinderGeometry(HEX_RAD * 0.97, HEX_RAD * 0.97, 0.18, 6);
		const invisMat = new THREE.MeshBasicMaterial({ visible: false });

		const texPlayerA = makeArenaTexture('player_a', 1, 1);
		const texPlayerB = makeArenaTexture('player_b', 1, 1);
		const texEnemyA = makeArenaTexture('enemy_a', 1, 1);
		const texEnemyB = makeArenaTexture('enemy_b', 1, 1);
		const texBench = makeArenaTexture('bench_wood', 1, 1);

		for (let vr = 0; vr < 8; vr++) {
			const row = 7 - vr;
			const isPlayer = vr >= 4;
			for (let c = 0; c < 7; c++) {
				const { x, z } = hexWorld(vr, c);
				const checker = (vr + c) % 2 === 0;
				const tileTex = isPlayer ? (checker ? texPlayerA : texPlayerB) : (checker ? texEnemyA : texEnemyB);
				const baseTint = 0xffffff;
				const baseRim = isPlayer ? 0x5eead4 : 0xa78bfa;

				const mat = new THREE.MeshStandardMaterial({
					map: tileTex,
					color: baseTint,
					roughness: 0.58,
					metalness: 0.14,
					emissive: isPlayer ? 0x0b2a30 : 0x161130,
					emissiveIntensity: 0.18,
				});
				const mesh = new THREE.Mesh(tileGeo, mat);
				mesh.position.set(x, 0.0, z);
				mesh.receiveShadow = !isSoftwareGl;
				boardGroup.add(mesh);

				const rimMat = new THREE.MeshBasicMaterial({
					color: baseRim,
					transparent: true,
					opacity: isPlayer ? 0.85 : 0.72,
					side: THREE.DoubleSide,
				});
				const rim = new THREE.Mesh(rimGeo, rimMat);
				rim.position.set(x, 0.085, z);
				boardGroup.add(rim);

				const hit = new THREE.Mesh(hitGeo, invisMat);
				hit.position.set(x, 0.02, z);
				hit.layers.set(1);
				hit.userData = { kind: 'tile', area: 'board', visualRow: vr, row, col: c };
				boardGroup.add(hit);
				tileHitMeshes.push(hit);

				tileVisuals.set(`${vr}_${c}`, {
					mesh,
					rim,
					baseColor: baseTint,
					baseEmissive: isPlayer ? 0x0b2a30 : 0x161130,
					baseEmissiveIntensity: 0.18,
					baseRimColor: baseRim,
					isPlayer,
					row,
					col: c,
				});
			}
		}

		// 9 Warm Carved Oak Bench Pedestals with Golden Trim
		const benchGeo = new THREE.BoxGeometry(0.98, 0.18, 0.92);
		const benchRimGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(1.01, 0.19, 0.95));
		const benchHitGeo = new THREE.BoxGeometry(1.06, 0.24, 1.05);

		for (let slot = 0; slot < 9; slot++) {
			const { x, z } = benchWorld(slot);
			const baseCol = slot % 2 === 0 ? 0xffffff : 0xeae0d0;
			const mat = new THREE.MeshStandardMaterial({
				map: texBench,
				color: baseCol,
				roughness: 0.62,
				metalness: 0.15,
				emissive: 0x000000,
				emissiveIntensity: 0,
			});
			const mesh = new THREE.Mesh(benchGeo, mat);
			mesh.position.set(x, BENCH_Y - 0.08, z);
			mesh.receiveShadow = !isSoftwareGl;
			boardGroup.add(mesh);

			const rimMat = new THREE.LineBasicMaterial({ color: 0xf5c451 });
			const rim = new THREE.LineSegments(benchRimGeo, rimMat);
			rim.position.set(x, BENCH_Y - 0.08, z);
			boardGroup.add(rim);

			const hit = new THREE.Mesh(benchHitGeo, invisMat);
			hit.position.set(x, BENCH_Y - 0.04, z);
			hit.layers.set(1);
			hit.userData = { kind: 'bench', area: 'bench', slot };
			boardGroup.add(hit);
			benchHitMeshes.push(hit);

			benchVisuals.push({ mesh, rim, baseColor: baseCol });
		}

		scene.add(boardGroup);
		scene.add(unitsGroup);
	}

	function buildCarousel() {
		carouselGroup.visible = false;
		const podiumMat = new THREE.MeshStandardMaterial({
			color: 0x1c2b40,
			roughness: 0.5,
			metalness: 0.4,
		});
		const goldMat = new THREE.MeshStandardMaterial({
			color: 0xf5c451,
			emissive: 0x7a5512,
			emissiveIntensity: 0.35,
			roughness: 0.3,
			metalness: 0.72,
		});
		const ringMesh = new THREE.Mesh(new THREE.TorusGeometry(CAROUSEL_R, 0.16, 10, 48), goldMat);
		ringMesh.rotation.x = Math.PI / 2;
		ringMesh.position.y = CAROUSEL_Y - 0.08;
		carouselGroup.add(ringMesh);

		const centerHub = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.75, 0.42, 8), podiumMat);
		centerHub.position.y = 0.2;
		carouselGroup.add(centerHub);

		const centerCrystal = new THREE.Mesh(
			new THREE.OctahedronGeometry(0.62, 0),
			new THREE.MeshStandardMaterial({
				color: 0x38bdf8,
				emissive: 0x0ea5e9,
				emissiveIntensity: 0.65,
				roughness: 0.18,
				metalness: 0.35,
			})
		);
		centerCrystal.position.y = 1.25;
		centerCrystal.userData.isHubCrystal = true;
		carouselGroup.add(centerCrystal);

		carouselRingGroup = new THREE.Group();
		carouselGroup.add(carouselRingGroup);
		scene.add(carouselGroup);
	}

	function getCarouselAngle(carousel, dt = 0) {
		if (!carousel) return 0;
		const key = `${carousel.number}_${carousel.label}`;
		if (key !== lastServerCarouselKey) {
			lastServerCarouselKey = key;
			smoothCarouselAngle = carousel.angleOffset || 0;
		} else {
			if (dt > 0) smoothCarouselAngle += 0.55 * dt;
			const serverAngle = carousel.angleOffset || 0;
			let diff = serverAngle - smoothCarouselAngle;
			while (diff > Math.PI) diff -= Math.PI * 2;
			while (diff < -Math.PI) diff += Math.PI * 2;
			if (Math.abs(diff) > 0.35) smoothCarouselAngle = serverAngle;
			else smoothCarouselAngle += diff * Math.min(1, (dt || 0.016) * 8);
		}
		return smoothCarouselAngle;
	}

	function attach(containerEl, hudEl) {
		if (initialized) return true;
		glContainer = containerEl;
		hudCanvas = hudEl;
		hudCtx = hudEl ? hudEl.getContext('2d') : null;

		try {
			// Try high-quality hardware WebGL first, then gracefully retry with safe compatibility flags
			try {
				renderer = new THREE.WebGLRenderer({
					antialias: true,
					alpha: false,
					powerPreference: 'high-performance',
				});
			} catch (_) {
				renderer = new THREE.WebGLRenderer({
					antialias: false,
					alpha: false,
					powerPreference: 'default',
					failIfMajorPerformanceCaveat: false,
				});
			}
			isSoftwareGl = detectSoftwareWebGL(renderer);
			if (isSoftwareGl) {
				// Re-create without AA on software WebGL for crisp speed
				renderer.dispose();
				renderer = new THREE.WebGLRenderer({
					antialias: false,
					alpha: false,
					powerPreference: 'default',
					failIfMajorPerformanceCaveat: false,
				});
			}
			renderer.outputColorSpace = THREE.SRGBColorSpace;
			renderer.toneMapping = THREE.ACESFilmicToneMapping;
			renderer.toneMappingExposure = 1.18;
			renderer.shadowMap.enabled = !isSoftwareGl;
			if (!isSoftwareGl) renderer.shadowMap.type = THREE.PCFSoftShadowMap;
			renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));

			const canvas = renderer.domElement;
			canvas.style.width = '100%';
			canvas.style.height = '100%';
			canvas.style.display = 'block';
			canvas.addEventListener('webglcontextlost', (e) => {
				e.preventDefault();
				contextLost = true;
			});
			canvas.addEventListener('webglcontextrestored', () => {
				contextLost = false;
			});

			glContainer.innerHTML = '';
			glContainer.appendChild(canvas);

			scene = new THREE.Scene();
			camera = new THREE.PerspectiveCamera(42, 860 / 620, 0.5, 160);

			// Environment reflections via RoomEnvironment (isolated so older GPU drivers never abort 3D!)
			try {
				pmrem = new THREE.PMREMGenerator(renderer);
				envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
				scene.environment = envRT.texture;
				scene.environmentIntensity = 0.78;
			} catch (envErr) {
				console.warn('[Arena3D] RoomEnvironment skipped:', envErr);
			}

			buildEnvironment();
			buildHexBoardAndBench();
			buildCarousel();
			vfx = createVFXSystem(scene, tileToWorld);

			resize();
			updateCamera(1);
			lastInitError = '';
			initialized = true;
			return true;
		} catch (err) {
			lastInitError = err?.message || String(err || 'WebGL unavailable');
			console.warn('[Arena3D] WebGL initialization failed, falling back to 2D:', err);
			if (renderer) {
				try {
					renderer.dispose();
				} catch (_) {}
				renderer = null;
			}
			return false;
		}
	}

	function resize() {
		if (!glContainer || !renderer || !camera) return;
		const rect = glContainer.getBoundingClientRect();
		const w = Math.max(240, Math.round(rect.width || 860));
		const h = Math.max(200, Math.round(rect.height || 620));
		if (w === width && h === height && hudCanvas && hudCanvas.width > 0) return;
		width = w;
		height = h;
		renderer.setSize(w, h, false);
		camera.aspect = w / h;
		camera.updateProjectionMatrix();

		if (hudCanvas) {
			const dpr = isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);
			hudCanvas.width = Math.round(w * dpr);
			hudCanvas.height = Math.round(h * dpr);
			if (hudCtx) hudCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
		}
	}

	function updateCamera(dt) {
		if (!camera) return;
		const k = Math.min(1, dt * 8.5);
		camCurr.yaw += (camTarget.yaw - camCurr.yaw) * k;
		camCurr.pitch += (camTarget.pitch - camCurr.pitch) * k;
		camCurr.dist += (camTarget.dist - camCurr.dist) * k;
		camCurr.targetX += (camTarget.targetX - camCurr.targetX) * k;
		camCurr.targetY += (camTarget.targetY - camCurr.targetY) * k;
		camCurr.targetZ += (camTarget.targetZ - camCurr.targetZ) * k;

		const horiz = Math.cos(camCurr.pitch) * camCurr.dist;
		const y = Math.sin(camCurr.pitch) * camCurr.dist;
		camera.position.set(
			camCurr.targetX + Math.sin(camCurr.yaw) * horiz,
			camCurr.targetY + y,
			camCurr.targetZ + Math.cos(camCurr.yaw) * horiz
		);
		camera.lookAt(camCurr.targetX, camCurr.targetY, camCurr.targetZ);
	}

	function setCameraPreset(presetName) {
		const p = CAMERA_PRESETS[presetName] || CAMERA_PRESETS.tactical;
		Object.assign(camTarget, p);
	}

	function resetCamera() {
		setCameraPreset('tactical');
	}

	function orbitCamera(dx, dy) {
		camTarget.yaw = Math.max(-0.95, Math.min(0.95, camTarget.yaw - dx * 0.0055));
		camTarget.pitch = Math.max(0.45, Math.min(1.42, camTarget.pitch + dy * 0.0045));
	}

	function zoomCamera(deltaY) {
		camTarget.dist = Math.max(8.5, Math.min(20.5, camTarget.dist + deltaY * 0.009));
	}

	function setRayFromClient(clientX, clientY) {
		if (!glContainer || !camera) return false;
		const rect = glContainer.getBoundingClientRect();
		if (rect.width <= 0 || rect.height <= 0) return false;
		_ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
		_ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
		raycaster.setFromCamera(_ndc, camera);
		return true;
	}

	function hitTestBoardOrBenchClient(clientX, clientY) {
		if (!setRayFromClient(clientX, clientY)) return null;
		const hits = raycaster.intersectObjects([...tileHitMeshes, ...benchHitMeshes], false);
		if (!hits.length) return null;
		const ud = hits[0].object.userData;
		if (ud.kind === 'tile') {
			return { area: 'board', visualRow: ud.visualRow, row: ud.row, col: ud.col };
		}
		if (ud.kind === 'bench') {
			return { area: 'bench', slot: ud.slot };
		}
		return null;
	}

	function hitTestDropClient(clientX, clientY) {
		if (!setRayFromClient(clientX, clientY)) return null;
		const hits = raycaster.intersectObjects([...tileHitMeshes, ...benchHitMeshes], false);
		if (hits.length) {
			const ud = hits[0].object.userData;
			if (ud.kind === 'tile' && ud.row >= 0 && ud.row < 4) {
				return { area: 'board', row: ud.row, col: ud.col };
			}
			if (ud.kind === 'bench') {
				return { area: 'bench', slot: ud.slot };
			}
		}
		// Fallback to nearest player tile/bench slot on drag plane for forgiving drops
		if (raycaster.ray.intersectPlane(_dragPlane, _rayHit)) {
			let best = null;
			let bestD = 1.15;
			for (let vr = 4; vr < 8; vr++) {
				for (let c = 0; c < 7; c++) {
					const hw = hexWorld(vr, c);
					const d = Math.hypot(_rayHit.x - hw.x, _rayHit.z - hw.z);
					if (d < bestD) {
						bestD = d;
						best = { area: 'board', row: 7 - vr, col: c };
					}
				}
			}
			if (best) return best;
			if (Math.abs(_rayHit.z - BENCH_Z) <= 0.95) {
				const slot = Math.round(_rayHit.x / BENCH_DX + 4);
				if (slot >= 0 && slot < 9) return { area: 'bench', slot };
			}
		}
		return null;
	}

	function projectDragClient(clientX, clientY) {
		if (!setRayFromClient(clientX, clientY)) return null;
		if (raycaster.ray.intersectPlane(_dragPlane, _rayHit)) {
			return { wx: _rayHit.x, wz: _rayHit.z };
		}
		return null;
	}

	function findCombatUnitAtClient(state, clientX, clientY, ownOnly = false) {
		if (!state || state.phase !== 'COMBAT' || !state.combat) return null;
		if (!setRayFromClient(clientX, clientY)) return null;
		const hits = raycaster.intersectObjects(activeCombatHitMeshes, false);
		for (const h of hits) {
			const uid = h.object.userData?.unitId;
			const u = combatUnitById.get(uid);
			if (u && (!ownOnly || u.isHome)) return u;
		}
		// Fallback: screen-space proximity to projected unit centers
		const rect = glContainer.getBoundingClientRect();
		const px = clientX - rect.left;
		const py = clientY - rect.top;
		let best = null;
		let bestD = 38;
		const pool = ownOnly ? state.combat.homeUnits : [...state.combat.homeUnits, ...state.combat.awayUnits];
		for (const u of pool) {
			if (!u.alive) continue;
			const entry = mobPool.get(`combat_${u.id}`);
			if (!entry) continue;
			const pt = projectToHud(entry.wx, 0.55, entry.wz);
			if (!pt.visible) continue;
			const d = Math.hypot(px - pt.x, py - pt.y);
			if (d < bestD) {
				bestD = d;
				best = u;
			}
		}
		return best;
	}

	function hitTestCarouselClient(state, clientX, clientY) {
		if (!state || state.phase !== 'CAROUSEL' || !state.carousel) return null;
		if (!setRayFromClient(clientX, clientY)) return null;
		const hits = raycaster.intersectObjects(activeCarouselHitMeshes, false);
		if (hits.length) {
			const idx = hits[0].object.userData?.carouselIndex;
			return carouselEntryByIndex.get(idx) || null;
		}
		const rect = glContainer.getBoundingClientRect();
		const px = clientX - rect.left;
		const py = clientY - rect.top;
		let best = null;
		let bestD = 44;
		for (const [idx, entry] of carouselEntryByIndex.entries()) {
			const m = mobPool.get(`carousel_${idx}`);
			if (!m) continue;
			const pt = projectToHud(m.wx, CAROUSEL_Y + 0.55, m.wz);
			if (!pt.visible) continue;
			const d = Math.hypot(px - pt.x, py - pt.y);
			if (d < bestD) {
				bestD = d;
				best = entry;
			}
		}
		return best;
	}

	function projectToHud(wx, wy, wz) {
		_projVec.set(wx, wy, wz).project(camera);
		const visible = _projVec.z >= -1 && _projVec.z <= 1;
		return {
			x: (_projVec.x * 0.5 + 0.5) * width,
			y: (-_projVec.y * 0.5 + 0.5) * height,
			visible,
		};
	}

	function ensureMobMesh(key, champId, modelMeta, faceSrc, opts, parentGroup) {
		const archTag = modelMeta?.archetype || '';
		const sig = `${champId}|${archTag}|${faceSrc ? 1 : 0}|${opts.star || 1}|${opts.isEnemy ? 1 : 0}|${opts.isAlphaWildlife ? 1 : 0}|${opts.isBreezeForm ? 1 : 0}|${opts.frogVariant || ''}|${opts.zombieNautilusForm ? 1 : 0}|${opts.isSplitCopy ? 1 : 0}`;
		let entry = mobPool.get(key);
		if (entry && entry.sig === sig) {
			if (entry.root.parent !== parentGroup) parentGroup.add(entry.root);
			entry.used = true;
			return entry;
		}
		if (entry) {
			if (entry.root.parent) entry.root.parent.remove(entry.root);
		}
		const root = createMob3D(champId, modelMeta, faceSrc, opts);
		if (!isSoftwareGl) {
			root.traverse((o) => {
				if (o.isMesh && o.layers.mask === 1) {
					o.castShadow = true;
				}
			});
		}
		parentGroup.add(root);
		entry = {
			root,
			sig,
			champId,
			hitMesh: root.userData.hitMesh,
			topY: root.userData.topY || root.userData.height || 1.25,
			wx: 0,
			wy: 0,
			wz: 0,
			used: true,
		};
		mobPool.set(key, entry);
		return entry;
	}

	function drawUnitHud(u, wx, wy, wz, topY, opts) {
		const { byChamp, byItem, manifest, isEnemy, isBench, isPinned, isCarousel, claimedName } = opts;
		const pt = projectToHud(wx, wy + topY + 0.25, wz);
		if (!pt.visible) return;
		const cx = pt.x;
		const cy = pt.y;
		const def = byChamp?.[u.champId];
		const cost = u.effectiveCost ?? def?.cost ?? 1;
		const costCol = COST_COLORS[cost] || '#94a3b8';
		const star = u.star || 1;

		const barW = isBench ? 44 : 52;
		const barH = 6;
		const manaH = 3.5;
		const bx = Math.round(cx - barW / 2);
		const by = Math.round(cy - 12);

		hudCtx.save();

		if (isCarousel) {
			// Clean Carousel nameplate + item icon
			const label = def?.displayName || u.champId;
			hudCtx.font = '700 11px "Rajdhani", system-ui, sans-serif';
			const tw = Math.max(54, hudCtx.measureText(label).width + 16);
			hudCtx.fillStyle = claimedName ? 'rgba(15, 23, 42, 0.72)' : 'rgba(9, 15, 26, 0.88)';
			hudCtx.strokeStyle = claimedName ? '#475569' : costCol;
			hudCtx.lineWidth = 1.5;
			hudCtx.beginPath();
			hudCtx.roundRect(cx - tw / 2, by - 8, tw, 18, 4);
			hudCtx.fill();
			hudCtx.stroke();
			hudCtx.fillStyle = claimedName ? '#94a3b8' : '#f8fafc';
			hudCtx.textAlign = 'center';
			hudCtx.textBaseline = 'middle';
			hudCtx.fillText(claimedName ? `✓ ${claimedName}` : `${label} (${cost}g)`, cx, by + 1);

			const itemId = u.itemIds?.[0];
			const itSrc = itemId ? manifest?.items?.[itemId]?.src : null;
			const itImg = getImg(itSrc);
			if (itImg && !claimedName) {
				hudCtx.imageSmoothingEnabled = false;
				hudCtx.fillStyle = 'rgba(10, 16, 28, 0.92)';
				hudCtx.strokeStyle = '#f5c451';
				hudCtx.lineWidth = 1.4;
				hudCtx.fillRect(cx - 11, by - 32, 22, 22);
				hudCtx.strokeRect(cx - 11, by - 32, 22, 22);
				hudCtx.drawImage(itImg, cx - 9, by - 30, 18, 18);
			}
			hudCtx.restore();
			return;
		}

		// Star badge
		const starText = '★'.repeat(star);
		const starCol = star >= 4 ? '#f472b6' : star === 3 ? '#fde047' : star === 2 ? '#e2e8f0' : '#d97706';
		hudCtx.font = '800 11px "Rajdhani", system-ui, sans-serif';
		hudCtx.textAlign = 'center';
		hudCtx.textBaseline = 'bottom';
		hudCtx.lineWidth = 2.6;
		hudCtx.strokeStyle = 'rgba(4, 8, 16, 0.95)';
		hudCtx.strokeText(starText, cx, by - 2);
		hudCtx.fillStyle = starCol;
		hudCtx.fillText(starText, cx, by - 2);

		// Alpha Wildlife badge or Pinned Trait star
		if (u.isAlphaWildlife) {
			hudCtx.font = '800 9.5px "Rajdhani", system-ui, sans-serif';
			hudCtx.strokeText('★ ĐẦU ĐÀN', cx, by - 13);
			hudCtx.fillStyle = '#fde047';
			hudCtx.fillText('★ ĐẦU ĐÀN', cx, by - 13);
		} else if (isPinned) {
			hudCtx.strokeStyle = '#fde047';
			hudCtx.lineWidth = 1.6;
			hudCtx.strokeRect(bx - 3, by - 2, barW + 6, barH + manaH + 5);
		}

		// HP & Shield bar
		const maxHp = Math.max(1, u.maxHp || def?.hp || 100);
		const hp = Math.max(0, u.hp ?? maxHp);
		const shield = Math.max(0, u.shield || 0);
		const denom = Math.max(maxHp, hp + shield);
		const hpW = Math.round((hp / denom) * barW);
		const shW = Math.round((shield / denom) * barW);

		hudCtx.fillStyle = 'rgba(6, 12, 22, 0.92)';
		hudCtx.fillRect(bx - 1.5, by - 1.5, barW + 3, barH + manaH + 4);
		hudCtx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
		hudCtx.lineWidth = 0.8;
		hudCtx.strokeRect(bx - 1.5, by - 1.5, barW + 3, barH + manaH + 4);

		hudCtx.fillStyle = isEnemy ? '#f43f5e' : '#22c55e';
		hudCtx.fillRect(bx, by, hpW, barH);
		if (hpW > 2) {
			hudCtx.fillStyle = 'rgba(255, 255, 255, 0.28)';
			hudCtx.fillRect(bx, by, hpW, 2);
		}
		if (shW > 0) {
			hudCtx.fillStyle = '#f8fafc';
			hudCtx.fillRect(bx + hpW, by, Math.min(barW - hpW, shW), barH);
		}
		// Subtle HP ticks
		hudCtx.fillStyle = 'rgba(5, 10, 18, 0.45)';
		const tickStep = maxHp >= 1500 ? 500 : 250;
		for (let v = tickStep; v < denom; v += tickStep) {
			const tx = bx + Math.round((v / denom) * barW);
			hudCtx.fillRect(tx, by, 1, barH);
		}

		// Mana bar
		const maxMana = u.maxMana ?? def?.maxMana ?? 0;
		const mana = u.mana ?? def?.startMana ?? 0;
		hudCtx.fillStyle = '#0f172a';
		hudCtx.fillRect(bx, by + barH + 1, barW, manaH);
		if (maxMana > 0) {
			const mw = Math.round(Math.max(0, Math.min(1, mana / maxMana)) * barW);
			hudCtx.fillStyle = u.manaLocked ? '#fbbf24' : '#38bdf8';
			hudCtx.fillRect(bx, by + barH + 1, mw, manaH);
		}

		// Equipped item icons (up to 3)
		const items = u.itemIds || [];
		if (items.length > 0) {
			const iconSz = 14;
			const gap = 2;
			const totalW = items.length * iconSz + (items.length - 1) * gap;
			const startX = Math.round(cx - totalW / 2);
			const iy = by + barH + manaH + 3;
			hudCtx.imageSmoothingEnabled = false;
			for (let i = 0; i < items.length; i++) {
				const itId = items[i];
				const ix = startX + i * (iconSz + gap);
				hudCtx.fillStyle = 'rgba(8, 14, 26, 0.92)';
				hudCtx.strokeStyle = '#c99635';
				hudCtx.lineWidth = 1;
				hudCtx.fillRect(ix, iy, iconSz, iconSz);
				const itImg = getImg(manifest?.items?.[itId]?.src);
				if (itImg) hudCtx.drawImage(itImg, ix + 1, iy + 1, iconSz - 2, iconSz - 2);
				hudCtx.strokeRect(ix, iy, iconSz, iconSz);
			}
		}

		// Combat status flags (stun / burn / chill / wound)
		const flags = u.statusFlags;
		if (flags && (flags.stun || flags.burn || flags.chill || flags.wound)) {
			const tags = [];
			if (flags.stun) tags.push({ t: 'CHOÁNG', c: '#fde047' });
			if (flags.burn) tags.push({ t: 'THIÊU', c: '#fb923c' });
			if (flags.chill) tags.push({ t: 'LẠNH', c: '#67e8f9' });
			if (flags.wound) tags.push({ t: 'VẾT THƯƠNG', c: '#fb7185' });
			if (tags.length > 0) {
				hudCtx.font = '800 9px "Rajdhani", system-ui, sans-serif';
				hudCtx.textAlign = 'center';
				hudCtx.fillStyle = tags[0].c;
				hudCtx.strokeStyle = 'rgba(4,8,16,0.95)';
				hudCtx.lineWidth = 2.4;
				hudCtx.strokeText(tags[0].t, cx, by - (u.isAlphaWildlife ? 24 : 13));
				hudCtx.fillText(tags[0].t, cx, by - (u.isAlphaWildlife ? 24 : 13));
			}
		}

		hudCtx.restore();
	}

	function handleCombatEvents(events) {
		if (vfx) vfx.handleEvents(events, unitAnim, getAnim);
	}

	function clearCombatAnims() {
		unitAnim.clear();
		if (vfx) vfx.clear();
	}

	function renderFrame(now, frameCtx) {
		if (!initialized || contextLost || !renderer || !scene || !camera) return;

		resize();

		const { state, byChamp, byItem, manifest, selectedLoc, unitDrag, itemDrag, hoveredCarouselIdx } = frameCtx;
		const nowSec = now * 0.001;
		const dt = Math.max(0.001, Math.min(0.05, (now - lastFrameTime) / 1000));
		lastFrameTime = now;

		updateCamera(dt);

		// Subtle water, cloud & crystal ambient animation
		if (waterMesh && waterGeoBaseY) {
			const pos = waterMesh.geometry.attributes.position;
			for (let i = 0; i < pos.count; i++) {
				const x = pos.getX(i);
				const z = pos.getZ(i);
				pos.setY(i, waterGeoBaseY[i] + Math.sin(nowSec * 1.45 + x * 0.25 + z * 0.2) * 0.08);
			}
			pos.needsUpdate = true;
			if (waterMesh.material?.map) {
				waterMesh.material.map.offset.x = (nowSec * 0.04) % 1;
				waterMesh.material.map.offset.y = (nowSec * 0.025) % 1;
			}
		}
		for (let i = 0; i < cloudMeshes.length; i++) {
			const cl = cloudMeshes[i];
			cl.position.x = ((cl.userData.baseX + nowSec * cl.userData.speed + 35) % 70) - 35;
		}
		for (let i = 0; i < crystalMeshes.length; i++) {
			crystalMeshes[i].rotation.y = nowSec * 0.7 + i * 1.4;
			crystalMeshes[i].position.y = 1.25 + Math.sin(nowSec * 2.0 + i) * 0.14;
		}

		// Clear 2D HUD overlay
		if (hudCtx) {
			hudCtx.clearRect(0, 0, width, height);
		}

		// Mark all pooled mobs unused for this frame
		for (const m of mobPool.values()) m.used = false;
		combatUnitById.clear();
		carouselEntryByIndex.clear();
		activeCombatHitMeshes.length = 0;
		activeCarouselHitMeshes.length = 0;

		const phase = state?.phase || 'LOBBY';
		const isCarousel = phase === 'CAROUSEL' && Boolean(state?.carousel);
		boardGroup.visible = !isCarousel;
		carouselGroup.visible = isCarousel;

		function isPinned(champId) {
			if (!state?.self) return false;
			const def = byChamp[champId];
			if (!def) return false;
			if (state.self.pinnedOrigin && def.origins.includes(state.self.pinnedOrigin)) return true;
			if (state.self.pinnedClass && def.traitClass === state.self.pinnedClass) return true;
			return false;
		}

		// Decay transient unit anims smoothly
		for (const a of unitAnim.values()) {
			if (a.lungeT > 0) a.lungeT = Math.max(0, a.lungeT - dt * 3.8);
			if (a.castT > 0) a.castT = Math.max(0, a.castT - dt * 2.2);
			if (a.hitFlashT > 0) a.hitFlashT = Math.max(0, a.hitFlashT - dt * 5.0);
			if (a.shakeT > 0) a.shakeT = Math.max(0, a.shakeT - dt * 5.6);
			if (a.actionFaceLockT > 0) a.actionFaceLockT = Math.max(0, a.actionFaceLockT - dt);
		}

		const hudQueue = [];

		// === CAROUSEL MODE ===
		if (isCarousel) {
			const angle = getCarouselAngle(state.carousel, dt);
			const hubCrystal = carouselGroup.children.find((c) => c.userData.isHubCrystal);
			if (hubCrystal) {
				hubCrystal.rotation.y = nowSec * 1.1;
				hubCrystal.position.y = 1.25 + Math.sin(nowSec * 2.6) * 0.12;
			}
			const entries = state.carousel.entries || [];
			for (const entry of entries) {
				carouselEntryByIndex.set(entry.index, entry);
				const claimed = entry.claimedBySeat !== null && entry.claimedBySeat !== undefined && entry.claimedBySeat >= 0;
				const a = (entry.baseAngle || 0) + angle;
				const wx = Math.cos(a) * CAROUSEL_R;
				const wz = Math.sin(a) * CAROUSEL_R;
				const isHovered = hoveredCarouselIdx === entry.index;

				const mob = ensureMobMesh(
					`carousel_${entry.index}`,
					entry.champId,
					manifest.mobModels?.[entry.champId],
					manifest.mobs?.[entry.champId],
					{
						star: 1,
						isHome: true,
						isEnemy: false,
						isAlphaWildlife: false,
					},
					carouselRingGroup
				);
				mob.wx = wx;
				mob.wy = CAROUSEL_Y;
				mob.wz = wz;
				mob.root.visible = !claimed;
				mob.root.position.set(wx, CAROUSEL_Y + (isHovered ? 0.2 : 0), wz);
				mob.root.rotation.y = -a + Math.PI * 0.5;
				if (mob.hitMesh) {
					mob.hitMesh.userData.carouselIndex = entry.index;
					activeCarouselHitMeshes.push(mob.hitMesh);
				}
				const anim = getAnim(`carousel_${entry.index}`, wx, wz);
				anim.moving = !claimed;
				animateMob3D(mob.root, anim, nowSec);

				hudQueue.push({
					u: {
						id: `carousel_${entry.index}`,
						champId: entry.champId,
						star: 1,
						itemIds: entry.itemId ? [entry.itemId] : [],
					},
					wx,
					wy: CAROUSEL_Y + (isHovered ? 0.2 : 0),
					wz,
					topY: mob.topY,
					opts: {
						byChamp,
						byItem,
						manifest,
						isCarousel: true,
						claimedName: claimed ? entry.claimedByName || 'Đã lấy' : null,
					},
				});
			}
		} else {
			// === NORMAL BOARD + BENCH HIGHLIGHTS ===
			const hoverDrop = unitDrag?.active ? unitDrag.hoverLoc : null;
			const itemTarget = itemDrag?.active ? itemDrag.targetUnit : null;

			for (const tv of tileVisuals.values()) {
				const isSel = selectedLoc?.area === 'board' && selectedLoc.row === tv.row && selectedLoc.col === tv.col;
				const isDrop = hoverDrop?.area === 'board' && hoverDrop.row === tv.row && hoverDrop.col === tv.col;
				if (isDrop) {
					tv.mesh.material.color.setHex(0x86efac);
					tv.mesh.material.emissive.setHex(0x16a34a);
					tv.mesh.material.emissiveIntensity = 0.65;
					tv.rim.material.color.setHex(0x86efac);
				} else if (isSel) {
					tv.mesh.material.color.setHex(0xfef08a);
					tv.mesh.material.emissive.setHex(0xd97706);
					tv.mesh.material.emissiveIntensity = 0.45;
					tv.rim.material.color.setHex(0xfde047);
				} else {
					tv.mesh.material.color.setHex(tv.baseColor);
					tv.mesh.material.emissive.setHex(tv.baseEmissive ?? 0x000000);
					tv.mesh.material.emissiveIntensity = tv.baseEmissiveIntensity ?? 0;
					tv.rim.material.color.setHex(tv.baseRimColor);
				}
			}

			for (let s = 0; s < benchVisuals.length; s++) {
				const bv = benchVisuals[s];
				const isSel = selectedLoc?.area === 'bench' && selectedLoc.slot === s;
				const isDrop = hoverDrop?.area === 'bench' && hoverDrop.slot === s;
				if (isDrop) {
					bv.mesh.material.color.setHex(0x86efac);
					bv.mesh.material.emissive.setHex(0x16a34a);
					bv.mesh.material.emissiveIntensity = 0.65;
					bv.rim.material.color.setHex(0x86efac);
				} else if (isSel) {
					bv.mesh.material.color.setHex(0xfef08a);
					bv.mesh.material.emissive.setHex(0xd97706);
					bv.mesh.material.emissiveIntensity = 0.45;
					bv.rim.material.color.setHex(0xfde047);
				} else {
					bv.mesh.material.color.setHex(bv.baseColor);
					bv.mesh.material.emissive.setHex(0x000000);
					bv.mesh.material.emissiveIntensity = 0;
					bv.rim.material.color.setHex(0xf5c451);
				}
			}

			// === RENDER COMBAT UNITS ===
			if (phase === 'COMBAT' && state?.combat) {
				const allCombat = [...(state.combat.homeUnits || []), ...(state.combat.awayUnits || [])];
				// Pass 1: register all alive units & their world coordinates first so target-facing lookup is exact
				const targetWorldById = new Map();
				for (const u of allCombat) {
					if (!u.alive) continue;
					combatUnitById.set(u.id, u);
					targetWorldById.set(u.id, tileToWorld(u.x, u.z, 0.08));
				}

				// Pass 2: smooth linear movement interpolation + continuous target-locked facing
				const yawDamp = 1 - Math.exp(-16 * dt);
				for (const u of allCombat) {
					if (!u.alive) continue;
					const targetW = targetWorldById.get(u.id);
					const a = getAnim(u.id, targetW.x, targetW.z);

					// Detect updated server coordinates and start a linear glide segment
					const srvDelta = Math.hypot(targetW.x - a.srvX, targetW.z - a.srvZ);
					if (srvDelta > 0.002) {
						const curDist = Math.hypot(targetW.x - a.rx, targetW.z - a.rz);
						a.fromX = a.rx;
						a.fromZ = a.rz;
						a.srvX = targetW.x;
						a.srvZ = targetW.z;
						a.moveT = 0;
						// Teleports (>2.5 units) zip rapidly; normal linear walking glides cleanly over the 50ms tick cadence
						a.moveDur = curDist > 2.5 ? 0.075 : 0.064;
					}

					if (a.moveT < 1) {
						a.moveT = Math.min(1, a.moveT + dt / Math.max(0.016, a.moveDur));
						a.rx = a.fromX + (a.srvX - a.fromX) * a.moveT;
						a.rz = a.fromZ + (a.srvZ - a.fromZ) * a.moveT;
					} else {
						a.rx = a.srvX;
						a.rz = a.srvZ;
					}

					const remDist = Math.hypot(a.srvX - a.rx, a.srvZ - a.rz);
					const segDx = a.srvX - a.fromX;
					const segDz = a.srvZ - a.fromZ;
					const segDist = Math.hypot(segDx, segDz);
					const isActivelyMoving = Boolean(u.isMoving) || remDist > 0.04;
					a.moving = isActivelyMoving;
					const blendGoal = isActivelyMoving ? 1 : 0;
					a.walkBlend += (blendGoal - a.walkBlend) * Math.min(1, dt * 9.5);

					// Determine exact desired facing yaw (never snaps to a fixed direction on self-cast!)
					let desiredYaw = a.targetYaw;
					if (a.actionFaceLockT > 0) {
						desiredYaw = a.actionTargetYaw;
					} else if (u.isMoving && segDist > 0.015) {
						desiredYaw = Math.atan2(segDx, segDz);
					} else if (u.currentTargetId && combatUnitById.has(u.currentTargetId)) {
						const tgtAnim = unitAnim.get(u.currentTargetId);
						const tgtW = targetWorldById.get(u.currentTargetId);
						const tx = tgtAnim ? tgtAnim.rx : tgtW.x;
						const tz = tgtAnim ? tgtAnim.rz : tgtW.z;
						const dx = tx - a.rx;
						const dz = tz - a.rz;
						if (Math.hypot(dx, dz) > 0.04) {
							desiredYaw = Math.atan2(dx, dz);
						}
					} else if (Number.isFinite(u.facing)) {
						// Convert server tile-space facing (cos(f), sin(f)) to Three.js world-space (+X, -Z)
						desiredYaw = Math.atan2(Math.cos(u.facing), -Math.sin(u.facing));
					} else {
						desiredYaw = u.isHome ? Math.PI : 0;
					}

					a.targetYaw = desiredYaw;
					if (!a.yawInitialized) {
						a.yaw = desiredYaw;
						a.yawInitialized = true;
					} else {
						let dyaw = a.targetYaw - a.yaw;
						while (dyaw > Math.PI) dyaw -= Math.PI * 2;
						while (dyaw < -Math.PI) dyaw += Math.PI * 2;
						a.yaw += dyaw * yawDamp;
					}

					const mob = ensureMobMesh(
						`combat_${u.id}`,
						u.champId,
						manifest.mobModels?.[u.champId],
						manifest.mobs?.[u.champId],
						{
							star: u.star || 1,
							isHome: Boolean(u.isHome),
							isEnemy: !u.isHome,
							isAlphaWildlife: Boolean(u.isAlphaWildlife),
							isBreezeForm: Boolean(u.isBreezeForm),
							frogVariant: u.frogVariant,
							zombieNautilusForm: Boolean(u.zombieNautilusForm),
							isSplitCopy: Boolean(u.isSplitCopy),
						},
						unitsGroup
					);
					mob.wx = a.rx;
					mob.wy = 0.08;
					mob.wz = a.rz;
					mob.root.visible = true;
					mob.root.position.set(a.rx, 0.08, a.rz);
					mob.root.rotation.y = a.yaw;

					if (mob.hitMesh) {
						mob.hitMesh.userData.unitId = u.id;
						activeCombatHitMeshes.push(mob.hitMesh);
					}
					animateMob3D(mob.root, a, nowSec);

					// Highlight target if dragging item over this unit
					if (itemTarget && (itemTarget.id === u.id || itemTarget.uid === u.uid)) {
						mob.root.position.y = 0.22;
					}

					hudQueue.push({
						u,
						wx: a.rx,
						wy: 0.08,
						wz: a.rz,
						topY: mob.topY,
						opts: {
							byChamp,
							byItem,
							manifest,
							isEnemy: !u.isHome,
							isBench: false,
							isPinned: isPinned(u.champId),
						},
					});
				}
			} else if (state?.viewArena?.board) {
				// === RENDER PLANNING BOARD UNITS ===
				const board = state.viewArena.board;
				const isOwn = state.self && state.self.scoutSeat === state.self.seatIndex;
				for (let row = 0; row < board.length; row++) {
					const rowArr = board[row] || [];
					for (let col = 0; col < rowArr.length; col++) {
						const u = rowArr[col];
						if (!u) continue;
						const vr = 7 - row;
						const isDragged =
							unitDrag?.active &&
							unitDrag.fromLoc?.area === 'board' &&
							unitDrag.fromLoc.row === row &&
							unitDrag.fromLoc.col === col;

						const hw = hexWorld(vr, col);
						const wx = isDragged && unitDrag.worldPos ? unitDrag.worldPos.wx : hw.x;
						const wz = isDragged && unitDrag.worldPos ? unitDrag.worldPos.wz : hw.z;
						const wy = isDragged ? 0.58 : 0.08;
						const isEnemyUnit = row >= 4 || !isOwn;

						const isBreeze = u.champId === 'blaze_breeze' && row >= 2;
						const mob = ensureMobMesh(
							`plan_${u.uid || `${row}_${col}_${u.champId}`}`,
							u.champId,
							manifest.mobModels?.[u.champId],
							manifest.mobs?.[u.champId],
							{
								star: u.star || 1,
								isHome: !isEnemyUnit,
								isEnemy: isEnemyUnit,
								isAlphaWildlife: Boolean(u.isAlphaWildlife),
								isBreezeForm: isBreeze,
								frogVariant: u.frogVariant,
								zombieNautilusForm: Boolean(u.zombieNautilusForm),
								isSplitCopy: Boolean(u.isSplitCopy),
							},
							unitsGroup
						);
						mob.wx = wx;
						mob.wy = wy;
						mob.wz = wz;
						mob.root.visible = true;
						mob.root.position.set(wx, wy, wz);
						// Face toward camera slightly angled inward during planning so every mob face & silhouette is unmistakably visible
						mob.root.rotation.y = isEnemyUnit ? 0 : col < 3 ? 0.24 : col > 3 ? -0.24 : 0;
						const anim = getAnim(u.uid || `p_${row}_${col}`, wx, wz);
						anim.moving = isDragged;
						animateMob3D(mob.root, anim, nowSec);

						if (itemTarget && itemTarget.uid && itemTarget.uid === u.uid) {
							mob.root.position.y = wy + 0.16;
						}

						hudQueue.push({
							u,
							wx,
							wy,
							wz,
							topY: mob.topY,
							opts: {
								byChamp,
								byItem,
								manifest,
								isEnemy: isEnemyUnit,
								isBench: false,
								isPinned: isPinned(u.champId),
							},
						});
					}
				}
			}

			// === RENDER PLAYER BENCH UNITS (during PLANNING & COMBAT when viewing own board) ===
			if (state?.self && state.self.scoutSeat === state.self.seatIndex && Array.isArray(state.self.bench)) {
				for (let slot = 0; slot < state.self.bench.length; slot++) {
					const u = state.self.bench[slot];
					if (!u) continue;
					const isDragged =
						unitDrag?.active && unitDrag.fromLoc?.area === 'bench' && unitDrag.fromLoc.slot === slot;
					const bw = benchWorld(slot);
					const wx = isDragged && unitDrag.worldPos ? unitDrag.worldPos.wx : bw.x;
					const wz = isDragged && unitDrag.worldPos ? unitDrag.worldPos.wz : bw.z;
					const wy = isDragged ? 0.62 : BENCH_Y;

					const mob = ensureMobMesh(
						`bench_${u.uid || `${slot}_${u.champId}`}`,
						u.champId,
						manifest.mobModels?.[u.champId],
						manifest.mobs?.[u.champId],
						{
							star: u.star || 1,
							isHome: true,
							isEnemy: false,
							isAlphaWildlife: Boolean(u.isAlphaWildlife),
							frogVariant: u.frogVariant,
							zombieNautilusForm: Boolean(u.zombieNautilusForm),
						},
						unitsGroup
					);
					mob.wx = wx;
					mob.wy = wy;
					mob.wz = wz;
					mob.root.visible = true;
					mob.root.position.set(wx, wy, wz);
					mob.root.rotation.y = 0; // Face toward player on bench for great showcase!
					const anim = getAnim(u.uid || `b_${slot}`, wx, wz);
					anim.moving = isDragged;
					animateMob3D(mob.root, anim, nowSec);

					if (itemTarget && itemTarget.uid && itemTarget.uid === u.uid) {
						mob.root.position.y = wy + 0.16;
					}

					hudQueue.push({
						u,
						wx,
						wy,
						wz,
						topY: mob.topY,
						opts: {
							byChamp,
							byItem,
							manifest,
							isEnemy: false,
							isBench: true,
							isPinned: isPinned(u.champId),
						},
					});
				}
			}
		}

		// Remove stale unused mobs from scene
		for (const [key, entry] of mobPool.entries()) {
			if (!entry.used) {
				if (entry.root.parent) entry.root.parent.remove(entry.root);
				mobPool.delete(key);
			}
		}

		// Update 3D VFX system
		if (vfx) vfx.update(dt);

		// Render WebGL 3D Scene
		renderer.render(scene, camera);

		// Draw bespoke camera-projected signature VFX, then crisp HUD bars & floating combat numbers
		if (hudCtx) {
			if (vfx) vfx.drawProjectedVfx(hudCtx, projectToHud);
			for (const item of hudQueue) {
				drawUnitHud(item.u, item.wx, item.wy, item.wz, item.topY, item.opts);
			}
			if (vfx) vfx.drawFloatingTexts(hudCtx, projectToHud);

			// Bench label on bottom edge
			if (!isCarousel) {
				const bPt = projectToHud(-4.85, BENCH_Y + 0.1, BENCH_Z + 0.6);
				if (bPt.visible) {
					hudCtx.save();
					hudCtx.font = '700 11px "Rajdhani", system-ui, sans-serif';
					hudCtx.fillStyle = 'rgba(148, 163, 184, 0.72)';
					hudCtx.fillText('HÀNG CHỜ', Math.max(10, bPt.x - 16), Math.min(height - 6, bPt.y + 8));
					hudCtx.restore();
				}
			}
		}
	}

	function afterDraw(cb) {
		if (!isSoftwareGl || !renderer) {
			return requestAnimationFrame(cb);
		}
		// Software WebGL GPU-sync pacing (prevents frame queue pileup on llvmpipe/SwiftShader)
		const gl = renderer.getContext();
		if (gl && typeof gl.fenceSync === 'function') {
			const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
			gl.flush();
			const check = () => {
				if (!renderer || contextLost) return;
				const status = gl.clientWaitSync(sync, 0, 0);
				if (status === gl.WAIT_FAILED) {
					gl.deleteSync(sync);
					setTimeout(() => requestAnimationFrame(cb), 65);
					return;
				}
				if (status === gl.TIMEOUT_EXPIRED) {
					setTimeout(check, 12);
					return;
				}
				gl.deleteSync(sync);
				setTimeout(() => requestAnimationFrame(cb), 55);
			};
			setTimeout(check, 12);
			return -1;
		}
		return setTimeout(() => requestAnimationFrame(cb), 75);
	}

	function dispose() {
		if (vfx) vfx.dispose();
		for (const t of arenaTextures) {
			try { t.dispose(); } catch (_) {}
		}
		arenaTextures.length = 0;
		if (envRT) envRT.dispose();
		if (pmrem) pmrem.dispose();
		if (renderer) {
			renderer.dispose();
			if (renderer.domElement?.parentNode) {
				renderer.domElement.parentNode.removeChild(renderer.domElement);
			}
		}
		mobPool.clear();
		unitAnim.clear();
		initialized = false;
	}

	return {
		is3D: true,
		get isSoftwareGl() {
			return isSoftwareGl;
		},
		getInitError() {
			return lastInitError;
		},
		get domElement() {
			return glContainer;
		},
		attach,
		resize,
		dispose,
		preloadManifest,
		handleCombatEvents,
		clearCombatAnims,
		renderFrame,
		afterDraw,
		setCameraPreset,
		resetCamera,
		orbitCamera,
		zoomCamera,
		hitTestBoardOrBenchClient,
		hitTestDropClient,
		projectDragClient,
		findCombatUnitAtClient,
		hitTestCarouselClient,
	};
}
