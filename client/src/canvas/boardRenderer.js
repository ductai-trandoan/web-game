import {
	BENCH_H,
	BENCH_W,
	BENCH_X,
	BENCH_Y,
	BOARD_X,
	BOARD_Y,
	COST_COLORS,
	HEX_ROW_H,
	HEX_RX,
	HEX_RY,
	HEX_W,
	TILE_W,
	hexCenter,
	toScreen,
} from '../constants/hexGrid.js';

export const THEME_PALETTES = {
	fire: ['#f97316', '#ef4444', '#fde047', '#fb923c'],
	frost: ['#67e8f9', '#bae6fd', '#ffffff', '#38bdf8'],
	void: ['#a855f7', '#c084fc', '#e879f9', '#6b21a8'],
	poison: ['#4ade80', '#84cc16', '#bef264', '#16a34a'],
	water: ['#38bdf8', '#0ea5e9', '#bae6fd', '#0284c7'],
	lightning: ['#fde047', '#fef08a', '#38bdf8', '#facc15'],
	gold: ['#f5c451', '#fde047', '#f59e0b', '#fef3c7'],
	blood: ['#fb7185', '#e11d48', '#fda4af', '#be123c'],
	holy: ['#fef08a', '#ffffff', '#fde047', '#34d399'],
	sonic: ['#2dd4bf', '#14b8a6', '#99f6e4', '#0f766e'],
	physical: ['#f8fafc', '#cbd5e1', '#fbbf24', '#94a3b8'],
	note: ['#f472b6', '#a855f7', '#38bdf8', '#fde047'],
	petal: ['#fde047', '#f9a8d4', '#4ade80', '#fef08a'],
	sand: ['#eab308', '#d97706', '#fef08a', '#b45309'],
	milk: ['#ffffff', '#e2e8f0', '#4ade80', '#bae6fd'],
	feather: ['#ffffff', '#fef3c7', '#fbbf24', '#e2e8f0'],
	explosion: ['#f97316', '#fde047', '#ef4444', '#64748b'],
};

const PIXEL_FX_ATLASES = {
	physical: { sheet: 'a', row: 0, size: 48 },
	blood: { sheet: 'a', row: 1, size: 52 },
	gold: { sheet: 'a', row: 2, size: 48 },
	fire: { sheet: 'a', row: 3, size: 60 },
	explosion: { sheet: 'a', row: 3, size: 68 },
	lightning: { sheet: 'a', row: 4, size: 56 },
	shield: { sheet: 'b', row: 0, size: 68 },
	heal: { sheet: 'b', row: 0, size: 58 },
	sonic: { sheet: 'b', row: 1, size: 58 },
	water: { sheet: 'b', row: 2, size: 60 },
	frost: { sheet: 'b', row: 3, size: 60 },
	void: { sheet: 'b', row: 4, size: 54 },
	poison: { sheet: 'c', row: 1, size: 58 },
	holy: { sheet: 'c', row: 2, size: 58 },
	sand: { sheet: 'c', row: 0, size: 58 },
	petal: { sheet: 'c', row: 2, size: 58 },
	milk: { sheet: 'b', row: 0, size: 58 },
	feather: { sheet: 'a', row: 0, size: 52 },
	note: { sheet: 'b', row: 4, size: 54 },
};

const PIXEL_FX_SKILL_THEME = {
	cow_prep: 'shield', sheep_wool: 'shield',
	creeper_1: 'explosion', creeper_4: 'explosion', creeper_5: 'explosion', creeper_fuse: 'fire',
	warden: 'sonic', breeze: 'sonic', sea_breeze: 'water',
	iceologer: 'frost', snow_golem: 'frost', frog_cold: 'frost',
	wither_boss: 'void', enderman_rage: 'void', illusion_clone: 'void',
	moobloom: 'petal', moobloom_hit: 'petal', allay: 'heal', cow: 'milk',
	pillager: 'physical', weaponsmith: 'gold', ravager_blast: 'explosion',
};

// The bundled atlas is the fallback.  A PixelFX export can override this at
// runtime through /assets/pixelfx/manifest.json, so the web client does not
// need to know how the original Minecraft resource pack is laid out.
let pixelFxAtlases = PIXEL_FX_ATLASES;
let pixelFxSheets = {
	a: '/assets/particles/sheet_a.png',
	b: '/assets/particles/sheet_b.png',
	c: '/assets/particles/sheet_c.png',
};

const SHIELD_ITEM_IDS = new Set([
	'tacticians_shield',
	'bramble_vest',
	'gargoyle_stoneplate',
	'protectors_vow',
	'aegis_of_dawn',
	'aegis_of_dusk',
	'steadfast_heart',
	'gold_protection',
]);

