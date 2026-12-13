// Authentic Multi-Part 3D Minecraft Mob Builder for all 116 Champions
// Uses crisp NearestFilter Minecraft face textures (/assets/mobs/<id>.png) + procedural pixel-art body textures
// and species-specific 3D anatomical silhouettes (Salmon, Cod, Shark, Whale, Axolotl, Warden, Ender Dragon, etc.).

import * as THREE from 'three';

const faceTextureCache = new Map();
const procTextureCache = new Map();
const geoCache = new Map();
const matCache = new Map();
const textureLoader = new THREE.TextureLoader();

function getBoxGeo(w, h, d) {
	const key = `b_${w.toFixed(3)}_${h.toFixed(3)}_${d.toFixed(3)}`;
	let g = geoCache.get(key);
	if (!g) {
		g = new THREE.BoxGeometry(w, h, d);
		geoCache.set(key, g);
	}
	return g;
}

function getFaceTexture(src) {
	if (!src || typeof document === 'undefined') return null;
	let tex = faceTextureCache.get(src);
	if (!tex) {
		tex = textureLoader.load(src);
		tex.magFilter = THREE.NearestFilter;
		tex.minFilter = THREE.NearestFilter;
		tex.generateMipmaps = false;
		tex.colorSpace = THREE.SRGBColorSpace;
		faceTextureCache.set(src, tex);
	}
	return tex;
}

function makePixelTexture(pattern, c1, c2, c3 = null) {
	if (typeof document === 'undefined') return null;
	const key = `${pattern}_${c1}_${c2}_${c3 || ''}`;
	let tex = procTextureCache.get(key);
	if (tex) return tex;

	const cv = document.createElement('canvas');
	cv.width = 16;
	cv.height = 16;
	const ctx = cv.getContext('2d');
	ctx.fillStyle = c1;
	ctx.fillRect(0, 0, 16, 16);

	if (pattern === 'salmon_scales') {
		// Authentic Minecraft salmon: crimson red scales with olive-green dorsal back & pale belly
		ctx.fillStyle = '#3f5a36';
		ctx.fillRect(0, 0, 16, 4);
		ctx.fillStyle = '#4e6f42';
		for (let x = 0; x < 16; x += 2) ctx.fillRect(x, (x % 4 === 0) ? 2 : 3, 2, 1);
		ctx.fillStyle = '#b93838';
		ctx.fillRect(0, 4, 16, 9);
		ctx.fillStyle = '#d9534f';
		for (let y = 5; y < 12; y += 2) {
			for (let x = (y % 4 === 1 ? 0 : 2); x < 16; x += 4) {
				ctx.fillRect(x, y, 2, 2);
			}
		}
		ctx.fillStyle = '#7f2424';
		for (let x = 1; x < 16; x += 3) ctx.fillRect(x, 6, 1, 2);
		ctx.fillStyle = '#e8b4b4';
		ctx.fillRect(0, 13, 16, 3);
	} else if (pattern === 'salmon_fin') {
		ctx.fillStyle = '#c43b3b';
		ctx.fillRect(0, 0, 16, 16);
		ctx.fillStyle = '#5c6b3b';
		for (let y = 0; y < 16; y += 3) ctx.fillRect(0, y, 16, 1);
		ctx.fillStyle = '#e67373';
		for (let x = 0; x < 16; x += 4) ctx.fillRect(x, 2, 2, 12);
	} else if (pattern === 'cod_scales') {
		ctx.fillStyle = '#8b6f47';
		ctx.fillRect(0, 0, 16, 5);
		ctx.fillStyle = '#bfa074';
		ctx.fillRect(0, 5, 16, 7);
		ctx.fillStyle = '#d9c5a0';
		ctx.fillRect(0, 12, 16, 4);
		ctx.fillStyle = '#755c38';
		for (let x = 0; x < 16; x += 3) ctx.fillRect(x, 6, 2, 2);
	} else if (pattern === 'stripes') {
		ctx.fillStyle = c1;
		ctx.fillRect(0, 0, 16, 16);
		ctx.fillStyle = c2;
		for (let x = 0; x < 16; x += 4) ctx.fillRect(x, 0, 2, 16);
		if (c3) {
			ctx.fillStyle = c3;
			for (let y = 0; y < 16; y += 6) ctx.fillRect(0, y, 16, 1);
		}
	} else if (pattern === 'hstripes') {
		ctx.fillStyle = c1;
		ctx.fillRect(0, 0, 16, 16);
		ctx.fillStyle = c2;
		for (let y = 0; y < 16; y += 4) ctx.fillRect(0, y, 16, 2);
	} else if (pattern === 'spots') {
		ctx.fillStyle = c1;
		ctx.fillRect(0, 0, 16, 16);
		ctx.fillStyle = c2;
		const pts = [[2, 2, 4, 3], [10, 1, 4, 4], [1, 9, 5, 4], [9, 10, 5, 4], [6, 5, 3, 3]];
		for (const [x, y, w, h] of pts) ctx.fillRect(x, y, w, h);
	} else if (pattern === 'wool') {
		ctx.fillStyle = c1;
		ctx.fillRect(0, 0, 16, 16);
		for (let y = 0; y < 16; y += 2) {
			for (let x = 0; x < 16; x += 2) {
				ctx.fillStyle = ((x + y) % 4 === 0) ? c2 : c1;
				ctx.fillRect(x, y, 2, 2);
			}
		}
	} else if (pattern === 'sculk') {
		ctx.fillStyle = '#0c1c24';
		ctx.fillRect(0, 0, 16, 16);
		ctx.fillStyle = '#14b8a6';
		const pts = [[3, 3, 2, 2], [11, 2, 2, 3], [6, 8, 3, 2], [2, 12, 2, 2], [11, 11, 3, 2]];
		for (const [x, y, w, h] of pts) ctx.fillRect(x, y, w, h);
		ctx.fillStyle = '#5eead4';
		ctx.fillRect(7, 8, 1, 1);
		ctx.fillRect(12, 12, 1, 1);
	} else if (pattern === 'creeper_skin') {
		ctx.fillStyle = c1;
		ctx.fillRect(0, 0, 16, 16);
		for (let y = 0; y < 16; y += 2) {
			for (let x = 0; x < 16; x += 2) {
				const h = ((x * 7 + y * 13) % 5);
				ctx.fillStyle = h === 0 ? c2 : h === 1 ? (c3 || c2) : c1;
				ctx.fillRect(x, y, 2, 2);
			}
		}
	} else {
		// Subtle Minecraft pixel noise
		ctx.fillStyle = c1;
		ctx.fillRect(0, 0, 16, 16);
		for (let y = 0; y < 16; y += 2) {
			for (let x = 0; x < 16; x += 2) {
				const n = (x * 11 + y * 17) % 7;
				if (n === 0 || n === 3) {
					ctx.fillStyle = c2;
					ctx.fillRect(x, y, 2, 2);
				} else if (c3 && n === 5) {
					ctx.fillStyle = c3;
					ctx.fillRect(x, y, 2, 2);
				}
			}
		}
	}

	tex = new THREE.CanvasTexture(cv);
	tex.magFilter = THREE.NearestFilter;
	tex.minFilter = THREE.NearestFilter;
	tex.generateMipmaps = false;
	tex.colorSpace = THREE.SRGBColorSpace;
	procTextureCache.set(key, tex);
	return tex;
}

function getMat(color, opts = {}) {
	const key = `${color}_${opts.roughness ?? 0.78}_${opts.metalness ?? 0.08}_${opts.emissive ?? ''}_${opts.emissiveIntensity ?? 0}_${opts.opacity ?? 1}_${opts.pattern ?? ''}_${opts.c2 ?? ''}`;
	let m = matCache.get(key);
	if (!m) {
		const params = {
			color: opts.pattern ? 0xffffff : color,
			roughness: opts.roughness ?? 0.78,
			metalness: opts.metalness ?? 0.08,
		};
		if (opts.pattern) {
			params.map = makePixelTexture(opts.pattern, color, opts.c2 || color, opts.c3 || null);
		}
		if (opts.emissive) {
			params.emissive = new THREE.Color(opts.emissive);
			params.emissiveIntensity = opts.emissiveIntensity ?? 0.7;
		}
		if (opts.opacity !== undefined && opts.opacity < 1) {
			params.transparent = true;
			params.opacity = opts.opacity;
			params.depthWrite = opts.depthWrite ?? false;
		}
		if (opts.side) params.side = opts.side;
		m = new THREE.MeshStandardMaterial(params);
		matCache.set(key, m);
	}
	return m;
}

function makeHeadMaterials(faceSrc, sideColor, sideOpts = {}) {
	const sideMat = getMat(sideColor, sideOpts);
	const faceTex = getFaceTexture(faceSrc);
	if (!faceTex) return sideMat;
	const fKey = `face_${faceSrc}_${sideOpts.emissive || ''}`;
	let faceMat = matCache.get(fKey);
	if (!faceMat) {
		faceMat = new THREE.MeshStandardMaterial({
			map: faceTex,
			roughness: 0.65,
			metalness: 0.05,
			emissive: sideOpts.emissive ? new THREE.Color(sideOpts.emissive) : new THREE.Color(0x000000),
			emissiveIntensity: sideOpts.emissive ? (sideOpts.emissiveIntensity ?? 0.35) : 0,
		});
		matCache.set(fKey, faceMat);
	}
	// BoxGeometry face order: +X, -X, +Y, -Y, +Z (front), -Z (back)
	return [sideMat, sideMat, sideMat, sideMat, faceMat, sideMat];
}

function addBox(parent, w, h, d, mat, x = 0, y = 0, z = 0, castShadow = true) {
	const mesh = new THREE.Mesh(getBoxGeo(w, h, d), mat);
	mesh.position.set(x, y, z);
	mesh.castShadow = castShadow;
	mesh.receiveShadow = true;
	parent.add(mesh);
	return mesh;
}

function addPivotBox(parent, w, h, d, mat, px, py, pz, ox, oy, oz) {
	const pivot = new THREE.Group();
	pivot.position.set(px, py, pz);
	addBox(pivot, w, h, d, mat, ox, oy, oz);
	parent.add(pivot);
	return pivot;
}

function buildWeaponMesh(weaponPath, primaryColor) {
	const g = new THREE.Group();
	const w = String(weaponPath || '');
	if (w.includes('trident')) {
		const shaft = getMat('#2dd4bf', { roughness: 0.3, metalness: 0.6, emissive: '#0ea5e9', emissiveIntensity: 0.35 });
		addBox(g, 0.05, 0.52, 0.05, shaft, 0, 0.22, 0);
		addBox(g, 0.22, 0.05, 0.05, shaft, 0, 0.46, 0);
		addBox(g, 0.04, 0.16, 0.04, shaft, -0.09, 0.54, 0);
		addBox(g, 0.04, 0.2, 0.04, shaft, 0, 0.56, 0);
		addBox(g, 0.04, 0.16, 0.04, shaft, 0.09, 0.54, 0);
	} else if (w.includes('bow') || w.includes('crossbow')) {
		const wood = getMat('#854d0e', { roughness: 0.85 });
		const str = getMat('#e2e8f0', { roughness: 0.5 });
		if (w.includes('crossbow')) {
			addBox(g, 0.06, 0.06, 0.34, wood, 0, 0.05, 0.12);
			addBox(g, 0.32, 0.05, 0.06, wood, 0, 0.06, 0.24);
			addBox(g, 0.26, 0.02, 0.02, str, 0, 0.06, 0.15);
		} else {
			addBox(g, 0.05, 0.42, 0.05, wood, 0, 0.12, 0.14);
			addBox(g, 0.04, 0.12, 0.1, wood, 0, 0.3, 0.08);
			addBox(g, 0.04, 0.12, 0.1, wood, 0, -0.06, 0.08);
			addBox(g, 0.02, 0.38, 0.02, str, 0, 0.12, 0.04);
		}
	} else if (w.includes('axe')) {
		const handle = getMat('#78350f', { roughness: 0.85 });
		const blade = getMat(w.includes('gold') ? '#fbbf24' : '#cbd5e1', { roughness: 0.25, metalness: 0.85 });
		addBox(g, 0.05, 0.42, 0.05, handle, 0, 0.16, 0.06);
		addBox(g, 0.06, 0.18, 0.2, blade, 0, 0.32, 0.14);
	} else if (w.includes('sword') || w.includes('blaze_rod')) {
		const isGold = w.includes('gold');
		const isRod = w.includes('blaze_rod');
		const handle = getMat('#78350f', { roughness: 0.85 });
		const blade = getMat(isRod ? '#f97316' : isGold ? '#fbbf24' : '#94a3b8', {
			roughness: 0.22,
			metalness: isRod ? 0.2 : 0.85,
			emissive: isRod ? '#f59e0b' : null,
			emissiveIntensity: 0.65,
		});
		addBox(g, 0.05, 0.12, 0.05, handle, 0, 0.02, 0.06);
		if (!isRod) addBox(g, 0.16, 0.04, 0.06, blade, 0, 0.1, 0.06);
		addBox(g, 0.05, 0.38, 0.06, blade, 0, 0.3, 0.06);
	} else if (w) {
		const mat = getMat(primaryColor || '#fbbf24', { roughness: 0.35, metalness: 0.55 });
		addBox(g, 0.06, 0.36, 0.06, mat, 0, 0.18, 0.08);
	}
	return g;
}

// =========================================================================
// SPECIES-SPECIFIC 3D ANATOMICAL BUILDERS
// =========================================================================

function buildSalmon(root, parts, faceSrc) {
	// Authentic Minecraft Salmon: long 2-segment crimson/olive scaly body, pointed snout,
	// tall dorsal fin, pectoral side fins, ventral fin, and wide forked undulating tail fin!
	const bodyMat = getMat('#c43b3b', { pattern: 'salmon_scales', roughness: 0.42, metalness: 0.15 });
	const finMat = getMat('#c43b3b', { pattern: 'salmon_fin', roughness: 0.5, metalness: 0.1 });
	const oliveMat = getMat('#46633b', { pattern: 'noise', c2: '#354d2d', roughness: 0.55 });
	const eyeMat = getMat('#0f172a', { roughness: 0.1, metalness: 0.3 });
	const eyeWhite = getMat('#f8fafc', { roughness: 0.3 });
	const headMats = makeHeadMaterials(faceSrc, '#46633b', { pattern: 'noise', c2: '#354d2d', roughness: 0.5 });

	const swimGroup = new THREE.Group();
	swimGroup.position.y = 0.46; // gentle aquatic hover
	root.add(swimGroup);
	parts.floatBody = swimGroup;

	// Front body segment (tall laterally flattened fish body)
	addBox(swimGroup, 0.24, 0.34, 0.46, bodyMat, 0, 0, 0.14);
	// Olive dorsal ridge cap along back
	addBox(swimGroup, 0.2, 0.06, 0.44, oliveMat, 0, 0.18, 0.14);

	// Distinct Minecraft Salmon Head (slightly narrower pointed snout)
	const head = addBox(swimGroup, 0.21, 0.26, 0.24, headMats, 0, -0.01, 0.47);
	// Olive cap on top of head
	addBox(swimGroup, 0.21, 0.06, 0.23, oliveMat, 0, 0.13, 0.46);
	// Crisp side eyes so Salmon looks unmistakably like a fish from every 3D angle!
	addBox(swimGroup, 0.03, 0.07, 0.07, eyeWhite, 0.11, 0.04, 0.50);
	addBox(swimGroup, 0.035, 0.045, 0.045, eyeMat, 0.115, 0.04, 0.515);
	addBox(swimGroup, 0.03, 0.07, 0.07, eyeWhite, -0.11, 0.04, 0.50);
	addBox(swimGroup, 0.035, 0.045, 0.045, eyeMat, -0.115, 0.04, 0.515);
	parts.head = head;

	// Front dorsal fin (tall thin fin crest)
	addBox(swimGroup, 0.035, 0.14, 0.22, finMat, 0, 0.26, 0.06);

	// Articulated pectoral side fins
	const finL = addPivotBox(swimGroup, 0.18, 0.03, 0.14, finMat, 0.12, -0.11, 0.22, 0.08, -0.02, -0.03);
	finL.rotation.z = -0.45;
	const finR = addPivotBox(swimGroup, 0.18, 0.03, 0.14, finMat, -0.12, -0.11, 0.22, -0.08, -0.02, -0.03);
	finR.rotation.z = 0.45;
	parts.finL = finL;
	parts.finR = finR;

	// Articulated Rear Body Segment (wiggles left-right like Minecraft Salmon!)
	const rearPivot = new THREE.Group();
	rearPivot.position.set(0, 0, -0.09);
	swimGroup.add(rearPivot);
	addBox(rearPivot, 0.21, 0.30, 0.42, bodyMat, 0, -0.01, -0.21);
	addBox(rearPivot, 0.17, 0.05, 0.40, oliveMat, 0, 0.15, -0.21);
	// Rear dorsal fin & ventral fin
	addBox(rearPivot, 0.03, 0.15, 0.22, finMat, 0, 0.23, -0.18);
	addBox(rearPivot, 0.03, 0.11, 0.18, finMat, 0, -0.20, -0.22);
	parts.rearBody = rearPivot;

	// Forked Caudal Tail Fin (extra wiggle amplitude!)
	const tailPivot = new THREE.Group();
	tailPivot.position.set(0, -0.01, -0.42);
	rearPivot.add(tailPivot);
	addBox(tailPivot, 0.035, 0.16, 0.14, finMat, 0, 0, -0.06);
	addBox(tailPivot, 0.03, 0.14, 0.18, finMat, 0, 0.11, -0.14);
	addBox(tailPivot, 0.03, 0.14, 0.18, finMat, 0, -0.11, -0.14);
	parts.tail = tailPivot;
}

function buildCod(root, parts, faceSrc) {
	const bodyMat = getMat('#bfa074', { pattern: 'cod_scales', roughness: 0.48 });
	const finMat = getMat('#9a7d56', { roughness: 0.55 });
	const eyeMat = getMat('#0f172a', { roughness: 0.15 });
	const headMats = makeHeadMaterials(faceSrc, '#a6875e', { roughness: 0.55 });

	const swimGroup = new THREE.Group();
	swimGroup.position.y = 0.44;
	root.add(swimGroup);
	parts.floatBody = swimGroup;

	addBox(swimGroup, 0.22, 0.30, 0.50, bodyMat, 0, 0, 0.06);
	parts.head = addBox(swimGroup, 0.22, 0.26, 0.22, headMats, 0, -0.01, 0.40);
	addBox(swimGroup, 0.03, 0.06, 0.06, eyeMat, 0.115, 0.04, 0.42);
	addBox(swimGroup, 0.03, 0.06, 0.06, eyeMat, -0.115, 0.04, 0.42);
	// Tall cod dorsal fin
	addBox(swimGroup, 0.03, 0.14, 0.38, finMat, 0, 0.22, 0.02);
	parts.finL = addPivotBox(swimGroup, 0.16, 0.03, 0.12, finMat, 0.11, -0.09, 0.16, 0.07, -0.02, -0.02);
	parts.finR = addPivotBox(swimGroup, 0.16, 0.03, 0.12, finMat, -0.11, -0.09, 0.16, -0.07, -0.02, -0.02);
	parts.tail = addPivotBox(swimGroup, 0.035, 0.28, 0.22, finMat, 0, 0, -0.19, 0, 0, -0.11);
}

function buildTropicalFish(root, parts, faceSrc) {
	const bodyMat = getMat('#fb923c', { pattern: 'stripes', c2: '#ffffff', c3: '#22d3ee', roughness: 0.4 });
	const finMat = getMat('#22d3ee', { roughness: 0.35, emissive: '#06b6d4', emissiveIntensity: 0.25 });
	const headMats = makeHeadMaterials(faceSrc, '#fb923c', { roughness: 0.45 });

	const swimGroup = new THREE.Group();
	swimGroup.position.y = 0.48;
	root.add(swimGroup);
	parts.floatBody = swimGroup;

	addBox(swimGroup, 0.14, 0.42, 0.44, bodyMat, 0, 0, 0.04);
	parts.head = addBox(swimGroup, 0.15, 0.28, 0.16, headMats, 0, 0, 0.31);
	addBox(swimGroup, 0.03, 0.18, 0.34, finMat, 0, 0.29, -0.02);
	addBox(swimGroup, 0.03, 0.16, 0.30, finMat, 0, -0.28, -0.02);
	parts.finL = addPivotBox(swimGroup, 0.16, 0.03, 0.12, finMat, 0.07, -0.06, 0.1, 0.08, 0, 0);
	parts.finR = addPivotBox(swimGroup, 0.16, 0.03, 0.12, finMat, -0.07, -0.06, 0.1, -0.08, 0, 0);
	parts.tail = addPivotBox(swimGroup, 0.03, 0.32, 0.24, finMat, 0, 0, -0.18, 0, 0, -0.12);
}

function buildPufferfish(root, parts, faceSrc) {
	const bodyMat = getMat('#e8b84b', { pattern: 'noise', c2: '#d49a35', c3: '#f7e199', roughness: 0.55 });
	const bellyMat = getMat('#f7e8c0', { roughness: 0.65 });
	const spineMat = getMat('#fef08a', { roughness: 0.45 });
	const headMats = makeHeadMaterials(faceSrc, '#e8b84b', { roughness: 0.55 });

	const swimGroup = new THREE.Group();
	swimGroup.position.y = 0.48;
	root.add(swimGroup);
	parts.floatBody = swimGroup;
	parts.puffGroup = swimGroup;

	addBox(swimGroup, 0.48, 0.46, 0.48, headMats, 0, 0, 0);
	addBox(swimGroup, 0.42, 0.12, 0.42, bellyMat, 0, -0.20, 0);
	// Spikes protruding on all axes!
	const spikeCoords = [
		[0, 0.29, 0.12], [0, 0.29, -0.12], [0.16, 0.27, 0], [-0.16, 0.27, 0],
		[0.29, 0.08, 0.12], [0.29, -0.08, -0.12], [-0.29, 0.08, 0.12], [-0.29, -0.08, -0.12],
		[0.14, 0.06, -0.29], [-0.14, -0.06, -0.29], [0, -0.28, 0.12], [0, -0.28, -0.12],
	];
	for (const [sx, sy, sz] of spikeCoords) {
		addBox(swimGroup, 0.07, 0.07, 0.07, spineMat, sx, sy, sz);
	}
	parts.finL = addPivotBox(swimGroup, 0.16, 0.05, 0.12, bodyMat, 0.25, -0.02, 0.06, 0.08, 0, 0);
	parts.finR = addPivotBox(swimGroup, 0.16, 0.05, 0.12, bodyMat, -0.25, -0.02, 0.06, -0.08, 0, 0);
	parts.tail = addPivotBox(swimGroup, 0.04, 0.18, 0.14, bodyMat, 0, 0, -0.24, 0, 0, -0.07);
}

function buildTadpole(root, parts, faceSrc) {
	const bodyMat = getMat('#5a4636', { pattern: 'noise', c2: '#423326', roughness: 0.4 });
	const headMats = makeHeadMaterials(faceSrc, '#5a4636', { roughness: 0.45 });
	const swimGroup = new THREE.Group();
	swimGroup.position.y = 0.36;
	root.add(swimGroup);
	parts.floatBody = swimGroup;
	parts.head = addBox(swimGroup, 0.26, 0.22, 0.30, headMats, 0, 0, 0.12);
	parts.tail = addPivotBox(swimGroup, 0.03, 0.15, 0.42, bodyMat, 0, 0, -0.03, 0, 0, -0.21);
}

function buildShark(root, parts, faceSrc) {
	const topMat = getMat('#64748b', { pattern: 'noise', c2: '#475569', roughness: 0.38, metalness: 0.12 });
	const bellyMat = getMat('#e2e8f0', { roughness: 0.5 });
	const teethMat = getMat('#ffffff', { roughness: 0.25 });
	const headMats = makeHeadMaterials(faceSrc, '#64748b', { roughness: 0.4 });

	const swimGroup = new THREE.Group();
	swimGroup.position.y = 0.54;
	root.add(swimGroup);
	parts.floatBody = swimGroup;

	addBox(swimGroup, 0.46, 0.36, 0.88, topMat, 0, 0.05, 0.08);
	addBox(swimGroup, 0.40, 0.14, 0.80, bellyMat, 0, -0.16, 0.08);
	parts.head = addBox(swimGroup, 0.42, 0.28, 0.38, headMats, 0, 0.04, 0.64);
	// Snout & toothed jaw
	addBox(swimGroup, 0.34, 0.12, 0.24, topMat, 0, 0.09, 0.88);
	addBox(swimGroup, 0.30, 0.08, 0.20, bellyMat, 0, -0.10, 0.82);
	addBox(swimGroup, 0.26, 0.05, 0.04, teethMat, 0, -0.03, 0.90);
	// Iconic tall shark dorsal fin!
	addBox(swimGroup, 0.06, 0.34, 0.28, topMat, 0, 0.36, 0.08);
	addBox(swimGroup, 0.05, 0.16, 0.16, topMat, 0, 0.52, -0.02);
	// Wide pectoral fins
	parts.finL = addPivotBox(swimGroup, 0.42, 0.05, 0.26, topMat, 0.23, -0.08, 0.24, 0.20, -0.03, -0.04);
	parts.finR = addPivotBox(swimGroup, 0.42, 0.05, 0.26, topMat, -0.23, -0.08, 0.24, -0.20, -0.03, -0.04);
	// Articulated rear & crescent tail
	const rear = new THREE.Group();
	rear.position.set(0, 0, -0.36);
	swimGroup.add(rear);
	addBox(rear, 0.30, 0.26, 0.46, topMat, 0, 0.02, -0.22);
	parts.rearBody = rear;
	const tail = new THREE.Group();
	tail.position.set(0, 0.02, -0.45);
	rear.add(tail);
	addBox(tail, 0.05, 0.34, 0.20, topMat, 0, 0.18, -0.10);
	addBox(tail, 0.05, 0.24, 0.18, topMat, 0, -0.14, -0.08);
	parts.tail = tail;
}

function buildWhale(root, parts, faceSrc) {
	const topMat = getMat('#1e3a5f', { pattern: 'noise', c2: '#172554', roughness: 0.42, metalness: 0.15 });
	const bellyMat = getMat('#cbd5e1', { pattern: 'stripes', c2: '#94a3b8', roughness: 0.55 });
	const headMats = makeHeadMaterials(faceSrc, '#1e3a5f', { roughness: 0.42 });

	const swimGroup = new THREE.Group();
	swimGroup.position.y = 0.62;
	root.add(swimGroup);
	parts.floatBody = swimGroup;

	addBox(swimGroup, 0.72, 0.54, 1.08, topMat, 0, 0.08, 0.06);
	addBox(swimGroup, 0.64, 0.20, 0.98, bellyMat, 0, -0.22, 0.08);
	parts.head = addBox(swimGroup, 0.68, 0.48, 0.42, headMats, 0, 0.04, 0.72);
	parts.finL = addPivotBox(swimGroup, 0.50, 0.07, 0.32, topMat, 0.36, -0.12, 0.22, 0.24, -0.05, 0);
	parts.finR = addPivotBox(swimGroup, 0.50, 0.07, 0.32, topMat, -0.36, -0.12, 0.22, -0.24, -0.05, 0);
	const rear = new THREE.Group();
	rear.position.set(0, 0, -0.48);
	swimGroup.add(rear);
	addBox(rear, 0.44, 0.36, 0.48, topMat, 0, 0.02, -0.22);
	parts.rearBody = rear;
	// Horizontal whale flukes!
	parts.tail = addPivotBox(rear, 0.78, 0.07, 0.30, topMat, 0, 0.02, -0.46, 0, 0, -0.14);
}

function buildDolphin(root, parts, faceSrc) {
	const topMat = getMat('#6b8cae', { pattern: 'noise', c2: '#557494', roughness: 0.36 });
	const bellyMat = getMat('#dbeafe', { roughness: 0.5 });
	const headMats = makeHeadMaterials(faceSrc, '#6b8cae', { roughness: 0.4 });

	const swimGroup = new THREE.Group();
	swimGroup.position.y = 0.50;
	root.add(swimGroup);
	parts.floatBody = swimGroup;

	addBox(swimGroup, 0.32, 0.28, 0.62, topMat, 0, 0.03, 0.06);
	addBox(swimGroup, 0.28, 0.08, 0.54, bellyMat, 0, -0.12, 0.06);
	parts.head = addBox(swimGroup, 0.28, 0.24, 0.24, headMats, 0, 0.02, 0.46);
	// Slender dolphin snout
	addBox(swimGroup, 0.14, 0.10, 0.20, topMat, 0, -0.03, 0.66);
	// Curved dorsal fin
	addBox(swimGroup, 0.05, 0.20, 0.18, topMat, 0, 0.24, 0.02);
	parts.finL = addPivotBox(swimGroup, 0.26, 0.04, 0.14, topMat, 0.16, -0.06, 0.16, 0.12, -0.03, 0);
	parts.finR = addPivotBox(swimGroup, 0.26, 0.04, 0.14, topMat, -0.16, -0.06, 0.16, -0.12, -0.03, 0);
	const rear = addPivotBox(swimGroup, 0.20, 0.18, 0.36, topMat, 0, 0, -0.25, 0, 0, -0.18);
	parts.rearBody = rear;
	parts.tail = addPivotBox(rear, 0.42, 0.05, 0.20, topMat, 0, 0, -0.36, 0, 0, -0.10);
}

function buildAxolotl(root, parts, faceSrc) {
	const pinkMat = getMat('#f4a6c8', { pattern: 'noise', c2: '#ec89b5', roughness: 0.45 });
	const gillMat = getMat('#e11d74', { roughness: 0.4, emissive: '#be185d', emissiveIntensity: 0.18 });
	const headMats = makeHeadMaterials(faceSrc, '#f4a6c8', { roughness: 0.45 });

	const swimGroup = new THREE.Group();
	swimGroup.position.y = 0.28;
	root.add(swimGroup);
	parts.floatBody = swimGroup;

	addBox(swimGroup, 0.30, 0.18, 0.48, pinkMat, 0, 0, 0.02);
	parts.head = addBox(swimGroup, 0.34, 0.22, 0.26, headMats, 0, 0.02, 0.36);
	// 6 iconic feathery external gills!
	addBox(swimGroup, 0.16, 0.04, 0.04, gillMat, 0.24, 0.10, 0.32);
	addBox(swimGroup, 0.18, 0.04, 0.04, gillMat, 0.25, 0.02, 0.32);
	addBox(swimGroup, 0.15, 0.04, 0.04, gillMat, 0.23, -0.06, 0.32);
	addBox(swimGroup, 0.16, 0.04, 0.04, gillMat, -0.24, 0.10, 0.32);
	addBox(swimGroup, 0.18, 0.04, 0.04, gillMat, -0.25, 0.02, 0.32);
	addBox(swimGroup, 0.15, 0.04, 0.04, gillMat, -0.23, -0.06, 0.32);
	// Top crest + 4 stubby legs + finned tail
	addBox(swimGroup, 0.04, 0.08, 0.40, gillMat, 0, 0.12, -0.02);
	parts.legFL = addPivotBox(swimGroup, 0.08, 0.14, 0.08, pinkMat, 0.18, -0.06, 0.16, 0.04, -0.05, 0);
	parts.legFR = addPivotBox(swimGroup, 0.08, 0.14, 0.08, pinkMat, -0.18, -0.06, 0.16, -0.04, -0.05, 0);
	parts.legBL = addPivotBox(swimGroup, 0.08, 0.14, 0.08, pinkMat, 0.18, -0.06, -0.14, 0.04, -0.05, 0);
	parts.legBR = addPivotBox(swimGroup, 0.08, 0.14, 0.08, pinkMat, -0.18, -0.06, -0.14, -0.04, -0.05, 0);
	parts.tail = addPivotBox(swimGroup, 0.04, 0.18, 0.44, gillMat, 0, 0.02, -0.22, 0, 0, -0.22);
}

function buildTurtle(root, parts, faceSrc) {
	const shellMat = getMat('#2f7d32', { pattern: 'spots', c2: '#1b5e20', roughness: 0.65 });
	const bellyMat = getMat('#d9c898', { roughness: 0.72 });
	const skinMat = getMat('#4caf50', { pattern: 'noise', c2: '#388e3c', roughness: 0.65 });
	const headMats = makeHeadMaterials(faceSrc, '#4caf50', { roughness: 0.65 });

	addBox(root, 0.56, 0.22, 0.64, shellMat, 0, 0.24, -0.02);
	addBox(root, 0.44, 0.10, 0.50, shellMat, 0, 0.37, -0.02);
	addBox(root, 0.48, 0.08, 0.54, bellyMat, 0, 0.11, -0.02);
	parts.head = addBox(root, 0.24, 0.20, 0.26, headMats, 0, 0.18, 0.42);
	parts.finL = addPivotBox(root, 0.30, 0.06, 0.16, skinMat, 0.26, 0.12, 0.20, 0.14, -0.02, 0);
	parts.finR = addPivotBox(root, 0.30, 0.06, 0.16, skinMat, -0.26, 0.12, 0.20, -0.14, -0.02, 0);
	parts.legBL = addPivotBox(root, 0.18, 0.06, 0.20, skinMat, 0.20, 0.10, -0.28, 0.08, -0.02, -0.08);
	parts.legBR = addPivotBox(root, 0.18, 0.06, 0.20, skinMat, -0.20, 0.10, -0.28, -0.08, -0.02, -0.08);
}

function buildSquid(root, parts, faceSrc, isGlow) {
	const bodyMat = isGlow
		? getMat('#164e63', { pattern: 'sculk', roughness: 0.35, emissive: '#06b6d4', emissiveIntensity: 0.55 })
		: getMat('#2c3e5a', { pattern: 'noise', c2: '#1e293b', roughness: 0.48 });
	const headMats = makeHeadMaterials(faceSrc, isGlow ? '#164e63' : '#2c3e5a', {
		emissive: isGlow ? '#22d3ee' : null,
		emissiveIntensity: 0.4,
	});
	const swimGroup = new THREE.Group();
	swimGroup.position.y = 0.62;
	root.add(swimGroup);
	parts.floatBody = swimGroup;

	parts.head = addBox(swimGroup, 0.42, 0.50, 0.42, headMats, 0, 0.14, 0);
	parts.tentacles = [];
	for (let i = 0; i < 8; i++) {
		const a = (i / 8) * Math.PI * 2;
		const t = addPivotBox(swimGroup, 0.07, 0.42, 0.07, bodyMat, Math.cos(a) * 0.15, -0.10, Math.sin(a) * 0.15, 0, -0.20, 0);
		parts.tentacles.push(t);
	}
}