export function createBoardRenderer() {
	const imgCache = new Map();
	const unitAnim = new Map();
	const knownStars = new Map();
	const knownPos = new Map();
	let animEffects = [];
	let particles = [];
	let floatingTexts = [];
	let lastFrameTime = performance.now();
	let smoothCarouselAngle = 0;
	let lastServerCarouselKey = '';

	const CAROUSEL_CX = 430;
	const CAROUSEL_CY = 310;
	const CAROUSEL_R = 195;

	function getCarouselAngle(carousel, dt = 0) {
		if (!carousel) return 0;
		const key = `${carousel.number}_${carousel.label}`;
		if (key !== lastServerCarouselKey) {
			lastServerCarouselKey = key;
			smoothCarouselAngle = carousel.angleOffset || 0;
		} else {
			if (dt > 0) {
				smoothCarouselAngle += 0.55 * dt;
			}
			const serverAngle = carousel.angleOffset || 0;
			let diff = serverAngle - smoothCarouselAngle;
			while (diff > Math.PI) diff -= Math.PI * 2;
			while (diff < -Math.PI) diff += Math.PI * 2;
			if (Math.abs(diff) > 0.35) {
				smoothCarouselAngle = serverAngle;
			} else {
				smoothCarouselAngle += diff * Math.min(1, (dt || 0.016) * 8);
			}
		}
		return smoothCarouselAngle;
	}

	function hitTestCarouselEntry(state, cx, cy) {
		if (!state || state.phase !== 'CAROUSEL' || !state.carousel?.entries) return null;
		const angle = getCarouselAngle(state.carousel, 0);
		let best = null;
		let bestD = 44;
		for (const entry of state.carousel.entries) {
			const a = (entry.baseAngle || 0) + angle;
			const ex = CAROUSEL_CX + Math.cos(a) * CAROUSEL_R;
			const ey = CAROUSEL_CY + Math.sin(a) * CAROUSEL_R;
			const d = Math.hypot(cx - ex, cy - ey);
			if (d <= bestD) {
				bestD = d;
				best = entry;
			}
		}
		return best;
	}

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

	function queuePixelFx(event, now, dur = 520) {
		const x = Number.isFinite(event.x2) ? event.x2 : Number.isFinite(event.x) ? event.x : event.x1;
		const z = Number.isFinite(event.z2) ? event.z2 : Number.isFinite(event.z) ? event.z : event.z1;
		if (!Number.isFinite(x) || !Number.isFinite(z)) return;
		const theme = PIXEL_FX_SKILL_THEME[event.fx] || event.theme || 'physical';
		const preset = pixelFxAtlases[theme] || pixelFxAtlases.physical || PIXEL_FX_ATLASES.physical;
		animEffects.push({
			type: 'pixelFx',
			fx: event.fx || 'cast',
			src: pixelFxSheets[preset.sheet] || `/assets/particles/sheet_${preset.sheet}.png`,
			row: preset.row,
			frameWidth: preset.frameWidth || 64,
			frameHeight: preset.frameHeight || 64,
			frames: preset.frames || 8,
			frameRects: preset.frameRects,
			x,
			z,
			size: preset.size,
			bornAt: now,
			dur,
		});
	}

	function preloadManifest(m) {
		if (!m) return;
		const urls = new Set([
			...Object.values(m.mobs || {}),
			...Object.values(m.traits || {}),
			...Object.values(m.items || {}).map((x) => x.src),
			...Object.values(pixelFxSheets),
		]);
		for (const u of urls) getImg(u);
	}

	function setPixelFxManifest(m) {
		if (!m || typeof m !== 'object') return;
		if (m.sheets && typeof m.sheets === 'object') {
			const importedSheets = {};
			for (const [key, value] of Object.entries(m.sheets)) {
				if (typeof value !== 'string') continue;
				importedSheets[key] = value.startsWith('/') ? value : `/assets/pixelfx/${value.replace(/^\.?[\\/]+/, '')}`;
			}
			pixelFxSheets = { ...pixelFxSheets, ...importedSheets };
		}
		if (m.atlases && typeof m.atlases === 'object') {
			pixelFxAtlases = { ...PIXEL_FX_ATLASES, ...m.atlases };
		}
		preloadManifest({ pixelFx: true });
	}

	function getAnim(uid, x = 0, z = 0) {
		let a = unitAnim.get(uid);
		if (!a) {
			a = {
				rx: x,
				rz: z,
				moving: false,
				lungeT: 0,
				lungeDx: 0,
				lungeDy: 0,
				castT: 0,
				hitFlashT: 0,
				shakeT: 0,
				phase: Math.random() * Math.PI * 2,
			};
			unitAnim.set(uid, a);
		}
		return a;
	}

	function spawnParticles(sx, sy, theme, count = 8, speed = 85, opts = {}) {
		if (particles.length > 360) return;
		const pal = THEME_PALETTES[theme] || THEME_PALETTES.physical;
		for (let i = 0; i < count; i++) {
			const ang = opts.angle != null ? opts.angle + (Math.random() - 0.5) * 1.1 : Math.random() * Math.PI * 2;
			const spd = speed * (0.4 + Math.random() * 0.85);
			const isFire = theme === 'fire' || theme === 'explosion';
			const isPoison = theme === 'poison';
			const isHeal = theme === 'heal';
			const isFrost = theme === 'frost';
			const isNote = theme === 'note';
			const isPetal = theme === 'petal';
			particles.push({
				x: sx + (Math.random() - 0.5) * (opts.spread || 8),
				y: sy + (Math.random() - 0.5) * (opts.spread || 8),
				vx: Math.cos(ang) * spd,
				vy: Math.sin(ang) * spd - (isFire || isPoison || isHeal || isNote ? 45 : isFrost || isPetal ? 18 : 20),
				gravity: isFire || isPoison || isHeal || isNote ? -35 : isFrost || isPetal ? 35 : 180,
				size: opts.size || 3 + Math.random() * 4,
				life: 0,
				maxLife: (opts.life || 0.42) * (0.7 + Math.random() * 0.6),
				color: isHeal ? '#4ade80' : pal[i % pal.length],
				shape: isNote
					? 'note'
					: isPetal
						? 'petal'
						: isPoison || theme === 'water' || theme === 'milk'
							? 'circle'
							: isFrost || theme === 'gold' || theme === 'holy'
								? 'diamond'
								: isHeal
									? 'plus'
									: 'square',
			});
		}
	}

	function spawnFloatingText(sx, sy, text, color, scale = 1) {
		if (floatingTexts.length > 50) floatingTexts.shift();
		floatingTexts.push({
			x: sx + (Math.random() - 0.5) * 18,
			y: sy - 22,
			vy: -42,
			text,
			color,
			scale,
			life: 0,
			maxLife: 0.72,
		});
	}

	function handleCombatEvents(events, now) {
		for (const e of events) {
			if (e.type === 'attack') {
				const p1 = toScreen(e.x1, e.z1);
				const p2 = toScreen(e.x2, e.z2);
				const dx = p2.x - p1.x;
				const dy = p2.y - p1.y;
				const len = Math.max(1, Math.hypot(dx, dy));
				const a = getAnim(e.attackerId, e.x1, e.z1);
				a.lungeT = 1.0;
				a.lungeDx = dx / len;
				a.lungeDy = dy / len;
				if (!e.ranged) {
					animEffects.push({
						type: 'slashArc',
						x: p2.x - (dx / len) * 14,
						y: p2.y - (dy / len) * 14,
						angle: Math.atan2(dy, dx),
						color: e.color || '#fde047',
						bornAt: now,
						dur: 220,
					});
				}
			} else if (e.type === 'cast') {
				const p = toScreen(e.x, e.z);
				const a = getAnim(e.unitId, e.x, e.z);
				a.castT = 1.0;
				const castTheme = e.theme || 'void';
				const profile = e.champId === 'frog' ? { count: 18, speed: 95, size: 4, spread: 10 } :
					e.champId?.startsWith('creeper_') ? { count: 26, speed: 170, size: 6, spread: 15 } :
					e.champId === 'iceologer' ? { count: 22, speed: 80, size: 5, spread: 13 } :
					e.champId === 'ender_dragon' ? { count: 30, speed: 145, size: 6, spread: 18 } :
					{ count: 14, speed: 110, size: 5, spread: 8 };
				spawnParticles(p.x, p.y - 6, castTheme, profile.count, profile.speed, { life: 0.5, size: profile.size, spread: profile.spread });
				const color = (THEME_PALETTES[castTheme] || THEME_PALETTES.void)[0];
				const style = e.vfxStyle || 'burst';
				queuePixelFx({ ...e, x2: e.tx ?? e.x, z2: e.tz ?? e.z }, now, 520);
				animEffects.push({ type: 'ring', x: e.x, z: e.z, radius: style === 'nova' ? 1.8 : 1.3, color, theme: castTheme, bornAt: now, dur: style === 'shield' ? 520 : 340 });
				if (style === 'wave' || style === 'nova' || style === 'shield') {
					animEffects.push({ type: 'ring', x: e.x, z: e.z, radius: style === 'nova' ? 2.8 : 2.0, color, theme: castTheme, bornAt: now + 45, dur: 520 });
				}
				if (style === 'dash' && Number.isFinite(e.tx) && Number.isFinite(e.tz)) {
					animEffects.push({ type: 'castTrail', x1: e.x, z1: e.z, x2: e.tx, z2: e.tz, color, theme: castTheme, bornAt: now, dur: 360 });
				}
				if (style === 'spiral' || style === 'cross' || style === 'meteor') {
					animEffects.push({ type: 'castGlyph', x: e.x, z: e.z, style, color, theme: castTheme, bornAt: now, dur: 520 });
				}
			} else if (e.type === 'hit') {
				const p = toScreen(e.x, e.z);
				const a = getAnim(e.targetId, e.x, e.z);
				a.hitFlashT = 1.0;
				a.shakeT = 1.0;
				spawnParticles(p.x, p.y - 6, e.theme || 'physical', e.isCrit || e.isSkill ? 8 : 4, e.isCrit ? 115 : 70, {
					size: 3.5,
					life: 0.35,
				});
				const color = e.isCrit ? '#fb923c' : e.isTrue ? '#fde047' : e.isMagic ? '#c084fc' : '#f8fafc';
				const label = e.isCrit ? `✦${e.amount}` : `${e.amount}`;
				spawnFloatingText(p.x, p.y, label, color, e.isCrit ? 1.28 : e.isSkill ? 1.12 : 0.95);
			} else if (e.type === 'heal') {
				const p = toScreen(e.x, e.z);
				spawnParticles(p.x, p.y - 6, 'heal', 5, 45, { size: 4.5, life: 0.55 });
				spawnFloatingText(p.x, p.y - 8, `+${e.amount}`, '#4ade80', 1.02);
			} else if (e.type === 'death') {
				const p = toScreen(e.x, e.z);
				spawnParticles(p.x, p.y - 4, e.theme || 'physical', 20, 150, { size: 5.5, life: 0.65, spread: 14 });
				animEffects.push({
					type: 'ring',
					x: e.x,
					z: e.z,
					radius: 1.1,
					color: '#fb7185',
					bornAt: now,
					dur: 380,
				});
			} else if (e.type === 'teleport') {
				const p1 = toScreen(e.x1, e.z1);
				const p2 = toScreen(e.x2, e.z2);
				spawnParticles(p1.x, p1.y - 6, e.theme || 'void', 10, 80, { life: 0.4, size: 4 });
				spawnParticles(p2.x, p2.y - 6, e.theme || 'void', 14, 110, { life: 0.5, size: 5 });
				animEffects.push({ type: 'ring', x: e.x1, z: e.z1, radius: 1.0, color: '#a855f7', bornAt: now, dur: 280 });
				animEffects.push({ type: 'ring', x: e.x2, z: e.z2, radius: 1.3, color: '#c084fc', bornAt: now, dur: 320 });
			} else if (e.type === 'knockup') {
				const p1 = toScreen(e.x1, e.z1);
				const p2 = toScreen(e.x2, e.z2);
				spawnParticles(p1.x, p1.y - 6, e.theme || 'sonic', 10, 95, { life: 0.38, size: 4, spread: 8 });
				spawnParticles(p2.x, p2.y - 8, e.theme || 'sonic', 14, 125, { life: 0.5, size: 4.5, spread: 10 });
				animEffects.push({ type: 'knockup', x1: e.x1, z1: e.z1, x2: e.x2, z2: e.z2, color: '#eab308', theme: e.theme || 'sonic', bornAt: now, dur: 420 });
			} else if (e.type === 'illusionClones') {
				const p = toScreen(e.x, e.z);
				spawnParticles(p.x, p.y - 8, 'void', Math.min(28, 8 + e.count), 75, { life: 0.65, size: 4, spread: 22 });
				animEffects.push({ type: 'illusionClones', x: e.x, z: e.z, count: e.count, color: '#c084fc', bornAt: now, dur: 900 });
			} else if (e.type === 'explosion') {
				const p = toScreen(e.x, e.z);
				spawnParticles(p.x, p.y - 6, 'explosion', 24, 175, { life: 0.6, size: 6, spread: 14 });
				animEffects.push({
					type: 'ring',
					x: e.x,
					z: e.z,
					radius: e.radius || 2.0,
					color: '#f97316',
					theme: 'explosion',
					bornAt: now,
					dur: 420,
				});
			} else if (e.type === 'allyBeam') {
				const p2 = toScreen(e.x2, e.z2);
				spawnParticles(p2.x, p2.y - 6, 'heal', 6, 45, { life: 0.5, size: 4.5 });
				animEffects.push({ ...e, bornAt: now, dur: 360 });
			} else if (e.type === 'projectile' || e.type === 'beam' || e.type === 'ring' || e.type === 'slash') {
				animEffects.push({ ...e, bornAt: now, dur: e.type === 'ring' ? 380 : 280 });
				if (e.type === 'beam' && e.theme) {
					const p2 = toScreen(e.x2, e.z2);
					spawnParticles(p2.x, p2.y, e.theme, 6, 80, { life: 0.3 });
				}
			} else if (e.type === 'skillFx') {
				const durMap = {
					creeper_fuse: 450, creeper_1: 600, skeleton: 680, husk: 620,
					moobloom: 680, farmer: 580, salmon: 480, glare: 480,
					chicken: 540, duck: 560, sheep_wool: 650,
					vindicator: 620, spider: 620, pufferfish: 640, mooshroom: 620,
					armadillo: 620, spider_web: 620, copper_golem: 480, penguin: 520,
					firefly: 600, bat: 480, longn: 260, wolf_howl: 540,
					evoker: 620, guardian: 560, happy_ghast: 620, strider: 600,
					turtle: 620, camel_stomp: 600, panda: 580, glow_squid: 540,
					dolphin: 620, librarian: 620, iceologer: 680, capybara: 660,
					entity303: 640, golden_eden: 720, desert_scorpion: 600,
					ravager: 620, ravager_blast: 580, piglin_brute: 620, zoglin: 620,
					slime: 580, snow_golem: 520, weaponsmith: 620, vex: 560, allay: 600,
					enderman_rage: 600, enderman: 520, creeper_4: 580, axolotl: 520,
					nautilus: 640, barnacle: 640, great_white_shark: 600, lion: 620,
					komodo_dragon: 660, vulture: 560, iron_golem: 620, meow: 640,
					illusioner: 680, magma_cube: 620, ghast: 660, elder_guardian: 620,
					creaking: 640, sniffer: 760, warden: 720, creeper_5: 620,
					breeze: 640, blaze: 640, wandering_trader: 620, frog_green: 620,
					frog_warm: 620, frog_cold: 560, wildfire_erupt: 760, wildfire: 600,
					mammoth: 520, mammoth_p2: 760, whale: 700, whale_chomp: 600,
					qmynh: 820, wither_boss: 680, ender_dragon: 780, null_entity: 620,
					herobrine: 820,
					ocean_coral: 660, sea_breeze: 640, golem_summon: 780, iron_golem_inferno: 580,
					piglet_summon: 620, slime_split: 580, creaking_drop: 720, illusion_clone: 500,
					dragon_hazard: 660, zombie_nautilus: 660, wither_skeleton_4: 660, creeper_death: 640,
				};
				const duration = durMap[e.fx] || 460;
				animEffects.push({ ...e, bornAt: now, dur: duration });
				queuePixelFx(e, now, Math.min(duration, 560));
				const ps = toScreen(e.x1, e.z1);
				const pe = toScreen(e.x2 ?? e.x1, e.z2 ?? e.z1);
				if (e.theme) {
					spawnParticles(pe.x, pe.y - 6, e.theme, e.fx === 'creeper_1' ? 22 : 10, e.fx === 'creeper_1' ? 160 : 95, { life: 0.45, size: 4.5, spread: 10 });
					if (e.x2 !== e.x1 || e.z2 !== e.z1) {
						spawnParticles(ps.x, ps.y - 6, e.theme, 6, 70, { life: 0.38, size: 3.8, spread: 8 });
					}
				}
			}
		}
	}

	function clearCombatAnims() {
		unitAnim.clear();
	}

	function findCombatUnitAt(state, cx, cy, ownOnly = false) {
		if (!state || state.phase !== 'COMBAT' || !state.combat) return null;
		const pool = ownOnly ? state.combat.homeUnits : [...state.combat.homeUnits, ...state.combat.awayUnits];
		let best = null;
		let bestDist = 36;
		for (const u of pool) {
			if (!u.alive) continue;
			const a = getAnim(u.id, u.x, u.z);
			const pos = toScreen(a.rx, a.rz);
			const d = Math.hypot(cx - pos.x, cy - pos.y);
			if (d <= bestDist) {
				bestDist = d;
				best = u;
			}
		}
		return best;
	}

	function renderFrame(ctx, canvas, now, frameCtx) {
		const { state, byChamp, byItem, manifest, selectedLoc, unitDrag, itemDrag, hoveredCarouselIdx } = frameCtx;
		const nowSec = now * 0.001;
		const dt = Math.max(0.001, Math.min(0.05, (now - lastFrameTime) / 1000));
		lastFrameTime = now;

		ctx.clearRect(0, 0, canvas.width, canvas.height);

		function isPinned(champId) {
			if (!state?.self) return false;
			const def = byChamp[champId];
			if (!def) return false;
			if (state.self.pinnedOrigin && def.origins.includes(state.self.pinnedOrigin)) return true;
			if (state.self.pinnedClass && def.traitClass === state.self.pinnedClass) return true;
			return false;
		}

		function traceHexPath(cx, cy, rx = HEX_RX - 2.5, ry = HEX_RY - 2.5) {
			ctx.beginPath();
			ctx.moveTo(cx, cy - ry);
			ctx.lineTo(cx + rx, cy - ry * 0.5);
			ctx.lineTo(cx + rx, cy + ry * 0.5);
			ctx.lineTo(cx, cy + ry);
			ctx.lineTo(cx - rx, cy + ry * 0.5);
			ctx.lineTo(cx - rx, cy - ry * 0.5);
			ctx.closePath();
		}

		function drawDropRing(x, y, color) {
			ctx.save();
			ctx.strokeStyle = color || '#fbbf24';
			ctx.lineWidth = 3;
			ctx.shadowColor = color || '#fbbf24';
			ctx.shadowBlur = 10;
			ctx.beginPath();
			ctx.ellipse(x, y + 18, 25, 11, 0, 0, Math.PI * 2);
			ctx.stroke();
			ctx.restore();
		}

		function drawLightningBolt(x1, y1, x2, y2, color) {
			ctx.save();
			ctx.strokeStyle = color || '#fde047';
			ctx.lineWidth = 2.5;
			ctx.shadowColor = color || '#fde047';
			ctx.shadowBlur = 8;
			ctx.beginPath();
			ctx.moveTo(x1, y1);
			const segs = 5;
			for (let i = 1; i < segs; i++) {
				const t = i / segs;
				const jx = (Math.random() - 0.5) * 18;
				const jy = (Math.random() - 0.5) * 18;
				ctx.lineTo(x1 + (x2 - x1) * t + jx, y1 + (y2 - y1) * t + jy);
			}
			ctx.lineTo(x2, y2);
			ctx.stroke();
			ctx.restore();
		}

		function drawBox(x, y, w, h, fill, stroke = '#0b0f17') {
			ctx.fillStyle = fill;
			ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
			ctx.strokeStyle = stroke;
			ctx.lineWidth = 1.2;
			ctx.strokeRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
		}

		function pickHeldWeaponSrc(unit, model) {
			const items = unit.itemIds || [];
			for (const id of items) {
				const it = byItem[id];
				if (it && (it.ad || it.ap || it.as || it.crit || it.category === 'ARTIFACT' || it.category === 'GOLDEN_SWINE')) {
					const src = manifest.items?.[id]?.src;
					if (src) return src;
				}
			}
			if (items.length > 0 && manifest.items?.[items[0]]?.src) {
				return manifest.items[items[0]].src;
			}
			return model?.weapon || null;
		}

		function emitAmbientItemParticles(px, py, unit) {
			const items = unit.itemIds || [];
			if (Math.random() > 0.08) return;
			if (items.includes('sunfire_cape')) spawnParticles(px, py - 8, 'fire', 1, 25, { size: 3.5, life: 0.45, spread: 14 });
			else if (items.includes('ionic_spark') || items.includes('statikk_shiv')) spawnParticles(px, py - 10, 'lightning', 1, 35, { size: 3, life: 0.3, spread: 16 });
			else if (items.includes('warmogs_armor') || items.includes('spirit_visage')) spawnParticles(px, py - 10, 'heal', 1, 20, { size: 3.5, life: 0.5, spread: 14 });
			else if (items.includes('rabadons_deathcap') || items.includes('archangels_staff') || items.includes('void_staff')) spawnParticles(px, py - 10, 'void', 1, 24, { size: 3, life: 0.45, spread: 14 });
			else if (items.some((id) => id.startsWith('gold_'))) spawnParticles(px, py - 10, 'gold', 1, 25, { size: 3.5, life: 0.45, spread: 16 });
		}

		function drawMobModel(px, py, unit, isEnemy, selected, pinned, anim) {
			const def = byChamp[unit.champId];
			const costColor = COST_COLORS[def?.cost ?? 1] || '#94a3b8';
			const model = manifest.mobModels?.[unit.champId] || { archetype: 'biped', scale: 1, primary: '#64748b', secondary: '#475569' };
			const arch = model.archetype || 'biped';
			const starScale = unit.star === 3 ? 1.18 : unit.star === 2 ? 1.08 : 1.0;
			const sc = (model.scale || 1.0) * starScale;

			const phase = anim ? anim.phase : unit.champId.charCodeAt(0) * 0.7;
			const isMoving = anim ? anim.moving : false;
			const walkOsc = isMoving ? Math.sin(now * 0.02 + phase) : Math.sin(now * 0.004 + phase) * 0.15;
			const hop = isMoving ? Math.abs(Math.sin(now * 0.02 + phase)) * 4.5 : Math.sin(now * 0.005 + phase) * 1.4;
			const castLift = anim && anim.castT > 0 ? Math.sin(anim.castT * Math.PI) * 12 : 0;
			const lungeX = anim && anim.lungeT > 0 ? anim.lungeDx * Math.sin(anim.lungeT * Math.PI) * 10 : 0;
			const lungeY = anim && anim.lungeT > 0 ? anim.lungeDy * Math.sin(anim.lungeT * Math.PI) * 10 : 0;
			const shakeX = anim && anim.shakeT > 0 ? Math.sin(anim.shakeT * 40) * 4 * anim.shakeT : 0;

			const cx = px + lungeX + shakeX;
			const floatY = arch === 'flying' || arch === 'boss' ? 7 + Math.sin(now * 0.007 + phase) * 3 : 0;
			const cy = py + lungeY - hop - castLift - floatY;
			const headSz = Math.round(22 * sc);
			const hx = Math.round(cx - headSz / 2);
			const hy = Math.round(cy - headSz * 0.92);

			ctx.save();
			ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
			ctx.beginPath();
			ctx.ellipse(px, py + 17, 17 * sc, 7 * sc, 0, 0, Math.PI * 2);
			ctx.fill();

			if (arch === 'aquatic' || arch === 'aquatic_large') {
				ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
				ctx.lineWidth = 1.5;
				const rip = 16 + Math.sin(now * 0.006 + phase) * 2.5;
				ctx.beginPath();
				ctx.ellipse(px, py + 16, rip * sc, rip * 0.42 * sc, 0, 0, Math.PI * 2);
				ctx.stroke();
			}

			ctx.strokeStyle = isEnemy ? 'rgba(251, 113, 133, 0.72)' : 'rgba(52, 211, 153, 0.65)';
			ctx.lineWidth = 2;
			ctx.beginPath();
			ctx.ellipse(px, py + 16, 18 * sc, 7.5 * sc, 0, 0, Math.PI * 2);
			ctx.stroke();

			if (pinned) {
				ctx.strokeStyle = '#c084fc';
				ctx.lineWidth = 3;
				ctx.beginPath();
				ctx.ellipse(px, py + 16, 22 * sc, 9.5 * sc, 0, 0, Math.PI * 2);
				ctx.stroke();
			}
			if (selected) {
				ctx.strokeStyle = '#fde047';
				ctx.lineWidth = 3;
				ctx.beginPath();
				ctx.ellipse(px, py + 16, 23 * sc, 10 * sc, 0, 0, Math.PI * 2);
				ctx.stroke();
			}

			const swing = anim && anim.lungeT > 0 ? Math.sin(anim.lungeT * Math.PI) * 1.4 : walkOsc * 0.4;
			const pri = model.primary || '#64748b';
			const sec = model.secondary || '#475569';

			if (arch === 'flying') {
				const flap = Math.sin(now * 0.026 + phase) * 7;
				ctx.fillStyle = sec;
				ctx.strokeStyle = '#0b0f17';
				ctx.lineWidth = 1.2;
				for (const dir of [-1, 1]) {
					ctx.beginPath();
					ctx.moveTo(cx + dir * 6 * sc, cy - 2);
					ctx.lineTo(cx + dir * 21 * sc, cy - 8 + flap);
					ctx.lineTo(cx + dir * 18 * sc, cy + 5 + flap * 0.5);
					ctx.closePath();
					ctx.fill();
					ctx.stroke();
				}
				drawBox(cx - 7 * sc, cy - 2 * sc, 14 * sc, 13 * sc, pri);
				if (unit.champId === 'wildfire' || unit.champId === 'blaze_breeze') {
					for (let b = 0; b < 4; b++) {
						const ang = now * 0.005 + (b * Math.PI) / 2;
						drawBox(cx + Math.cos(ang) * 15 * sc - 2, cy + 2 + Math.sin(ang) * 5 - 4, 4, 10, '#f59e0b');
					}
				}
			} else if (arch === 'quadruped') {
				const legSwing = walkOsc * 4;
				drawBox(cx - 12 * sc, cy + 6 * sc - legSwing * 0.4, 5 * sc, 8 * sc, sec);
				drawBox(cx + 7 * sc, cy + 6 * sc + legSwing * 0.4, 5 * sc, 8 * sc, sec);
				drawBox(cx - 13 * sc, cy - 3 * sc, 26 * sc, 12 * sc, pri);
				drawBox(cx - 9 * sc, cy + 7 * sc + legSwing * 0.4, 5 * sc, 8 * sc, pri);
				drawBox(cx + 4 * sc, cy + 7 * sc - legSwing * 0.4, 5 * sc, 8 * sc, pri);
			} else if (arch === 'spider') {
				ctx.strokeStyle = sec;
				ctx.lineWidth = 2.5;
				for (let i = -1; i <= 1; i++) {
					const wigg = Math.sin(now * 0.025 + i * 1.4 + phase) * 3;
					ctx.beginPath();
					ctx.moveTo(cx - 6 * sc, cy + 3 + i * 3);
					ctx.lineTo(cx - 19 * sc, cy + i * 5 + wigg);
					ctx.moveTo(cx + 6 * sc, cy + 3 + i * 3);
					ctx.lineTo(cx + 19 * sc, cy + i * 5 - wigg);
					ctx.stroke();
				}
				drawBox(cx - 9 * sc, cy - 2 * sc, 18 * sc, 12 * sc, pri);
			} else if (arch === 'slime') {
				const squash = isMoving || (anim && anim.lungeT > 0) ? 1 + Math.sin(now * 0.02) * 0.14 : 1 + Math.sin(now * 0.006 + phase) * 0.06;
				const sw = 26 * sc * squash;
				const sh = (24 * sc) / squash;
				ctx.globalAlpha = 0.72;
				drawBox(cx - sw / 2, cy - sh / 2 + 2, sw, sh, pri);
				ctx.globalAlpha = 1;
			} else if (arch === 'aquatic' || arch === 'aquatic_large') {
				const tailWig = Math.sin(now * 0.018 + phase) * 5;
				ctx.fillStyle = sec;
				ctx.strokeStyle = '#0b0f17';
				ctx.lineWidth = 1.2;
				ctx.beginPath();
				ctx.moveTo(cx, cy + 4);
				ctx.lineTo(cx - 16 * sc, cy + 10 + tailWig);
				ctx.lineTo(cx - 16 * sc, cy - 2 + tailWig);
				ctx.closePath();
				ctx.fill();
				ctx.stroke();
				drawBox(cx - 10 * sc, cy - 2 * sc, 20 * sc, 12 * sc, pri);
			} else if (arch === 'creeper') {
				const legSwing = walkOsc * 3;
				drawBox(cx - 8 * sc, cy + 7 * sc - legSwing * 0.5, 6 * sc, 7 * sc, sec);
				drawBox(cx + 2 * sc, cy + 7 * sc + legSwing * 0.5, 6 * sc, 7 * sc, sec);
				drawBox(cx - 7 * sc, cy - 4 * sc, 14 * sc, 14 * sc, pri);
			} else {
				const bodyW = arch === 'golem' || arch === 'boss' ? 19 * sc : 14 * sc;
				const bodyH = arch === 'golem' || arch === 'boss' ? 15 * sc : 13 * sc;
				const armW = arch === 'golem' || arch === 'boss' ? 6 * sc : 4.5 * sc;
				const legSwing = walkOsc * 3.5;

				drawBox(cx - bodyW * 0.42, cy + bodyH * 0.55 - legSwing * 0.4, bodyW * 0.36, 8 * sc, sec);
				drawBox(cx + bodyW * 0.06, cy + bodyH * 0.55 + legSwing * 0.4, bodyW * 0.36, 8 * sc, sec);

				ctx.save();
				ctx.translate(cx - bodyW * 0.58, cy - 2 * sc);
				ctx.rotate(-walkOsc * 0.35);
				drawBox(-armW / 2, 0, armW, 12 * sc, sec);
				if ((unit.itemIds || []).some((id) => SHIELD_ITEM_IDS.has(id))) {
					const shImg = getImg('/assets/items/shield.png');
					if (shImg) {
						ctx.imageSmoothingEnabled = false;
						ctx.drawImage(shImg, -9 * sc, 1, 13 * sc, 15 * sc);
					}
				}
				ctx.restore();

				drawBox(cx - bodyW / 2, cy - 4 * sc, bodyW, bodyH, pri);
				if (arch === 'villager') {
					drawBox(cx - bodyW * 0.4, cy, bodyW * 0.8, 3.5 * sc, '#f5c451');
				} else if (arch === 'boss') {
					drawBox(cx - bodyW * 0.35, cy - 1 * sc, bodyW * 0.7, 5 * sc, '#2dd4bf');
				}

				ctx.save();
				ctx.translate(cx + bodyW * 0.58, cy - 2 * sc);
				ctx.rotate(swing);
				drawBox(-armW / 2, 0, armW, 12 * sc, sec);
				const wepSrc = pickHeldWeaponSrc(unit, model);
				if (wepSrc) {
					const wepImg = getImg(wepSrc);
					if (wepImg) {
						ctx.imageSmoothingEnabled = false;
						ctx.drawImage(wepImg, -2, 3, 16 * sc, 16 * sc);
					}
				}
				ctx.restore();
			}

			const headImg = getImg(manifest.mobs?.[unit.champId]);
			ctx.imageSmoothingEnabled = false;
			ctx.fillStyle = isEnemy ? '#3b1524' : '#112238';
			ctx.fillRect(hx - 1, hy - 1, headSz + 2, headSz + 2);
			if (headImg) {
				ctx.drawImage(headImg, hx, hy, headSz, headSz);
			} else {
				ctx.fillStyle = pri;
				ctx.fillRect(hx, hy, headSz, headSz);
			}

			if (anim && anim.hitFlashT > 0.15) {
				ctx.fillStyle = `rgba(255, 255, 255, ${anim.hitFlashT * 0.65})`;
				ctx.fillRect(hx, hy, headSz, headSz);
			}

			if (unit.stunned) {
				ctx.fillStyle = 'rgba(10, 200, 185, 0.36)';
				ctx.fillRect(hx, hy, headSz, headSz);
				ctx.strokeStyle = '#f0e6d2';
				ctx.lineWidth = 1.6;
				ctx.beginPath();
				ctx.moveTo(cx - 4, hy - 7);
				ctx.lineTo(cx + 4, hy - 7);
				ctx.moveTo(cx, hy - 11);
				ctx.lineTo(cx, hy - 3);
				ctx.stroke();
			}

			ctx.strokeStyle = costColor;
			ctx.lineWidth = unit.isAlphaWildlife ? 3 : unit.star >= 2 ? 2.2 : 1.5;
			ctx.strokeStyle = unit.isAlphaWildlife ? '#fbbf24' : ctx.strokeStyle;
			ctx.strokeRect(hx - 1, hy - 1, headSz + 2, headSz + 2);
			if (unit.isAlphaWildlife) {
				ctx.save();
				ctx.strokeStyle = 'rgba(251, 191, 36, 0.85)';
				ctx.lineWidth = 1.6;
				ctx.beginPath();
				ctx.arc(cx, cy - 2, 23 * sc, 0, Math.PI * 2);
				ctx.stroke();
				ctx.restore();
			}
			if (anim && anim.castT > 0) {
				ctx.strokeStyle = `rgba(250, 204, 21, ${anim.castT})`;
				ctx.lineWidth = 3;
				ctx.beginPath();
				ctx.arc(cx, cy - 4, (22 + (1 - anim.castT) * 14) * sc, 0, Math.PI * 2);
				ctx.stroke();
			}

			if (unit.shield > 0) {
				ctx.strokeStyle = 'rgba(226, 232, 240, 0.85)';
				ctx.lineWidth = 2;
				ctx.beginPath();
				ctx.arc(cx, cy - 2, 21 * sc, Math.PI * 0.9, Math.PI * 2.1);
				ctx.stroke();
			}

			const items = unit.itemIds || [];
			if (items.length > 0) {
				const iconSize = 13;
				const gap = 2;
				const totalW = items.length * iconSize + (items.length - 1) * gap;
				const startX = cx - totalW / 2;
				const iy = hy - 17;
				for (let i = 0; i < items.length; i++) {
					const ix = startX + i * (iconSize + gap);
					const itMeta = manifest.items?.[items[i]];
					ctx.fillStyle = '#0b1019';
					ctx.fillRect(ix - 1, iy - 1, iconSize + 2, iconSize + 2);
					ctx.strokeStyle = itMeta?.glint ? '#c084fc' : '#f5c451';
					ctx.lineWidth = 1;
					ctx.strokeRect(ix - 1, iy - 1, iconSize + 2, iconSize + 2);
					const iImg = getImg(itMeta?.src);
					if (iImg) {
						ctx.imageSmoothingEnabled = false;
						ctx.drawImage(iImg, ix, iy, iconSize, iconSize);
					}
				}
			}

			const starY = items.length > 0 ? hy - 21 : hy - 6;
			ctx.fillStyle = unit.star >= 3 ? '#0ac8b9' : unit.star === 2 ? '#e8b030' : '#cdbe91';
			ctx.font = '700 11.5px "Be Vietnam Pro", sans-serif';
			ctx.textAlign = 'center';
			ctx.fillText('★'.repeat(unit.star || 1), cx, starY);
			if (unit.isAlphaWildlife) {
				const alphaY = starY - 12;
				ctx.font = '700 9.5px "Be Vietnam Pro", sans-serif';
				ctx.lineWidth = 3;
				ctx.strokeStyle = 'rgba(5, 11, 22, 0.95)';
				ctx.strokeText('ĐẦU ĐÀN', cx, alphaY);
				ctx.fillStyle = '#fbbf24';
				ctx.fillText('ĐẦU ĐÀN', cx, alphaY);
			}

			if (!unit.maxHp) {
  const label = (def?.displayName || unit.champId).slice(0, 14);
  ctx.font = '700 11.5px "Be Vietnam Pro", sans-serif';
  ctx.lineWidth = 3;
  ctx.strokeStyle = "rgba(5, 11, 22, 0.95)";
  ctx.strokeText(label, cx, py + 28);
  ctx.fillStyle = "#f0e6d2";
  ctx.fillText(label, cx, py + 28);
}

			if (unit.maxHp) {
				const bw = Math.round(44 * Math.min(1.25, sc));
				const bx = cx - bw / 2;
				const by = py + 21;
				ctx.fillStyle = '#050b16';
				ctx.fillRect(bx - 1, by - 1, bw + 2, 10);
				ctx.strokeStyle = '#5b4420';
				ctx.lineWidth = 1;
				ctx.strokeRect(bx - 1, by - 1, bw + 2, 10);
				const hpFrac = Math.max(0, Math.min(1, unit.hp / unit.maxHp));
				const hpW = bw * hpFrac;
				if (hpW > 0) {
					ctx.fillStyle = isEnemy ? '#c0392b' : '#3fb86a';
					ctx.fillRect(bx, by, hpW, 5);
					ctx.fillStyle = 'rgba(240, 230, 210, 0.36)';
					ctx.fillRect(bx, by, hpW, 1);
					// HP tick notches
					ctx.fillStyle = 'rgba(5, 11, 22, 0.55)';
					for (let seg = 11; seg < hpW; seg += 11) {
						ctx.fillRect(bx + seg, by, 1, 5);
					}
				}
				if (unit.shield > 0) {
					const shFrac = Math.min(1 - hpFrac, unit.shield / unit.maxHp);
					ctx.fillStyle = '#f0e6d2';
					ctx.fillRect(bx + hpW, by, bw * shFrac, 5);
				}
				if (unit.maxMana > 0) {
					ctx.fillStyle = '#0ac8b9';
					ctx.fillRect(bx, by + 6, bw * Math.max(0, Math.min(1, unit.mana / unit.maxMana)), 2.5);
				}
			}
			ctx.restore();
		}

		if (state?.phase === 'CAROUSEL' && state.carousel) {
			const car = state.carousel;
			const angle = getCarouselAngle(car, dt);
			const myUnlocked = Boolean(car.myUnlocked && !car.myClaimed);

			const grad = ctx.createRadialGradient(CAROUSEL_CX, CAROUSEL_CY, 30, CAROUSEL_CX, CAROUSEL_CY, 340);
			grad.addColorStop(0, '#0f1e33');
			grad.addColorStop(0.65, '#0a1428');
			grad.addColorStop(1, '#050b16');
			ctx.fillStyle = grad;
			ctx.fillRect(0, 0, canvas.width, canvas.height);

			ctx.save();
			ctx.strokeStyle = 'rgba(160, 127, 60, 0.25)';
			ctx.lineWidth = 42;
			ctx.beginPath();
			ctx.arc(CAROUSEL_CX, CAROUSEL_CY, CAROUSEL_R, 0, Math.PI * 2);
			ctx.stroke();

			ctx.strokeStyle = myUnlocked ? 'rgba(10, 200, 185, 0.78)' : 'rgba(200, 170, 110, 0.62)';
			ctx.lineWidth = 2;
			ctx.beginPath();
			ctx.arc(CAROUSEL_CX, CAROUSEL_CY, CAROUSEL_R + 28, 0, Math.PI * 2);
			ctx.stroke();

			ctx.strokeStyle = 'rgba(200, 170, 110, 0.14)';
			ctx.lineWidth = 1.5;
			for (let i = 0; i < 9; i++) {
				const sa = ((Math.PI * 2) / 9) * i + angle;
				ctx.beginPath();
				ctx.moveTo(CAROUSEL_CX + Math.cos(sa) * 96, CAROUSEL_CY + Math.sin(sa) * 96);
				ctx.lineTo(CAROUSEL_CX + Math.cos(sa) * (CAROUSEL_R - 28), CAROUSEL_CY + Math.sin(sa) * (CAROUSEL_R - 28));
				ctx.stroke();
			}

			ctx.fillStyle = '#091220';
			ctx.beginPath();
			ctx.arc(CAROUSEL_CX, CAROUSEL_CY, 96, 0, Math.PI * 2);
			ctx.fill();
			ctx.strokeStyle = car.myClaimed ? '#3fb86a' : myUnlocked ? '#0ac8b9' : '#c8aa6e';
			ctx.lineWidth = 3;
			if (!myUnlocked && !car.myClaimed) ctx.setLineDash([8, 6]);
			ctx.beginPath();
			ctx.arc(CAROUSEL_CX, CAROUSEL_CY, 96, 0, Math.PI * 2);
			ctx.stroke();
			ctx.setLineDash([]);
			ctx.restore();

			ctx.save();
			ctx.textAlign = 'center';
			ctx.fillStyle = '#f0e6d2';
			ctx.font = '700 15px "Be Vietnam Pro", sans-serif';
			ctx.fillText(`VÒNG ĐI CHỢ #${car.number}`, CAROUSEL_CX, CAROUSEL_CY - 28);
			ctx.fillStyle = '#cdbe91';
			ctx.font = '700 13px "Be Vietnam Pro", sans-serif';
			ctx.fillText(`Vòng ${car.label || '1-1'} · Còn ${Math.max(0, state.phaseSec ?? 0)}s`, CAROUSEL_CX, CAROUSEL_CY - 10);

			if (car.myClaimed) {
				ctx.fillStyle = '#3fb86a';
				ctx.font = '700 15px "Be Vietnam Pro", sans-serif';
				ctx.fillText('ĐÃ CHỌN XONG', CAROUSEL_CX, CAROUSEL_CY + 16);
				ctx.fillStyle = '#cdbe91';
				ctx.font = '600 13px "Be Vietnam Pro", sans-serif';
				ctx.fillText('Chờ người chơi khác...', CAROUSEL_CX, CAROUSEL_CY + 34);
			} else if (car.myUnlocked) {
				const pulse = 0.78 + Math.sin(nowSec * 6) * 0.22;
				ctx.fillStyle = `rgba(56, 189, 248, ${pulse.toFixed(2)})`;
				ctx.font = '700 15px "Be Vietnam Pro", sans-serif';
				ctx.fillText('ĐÃ MỞ KHÓA', CAROUSEL_CX, CAROUSEL_CY + 16);
				ctx.fillStyle = '#f1f5f9';
				ctx.font = '600 13px "Be Vietnam Pro", sans-serif';
				ctx.fillText('Bấm 1 tướng để nhận', CAROUSEL_CX, CAROUSEL_CY + 34);
			} else {
				ctx.fillStyle = '#fbbf24';
				ctx.font = '700 16px "Be Vietnam Pro", sans-serif';
				ctx.fillText(`Mở sau ${(car.myWaitSec ?? 0).toFixed(1)}s`, CAROUSEL_CX, CAROUSEL_CY + 16);
				ctx.fillStyle = '#94a3b8';
				ctx.font = '600 12.5px "Be Vietnam Pro", sans-serif';
				ctx.fillText('Rê chuột / chạm để soi trước', CAROUSEL_CX, CAROUSEL_CY + 34);
			}
			ctx.restore();

			const drawEntries = (car.entries || [])
				.map((e) => {
					const a = (e.baseAngle || 0) + angle;
					return {
						entry: e,
						px: CAROUSEL_CX + Math.cos(a) * CAROUSEL_R,
						py: CAROUSEL_CY + Math.sin(a) * CAROUSEL_R,
					};
				})
				.sort((a, b) => a.py - b.py);

			for (const item of drawEntries) {
				const { entry, px, py } = item;
				const claimed = entry.claimedBySeat !== null && entry.claimedBySeat !== undefined && entry.claimedBySeat >= 0;
				const def = byChamp?.[entry.champId];
				const itemDef = byItem?.[entry.itemId];
				const costColor = COST_COLORS[def?.cost] || '#8a9199';
				const isHovered = hoveredCarouselIdx === entry.index;

				ctx.save();
				if (claimed) ctx.globalAlpha = 0.26;

				ctx.fillStyle = isHovered && !claimed ? 'rgba(10, 200, 185, 0.22)' : 'rgba(9, 18, 32, 0.85)';
				ctx.beginPath();
				ctx.arc(px, py + 10, 29, 0, Math.PI * 2);
				ctx.fill();
				ctx.strokeStyle = isHovered && !claimed ? '#0ac8b9' : claimed ? '#5b4420' : costColor;
				ctx.lineWidth = isHovered ? 3 : 2;
				ctx.stroke();

				if (!claimed && myUnlocked) {
					const ringPulse = 31 + Math.sin(nowSec * 5 + entry.index) * 2.5;
					ctx.strokeStyle = 'rgba(10, 200, 185, 0.5)';
					ctx.lineWidth = 1.5;
					ctx.beginPath();
					ctx.arc(px, py + 10, Math.max(1, ringPulse), 0, Math.PI * 2);
					ctx.stroke();
				}

				const fakeUnit = {
					id: `carousel_${entry.index}`,
					champId: entry.champId,
					star: 1,
					itemIds: entry.itemId ? [entry.itemId] : [],
				};
				drawMobModel(px, py, fakeUnit, false, isHovered && !claimed, false, null);

				ctx.textAlign = 'center';
				const itemLabel = (itemDef?.displayName || entry.itemId || '').slice(0, 14);
				ctx.fillStyle = 'rgba(5, 11, 22, 0.9)';
				ctx.fillRect(px - 44, py + 31, 88, 15);
				ctx.strokeStyle = costColor;
				ctx.lineWidth = 1;
				ctx.strokeRect(px - 44, py + 31, 88, 15);
				ctx.fillStyle = costColor;
				ctx.font = '700 11px "Be Vietnam Pro", sans-serif';
				ctx.fillText(`${def?.cost ?? 1}g · ${itemLabel}`, px, py + 42);

				if (claimed && entry.claimedByName) {
					ctx.globalAlpha = 0.95;
					ctx.fillStyle = 'rgba(5, 11, 22, 0.92)';
					ctx.fillRect(px - 36, py - 8, 72, 16);
					ctx.fillStyle = '#3fb86a';
					ctx.font = '700 11.5px "Be Vietnam Pro", sans-serif';
					ctx.fillText(entry.claimedByName.slice(0, 10), px, py + 4);
				}
				ctx.restore();
			}

			ctx.save();
			ctx.fillStyle = 'rgba(5, 11, 22, 0.85)';
			ctx.fillRect(14, 10, canvas.width - 28, 28);
			ctx.strokeStyle = '#a07f3c';
			ctx.strokeRect(14, 10, canvas.width - 28, 28);
			ctx.textAlign = 'center';
			ctx.fillStyle = '#cdbe91';
			ctx.font = '600 13px "Be Vietnam Pro", sans-serif';
			ctx.fillText(
				'Thứ tự mở khóa: Người máu thấp đi trước · Chọn tướng nhận kèm trang bị trên đầu',
				canvas.width / 2,
				28
			);
			ctx.restore();
			return;
		}

		// Draw 8x7 staggered TFT Hex Grid
		const isOwnPlanning = Boolean(state && state.phase === 'PLANNING' && state.self && state.self.scoutSeat === state.self.seatIndex);
		const draggingFrom = unitDrag && unitDrag.active ? unitDrag.fromLoc : null;
		const hoverDrop = unitDrag && unitDrag.active ? unitDrag.hoverLoc : null;
		const itemTargetId = itemDrag && itemDrag.active && itemDrag.targetUnit ? itemDrag.targetUnit.uid || itemDrag.targetUnit.id : null;

		for (let vr = 0; vr < 8; vr++) {
			for (let c = 0; c < 7; c++) {
				const { x: cx, y: cy } = hexCenter(vr, c);
				const isHomeHalf = vr >= 4;
				const boardRow = 7 - vr;
				const isDropHover = isHomeHalf && hoverDrop && hoverDrop.area === 'board' && hoverDrop.row === boardRow && hoverDrop.col === c;
				const isDropHint = isHomeHalf && draggingFrom && !isDropHover;
				traceHexPath(cx, cy, HEX_RX - 2.5, HEX_RY - 2.5);
				ctx.fillStyle = isDropHover
					? 'rgba(56, 189, 248, 0.28)'
					: isHomeHalf
						? (vr + c) % 2 === 0
							? '#182438'
							: '#131d2e'
						: (vr + c) % 2 === 0
							? '#221826'
							: '#1a131f';
				ctx.fill();
				ctx.strokeStyle = isDropHover
					? '#38bdf8'
					: isDropHint
						? 'rgba(56, 189, 248, 0.55)'
						: isHomeHalf
							? '#2c3f5d'
							: '#4a2b35';
				ctx.lineWidth = isDropHover ? 2.5 : 1.25;
				ctx.stroke();
			}
		}

		// Clean subtle divider between enemy (vr=3) and home (vr=4)
		ctx.save();
		ctx.strokeStyle = 'rgba(148, 163, 184, 0.32)';
		ctx.lineWidth = 1.5;
		ctx.beginPath();
		const divY = BOARD_Y + HEX_RY + 3.5 * HEX_ROW_H;
		const divAmp = HEX_RY * 0.25;
		for (let c = 0; c < 7; c++) {
			const xLeft = BOARD_X + c * HEX_W;
			const xMid = xLeft + HEX_RX;
			const xRight = xLeft + HEX_W;
			if (c === 0) ctx.moveTo(xLeft, divY + divAmp);
			ctx.lineTo(xMid, divY - divAmp);
			ctx.lineTo(xRight, divY + divAmp);
			if (c === 6) ctx.lineTo(xRight + HEX_RX, divY - divAmp);
		}
		ctx.stroke();
		ctx.restore();

		// Draw 9-slot Bench
		for (let i = 0; i < 9; i++) {
			const bx = BENCH_X + i * BENCH_W;
			const isDropHover = hoverDrop && hoverDrop.area === 'bench' && hoverDrop.slot === i;
			const isDropHint = isOwnPlanning && draggingFrom && !isDropHover;
			ctx.fillStyle = isDropHover ? 'rgba(56, 189, 248, 0.28)' : '#121b2b';
			ctx.fillRect(bx + 2, BENCH_Y, BENCH_W - 4, BENCH_H);
			ctx.strokeStyle = isDropHover ? '#38bdf8' : isDropHint ? 'rgba(56, 189, 248, 0.55)' : '#2b3e5b';
			ctx.lineWidth = isDropHover ? 2.5 : 1.25;
			ctx.strokeRect(bx + 2, BENCH_Y, BENCH_W - 4, BENCH_H);
		}
		ctx.lineWidth = 1;

		if (state) {
			if (state.phase === 'COMBAT' && state.combat) {
				const all = [
					...state.combat.homeUnits.map((u) => ({ u, isEnemy: false })),
					...state.combat.awayUnits.map((u) => ({ u, isEnemy: true })),
				].filter((x) => x.u.alive);

				const drawList = [];
				for (const item of all) {
					const u = item.u;
					const a = getAnim(u.id, u.x, u.z);
					const lerp = Math.min(1, dt * 14);
					const dist = Math.hypot(u.x - a.rx, u.z - a.rz);
					a.moving = dist > 0.03;
					a.rx += (u.x - a.rx) * lerp;
					a.rz += (u.z - a.rz) * lerp;
					a.lungeT = Math.max(0, a.lungeT - dt / 0.18);
					a.castT = Math.max(0, a.castT - dt / 0.32);
					a.hitFlashT = Math.max(0, a.hitFlashT - dt / 0.16);
					a.shakeT = Math.max(0, a.shakeT - dt / 0.18);
					const pos = toScreen(a.rx, a.rz);
					emitAmbientItemParticles(pos.x, pos.y, u);
					drawList.push({ ...item, anim: a, px: pos.x, py: pos.y });
				}
				drawList.sort((a, b) => a.py - b.py);
				const combatById = new Map(all.map(({ u }) => [u.id, u]));
				for (const item of drawList) {
					const target = combatById.get(item.u.currentTargetId);
					if (!target || !item.u.alive) continue;
					const tp = toScreen(target.x, target.z);
					ctx.save();
					ctx.globalAlpha = item.u.stunned ? 0.12 : 0.24;
					ctx.strokeStyle = item.isEnemy ? '#fb7185' : '#38bdf8';
					ctx.lineWidth = 1.25;
					ctx.setLineDash([4, 5]);
					ctx.beginPath(); ctx.moveTo(item.px, item.py - 9); ctx.lineTo(tp.x, tp.y - 9); ctx.stroke();
					ctx.setLineDash([]);
					ctx.restore();
				}
				for (const item of drawList) {
					drawMobModel(item.px, item.py, item.u, item.isEnemy, false, isPinned(item.u.champId), item.anim);
					if (itemTargetId && !item.isEnemy && (item.u.id || item.u.uid) === itemTargetId) {
						drawDropRing(item.px, item.py, '#fbbf24');
					}
				}
			} else if (state.viewArena?.board) {
				for (let r = 3; r >= 0; r--) {
					for (let c = 0; c < 7; c++) {
						const u = state.viewArena.board[r][c];
						if (!u) continue;
						const vr = 7 - r;
						const { x: px, y: py } = hexCenter(vr, c);
						const isDraggedSrc = draggingFrom?.area === 'board' && draggingFrom.row === r && draggingFrom.col === c;
						if (isDraggedSrc) {
							ctx.save();
							ctx.globalAlpha = 0.28;
							drawMobModel(px, py, u, false, false, false, null);
							ctx.restore();
							continue;
						}
						const sel = selectedLoc?.area === 'board' && selectedLoc.row === r && selectedLoc.col === c;
						const uKey = u.uid || u.id;
						const posTag = `${r}_${c}`;
						if (uKey) {
							const prevStar = knownStars.get(uKey);
							if (prevStar !== undefined && u.star > prevStar) {
								animEffects.push({ type: 'ring', x: c + 0.5, z: r + 0.5, radius: 1.75, color: '#e8b030', bornAt: now, dur: 520 });
								spawnParticles(px, py, 'gold', 14, 58, { size: 4.5, life: 0.55, spread: 14 });
							}
							const prevPos = knownPos.get(uKey);
							if (prevPos !== undefined && prevPos !== posTag) {
								animEffects.push({ type: 'ring', x: c + 0.5, z: r + 0.5, radius: 0.95, color: '#0ac8b9', bornAt: now, dur: 300 });
								spawnParticles(px, py + 12, 'gold', 7, 34, { size: 3, life: 0.35, spread: 16 });
							}
							knownStars.set(uKey, u.star || 1);
							knownPos.set(uKey, posTag);
						}
						drawMobModel(px, py, u, false, sel, isPinned(u.champId), null);
						if (itemTargetId && (u.uid || u.id) === itemTargetId) {
							drawDropRing(px, py, '#fbbf24');
						}
					}
				}
			}

			if (state.self && state.self.scoutSeat === state.self.seatIndex) {
				const combatUids = state.phase === 'COMBAT' && state.combat
					? new Set((state.combat.homeUnits || []).map((cu) => cu.id))
					: null;
				for (let i = 0; i < 9; i++) {
					const u = state.self.bench[i];
					if (!u) continue;
					if (combatUids && combatUids.has(u.uid)) continue;
					const px = BENCH_X + i * BENCH_W + BENCH_W / 2;
					const py = BENCH_Y + BENCH_H / 2;
					const isDraggedSrc = draggingFrom?.area === 'bench' && draggingFrom.slot === i;
					if (isDraggedSrc) {
						ctx.save();
						ctx.globalAlpha = 0.28;
						drawMobModel(px, py, u, false, false, false, null);
						ctx.restore();
						continue;
					}
					const sel = selectedLoc?.area === 'bench' && selectedLoc.slot === i;
					drawMobModel(px, py, u, false, sel, isPinned(u.champId), null);
					if (itemTargetId && (u.uid || u.id) === itemTargetId) {
						drawDropRing(px, py, '#fbbf24');
					}
				}
			}

			if (unitDrag && unitDrag.active && unitDrag.unit) {
				ctx.save();
				ctx.translate(unitDrag.cx, unitDrag.cy);
				ctx.scale(1.12, 1.12);
				drawMobModel(0, 0, unitDrag.unit, false, true, false, null);
				ctx.restore();
			}
		}

		// Transient combat effects
		animEffects = animEffects.filter((e) => now - e.bornAt < (e.dur || 320));
		for (const e of animEffects) {
			const t = Math.max(0, Math.min(1, (now - e.bornAt) / (e.dur || 320)));
			ctx.save();
			ctx.globalAlpha = Math.max(0, 1 - t);
			ctx.strokeStyle = e.color || '#38bdf8';
			ctx.fillStyle = e.color || '#38bdf8';
			if (e.type === 'pixelFx') {
				const img = getImg(e.src);
				if (img) {
					const frame = Math.min((e.frames || 8) - 1, Math.floor(t * (e.frames || 8)));
					const p = toScreen(e.x, e.z);
					ctx.imageSmoothingEnabled = false;
					ctx.globalAlpha *= Math.min(1, t * 10 + 0.2);
					const rect = e.frameRects?.[frame];
					const fw = rect?.w || e.frameWidth || 64;
					const fh = rect?.h || e.frameHeight || 64;
					const sx = rect?.x ?? frame * fw;
					const sy = rect?.y ?? (e.row || 0) * fh;
					ctx.drawImage(img, sx, sy, fw, fh, p.x - e.size / 2, p.y - e.size * 0.82, e.size, e.size);
				}
			} else if (e.type === 'projectile') {
				const p1 = toScreen(e.x1, e.z1);
				const p2 = toScreen(e.x2, e.z2);
				const cx = p1.x + (p2.x - p1.x) * t;
				const cy = p1.y + (p2.y - p1.y) * t;
				ctx.shadowColor = e.color || '#38bdf8';
				ctx.shadowBlur = 10;
				ctx.beginPath();
				ctx.arc(cx, cy, 5.5, 0, Math.PI * 2);
				ctx.fill();
				if (Math.random() < 0.45 && e.theme) {
					spawnParticles(cx, cy, e.theme, 1, 20, { size: 3, life: 0.22, spread: 4 });
				}
			} else if (e.type === 'beam') {
				const p1 = toScreen(e.x1, e.z1);
				const p2 = toScreen(e.x2, e.z2);
				if (e.theme === 'lightning') {
					drawLightningBolt(p1.x, p1.y, p2.x, p2.y, e.color);
				} else {
					ctx.lineWidth = Math.max(0.5, 4.5 * (1 - t * 0.5));
					ctx.shadowColor = e.color || '#c084fc';
					ctx.shadowBlur = 10;
					ctx.beginPath();
					ctx.moveTo(p1.x, p1.y);
					ctx.lineTo(p2.x, p2.y);
					ctx.stroke();
				}
			} else if (e.type === 'allyBeam') {
				const p1 = toScreen(e.x1, e.z1);
				const p2 = toScreen(e.x2, e.z2);
				ctx.setLineDash([5, 4]);
				ctx.lineWidth = 3;
				ctx.beginPath();
				ctx.moveTo(p1.x, p1.y);
				ctx.lineTo(p2.x, p2.y);
				ctx.stroke();
				ctx.setLineDash([]);
			} else if (e.type === 'slashArc') {
				ctx.lineWidth = Math.max(0.5, 4 * (1 - t * 0.5));
				ctx.shadowColor = e.color || '#fde047';
				ctx.shadowBlur = 8;
				ctx.beginPath();
				ctx.arc(e.x, e.y, Math.max(0.5, 18 + t * 8), e.angle - 0.85, e.angle + 0.85);
				ctx.stroke();
			} else if (e.type === 'ring') {
				const pc = toScreen(e.x, e.z);
				ctx.lineWidth = e.theme === 'sonic' ? 4 : 3;
				ctx.beginPath();
				ctx.arc(pc.x, pc.y, Math.max(0.5, (e.radius || 1.5) * TILE_W * t), 0, Math.PI * 2);
				ctx.stroke();
				if (e.theme === 'sonic' && t > 0.25) {
					ctx.beginPath();
					ctx.arc(pc.x, pc.y, Math.max(0.5, (e.radius || 1.5) * TILE_W * (t - 0.25)), 0, Math.PI * 2);
					ctx.stroke();
				}
			} else if (e.type === 'castTrail') {
				const p1 = toScreen(e.x1, e.z1);
				const p2 = toScreen(e.x2, e.z2);
				ctx.lineWidth = Math.max(1, 8 * (1 - t));
				ctx.shadowColor = e.color;
				ctx.shadowBlur = 14;
				ctx.beginPath();
				ctx.moveTo(p1.x, p1.y);
				ctx.lineTo(p2.x, p2.y);
				ctx.stroke();
			} else if (e.type === 'castGlyph') {
				const pc = toScreen(e.x, e.z);
				const radius = 18 + t * 26;
				ctx.translate(pc.x, pc.y);
				ctx.rotate(t * (e.style === 'spiral' ? 4 : 1));
				ctx.lineWidth = Math.max(1, 4 * (1 - t));
				ctx.shadowColor = e.color;
				ctx.shadowBlur = 12;
				ctx.beginPath();
				if (e.style === 'cross') {
					ctx.moveTo(-radius, 0); ctx.lineTo(radius, 0);
					ctx.moveTo(0, -radius); ctx.lineTo(0, radius);
				} else if (e.style === 'meteor') {
					ctx.moveTo(-radius, -radius * 0.35); ctx.lineTo(radius * 0.35, radius);
					ctx.moveTo(radius * 0.1, -radius); ctx.lineTo(radius, radius * 0.1);
				} else {
					ctx.arc(0, 0, radius, -Math.PI * 0.8, Math.PI * 0.8);
				}
				ctx.stroke();
			} else if (e.type === 'knockup') {
				const p1 = toScreen(e.x1, e.z1);
				const p2 = toScreen(e.x2, e.z2);
				ctx.lineWidth = Math.max(1, 5 * (1 - t));
				ctx.shadowColor = e.color || '#eab308';
				ctx.shadowBlur = 12;
				ctx.beginPath();
				ctx.moveTo(p1.x, p1.y);
				ctx.quadraticCurveTo((p1.x + p2.x) / 2, Math.min(p1.y, p2.y) - 34, p2.x, p2.y);
				ctx.stroke();
				ctx.beginPath();
				ctx.arc(p2.x, p2.y + 10, Math.max(2, 18 * (1 - t)), 0, Math.PI * 2);
				ctx.stroke();
			} else if (e.type === 'illusionClones') {
				const pc = toScreen(e.x, e.z);
				const count = Math.min(8, e.count || 4);
				ctx.strokeStyle = e.color || '#c084fc';
				ctx.fillStyle = e.color || '#c084fc';
				ctx.shadowColor = e.color || '#c084fc';
				ctx.shadowBlur = 12;
				for (let i = 0; i < count; i++) {
					const a = (Math.PI * 2 * i) / count + t * 0.8;
					const r = 22 + (i % 2) * 8;
					const cx = pc.x + Math.cos(a) * r;
					const cy = pc.y + Math.sin(a) * r * 0.55 - 8;
					ctx.globalAlpha = Math.max(0, (1 - t) * 0.6);
					ctx.beginPath(); ctx.arc(cx, cy, 7, 0, Math.PI * 2); ctx.fill();
					ctx.beginPath(); ctx.arc(cx, cy + 9, 10, Math.PI, Math.PI * 2); ctx.stroke();
				}
			} else if (e.type === 'skillFx') {
				const p1 = toScreen(e.x1, e.z1);
				const p2 = toScreen(e.x2 ?? e.x1, e.z2 ?? e.z1);
				const ang = Math.atan2(p2.y - p1.y, p2.x - p1.x);
				ctx.shadowColor = e.color || '#f5c451';
				ctx.shadowBlur = 10;
				if (e.fx === 'pillager') {
					// Piercing golden crossbow bolt + chevrons along beam
					const bx = p1.x + (p2.x - p1.x) * Math.min(1, t * 1.45);
					const by = p1.y + (p2.y - p1.y) * Math.min(1, t * 1.45);
					ctx.strokeStyle = '#fde047';
					ctx.lineWidth = 4 * (1 - t * 0.5);
					ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(bx, by); ctx.stroke();
					ctx.translate(bx, by); ctx.rotate(ang);
					ctx.fillStyle = '#fef08a';
					ctx.beginPath();
					ctx.moveTo(12, 0); ctx.lineTo(-6, -6); ctx.lineTo(-2, 0); ctx.lineTo(-6, 6);
					ctx.closePath(); ctx.fill();
				} else if (e.fx === 'zombie') {
					// Snapping upper & lower fangs + crimson siphon thread
					ctx.strokeStyle = '#fb7185';
					ctx.lineWidth = 2.5;
					ctx.setLineDash([4, 3]);
					ctx.beginPath(); ctx.moveTo(p2.x, p2.y); ctx.lineTo(p1.x, p1.y); ctx.stroke();
					ctx.setLineDash([]);
					const snap = Math.sin(Math.min(1, t * 1.3) * Math.PI);
					const gap = 16 * (1 - snap * 0.8);
					ctx.fillStyle = '#fda4af';
					for (const tx of [-9, -3, 3, 9]) {
						ctx.beginPath(); ctx.moveTo(p2.x + tx - 3, p2.y - gap); ctx.lineTo(p2.x + tx + 3, p2.y - gap); ctx.lineTo(p2.x + tx, p2.y - gap + 8); ctx.closePath(); ctx.fill();
						ctx.beginPath(); ctx.moveTo(p2.x + tx - 3, p2.y + gap); ctx.lineTo(p2.x + tx + 3, p2.y + gap); ctx.lineTo(p2.x + tx, p2.y + gap - 8); ctx.closePath(); ctx.fill();
					}
				} else if (e.fx === 'skeleton') {
					// 4 orbiting white/gold bone shields around Skeleton
					for (let k = 0; k < 4; k++) {
						const a = t * Math.PI * 2.5 + (k * Math.PI) / 2;
						const rx = p1.x + Math.cos(a) * 24;
						const ry = p1.y + Math.sin(a) * 14 - 4;
						ctx.save(); ctx.translate(rx, ry); ctx.rotate(a + Math.PI / 2);
						ctx.fillStyle = '#f8fafc';
						ctx.fillRect(-7, -2.5, 14, 5);
						ctx.fillStyle = '#fbbf24';
						ctx.fillRect(-2, -2.5, 4, 5);
						ctx.restore();
					}
				} else if (e.fx === 'husk') {
					// Swirling double sandstorm vortex + green curse ring
					ctx.lineWidth = 3;
					for (let s = 0; s < 3; s++) {
						const a0 = t * 6 + s * 2.1;
						ctx.strokeStyle = s === 2 ? '#4ade80' : '#eab308';
						ctx.beginPath();
						ctx.arc(p1.x, p1.y, 14 + t * 34 - s * 4, a0, a0 + Math.PI * 0.9);
						ctx.stroke();
					}
				} else if (e.fx === 'pig') {
					// Pink-gold thick-hide armor hexagon flash
					const r = 18 + t * 8;
					ctx.strokeStyle = '#fbbf24';
					ctx.fillStyle = 'rgba(249, 168, 212, 0.35)';
					ctx.lineWidth = 2.5;
					ctx.beginPath();
					for (let k = 0; k < 6; k++) {
						const a = (Math.PI / 3) * k - Math.PI / 6;
						const hx = p1.x + Math.cos(a) * r, hy = p1.y - 4 + Math.sin(a) * r * 0.78;
						if (k === 0) ctx.moveTo(hx, hy); else ctx.lineTo(hx, hy);
					}
					ctx.closePath(); ctx.fill(); ctx.stroke();
				} else if (e.fx === 'parrot') {
					// Rainbow musical notes & feather beam
					const mx = p1.x + (p2.x - p1.x) * t;
					const my = p1.y + (p2.y - p1.y) * t - Math.sin(t * Math.PI) * 14;
					ctx.font = '700 16px "Be Vietnam Pro", sans-serif';
					ctx.textAlign = 'center';
					ctx.fillStyle = '#f472b6'; ctx.fillText('♪', mx - 6, my - 2);
					ctx.fillStyle = '#38bdf8'; ctx.fillText('♫', mx + 7, my + 6);
				} else if (e.fx === 'endermite') {
					// Void Rift Eye snapping on target
					const r = 20 * (1 - Math.abs(t - 0.5));
					ctx.fillStyle = 'rgba(168, 85, 247, 0.35)';
					ctx.strokeStyle = '#e879f9';
					ctx.lineWidth = 2.5;
					ctx.beginPath();
					ctx.ellipse(p2.x, p2.y - 4, 20, Math.max(2, r * 0.7), 0, 0, Math.PI * 2);
					ctx.fill(); ctx.stroke();
					ctx.fillStyle = '#fde047';
					ctx.beginPath(); ctx.arc(p2.x, p2.y - 4, 4, 0, Math.PI * 2); ctx.fill();
				} else if (e.fx === 'silverfish') {
					// 5 swarming stone chisel shards converging on target
					for (let k = 0; k < 5; k++) {
						const a = (Math.PI * 2 * k) / 5 + t * 2;
						const dist = (1 - t) * 28;
						const sx = p2.x + Math.cos(a) * dist, sy = p2.y + Math.sin(a) * dist * 0.7;
						ctx.fillStyle = k % 2 === 0 ? '#cbd5e1' : '#94a3b8';
						ctx.beginPath(); ctx.arc(sx, sy, 4, 0, Math.PI * 2); ctx.fill();
					}
				} else if (e.fx === 'farmer') {
					// Golden sickle harvest arc + emerald wheat cross
					ctx.strokeStyle = '#fbbf24';
					ctx.lineWidth = 4;
					ctx.beginPath(); ctx.arc(p1.x, p1.y - 4, 24, ang - 1.2 + t, ang + 0.5 + t); ctx.stroke();
					ctx.fillStyle = '#4ade80';
					ctx.fillRect(p1.x - 7, p1.y - 18 - t * 14, 14, 3);
					ctx.fillRect(p1.x - 1.5, p1.y - 23.5 - t * 14, 3, 14);
				} else if (e.fx === 'toolsmith') {
					// Overhead iron pickaxe swing over target
					ctx.save();
					ctx.translate(p2.x, p2.y - 6);
					ctx.rotate(ang - 1.1 + t * 2.2);
					ctx.strokeStyle = '#b45309'; ctx.lineWidth = 3.5;
					ctx.beginPath(); ctx.moveTo(0, 12); ctx.lineTo(0, -14); ctx.stroke();
					ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 4;
					ctx.beginPath(); ctx.arc(0, -10, 11, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
					ctx.restore();
				} else if (e.fx === 'tadpole') {
					// Muddy cyan splash orb + triple impact ripple
					const mx = p1.x + (p2.x - p1.x) * Math.min(1, t * 1.3);
					const my = p1.y + (p2.y - p1.y) * Math.min(1, t * 1.3) + Math.sin(t * 14) * 5;
					ctx.fillStyle = '#38bdf8';
					ctx.beginPath(); ctx.arc(mx, my, 6, 0, Math.PI * 2); ctx.fill();
					if (t > 0.5) {
						ctx.strokeStyle = '#0ea5e9'; ctx.lineWidth = 2.5;
						ctx.beginPath(); ctx.arc(p2.x, p2.y, (t - 0.5) * 44, 0, Math.PI * 2); ctx.stroke();
					}
				} else if (e.fx === 'creeper_fuse' || e.fx === 'creeper_1') {
					const rad = e.fx === 'creeper_1' ? 56 * t : 26 * t;
					ctx.strokeStyle = t % 0.25 < 0.12 ? '#ffffff' : '#4ade80';
					ctx.lineWidth = e.fx === 'creeper_1' ? 4.5 : 2.5;
					ctx.beginPath(); ctx.arc(p1.x, p1.y, Math.max(2, rad), 0, Math.PI * 2); ctx.stroke();
					if (e.fx === 'creeper_1') {
						ctx.fillStyle = 'rgba(34, 197, 94, 0.25)';
						ctx.fill();
					}
				} else if (e.fx === 'cow_prep' || e.fx === 'cow') {
					// Floating milk droplets + milky white halo
					ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 2.5;
					ctx.beginPath(); ctx.arc(p1.x, p1.y - 2, 16 + t * 14, 0, Math.PI * 2); ctx.stroke();
					if (e.fx === 'cow') {
						ctx.fillStyle = '#ffffff';
						for (let k = -1; k <= 1; k++) {
							ctx.beginPath(); ctx.arc(p1.x + k * 9, p1.y - 12 - t * 16, 3.5, 0, Math.PI * 2); ctx.fill();
						}
					}
				} else if (e.fx === 'chicken') {
					// Feather whirlwind & beak peck streak
					for (let k = 0; k < 6; k++) {
						const a = t * 6 + (Math.PI * 2 * k) / 6;
						const fx = p1.x + Math.cos(a) * (14 + t * 18);
						const fy = p1.y - 4 + Math.sin(a) * (10 + t * 12);
						ctx.save(); ctx.translate(fx, fy); ctx.rotate(a);
						ctx.fillStyle = k % 2 === 0 ? '#ffffff' : '#fde047';
						ctx.beginPath(); ctx.ellipse(0, 0, 5.5, 2.2, 0, 0, Math.PI * 2); ctx.fill();
						ctx.restore();
					}
				} else if (e.fx === 'sheep_wool' || e.fx === 'sheep') {
					// Fluffy 5-lobe cloud around shielded ally OR wool orb shot
					if (e.fx === 'sheep_wool') {
						ctx.strokeStyle = '#f8fafc'; ctx.fillStyle = 'rgba(248, 250, 252, 0.28)'; ctx.lineWidth = 2;
						for (let k = 0; k < 5; k++) {
							const a = (Math.PI * 2 * k) / 5 + t;
							ctx.beginPath(); ctx.arc(p2.x + Math.cos(a) * 11, p2.y - 4 + Math.sin(a) * 8, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
						}
					} else {
						const mx = p1.x + (p2.x - p1.x) * t, my = p1.y + (p2.y - p1.y) * t;
						ctx.fillStyle = '#fef08a';
						ctx.beginPath(); ctx.arc(mx, my, 8, 0, Math.PI * 2); ctx.fill();
					}
				} else if (e.fx === 'cod') {
					// Wide azure tail-slap double crescent
					ctx.save(); ctx.translate(p2.x, p2.y - 4); ctx.rotate(ang);
					ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 4;
					ctx.beginPath(); ctx.arc(0, 0, 22, -1.2 + t * 0.6, 1.2 + t * 0.6); ctx.stroke();
					ctx.strokeStyle = '#bae6fd'; ctx.lineWidth = 2.5;
					ctx.beginPath(); ctx.arc(-4, 0, 15, -1.0 + t * 0.8, 1.0 + t * 0.8); ctx.stroke();
					ctx.restore();
				} else if (e.fx === 'salmon') {
					// 4 parallel high-pressure water jets
					const perpX = -Math.sin(ang), perpY = Math.cos(ang);
					for (let k = -1.5; k <= 1.5; k += 1) {
						const offX = perpX * k * 4.5, offY = perpY * k * 4.5;
						ctx.strokeStyle = k === -0.5 || k === 0.5 ? '#bae6fd' : '#0ea5e9';
						ctx.lineWidth = 2.5;
						ctx.beginPath(); ctx.moveTo(p1.x + offX, p1.y + offY); ctx.lineTo(p2.x + offX, p2.y + offY); ctx.stroke();
					}
				} else if (e.fx === 'glare') {
					// 3 glowing 4-point solar-lime starfire lanterns
					for (let k = -1; k <= 1; k++) {
						const kt = Math.max(0, Math.min(1, t * 1.3 - (k + 1) * 0.1));
						const gx = p1.x + (p2.x - p1.x) * kt + k * 7 * (1 - kt);
						const gy = p1.y + (p2.y - p1.y) * kt - Math.sin(kt * Math.PI) * 16;
						ctx.fillStyle = '#bef264';
						ctx.fillRect(gx - 6, gy - 1.5, 12, 3);
						ctx.fillRect(gx - 1.5, gy - 6, 3, 12);
					}
				} else if (e.fx === 'moobloom' || e.fx === 'moobloom_hit') {
					// 5-petal yellow dandelion blossom
					const center = e.fx === 'moobloom_hit' ? p2 : p1;
					const rad = 10 + t * 18;
					ctx.fillStyle = '#fde047'; ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 1.5;
					for (let k = 0; k < 5; k++) {
						const a = (Math.PI * 2 * k) / 5 + t * 1.5;
						ctx.beginPath();
						ctx.ellipse(center.x + Math.cos(a) * rad * 0.55, center.y - 4 + Math.sin(a) * rad * 0.45, 6, 3.5, a, 0, Math.PI * 2);
						ctx.fill(); ctx.stroke();
					}
				} else if (e.fx === 'ant') {
					// Green colony hexagon on Ant + dual pincer mandibles snapping on target
					ctx.strokeStyle = '#84cc16'; ctx.lineWidth = 2.5;
					ctx.beginPath(); ctx.arc(p1.x, p1.y - 2, 16, 0, Math.PI * 2); ctx.stroke();
					const pinch = Math.sin(t * Math.PI) * 0.7;
					ctx.strokeStyle = '#bef264'; ctx.lineWidth = 3.5;
					ctx.beginPath(); ctx.arc(p2.x, p2.y - 4, 15, Math.PI * 0.65 + pinch, Math.PI * 1.15); ctx.stroke();
					ctx.beginPath(); ctx.arc(p2.x, p2.y - 4, 15, -Math.PI * 0.15, Math.PI * 0.35 - pinch); ctx.stroke();
				} else if (e.fx === 'duck') {
					// Triple concentric "QUACK" sonic ripples
					ctx.lineWidth = 2.8;
					for (let k = 0; k < 3; k++) {
						const rt = Math.max(0, t - k * 0.18);
						if (rt <= 0) continue;
						ctx.strokeStyle = k === 1 ? '#38bdf8' : '#2dd4bf';
						ctx.beginPath(); ctx.arc(p2.x, p2.y, rt * 38, 0, Math.PI * 2); ctx.stroke();
					}
				} else if (e.fx === 'rat') {
					// Sewer smoke cloud + green/red X backstab slash behind prey
					ctx.fillStyle = 'rgba(74, 222, 128, 0.32)';
					ctx.beginPath(); ctx.arc(p1.x, p1.y - 4, 14 * (1 - t * 0.5), 0, Math.PI * 2); ctx.fill();
					ctx.strokeStyle = '#fb7185'; ctx.lineWidth = 3.5;
					ctx.beginPath(); ctx.moveTo(p2.x - 14, p2.y - 14); ctx.lineTo(p2.x + 14, p2.y + 8); ctx.stroke();
					ctx.strokeStyle = '#4ade80';
					ctx.beginPath(); ctx.moveTo(p2.x + 14, p2.y - 14); ctx.lineTo(p2.x - 14, p2.y + 8); ctx.stroke();
				} else if (e.fx === 'vindicator') {
					// Spinning double-bit Johnny iron axe + crimson berserk ring
					ctx.strokeStyle = '#fb7185'; ctx.lineWidth = 3;
					ctx.beginPath(); ctx.arc(p1.x, p1.y - 4, 18 + t * 14, 0, Math.PI * 2); ctx.stroke();
					ctx.save(); ctx.translate(p1.x, p1.y - 14); ctx.rotate(t * Math.PI * 4);
					ctx.fillStyle = '#e2e8f0'; ctx.fillRect(-10, -4, 20, 8);
					ctx.fillStyle = '#78350f'; ctx.fillRect(-1.5, -10, 3, 20);
					ctx.restore();
				} else if (e.fx === 'witch') {
					// Bubbling emerald splash potion flask curving onto target
					const mx = p1.x + (p2.x - p1.x) * t;
					const my = p1.y + (p2.y - p1.y) * t - Math.sin(t * Math.PI) * 28;
					ctx.fillStyle = '#84cc16'; ctx.strokeStyle = '#c084fc'; ctx.lineWidth = 2;
					ctx.beginPath(); ctx.arc(mx, my, 6.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
					if (t > 0.72) {
						ctx.strokeStyle = '#a3e635'; ctx.lineWidth = 2.5;
						ctx.beginPath(); ctx.arc(p2.x, p2.y, (t - 0.72) * 85, 0, Math.PI * 2); ctx.stroke();
					}
				} else if (e.fx === 'drowned') {
					// 3-pronged cyan Trident thrust into target
					const curX = p1.x + (p2.x - p1.x) * Math.min(1, t * 1.4);
					const curY = p1.y + (p2.y - p1.y) * Math.min(1, t * 1.4);
					ctx.save(); ctx.translate(curX, curY); ctx.rotate(ang);
					ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3;
					ctx.beginPath(); ctx.moveTo(-18, 0); ctx.lineTo(12, 0); ctx.stroke();
					ctx.beginPath(); ctx.moveTo(4, -7); ctx.lineTo(14, -7); ctx.moveTo(4, 7); ctx.lineTo(14, 7); ctx.moveTo(4, -7); ctx.lineTo(4, 7); ctx.stroke();
					ctx.restore();
				} else if (e.fx === 'stray') {
					// Frost crystal 6-point snowflake arrow + ice shatter ring
					const mx = p1.x + (p2.x - p1.x) * Math.min(1, t * 1.35);
					const my = p1.y + (p2.y - p1.y) * Math.min(1, t * 1.35);
					ctx.strokeStyle = '#67e8f9'; ctx.lineWidth = 2.5;
					for (let k = 0; k < 3; k++) {
						const a = (Math.PI / 3) * k + t * 2;
						ctx.beginPath(); ctx.moveTo(mx - Math.cos(a) * 8, my - Math.sin(a) * 8); ctx.lineTo(mx + Math.cos(a) * 8, my + Math.sin(a) * 8); ctx.stroke();
					}
					ctx.beginPath(); ctx.arc(p2.x, p2.y, t * 34, 0, Math.PI * 2); ctx.stroke();
				} else if (e.fx === 'piglin') {
					// Heavy golden-blaze crossbow bolt + stun burst
					const mx = p1.x + (p2.x - p1.x) * Math.min(1, t * 1.5);
					const my = p1.y + (p2.y - p1.y) * Math.min(1, t * 1.5);
					ctx.strokeStyle = '#f97316'; ctx.lineWidth = 4.5;
					ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(mx, my); ctx.stroke();
					ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(mx, my, 5, 0, Math.PI * 2); ctx.fill();
				} else if (e.fx === 'zombified_piglin') {
					// Spinning golden sword thrown to target
					const mx = p1.x + (p2.x - p1.x) * t;
					const my = p1.y + (p2.y - p1.y) * t - Math.sin(t * Math.PI) * 12;
					ctx.save(); ctx.translate(mx, my); ctx.rotate(t * Math.PI * 6);
					ctx.fillStyle = '#fbbf24'; ctx.fillRect(-10, -2.5, 20, 5);
					ctx.fillStyle = '#78350f'; ctx.fillRect(-10, -5, 4, 10);
					ctx.restore();
				} else if (e.fx === 'bat') {
					// Expanding crescent teal echolocation sound arcs toward target
					ctx.strokeStyle = '#2dd4bf'; ctx.lineWidth = 3;
					for (let k = 0; k < 3; k++) {
						const frac = Math.max(0.15, Math.min(1, t * 1.15 - k * 0.16));
						const ax = p1.x + (p2.x - p1.x) * frac, ay = p1.y + (p2.y - p1.y) * frac;
						ctx.beginPath(); ctx.arc(ax, ay, 10 + k * 6, ang - 0.9, ang + 0.9); ctx.stroke();
					}
				} else if (e.fx === 'copper_golem') {
					// Jagged golden-copper lightning bolt + oxidization cyan ring on hit
					drawLightningBolt(p1.x, p1.y, p2.x, p2.y, '#f59e0b');
					ctx.strokeStyle = '#2dd4bf'; ctx.lineWidth = 2;
					ctx.beginPath(); ctx.arc(p2.x, p2.y, 16 * t, 0, Math.PI * 2); ctx.stroke();
				} else if (e.fx === 'creeper_2') {
					// 3 glowing TNT-charge ember orbs orbiting Creeper 2
					for (let k = 0; k < 3; k++) {
						const a = t * 5 + (Math.PI * 2 * k) / 3;
						ctx.fillStyle = k === 0 ? '#ef4444' : '#22c55e';
						ctx.beginPath(); ctx.arc(p1.x + Math.cos(a) * 20, p1.y - 4 + Math.sin(a) * 13, 5, 0, Math.PI * 2); ctx.fill();
					}
				} else if (e.fx === 'wolf' || e.fx === 'wolf_howl') {
					// Twin crimson claw tear marks; Pack Howl adds wide crimson howl ring
					ctx.strokeStyle = '#fb7185'; ctx.lineWidth = 3.5;
					ctx.beginPath(); ctx.moveTo(p2.x - 10, p2.y - 12); ctx.lineTo(p2.x + 8, p2.y + 8); ctx.stroke();
					ctx.beginPath(); ctx.moveTo(p2.x - 2, p2.y - 14); ctx.lineTo(p2.x + 14, p2.y + 4); ctx.stroke();
					if (e.fx === 'wolf_howl') {
						ctx.strokeStyle = '#fda4af'; ctx.lineWidth = 3;
						ctx.beginPath(); ctx.arc(p1.x, p1.y, t * 48, 0, Math.PI * 2); ctx.stroke();
					}
				} else if (e.fx === 'ocelot') {
					// 4 fanning amber-crimson jungle claw slash arcs around Ocelot
					ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 3;
					for (let k = -1; k <= 2; k++) {
						ctx.beginPath(); ctx.arc(p1.x, p1.y - 4, 20 + k * 3, ang - 0.6, ang + 0.6); ctx.stroke();
					}
				} else if (e.fx === 'rabbit') {
					// Spinning bright orange carrot with green leafy top
					const mx = p1.x + (p2.x - p1.x) * t, my = p1.y + (p2.y - p1.y) * t - Math.sin(t * Math.PI) * 10;
					ctx.save(); ctx.translate(mx, my); ctx.rotate(t * Math.PI * 5);
					ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.moveTo(9, 0); ctx.lineTo(-6, -4); ctx.lineTo(-6, 4); ctx.closePath(); ctx.fill();
					ctx.fillStyle = '#4ade80'; ctx.fillRect(-10, -2.5, 5, 5);
					ctx.restore();
				} else if (e.fx === 'armadillo') {
					// Segmented golden-brown curl shell sphere around Armadillo
					ctx.strokeStyle = '#eab308'; ctx.fillStyle = 'rgba(234, 179, 8, 0.25)'; ctx.lineWidth = 3;
					ctx.beginPath(); ctx.arc(p1.x, p1.y - 2, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
					ctx.beginPath(); ctx.arc(p1.x, p1.y - 2, 11, -Math.PI * 0.2, Math.PI * 1.2); ctx.stroke();
				} else if (e.fx === 'tropical_fish') {
					// Rainbow coral bubbles floating to lowest-HP ally
					const cols = ['#f472b6', '#fb923c', '#38bdf8'];
					for (let k = 0; k < 3; k++) {
						const bt = Math.max(0, Math.min(1, t * 1.25 - k * 0.14));
						ctx.fillStyle = cols[k];
						ctx.beginPath(); ctx.arc(p1.x + (p2.x - p1.x) * bt, p1.y + (p2.y - p1.y) * bt - Math.sin(bt * Math.PI) * 12, 4.5, 0, Math.PI * 2); ctx.fill();
					}
				} else if (e.fx === 'squid') {
					// Dark purple/obsidian ink splatter blotches spreading at target
					ctx.fillStyle = 'rgba(88, 28, 135, 0.65)'; ctx.strokeStyle = '#c084fc'; ctx.lineWidth = 2;
					for (let k = 0; k < 5; k++) {
						const a = (Math.PI * 2 * k) / 5;
						ctx.beginPath(); ctx.arc(p2.x + Math.cos(a) * t * 18, p2.y + Math.sin(a) * t * 12, 5.5, 0, Math.PI * 2); ctx.fill();
					}
				} else if (e.fx === 'spider') {
					// 6-spoke radial silver spiderweb snare net at target
					const r = 36 * Math.min(1, t * 1.4);
					ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 1.8;
					for (let k = 0; k < 6; k++) {
						const a = (Math.PI * k) / 3;
						ctx.beginPath(); ctx.moveTo(p2.x, p2.y); ctx.lineTo(p2.x + Math.cos(a) * r, p2.y + Math.sin(a) * r * 0.72); ctx.stroke();
					}
					ctx.beginPath(); ctx.ellipse(p2.x, p2.y, r * 0.6, r * 0.43, 0, 0, Math.PI * 2); ctx.stroke();
					ctx.beginPath(); ctx.ellipse(p2.x, p2.y, r, r * 0.72, 0, 0, Math.PI * 2); ctx.stroke();
				} else if (e.fx === 'cleric') {
					// Golden cathedral light pillar descending onto target
					ctx.fillStyle = 'rgba(254, 240, 138, 0.35)';
					ctx.fillRect(p2.x - 10, p2.y - 68 * (1 - t * 0.3), 20, 68);
					ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 3;
					ctx.beginPath(); ctx.arc(p2.x, p2.y, 18 * t, 0, Math.PI * 2); ctx.stroke();
				} else if (e.fx === 'armorer') {
					// Twin golden forge plates & armor shatter on target
					ctx.fillStyle = '#fbbf24'; ctx.fillRect(p1.x - 16, p1.y - 10, 6, 14); ctx.fillRect(p1.x + 10, p1.y - 10, 6, 14);
					ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 2.8;
					ctx.beginPath(); ctx.arc(p2.x, p2.y, 20 * t, 0, Math.PI * 2); ctx.stroke();
				} else if (e.fx === 'pufferfish') {
					// 8 toxic green spiky needles flaring outward around Pufferfish
					const r = 14 + t * 32;
					ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 3;
					for (let k = 0; k < 8; k++) {
						const a = (Math.PI * k) / 4;
						ctx.beginPath(); ctx.moveTo(p1.x + Math.cos(a) * 10, p1.y + Math.sin(a) * 8); ctx.lineTo(p1.x + Math.cos(a) * r, p1.y + Math.sin(a) * r * 0.78); ctx.stroke();
					}
				} else if (e.fx === 'mooshroom') {
					// Warm red-pink mushroom cap & soup steam ring
					ctx.strokeStyle = '#fb7185'; ctx.lineWidth = 3;
					ctx.beginPath(); ctx.arc(p1.x, p1.y - 2, 16 + t * 22, 0, Math.PI * 2); ctx.stroke();
					ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(p1.x, p1.y - 14 - t * 12, 8, Math.PI, Math.PI * 2); ctx.fill();
					ctx.fillStyle = '#ffffff'; ctx.fillRect(p1.x - 2, p1.y - 14 - t * 12, 4, 6);
				} else if (e.fx === 'tuff_golem') {
					// Chiselled golden stone tray rune ring + link
					ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 4;
					ctx.strokeRect(p2.x - 15, p2.y - 10, 30, 18);
					ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2;
					ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
				} else if (e.fx === 'penguin') {
					// Icy cyan belly-slide dash wake ribbon + frost splash
					ctx.strokeStyle = '#67e8f9'; ctx.lineWidth = 7 * (1 - t);
					ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
					ctx.strokeStyle = '#bae6fd'; ctx.lineWidth = 2.5;
					ctx.beginPath(); ctx.arc(p2.x, p2.y, t * 34, 0, Math.PI * 2); ctx.stroke();
				} else if (e.fx === 'rascal') {
					// Golden treasure pick-flash diagonal sweep
					ctx.strokeStyle = '#f5c451'; ctx.lineWidth = 4;
					ctx.beginPath(); ctx.arc(p2.x, p2.y - 4, 18, ang - 1.1, ang + 1.1); ctx.stroke();
					ctx.fillStyle = '#4ade80'; ctx.beginPath(); ctx.arc(p1.x, p1.y - 14 - t * 14, 4, 0, Math.PI * 2); ctx.fill();
				} else if (e.fx === 'boar') {
					// Twin curved white ivory boar tusks goring upward
					ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 4;
					ctx.beginPath(); ctx.arc(p1.x - 10, p1.y, 18, -Math.PI * 0.7, Math.PI * 0.1); ctx.stroke();
					ctx.beginPath(); ctx.arc(p1.x + 10, p1.y, 18, Math.PI * 0.9, Math.PI * 1.7); ctx.stroke();
					ctx.strokeStyle = '#fb7185'; ctx.lineWidth = 2.5;
					ctx.beginPath(); ctx.arc(p1.x, p1.y, t * 44, 0, Math.PI * 2); ctx.stroke();
				} else if (e.fx === 'crab' || e.fx === 'crab_slam') {
					// Sky-blue/orange crab pincer brace or mega crush
					ctx.strokeStyle = e.fx === 'crab_slam' ? '#f97316' : '#38bdf8';
					ctx.lineWidth = e.fx === 'crab_slam' ? 4.5 : 3;
					const tgt = e.fx === 'crab_slam' ? p2 : p1;
					ctx.beginPath(); ctx.arc(tgt.x, tgt.y - 4, 18, Math.PI * 0.55, Math.PI * 1.25); ctx.stroke();
					ctx.beginPath(); ctx.arc(tgt.x, tgt.y - 4, 18, -Math.PI * 0.25, Math.PI * 0.45); ctx.stroke();
				} else if (e.fx === 'firefly') {
					// Twinkling warm-yellow firefly swarm orbiting Firefly & target
					for (let k = 0; k < 5; k++) {
						const ft = (t + k * 0.2) % 1;
						const fx = p1.x + (p2.x - p1.x) * ft + Math.sin(ft * 12 + k) * 9;
						const fy = p1.y + (p2.y - p1.y) * ft + Math.cos(ft * 10 + k) * 7 - 6;
						ctx.fillStyle = k % 2 === 0 ? '#fef08a' : '#4ade80';
						ctx.beginPath(); ctx.arc(fx, fy, 3.8, 0, Math.PI * 2); ctx.fill();
					}
				} else if (e.fx === 'jellyfish_ad' || e.fx === 'jellyfish_ap') {
					if (e.fx === 'jellyfish_ad') {
						ctx.strokeStyle = '#67e8f9'; ctx.lineWidth = 3.5;
						ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.quadraticCurveTo((p1.x + p2.x) / 2, p1.y - 24, p2.x, p2.y); ctx.stroke();
						ctx.beginPath(); ctx.arc(p2.x, p2.y, t * 32, 0, Math.PI * 2); ctx.stroke();
					} else {
						ctx.fillStyle = 'rgba(56, 189, 248, 0.45)'; ctx.strokeStyle = '#c084fc'; ctx.lineWidth = 2.5;
						ctx.beginPath(); ctx.arc(p2.x, p2.y - 10, 14, Math.PI, Math.PI * 2); ctx.fill(); ctx.stroke();
						for (const tx of [-8, 0, 8]) {
							ctx.beginPath(); ctx.moveTo(p2.x + tx, p2.y - 10); ctx.lineTo(p2.x + tx + Math.sin(t * 10 + tx) * 4, p2.y + 8); ctx.stroke();
						}
					}
				} else if (e.fx === 'longn') {
					// Fast golden-feathered sky arrow streak
					const ax = p1.x + (p2.x - p1.x) * Math.min(1, t * 1.6);
					const ay = p1.y + (p2.y - p1.y) * Math.min(1, t * 1.6);
					ctx.strokeStyle = '#fde047'; ctx.lineWidth = 3;
					ctx.beginPath(); ctx.moveTo(ax - Math.cos(ang) * 18, ay - Math.sin(ang) * 18); ctx.lineTo(ax, ay); ctx.stroke();
					ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(ax, ay, 3, 0, Math.PI * 2); ctx.fill();
				} else if (e.fx === 'evoker') {
					// 5 snapping Evoker iron/gold fang traps jutting up along line
					for (let k = 1; k <= 5; k++) {
						const kt = k / 5;
						const fx = p1.x + (p2.x - p1.x) * kt, fy = p1.y + (p2.y - p1.y) * kt;
						const appear = Math.max(0, Math.min(1, (t * 1.5 - kt * 0.45) * 3));
						if (appear <= 0) continue;
						ctx.fillStyle = '#e2e8f0'; ctx.strokeStyle = '#c084fc'; ctx.lineWidth = 1.5;
						ctx.beginPath(); ctx.moveTo(fx - 5, fy); ctx.lineTo(fx, fy - 18 * appear); ctx.lineTo(fx + 5, fy); ctx.closePath(); ctx.fill(); ctx.stroke();
					}
				} else if (e.fx === 'bogged') {
					// Swamp moss arrow + lingering poison cloud puddle
					const mx = p1.x + (p2.x - p1.x) * Math.min(1, t * 1.5), my = p1.y + (p2.y - p1.y) * Math.min(1, t * 1.5);
					ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 3;
					ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(mx, my); ctx.stroke();
					ctx.fillStyle = 'rgba(74, 222, 128, 0.35)';
					ctx.beginPath(); ctx.arc(p2.x, p2.y, 18 * t, 0, Math.PI * 2); ctx.fill();
				} else if (e.fx === 'parched') {
					// Desert sand arrow + upward sand knockup pillar
					const mx = p1.x + (p2.x - p1.x) * Math.min(1, t * 1.5), my = p1.y + (p2.y - p1.y) * Math.min(1, t * 1.5);
					ctx.strokeStyle = '#eab308'; ctx.lineWidth = 3.5;
					ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(mx, my); ctx.stroke();
					ctx.fillStyle = 'rgba(234, 179, 8, 0.45)';
					ctx.fillRect(p2.x - 10, p2.y - 38 * Math.sin(t * Math.PI), 20, 38 * Math.sin(t * Math.PI));
				} else if (e.fx === 'hoglin') {
					// 3-flare crimson tusk frenzy ring around Hoglin
					ctx.strokeStyle = '#f97316'; ctx.lineWidth = 3;
					for (let k = 0; k < 3; k++) {
						const a = t * 5 + (Math.PI * 2 * k) / 3;
						ctx.beginPath(); ctx.arc(p1.x, p1.y - 2, 18 + k * 4, a, a + 1.2); ctx.stroke();
					}
				} else if (e.fx === 'bee') {
					// Golden honey stinger cone streaks + nectar droplets
					ctx.strokeStyle = '#fde047'; ctx.lineWidth = 3;
					for (let k = -1; k <= 1; k++) {
						const a = ang + k * 0.35;
						ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p1.x + Math.cos(a) * 44 * Math.min(1, t * 1.4), p1.y + Math.sin(a) * 44 * Math.min(1, t * 1.4)); ctx.stroke();
					}
				} else if (e.fx === 'phantom') {
					// Wide indigo phantom wing swoop behind prey
					ctx.strokeStyle = '#818cf8'; ctx.lineWidth = 4;
					ctx.beginPath(); ctx.arc(p2.x - 12, p2.y - 8, 20, -Math.PI * 0.85, Math.PI * 0.15); ctx.stroke();
					ctx.beginPath(); ctx.arc(p2.x + 12, p2.y - 8, 20, Math.PI * 0.85, Math.PI * 1.85); ctx.stroke();
				} else if (e.fx === 'shulker') {
					// Levitating rotating purple shulker square bullet
					const mx = p1.x + (p2.x - p1.x) * t, my = p1.y + (p2.y - p1.y) * t - Math.sin(t * Math.PI) * 18;
					ctx.save(); ctx.translate(mx, my); ctx.rotate(t * Math.PI * 4);
					ctx.fillStyle = '#c084fc'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5;
					ctx.fillRect(-5, -5, 10, 10); ctx.strokeRect(-5, -5, 10, 10);
					ctx.restore();
				} else if (e.fx === 'guardian') {
					// Thick pulsing cyan-amber Guardian prism beam + lock crosshair
					ctx.strokeStyle = t < 0.5 ? '#2dd4bf' : '#f59e0b';
					ctx.lineWidth = 3.5 + Math.sin(t * 18) * 1.5;
					ctx.beginPath(); ctx.moveTo(p1.x, p1.y - 6); ctx.lineTo(p2.x, p2.y - 4); ctx.stroke();
					ctx.strokeRect(p2.x - 10, p2.y - 14, 20, 20);
				} else if (e.fx === 'wither_skeleton' || e.fx === 'wither_skeleton_4') {
					// 3 rotating wither-black/crimson stone blades (4-cost Netherite glows violet!)
					const isFour = e.fx === 'wither_skeleton_4';
					for (let k = 0; k < (isFour ? 4 : 3); k++) {
						const a = t * 5 + (Math.PI * 2 * k) / (isFour ? 4 : 3);
						const sx = p1.x + Math.cos(a) * 23, sy = p1.y - 4 + Math.sin(a) * 15;
						ctx.save(); ctx.translate(sx, sy); ctx.rotate(a + Math.PI / 2);
						ctx.fillStyle = isFour ? '#312e81' : '#1e293b'; ctx.strokeStyle = isFour ? '#c084fc' : '#fb7185'; ctx.lineWidth = isFour ? 2.4 : 1.8;
						ctx.fillRect(-10, -3, 20, 6); ctx.strokeRect(-10, -3, 20, 6);
						ctx.restore();
					}
					if (isFour) {
						ctx.strokeStyle = '#a855f7'; ctx.lineWidth = 2.5;
						ctx.beginPath(); ctx.arc(p2.x, p2.y, t * 42, 0, Math.PI * 2); ctx.stroke();
					}
				} else if (e.fx === 'happy_ghast') {
					// Gentle sky-teal harmonic dome wave
					ctx.strokeStyle = '#2dd4bf'; ctx.fillStyle = 'rgba(45, 212, 191, 0.18)'; ctx.lineWidth = 3;
					ctx.beginPath(); ctx.arc(p2.x, p2.y, 12 + t * 44, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
				} else if (e.fx === 'strider') {
					// Molten lava boiling bubble pool under targets
					ctx.fillStyle = 'rgba(249, 115, 22, 0.35)'; ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2.5;
					ctx.beginPath(); ctx.ellipse(p2.x, p2.y, 38 * t, 26 * t, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
				} else if (e.fx === 'creeper_3') {
					// Red-white TNT block charges orbiting Creeper 3
					for (let k = 0; k < 4; k++) {
						const a = t * 4 + (Math.PI * k) / 2;
						ctx.fillStyle = '#ef4444'; ctx.fillRect(p1.x + Math.cos(a) * 20 - 4, p1.y - 4 + Math.sin(a) * 14 - 4, 8, 8);
						ctx.fillStyle = '#ffffff'; ctx.fillRect(p1.x + Math.cos(a) * 20 - 4, p1.y - 4 + Math.sin(a) * 14 - 1, 8, 2);
					}
				} else if (e.fx === 'turtle') {
					// Emerald armored turtle dome over Turtle
					ctx.fillStyle = 'rgba(52, 211, 153, 0.30)'; ctx.strokeStyle = '#34d399'; ctx.lineWidth = 3;
					ctx.beginPath(); ctx.arc(p1.x, p1.y + 4, 22, Math.PI, Math.PI * 2); ctx.closePath(); ctx.fill(); ctx.stroke();
				} else if (e.fx === 'camel' || e.fx === 'camel_stomp') {
					if (e.fx === 'camel') {
						ctx.fillStyle = 'rgba(234, 179, 8, 0.45)';
						ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.arc(p1.x, p1.y, Math.hypot(p2.x - p1.x, p2.y - p1.y) * Math.min(1, t * 1.4), ang - 0.32, ang + 0.32); ctx.closePath(); ctx.fill();
					} else {
						ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 4;
						ctx.beginPath(); ctx.arc(p1.x, p1.y, t * 52, 0, Math.PI * 2); ctx.stroke();
					}
				} else if (e.fx === 'panda') {
					// Black-white bamboo shield ring + emerald impact slam
					ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 3.5;
					ctx.beginPath(); ctx.arc(p1.x, p1.y - 2, 18, 0, Math.PI); ctx.stroke();
					ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 3;
					ctx.beginPath(); ctx.arc(p2.x, p2.y, t * 40, 0, Math.PI * 2); ctx.stroke();
				} else if (e.fx === 'glow_squid') {
					// Neon bioluminescent cyan-glow ink ray illuminating prey
					ctx.strokeStyle = '#2dd4bf'; ctx.lineWidth = 4 * (1 - t * 0.4);
					ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
					ctx.fillStyle = 'rgba(103, 232, 249, 0.45)';
					ctx.beginPath(); ctx.arc(p2.x, p2.y - 4, 14, 0, Math.PI * 2); ctx.fill();
				} else if (e.fx === 'dolphin') {
					// Leaping aqua dolphin arc & fountain rings
					ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3;
					ctx.beginPath(); ctx.arc(p1.x, p1.y, 12 + t * 38, 0, Math.PI * 2); ctx.stroke();
					ctx.beginPath(); ctx.arc(p1.x, p1.y - 6, 16, Math.PI, Math.PI * 2); ctx.stroke();
				} else if (e.fx === 'cave_spider') {
					// Venom-green zig-zag silk chain glob between targets
					ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 2.8;
					ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
					ctx.fillStyle = '#bef264'; ctx.beginPath(); ctx.arc(p2.x, p2.y, 5, 0, Math.PI * 2); ctx.fill();
				} else if (e.fx === 'librarian') {
					// Enchanting Table arcane purple square runes rising over targets
					ctx.strokeStyle = '#c084fc'; ctx.lineWidth = 2.5;
					ctx.beginPath(); ctx.arc(p2.x, p2.y, t * 38, 0, Math.PI * 2); ctx.stroke();
					ctx.font = '700 13px "Be Vietnam Pro", sans-serif'; ctx.textAlign = 'center';
					ctx.fillStyle = '#e879f9'; ctx.fillText('✦ ❖ ✦', p2.x, p2.y - 10 - t * 18);
				} else if (e.fx === 'iceologer') {
					// Floating dark-ice chunk & blizzard swirling over targets
					const cy = p2.y - 28 + Math.sin(t * Math.PI) * 14;
					ctx.fillStyle = '#38bdf8'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
					ctx.fillRect(p2.x - 12, cy - 10, 24, 16); ctx.strokeRect(p2.x - 12, cy - 10, 24, 16);
					ctx.strokeStyle = '#bae6fd'; ctx.beginPath(); ctx.ellipse(p2.x, p2.y, 38 * t, 26 * t, 0, 0, Math.PI * 2); ctx.stroke();
				} else if (e.fx === 'mauler') {
					// Heavy stone-gold jaws around Mauler
					ctx.strokeStyle = '#eab308'; ctx.fillStyle = 'rgba(234, 179, 8, 0.25)'; ctx.lineWidth = 3;
					ctx.beginPath(); ctx.arc(p1.x, p1.y - 4, 20, Math.PI * 0.7, Math.PI * 1.3); ctx.stroke();
					ctx.beginPath(); ctx.arc(p1.x, p1.y - 4, 20, -Math.PI * 0.3, Math.PI * 0.3); ctx.stroke();
				} else if (e.fx === 'desert_scorpion') {
					// Curved scorpion tail strike overhead + wide amber venom puddle
					ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 3.5;
					ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.quadraticCurveTo((p1.x + p2.x) / 2, Math.min(p1.y, p2.y) - 42, p2.x, p2.y); ctx.stroke();
					ctx.fillStyle = 'rgba(234, 179, 8, 0.28)'; ctx.strokeStyle = '#eab308'; ctx.lineWidth = 2;
					ctx.beginPath(); ctx.ellipse(p2.x, p2.y, 48 * t, 32 * t, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
				} else if (e.fx === 'dragonfly') {
					// 4 shimmering cyan-emerald dragonfly wings fluttering after dash
					ctx.strokeStyle = '#38bdf8'; ctx.fillStyle = 'rgba(56, 189, 248, 0.30)'; ctx.lineWidth = 2;
					ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
					for (const wx of [-1, 1]) {
						for (const wy of [-8, 2]) {
							ctx.beginPath(); ctx.ellipse(p2.x + wx * 12, p2.y + wy, 10, 3.5, wx * wy * 0.04, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
						}
					}
				} else if (e.fx === 'capybara') {
					// Wooden Onsen hot-spring mist + floating orange yuzu circle
					ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3;
					ctx.beginPath(); ctx.ellipse(p1.x, p1.y + 4, 28, 18, 0, 0, Math.PI * 2); ctx.stroke();
					ctx.fillStyle = '#fb923c'; ctx.beginPath(); ctx.arc(p1.x + Math.cos(t * 5) * 14, p1.y - 12 - t * 10, 4.5, 0, Math.PI * 2); ctx.fill();
				} else if (e.fx === 'tiger') {
					// Amber-crimson tiger claw blitz dash across target
					ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 3.5;
					ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
					ctx.strokeStyle = '#fb7185'; ctx.lineWidth = 3;
					ctx.beginPath(); ctx.moveTo(p2.x - 12, p2.y - 12); ctx.lineTo(p2.x + 12, p2.y + 10); ctx.stroke();
					ctx.beginPath(); ctx.moveTo(p2.x - 4, p2.y - 14); ctx.lineTo(p2.x + 16, p2.y + 4); ctx.stroke();
				} else if (e.fx === 'entity303') {
					// Crimson-black glitch fire pillar erupting upward + 303 crimson cross & glitch eyes
					const ph = 64 * (1 - t * 0.35);
					ctx.fillStyle = 'rgba(239, 68, 68, 0.38)'; ctx.strokeStyle = '#f97316'; ctx.lineWidth = 2.8;
					ctx.fillRect(p2.x - 16, p2.y - ph, 32, ph);
					ctx.strokeRect(p2.x - 16, p2.y - ph, 32, ph);
					ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 3;
					ctx.beginPath(); ctx.arc(p2.x, p2.y, t * 48, 0, Math.PI * 2); ctx.stroke();
					ctx.fillStyle = '#fecaca';
					ctx.fillRect(p2.x - 10, p2.y - ph + 10, 6, 4); ctx.fillRect(p2.x + 4, p2.y - ph + 10, 6, 4);
					ctx.fillStyle = '#ffffff';
					ctx.fillRect(p2.x - 3, p2.y - ph - 10, 6, 18); ctx.fillRect(p2.x - 9, p2.y - ph - 4, 18, 5);
				} else if (e.fx === 'golden_eden') {
					// Giant radiant golden starburst & Friendship Bomb shockwave
					const rad = 16 + t * 52;
					ctx.fillStyle = 'rgba(253, 224, 71, 0.28)'; ctx.strokeStyle = '#fde047'; ctx.lineWidth = 3.5;
					ctx.beginPath(); ctx.arc(p2.x, p2.y, rad, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
					for (let k = 0; k < 8; k++) {
						const a = (Math.PI * k) / 4 + t;
						ctx.beginPath(); ctx.moveTo(p2.x, p2.y); ctx.lineTo(p2.x + Math.cos(a) * rad, p2.y + Math.sin(a) * rad); ctx.stroke();
					}
				} else if (e.fx === 'ravager' || e.fx === 'ravager_blast') {
					if (e.fx === 'ravager') {
						ctx.fillStyle = 'rgba(148, 163, 184, 0.35)'; ctx.strokeStyle = '#eab308'; ctx.lineWidth = 3.5;
						ctx.beginPath(); ctx.arc(p1.x, p1.y, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
					} else {
						ctx.strokeStyle = '#a855f7'; ctx.fillStyle = 'rgba(168, 85, 247, 0.24)'; ctx.lineWidth = 4;
						ctx.beginPath(); ctx.arc(p1.x, p1.y, 18 + t * 56, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
					}
				} else if (e.fx === 'piglin_brute') {
					// Golden fire berserk battle-axe halo around Piglin Brute
					ctx.strokeStyle = '#f5c451'; ctx.lineWidth = 3.5;
					ctx.beginPath(); ctx.arc(p1.x, p1.y, 24, t * 4, t * 4 + Math.PI * 1.4); ctx.stroke();
					ctx.fillStyle = '#fb923c'; ctx.beginPath(); ctx.arc(p1.x + Math.cos(t * 6) * 24, p1.y + Math.sin(t * 6) * 16, 6, 0, Math.PI * 2); ctx.fill();
				} else if (e.fx === 'zoglin') {
					// Fiery orange-obsidian taunt spikes flaring outward
					ctx.strokeStyle = '#f97316'; ctx.lineWidth = 3.5;
					for (let k = 0; k < 6; k++) {
						const a = (Math.PI * k) / 3 + t;
						ctx.beginPath(); ctx.moveTo(p1.x + Math.cos(a) * 10, p1.y + Math.sin(a) * 8); ctx.lineTo(p1.x + Math.cos(a) * 32, p1.y + Math.sin(a) * 24); ctx.stroke();
					}
				} else if (e.fx === 'slime') {
					// Bouncing lime slime block slamming onto cluster
					const sy = p2.y - Math.sin(t * Math.PI) * 32;
					const sz = 16 + Math.sin(t * Math.PI) * 6;
					ctx.fillStyle = 'rgba(74, 222, 128, 0.45)'; ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 2.5;
					ctx.fillRect(p2.x - sz, sy - sz * 0.8, sz * 2, sz * 1.6); ctx.strokeRect(p2.x - sz, sy - sz * 0.8, sz * 2, sz * 1.6);
				} else if (e.fx === 'snow_golem') {
					// Rapid snowball hail barrage streaking across target
					for (let k = 0; k < 5; k++) {
						const bt = Math.max(0, Math.min(1, t * 1.4 - k * 0.1));
						const sx = p1.x + (p2.x - p1.x) * bt + (k - 2) * 5 * (1 - bt);
						const sy = p1.y + (p2.y - p1.y) * bt - Math.sin(bt * Math.PI) * 14;
						ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(sx, sy, 4.5, 0, Math.PI * 2); ctx.fill();
					}
				} else if (e.fx === 'weaponsmith') {
					// Glowing molten anvil forge ring + sparks cleansing CC
					ctx.strokeStyle = '#fbbf24'; ctx.fillStyle = 'rgba(251, 191, 36, 0.25)'; ctx.lineWidth = 3.5;
					ctx.fillRect(p1.x - 14, p1.y - 6, 28, 12); ctx.strokeRect(p1.x - 14, p1.y - 6, 28, 12);
					ctx.beginPath(); ctx.arc(p1.x, p1.y, 18 + t * 22, 0, Math.PI * 2); ctx.stroke();
				} else if (e.fx === 'vex') {
					// Twin ghostly cyan/violet spectral sword lunge
					ctx.strokeStyle = '#c084fc'; ctx.lineWidth = 5 * (1 - t * 0.5);
					ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
					ctx.strokeStyle = '#67e8f9'; ctx.lineWidth = 2.5;
					ctx.beginPath(); ctx.moveTo(p1.x, p1.y - 8); ctx.lineTo(p2.x, p2.y - 8); ctx.stroke();
				} else if (e.fx === 'allay') {
					// Shower of musical gems falling over targets
					const cols = ['#38bdf8', '#4ade80', '#f472b6', '#fde047'];
					ctx.font = '700 14px "Be Vietnam Pro", sans-serif'; ctx.textAlign = 'center';
					for (let k = 0; k < 6; k++) {
						ctx.fillStyle = cols[k % cols.length];
						const rx = p2.x + Math.cos(k * 1.1) * 26, ry = p2.y - 44 * (1 - t) + Math.sin(k * 1.4) * 14;
						ctx.fillText(k % 2 === 0 ? '♦' : '♪', rx, ry);
					}
				} else if (e.fx === 'enderman_rage' || e.fx === 'enderman') {
					if (e.fx === 'enderman_rage') {
						ctx.strokeStyle = '#a855f7'; ctx.lineWidth = 4;
						ctx.beginPath(); ctx.arc(p1.x, p1.y, t * 44, 0, Math.PI * 2); ctx.stroke();
						ctx.fillStyle = '#e879f9'; ctx.beginPath(); ctx.ellipse(p1.x, p1.y - 12, 12, 5, 0, 0, Math.PI * 2); ctx.fill();
					} else {
						ctx.strokeStyle = '#a855f7'; ctx.lineWidth = 7 * (1 - t * 0.4);
						ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
						ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 2;
						ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
					}
				} else if (e.fx === 'creeper_4') {
					// High-arcing lit TNT mortar shell exploding on backline
					const mx = p1.x + (p2.x - p1.x) * t;
					const my = p1.y + (p2.y - p1.y) * t - Math.sin(t * Math.PI) * 44;
					ctx.fillStyle = '#ef4444'; ctx.fillRect(mx - 5, my - 5, 10, 10);
					if (t > 0.72) {
						ctx.strokeStyle = '#22c55e'; ctx.fillStyle = 'rgba(249, 115, 22, 0.35)'; ctx.lineWidth = 3;
						ctx.beginPath(); ctx.arc(p2.x, p2.y, (t - 0.72) * 120, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
					}
				} else if (e.fx === 'axolotl') {
					// Pink-aqua water blade dash chain
					ctx.strokeStyle = '#f472b6'; ctx.lineWidth = 3.5;
					ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
					ctx.strokeStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(p2.x, p2.y, t * 40, 0, Math.PI * 2); ctx.stroke();
				} else if (e.fx === 'nautilus' || e.fx === 'zombie_nautilus') {
					// Spiral seashell tidal barrier (or toxic moss Zombie anchor aura)
					const isZom = e.fx === 'zombie_nautilus';
					ctx.strokeStyle = isZom ? '#4ade80' : '#38bdf8'; ctx.lineWidth = 3.2;
					for (let k = 0; k < 3; k++) {
						ctx.beginPath(); ctx.arc(p1.x, p1.y, 12 + k * 7, t * 3 + k, t * 3 + k + Math.PI * 1.3); ctx.stroke();
					}
					if (isZom) {
						ctx.fillStyle = 'rgba(74, 222, 128, 0.25)';
						ctx.beginPath(); ctx.arc(p1.x, p1.y, 26, 0, Math.PI * 2); ctx.fill();
					}
				} else if (e.fx === 'barnacle') {
					// 4 whipping deep-sea kraken tentacles from whirlpool
					ctx.strokeStyle = '#0ea5e9'; ctx.lineWidth = 4;
					for (let k = 0; k < 4; k++) {
						const a = (Math.PI * k) / 2 + t * 2;
						ctx.beginPath(); ctx.moveTo(p2.x, p2.y);
						ctx.quadraticCurveTo(p2.x + Math.cos(a) * 18, p2.y - 24, p2.x + Math.cos(a) * 34, p2.y + Math.sin(a) * 18); ctx.stroke();
					}
				} else if (e.fx === 'great_white_shark') {
					// Giant jagged shark jaws clamping prey + crimson slash fin
					const snap = Math.sin(Math.min(1, t * 1.4) * Math.PI);
					const gap = 20 * (1 - snap * 0.85);
					ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2;
					for (const tx of [-12, -4, 4, 12]) {
						ctx.beginPath(); ctx.moveTo(p2.x + tx - 4, p2.y - gap); ctx.lineTo(p2.x + tx + 4, p2.y - gap); ctx.lineTo(p2.x + tx, p2.y - gap + 10); ctx.closePath(); ctx.fill();
						ctx.beginPath(); ctx.moveTo(p2.x + tx - 4, p2.y + gap); ctx.lineTo(p2.x + tx + 4, p2.y + gap); ctx.lineTo(p2.x + tx, p2.y + gap - 10); ctx.closePath(); ctx.fill();
					}
					ctx.strokeStyle = '#fb7185'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
				} else if (e.fx === 'lion') {
					// Radiant lion mane crown on Lion + wide golden roar shockwave beam
					ctx.strokeStyle = '#f5c451'; ctx.lineWidth = 3.5;
					ctx.beginPath(); ctx.arc(p1.x, p1.y, 22, 0, Math.PI * 2); ctx.stroke();
					ctx.fillStyle = 'rgba(245, 196, 81, 0.32)';
					ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.arc(p1.x, p1.y, 120 * Math.min(1, t * 1.3), ang - 0.28, ang + 0.28); ctx.closePath(); ctx.fill();
				} else if (e.fx === 'komodo_dragon') {
					// Falling sandstone & emerald boulders crashing into target cluster
					for (let k = 0; k < 5; k++) {
						const ox = Math.cos(k * 1.3) * 26, oy = Math.sin(k * 1.7) * 16;
						const drop = (1 - Math.min(1, t * 1.4)) * 38;
						ctx.fillStyle = k % 2 === 0 ? '#eab308' : '#4ade80';
						ctx.fillRect(p2.x + ox - 5, p2.y + oy - drop - 5, 10, 10);
					}
				} else if (e.fx === 'vulture') {
					// Wide crimson-obsidian vulture dive wings
					ctx.strokeStyle = '#fb7185'; ctx.lineWidth = 4;
					ctx.beginPath(); ctx.arc(p1.x - 14, p1.y - 6, 20, Math.PI * 0.9, Math.PI * 1.8); ctx.stroke();
					ctx.beginPath(); ctx.arc(p1.x + 14, p1.y - 6, 20, Math.PI * 1.2, Math.PI * 2.1); ctx.stroke();
				} else if (e.fx === 'iron_golem') {
					// Heavy twin iron fist slam + golden earth fissure shockwave rings
					const drop = (1 - Math.min(1, t * 1.6)) * 26;
					ctx.fillStyle = '#cbd5e1'; ctx.strokeStyle = '#475569'; ctx.lineWidth = 2.5;
					ctx.fillRect(p2.x - 20, p2.y - 12 - drop, 12, 14); ctx.strokeRect(p2.x - 20, p2.y - 12 - drop, 12, 14);
					ctx.fillRect(p2.x + 8, p2.y - 12 - drop, 12, 14); ctx.strokeRect(p2.x + 8, p2.y - 12 - drop, 12, 14);
					ctx.strokeStyle = '#f5c451'; ctx.lineWidth = 4.5;
					ctx.beginPath(); ctx.arc(p1.x, p1.y, 14 + t * 56, 0, Math.PI * 2); ctx.stroke();
					ctx.strokeStyle = '#fb7185'; ctx.lineWidth = 2.5;
					ctx.beginPath(); ctx.arc(p1.x, p1.y, 8 + t * 36, 0, Math.PI * 2); ctx.stroke();
				} else if (e.fx === 'meow') {
					// Dual-zone cyan/pale-frost blizzard rings around MeoW
					ctx.strokeStyle = '#67e8f9'; ctx.fillStyle = 'rgba(103, 232, 249, 0.20)'; ctx.lineWidth = 3.5;
					ctx.beginPath(); ctx.arc(p2.x, p2.y, 30 * t + 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
					ctx.strokeStyle = '#bae6fd'; ctx.lineWidth = 2.5;
					ctx.beginPath(); ctx.arc(p2.x, p2.y, 58 * t + 10, 0, Math.PI * 2); ctx.stroke();
				} else if (e.fx === 'illusioner') {
					// Mirror violet prism aura linking Illusioner
					ctx.strokeStyle = '#c084fc'; ctx.lineWidth = 3;
					ctx.beginPath(); ctx.arc(p1.x, p1.y, 20 + t * 38, 0, Math.PI * 2); ctx.stroke();
				} else if (e.fx === 'magma_cube') {
					// Giant orange molten magma cube slamming onto crater
					const my = p2.y - Math.sin(t * Math.PI) * 36;
					const sz = 18 + Math.sin(t * Math.PI) * 5;
					ctx.fillStyle = 'rgba(249, 115, 22, 0.50)'; ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2.8;
					ctx.fillRect(p2.x - sz, my - sz * 0.85, sz * 2, sz * 1.7); ctx.strokeRect(p2.x - sz, my - sz * 0.85, sz * 2, sz * 1.7);
				} else if (e.fx === 'ghast') {
					// Colossal fiery Ghast fireball hurting into molten inferno
					const mx = p1.x + (p2.x - p1.x) * Math.min(1, t * 1.3), my = p1.y + (p2.y - p1.y) * Math.min(1, t * 1.3);
					ctx.fillStyle = '#f97316'; ctx.strokeStyle = '#fde047'; ctx.lineWidth = 3;
					ctx.beginPath(); ctx.arc(mx, my, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
					if (t > 0.65) {
						ctx.fillStyle = 'rgba(239, 68, 68, 0.32)';
						ctx.beginPath(); ctx.arc(p2.x, p2.y, (t - 0.65) * 165, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
					}
				} else if (e.fx === 'elder_guardian') {
					// Thick prism-cyan Elder Guardian death laser + eye reticle
					ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 6 * (1 - t * 0.3);
					ctx.beginPath(); ctx.moveTo(p1.x, p1.y - 6); ctx.lineTo(p2.x, p2.y - 4); ctx.stroke();
					ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
					ctx.beginPath(); ctx.moveTo(p1.x, p1.y - 6); ctx.lineTo(p2.x, p2.y - 4); ctx.stroke();
					ctx.strokeStyle = '#f472b6'; ctx.beginPath(); ctx.ellipse(p2.x, p2.y - 4, 16, 9, 0, 0, Math.PI * 2); ctx.stroke();
				} else if (e.fx === 'creaking') {
					// Ancient golden bark treant cage & glowing amber eyes
					ctx.strokeStyle = '#eab308'; ctx.lineWidth = 3.5;
					ctx.beginPath(); ctx.arc(p2.x, p2.y, 16 + t * 50, 0, Math.PI * 2); ctx.stroke();
					ctx.fillStyle = '#fde047';
					ctx.fillRect(p2.x - 8, p2.y - 16, 5, 5); ctx.fillRect(p2.x + 3, p2.y - 16, 5, 5);
				} else if (e.fx === 'sniffer') {
					// Whole-board seismic fissure + 8 crashing sandstone meteors
					ctx.strokeStyle = '#eab308'; ctx.lineWidth = 4;
					ctx.beginPath(); ctx.arc(p1.x, p1.y, t * 88, 0, Math.PI * 2); ctx.stroke();
					for (let k = 0; k < 8; k++) {
						const a = (Math.PI * k) / 4;
						const rx = p1.x + Math.cos(a) * 44, ry = p1.y + Math.sin(a) * 28 - (1 - Math.min(1, t * 1.4)) * 42;
						ctx.fillStyle = '#d97706'; ctx.fillRect(rx - 5, ry - 5, 10, 10);
					}
				} else if (e.fx === 'warden') {
					// Deep sculk triple-ring sonic boom + soul drain skulls
					for (let k = 0; k < 3; k++) {
						const rt = Math.max(0, t - k * 0.14);
						if (rt <= 0) continue;
						ctx.strokeStyle = k % 2 === 0 ? '#2dd4bf' : '#0f766e'; ctx.lineWidth = 4;
						ctx.beginPath(); ctx.arc(p2.x, p2.y, rt * 65, 0, Math.PI * 2); ctx.stroke();
					}
				} else if (e.fx === 'creeper_5') {
					// Glowing emerald/gold TNT missile & detonation ring
					const mx = p1.x + (p2.x - p1.x) * Math.min(1, t * 1.5), my = p1.y + (p2.y - p1.y) * Math.min(1, t * 1.5) - Math.sin(Math.min(1, t * 1.5) * Math.PI) * 28;
					ctx.fillStyle = '#fde047'; ctx.fillRect(mx - 5, my - 5, 10, 10);
					if (t > 0.55) {
						ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 3.5;
						ctx.beginPath(); ctx.arc(p2.x, p2.y, (t - 0.55) * 95, 0, Math.PI * 2); ctx.stroke();
					}
				} else if (e.fx === 'breeze' || e.fx === 'blaze') {
					if (e.fx === 'breeze') {
						// Whirling emerald-cyan wind cyclone gale blade
						ctx.strokeStyle = '#2dd4bf'; ctx.lineWidth = 7 * (1 - t * 0.4);
						ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
						for (let k = 0; k < 3; k++) {
							ctx.beginPath(); ctx.ellipse(p1.x, p1.y - k * 8, 16 + k * 5, 6, t * 5, 0, Math.PI * 2); ctx.stroke();
						}
					} else {
						// Spinning golden Blaze rods & hellfire orbs
						for (let k = 0; k < 4; k++) {
							const a = t * 6 + (Math.PI * k) / 2;
							ctx.fillStyle = '#fde047'; ctx.fillRect(p1.x + Math.cos(a) * 22 - 2, p1.y + Math.sin(a) * 14 - 8, 4, 16);
						}
					}
				} else if (e.fx === 'wandering_trader') {
					// Shower of bright glowing emerald gems over enemies
					for (let k = 0; k < 6; k++) {
						const bt = Math.max(0, Math.min(1, t * 1.3 - k * 0.08));
						const ex = p1.x + (p2.x - p1.x) * bt + Math.sin(k * 2) * 18 * bt;
						const ey = p1.y + (p2.y - p1.y) * bt - Math.sin(bt * Math.PI) * 32;
						ctx.fillStyle = '#4ade80'; ctx.save(); ctx.translate(ex, ey); ctx.rotate(Math.PI / 4);
						ctx.fillRect(-4, -4, 8, 8); ctx.restore();
					}
				} else if (e.fx === 'frog_green' || e.fx === 'frog_warm' || e.fx === 'frog_cold') {
					if (e.fx === 'frog_green') {
						ctx.strokeStyle = '#4ade80'; ctx.fillStyle = 'rgba(74, 222, 128, 0.22)'; ctx.lineWidth = 3.5;
						ctx.beginPath(); ctx.arc(p1.x, p1.y, 18 + t * 50, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
					} else if (e.fx === 'frog_warm') {
						ctx.strokeStyle = '#f97316'; ctx.lineWidth = 4;
						ctx.beginPath(); ctx.arc(p1.x, p1.y, 18 + t * 50, 0, Math.PI * 2); ctx.stroke();
						ctx.font = '700 15px "Be Vietnam Pro", sans-serif'; ctx.fillStyle = '#fde047';
						ctx.fillText('♫ ♪', p1.x, p1.y - 18 - t * 16);
					} else {
						ctx.strokeStyle = '#67e8f9'; ctx.lineWidth = 4;
						ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
					}
				} else if (e.fx === 'wildfire_erupt' || e.fx === 'wildfire') {
					if (e.fx === 'wildfire_erupt') {
						ctx.strokeStyle = '#f97316'; ctx.lineWidth = 4;
						ctx.beginPath(); ctx.arc(p1.x, p1.y, 18 + t * 80, 0, Math.PI * 2); ctx.stroke();
						for (let k = 0; k < 4; k++) {
							const a = t * 4 + (Math.PI * k) / 2;
							ctx.fillStyle = '#78350f'; ctx.strokeStyle = '#fde047';
							ctx.fillRect(p1.x + Math.cos(a) * 26 - 6, p1.y + Math.sin(a) * 16 - 9, 12, 18);
							ctx.strokeRect(p1.x + Math.cos(a) * 26 - 6, p1.y + Math.sin(a) * 16 - 9, 12, 18);
						}
					} else {
						const mx = p1.x + (p2.x - p1.x) * Math.min(1, t * 1.4), my = p1.y + (p2.y - p1.y) * Math.min(1, t * 1.4);
						ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.arc(mx, my, 9, 0, Math.PI * 2); ctx.fill();
					}
				} else if (e.fx === 'mammoth' || e.fx === 'mammoth_p2') {
					if (e.fx === 'mammoth') {
						ctx.strokeStyle = '#67e8f9'; ctx.lineWidth = 3.5;
						ctx.beginPath(); ctx.arc(p2.x, p2.y, t * 38, 0, Math.PI * 2); ctx.stroke();
					} else {
						// Giant twin curved white ivory tusks + deep frost shockwave
						ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 5;
						ctx.beginPath(); ctx.arc(p1.x - 16, p1.y, 24, -Math.PI * 0.7, Math.PI * 0.1); ctx.stroke();
						ctx.beginPath(); ctx.arc(p1.x + 16, p1.y, 24, Math.PI * 0.9, Math.PI * 1.7); ctx.stroke();
						ctx.strokeStyle = '#67e8f9'; ctx.lineWidth = 4;
						ctx.beginPath(); ctx.arc(p1.x, p1.y, 16 + t * 65, 0, Math.PI * 2); ctx.stroke();
					}
				} else if (e.fx === 'whale' || e.fx === 'whale_chomp') {
					// Abyssal ocean whirlpool vortex + giant blue whale maw
					ctx.strokeStyle = '#0ea5e9'; ctx.lineWidth = 4;
					for (let k = 0; k < 3; k++) {
						ctx.beginPath(); ctx.arc(p2.x, p2.y, 14 + k * 12, t * 5 + k, t * 5 + k + Math.PI * 1.3); ctx.stroke();
					}
					ctx.fillStyle = 'rgba(14, 165, 233, 0.35)';
					ctx.beginPath(); ctx.arc(p2.x, p2.y, 28 * (1 - t * 0.3), 0, Math.PI * 2); ctx.fill();
				} else if (e.fx === 'qmynh') {
					// Orbital Super Bomb reticle dropping into golden-crimson supernova!
					const rad = 20 + t * 92;
					ctx.fillStyle = 'rgba(245, 196, 81, 0.25)'; ctx.strokeStyle = '#fde047'; ctx.lineWidth = 4.5;
					ctx.beginPath(); ctx.arc(p2.x, p2.y, rad, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
					ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2.5;
					ctx.beginPath(); ctx.arc(p2.x, p2.y, rad * 0.55, 0, Math.PI * 2); ctx.stroke();
				} else if (e.fx === 'wither_boss') {
					// Triple Obsidian-violet Wither Skull volley + necrotic skull glare
					for (let k = -1; k <= 1; k++) {
						const prog = Math.min(1, t * 1.35);
						const mx = p1.x + (p2.x - p1.x) * prog + k * 14 * (1 - prog * 0.4);
						const my = p1.y + (p2.y - p1.y) * prog - Math.abs(k) * 8;
						ctx.fillStyle = '#0f172a'; ctx.strokeStyle = '#a855f7'; ctx.lineWidth = 2.5;
						ctx.fillRect(mx - 6, my - 6, 12, 12); ctx.strokeRect(mx - 6, my - 6, 12, 12);
						ctx.fillStyle = '#fb7185'; ctx.fillRect(mx - 3, my - 2, 2, 2); ctx.fillRect(mx + 1, my - 2, 2, 2);
					}
					if (t > 0.65) {
						ctx.strokeStyle = '#a855f7'; ctx.lineWidth = 3;
						ctx.beginPath(); ctx.arc(p2.x, p2.y, (t - 0.65) * 110, 0, Math.PI * 2); ctx.stroke();
					}
				} else if (e.fx === 'ender_dragon') {
					// Corrosive magenta-purple Ender Dragon Breath swirling dome
					ctx.fillStyle = 'rgba(192, 132, 252, 0.28)'; ctx.strokeStyle = '#e879f9'; ctx.lineWidth = 4;
					ctx.beginPath(); ctx.arc(p2.x, p2.y, 16 + t * 62, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
					for (let k = 0; k < 5; k++) {
						const a = t * 5 + (Math.PI * 2 * k) / 5;
						ctx.fillStyle = '#c084fc'; ctx.beginPath(); ctx.arc(p2.x + Math.cos(a) * 32, p2.y + Math.sin(a) * 20, 5, 0, Math.PI * 2); ctx.fill();
					}
				} else if (e.fx === 'null_entity') {
					// Corrupted glitch magenta-black cross + torn static scanlines
					ctx.fillStyle = 'rgba(232, 121, 249, 0.40)';
					ctx.fillRect(p2.x - 20, p2.y - 5, 40, 10);
					ctx.fillRect(p2.x - 5, p2.y - 24, 10, 40);
					ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 3;
					ctx.strokeRect(p2.x - 20, p2.y - 5, 40, 10);
					for (let k = 0; k < 4; k++) {
						const gx = p2.x + Math.sin(t * 25 + k * 2) * 18;
						const gy = p2.y - 18 + k * 10;
						ctx.fillStyle = k % 2 === 0 ? '#020617' : '#e879f9';
						ctx.fillRect(gx - 12, gy, 24, 3);
					}
				} else if (e.fx === 'herobrine') {
					// Twin glowing white Herobrine Eyes + orbital golden lightning pillar + jagged sky bolt
					ctx.fillStyle = 'rgba(253, 224, 71, 0.28)'; ctx.strokeStyle = '#fde047'; ctx.lineWidth = 4;
					ctx.beginPath(); ctx.arc(p2.x, p2.y, 18 + t * 72, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
					ctx.fillRect(p2.x - 14, p2.y - 88 * (1 - t * 0.2), 28, 88);
					drawLightningBolt(p2.x - 8, p2.y - 96, p2.x, p2.y, '#ffffff');
					ctx.fillStyle = '#ffffff';
					ctx.fillRect(p2.x - 10, p2.y - 24, 7, 4); ctx.fillRect(p2.x + 3, p2.y - 24, 7, 4);
				} else if (e.fx === 'ocean_coral') {
					// Vast Ocean Coral Reef 3x3 aqua-coral aura + rising rainbow sea bubbles
					ctx.strokeStyle = '#2dd4bf'; ctx.fillStyle = 'rgba(45, 212, 191, 0.16)'; ctx.lineWidth = 3;
					ctx.beginPath(); ctx.arc(p1.x, p1.y, 24 + t * 44, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
					const bCols = ['#38bdf8', '#f472b6', '#2dd4bf', '#fde047'];
					for (let k = 0; k < 4; k++) {
						const a = t * 3 + (Math.PI * k) / 2;
						ctx.fillStyle = bCols[k];
						ctx.beginPath(); ctx.arc(p1.x + Math.cos(a) * 20, p1.y - t * 28 + Math.sin(a) * 8, 4.2, 0, Math.PI * 2); ctx.fill();
					}
				} else if (e.fx === 'sea_breeze') {
					// Swirling azure Sea Breeze tidal ribbons
					ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3.5;
					ctx.beginPath(); ctx.arc(p1.x, p1.y, 16 + t * 36, t * 4, t * 4 + Math.PI * 1.4); ctx.stroke();
					ctx.strokeStyle = '#bae6fd'; ctx.lineWidth = 2;
					ctx.beginPath(); ctx.arc(p1.x, p1.y, 10 + t * 24, -t * 3, -t * 3 + Math.PI * 1.2); ctx.stroke();
				} else if (e.fx === 'golem_summon') {
					// Villager Emerald & Gold Sky Pillar summoning the Iron Golem into enemy ranks
					const ph = 92 * (1 - t * 0.25);
					ctx.fillStyle = 'rgba(251, 191, 36, 0.30)'; ctx.strokeStyle = '#f5c451'; ctx.lineWidth = 4;
					ctx.fillRect(p2.x - 16, p2.y - ph, 32, ph);
					ctx.beginPath(); ctx.arc(p2.x, p2.y, 18 + t * 68, 0, Math.PI * 2); ctx.stroke();
					ctx.fillStyle = '#10b981'; ctx.beginPath();
					ctx.moveTo(p2.x, p2.y - ph - 12); ctx.lineTo(p2.x + 8, p2.y - ph - 2); ctx.lineTo(p2.x, p2.y - ph + 8); ctx.lineTo(p2.x - 8, p2.y - ph - 2);
					ctx.closePath(); ctx.fill();
				} else if (e.fx === 'iron_golem_inferno') {
					// 3-star Iron Golem crimson-iron berserk rage vortex
					ctx.strokeStyle = '#fb7185'; ctx.fillStyle = 'rgba(249, 115, 22, 0.22)'; ctx.lineWidth = 3.5;
					ctx.beginPath(); ctx.arc(p1.x, p1.y, 24 + t * 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
					for (let k = 0; k < 4; k++) {
						const a = t * 6 + (Math.PI * k) / 2;
						ctx.fillStyle = '#fde047';
						ctx.beginPath(); ctx.arc(p1.x + Math.cos(a) * 26, p1.y + Math.sin(a) * 16, 4.5, 0, Math.PI * 2); ctx.fill();
					}
				} else if (e.fx === 'piglet_summon') {
					// Royal Golden Piglet summon tether + tiny golden crown pop
					ctx.strokeStyle = '#f5c451'; ctx.lineWidth = 3;
					ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
					ctx.fillStyle = 'rgba(244, 114, 182, 0.35)'; ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2.8;
					ctx.beginPath(); ctx.arc(p2.x, p2.y, 14 + t * 28, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
					ctx.fillStyle = '#fde047';
					ctx.fillRect(p2.x - 8, p2.y - 22 - t * 8, 16, 5);
				} else if (e.fx === 'slime_split') {
					// Neon emerald Slime mitosis tether + bouncing mini slime cube
					ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 5 * (1 - t * 0.4);
					ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.quadraticCurveTo((p1.x + p2.x) / 2, Math.min(p1.y, p2.y) - 24, p2.x, p2.y); ctx.stroke();
					ctx.fillStyle = 'rgba(74, 222, 128, 0.48)'; ctx.strokeStyle = '#86efac'; ctx.lineWidth = 2.5;
					ctx.fillRect(p2.x - 11, p2.y - 10, 22, 20); ctx.strokeRect(p2.x - 11, p2.y - 10, 22, 20);
				} else if (e.fx === 'creaking_drop') {
					// Ambush Creaking slamming down from bench with glowing amber eyes & 3-tile root ring
					const drop = (1 - Math.min(1, t * 1.5)) * 70;
					ctx.strokeStyle = '#eab308'; ctx.lineWidth = 4;
					ctx.beginPath(); ctx.arc(p2.x, p2.y, 16 + t * 62, 0, Math.PI * 2); ctx.stroke();
					ctx.fillStyle = '#78350f'; ctx.strokeStyle = '#eab308'; ctx.lineWidth = 2.5;
					ctx.fillRect(p2.x - 11, p2.y - 26 - drop, 22, 28); ctx.strokeRect(p2.x - 11, p2.y - 26 - drop, 22, 28);
					ctx.fillStyle = '#fde047';
					ctx.fillRect(p2.x - 6, p2.y - 20 - drop, 4, 4); ctx.fillRect(p2.x + 2, p2.y - 20 - drop, 4, 4);
				} else if (e.fx === 'illusion_clone') {
					// Spectral violet clone volley bolt with mirrored afterimage
					const bx = p1.x + (p2.x - p1.x) * Math.min(1, t * 1.4);
					const by = p1.y + (p2.y - p1.y) * Math.min(1, t * 1.4);
					ctx.strokeStyle = '#c084fc'; ctx.lineWidth = 3;
					ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(bx, by); ctx.stroke();
					ctx.fillStyle = '#f3e8ff'; ctx.beginPath(); ctx.arc(bx, by, 4.5, 0, Math.PI * 2); ctx.fill();
				} else if (e.fx === 'dragon_hazard') {
					// Bubbling Ender Dragon purple void acid pool
					ctx.fillStyle = 'rgba(168, 85, 247, 0.24)'; ctx.strokeStyle = '#e879f9'; ctx.lineWidth = 2.8;
					ctx.beginPath(); ctx.ellipse(p2.x, p2.y, 48 + t * 12, 28 + t * 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
					for (let k = 0; k < 4; k++) {
						const a = t * 4 + (Math.PI * k) / 2;
						ctx.fillStyle = '#f0abfc';
						ctx.beginPath(); ctx.arc(p2.x + Math.cos(a) * 26, p2.y + Math.sin(a) * 14 - t * 14, 4, 0, Math.PI * 2); ctx.fill();
					}
				} else if (e.fx === 'creeper_death') {
					// Explosive lime-orange Creeper final detonation flash
					ctx.fillStyle = 'rgba(249, 115, 22, 0.34)'; ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 4;
					ctx.beginPath(); ctx.arc(p2.x, p2.y, 16 + t * 52, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
					ctx.fillStyle = '#052e16';
					ctx.fillRect(p2.x - 8, p2.y - 10, 5, 5); ctx.fillRect(p2.x + 3, p2.y - 10, 5, 5);
					ctx.fillRect(p2.x - 4, p2.y - 3, 8, 7);
				}
			}
			ctx.restore();
		}

		const nextParticles = [];
		for (const pt of particles) {
			pt.life += dt;
			if (pt.life >= pt.maxLife) continue;
			pt.vy += pt.gravity * dt;
			pt.x += pt.vx * dt;
			pt.y += pt.vy * dt;
			const alpha = Math.max(0, 1 - pt.life / pt.maxLife);
			ctx.save();
			ctx.globalAlpha = alpha;
			ctx.fillStyle = pt.color;
			if (pt.shape === 'circle') {
				ctx.beginPath();
				ctx.arc(pt.x, pt.y, Math.max(0.5, pt.size * 0.6), 0, Math.PI * 2);
				ctx.fill();
			} else if (pt.shape === 'note') {
				ctx.font = `700 ${Math.round(pt.size * 2.5)}px "Be Vietnam Pro", sans-serif`;
				ctx.textAlign = 'center';
				ctx.fillText('♪', pt.x, pt.y);
			} else if (pt.shape === 'petal') {
				ctx.translate(pt.x, pt.y);
				ctx.rotate(pt.life * 6);
				ctx.beginPath();
				ctx.ellipse(0, 0, pt.size * 0.75, pt.size * 0.42, 0, 0, Math.PI * 2);
				ctx.fill();
			} else if (pt.shape === 'diamond') {
				ctx.translate(pt.x, pt.y);
				ctx.rotate(Math.PI / 4);
				ctx.fillRect(-pt.size / 2, -pt.size / 2, pt.size, pt.size);
			} else if (pt.shape === 'plus') {
				ctx.fillRect(pt.x - pt.size * 0.6, pt.y - 1.2, pt.size * 1.2, 2.4);
				ctx.fillRect(pt.x - 1.2, pt.y - pt.size * 0.6, 2.4, pt.size * 1.2);
			} else {
				ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
			}
			ctx.restore();
			nextParticles.push(pt);
		}
		particles = nextParticles;

		const nextTexts = [];
		for (const ft of floatingTexts) {
			ft.life += dt;
			if (ft.life >= ft.maxLife) continue;
			ft.y += ft.vy * dt;
			ft.vy *= 0.94;
			const alpha = ft.life > ft.maxLife * 0.6 ? (1 - ft.life / ft.maxLife) / 0.4 : 1;
			ctx.save();
			ctx.globalAlpha = Math.max(0, alpha);
			ctx.font = `700 ${Math.round(13.5 * ft.scale)}px "Be Vietnam Pro", sans-serif`;
			ctx.textAlign = 'center';
			ctx.lineWidth = 3;
			ctx.strokeStyle = '#050b16';
			ctx.strokeText(ft.text, ft.x, ft.y);
			ctx.fillStyle = ft.color;
			ctx.fillText(ft.text, ft.x, ft.y);
			ctx.restore();
			nextTexts.push(ft);
		}
		floatingTexts = nextTexts;
	}

	return {
		preloadManifest,
		setPixelFxManifest,
		handleCombatEvents,
		clearCombatAnims,
		findCombatUnitAt,
		hitTestCarouselEntry,
		renderFrame,
	};
}