function buildJellyfish(root, parts, faceSrc) {
	const bellMat = getMat('#e879f9', { roughness: 0.2, opacity: 0.72, emissive: '#d946ef', emissiveIntensity: 0.5 });
	const coreMat = makeHeadMaterials(faceSrc, '#c084fc', { emissive: '#a855f7', emissiveIntensity: 0.45 });
	const tentMat = getMat('#67e8f9', { roughness: 0.25, opacity: 0.85, emissive: '#22d3ee', emissiveIntensity: 0.6 });

	const swimGroup = new THREE.Group();
	swimGroup.position.y = 0.66;
	root.add(swimGroup);
	parts.floatBody = swimGroup;

	addBox(swimGroup, 0.52, 0.34, 0.52, bellMat, 0, 0.16, 0);
	addBox(swimGroup, 0.36, 0.12, 0.36, bellMat, 0, 0.36, 0);
	parts.head = addBox(swimGroup, 0.28, 0.24, 0.28, coreMat, 0, 0.12, 0);
	parts.tentacles = [];
	for (let i = 0; i < 6; i++) {
		const a = (i / 6) * Math.PI * 2;
		const t = addPivotBox(swimGroup, 0.045, 0.48, 0.045, tentMat, Math.cos(a) * 0.16, -0.02, Math.sin(a) * 0.16, 0, -0.24, 0);
		parts.tentacles.push(t);
	}
}

function buildNautilus(root, parts, faceSrc, isZombie) {
	const shell1 = isZombie ? '#1f4a45' : '#e6d3b3';
	const shell2 = isZombie ? '#4ade80' : '#b45338';
	const dynamicFace = isZombie ? '/assets/mobs/nautilus_zombie.png' : faceSrc;
	const shellMat = getMat(shell1, { pattern: 'stripes', c2: shell2, roughness: 0.45 });
	const headMats = makeHeadMaterials(dynamicFace, shell2, { emissive: isZombie ? '#2dd4bf' : null, emissiveIntensity: 0.35 });

	const swimGroup = new THREE.Group();
	swimGroup.position.y = 0.50;
	root.add(swimGroup);
	parts.floatBody = swimGroup;

	// Coiled spiral shell blocks
	addBox(swimGroup, 0.30, 0.44, 0.44, shellMat, 0, 0.08, -0.08);
	addBox(swimGroup, 0.34, 0.28, 0.28, shellMat, 0, 0.14, -0.10);
	parts.head = addBox(swimGroup, 0.26, 0.24, 0.24, headMats, 0, -0.04, 0.24);
	parts.tentacles = [];
	for (let i = 0; i < 5; i++) {
		const t = addPivotBox(swimGroup, 0.045, 0.045, 0.26, getMat(shell2), (i - 2) * 0.055, -0.10, 0.34, 0, -0.02, 0.12);
		parts.tentacles.push(t);
	}
}

function buildGuardian(root, parts, faceSrc, isElder) {
	const bodyColor = isElder ? '#cbd5e1' : '#3d8b7d';
	const spikeColor = isElder ? '#64748b' : '#f97316';
	const bodyMat = getMat(bodyColor, { pattern: 'noise', c2: isElder ? '#94a3b8' : '#28645a', roughness: 0.42, metalness: 0.2 });
	const spikeMat = getMat(spikeColor, { roughness: 0.35, emissive: isElder ? '#38bdf8' : '#ea580c', emissiveIntensity: 0.3 });
	const headMats = makeHeadMaterials(faceSrc, bodyColor, { roughness: 0.4 });

	const swimGroup = new THREE.Group();
	swimGroup.position.y = isElder ? 0.72 : 0.54;
	root.add(swimGroup);
	parts.floatBody = swimGroup;

	const s = isElder ? 0.68 : 0.46;
	parts.head = addBox(swimGroup, s, s, s, headMats, 0, 0, 0);
	// 12 extending guardian spikes
	const d = s * 0.56;
	const dirs = [
		[d, d, 0], [-d, d, 0], [d, -d, 0], [-d, -d, 0],
		[0, d, d], [0, d, -d], [0, -d, d], [0, -d, -d],
		[d, 0, d], [-d, 0, d], [d, 0, -d], [-d, 0, -d],
	];
	for (const [x, y, z] of dirs) {
		addBox(swimGroup, 0.08, 0.08, 0.08, spikeMat, x, y, z);
	}
	// Articulated prismarine tail
	const t1 = addPivotBox(swimGroup, s * 0.48, s * 0.48, s * 0.52, bodyMat, 0, 0, -s * 0.5, 0, 0, -s * 0.26);
	parts.rearBody = t1;
	parts.tail = addPivotBox(t1, 0.06, s * 0.65, s * 0.45, spikeMat, 0, 0, -s * 0.52, 0, 0, -s * 0.22);
}

function buildBarnacle(root, parts, faceSrc) {
	const shellMat = getMat('#5b21b6', { pattern: 'noise', c2: '#3b0764', roughness: 0.5 });
	const toothMat = getMat('#fde68a', { roughness: 0.35 });
	const headMats = makeHeadMaterials(faceSrc, '#5b21b6', { roughness: 0.45 });
	const swimGroup = new THREE.Group();
	swimGroup.position.y = 0.48;
	root.add(swimGroup);
	parts.floatBody = swimGroup;

	parts.head = addBox(swimGroup, 0.44, 0.36, 0.44, headMats, 0, 0.05, 0);
	// 4 armored jaw petals
	addBox(swimGroup, 0.36, 0.08, 0.22, shellMat, 0, 0.24, 0.24);
	addBox(swimGroup, 0.36, 0.08, 0.22, shellMat, 0, -0.14, 0.24);
	addBox(swimGroup, 0.08, 0.34, 0.22, shellMat, 0.24, 0.05, 0.24);
	addBox(swimGroup, 0.08, 0.34, 0.22, shellMat, -0.24, 0.05, 0.24);
	addBox(swimGroup, 0.24, 0.06, 0.06, toothMat, 0, 0.18, 0.34);
	parts.tentacles = [];
	for (let i = 0; i < 4; i++) {
		parts.tentacles.push(addPivotBox(swimGroup, 0.06, 0.36, 0.06, shellMat, (i - 1.5) * 0.12, -0.14, -0.08, 0, -0.18, 0));
	}
}

function buildOceanCoral(root, parts, faceSrc) {
	const coralMat = getMat('#14b8a6', { pattern: 'noise', c2: '#0f766e', roughness: 0.5, emissive: '#2dd4bf', emissiveIntensity: 0.45 });
	const pinkMat = getMat('#fb7185', { roughness: 0.5, emissive: '#f43f5e', emissiveIntensity: 0.3 });
	const headMats = makeHeadMaterials(faceSrc, '#14b8a6', { emissive: '#2dd4bf', emissiveIntensity: 0.4 });
	addBox(root, 0.54, 0.14, 0.54, getMat('#475569'), 0, 0.07, 0);
	parts.head = addBox(root, 0.34, 0.50, 0.34, headMats, 0, 0.38, 0);
	addBox(root, 0.14, 0.36, 0.14, coralMat, 0.24, 0.32, 0.08);
	addBox(root, 0.14, 0.30, 0.14, pinkMat, -0.24, 0.29, -0.06);
	addBox(root, 0.12, 0.24, 0.12, pinkMat, 0.06, 0.72, -0.04);
}

function buildCreeper(root, parts, faceSrc, champId, primary, secondary) {
	const tierColors = {
		creeper_1: ['#22c55e', '#15803d', null],
		creeper_2: ['#38bdf8', '#0284c7', '#4ade80'],
		creeper_3: ['#f97316', '#c2410c', '#fde047'],
		creeper_4: ['#a855f7', '#7e22ce', '#38bdf8'],
		creeper_5: ['#38bdf8', '#0369a1', '#fde047'],
	};
	const [c1, c2, glow] = tierColors[champId] || [primary || '#22c55e', secondary || '#15803d', null];
	const bodyMat = getMat(c1, { pattern: 'creeper_skin', c2, c3: glow, roughness: 0.75 });
	const headMats = makeHeadMaterials(faceSrc, c1, { pattern: 'creeper_skin', c2, emissive: glow, emissiveIntensity: glow ? 0.25 : 0 });

	// 4 splayed stubby Minecraft creeper feet
	parts.legFL = addPivotBox(root, 0.17, 0.26, 0.17, bodyMat, 0.11, 0.26, 0.13, 0, -0.13, 0);
	parts.legFR = addPivotBox(root, 0.17, 0.26, 0.17, bodyMat, -0.11, 0.26, 0.13, 0, -0.13, 0);
	parts.legBL = addPivotBox(root, 0.17, 0.26, 0.17, bodyMat, 0.11, 0.26, -0.13, 0, -0.13, 0);
	parts.legBR = addPivotBox(root, 0.17, 0.26, 0.17, bodyMat, -0.11, 0.26, -0.13, 0, -0.13, 0);
	// Slender tall armless torso
	addBox(root, 0.34, 0.56, 0.22, bodyMat, 0, 0.54, 0);
	// Iconic cube head
	parts.head = addBox(root, 0.38, 0.38, 0.38, headMats, 0, 1.01, 0);

	// Charged Creeper glowing energy shell for tier 4 & 5
	if (champId === 'creeper_4' || champId === 'creeper_5') {
		const auraMat = getMat('#38bdf8', { opacity: 0.26, emissive: '#38bdf8', emissiveIntensity: 0.9, roughness: 0.1 });
		parts.chargeAura = addBox(root, 0.46, 1.02, 0.46, auraMat, 0, 0.72, 0, false);
	}
}

function buildArthropod(root, parts, faceSrc, champId, primary, secondary) {
	const c1 = primary || '#334155';
	const c2 = secondary || '#1e293b';
	const bodyMat = getMat(c1, { pattern: 'noise', c2, roughness: 0.6 });
	const darkMat = getMat(c2, { roughness: 0.7 });
	const headMats = makeHeadMaterials(faceSrc, c1, { roughness: 0.55 });

	if (champId === 'crab') {
		addBox(root, 0.54, 0.20, 0.42, getMat('#dc2626', { pattern: 'noise', c2: '#991b1b', roughness: 0.45 }), 0, 0.24, 0);
		parts.head = addBox(root, 0.30, 0.16, 0.20, headMats, 0, 0.36, 0.14);
		// Raised oversized claws!
		const clawMat = getMat('#ef4444', { roughness: 0.4 });
		parts.armL = addPivotBox(root, 0.16, 0.18, 0.26, clawMat, 0.30, 0.28, 0.22, 0.04, 0.04, 0.10);
		parts.armR = addPivotBox(root, 0.16, 0.18, 0.26, clawMat, -0.30, 0.28, 0.22, -0.04, 0.04, 0.10);
		parts.spiderLegs = [];
		for (let i = 0; i < 3; i++) {
			const z = -0.14 + i * 0.14;
			parts.spiderLegs.push(addPivotBox(root, 0.26, 0.05, 0.05, clawMat, 0.26, 0.18, z, 0.12, -0.08, 0));
			parts.spiderLegs.push(addPivotBox(root, 0.26, 0.05, 0.05, clawMat, -0.26, 0.18, z, -0.12, -0.08, 0));
		}
		return;
	}

	if (champId === 'desert_scorpion') {
		const sandMat = getMat('#d97706', { pattern: 'noise', c2: '#92400e', roughness: 0.55 });
		const venomMat = getMat('#84cc16', { emissive: '#65a30d', emissiveIntensity: 0.65, roughness: 0.3 });
		addBox(root, 0.36, 0.18, 0.50, sandMat, 0, 0.24, 0);
		parts.head = addBox(root, 0.28, 0.18, 0.24, headMats, 0, 0.26, 0.32);
		parts.armL = addPivotBox(root, 0.12, 0.10, 0.28, sandMat, 0.22, 0.24, 0.30, 0.04, 0, 0.14);
		parts.armR = addPivotBox(root, 0.12, 0.10, 0.28, sandMat, -0.22, 0.24, 0.30, -0.04, 0, 0.14);
		// Iconic curved arched scorpion stinger tail!
		const tail = new THREE.Group();
		tail.position.set(0, 0.28, -0.24);
		root.add(tail);
		addBox(tail, 0.12, 0.22, 0.12, sandMat, 0, 0.10, -0.08);
		addBox(tail, 0.10, 0.22, 0.10, sandMat, 0, 0.30, -0.04);
		addBox(tail, 0.09, 0.10, 0.24, sandMat, 0, 0.42, 0.10);
		addBox(tail, 0.08, 0.10, 0.12, venomMat, 0, 0.36, 0.24);
		parts.tail = tail;
		parts.spiderLegs = [];
		for (let i = 0; i < 3; i++) {
			const z = -0.15 + i * 0.15;
			parts.spiderLegs.push(addPivotBox(root, 0.28, 0.05, 0.05, sandMat, 0.18, 0.20, z, 0.12, -0.10, 0));
			parts.spiderLegs.push(addPivotBox(root, 0.28, 0.05, 0.05, sandMat, -0.18, 0.20, z, -0.12, -0.10, 0));
		}
		return;
	}

	if (champId === 'silverfish' || champId === 'endermite') {
		const isEnd = champId === 'endermite';
		const segMat = getMat(isEnd ? '#6b21a8' : '#94a3b8', {
			pattern: 'noise',
			c2: isEnd ? '#4c1d95' : '#64748b',
			emissive: isEnd ? '#a855f7' : null,
			emissiveIntensity: 0.35,
		});
		parts.head = addBox(root, 0.26, 0.20, 0.22, headMats, 0, 0.12, 0.28);
		addBox(root, 0.32, 0.22, 0.20, segMat, 0, 0.13, 0.08);
		addBox(root, 0.24, 0.18, 0.18, segMat, 0, 0.11, -0.10);
		parts.tail = addPivotBox(root, 0.16, 0.12, 0.26, segMat, 0, 0.08, -0.19, 0, 0, -0.13);
		return;
	}

	// Spider / Cave Spider / Ant
	const isAnt = champId === 'ant';
	const s = champId === 'cave_spider' ? 0.84 : isAnt ? 0.88 : 1.05;
	parts.head = addBox(root, 0.30 * s, 0.26 * s, 0.28 * s, headMats, 0, 0.26 * s, 0.28 * s);
	addBox(root, 0.26 * s, 0.22 * s, 0.24 * s, bodyMat, 0, 0.24 * s, 0.02 * s);
	addBox(root, 0.42 * s, 0.34 * s, 0.44 * s, bodyMat, 0, 0.28 * s, -0.30 * s);
	if (isAnt) {
		addBox(root, 0.03, 0.16, 0.03, darkMat, 0.08, 0.38, 0.38);
		addBox(root, 0.03, 0.16, 0.03, darkMat, -0.08, 0.38, 0.38);
	}
	parts.spiderLegs = [];
	const legPairs = isAnt ? 3 : 4;
	for (let i = 0; i < legPairs; i++) {
		const z = (-0.12 + i * 0.10) * s;
		const l = addPivotBox(root, 0.44 * s, 0.055 * s, 0.055 * s, darkMat, 0.14 * s, 0.24 * s, z, 0.20 * s, -0.10 * s, 0);
		l.rotation.z = -0.35;
		const r = addPivotBox(root, 0.44 * s, 0.055 * s, 0.055 * s, darkMat, -0.14 * s, 0.24 * s, z, -0.20 * s, -0.10 * s, 0);
		r.rotation.z = 0.35;
		parts.spiderLegs.push(l, r);
	}
}

function buildBoss(root, parts, faceSrc, champId) {
	if (champId === 'ender_dragon') {
		const scaleMat = getMat('#18181b', { pattern: 'noise', c2: '#27272a', roughness: 0.4, metalness: 0.35 });
		const ridgeMat = getMat('#52525b', { roughness: 0.35, metalness: 0.5 });
		const wingMem = getMat('#2e1065', { roughness: 0.5, opacity: 0.92, emissive: '#7e22ce', emissiveIntensity: 0.25 });
		const eyeMat = getMat('#e879f9', { emissive: '#d946ef', emissiveIntensity: 1.0 });
		const headMats = makeHeadMaterials(faceSrc, '#18181b', { emissive: '#a855f7', emissiveIntensity: 0.25 });

		const fly = new THREE.Group();
		fly.position.y = 0.78;
		root.add(fly);
		parts.floatBody = fly;

		// Dragon torso & spine ridges
		addBox(fly, 0.54, 0.44, 0.94, scaleMat, 0, 0, 0);
		addBox(fly, 0.10, 0.14, 0.16, ridgeMat, 0, 0.28, 0.22);
		addBox(fly, 0.10, 0.14, 0.16, ridgeMat, 0, 0.28, -0.02);
		addBox(fly, 0.10, 0.14, 0.16, ridgeMat, 0, 0.28, -0.26);
		// Long neck + horned snout head
		addBox(fly, 0.22, 0.22, 0.44, scaleMat, 0, 0.14, 0.62);
		const head = new THREE.Group();
		head.position.set(0, 0.22, 0.92);
		fly.add(head);
		addBox(head, 0.36, 0.30, 0.36, headMats, 0, 0, 0);
		addBox(head, 0.26, 0.12, 0.28, scaleMat, 0, -0.02, 0.28);
		addBox(head, 0.24, 0.08, 0.24, scaleMat, 0, -0.14, 0.24);
		addBox(head, 0.06, 0.06, 0.18, ridgeMat, 0.12, 0.18, -0.04);
		addBox(head, 0.06, 0.06, 0.18, ridgeMat, -0.12, 0.18, -0.04);
		addBox(head, 0.08, 0.05, 0.04, eyeMat, 0.12, 0.04, 0.19);
		addBox(head, 0.08, 0.05, 0.04, eyeMat, -0.12, 0.04, 0.19);
		parts.head = head;

		// Giant flapping dragon wings!
		const wL = new THREE.Group();
		wL.position.set(0.26, 0.16, 0.18);
		fly.add(wL);
		addBox(wL, 0.72, 0.06, 0.08, scaleMat, 0.36, 0, 0);
		addBox(wL, 0.76, 0.03, 0.62, wingMem, 0.40, -0.02, -0.28);
		const wR = new THREE.Group();
		wR.position.set(-0.26, 0.16, 0.18);
		fly.add(wR);
		addBox(wR, 0.72, 0.06, 0.08, scaleMat, -0.36, 0, 0);
		addBox(wR, 0.76, 0.03, 0.62, wingMem, -0.40, -0.02, -0.28);
		parts.wingL = wL;
		parts.wingR = wR;

		// Articulated tail
		const tail = new THREE.Group();
		tail.position.set(0, 0.02, -0.46);
		fly.add(tail);
		addBox(tail, 0.22, 0.20, 0.44, scaleMat, 0, 0, -0.22);
		addBox(tail, 0.16, 0.16, 0.40, scaleMat, 0, 0.02, -0.58);
		parts.tail = tail;
		return;
	}

	if (champId === 'warden') {
		const sculkMat = getMat('#0f2c36', { pattern: 'sculk', roughness: 0.55, metalness: 0.15 });
		const boneMat = getMat('#d6d3c4', { roughness: 0.65 });
		const soulMat = getMat('#2dd4bf', { emissive: '#14b8a6', emissiveIntensity: 0.95, roughness: 0.2 });
		const headMats = makeHeadMaterials(faceSrc, '#0f2c36', { pattern: 'sculk' });

		parts.legL = addPivotBox(root, 0.26, 0.46, 0.26, sculkMat, 0.18, 0.46, 0, 0, -0.23, 0);
		parts.legR = addPivotBox(root, 0.26, 0.46, 0.26, sculkMat, -0.18, 0.46, 0, 0, -0.23, 0);
		// Broad hulking Warden torso + glowing cyan soul ribcage core!
		addBox(root, 0.76, 0.72, 0.44, sculkMat, 0, 0.82, 0);
		parts.soulCore = addBox(root, 0.44, 0.40, 0.06, soulMat, 0, 0.82, 0.21);
		addBox(root, 0.48, 0.07, 0.08, boneMat, 0, 0.94, 0.22);
		addBox(root, 0.48, 0.07, 0.08, boneMat, 0, 0.82, 0.22);
		addBox(root, 0.48, 0.07, 0.08, boneMat, 0, 0.70, 0.22);
		// Huge low-hanging muscular arms
		parts.armL = addPivotBox(root, 0.24, 0.84, 0.24, sculkMat, 0.50, 1.12, 0, 0, -0.40, 0);
		parts.armR = addPivotBox(root, 0.24, 0.84, 0.24, sculkMat, -0.50, 1.12, 0, 0, -0.40, 0);
		// Iconic head with twin jagged vibrating sculk tendril-antlers!
		const head = new THREE.Group();
		head.position.set(0, 1.38, 0.04);
		root.add(head);
		addBox(head, 0.50, 0.44, 0.44, headMats, 0, 0, 0);
		parts.tendrilL = addPivotBox(head, 0.18, 0.34, 0.08, soulMat, 0.28, 0.16, 0, 0.08, 0.14, 0);
		parts.tendrilR = addPivotBox(head, 0.18, 0.34, 0.08, soulMat, -0.28, 0.16, 0, -0.08, 0.14, 0);
		parts.head = head;
		return;
	}

	if (champId === 'wither_boss') {
		const witherMat = getMat('#1e1e24', { pattern: 'noise', c2: '#0f172a', roughness: 0.45, metalness: 0.35 });
		const headMats = makeHeadMaterials(faceSrc, '#1e1e24', { emissive: '#38bdf8', emissiveIntensity: 0.35 });
		const fly = new THREE.Group();
		fly.position.y = 0.72;
		root.add(fly);
		parts.floatBody = fly;

		// Ribcage spine
		addBox(fly, 0.18, 0.68, 0.18, witherMat, 0, 0, 0);
		addBox(fly, 0.86, 0.14, 0.18, witherMat, 0, 0.32, 0);
		addBox(fly, 0.48, 0.08, 0.22, witherMat, 0, 0.14, 0.02);
		addBox(fly, 0.44, 0.08, 0.22, witherMat, 0, -0.02, 0.02);
		addBox(fly, 0.36, 0.08, 0.20, witherMat, 0, -0.18, 0.02);
		// 3 Wither Skulls!
		parts.head = addBox(fly, 0.38, 0.38, 0.38, headMats, 0, 0.56, 0.04);
		addBox(fly, 0.28, 0.28, 0.28, headMats, 0.44, 0.48, 0.04);
		addBox(fly, 0.28, 0.28, 0.28, headMats, -0.44, 0.48, 0.04);
		return;
	}

	if (champId === 'mammoth') {
		const furMat = getMat('#5c3d28', { pattern: 'wool', c2: '#3f2818', roughness: 0.92 });
		const frostMat = getMat('#bae6fd', { roughness: 0.35 });
		const tuskMat = getMat('#fef3c7', { roughness: 0.3, metalness: 0.1 });
		const headMats = makeHeadMaterials(faceSrc, '#5c3d28', { pattern: 'wool', c2: '#3f2818' });

		parts.legFL = addPivotBox(root, 0.24, 0.46, 0.24, furMat, 0.26, 0.46, 0.32, 0, -0.23, 0);
		parts.legFR = addPivotBox(root, 0.24, 0.46, 0.24, furMat, -0.26, 0.46, 0.32, 0, -0.23, 0);
		parts.legBL = addPivotBox(root, 0.24, 0.46, 0.24, furMat, 0.26, 0.46, -0.32, 0, -0.23, 0);
		parts.legBR = addPivotBox(root, 0.24, 0.46, 0.24, furMat, -0.26, 0.46, -0.32, 0, -0.23, 0);
		addBox(root, 0.78, 0.62, 0.96, furMat, 0, 0.74, 0);
		addBox(root, 0.60, 0.14, 0.76, frostMat, 0, 1.08, 0.04);
		// Domed mammoth head + swinging trunk + huge curved ivory tusks!
		const head = new THREE.Group();
		head.position.set(0, 0.90, 0.58);
		root.add(head);
		addBox(head, 0.54, 0.54, 0.48, headMats, 0, 0, 0);
		addBox(head, 0.42, 0.22, 0.38, furMat, 0, 0.34, -0.02);
		// Floppy ears
		addBox(head, 0.10, 0.36, 0.24, furMat, 0.32, 0.02, -0.06);
		addBox(head, 0.10, 0.36, 0.24, furMat, -0.32, 0.02, -0.06);
		// Trunk
		parts.trunk = addPivotBox(head, 0.16, 0.52, 0.16, furMat, 0, -0.10, 0.26, 0, -0.24, 0.04);
		// Curved tusks
		addBox(head, 0.09, 0.09, 0.44, tuskMat, 0.20, -0.14, 0.36);
		addBox(head, 0.08, 0.24, 0.09, tuskMat, 0.20, -0.02, 0.56);
		addBox(head, 0.09, 0.09, 0.44, tuskMat, -0.20, -0.14, 0.36);
		addBox(head, 0.08, 0.24, 0.09, tuskMat, -0.20, -0.02, 0.56);
		parts.head = head;
		return;
	}

	buildGuardian(root, parts, faceSrc, true);
}

function buildFlying(root, parts, faceSrc, champId, primary, secondary, opts) {
	const fly = new THREE.Group();
	fly.position.y = 0.58;
	root.add(fly);
	parts.floatBody = fly;

	if (champId === 'bee') {
		const beeMat = getMat('#facc15', { pattern: 'stripes', c2: '#1e1b18', roughness: 0.72 });
		const wingMat = getMat('#f8fafc', { opacity: 0.72, roughness: 0.2 });
		const headMats = makeHeadMaterials(faceSrc, '#facc15', { pattern: 'stripes', c2: '#1e1b18' });
		parts.head = addBox(fly, 0.38, 0.34, 0.48, headMats, 0, 0, 0);
		addBox(fly, 0.38, 0.34, 0.40, beeMat, 0, 0, -0.06);
		addBox(fly, 0.03, 0.10, 0.10, getMat('#1e1b18'), 0.09, 0.16, 0.28);
		addBox(fly, 0.03, 0.10, 0.10, getMat('#1e1b18'), -0.09, 0.16, 0.28);
		addBox(fly, 0.04, 0.04, 0.10, getMat('#1e1b18'), 0, -0.04, -0.28);
		parts.wingL = addPivotBox(fly, 0.34, 0.03, 0.22, wingMat, 0.18, 0.18, 0.02, 0.17, 0, 0);
		parts.wingR = addPivotBox(fly, 0.34, 0.03, 0.22, wingMat, -0.18, 0.18, 0.02, -0.17, 0, 0);
		return;
	}

	if (champId === 'ghast' || champId === 'happy_ghast') {
		const isHappy = champId === 'happy_ghast';
		const whiteMat = getMat('#f1f5f9', { pattern: 'noise', c2: '#e2e8f0', roughness: 0.65 });
		const headMats = makeHeadMaterials(faceSrc, '#f1f5f9', { roughness: 0.65 });
		const s = isHappy ? 0.56 : 0.68;
		fly.position.y = 0.76;
		parts.head = addBox(fly, s, s, s, headMats, 0, 0.12, 0);
		if (isHappy) {
			// Cute goggles/harness on Happy Ghast
			addBox(fly, s + 0.04, 0.12, s + 0.04, getMat('#38bdf8', { roughness: 0.35 }), 0, 0.24, 0);
		}
		parts.tentacles = [];
		for (let gx = -1; gx <= 1; gx++) {
			for (let gz = -1; gz <= 1; gz++) {
				const t = addPivotBox(fly, 0.075, 0.36 + ((gx + gz + 4) % 2) * 0.1, 0.075, whiteMat, gx * 0.18, -s * 0.42, gz * 0.18, 0, -0.18, 0);
				parts.tentacles.push(t);
			}
		}
		return;
	}

	if (champId === 'blaze_breeze') {
		const isBreeze = Boolean(opts.isBreezeForm);
		const dynamicFace = isBreeze ? '/assets/mobs/breeze_face.png' : '/assets/mobs/blaze_face.png';
		const headColor = isBreeze ? '#9aa6c9' : '#e08b1b';
		const headMats = makeHeadMaterials(dynamicFace, headColor, {
			emissive: isBreeze ? '#38bdf8' : '#f97316',
			emissiveIntensity: isBreeze ? 0.35 : 0.45,
		});
		const headGroup = new THREE.Group();
		headGroup.position.set(0, 0.36, 0);
		fly.add(headGroup);
		addBox(headGroup, 0.38, 0.38, 0.38, headMats, 0, 0, 0);
		if (isBreeze) {
			// Iconic Minecraft Breeze furrowed swirling brow hood
			const browMat = getMat('#5f6c94', { roughness: 0.55 });
			addBox(headGroup, 0.42, 0.11, 0.42, browMat, 0, 0.16, 0.01);
		}
		parts.head = headGroup;

		const orbit = new THREE.Group();
		fly.add(orbit);
		parts.orbitGroup = orbit;
		if (isBreeze) {
			// Authentic swirling wind-charge funnel rings
			const windMat = getMat('#bae6fd', { opacity: 0.72, emissive: '#38bdf8', emissiveIntensity: 0.5, roughness: 0.2 });
			const coreRod = getMat('#64748b', { roughness: 0.4, metalness: 0.4 });
			addBox(fly, 0.14, 0.54, 0.14, coreRod, 0, -0.08, 0);
			addBox(orbit, 0.52, 0.11, 0.52, windMat, 0, 0.10, 0);
			addBox(orbit, 0.38, 0.11, 0.38, windMat, 0, -0.08, 0);
			addBox(orbit, 0.24, 0.11, 0.24, windMat, 0, -0.26, 0);
		} else {
			// Authentic Minecraft Blaze central smoke column + 12 orbiting fiery rods
			const smokeMat = getMat('#451a03', { opacity: 0.65, roughness: 0.85 });
			const rodMat = getMat('#fde047', { emissive: '#f97316', emissiveIntensity: 0.9, roughness: 0.25 });
			addBox(fly, 0.14, 0.46, 0.14, smokeMat, 0, -0.04, 0);
			for (let i = 0; i < 10; i++) {
				const a = (i / 10) * Math.PI * 2;
				const r = i < 4 ? 0.38 : i < 8 ? 0.28 : 0.18;
				const y = i < 4 ? 0.10 : i < 8 ? -0.10 : -0.28;
				addBox(orbit, 0.065, 0.30, 0.065, rodMat, Math.cos(a) * r, y, Math.sin(a) * r);
			}
		}
		return;
	}

	if (champId === 'wildfire') {
		const coreMat = getMat('#ea580c', { emissive: '#f97316', emissiveIntensity: 0.85, roughness: 0.3 });
		const shieldMat = getMat('#7c2d12', { pattern: 'stripes', c2: '#fbbf24', roughness: 0.35, metalness: 0.65 });
		const crownMat = getMat('#fde047', { roughness: 0.2, metalness: 0.9, emissive: '#f59e0b', emissiveIntensity: 0.4 });
		const headMats = makeHeadMaterials(faceSrc, '#ea580c', { emissive: '#f97316', emissiveIntensity: 0.55 });
		fly.position.y = 0.72;
		parts.head = addBox(fly, 0.42, 0.42, 0.42, headMats, 0, 0.36, 0);
		addBox(fly, 0.46, 0.12, 0.46, crownMat, 0, 0.62, 0);
		addBox(fly, 0.20, 0.62, 0.20, coreMat, 0, -0.06, 0);
		const orbit = new THREE.Group();
		fly.add(orbit);
		parts.orbitGroup = orbit;
		for (let i = 0; i < 4; i++) {
			const a = (i / 4) * Math.PI * 2;
			const sh = addBox(orbit, 0.38, 0.64, 0.08, shieldMat, Math.cos(a) * 0.48, -0.02, Math.sin(a) * 0.48);
			sh.rotation.y = -a + Math.PI / 2;
		}
		return;
	}

	if (champId === 'phantom') {
		const pMat = getMat('#3b5998', { pattern: 'noise', c2: '#253963', roughness: 0.5 });
		const boneMat = getMat('#cbd5e1', { roughness: 0.6 });
		const headMats = makeHeadMaterials(faceSrc, '#3b5998', { emissive: '#4ade80', emissiveIntensity: 0.3 });
		addBox(fly, 0.34, 0.16, 0.52, pMat, 0, 0, 0);
		addBox(fly, 0.26, 0.06, 0.42, boneMat, 0, 0.09, -0.02); // exposed phantom spine
		parts.head = addBox(fly, 0.32, 0.18, 0.26, headMats, 0, -0.02, 0.36);
		parts.wingL = addPivotBox(fly, 0.64, 0.04, 0.44, pMat, 0.16, 0.04, 0.04, 0.32, 0, 0);
		parts.wingR = addPivotBox(fly, 0.64, 0.04, 0.44, pMat, -0.16, 0.04, 0.04, -0.32, 0, 0);
		parts.tail = addPivotBox(fly, 0.14, 0.08, 0.42, pMat, 0, 0, -0.26, 0, 0, -0.21);
		return;
	}

	if (champId === 'firefly') {
		const darkMat = getMat('#1e293b', { roughness: 0.6 });
		const glowMat = getMat('#bef264', { emissive: '#a3e635', emissiveIntensity: 1.2, roughness: 0.2 });
		const wingMat = getMat('#e2e8f0', { opacity: 0.65 });
		parts.head = addBox(fly, 0.22, 0.18, 0.22, makeHeadMaterials(faceSrc, '#1e293b'), 0, 0, 0.12);
		addBox(fly, 0.20, 0.18, 0.22, glowMat, 0, 0, -0.10);
		parts.wingL = addPivotBox(fly, 0.24, 0.02, 0.14, wingMat, 0.10, 0.10, 0, 0.12, 0, 0);
		parts.wingR = addPivotBox(fly, 0.24, 0.02, 0.14, wingMat, -0.10, 0.10, 0, -0.12, 0, 0);
		return;
	}

	if (champId === 'dragonfly') {
		const bodyMat = getMat('#14b8a6', { roughness: 0.3, metalness: 0.5, emissive: '#0d9488', emissiveIntensity: 0.25 });
		const wingMat = getMat('#bae6fd', { opacity: 0.62, roughness: 0.15 });
		parts.head = addBox(fly, 0.26, 0.22, 0.22, makeHeadMaterials(faceSrc, '#14b8a6'), 0, 0.02, 0.28);
		addBox(fly, 0.18, 0.16, 0.26, bodyMat, 0, 0, 0.06);
		parts.tail = addPivotBox(fly, 0.10, 0.10, 0.56, bodyMat, 0, 0, -0.07, 0, 0, -0.28);
		parts.wingL = addPivotBox(fly, 0.52, 0.02, 0.14, wingMat, 0.09, 0.09, 0.10, 0.26, 0, 0);
		parts.wingR = addPivotBox(fly, 0.52, 0.02, 0.14, wingMat, -0.09, 0.09, 0.10, -0.26, 0, 0);
		return;
	}

	if (champId === 'duck') {
		fly.position.y = 0; // duck walks/waddles on ground
		parts.floatBody = null;
		const bodyMat = getMat('#e2e8f0', { pattern: 'noise', c2: '#cbd5e1', roughness: 0.78 });
		const headCol = '#15803d';
		const billMat = getMat('#f59e0b', { roughness: 0.45 });
		addBox(root, 0.34, 0.26, 0.46, bodyMat, 0, 0.32, 0);
		addBox(root, 0.22, 0.05, 0.22, getMat('#ffffff'), 0, 0.45, 0.18); // mallard white neck ring
		parts.head = addBox(root, 0.24, 0.24, 0.24, makeHeadMaterials(faceSrc, headCol), 0, 0.56, 0.20);
		addBox(root, 0.16, 0.06, 0.18, billMat, 0, 0.52, 0.38);
		parts.wingL = addPivotBox(root, 0.06, 0.18, 0.32, getMat('#94a3b8'), 0.20, 0.36, 0, 0, -0.06, 0);
		parts.wingR = addPivotBox(root, 0.06, 0.18, 0.32, getMat('#94a3b8'), -0.20, 0.36, 0, 0, -0.06, 0);
		parts.legL = addPivotBox(root, 0.08, 0.18, 0.12, billMat, 0.10, 0.18, 0.02, 0, -0.09, 0.03);
		parts.legR = addPivotBox(root, 0.08, 0.18, 0.12, billMat, -0.10, 0.18, 0.02, 0, -0.09, 0.03);
		return;
	}

	if (champId === 'parrot') {
		// Authentic Scarlet Macaw Minecraft Parrot: red body, yellow/blue wings, head crest & long tail
		const redMat = getMat('#dc2626', { pattern: 'noise', c2: '#b91c1c', roughness: 0.65 });
		const wingMat = getMat('#2563eb', { pattern: 'hstripes', c2: '#facc15', roughness: 0.55 });
		const blueMat = getMat('#1d4ed8', { roughness: 0.6 });
		const beakMat = getMat('#334155', { roughness: 0.45 });
		const headMats = makeHeadMaterials(faceSrc, '#dc2626');
		addBox(fly, 0.24, 0.34, 0.22, redMat, 0, -0.04, 0);
		const head = new THREE.Group();
		head.position.set(0, 0.22, 0.04);
		fly.add(head);
		addBox(head, 0.24, 0.24, 0.24, headMats, 0, 0, 0);
		addBox(head, 0.05, 0.16, 0.18, redMat, 0, 0.18, -0.02); // scarlet crest
		addBox(head, 0.09, 0.10, 0.12, beakMat, 0, -0.03, 0.16); // curved beak
		parts.head = head;
		parts.wingL = addPivotBox(fly, 0.42, 0.04, 0.24, wingMat, 0.12, 0.08, -0.02, 0.21, 0, 0);
		parts.wingR = addPivotBox(fly, 0.42, 0.04, 0.24, wingMat, -0.12, 0.08, -0.02, -0.21, 0, 0);
		parts.tail = addPivotBox(fly, 0.14, 0.04, 0.34, blueMat, 0, -0.18, -0.11, 0, -0.06, -0.17);
		return;
	}

	if (champId === 'bat') {
		// Authentic Minecraft Bat: fuzzy dark brown body, giant pointed ears, wide jagged leathery wings
		const furMat = getMat('#4a3c31', { pattern: 'noise', c2: '#332922', roughness: 0.8 });
		const earInner = getMat('#8c6b58', { roughness: 0.75 });
		const wingMat = getMat('#2c221d', { roughness: 0.7 });
		addBox(fly, 0.22, 0.28, 0.18, furMat, 0, -0.04, 0);
		const head = new THREE.Group();
		head.position.set(0, 0.18, 0.04);
		fly.add(head);
		addBox(head, 0.24, 0.22, 0.22, makeHeadMaterials(faceSrc, '#4a3c31'), 0, 0, 0);
		addBox(head, 0.09, 0.18, 0.05, furMat, 0.10, 0.18, 0);
		addBox(head, 0.05, 0.12, 0.06, earInner, 0.10, 0.17, 0.01);
		addBox(head, 0.09, 0.18, 0.05, furMat, -0.10, 0.18, 0);
		addBox(head, 0.05, 0.12, 0.06, earInner, -0.10, 0.17, 0.01);
		parts.head = head;
		parts.wingL = addPivotBox(fly, 0.56, 0.03, 0.30, wingMat, 0.11, 0.04, -0.04, 0.28, 0, 0);
		parts.wingR = addPivotBox(fly, 0.56, 0.03, 0.30, wingMat, -0.11, 0.04, -0.04, -0.28, 0, 0);
		return;
	}

	if (champId === 'vulture') {
		// Authentic Naturalist Vulture: hunched dark feathered body, fluffy white neck ruff, bald pink head & hooked yellow beak
		const featherMat = getMat('#3d2c24', { pattern: 'noise', c2: '#261b16', roughness: 0.8 });
		const ruffMat = getMat('#f1f5f9', { pattern: 'wool', c2: '#e2e8f0', roughness: 0.9 });
		const pinkMat = getMat('#d48c8c', { roughness: 0.65 });
		const beakMat = getMat('#eab308', { roughness: 0.45 });
		addBox(fly, 0.34, 0.34, 0.42, featherMat, 0, -0.06, -0.04);
		addBox(fly, 0.30, 0.14, 0.28, ruffMat, 0, 0.14, 0.12); // iconic white collar ruff
		const head = new THREE.Group();
		head.position.set(0, 0.26, 0.24);
		fly.add(head);
		addBox(head, 0.24, 0.24, 0.24, makeHeadMaterials(faceSrc, '#d48c8c'), 0, 0, 0);
		addBox(head, 0.10, 0.10, 0.16, beakMat, 0, -0.03, 0.18);
		addBox(head, 0.08, 0.07, 0.05, beakMat, 0, -0.09, 0.24); // hooked tip
		parts.head = head;
		parts.wingL = addPivotBox(fly, 0.64, 0.05, 0.34, featherMat, 0.17, 0.06, -0.04, 0.32, 0, 0);
		parts.wingR = addPivotBox(fly, 0.64, 0.05, 0.34, featherMat, -0.17, 0.06, -0.04, -0.32, 0, 0);
		return;
	}

	// Allay & Vex
	const isAllay = champId === 'allay';
	const isVex = champId === 'vex';
	const c1 = isAllay ? '#38bdf8' : '#7b8fa1';
	const c2 = isAllay ? '#bae6fd' : '#cbd5e1';
	const bodyMat = getMat(c1, {
		pattern: 'noise',
		c2,
		emissive: isAllay ? '#38bdf8' : null,
		emissiveIntensity: isAllay ? 0.55 : 0,
		roughness: 0.42,
	});
	const wingMat = getMat(c2, { opacity: 0.72, emissive: isAllay ? '#7dd3fc' : null, emissiveIntensity: isAllay ? 0.5 : 0, roughness: 0.3 });
	const headMats = makeHeadMaterials(faceSrc, c1, { emissive: isAllay ? '#38bdf8' : null, emissiveIntensity: isAllay ? 0.4 : 0 });

	addBox(fly, 0.20, 0.30, 0.18, bodyMat, 0, -0.06, 0);
	parts.head = addBox(fly, 0.28, 0.28, 0.28, headMats, 0, 0.22, 0.02);
	parts.armL = addPivotBox(fly, 0.07, 0.22, 0.07, bodyMat, 0.14, 0.06, 0.04, 0, -0.08, 0.06);
	parts.armR = addPivotBox(fly, 0.07, 0.22, 0.07, bodyMat, -0.14, 0.06, 0.04, 0, -0.08, 0.06);
	parts.wingL = addPivotBox(fly, 0.44, 0.03, 0.26, wingMat, 0.10, 0.08, -0.10, 0.22, 0.04, -0.04);
	parts.wingR = addPivotBox(fly, 0.44, 0.03, 0.26, wingMat, -0.10, 0.08, -0.10, -0.22, 0.04, -0.04);
	if (isVex) {
		const sw = buildWeaponMesh('sword', '#cbd5e1');
		sw.position.set(0, -0.16, 0.10);
		sw.rotation.x = Math.PI * 0.35;
		sw.scale.setScalar(0.62);
		parts.armR.add(sw);
	}
}

function buildQuadruped(root, parts, faceSrc, champId, primary, secondary, opts) {
	if (champId === 'chicken') {
		const white = getMat('#f8fafc', { pattern: 'wool', c2: '#e2e8f0', roughness: 0.85 });
		const red = getMat('#ef4444', { roughness: 0.6 });
		const beak = getMat('#f59e0b', { roughness: 0.5 });
		addBox(root, 0.34, 0.30, 0.44, white, 0, 0.34, 0);
		parts.head = addBox(root, 0.22, 0.26, 0.22, makeHeadMaterials(faceSrc, '#f8fafc'), 0, 0.58, 0.22);
		addBox(root, 0.05, 0.10, 0.14, red, 0, 0.74, 0.22); // comb
		addBox(root, 0.10, 0.07, 0.14, beak, 0, 0.56, 0.38); // beak
		addBox(root, 0.07, 0.08, 0.07, red, 0, 0.49, 0.36); // wattle
		parts.wingL = addPivotBox(root, 0.06, 0.20, 0.30, white, 0.20, 0.38, 0, 0, -0.06, 0);
		parts.wingR = addPivotBox(root, 0.06, 0.20, 0.30, white, -0.20, 0.38, 0, 0, -0.06, 0);
		parts.legL = addPivotBox(root, 0.06, 0.20, 0.08, beak, 0.09, 0.20, 0, 0, -0.10, 0);
		parts.legR = addPivotBox(root, 0.06, 0.20, 0.08, beak, -0.09, 0.20, 0, 0, -0.10, 0);
		return;
	}

	if (champId === 'frog') {
		const v = opts.frogVariant || 'temperate';
		const c1 = v === 'warm' ? '#f5e6cc' : v === 'cold' ? '#34d399' : '#d97736';
		const c2 = v === 'warm' ? '#d97706' : v === 'cold' ? '#047857' : '#9a4d1e';
		const dynamicFace = v === 'warm' ? '/assets/mobs/frog_warm.png' : v === 'cold' ? '/assets/mobs/frog_cold.png' : '/assets/mobs/frog.png';
		const mat = getMat(c1, { pattern: 'spots', c2, roughness: 0.45 });
		const eyeMat = getMat(c1, { roughness: 0.35 });
		const pupilMat = getMat('#0f172a', { roughness: 0.2 });
		addBox(root, 0.46, 0.22, 0.48, makeHeadMaterials(dynamicFace, c1, { pattern: 'spots', c2 }), 0, 0.20, 0);
		// Bulging Minecraft frog eyes on top!
		addBox(root, 0.12, 0.11, 0.12, eyeMat, 0.15, 0.35, 0.14);
		addBox(root, 0.07, 0.06, 0.04, pupilMat, 0.15, 0.36, 0.19);
		addBox(root, 0.12, 0.11, 0.12, eyeMat, -0.15, 0.35, 0.14);
		addBox(root, 0.07, 0.06, 0.04, pupilMat, -0.15, 0.36, 0.19);
		parts.legFL = addPivotBox(root, 0.10, 0.14, 0.12, mat, 0.22, 0.14, 0.14, 0.02, -0.07, 0);
		parts.legFR = addPivotBox(root, 0.10, 0.14, 0.12, mat, -0.22, 0.14, 0.14, -0.02, -0.07, 0);
		parts.legBL = addPivotBox(root, 0.14, 0.16, 0.20, mat, 0.24, 0.14, -0.16, 0.04, -0.07, -0.04);
		parts.legBR = addPivotBox(root, 0.14, 0.16, 0.20, mat, -0.24, 0.14, -0.16, -0.04, -0.07, -0.04);
		return;
	}

	if (champId === 'sniffer') {
		// Authentic Minecraft Sniffer: 6 thick legs, giant mossy-green back shell, huge floppy brick-red ears & wide ochre snout!
		const redMat = getMat('#9e342c', { pattern: 'noise', c2: '#7a251f', roughness: 0.8 });
		const mossMat = getMat('#4b9e36', { pattern: 'wool', c2: '#2e7020', roughness: 0.9 });
		const snoutMat = getMat('#eab308', { pattern: 'noise', c2: '#ca8a04', roughness: 0.65 });
		const headMats = makeHeadMaterials(faceSrc, '#9e342c', { roughness: 0.75 });
		const legH = 0.28;
		// 6 iconic Sniffer legs!
		parts.legFL = addPivotBox(root, 0.18, legH, 0.18, redMat, 0.34, legH, 0.42, 0, -legH / 2, 0);
		parts.legFR = addPivotBox(root, 0.18, legH, 0.18, redMat, -0.34, legH, 0.42, 0, -legH / 2, 0);
		addPivotBox(root, 0.18, legH, 0.18, redMat, 0.34, legH, 0.0, 0, -legH / 2, 0);
		addPivotBox(root, 0.18, legH, 0.18, redMat, -0.34, legH, 0.0, 0, -legH / 2, 0);
		parts.legBL = addPivotBox(root, 0.18, legH, 0.18, redMat, 0.34, legH, -0.42, 0, -legH / 2, 0);
		parts.legBR = addPivotBox(root, 0.18, legH, 0.18, redMat, -0.34, legH, -0.42, 0, -legH / 2, 0);
		// Massive mossy back shell + reddish underbody
		addBox(root, 0.86, 0.44, 1.12, redMat, 0, 0.46, 0);
		addBox(root, 0.92, 0.30, 1.18, mossMat, 0, 0.66, 0);
		// Wide head + massive flat yellow-ochre snout + huge drooping brick-red ears
		const head = new THREE.Group();
		head.position.set(0, 0.48, 0.72);
		root.add(head);
		addBox(head, 0.56, 0.46, 0.38, headMats, 0, 0, 0);
		addBox(head, 0.46, 0.24, 0.24, snoutMat, 0, -0.05, 0.28);
		addBox(head, 0.08, 0.44, 0.26, redMat, 0.34, -0.04, -0.04); // left floppy ear
		addBox(head, 0.08, 0.44, 0.26, redMat, -0.34, -0.04, -0.04); // right floppy ear
		parts.head = head;
		return;
	}

	if (champId === 'strider') {
		const sMat = getMat('#b9384a', { pattern: 'noise', c2: '#882334', roughness: 0.6 });
		const hairMat = getMat('#cbd5e1', { roughness: 0.8 });
		parts.head = addBox(root, 0.56, 0.44, 0.56, makeHeadMaterials(faceSrc, '#b9384a'), 0, 0.72, 0);
		addBox(root, 0.18, 0.05, 0.44, hairMat, 0.36, 0.82, 0);
		addBox(root, 0.18, 0.05, 0.44, hairMat, -0.36, 0.82, 0);
		parts.legL = addPivotBox(root, 0.14, 0.52, 0.14, sMat, 0.16, 0.52, 0, 0, -0.26, 0);
		parts.legR = addPivotBox(root, 0.14, 0.52, 0.14, sMat, -0.16, 0.52, 0, 0, -0.26, 0);
		return;
	}

	if (champId === 'rabbit') {
		const fur = getMat(primary || '#d6c5b3', { pattern: 'wool', c2: secondary || '#a89682', roughness: 0.88 });
		addBox(root, 0.28, 0.24, 0.38, fur, 0, 0.24, 0);
		const head = new THREE.Group();
		head.position.set(0, 0.40, 0.22);
		root.add(head);
		addBox(head, 0.24, 0.22, 0.24, makeHeadMaterials(faceSrc, primary || '#d6c5b3'), 0, 0, 0);
		// Tall twin rabbit ears!
		addBox(head, 0.07, 0.28, 0.06, fur, 0.07, 0.24, -0.02);
		addBox(head, 0.07, 0.28, 0.06, fur, -0.07, 0.24, -0.02);
		parts.head = head;
		addBox(root, 0.10, 0.10, 0.10, getMat('#ffffff'), 0, 0.26, -0.22); // cotton tail
		parts.legBL = addPivotBox(root, 0.10, 0.14, 0.22, fur, 0.12, 0.14, -0.10, 0, -0.07, 0.04);
		parts.legBR = addPivotBox(root, 0.10, 0.14, 0.22, fur, -0.12, 0.14, -0.10, 0, -0.07, 0.04);
		parts.legFL = addPivotBox(root, 0.08, 0.14, 0.08, fur, 0.10, 0.14, 0.14, 0, -0.07, 0);
		parts.legFR = addPivotBox(root, 0.08, 0.14, 0.08, fur, -0.10, 0.14, 0.14, 0, -0.07, 0);
		return;
	}

	if (champId === 'komodo_dragon') {
		const scaleMat = getMat('#4b6340', { pattern: 'spots', c2: '#2e3e27', roughness: 0.55 });
		addBox(root, 0.38, 0.22, 0.66, scaleMat, 0, 0.24, 0);
		parts.head = addBox(root, 0.30, 0.20, 0.34, makeHeadMaterials(faceSrc, '#4b6340'), 0, 0.26, 0.46);
		addBox(root, 0.06, 0.03, 0.18, getMat('#ef4444'), 0, 0.20, 0.68); // forked tongue
		parts.legFL = addPivotBox(root, 0.12, 0.18, 0.12, scaleMat, 0.22, 0.18, 0.22, 0.04, -0.09, 0);
		parts.legFR = addPivotBox(root, 0.12, 0.18, 0.12, scaleMat, -0.22, 0.18, 0.22, -0.04, -0.09, 0);
		parts.legBL = addPivotBox(root, 0.12, 0.18, 0.12, scaleMat, 0.22, 0.18, -0.22, 0.04, -0.09, 0);
		parts.legBR = addPivotBox(root, 0.12, 0.18, 0.12, scaleMat, -0.22, 0.18, -0.22, -0.04, -0.09, 0);
		parts.tail = addPivotBox(root, 0.18, 0.14, 0.56, scaleMat, 0, 0.20, -0.33, 0, -0.02, -0.28);
		return;
	}

	// Generalized tailored quadrupeds (Cow, Mooshroom, Moobloom, Sheep, Pig, Boar, Hoglin, Zoglin,
	// Wolf, Ocelot, Tiger, Lion, Panda, Camel, Ravager, Sniffer, Armadillo, Capybara, Rat, Mauler)
	const isBig = ['ravager', 'sniffer', 'camel', 'lion', 'hoglin', 'zoglin'].includes(champId);
	const isSmall = ['rat', 'ocelot', 'armadillo'].includes(champId);
	const isSheep = champId === 'sheep';
	const isTiger = champId === 'tiger';
	const isPanda = champId === 'panda';

	const c1 = isSheep ? '#f8fafc' : isPanda ? '#f8fafc' : isTiger ? '#f97316' : (primary || '#8d6e63');
	const c2 = isSheep ? '#e2e8f0' : isPanda ? '#1e293b' : isTiger ? '#1e1b18' : (secondary || '#5d4037');
	const bodyMat = getMat(c1, {
		pattern: isTiger ? 'stripes' : isSheep ? 'wool' : isPanda ? 'spots' : 'noise',
		c2,
		roughness: 0.82,
	});
	const legMat = getMat(isPanda ? '#1e293b' : c2, { roughness: 0.82 });
	const headMats = makeHeadMaterials(faceSrc, c1, { roughness: 0.72 });

	const s = isBig ? 1.24 : isSmall ? 0.78 : 1.0;
	const legH = (champId === 'camel' ? 0.56 : 0.34) * s;
	const bodyW = (isSheep ? 0.54 : 0.44) * s;
	const bodyH = (isSheep ? 0.44 : 0.36) * s;
	const bodyL = (champId === 'sniffer' ? 0.88 : 0.72) * s;
	const bodyY = legH + bodyH * 0.46;

	parts.legFL = addPivotBox(root, 0.14 * s, legH, 0.14 * s, legMat, bodyW * 0.34, legH, bodyL * 0.32, 0, -legH / 2, 0);
	parts.legFR = addPivotBox(root, 0.14 * s, legH, 0.14 * s, legMat, -bodyW * 0.34, legH, bodyL * 0.32, 0, -legH / 2, 0);
	parts.legBL = addPivotBox(root, 0.14 * s, legH, 0.14 * s, legMat, bodyW * 0.34, legH, -bodyL * 0.32, 0, -legH / 2, 0);
	parts.legBR = addPivotBox(root, 0.14 * s, legH, 0.14 * s, legMat, -bodyW * 0.34, legH, -bodyL * 0.32, 0, -legH / 2, 0);

	addBox(root, bodyW, bodyH, bodyL, bodyMat, 0, bodyY, 0);

	// Species accents on back & torso
	if (champId === 'mooshroom') {
		const stem = getMat('#f8fafc');
		const cap = getMat('#dc2626', { pattern: 'spots', c2: '#ffffff' });
		addBox(root, 0.06, 0.14, 0.06, stem, 0.06, bodyY + bodyH * 0.5 + 0.06, 0.10);
		addBox(root, 0.18, 0.10, 0.18, cap, 0.06, bodyY + bodyH * 0.5 + 0.16, 0.10);
		addBox(root, 0.06, 0.12, 0.06, stem, -0.08, bodyY + bodyH * 0.5 + 0.05, -0.14);
		addBox(root, 0.16, 0.09, 0.16, cap, -0.08, bodyY + bodyH * 0.5 + 0.14, -0.14);
	} else if (champId === 'moobloom') {
		const stem = getMat('#22c55e');
		const petal = getMat('#fde047', { emissive: '#facc15', emissiveIntensity: 0.35 });
		addBox(root, 0.05, 0.14, 0.05, stem, 0.08, bodyY + bodyH * 0.5 + 0.06, 0.08);
		addBox(root, 0.15, 0.08, 0.15, petal, 0.08, bodyY + bodyH * 0.5 + 0.15, 0.08);
		addBox(root, 0.05, 0.14, 0.05, stem, -0.08, bodyY + bodyH * 0.5 + 0.06, -0.12);
		addBox(root, 0.15, 0.08, 0.15, petal, -0.08, bodyY + bodyH * 0.5 + 0.15, -0.12);
	} else if (champId === 'camel') {
		addBox(root, bodyW * 0.72, 0.22 * s, 0.34 * s, bodyMat, 0, bodyY + bodyH * 0.5 + 0.08 * s, 0);
	} else if (champId === 'armadillo') {
		const plate = getMat('#b45309', { pattern: 'hstripes', c2: '#d97706', roughness: 0.65 });
		addBox(root, bodyW + 0.08, bodyH + 0.08, bodyL + 0.06, plate, 0, bodyY + 0.03, -0.02);
	} else if (champId === 'sheep') {
		// Fluffy Minecraft sheep wool coat puffing out over legs
		const woolCoat = getMat('#f8fafc', { pattern: 'wool', c2: '#e2e8f0', roughness: 0.95 });
		addBox(root, bodyW + 0.10, bodyH + 0.08, bodyL + 0.06, woolCoat, 0, bodyY + 0.02, 0);
	} else if (champId === 'panda') {
		// Iconic black shoulder saddle band across panda torso
		addBox(root, bodyW + 0.03, bodyH + 0.02, bodyL * 0.36, getMat('#1e293b', { roughness: 0.85 }), 0, bodyY, bodyL * 0.18);
	} else if (champId === 'wolf') {
		// Fluffy wolf neck mane & iconic red tamed collar!
		addBox(root, bodyW * 1.12, bodyH * 1.06, bodyL * 0.34, getMat('#cbd5e1', { pattern: 'wool', c2: '#94a3b8' }), 0, bodyY + 0.02, bodyL * 0.28);
		addBox(root, bodyW * 0.78, bodyH * 0.78, 0.10, getMat('#dc2626', { roughness: 0.5 }), 0, bodyY + 0.04, bodyL * 0.48);
	}

	// Head group
	const head = new THREE.Group();
	const headY = bodyY + (champId === 'camel' ? 0.36 : 0.14) * s;
	const headZ = bodyL * 0.5 + 0.14 * s;
	head.position.set(0, headY, headZ);
	root.add(head);
	if (champId === 'camel') {
		addBox(root, 0.18 * s, 0.34 * s, 0.18 * s, bodyMat, 0, bodyY + 0.18 * s, bodyL * 0.44);
	}
	const hSize = 0.34 * s;
	addBox(head, hSize, hSize, hSize, headMats, 0, 0, 0);

	// Species head features (mane, horns, tusks, snouts, ears, wool crown, citrus!)
	if (champId === 'lion') {
		const mane = getMat('#92400e', { pattern: 'wool', c2: '#b45309', roughness: 0.92 });
		addBox(head, hSize * 1.54, hSize * 1.50, hSize * 0.62, mane, 0, 0.02, -0.05);
		addBox(head, hSize * 0.52, hSize * 0.36, hSize * 0.32, getMat('#f5d08a'), 0, -0.06 * s, hSize * 0.54);
	} else if (champId === 'sheep') {
		// Wool crown hood around sheep's beige face
		const wool = getMat('#f8fafc', { pattern: 'wool', c2: '#e2e8f0', roughness: 0.95 });
		addBox(head, hSize * 1.18, hSize * 1.16, hSize * 0.88, wool, 0, 0.02, -0.06);
	} else if (champId === 'camel') {
		// Elongated flat camel snout + drooping ears
		addBox(head, hSize * 0.68, hSize * 0.52, hSize * 0.72, bodyMat, 0, -0.05 * s, hSize * 0.66);
		addBox(head, 0.07 * s, 0.14 * s, 0.08 * s, legMat, hSize * 0.56, 0.06 * s, -0.02);
		addBox(head, 0.07 * s, 0.14 * s, 0.08 * s, legMat, -hSize * 0.56, 0.06 * s, -0.02);
	} else if (['cow', 'mooshroom', 'moobloom', 'ravager'].includes(champId)) {
		const horn = getMat(champId === 'ravager' ? '#e2e8f0' : '#94a3b8', { roughness: 0.4 });
		const hl = champId === 'ravager' ? 0.26 : 0.13;
		addBox(head, 0.06 * s, hl * s, 0.06 * s, horn, hSize * 0.56, hSize * 0.36, 0.04);
		addBox(head, 0.06 * s, hl * s, 0.06 * s, horn, -hSize * 0.56, hSize * 0.36, 0.04);
	} else if (['hoglin', 'zoglin', 'boar'].includes(champId)) {
		const tusk = getMat('#fef3c7', { roughness: 0.35 });
		addBox(head, 0.06 * s, 0.20 * s, 0.07 * s, tusk, hSize * 0.52, -0.02, hSize * 0.46);
		addBox(head, 0.06 * s, 0.20 * s, 0.07 * s, tusk, -hSize * 0.52, -0.02, hSize * 0.46);
		addBox(head, 0.06 * s, 0.16 * s, 0.14 * s, legMat, hSize * 0.54, 0.08 * s, 0);
		addBox(head, 0.06 * s, 0.16 * s, 0.14 * s, legMat, -hSize * 0.54, 0.08 * s, 0);
	} else if (['wolf', 'ocelot', 'tiger', 'panda'].includes(champId)) {
		addBox(head, 0.09 * s, 0.10 * s, 0.06 * s, legMat, hSize * 0.36, hSize * 0.54, 0);
		addBox(head, 0.09 * s, 0.10 * s, 0.06 * s, legMat, -hSize * 0.36, hSize * 0.54, 0);
		// Protruding canine/feline/panda snout!
		const snoutCol = champId === 'wolf' ? '#d4d4d8' : champId === 'panda' ? '#f8fafc' : champId === 'tiger' ? '#ffffff' : '#f3d58d';
		addBox(head, hSize * 0.52, hSize * 0.34, hSize * 0.32, getMat(snoutCol), 0, -0.06 * s, hSize * 0.54);
		addBox(head, hSize * 0.20, hSize * 0.14, 0.04, getMat(champId === 'tiger' ? '#f472b6' : '#1e293b'), 0, -0.01 * s, hSize * 0.70);
	} else if (champId === 'pig') {
		const snout = getMat('#f472b6', { roughness: 0.55 });
		const nostril = getMat('#831843', { roughness: 0.7 });
		addBox(head, 0.17 * s, 0.12 * s, 0.08 * s, snout, 0, -0.05 * s, hSize * 0.52);
		addBox(head, 0.03 * s, 0.04 * s, 0.03 * s, nostril, 0.04 * s, -0.05 * s, hSize * 0.56);
		addBox(head, 0.03 * s, 0.04 * s, 0.03 * s, nostril, -0.04 * s, -0.05 * s, hSize * 0.56);
	} else if (champId === 'mauler') {
		const jaw = getMat('#475569', { roughness: 0.65 });
		const tooth = getMat('#fef08a', { roughness: 0.35 });
		addBox(head, hSize * 1.15, 0.12 * s, hSize * 0.95, jaw, 0, -hSize * 0.42, 0.06);
		addBox(head, 0.05 * s, 0.09 * s, 0.05 * s, tooth, 0.10 * s, -hSize * 0.30, hSize * 0.48);
		addBox(head, 0.05 * s, 0.09 * s, 0.05 * s, tooth, -0.10 * s, -hSize * 0.30, hSize * 0.48);
	} else if (champId === 'capybara') {
		// Cute chill yuzu citrus on Capybara's head!
		addBox(head, 0.13, 0.12, 0.13, getMat('#f97316', { roughness: 0.4 }), 0, hSize * 0.58, 0);
		addBox(head, 0.05, 0.05, 0.05, getMat('#22c55e'), 0, hSize * 0.66, 0);
	} else if (champId === 'rat') {
		const pink = getMat('#f9a8d4', { roughness: 0.6 });
		addBox(head, 0.10, 0.10, 0.04, pink, 0.12, 0.14, 0);
		addBox(head, 0.10, 0.10, 0.04, pink, -0.12, 0.14, 0);
	}
	parts.head = head;

	// Tail
	const tailColor = champId === 'rat' ? '#f9a8d4' : c2;
	const tailLen = ['wolf', 'ocelot', 'tiger', 'lion', 'rat'].includes(champId) ? 0.44 * s : 0.18 * s;
	parts.tail = addPivotBox(root, 0.08 * s, 0.08 * s, tailLen, getMat(tailColor), 0, bodyY + 0.04 * s, -bodyL * 0.5, 0, -0.02, -tailLen * 0.5);
}

function buildGolem(root, parts, faceSrc, champId, primary, secondary) {
	if (champId === 'snow_golem') {
		const snow = getMat('#f8fafc', { pattern: 'wool', c2: '#e0f2fe', roughness: 0.8 });
		const stick = getMat('#78350f', { roughness: 0.9 });
		const coal = getMat('#1e293b', { roughness: 0.8 });
		addBox(root, 0.50, 0.42, 0.50, snow, 0, 0.21, 0);
		addBox(root, 0.40, 0.38, 0.40, snow, 0, 0.60, 0);
		addBox(root, 0.05, 0.05, 0.04, coal, 0, 0.66, 0.21);
		addBox(root, 0.05, 0.05, 0.04, coal, 0, 0.54, 0.21);
		parts.head = addBox(root, 0.38, 0.38, 0.38, makeHeadMaterials(faceSrc, '#d97706', { pattern: 'stripes', c2: '#b45309' }), 0, 0.98, 0);
		parts.armL = addPivotBox(root, 0.36, 0.06, 0.06, stick, 0.20, 0.66, 0, 0.18, 0, 0);
		parts.armR = addPivotBox(root, 0.36, 0.06, 0.06, stick, -0.20, 0.66, 0, -0.18, 0, 0);
		return;
	}

	if (champId === 'creaking') {
		const bark = getMat('#57534e', { pattern: 'stripes', c2: '#292524', roughness: 0.9 });
		const resin = getMat('#f97316', { emissive: '#ea580c', emissiveIntensity: 1.0, roughness: 0.3 });
		parts.legL = addPivotBox(root, 0.12, 0.68, 0.12, bark, 0.14, 0.68, 0, 0, -0.34, 0);
		parts.legR = addPivotBox(root, 0.12, 0.68, 0.12, bark, -0.14, 0.68, 0, 0, -0.34, 0);
		addBox(root, 0.42, 0.62, 0.22, bark, 0, 0.98, 0);
		addBox(root, 0.16, 0.22, 0.06, resin, 0, 0.98, 0.10);
		parts.armL = addPivotBox(root, 0.12, 0.78, 0.12, bark, 0.28, 1.24, 0, 0, -0.36, 0);
		parts.armR = addPivotBox(root, 0.12, 0.78, 0.12, bark, -0.28, 1.24, 0, 0, -0.36, 0);
		parts.head = addBox(root, 0.32, 0.40, 0.28, makeHeadMaterials(faceSrc, '#44403c', { emissive: '#f97316', emissiveIntensity: 0.4 }), 0.04, 1.48, 0);
		return;
	}

	// Iron Golem, Copper Golem, Tuff Golem
	const isIron = champId === 'iron_golem';
	const isCopper = champId === 'copper_golem';
	const s = isIron ? 1.22 : 0.85;
	const c1 = isIron ? '#cbd5e1' : isCopper ? '#d97706' : '#64748b';
	const c2 = isIron ? '#4ade80' : isCopper ? '#2dd4bf' : '#dc2626';
	const bodyMat = getMat(c1, { pattern: isIron ? 'spots' : 'noise', c2: isIron ? '#64748b' : c2, roughness: isIron || isCopper ? 0.35 : 0.78, metalness: isIron || isCopper ? 0.65 : 0.1 });
	const headMats = makeHeadMaterials(faceSrc, c1, { roughness: 0.45, metalness: 0.4 });

	parts.legL = addPivotBox(root, 0.20 * s, 0.44 * s, 0.20 * s, bodyMat, 0.16 * s, 0.44 * s, 0, 0, -0.22 * s, 0);
	parts.legR = addPivotBox(root, 0.20 * s, 0.44 * s, 0.20 * s, bodyMat, -0.16 * s, 0.44 * s, 0, 0, -0.22 * s, 0);
	addBox(root, 0.64 * s, 0.56 * s, 0.36 * s, bodyMat, 0, 0.72 * s, 0);
	if (champId === 'tuff_golem') {
		addBox(root, 0.66 * s, 0.32 * s, 0.38 * s, getMat('#dc2626', { roughness: 0.85 }), 0, 0.60 * s, 0);
	}
	parts.armL = addPivotBox(root, 0.18 * s, 0.72 * s, 0.18 * s, bodyMat, 0.42 * s, 0.96 * s, 0, 0, -0.34 * s, 0);
	parts.armR = addPivotBox(root, 0.18 * s, 0.72 * s, 0.18 * s, bodyMat, -0.42 * s, 0.96 * s, 0, 0, -0.34 * s, 0);
	const head = new THREE.Group();
	head.position.set(0, 1.18 * s, 0.04);
	root.add(head);
	addBox(head, 0.36 * s, 0.40 * s, 0.36 * s, headMats, 0, 0, 0);
	addBox(head, 0.08 * s, 0.14 * s, 0.10 * s, bodyMat, 0, -0.06 * s, 0.20 * s); // nose
	if (isCopper) {
		addBox(head, 0.05, 0.22, 0.05, getMat('#fb923c', { metalness: 0.8, roughness: 0.2 }), 0, 0.28, 0);
		addBox(head, 0.10, 0.10, 0.10, getMat('#fde047', { emissive: '#fde047', emissiveIntensity: 0.7 }), 0, 0.40, 0);
	}
	parts.head = head;
}

function buildSlimeFamily(root, parts, faceSrc, champId) {
	if (champId === 'slime') {
		const outerMat = getMat('#4ade80', { opacity: 0.56, roughness: 0.15, metalness: 0.05 });
		const innerMat = makeHeadMaterials(faceSrc, '#22c55e', { roughness: 0.35 });
		const bounce = new THREE.Group();
		root.add(bounce);
		parts.slimeGroup = bounce;
		addBox(bounce, 0.44, 0.44, 0.44, innerMat, 0, 0.30, 0);
		addBox(bounce, 0.62, 0.62, 0.62, outerMat, 0, 0.31, 0, false);
		return;
	}
	if (champId === 'magma_cube') {
		const darkMat = getMat('#291815', { pattern: 'noise', c2: '#451a03', roughness: 0.7 });
		const lavaMat = getMat('#f97316', { emissive: '#ef4444', emissiveIntensity: 0.9, roughness: 0.3 });
		const bounce = new THREE.Group();
		root.add(bounce);
		parts.slimeGroup = bounce;
		addBox(bounce, 0.58, 0.14, 0.58, darkMat, 0, 0.08, 0);
		addBox(bounce, 0.52, 0.08, 0.52, lavaMat, 0, 0.18, 0);
		addBox(bounce, 0.58, 0.16, 0.58, darkMat, 0, 0.30, 0);
		addBox(bounce, 0.52, 0.08, 0.52, lavaMat, 0, 0.42, 0);
		parts.head = addBox(bounce, 0.58, 0.18, 0.58, makeHeadMaterials(faceSrc, '#291815'), 0, 0.55, 0);
		return;
	}
	if (champId === 'shulker') {
		const shell = getMat('#9333ea', { pattern: 'noise', c2: '#7e22ce', roughness: 0.55 });
		addBox(root, 0.54, 0.24, 0.54, shell, 0, 0.12, 0);
		parts.head = addBox(root, 0.34, 0.34, 0.34, makeHeadMaterials(faceSrc, '#fef3c7'), 0, 0.34, 0);
		parts.shulkerLid = addBox(root, 0.56, 0.26, 0.56, shell, 0, 0.52, 0);
		return;
	}
	// Glare: hovering layered dark moss cloud with dangling vines and glowing yellow-green eyes inside!
	const moss = getMat('#4d7c0f', { pattern: 'wool', c2: '#365314', roughness: 0.92 });
	const darkMoss = getMat('#2c440a', { pattern: 'wool', c2: '#1a2e05', roughness: 0.95 });
	const fly = new THREE.Group();
	fly.position.y = 0.52;
	root.add(fly);
	parts.floatBody = fly;
	parts.head = addBox(fly, 0.50, 0.42, 0.46, makeHeadMaterials(faceSrc, '#365314', { emissive: '#bef264', emissiveIntensity: 0.3 }), 0, 0.06, 0);
	addBox(fly, 0.58, 0.14, 0.54, moss, 0, 0.28, 0);
	addBox(fly, 0.44, 0.10, 0.42, moss, 0, 0.38, 0);
	addBox(fly, 0.54, 0.16, 0.50, darkMoss, 0, -0.18, 0);
	addBox(fly, 0.38, 0.12, 0.36, darkMoss, 0, -0.29, 0);
}

function buildVillagerOrBiped(root, parts, faceSrc, champId, archetype, primary, secondary, weaponPath) {
	if (champId === 'penguin') {
		const black = getMat('#1e293b', { roughness: 0.5 });
		const white = getMat('#f8fafc', { roughness: 0.6 });
		const orange = getMat('#f97316', { roughness: 0.45 });
		addBox(root, 0.36, 0.50, 0.28, black, 0, 0.38, 0);
		addBox(root, 0.26, 0.42, 0.06, white, 0, 0.36, 0.14);
		parts.head = addBox(root, 0.32, 0.28, 0.30, makeHeadMaterials(faceSrc, '#1e293b'), 0, 0.76, 0.02);
		addBox(root, 0.12, 0.06, 0.12, orange, 0, 0.72, 0.20);
		parts.armL = addPivotBox(root, 0.07, 0.34, 0.14, black, 0.22, 0.58, 0, 0, -0.15, 0);
		parts.armR = addPivotBox(root, 0.07, 0.34, 0.14, black, -0.22, 0.58, 0, 0, -0.15, 0);
		parts.legL = addPivotBox(root, 0.10, 0.12, 0.16, orange, 0.10, 0.12, 0.02, 0, -0.06, 0.03);
		parts.legR = addPivotBox(root, 0.10, 0.12, 0.16, orange, -0.10, 0.12, 0.02, 0, -0.06, 0.03);
		return;
	}

	if (champId === 'rascal') {
		// Authentic Friends & Foes Rascal: hunched hooded cave goblin miner with glowing cyan eyes, backpack satchel & diamond pickaxe!
		const cloakMat = getMat('#334e68', { pattern: 'noise', c2: '#1f3347', roughness: 0.8 });
		const skinMat = getMat('#627d98', { roughness: 0.72 });
		const packMat = getMat('#854d0e', { pattern: 'noise', c2: '#643809', roughness: 0.85 });
		const pickHandle = getMat('#78350f', { roughness: 0.85 });
		const pickHead = getMat('#38bdf8', { roughness: 0.2, metalness: 0.75, emissive: '#0ea5e9', emissiveIntensity: 0.35 });
		parts.legL = addPivotBox(root, 0.12, 0.32, 0.12, cloakMat, 0.09, 0.32, 0, 0, -0.16, 0);
		parts.legR = addPivotBox(root, 0.12, 0.32, 0.12, cloakMat, -0.09, 0.32, 0, 0, -0.16, 0);
		addBox(root, 0.36, 0.40, 0.24, cloakMat, 0, 0.52, 0.02);
		addBox(root, 0.32, 0.34, 0.18, packMat, 0, 0.54, -0.18); // miner backpack satchel
		addBox(root, 0.22, 0.06, 0.20, getMat('#eab308', { roughness: 0.4 }), 0, 0.66, -0.18); // gold clasp
		parts.armL = addPivotBox(root, 0.11, 0.36, 0.11, skinMat, 0.24, 0.66, 0.04, 0, -0.16, 0);
		parts.armR = addPivotBox(root, 0.11, 0.36, 0.11, skinMat, -0.24, 0.66, 0.04, 0, -0.16, 0);
		// Diamond pickaxe in right hand
		const pick = new THREE.Group();
		addBox(pick, 0.04, 0.36, 0.04, pickHandle, 0, 0.14, 0.06);
		addBox(pick, 0.26, 0.06, 0.06, pickHead, 0, 0.30, 0.06);
		addBox(pick, 0.05, 0.08, 0.05, pickHead, 0.12, 0.25, 0.06);
		addBox(pick, 0.05, 0.08, 0.05, pickHead, -0.12, 0.25, 0.06);
		pick.position.set(0, -0.30, 0.10);
		pick.rotation.x = Math.PI * 0.35;
		parts.armR.add(pick);
		const head = new THREE.Group();
		head.position.set(0, 0.88, 0.06);
		root.add(head);
		addBox(head, 0.34, 0.34, 0.34, makeHeadMaterials(faceSrc, '#334e68', { emissive: '#38bdf8', emissiveIntensity: 0.25 }), 0, 0, 0);
		addBox(head, 0.38, 0.12, 0.38, cloakMat, 0, 0.16, -0.02); // cave hood
		parts.head = head;
		return;
	}

	const isVillager = archetype === 'villager';
	const isIllager = ['vindicator', 'pillager', 'evoker', 'illusioner', 'iceologer'].includes(champId);
	const isZombie = ['zombie', 'husk', 'drowned'].includes(champId);
	const isEnderman = champId === 'enderman';
	const isSkele = ['skeleton', 'stray', 'bogged', 'parched', 'wither_skeleton'].includes(champId);
	const isWitherSkele = champId === 'wither_skeleton';
	const isPiglin = ['piglin', 'piglin_brute', 'zombified_piglin'].includes(champId);
	const isHerobrine = champId === 'herobrine';
	const isNull = champId === 'null_entity';

	const c1 = isEnderman || isNull ? '#111827' : isWitherSkele ? '#1e293b' : isHerobrine ? '#0ea5a4' : (primary || '#475569');
	const c2 = isEnderman ? '#a855f7' : isNull ? '#7e22ce' : isHerobrine ? '#3730a3' : (secondary || '#334155');
	const bodyMat = getMat(c1, {
		pattern: isNull ? 'sculk' : 'noise',
		c2,
		roughness: 0.72,
		metalness: ['armorer', 'weaponsmith', 'piglin_brute', 'golden_eden'].includes(champId) ? 0.45 : 0.1,
	});
	const legMat = getMat(c2, { roughness: 0.78 });
	const headMats = makeHeadMaterials(faceSrc, isHerobrine ? '#c6936a' : c1, {
		emissive: isHerobrine ? '#fde047' : isEnderman || isNull ? '#a855f7' : champId === 'drowned' ? '#22d3ee' : null,
		emissiveIntensity: isHerobrine ? 0.32 : 0.25,
	});

	const legW = isSkele ? 0.09 : isEnderman ? 0.10 : 0.15;
	const legH = isEnderman ? 0.74 : isWitherSkele ? 0.56 : 0.44;
	const torsoH = isEnderman ? 0.52 : isWitherSkele ? 0.54 : 0.48;
	const torsoW = isVillager || isIllager ? 0.42 : 0.38;
	const armW = isSkele ? 0.08 : isEnderman ? 0.09 : 0.14;
	const armH = isEnderman ? 0.74 : 0.46;

	parts.legL = addPivotBox(root, legW, legH, legW, legMat, 0.10, legH, 0, 0, -legH / 2, 0);
	parts.legR = addPivotBox(root, legW, legH, legW, legMat, -0.10, legH, 0, 0, -legH / 2, 0);

	const torsoY = legH + torsoH * 0.5;
	addBox(root, torsoW, torsoH, isVillager || isIllager ? 0.28 : 0.22, bodyMat, 0, torsoY, 0);

	// Skeleton ribcage & variant gear (Stray frost cloak, Bogged moss, Parched desert cracks)
	if (isSkele) {
		const ribGap = getMat('#0f172a', { roughness: 0.9 });
		addBox(root, 0.26, 0.05, 0.23, ribGap, 0, torsoY + 0.08, 0);
		addBox(root, 0.26, 0.05, 0.23, ribGap, 0, torsoY - 0.04, 0);
		if (champId === 'stray') {
			addBox(root, torsoW + 0.04, torsoH * 0.78, 0.26, getMat('#475569', { pattern: 'noise', c2: '#38bdf8', roughness: 0.8 }), 0, torsoY + 0.04, 0);
		} else if (champId === 'bogged') {
			addBox(root, torsoW + 0.04, 0.18, 0.26, getMat('#3f6212', { pattern: 'wool', c2: '#65a30d' }), 0, torsoY + 0.12, 0);
		}
	}

	if (isVillager) {
		// Crossed Minecraft villager robe arms + profession aprons!
		addBox(root, 0.48, 0.16, 0.22, legMat, 0, torsoY + 0.02, 0.14);
		if (champId === 'toolsmith' || champId === 'weaponsmith') {
			addBox(root, 0.36, 0.44, 0.30, getMat('#292524', { roughness: 0.75 }), 0, torsoY - 0.04, 0.01);
		} else if (champId === 'armorer') {
			addBox(root, 0.38, 0.44, 0.30, getMat('#475569', { roughness: 0.4, metalness: 0.6 }), 0, torsoY - 0.04, 0.01);
		} else if (champId === 'cleric') {
			addBox(root, 0.44, 0.48, 0.30, getMat('#6b21a8', { pattern: 'noise', c2: '#581c87', roughness: 0.7 }), 0, torsoY, 0);
			addBox(root, 0.46, 0.08, 0.32, getMat('#f59e0b', { metalness: 0.6 }), 0, torsoY + 0.18, 0);
		}
	} else {
		const armY = legH + torsoH - 0.06;
		const armMat = isHerobrine ? getMat('#c6936a', { roughness: 0.72 }) : bodyMat;
		parts.armL = addPivotBox(root, armW, armH, armW, armMat, torsoW * 0.5 + armW * 0.5, armY, 0, 0, -armH * 0.45, 0);
		parts.armR = addPivotBox(root, armW, armH, armW, armMat, -(torsoW * 0.5 + armW * 0.5), armY, 0, 0, -armH * 0.45, 0);
		if (isZombie) {
			// Iconic Minecraft outstretched zombie arms!
			parts.armL.userData.baseRotX = -1.32;
			parts.armR.userData.baseRotX = -1.32;
			parts.armL.rotation.x = -1.32;
			parts.armR.rotation.x = -1.32;
		}
		if (weaponPath) {
			const wep = buildWeaponMesh(weaponPath, c2);
			wep.position.set(0, -armH * 0.85, 0.12);
			wep.rotation.x = Math.PI * 0.35;
			parts.armR.add(wep);
		}
	}

	const head = new THREE.Group();
	const headH = isVillager || isIllager ? 0.42 : 0.36;
	head.position.set(0, legH + torsoH + headH * 0.5, 0);
	root.add(head);
	addBox(head, 0.36, headH, 0.36, headMats, 0, 0, 0);

	if (isVillager) {
		addBox(head, 0.09, 0.15, 0.10, getMat('#d4a373'), 0, -0.08, 0.21); // iconic villager nose!
		if (champId === 'farmer') {
			addBox(head, 0.56, 0.05, 0.56, getMat('#eab308', { pattern: 'wool', c2: '#ca8a04' }), 0, 0.18, 0);
			addBox(head, 0.38, 0.12, 0.38, getMat('#eab308'), 0, 0.25, 0);
		} else if (champId === 'witch') {
			const hat = getMat('#1e293b', { roughness: 0.75 });
			addBox(head, 0.54, 0.05, 0.54, hat, 0, 0.20, 0);
			addBox(head, 0.32, 0.18, 0.32, hat, 0, 0.30, 0);
			addBox(head, 0.18, 0.18, 0.18, hat, 0, 0.44, -0.04);
		} else if (champId === 'librarian') {
			addBox(head, 0.40, 0.12, 0.40, getMat('#dc2626', { pattern: 'stripes', c2: '#fbbf24' }), 0, 0.24, 0);
		} else if (champId === 'wandering_trader') {
			addBox(head, 0.42, 0.10, 0.42, getMat('#1d4ed8', { pattern: 'stripes', c2: '#fbbf24' }), 0, 0.22, 0);
		} else if (champId === 'armorer') {
			// Flip-up welding mask on brow
			addBox(head, 0.40, 0.14, 0.10, getMat('#64748b', { metalness: 0.75, roughness: 0.3 }), 0, 0.14, 0.18);
		} else if (champId === 'weaponsmith') {
			addBox(head, 0.12, 0.09, 0.04, getMat('#0f172a'), 0.09, 0.04, 0.19); // smith eyepatch
		}
	} else if (isIllager) {
		// Iconic gray-slate Illager nose & hooded brow
		addBox(head, 0.09, 0.14, 0.10, getMat('#94a3b8'), 0, -0.07, 0.21);
		addBox(head, 0.38, 0.06, 0.08, getMat('#334155'), 0, 0.08, 0.17);
		if (champId === 'iceologer') {
			addBox(head, 0.42, 0.12, 0.42, getMat('#0284c7', { emissive: '#38bdf8', emissiveIntensity: 0.4 }), 0, 0.24, 0);
		} else if (champId === 'evoker' || champId === 'illusioner') {
			const trim = getMat(champId === 'evoker' ? '#f59e0b' : '#38bdf8', { emissive: champId === 'evoker' ? '#d97706' : '#0ea5e9', emissiveIntensity: 0.35 });
			addBox(root, torsoW + 0.04, 0.08, 0.30, trim, 0, torsoY + 0.16, 0);
		}
	} else if (champId === 'stray') {
		addBox(head, 0.40, 0.12, 0.40, getMat('#475569', { pattern: 'noise', c2: '#7dd3fc' }), 0, 0.17, 0);
	} else if (champId === 'bogged') {
		addBox(head, 0.10, 0.12, 0.10, getMat('#dc2626', { pattern: 'spots', c2: '#ffffff' }), 0.10, 0.23, 0.04);
		addBox(head, 0.08, 0.09, 0.08, getMat('#a16207'), -0.10, 0.21, -0.04);
	} else if (isPiglin) {
		addBox(head, 0.05, 0.18, 0.14, bodyMat, 0.20, 0.02, 0);
		addBox(head, 0.05, 0.18, 0.14, bodyMat, -0.20, 0.02, 0);
		addBox(head, 0.14, 0.10, 0.06, getMat(champId === 'zombified_piglin' ? '#86efac' : '#f2a29b'), 0, -0.06, 0.20);
		if (champId === 'piglin_brute') {
			addBox(root, 0.18, 0.16, 0.18, getMat('#fbbf24', { metalness: 0.85, roughness: 0.2 }), -0.26, legH + torsoH - 0.10, 0);
		}
	} else if (champId === 'entity303') {
		addBox(head, 0.42, 0.42, 0.38, getMat('#f8fafc', { roughness: 0.65 }), 0, 0.02, -0.04);
		addBox(root, 0.42, 0.50, 0.26, getMat('#f8fafc', { roughness: 0.7 }), 0, torsoY, 0);
	} else if (champId === 'null_entity') {
		const glitch = getMat('#7e22ce', { opacity: 0.45, emissive: '#9333ea', emissiveIntensity: 0.85 });
		addBox(root, 0.48, 0.10, 0.32, glitch, 0.05, torsoY + 0.15, 0, false);
		addBox(root, 0.12, 0.12, 0.12, glitch, -0.28, torsoY + 0.38, 0.06, false);
	} else if (champId === 'golden_eden') {
		const gold = getMat('#fde047', { emissive: '#f59e0b', emissiveIntensity: 0.55, metalness: 0.8, roughness: 0.2 });
		addBox(head, 0.40, 0.08, 0.40, gold, 0, 0.21, 0);
		addBox(root, 0.34, 0.46, 0.06, gold, 0, torsoY - 0.04, -0.15);
	} else if (champId === 'meow') {
		const ear = getMat('#e2e8f0', { roughness: 0.5 });
		const ice = getMat('#67e8f9', { emissive: '#38bdf8', emissiveIntensity: 0.45 });
		addBox(head, 0.09, 0.11, 0.06, ear, 0.13, 0.22, 0.04);
		addBox(head, 0.09, 0.11, 0.06, ear, -0.13, 0.22, 0.04);
		addBox(root, 0.42, 0.08, 0.26, ice, 0, legH + torsoH - 0.02, 0);
	} else if (champId === 'qmynh') {
		const crown = getMat('#f5c451', { emissive: '#f59e0b', emissiveIntensity: 0.6, metalness: 0.85, roughness: 0.2 });
		const cape = getMat('#4c1d95', { emissive: '#7c3aed', emissiveIntensity: 0.35 });
		addBox(head, 0.40, 0.10, 0.40, crown, 0, 0.22, 0);
		addBox(root, 0.38, 0.52, 0.06, cape, 0, torsoY - 0.06, -0.15);
	} else if (champId === 'longn') {
		const hood = getMat('#166534', { roughness: 0.7 });
		const quiver = getMat('#92400e', { roughness: 0.8 });
		addBox(head, 0.40, 0.10, 0.40, hood, 0, 0.21, -0.02);
		addBox(root, 0.12, 0.34, 0.12, quiver, -0.10, torsoY + 0.04, -0.16);
	}
	parts.head = head;
}

// =========================================================================
// MAIN FACTORY & ANIMATION LOOP
// =========================================================================

export function createMob3D(champId, modelMeta, faceSrc, opts = {}) {
	const root = new THREE.Group();
	const bodyPivot = new THREE.Group();
	root.add(bodyPivot);

	const parts = {};
	const archetype = modelMeta?.archetype || 'biped';
	const primary = modelMeta?.primary || '#64748b';
	const secondary = modelMeta?.secondary || '#334155';
	const weapon = modelMeta?.weapon || null;

	// Route to the exact species builder
	if (champId === 'salmon') buildSalmon(bodyPivot, parts, faceSrc);
	else if (champId === 'cod') buildCod(bodyPivot, parts, faceSrc);
	else if (champId === 'tropical_fish') buildTropicalFish(bodyPivot, parts, faceSrc);
	else if (champId === 'pufferfish') buildPufferfish(bodyPivot, parts, faceSrc);
	else if (champId === 'tadpole') buildTadpole(bodyPivot, parts, faceSrc);
	else if (champId === 'great_white_shark') buildShark(bodyPivot, parts, faceSrc);
	else if (champId === 'whale') buildWhale(bodyPivot, parts, faceSrc);
	else if (champId === 'dolphin') buildDolphin(bodyPivot, parts, faceSrc);
	else if (champId === 'axolotl') buildAxolotl(bodyPivot, parts, faceSrc);
	else if (champId === 'turtle') buildTurtle(bodyPivot, parts, faceSrc);
	else if (champId === 'squid' || champId === 'glow_squid') buildSquid(bodyPivot, parts, faceSrc, champId === 'glow_squid');
	else if (champId === 'jellyfish') buildJellyfish(bodyPivot, parts, faceSrc);
	else if (champId === 'nautilus') buildNautilus(bodyPivot, parts, faceSrc, Boolean(opts.zombieNautilusForm));
	else if (champId === 'guardian' || champId === 'elder_guardian') buildGuardian(bodyPivot, parts, faceSrc, champId === 'elder_guardian');
	else if (champId === 'barnacle') buildBarnacle(bodyPivot, parts, faceSrc);
	else if (champId === 'ocean_coral') buildOceanCoral(bodyPivot, parts, faceSrc);
	else if (champId.startsWith('creeper_')) buildCreeper(bodyPivot, parts, faceSrc, champId, primary, secondary);
	else if (archetype === 'spider') buildArthropod(bodyPivot, parts, faceSrc, champId, primary, secondary);
	else if (archetype === 'boss') buildBoss(bodyPivot, parts, faceSrc, champId);
	else if (archetype === 'flying') buildFlying(bodyPivot, parts, faceSrc, champId, primary, secondary, opts);
	else if (archetype === 'quadruped') buildQuadruped(bodyPivot, parts, faceSrc, champId, primary, secondary, opts);
	else if (archetype === 'golem') buildGolem(bodyPivot, parts, faceSrc, champId, primary, secondary);
	else if (archetype === 'slime') buildSlimeFamily(bodyPivot, parts, faceSrc, champId);
	else buildVillagerOrBiped(bodyPivot, parts, faceSrc, champId, archetype, primary, secondary, weapon);

	// Scale by model metadata, star tier, and split copy status
	const star = opts.star || 1;
	const starScale = star >= 4 ? 1.38 : star === 3 ? 1.24 : star === 2 ? 1.11 : 1.0;
	const baseScale = (modelMeta?.scale || 1.0) * (opts.isSplitCopy ? 0.65 : 1.0) * starScale * 0.82;
	bodyPivot.scale.setScalar(baseScale);

	// Ground contact shadow + team allegiance ring
	const isEnemy = opts.isEnemy === true || opts.isHome === false;
	const ringColor = isEnemy ? '#ef4444' : '#38bdf8';
	const ringGeo = new THREE.RingGeometry(0.38, 0.47, 24);
	ringGeo.rotateX(-Math.PI / 2);
	const ringMat = new THREE.MeshBasicMaterial({
		color: ringColor,
		transparent: true,
		opacity: 0.65,
		depthWrite: false,
	});
	const teamRing = new THREE.Mesh(ringGeo, ringMat);
	teamRing.position.y = 0.025;
	root.add(teamRing);

	// Star pedestal aura for 3★ / 4★ / Alpha Wildlife
	const isAlpha = Boolean(opts.isAlphaWildlife || opts.isAlpha);
	if (star >= 3 || isAlpha) {
		const auraGeo = new THREE.RingGeometry(0.49, 0.56, 24);
		auraGeo.rotateX(-Math.PI / 2);
		const auraColor = isAlpha ? '#fde047' : star >= 4 ? '#38bdf8' : '#f59e0b';
		const auraMat = new THREE.MeshBasicMaterial({
			color: auraColor,
			transparent: true,
			opacity: 0.75,
			depthWrite: false,
		});
		const auraRing = new THREE.Mesh(auraGeo, auraMat);
		auraRing.position.y = 0.03;
		root.add(auraRing);
		parts.auraRing = auraRing;
	}

	// Compute species-accurate visual topY so HP bars sit cleanly above each mob's actual head
	bodyPivot.updateMatrixWorld(true);
	const bbox = new THREE.Box3().setFromObject(bodyPivot);
	const computedTopY = Number.isFinite(bbox.max.y) ? Math.max(0.68, Math.min(2.25, bbox.max.y)) : 1.25 * baseScale;

	// Invisible raycast proxy cylinder on Layer 1 for crisp fast clicking/hovering
	const hitH = Math.max(1.0, computedTopY + 0.15);
	const hitMesh = new THREE.Mesh(
		new THREE.CylinderGeometry(0.46, 0.46, hitH, 10),
		new THREE.MeshBasicMaterial({ visible: false })
	);
	hitMesh.position.y = hitH * 0.5;
	hitMesh.layers.set(1);
	root.add(hitMesh);

	root.userData = {
		champId,
		bodyPivot,
		parts,
		teamRing,
		hitMesh,
		baseScale,
		height: computedTopY,
		topY: computedTopY,
	};

	return root;
}

export function animateMob3D(root, anim, nowSec) {
	const ud = root.userData;
	if (!ud) return;
	const { bodyPivot, parts } = ud;
	const ph = anim.phase || 0;
	const wb = anim.walkBlend !== undefined ? anim.walkBlend : anim.moving ? 1.0 : 0.0;
	const t = nowSec * 5.0 + ph;
	const walkAmt = 0.08 + wb * 0.92;

	// Attack curve: p = 0 (start) -> 1 (end)
	const atkProg = anim.lungeT > 0 ? 1 - anim.lungeT : 0;
	// Snappy anticipation -> punchy strike peak at p=0.36 -> smooth ease-out recovery
	let strikeCurve = 0;
	if (anim.lungeT > 0) {
		if (atkProg < 0.18) {
			strikeCurve = -Math.sin((atkProg / 0.18) * Math.PI * 0.5) * 0.22; // windup pullback
		} else if (atkProg < 0.42) {
			const u = (atkProg - 0.18) / 0.24;
			strikeCurve = -0.22 + (1.22 * (1 - Math.pow(1 - u, 2)));
		} else {
			const u = (atkProg - 0.42) / 0.58;
			strikeCurve = Math.pow(1 - u, 2);
		}
	}

	// Aquatic swimming & flying bob
	if (parts.floatBody) {
		parts.floatBody.position.y = (parts.floatBody.userData.baseY ?? (parts.floatBody.userData.baseY = parts.floatBody.position.y)) + Math.sin(nowSec * 3.4 + ph) * 0.06;
	}
	if (parts.rearBody) {
		parts.rearBody.rotation.y = Math.sin(nowSec * (7.0 + wb * 6.0) + ph) * (0.16 + wb * 0.14);
	}
	if (parts.tail) {
		parts.tail.rotation.y = Math.sin(nowSec * (8.0 + wb * 7.0) + ph + 0.8) * (0.28 + wb * 0.22);
	}
	if (parts.finL && parts.finR) {
		const f = Math.sin(nowSec * (7.5 + wb * 4.0) + ph) * 0.26;
		parts.finL.rotation.z = -0.38 + f;
		parts.finR.rotation.z = 0.38 - f;
	}
	if (parts.wingL && parts.wingR) {
		const flap = Math.sin(nowSec * (13 + wb * 4) + ph) * 0.58;
		parts.wingL.rotation.z = flap;
		parts.wingR.rotation.z = -flap;
	}
	if (parts.tentacles) {
		for (let i = 0; i < parts.tentacles.length; i++) {
			parts.tentacles[i].rotation.x = Math.sin(nowSec * 4.2 + ph + i * 0.7) * 0.28;
		}
	}
	if (parts.orbitGroup) {
		parts.orbitGroup.rotation.y = nowSec * 2.4 + ph;
	}
	if (parts.spiderLegs) {
		for (let i = 0; i < parts.spiderLegs.length; i++) {
			const dir = i % 2 === 0 ? 1 : -1;
			parts.spiderLegs[i].rotation.y = Math.sin(t * 2.2 + i * 1.1) * 0.28 * walkAmt * dir;
		}
	}
	if (parts.legL && parts.legR) {
		parts.legL.rotation.x = Math.sin(t * 1.9) * 0.55 * walkAmt;
		parts.legR.rotation.x = -Math.sin(t * 1.9) * 0.55 * walkAmt;
	}
	if (parts.legFL && parts.legFR && parts.legBL && parts.legBR) {
		const sw = Math.sin(t * 1.9) * 0.46 * walkAmt;
		parts.legFL.rotation.x = sw;
		parts.legBR.rotation.x = sw;
		parts.legFR.rotation.x = -sw;
		parts.legBL.rotation.x = -sw;
	}
	if (parts.armL && parts.armR) {
		const baseL = parts.armL.userData.baseRotX || 0;
		const baseR = parts.armR.userData.baseRotX || 0;
		const swing = Math.sin(t * 1.9) * (baseL ? 0.14 : 0.38) * walkAmt;
		const armSlash = anim.isRanged ? -strikeCurve * 0.55 : -strikeCurve * 1.38;
		const castLift = anim.castT > 0 ? -Math.sin(anim.castT * Math.PI) * 1.05 : 0;
		parts.armL.rotation.x = baseL - swing + armSlash * 0.35 + castLift;
		parts.armR.rotation.x = baseR + swing + armSlash + castLift;
	}
	if (parts.slimeGroup) {
		const sq = 1 + Math.sin(nowSec * (5.2 + wb * 3.0) + ph) * (0.09 + wb * 0.06);
		parts.slimeGroup.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
	}
	if (parts.shulkerLid) {
		parts.shulkerLid.position.y = 0.52 + (Math.sin(nowSec * 2.6 + ph) * 0.5 + 0.5) * 0.14;
		parts.shulkerLid.rotation.y = Math.sin(nowSec * 1.5 + ph) * 0.4;
	}
	if (parts.tendrilL && parts.tendrilR) {
		const vib = Math.sin(nowSec * 16 + ph) * 0.12;
		parts.tendrilL.rotation.z = vib;
		parts.tendrilR.rotation.z = -vib;
	}
	if (parts.trunk) {
		parts.trunk.rotation.x = Math.sin(nowSec * 3.2 + ph) * 0.22 - strikeCurve * 0.45;
	}

	// Fluid cast squash-and-stretch + melee lunge vs ranged recoil + running stride bounce
	const castArc = anim.castT > 0 ? Math.sin(anim.castT * Math.PI) : 0;
	const hitSquash = anim.hitFlashT > 0 ? Math.sin(anim.hitFlashT * Math.PI) * 0.08 : 0;
	const scaleY = ud.baseScale * (1 + castArc * 0.18 - hitSquash);
	const scaleXZ = ud.baseScale * (1 + castArc * 0.08 + hitSquash * 0.6);
	bodyPivot.scale.set(scaleXZ, scaleY, scaleXZ);

	const runBob = !parts.floatBody ? Math.abs(Math.sin(t * 1.9)) * 0.055 * wb : 0;
	bodyPivot.position.y = runBob + castArc * 0.24;
	bodyPivot.position.z = anim.isRanged ? -strikeCurve * 0.14 : strikeCurve * 0.32;
	bodyPivot.position.x = anim.shakeT > 0 ? Math.sin(nowSec * 58) * 0.065 * anim.shakeT : 0;
	bodyPivot.rotation.x = anim.isRanged ? -strikeCurve * 0.12 : strikeCurve * 0.22 + wb * 0.08;
}
