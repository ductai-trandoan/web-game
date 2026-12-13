// Hybrid Luminous 3D + 3D-Projected Bespoke Signature VFX System for Teamfight Craftic
// Combines procedural soft-glow Three.js volumetric effects & dynamic impact PointLights
// with camera-projected hand-crafted per-champion signature skill art for all 116 champions.

import * as THREE from 'three';
import { getChampProfile } from './champCatalog.js';
import { soundEngine } from '../audio/soundEngine.js';

const THEME_COLORS = {
	fire: ['#f97316', '#ef4444', '#fde047'],
	frost: ['#67e8f9', '#bae6fd', '#ffffff'],
	void: ['#a855f7', '#c084fc', '#e879f9'],
	poison: ['#4ade80', '#84cc16', '#bef264'],
	water: ['#38bdf8', '#0ea5e9', '#bae6fd'],
	lightning: ['#fde047', '#fef08a', '#38bdf8'],
	gold: ['#f5c451', '#fde047', '#f59e0b'],
	blood: ['#fb7185', '#e11d48', '#fda4af'],
	holy: ['#fef08a', '#ffffff', '#34d399'],
	sonic: ['#2dd4bf', '#14b8a6', '#99f6e4'],
	physical: ['#f8fafc', '#cbd5e1', '#fbbf24'],
	note: ['#f472b6', '#a855f7', '#38bdf8'],
	petal: ['#fde047', '#f9a8d4', '#4ade80'],
	sand: ['#eab308', '#d97706', '#fef08a'],
	milk: ['#ffffff', '#e2e8f0', '#4ade80'],
	feather: ['#ffffff', '#fef3c7', '#fbbf24'],
	explosion: ['#f97316', '#fde047', '#ef4444'],
	heal: ['#4ade80', '#86efac', '#dcfce7'],
};

const sharedGeos = {
	box: new THREE.BoxGeometry(1, 1, 1),
	plane: new THREE.PlaneGeometry(1, 1),
	sphere: new THREE.SphereGeometry(0.5, 10, 8),
	icosa: new THREE.IcosahedronGeometry(0.5, 0),
	octa: new THREE.OctahedronGeometry(0.5, 0),
	cone: new THREE.ConeGeometry(0.45, 1.0, 6),
	cyl: new THREE.CylinderGeometry(0.4, 0.4, 1.0, 10),
	dome: new THREE.SphereGeometry(1.0, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
	shard: new THREE.ConeGeometry(0.22, 0.9, 4),
	torus: new THREE.TorusGeometry(0.55, 0.085, 8, 22),
};

// Reusable scratch vectors (zero GC allocation in render loop)
const _vA = new THREE.Vector3();
const _vB = new THREE.Vector3();
const _vMid = new THREE.Vector3();
const _vDir = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);

// =========================================================================
// PROCEDURAL LUMINOUS GLOW TEXTURES (CACHED ONCE)
// =========================================================================
let cachedTextures = null;

function getVfxTextures() {
	if (cachedTextures) return cachedTextures;
	if (typeof document === 'undefined') {
		cachedTextures = { glow: null, ring: null, rune: null, slash: null, spark: null };
		return cachedTextures;
	}

	const makeTex = (size, drawFn) => {
		const cv = document.createElement('canvas');
		cv.width = size;
		cv.height = size;
		const ctx = cv.getContext('2d');
		drawFn(ctx, size);
		const tex = new THREE.CanvasTexture(cv);
		tex.colorSpace = THREE.SRGBColorSpace;
		tex.needsUpdate = true;
		return tex;
	};

	// 1. Soft radial bloom glow
	const glow = makeTex(64, (ctx, s) => {
		const c = s / 2;
		const g = ctx.createRadialGradient(c, c, 0, c, c, c);
		g.addColorStop(0.0, 'rgba(255,255,255,1.0)');
		g.addColorStop(0.22, 'rgba(255,255,255,0.82)');
		g.addColorStop(0.52, 'rgba(255,255,255,0.28)');
		g.addColorStop(1.0, 'rgba(255,255,255,0.0)');
		ctx.fillStyle = g;
		ctx.fillRect(0, 0, s, s);
	});

	// 2. Luminous shockwave ring with crisp bright rim & inner bloom
	const ring = makeTex(128, (ctx, s) => {
		const c = s / 2;
		const g = ctx.createRadialGradient(c, c, c * 0.45, c, c, c);
		g.addColorStop(0.0, 'rgba(255,255,255,0.0)');
		g.addColorStop(0.52, 'rgba(255,255,255,0.12)');
		g.addColorStop(0.76, 'rgba(255,255,255,0.98)');
		g.addColorStop(0.86, 'rgba(255,255,255,0.65)');
		g.addColorStop(1.0, 'rgba(255,255,255,0.0)');
		ctx.fillStyle = g;
		ctx.fillRect(0, 0, s, s);
	});

	// 3. Geometric arcane/hextech rune circle for skill telegraphs
	const rune = makeTex(128, (ctx, s) => {
		const c = s / 2;
		ctx.strokeStyle = 'rgba(255,255,255,0.92)';
		ctx.lineWidth = 3;
		ctx.beginPath();
		ctx.arc(c, c, c * 0.84, 0, Math.PI * 2);
		ctx.stroke();

		ctx.strokeStyle = 'rgba(255,255,255,0.55)';
		ctx.lineWidth = 2;
		ctx.beginPath();
		ctx.arc(c, c, c * 0.66, 0, Math.PI * 2);
		ctx.stroke();

		// Inner hex polygon
		ctx.beginPath();
		for (let i = 0; i < 6; i++) {
			const a = (Math.PI / 3) * i;
			const x = c + Math.cos(a) * c * 0.66;
			const y = c + Math.sin(a) * c * 0.66;
			if (i === 0) ctx.moveTo(x, y);
			else ctx.lineTo(x, y);
		}
		ctx.closePath();
		ctx.stroke();

		// 12 radial ticks
		for (let i = 0; i < 12; i++) {
			const a = (Math.PI / 6) * i;
			ctx.beginPath();
			ctx.moveTo(c + Math.cos(a) * c * 0.68, c + Math.sin(a) * c * 0.68);
			ctx.lineTo(c + Math.cos(a) * c * 0.84, c + Math.sin(a) * c * 0.84);
			ctx.stroke();
		}

		// Soft inner radial wash
		const g = ctx.createRadialGradient(c, c, 0, c, c, c * 0.84);
		g.addColorStop(0.0, 'rgba(255,255,255,0.22)');
		g.addColorStop(0.75, 'rgba(255,255,255,0.08)');
		g.addColorStop(1.0, 'rgba(255,255,255,0.0)');
		ctx.fillStyle = g;
		ctx.beginPath();
		ctx.arc(c, c, c * 0.84, 0, Math.PI * 2);
		ctx.fill();
	});

	// 4. Tapered crescent blade/claw slash arc with hot leading edge
	const slash = makeTex(128, (ctx, s) => {
		const c = s / 2;
		ctx.save();
		ctx.translate(c, c);
		// Outer soft glow crescent
		const grad = ctx.createRadialGradient(0, 0, c * 0.35, 0, 0, c * 0.96);
		grad.addColorStop(0.0, 'rgba(255,255,255,0.0)');
		grad.addColorStop(0.55, 'rgba(255,255,255,0.35)');
		grad.addColorStop(0.84, 'rgba(255,255,255,1.0)');
		grad.addColorStop(1.0, 'rgba(255,255,255,0.0)');

		ctx.fillStyle = grad;
		ctx.beginPath();
		ctx.arc(0, 0, c * 0.94, -Math.PI * 0.42, Math.PI * 0.42);
		ctx.arc(-c * 0.14, 0, c * 0.66, Math.PI * 0.38, -Math.PI * 0.38, true);
		ctx.closePath();
		ctx.fill();

		// Hot white leading rim
		ctx.strokeStyle = 'rgba(255,255,255,0.95)';
		ctx.lineWidth = 3.5;
		ctx.lineCap = 'round';
		ctx.beginPath();
		ctx.arc(0, 0, c * 0.86, -Math.PI * 0.38, Math.PI * 0.38);
		ctx.stroke();
		ctx.restore();
	});

	// 5. Crisp 4-point star flare
	const spark = makeTex(64, (ctx, s) => {
		const c = s / 2;
		const g = ctx.createRadialGradient(c, c, 0, c, c, c * 0.5);
		g.addColorStop(0, 'rgba(255,255,255,1.0)');
		g.addColorStop(0.45, 'rgba(255,255,255,0.45)');
		g.addColorStop(1, 'rgba(255,255,255,0.0)');
		ctx.fillStyle = g;
		ctx.fillRect(0, 0, s, s);

		ctx.fillStyle = 'rgba(255,255,255,0.95)';
		ctx.beginPath();
		ctx.moveTo(c, 2);
		ctx.quadraticCurveTo(c, c, s - 2, c);
		ctx.quadraticCurveTo(c, c, c, s - 2);
		ctx.quadraticCurveTo(c, c, 2, c);
		ctx.quadraticCurveTo(c, c, c, 2);
		ctx.closePath();
		ctx.fill();
	});

	cachedTextures = { glow, ring, rune, slash, spark };
	return cachedTextures;
}

function makeMat(color, opacity = 0.92, additive = false, map = null) {
	return new THREE.MeshBasicMaterial({
		color: new THREE.Color(color),
		map: map || null,
		transparent: true,
		opacity,
		side: THREE.DoubleSide,
		depthWrite: false,
		blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
	});
}

function makeGlowSprite(color, scale = 1.0, opacity = 0.85, useSpark = false) {
	const texs = getVfxTextures();
	const mat = new THREE.SpriteMaterial({
		map: useSpark ? texs.spark : texs.glow,
		color: new THREE.Color(color),
		transparent: true,
		opacity,
		depthWrite: false,
		blending: THREE.AdditiveBlending,
	});
	const sp = new THREE.Sprite(mat);
	sp.scale.setScalar(scale);
	return sp;
}

function disposeGroup(group) {
	group.traverse((obj) => {
		if (obj.material) {
			if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
			else obj.material.dispose();
		}
		if (obj.userData?.customGeo && obj.geometry) {
			obj.geometry.dispose();
		}
	});
}

// =========================================================================
// LUMINOUS 3D PROJECTILES, MELEE SLASHES & SKILL VOLUMETRICS
// =========================================================================

function buildProjectileVisual(shape, primary, secondary, size = 1.0) {
	const g = new THREE.Group();
	const s = size;

	// Soft luminous halo behind EVERY projectile for unmistakable readability
	g.add(makeGlowSprite(primary, 0.95 * s, 0.72));
	g.add(makeGlowSprite('#ffffff', 0.42 * s, 0.85, true));

	if (/arrow|bolt|dart|needle|quill|thorn|scale|spine|feather|stinger|lance/.test(shape)) {
		const shaft = new THREE.Mesh(sharedGeos.box, makeMat(primary, 0.96));
		shaft.scale.set(0.08 * s, 0.08 * s, 0.88 * s);
		g.add(shaft);
		const tip = new THREE.Mesh(sharedGeos.cone, makeMat('#ffffff', 1.0, true));
		tip.rotation.x = Math.PI / 2;
		tip.scale.set(0.18 * s, 0.34 * s, 0.18 * s);
		tip.position.z = 0.46 * s;
		g.add(tip);
		g.userData.spinZ = 9;
	} else if (/trident|fork|harpoon|pickaxe|axe|blade|sword|hatchet/.test(shape)) {
		const shaft = new THREE.Mesh(sharedGeos.cyl, makeMat(primary, 0.96));
		shaft.rotation.x = Math.PI / 2;
		shaft.scale.set(0.11 * s, 0.98 * s, 0.11 * s);
		g.add(shaft);
		for (const ox of [-0.15, 0, 0.15]) {
			const prong = new THREE.Mesh(sharedGeos.cone, makeMat(secondary, 1.0, true));
			prong.rotation.x = Math.PI / 2;
			prong.scale.set(0.12 * s, 0.38 * s, 0.12 * s);
			prong.position.set(ox * s, 0, 0.48 * s);
			g.add(prong);
		}
		g.userData.spinZ = 11;
	} else if (/fire|flame|ember|magma|lava|meteor|sun|blaze|comet/.test(shape)) {
		const core = new THREE.Mesh(sharedGeos.icosa, makeMat('#ffffff', 0.95, true));
		core.scale.setScalar(0.32 * s);
		g.add(core);
		const outer = new THREE.Mesh(sharedGeos.octa, makeMat(primary, 0.72, true));
		outer.scale.set(0.5 * s, 0.5 * s, 0.75 * s);
		g.add(outer);
		g.userData.spinY = 12;
		g.userData.spinZ = 9;
	} else if (/skull|wither|ghost|soul|void|ender|dark|glitch|hex/.test(shape)) {
		const head = new THREE.Mesh(sharedGeos.box, makeMat(primary, 0.95));
		head.scale.setScalar(0.34 * s);
		g.add(head);
		for (const ox of [-0.08, 0.08]) {
			const eye = new THREE.Mesh(sharedGeos.box, makeMat(secondary, 1.0, true));
			eye.scale.set(0.07 * s, 0.07 * s, 0.05 * s);
			eye.position.set(ox * s, 0.03 * s, 0.18 * s);
			g.add(eye);
		}
		g.userData.spinZ = 6;
	} else if (/ice|frost|snow|crystal|prism|emerald|diamond|shard/.test(shape)) {
		const c1 = new THREE.Mesh(sharedGeos.octa, makeMat(primary, 0.92, true));
		c1.scale.set(0.24 * s, 0.24 * s, 0.68 * s);
		g.add(c1);
		g.userData.spinZ = 14;
	} else {
		const core = new THREE.Mesh(sharedGeos.octa, makeMat(secondary, 0.95, true));
		core.scale.setScalar(0.34 * s);
		g.add(core);
		g.userData.spinY = 10;
	}

	return g;
}

function buildMeleeVisual(shape, primary, secondary, size = 1.0) {
	const g = new THREE.Group();
	const s = size;
	const texs = getVfxTextures();

	// Soft impact star flare
	g.add(makeGlowSprite(secondary, 0.85 * s, 0.8, true));

	if (/claw|paw/.test(shape)) {
		for (let i = -1; i <= 1; i++) {
			const p = new THREE.Mesh(sharedGeos.plane, makeMat(i === 0 ? primary : secondary, 0.95, true, texs.slash));
			p.rotation.x = -Math.PI / 2;
			p.rotation.z = -Math.PI / 2;
			p.scale.setScalar((1.05 + Math.abs(i) * 0.12) * s);
			p.position.y = i * 0.14 * s;
			g.add(p);
		}
	} else if (/slam|bash|stomp|hoof|headbutt|ram|hammer|fist|punch/.test(shape)) {
		const ring = new THREE.Mesh(sharedGeos.plane, makeMat(primary, 0.92, true, texs.ring));
		ring.rotation.x = -Math.PI / 2;
		ring.scale.setScalar(1.35 * s);
		ring.position.y = -0.35;
		g.add(ring);
		const swipe = new THREE.Mesh(sharedGeos.plane, makeMat(secondary, 0.92, true, texs.slash));
		swipe.rotation.x = -Math.PI / 2;
		swipe.rotation.z = -Math.PI / 2;
		swipe.scale.setScalar(1.18 * s);
		g.add(swipe);
	} else {
		// Razor-sharp glowing tapered crescent swipe!
		const swipe = new THREE.Mesh(sharedGeos.plane, makeMat(primary, 0.96, true, texs.slash));
		swipe.rotation.x = -Math.PI / 2;
		swipe.rotation.z = -Math.PI / 2;
		swipe.scale.setScalar(1.22 * s);
		g.add(swipe);

		const inner = new THREE.Mesh(sharedGeos.plane, makeMat('#ffffff', 0.8, true, texs.slash));
		inner.rotation.x = -Math.PI / 2;
		inner.rotation.z = -Math.PI / 2;
		inner.scale.setScalar(0.95 * s);
		inner.position.y = 0.04;
		g.add(inner);
	}

	return g;
}

function buildSkillVisual(shape, primary, secondary, accent, scale = 1.3) {
	const g = new THREE.Group();
	const s = scale;
	const texs = getVfxTextures();

	// Glowing rune circle on the arena floor
	const rune = new THREE.Mesh(sharedGeos.plane, makeMat(primary, 0.85, true, texs.rune));
	rune.rotation.x = -Math.PI / 2;
	rune.position.y = 0.05;
	rune.scale.setScalar(1.75 * s);
	rune.userData.role = 'rune';
	g.add(rune);

	// Expanding luminous shockwave ring
	const shock = new THREE.Mesh(sharedGeos.plane, makeMat(secondary, 0.92, true, texs.ring));
	shock.rotation.x = -Math.PI / 2;
	shock.position.y = 0.07;
	shock.scale.setScalar(1.1 * s);
	shock.userData.role = 'ring';
	g.add(shock);

	// Central energy flare sprite
	const coreGlow = makeGlowSprite(primary, 1.85 * s, 0.72);
	coreGlow.position.y = 0.65;
	coreGlow.userData.role = 'pulseSprite';
	g.add(coreGlow);

	if (/nova|explosion|blast|erupt|inferno|meteor|fire|flame|lava|blaze|volcano|nuke|detonate/.test(shape)) {
		const dome = new THREE.Mesh(sharedGeos.dome, makeMat(primary, 0.34, true));
		dome.scale.setScalar(0.85 * s);
		dome.userData.role = 'expand';
		g.add(dome);
		const flare = makeGlowSprite('#fde047', 2.2 * s, 0.85, true);
		flare.position.y = 0.7;
		flare.userData.role = 'pulseSprite';
		g.add(flare);
	} else if (/ice|frost|freeze|snow|blizzard|glacier|cold|chill|iceologer/.test(shape)) {
		const chunk = new THREE.Mesh(sharedGeos.octa, makeMat(primary, 0.88, true));
		chunk.scale.set(0.68 * s, 0.55 * s, 0.68 * s);
		chunk.position.y = 2.4;
		chunk.userData.role = 'drop';
		g.add(chunk);
	} else if (/shield|aegis|dome|sanctuary|fortress|shell|armor|wool|guard|eden|heal|bloom|regen|blossom|aura/.test(shape)) {
		const dome = new THREE.Mesh(sharedGeos.dome, makeMat(primary, 0.26, true));
		dome.scale.setScalar(0.95 * s);
		dome.userData.role = 'pulse';
		g.add(dome);
	} else if (/laser|beam|sonic|warden|guardian|lightning|thunder|bolt|shock|volt|electric|herobrine/.test(shape)) {
		const pillar = new THREE.Mesh(sharedGeos.cyl, makeMat(primary, 0.45, true));
		pillar.scale.set(0.24 * s, 3.0 * s, 0.24 * s);
		pillar.position.y = 1.5 * s;
		pillar.userData.role = 'pulse';
		g.add(pillar);
	}

	return g;
}

// =========================================================================
// 2D PROJECTED BESPOKE SIGNATURE FX DRAW HELPERS
// =========================================================================

function drawLightning2D(ctx, x1, y1, x2, y2, color, scale = 1) {
	ctx.save();
	ctx.strokeStyle = color;
	ctx.shadowColor = color;
	ctx.shadowBlur = 12 * scale;
	ctx.lineWidth = 2.8 * scale;
	ctx.lineCap = 'round';
	ctx.lineJoin = 'round';
	const segs = 6;
	ctx.beginPath();
	ctx.moveTo(x1, y1);
	for (let k = 1; k < segs; k++) {
		const f = k / segs;
		const j = (Math.sin(k * 7.3 + x1 * 0.1) * 10 + (Math.random() - 0.5) * 6) * scale;
		ctx.lineTo(x1 + (x2 - x1) * f + j, y1 + (y2 - y1) * f + j * 0.6);
	}
	ctx.lineTo(x2, y2);
	ctx.stroke();

	ctx.strokeStyle = '#ffffff';
	ctx.lineWidth = 1.1 * scale;
	ctx.stroke();
	ctx.restore();
}

function drawRadialBloom(ctx, x, y, r, color, alpha = 0.4) {
	if (r <= 1) return;
	const g = ctx.createRadialGradient(x, y, 0, x, y, r);
	g.addColorStop(0, '#ffffff');
	g.addColorStop(0.28, color);
	g.addColorStop(1, 'rgba(0,0,0,0)');
	ctx.save();
	ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
	ctx.fillStyle = g;
	ctx.beginPath();
	ctx.arc(x, y, r, 0, Math.PI * 2);
	ctx.fill();
	ctx.restore();
}

function renderProjectedOverlayEffect(ctx, ov, p1, p2, s) {
	const t = Math.min(1, ov.life / ov.maxLife);
	const alpha = Math.max(0, Math.min(1, t < 0.72 ? 1 : (1 - t) / 0.28));
	const ang = Math.atan2(p2.y - p1.y, p2.x - p1.x);

	ctx.save();
	ctx.globalAlpha = alpha;
	ctx.lineCap = 'round';
	ctx.lineJoin = 'round';

	if (ov.kind === 'hitFlash') {
		drawRadialBloom(ctx, p1.x, p1.y, (14 + t * 18) * s, ov.color, (1 - t) * (ov.isCrit ? 0.85 : 0.45));
		if (ov.isCrit) {
			ctx.strokeStyle = '#fef08a';
			ctx.shadowColor = '#f97316';
			ctx.shadowBlur = 10 * s;
			ctx.lineWidth = 2.2 * s;
			const r = (10 + t * 18) * s;
			for (let k = 0; k < 4; k++) {
				const a = (Math.PI / 2) * k + Math.PI / 4;
				ctx.beginPath();
				ctx.moveTo(p1.x + Math.cos(a) * r * 0.35, p1.y + Math.sin(a) * r * 0.35);
				ctx.lineTo(p1.x + Math.cos(a) * r, p1.y + Math.sin(a) * r);
				ctx.stroke();
			}
		}
		ctx.restore();
		return;
	}

	if (ov.kind === 'beam' || ov.kind === 'allyBeam') {
		const col = ov.kind === 'allyBeam' ? '#4ade80' : ov.color || '#38bdf8';
		ctx.shadowColor = col;
		ctx.shadowBlur = 14 * s;
		if (ov.zigzag) {
			drawLightning2D(ctx, p1.x, p1.y, p2.x, p2.y, col, s);
		} else {
			ctx.strokeStyle = col;
			ctx.lineWidth = (ov.kind === 'allyBeam' ? 5 : 7) * (1 - t * 0.45) * s;
			ctx.beginPath();
			ctx.moveTo(p1.x, p1.y);
			ctx.lineTo(p2.x, p2.y);
			ctx.stroke();
			ctx.strokeStyle = '#ffffff';
			ctx.lineWidth = 2.2 * (1 - t * 0.5) * s;
			ctx.beginPath();
			ctx.moveTo(p1.x, p1.y);
			ctx.lineTo(p2.x, p2.y);
			ctx.stroke();
		}
		drawRadialBloom(ctx, p2.x, p2.y, 18 * (1 - t * 0.3) * s, col, 0.7 * (1 - t));
		ctx.restore();
		return;
	}

	if (ov.kind === 'knockup') {
		ctx.strokeStyle = '#fde047';
		ctx.shadowColor = '#eab308';
		ctx.shadowBlur = 10 * s;
		ctx.lineWidth = 3 * s;
		ctx.beginPath();
		ctx.ellipse(p2.x, p2.y, (14 + t * 34) * s, (9 + t * 20) * s, 0, 0, Math.PI * 2);
		ctx.stroke();
		ctx.restore();
		return;
	}

	if (ov.kind === 'illusionClones') {
		ctx.fillStyle = 'rgba(192, 132, 252, 0.45)';
		ctx.strokeStyle = '#e879f9';
		ctx.lineWidth = 2 * s;
		for (let k = 0; k < 4; k++) {
			const a = t * 3 + (Math.PI * k) / 2;
			const r = (18 + t * 22) * s;
			const cx = p1.x + Math.cos(a) * r;
			const cy = p1.y + Math.sin(a) * r * 0.58 - 6 * s;
			ctx.beginPath();
			ctx.arc(cx, cy, 7 * s, 0, Math.PI * 2);
			ctx.fill();
			ctx.stroke();
		}
		ctx.restore();
		return;
	}

	if (ov.kind === 'explosion') {
		const rad = (18 + t * 62 * (ov.radius || 1.5)) * s;
		drawRadialBloom(ctx, p1.x, p1.y, rad * 0.9, '#f97316', (1 - t) * 0.72);
		ctx.strokeStyle = '#fde047';
		ctx.shadowColor = '#ef4444';
		ctx.shadowBlur = 16 * s;
		ctx.lineWidth = 4.5 * (1 - t * 0.5) * s;
		ctx.beginPath();
		ctx.arc(p1.x, p1.y, rad, 0, Math.PI * 2);
		ctx.stroke();
		ctx.strokeStyle = '#ef4444';
		ctx.lineWidth = 2.5 * s;
		ctx.beginPath();
		ctx.arc(p1.x, p1.y, rad * 0.62, 0, Math.PI * 2);
		ctx.stroke();
		ctx.restore();
		return;
	}

	// =========================================================================
	// ALL ~95 HAND-CRAFTED BESPOKE PER-CHAMPION SKILL SIGNATURES
	// =========================================================================
	const fx = ov.fx;
	ctx.shadowColor = ov.color || '#f5c451';
	ctx.shadowBlur = 12 * s;

	if (fx === 'pillager') {
		const bx = p1.x + (p2.x - p1.x) * Math.min(1, t * 1.45);
		const by = p1.y + (p2.y - p1.y) * Math.min(1, t * 1.45);
		ctx.strokeStyle = '#fde047';
		ctx.lineWidth = 4.2 * (1 - t * 0.45) * s;
		ctx.beginPath();
		ctx.moveTo(p1.x, p1.y);
		ctx.lineTo(bx, by);
		ctx.stroke();
		ctx.translate(bx, by);
		ctx.rotate(ang);
		ctx.fillStyle = '#fef08a';
		ctx.beginPath();
		ctx.moveTo(13 * s, 0);
		ctx.lineTo(-6 * s, -6.5 * s);
		ctx.lineTo(-2 * s, 0);
		ctx.lineTo(-6 * s, 6.5 * s);
		ctx.closePath();
		ctx.fill();
	} else if (fx === 'zombie') {
		ctx.strokeStyle = '#fb7185';
		ctx.lineWidth = 2.6 * s;
		ctx.setLineDash([5 * s, 3 * s]);
		ctx.beginPath();
		ctx.moveTo(p2.x, p2.y);
		ctx.lineTo(p1.x, p1.y);
		ctx.stroke();
		ctx.setLineDash([]);
		const snap = Math.sin(Math.min(1, t * 1.3) * Math.PI);
		const gap = 17 * (1 - snap * 0.8) * s;
		ctx.fillStyle = '#fda4af';
		for (const tx of [-9, -3, 3, 9]) {
			const ox = tx * s;
			ctx.beginPath();
			ctx.moveTo(p2.x + ox - 3 * s, p2.y - gap);
			ctx.lineTo(p2.x + ox + 3 * s, p2.y - gap);
			ctx.lineTo(p2.x + ox, p2.y - gap + 8.5 * s);
			ctx.closePath();
			ctx.fill();
			ctx.beginPath();
			ctx.moveTo(p2.x + ox - 3 * s, p2.y + gap);
			ctx.lineTo(p2.x + ox + 3 * s, p2.y + gap);
			ctx.lineTo(p2.x + ox, p2.y + gap - 8.5 * s);
			ctx.closePath();
			ctx.fill();
		}
	} else if (fx === 'skeleton') {
		for (let k = 0; k < 4; k++) {
			const a = t * Math.PI * 2.5 + (k * Math.PI) / 2;
			const rx = p1.x + Math.cos(a) * 26 * s;
			const ry = p1.y + Math.sin(a) * 15 * s - 4 * s;
			ctx.save();
			ctx.translate(rx, ry);
			ctx.rotate(a + Math.PI / 2);
			ctx.fillStyle = '#f8fafc';
			ctx.fillRect(-7.5 * s, -2.8 * s, 15 * s, 5.6 * s);
			ctx.fillStyle = '#fbbf24';
			ctx.fillRect(-2 * s, -2.8 * s, 4 * s, 5.6 * s);
			ctx.restore();
		}
	} else if (fx === 'husk') {
		ctx.lineWidth = 3.2 * s;
		for (let k = 0; k < 3; k++) {
			const a0 = t * 6.5 + k * 2.1;
			ctx.strokeStyle = k === 2 ? '#4ade80' : '#eab308';
			ctx.beginPath();
			ctx.arc(p1.x, p1.y, (15 + t * 36 - k * 4) * s, a0, a0 + Math.PI * 0.95);
			ctx.stroke();
		}
	} else if (fx === 'pig') {
		const r = (19 + t * 9) * s;
		ctx.strokeStyle = '#fbbf24';
		ctx.fillStyle = 'rgba(249, 168, 212, 0.36)';
		ctx.lineWidth = 2.8 * s;
		ctx.beginPath();
		for (let k = 0; k < 6; k++) {
			const a = (Math.PI / 3) * k - Math.PI / 6;
			const hx = p1.x + Math.cos(a) * r;
			const hy = p1.y - 4 * s + Math.sin(a) * r * 0.78;
			if (k === 0) ctx.moveTo(hx, hy);
			else ctx.lineTo(hx, hy);
		}
		ctx.closePath();
		ctx.fill();
		ctx.stroke();
	} else if (fx === 'parrot') {
		const mx = p1.x + (p2.x - p1.x) * t;
		const my = p1.y + (p2.y - p1.y) * t - Math.sin(t * Math.PI) * 16 * s;
		ctx.font = `800 ${Math.round(18 * s)}px "Be Vietnam Pro", sans-serif`;
		ctx.textAlign = 'center';
		ctx.fillStyle = '#f472b6';
		ctx.fillText('♪', mx - 7 * s, my - 2 * s);
		ctx.fillStyle = '#38bdf8';
		ctx.fillText('♫', mx + 8 * s, my + 7 * s);
	} else if (fx === 'endermite') {
		const r = 22 * (1 - Math.abs(t - 0.5)) * s;
		ctx.fillStyle = 'rgba(168, 85, 247, 0.38)';
		ctx.strokeStyle = '#e879f9';
		ctx.lineWidth = 2.6 * s;
		ctx.beginPath();
		ctx.ellipse(p2.x, p2.y - 4 * s, 22 * s, Math.max(2, r * 0.7), 0, 0, Math.PI * 2);
		ctx.fill();
		ctx.stroke();
		ctx.fillStyle = '#fde047';
		ctx.beginPath();
		ctx.arc(p2.x, p2.y - 4 * s, 4.5 * s, 0, Math.PI * 2);
		ctx.fill();
	} else if (fx === 'silverfish') {
		for (let k = 0; k < 5; k++) {
			const a = (Math.PI * 2 * k) / 5 + t * 2.2;
			const dist = (1 - t) * 30 * s;
			const sx = p2.x + Math.cos(a) * dist;
			const sy = p2.y + Math.sin(a) * dist * 0.7;
			ctx.fillStyle = k % 2 === 0 ? '#e2e8f0' : '#94a3b8';
			ctx.beginPath();
			ctx.arc(sx, sy, 4.2 * s, 0, Math.PI * 2);
			ctx.fill();
		}
	} else if (fx === 'farmer') {
		ctx.strokeStyle = '#fbbf24';
		ctx.lineWidth = 4.2 * s;
		ctx.beginPath();
		ctx.arc(p1.x, p1.y - 4 * s, 26 * s, ang - 1.2 + t, ang + 0.5 + t);
		ctx.stroke();
		ctx.fillStyle = '#4ade80';
		ctx.fillRect(p1.x - 8 * s, p1.y - (18 + t * 14) * s, 16 * s, 3.5 * s);
		ctx.fillRect(p1.x - 1.8 * s, p1.y - (24 + t * 14) * s, 3.6 * s, 16 * s);
	} else if (fx === 'toolsmith') {
		ctx.save();
		ctx.translate(p2.x, p2.y - 6 * s);
		ctx.rotate(ang - 1.1 + t * 2.2);
		ctx.strokeStyle = '#b45309';
		ctx.lineWidth = 3.8 * s;
		ctx.beginPath();
		ctx.moveTo(0, 13 * s);
		ctx.lineTo(0, -15 * s);
		ctx.stroke();
		ctx.strokeStyle = '#38bdf8';
		ctx.lineWidth = 4.5 * s;
		ctx.beginPath();
		ctx.arc(0, -11 * s, 12 * s, Math.PI * 1.15, Math.PI * 1.85);
		ctx.stroke();
		ctx.restore();
	} else if (fx === 'tadpole') {
		const mx = p1.x + (p2.x - p1.x) * Math.min(1, t * 1.3);
		const my = p1.y + (p2.y - p1.y) * Math.min(1, t * 1.3) + Math.sin(t * 14) * 5 * s;
		drawRadialBloom(ctx, mx, my, 12 * s, '#38bdf8', 0.8);
		ctx.fillStyle = '#bae6fd';
		ctx.beginPath();
		ctx.arc(mx, my, 5.5 * s, 0, Math.PI * 2);
		ctx.fill();
		if (t > 0.48) {
			ctx.strokeStyle = '#38bdf8';
			ctx.lineWidth = 2.6 * s;
			ctx.beginPath();
			ctx.arc(p2.x, p2.y, (t - 0.48) * 48 * s, 0, Math.PI * 2);
			ctx.stroke();
		}
	} else if (fx === 'creeper_fuse' || fx === 'creeper_1') {
		const rad = (fx === 'creeper_1' ? 60 : 28) * t * s;
		ctx.strokeStyle = t % 0.25 < 0.12 ? '#ffffff' : '#4ade80';
		ctx.lineWidth = (fx === 'creeper_1' ? 4.8 : 2.8) * s;
		ctx.beginPath();
		ctx.arc(p1.x, p1.y, Math.max(2, rad), 0, Math.PI * 2);
		ctx.stroke();
		if (fx === 'creeper_1') {
			ctx.fillStyle = 'rgba(34, 197, 94, 0.28)';
			ctx.fill();
		}
	} else if (fx === 'cow_prep' || fx === 'cow') {
		ctx.strokeStyle = '#f8fafc';
		ctx.lineWidth = 2.8 * s;
		ctx.beginPath();
		ctx.arc(p1.x, p1.y - 2 * s, (16 + t * 16) * s, 0, Math.PI * 2);
		ctx.stroke();
		if (fx === 'cow') {
			ctx.fillStyle = '#ffffff';
			for (let k = -1; k <= 1; k++) {
				ctx.beginPath();
				ctx.arc(p1.x + k * 10 * s, p1.y - (12 + t * 18) * s, 3.8 * s, 0, Math.PI * 2);
				ctx.fill();
			}
		}
	} else if (fx === 'chicken') {
		for (let k = 0; k < 6; k++) {
			const a = t * 6.5 + (Math.PI * 2 * k) / 6;
			const fxX = p1.x + Math.cos(a) * (15 + t * 20) * s;
			const fxY = p1.y - 4 * s + Math.sin(a) * (11 + t * 14) * s;
			ctx.save();
			ctx.translate(fxX, fxY);
			ctx.rotate(a);
			ctx.fillStyle = k % 2 === 0 ? '#ffffff' : '#fde047';
			ctx.beginPath();
			ctx.ellipse(0, 0, 6 * s, 2.4 * s, 0, 0, Math.PI * 2);
			ctx.fill();
			ctx.restore();
		}
	} else if (fx === 'sheep_wool' || fx === 'sheep') {
		if (fx === 'sheep_wool') {
			ctx.strokeStyle = '#f8fafc';
			ctx.fillStyle = 'rgba(248, 250, 252, 0.30)';
			ctx.lineWidth = 2.2 * s;
			for (let k = 0; k < 5; k++) {
				const a = (Math.PI * 2 * k) / 5 + t;
				ctx.beginPath();
				ctx.arc(p2.x + Math.cos(a) * 12 * s, p2.y - 4 * s + Math.sin(a) * 9 * s, 8.5 * s, 0, Math.PI * 2);
				ctx.fill();
				ctx.stroke();
			}
		} else {
			const mx = p1.x + (p2.x - p1.x) * t;
			const my = p1.y + (p2.y - p1.y) * t;
			ctx.fillStyle = '#fef08a';
			ctx.beginPath();
			ctx.arc(mx, my, 8.5 * s, 0, Math.PI * 2);
			ctx.fill();
		}
	} else if (fx === 'cod') {
		ctx.save();
		ctx.translate(p2.x, p2.y - 4 * s);
		ctx.rotate(ang);
		ctx.strokeStyle = '#38bdf8';
		ctx.lineWidth = 4.5 * s;
		ctx.beginPath();
		ctx.arc(0, 0, 24 * s, -1.2 + t * 0.6, 1.2 + t * 0.6);
		ctx.stroke();
		ctx.strokeStyle = '#bae6fd';
		ctx.lineWidth = 2.8 * s;
		ctx.beginPath();
		ctx.arc(-4 * s, 0, 16 * s, -1.0 + t * 0.8, 1.0 + t * 0.8);
		ctx.stroke();
		ctx.restore();
	} else if (fx === 'salmon') {
		// 4 iconic parallel high-pressure water jets + spray burst!
		const perpX = -Math.sin(ang);
		const perpY = Math.cos(ang);
		for (let k = -1.5; k <= 1.5; k += 1) {
			const offX = perpX * k * 5 * s;
			const offY = perpY * k * 5 * s;
			ctx.strokeStyle = k === -0.5 || k === 0.5 ? '#bae6fd' : '#0ea5e9';
			ctx.lineWidth = 3 * s;
			ctx.beginPath();
			ctx.moveTo(p1.x + offX, p1.y + offY);
			ctx.lineTo(p2.x + offX, p2.y + offY);
			ctx.stroke();
		}
		drawRadialBloom(ctx, p2.x, p2.y, 22 * s, '#38bdf8', 0.65 * (1 - t));
	} else if (fx === 'glare') {
		for (let k = -1; k <= 1; k++) {
			const kt = Math.max(0, Math.min(1, t * 1.3 - (k + 1) * 0.1));
			const gx = p1.x + (p2.x - p1.x) * kt + k * 8 * (1 - kt) * s;
			const gy = p1.y + (p2.y - p1.y) * kt - Math.sin(kt * Math.PI) * 18 * s;
			drawRadialBloom(ctx, gx, gy, 12 * s, '#bef264', 0.7);
			ctx.fillStyle = '#ecfccb';
			ctx.fillRect(gx - 7 * s, gy - 1.6 * s, 14 * s, 3.2 * s);
			ctx.fillRect(gx - 1.6 * s, gy - 7 * s, 3.2 * s, 14 * s);
		}
	} else if (fx === 'moobloom' || fx === 'moobloom_hit') {
		const center = fx === 'moobloom_hit' ? p2 : p1;
		const rad = (11 + t * 20) * s;
		ctx.fillStyle = '#fde047';
		ctx.strokeStyle = '#4ade80';
		ctx.lineWidth = 1.6 * s;
		for (let k = 0; k < 5; k++) {
			const a = (Math.PI * 2 * k) / 5 + t * 1.5;
			ctx.beginPath();
			ctx.ellipse(center.x + Math.cos(a) * rad * 0.55, center.y - 4 * s + Math.sin(a) * rad * 0.45, 6.5 * s, 3.8 * s, a, 0, Math.PI * 2);
			ctx.fill();
			ctx.stroke();
		}
	} else if (fx === 'ant') {
		ctx.strokeStyle = '#84cc16';
		ctx.lineWidth = 2.6 * s;
		ctx.beginPath();
		ctx.arc(p1.x, p1.y - 2 * s, 17 * s, 0, Math.PI * 2);
		ctx.stroke();
		const pinch = Math.sin(t * Math.PI) * 0.7;
		ctx.strokeStyle = '#bef264';
		ctx.lineWidth = 3.8 * s;
		ctx.beginPath();
		ctx.arc(p2.x, p2.y - 4 * s, 16 * s, Math.PI * 0.65 + pinch, Math.PI * 1.15);
		ctx.stroke();
		ctx.beginPath();
		ctx.arc(p2.x, p2.y - 4 * s, 16 * s, -Math.PI * 0.15, Math.PI * 0.35 - pinch);
		ctx.stroke();
	} else if (fx === 'duck') {
		ctx.lineWidth = 3 * s;
		for (let k = 0; k < 3; k++) {
			const rt = Math.max(0, t - k * 0.18);
			if (rt <= 0) continue;
			ctx.strokeStyle = k === 1 ? '#38bdf8' : '#2dd4bf';
			ctx.beginPath();
			ctx.arc(p2.x, p2.y, rt * 42 * s, 0, Math.PI * 2);
			ctx.stroke();
		}
	} else if (fx === 'rat') {
		ctx.fillStyle = 'rgba(74, 222, 128, 0.34)';
		ctx.beginPath();
		ctx.arc(p1.x, p1.y - 4 * s, 15 * (1 - t * 0.5) * s, 0, Math.PI * 2);
		ctx.fill();
		ctx.strokeStyle = '#fb7185';
		ctx.lineWidth = 3.8 * s;
		ctx.beginPath();
		ctx.moveTo(p2.x - 15 * s, p2.y - 15 * s);
		ctx.lineTo(p2.x + 15 * s, p2.y + 9 * s);
		ctx.stroke();
		ctx.strokeStyle = '#4ade80';
		ctx.beginPath();
		ctx.moveTo(p2.x + 15 * s, p2.y - 15 * s);
		ctx.lineTo(p2.x - 15 * s, p2.y + 9 * s);
		ctx.stroke();
	} else if (fx === 'vindicator') {
		ctx.strokeStyle = '#fb7185';
		ctx.lineWidth = 3.2 * s;
		ctx.beginPath();
		ctx.arc(p1.x, p1.y - 4 * s, (19 + t * 15) * s, 0, Math.PI * 2);
		ctx.stroke();
		ctx.save();
		ctx.translate(p1.x, p1.y - 14 * s);
		ctx.rotate(t * Math.PI * 4.5);
		ctx.fillStyle = '#e2e8f0';
		ctx.fillRect(-11 * s, -4.5 * s, 22 * s, 9 * s);
		ctx.fillStyle = '#78350f';
		ctx.fillRect(-1.8 * s, -11 * s, 3.6 * s, 22 * s);
		ctx.restore();
	} else if (fx === 'witch') {
		const mx = p1.x + (p2.x - p1.x) * t;
		const my = p1.y + (p2.y - p1.y) * t - Math.sin(t * Math.PI) * 30 * s;
		ctx.fillStyle = '#84cc16';
		ctx.strokeStyle = '#c084fc';
		ctx.lineWidth = 2.2 * s;
		ctx.beginPath();
		ctx.arc(mx, my, 7 * s, 0, Math.PI * 2);
		ctx.fill();
		ctx.stroke();
		if (t > 0.68) {
			ctx.strokeStyle = '#a3e635';
			ctx.lineWidth = 2.8 * s;
			ctx.beginPath();
			ctx.arc(p2.x, p2.y, (t - 0.68) * 90 * s, 0, Math.PI * 2);
			ctx.stroke();
		}
	} else if (fx === 'drowned') {
		const curX = p1.x + (p2.x - p1.x) * Math.min(1, t * 1.4);
		const curY = p1.y + (p2.y - p1.y) * Math.min(1, t * 1.4);
		ctx.save();
		ctx.translate(curX, curY);
		ctx.rotate(ang);
		ctx.strokeStyle = '#38bdf8';
		ctx.lineWidth = 3.2 * s;
		ctx.beginPath();
		ctx.moveTo(-20 * s, 0);
		ctx.lineTo(13 * s, 0);
		ctx.stroke();
		ctx.beginPath();
		ctx.moveTo(4 * s, -7.5 * s);
		ctx.lineTo(15 * s, -7.5 * s);
		ctx.moveTo(4 * s, 7.5 * s);
		ctx.lineTo(15 * s, 7.5 * s);
		ctx.moveTo(4 * s, -7.5 * s);
		ctx.lineTo(4 * s, 7.5 * s);
		ctx.stroke();
		ctx.restore();
	} else if (fx === 'stray') {
		const mx = p1.x + (p2.x - p1.x) * Math.min(1, t * 1.35);
		const my = p1.y + (p2.y - p1.y) * Math.min(1, t * 1.35);
		ctx.strokeStyle = '#67e8f9';
		ctx.lineWidth = 2.8 * s;
		for (let k = 0; k < 3; k++) {
			const a = (Math.PI / 3) * k + t * 2;
			ctx.beginPath();
			ctx.moveTo(mx - Math.cos(a) * 9 * s, my - Math.sin(a) * 9 * s);
			ctx.lineTo(mx + Math.cos(a) * 9 * s, my + Math.sin(a) * 9 * s);
			ctx.stroke();
		}
		ctx.beginPath();
		ctx.arc(p2.x, p2.y, t * 38 * s, 0, Math.PI * 2);
		ctx.stroke();
	} else if (fx === 'piglin') {
		const mx = p1.x + (p2.x - p1.x) * Math.min(1, t * 1.5);
		const my = p1.y + (p2.y - p1.y) * Math.min(1, t * 1.5);
		ctx.strokeStyle = '#f97316';
		ctx.lineWidth = 4.8 * s;
		ctx.beginPath();
		ctx.moveTo(p1.x, p1.y);
		ctx.lineTo(mx, my);
		ctx.stroke();
		ctx.fillStyle = '#fde047';
		ctx.beginPath();
		ctx.arc(mx, my, 5.5 * s, 0, Math.PI * 2);
		ctx.fill();
	} else if (fx === 'zombified_piglin') {
		const mx = p1.x + (p2.x - p1.x) * t;
		const my = p1.y + (p2.y - p1.y) * t - Math.sin(t * Math.PI) * 14 * s;
		ctx.save();
		ctx.translate(mx, my);
		ctx.rotate(t * Math.PI * 6);
		ctx.fillStyle = '#fbbf24';
		ctx.fillRect(-11 * s, -2.8 * s, 22 * s, 5.6 * s);
		ctx.fillStyle = '#78350f';
		ctx.fillRect(-11 * s, -5.5 * s, 4.5 * s, 11 * s);
		ctx.restore();
	} else if (fx === 'bat') {
		ctx.strokeStyle = '#2dd4bf';
		ctx.lineWidth = 3.2 * s;
		for (let k = 0; k < 3; k++) {
			const frac = Math.max(0.15, Math.min(1, t * 1.15 - k * 0.16));
			const ax = p1.x + (p2.x - p1.x) * frac;
			const ay = p1.y + (p2.y - p1.y) * frac;
			ctx.beginPath();
			ctx.arc(ax, ay, (11 + k * 6.5) * s, ang - 0.9, ang + 0.9);
			ctx.stroke();
		}
	} else if (fx === 'copper_golem') {
		drawLightning2D(ctx, p1.x, p1.y, p2.x, p2.y, '#f59e0b', s);
		ctx.strokeStyle = '#2dd4bf';
		ctx.lineWidth = 2.4 * s;
		ctx.beginPath();
		ctx.arc(p2.x, p2.y, 18 * t * s, 0, Math.PI * 2);
		ctx.stroke();
	} else if (fx === 'creeper_2') {
		for (let k = 0; k < 3; k++) {
			const a = t * 5 + (Math.PI * 2 * k) / 3;
			ctx.fillStyle = k === 0 ? '#ef4444' : '#22c55e';
			ctx.beginPath();
			ctx.arc(p1.x + Math.cos(a) * 22 * s, p1.y - 4 * s + Math.sin(a) * 14 * s, 5.5 * s, 0, Math.PI * 2);
			ctx.fill();
		}
	} else if (fx === 'wolf' || fx === 'wolf_howl') {
		ctx.strokeStyle = '#fb7185';
		ctx.lineWidth = 3.8 * s;
		ctx.beginPath();
		ctx.moveTo(p2.x - 11 * s, p2.y - 13 * s);
		ctx.lineTo(p2.x + 9 * s, p2.y + 9 * s);
		ctx.stroke();
		ctx.beginPath();
		ctx.moveTo(p2.x - 2 * s, p2.y - 15 * s);
		ctx.lineTo(p2.x + 15 * s, p2.y + 5 * s);
		ctx.stroke();
		if (fx === 'wolf_howl') {
			ctx.strokeStyle = '#fda4af';
			ctx.lineWidth = 3.2 * s;
			ctx.beginPath();
			ctx.arc(p1.x, p1.y, t * 52 * s, 0, Math.PI * 2);
			ctx.stroke();
		}
	} else if (fx === 'ocelot') {
		ctx.strokeStyle = '#fbbf24';
		ctx.lineWidth = 3.2 * s;
		for (let k = -1; k <= 2; k++) {
			ctx.beginPath();
			ctx.arc(p1.x, p1.y - 4 * s, (21 + k * 3.5) * s, ang - 0.65, ang + 0.65);
			ctx.stroke();
		}
	} else if (fx === 'rabbit') {
		const mx = p1.x + (p2.x - p1.x) * t;
		const my = p1.y + (p2.y - p1.y) * t - Math.sin(t * Math.PI) * 12 * s;
		ctx.save();
		ctx.translate(mx, my);
		ctx.rotate(t * Math.PI * 5);
		ctx.fillStyle = '#f97316';
		ctx.beginPath();
		ctx.moveTo(10 * s, 0);
		ctx.lineTo(-6.5 * s, -4.5 * s);
		ctx.lineTo(-6.5 * s, 4.5 * s);
		ctx.closePath();
		ctx.fill();
		ctx.fillStyle = '#4ade80';
		ctx.fillRect(-11 * s, -2.8 * s, 5.5 * s, 5.6 * s);
		ctx.restore();
	} else if (fx === 'armadillo') {
		ctx.strokeStyle = '#eab308';
		ctx.fillStyle = 'rgba(234, 179, 8, 0.28)';
		ctx.lineWidth = 3.2 * s;
		ctx.beginPath();
		ctx.arc(p1.x, p1.y - 2 * s, 20 * s, 0, Math.PI * 2);
		ctx.fill();
		ctx.stroke();
		ctx.beginPath();
		ctx.arc(p1.x, p1.y - 2 * s, 12 * s, -Math.PI * 0.2, Math.PI * 1.2);
		ctx.stroke();
	} else if (fx === 'tropical_fish') {
		const cols = ['#f472b6', '#fb923c', '#38bdf8'];
		for (let k = 0; k < 3; k++) {
			const bt = Math.max(0, Math.min(1, t * 1.25 - k * 0.14));
			ctx.fillStyle = cols[k];
			ctx.beginPath();
			ctx.arc(p1.x + (p2.x - p1.x) * bt, p1.y + (p2.y - p1.y) * bt - Math.sin(bt * Math.PI) * 14 * s, 5 * s, 0, Math.PI * 2);
			ctx.fill();
		}
	} else if (fx === 'squid') {
		ctx.fillStyle = 'rgba(88, 28, 135, 0.68)';
		ctx.strokeStyle = '#c084fc';
		ctx.lineWidth = 2.2 * s;
		for (let k = 0; k < 5; k++) {
			const a = (Math.PI * 2 * k) / 5;
			ctx.beginPath();
			ctx.arc(p2.x + Math.cos(a) * t * 20 * s, p2.y + Math.sin(a) * t * 14 * s, 6 * s, 0, Math.PI * 2);
			ctx.fill();
		}
	} else if (fx === 'spider') {
		const r = 40 * Math.min(1, t * 1.4) * s;
		ctx.strokeStyle = '#e2e8f0';
		ctx.lineWidth = 2 * s;
		for (let k = 0; k < 6; k++) {
			const a = (Math.PI * k) / 3;
			ctx.beginPath();
			ctx.moveTo(p2.x, p2.y);
			ctx.lineTo(p2.x + Math.cos(a) * r, p2.y + Math.sin(a) * r * 0.72);
			ctx.stroke();
		}
		ctx.beginPath();
		ctx.ellipse(p2.x, p2.y, r * 0.6, r * 0.43, 0, 0, Math.PI * 2);
		ctx.stroke();
		ctx.beginPath();
		ctx.ellipse(p2.x, p2.y, r, r * 0.72, 0, 0, Math.PI * 2);
		ctx.stroke();
	} else if (fx === 'cleric') {
		ctx.fillStyle = 'rgba(254, 240, 138, 0.36)';
		ctx.fillRect(p2.x - 11 * s, p2.y - 74 * (1 - t * 0.3) * s, 22 * s, 74 * s);
		ctx.strokeStyle = '#fef08a';
		ctx.lineWidth = 3.2 * s;
		ctx.beginPath();
		ctx.arc(p2.x, p2.y, 20 * t * s, 0, Math.PI * 2);
		ctx.stroke();
	} else if (fx === 'armorer') {
		ctx.fillStyle = '#fbbf24';
		ctx.fillRect(p1.x - 17 * s, p1.y - 11 * s, 6.5 * s, 15 * s);
		ctx.fillRect(p1.x + 10.5 * s, p1.y - 11 * s, 6.5 * s, 15 * s);
		ctx.strokeStyle = '#f59e0b';
		ctx.lineWidth = 3 * s;
		ctx.beginPath();
		ctx.arc(p2.x, p2.y, 22 * t * s, 0, Math.PI * 2);
		ctx.stroke();
	} else if (fx === 'pufferfish') {
		const r = (15 + t * 35) * s;
		ctx.strokeStyle = '#4ade80';
		ctx.lineWidth = 3.4 * s;
		for (let k = 0; k < 8; k++) {
			const a = (Math.PI * k) / 4;
			ctx.beginPath();
			ctx.moveTo(p1.x + Math.cos(a) * 10 * s, p1.y + Math.sin(a) * 8 * s);
			ctx.lineTo(p1.x + Math.cos(a) * r, p1.y + Math.sin(a) * r * 0.78);
			ctx.stroke();
		}
	} else if (fx === 'mooshroom') {
		ctx.strokeStyle = '#fb7185';
		ctx.lineWidth = 3.2 * s;
		ctx.beginPath();
		ctx.arc(p1.x, p1.y - 2 * s, (17 + t * 24) * s, 0, Math.PI * 2);
		ctx.stroke();
		ctx.fillStyle = '#ef4444';
		ctx.beginPath();
		ctx.arc(p1.x, p1.y - (15 + t * 14) * s, 9 * s, Math.PI, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = '#ffffff';
		ctx.fillRect(p1.x - 2.2 * s, p1.y - (15 + t * 14) * s, 4.4 * s, 6.5 * s);
	} else if (fx === 'tuff_golem') {
		ctx.strokeStyle = '#94a3b8';
		ctx.lineWidth = 4 * s;
		ctx.strokeRect(p2.x - 16 * s, p2.y - 11 * s, 32 * s, 20 * s);
		ctx.strokeStyle = '#fbbf24';
		ctx.lineWidth = 2.2 * s;
		ctx.beginPath();
		ctx.moveTo(p1.x, p1.y);
		ctx.lineTo(p2.x, p2.y);
		ctx.stroke();
	} else if (fx === 'penguin') {
		ctx.strokeStyle = '#67e8f9';
		ctx.lineWidth = 7.5 * (1 - t) * s;
		ctx.beginPath();
		ctx.moveTo(p1.x, p1.y);
		ctx.lineTo(p2.x, p2.y);
		ctx.stroke();
		ctx.strokeStyle = '#bae6fd';
		ctx.lineWidth = 2.8 * s;
		ctx.beginPath();
		ctx.arc(p2.x, p2.y, t * 38 * s, 0, Math.PI * 2);
		ctx.stroke();
	} else if (fx === 'rascal') {
		ctx.strokeStyle = '#f5c451';
		ctx.lineWidth = 4.2 * s;
		ctx.beginPath();
		ctx.arc(p2.x, p2.y - 4 * s, 20 * s, ang - 1.1, ang + 1.1);
		ctx.stroke();
		ctx.fillStyle = '#4ade80';
		ctx.beginPath();
		ctx.arc(p1.x, p1.y - (14 + t * 15) * s, 4.5 * s, 0, Math.PI * 2);
		ctx.fill();
	} else if (fx === 'boar') {
		ctx.strokeStyle = '#f8fafc';
		ctx.lineWidth = 4.2 * s;
		ctx.beginPath();
		ctx.arc(p1.x - 11 * s, p1.y, 20 * s, -Math.PI * 0.7, Math.PI * 0.1);
		ctx.stroke();
		ctx.beginPath();
		ctx.arc(p1.x + 11 * s, p1.y, 20 * s, Math.PI * 0.9, Math.PI * 1.7);
		ctx.stroke();
		ctx.strokeStyle = '#fb7185';
		ctx.lineWidth = 2.8 * s;
		ctx.beginPath();
		ctx.arc(p1.x, p1.y, t * 48 * s, 0, Math.PI * 2);
		ctx.stroke();
	} else if (fx === 'crab' || fx === 'crab_slam') {
		ctx.strokeStyle = fx === 'crab_slam' ? '#f97316' : '#38bdf8';
		ctx.lineWidth = (fx === 'crab_slam' ? 4.8 : 3.2) * s;
		const tgt = fx === 'crab_slam' ? p2 : p1;
		ctx.beginPath();
		ctx.arc(tgt.x, tgt.y - 4 * s, 20 * s, Math.PI * 0.55, Math.PI * 1.25);
		ctx.stroke();
		ctx.beginPath();
		ctx.arc(tgt.x, tgt.y - 4 * s, 20 * s, -Math.PI * 0.25, Math.PI * 0.45);
		ctx.stroke();
	} else if (fx === 'firefly') {
		for (let k = 0; k < 5; k++) {
			const ft = (t + k * 0.2) % 1;
			const fxX = p1.x + (p2.x - p1.x) * ft + Math.sin(ft * 12 + k) * 10 * s;
			const fxY = p1.y + (p2.y - p1.y) * ft + Math.cos(ft * 10 + k) * 8 * s - 6 * s;
			ctx.fillStyle = k % 2 === 0 ? '#fef08a' : '#4ade80';
			ctx.beginPath();
			ctx.arc(fxX, fxY, 4.2 * s, 0, Math.PI * 2);
			ctx.fill();
		}
	} else if (fx === 'jellyfish_ad' || fx === 'jellyfish_ap') {
		if (fx === 'jellyfish_ad') {
			ctx.strokeStyle = '#67e8f9';
			ctx.lineWidth = 3.8 * s;
			ctx.beginPath();
			ctx.moveTo(p1.x, p1.y);
			ctx.quadraticCurveTo((p1.x + p2.x) / 2, p1.y - 26 * s, p2.x, p2.y);
			ctx.stroke();
			ctx.beginPath();
			ctx.arc(p2.x, p2.y, t * 36 * s, 0, Math.PI * 2);
			ctx.stroke();
		} else {
			ctx.fillStyle = 'rgba(56, 189, 248, 0.45)';
			ctx.strokeStyle = '#c084fc';
			ctx.lineWidth = 2.8 * s;
			ctx.beginPath();
			ctx.arc(p2.x, p2.y - 11 * s, 15 * s, Math.PI, Math.PI * 2);
			ctx.fill();
			ctx.stroke();
			for (const tx of [-8, 0, 8]) {
				ctx.beginPath();
				ctx.moveTo(p2.x + tx * s, p2.y - 11 * s);
				ctx.lineTo(p2.x + (tx + Math.sin(t * 10 + tx) * 4) * s, p2.y + 9 * s);
				ctx.stroke();
			}
		}
	} else if (fx === 'longn') {
		const ax = p1.x + (p2.x - p1.x) * Math.min(1, t * 1.6);
		const ay = p1.y + (p2.y - p1.y) * Math.min(1, t * 1.6);
		ctx.strokeStyle = '#fde047';
		ctx.lineWidth = 3.4 * s;
		ctx.beginPath();
		ctx.moveTo(ax - Math.cos(ang) * 20 * s, ay - Math.sin(ang) * 20 * s);
		ctx.lineTo(ax, ay);
		ctx.stroke();
		ctx.fillStyle = '#ffffff';
		ctx.beginPath();
		ctx.arc(ax, ay, 3.5 * s, 0, Math.PI * 2);
		ctx.fill();
	} else if (fx === 'evoker') {
		for (let k = 1; k <= 5; k++) {
			const kt = k / 5;
			const fxX = p1.x + (p2.x - p1.x) * kt;
			const fxY = p1.y + (p2.y - p1.y) * kt;
			const appear = Math.max(0, Math.min(1, (t * 1.5 - kt * 0.45) * 3));
			if (appear <= 0) continue;
			ctx.fillStyle = '#e2e8f0';
			ctx.strokeStyle = '#c084fc';
			ctx.lineWidth = 1.8 * s;
			ctx.beginPath();
			ctx.moveTo(fxX - 5.5 * s, fxY);
			ctx.lineTo(fxX, fxY - 20 * appear * s);
			ctx.lineTo(fxX + 5.5 * s, fxY);
			ctx.closePath();
			ctx.fill();
			ctx.stroke();
		}
	} else if (fx === 'bogged') {
		const mx = p1.x + (p2.x - p1.x) * Math.min(1, t * 1.5);
		const my = p1.y + (p2.y - p1.y) * Math.min(1, t * 1.5);
		ctx.strokeStyle = '#4ade80';
		ctx.lineWidth = 3.2 * s;
		ctx.beginPath();
		ctx.moveTo(p1.x, p1.y);
		ctx.lineTo(mx, my);
		ctx.stroke();
		ctx.fillStyle = 'rgba(74, 222, 128, 0.36)';
		ctx.beginPath();
		ctx.arc(p2.x, p2.y, 20 * t * s, 0, Math.PI * 2);
		ctx.fill();
	} else if (fx === 'parched') {
		const mx = p1.x + (p2.x - p1.x) * Math.min(1, t * 1.5);
		const my = p1.y + (p2.y - p1.y) * Math.min(1, t * 1.5);
		ctx.strokeStyle = '#eab308';
		ctx.lineWidth = 3.6 * s;
		ctx.beginPath();
		ctx.moveTo(p1.x, p1.y);
		ctx.lineTo(mx, my);
		ctx.stroke();
		const h = 42 * Math.sin(t * Math.PI) * s;
		ctx.fillStyle = 'rgba(234, 179, 8, 0.48)';
		ctx.fillRect(p2.x - 11 * s, p2.y - h, 22 * s, h);
	} else if (fx === 'hoglin') {
		ctx.strokeStyle = '#f97316';
		ctx.lineWidth = 3.4 * s;
		for (let k = 0; k < 3; k++) {
			const a = t * 5 + (Math.PI * 2 * k) / 3;
			ctx.beginPath();
			ctx.arc(p1.x, p1.y - 2 * s, (19 + k * 4.5) * s, a, a + 1.2);
			ctx.stroke();
		}
	} else if (fx === 'bee') {
		ctx.strokeStyle = '#fde047';
		ctx.lineWidth = 3.2 * s;
		for (let k = -1; k <= 1; k++) {
			const a = ang + k * 0.35;
			ctx.beginPath();
			ctx.moveTo(p1.x, p1.y);
			ctx.lineTo(p1.x + Math.cos(a) * 48 * Math.min(1, t * 1.4) * s, p1.y + Math.sin(a) * 48 * Math.min(1, t * 1.4) * s);
			ctx.stroke();
		}
	} else if (fx === 'phantom') {
		ctx.strokeStyle = '#818cf8';
		ctx.lineWidth = 4.2 * s;
		ctx.beginPath();
		ctx.arc(p2.x - 13 * s, p2.y - 9 * s, 22 * s, -Math.PI * 0.85, Math.PI * 0.15);
		ctx.stroke();
		ctx.beginPath();
		ctx.arc(p2.x + 13 * s, p2.y - 9 * s, 22 * s, Math.PI * 0.85, Math.PI * 1.85);
		ctx.stroke();
	} else if (fx === 'shulker') {
		const mx = p1.x + (p2.x - p1.x) * t;
		const my = p1.y + (p2.y - p1.y) * t - Math.sin(t * Math.PI) * 20 * s;
		ctx.save();
		ctx.translate(mx, my);
		ctx.rotate(t * Math.PI * 4);
		ctx.fillStyle = '#c084fc';
		ctx.strokeStyle = '#ffffff';
		ctx.lineWidth = 1.8 * s;
		ctx.fillRect(-5.5 * s, -5.5 * s, 11 * s, 11 * s);
		ctx.strokeRect(-5.5 * s, -5.5 * s, 11 * s, 11 * s);
		ctx.restore();
	} else if (fx === 'guardian') {
		ctx.strokeStyle = t < 0.5 ? '#2dd4bf' : '#f59e0b';
		ctx.lineWidth = (3.8 + Math.sin(t * 18) * 1.6) * s;
		ctx.beginPath();
		ctx.moveTo(p1.x, p1.y - 6 * s);
		ctx.lineTo(p2.x, p2.y - 4 * s);
		ctx.stroke();
		ctx.strokeRect(p2.x - 11 * s, p2.y - 15 * s, 22 * s, 22 * s);
	} else if (fx === 'wither_skeleton' || fx === 'wither_skeleton_4') {
		const isFour = fx === 'wither_skeleton_4';
		const cnt = isFour ? 4 : 3;
		for (let k = 0; k < cnt; k++) {
			const a = t * 5 + (Math.PI * 2 * k) / cnt;
			const sx = p1.x + Math.cos(a) * 25 * s;
			const sy = p1.y - 4 * s + Math.sin(a) * 16 * s;
			ctx.save();
			ctx.translate(sx, sy);
			ctx.rotate(a + Math.PI / 2);
			ctx.fillStyle = isFour ? '#312e81' : '#1e293b';
			ctx.strokeStyle = isFour ? '#c084fc' : '#fb7185';
			ctx.lineWidth = (isFour ? 2.5 : 2) * s;
			ctx.fillRect(-11 * s, -3.2 * s, 22 * s, 6.4 * s);
			ctx.strokeRect(-11 * s, -3.2 * s, 22 * s, 6.4 * s);
			ctx.restore();
		}
		if (isFour) {
			ctx.strokeStyle = '#a855f7';
			ctx.lineWidth = 2.8 * s;
			ctx.beginPath();
			ctx.arc(p2.x, p2.y, t * 46 * s, 0, Math.PI * 2);
			ctx.stroke();
		}
	} else if (fx === 'happy_ghast') {
		ctx.strokeStyle = '#2dd4bf';
		ctx.fillStyle = 'rgba(45, 212, 191, 0.22)';
		ctx.lineWidth = 3.2 * s;
		ctx.beginPath();
		ctx.arc(p2.x, p2.y, (14 + t * 48) * s, 0, Math.PI * 2);
		ctx.fill();
		ctx.stroke();
	} else if (fx === 'strider') {
		ctx.fillStyle = 'rgba(249, 115, 22, 0.36)';
		ctx.strokeStyle = '#ef4444';
		ctx.lineWidth = 2.8 * s;
		ctx.beginPath();
		ctx.ellipse(p2.x, p2.y, 42 * t * s, 28 * t * s, 0, 0, Math.PI * 2);
		ctx.fill();
		ctx.stroke();
	} else if (fx === 'creeper_3') {
		for (let k = 0; k < 4; k++) {
			const a = t * 4.5 + (Math.PI * k) / 2;
			const ox = p1.x + Math.cos(a) * 22 * s;
			const oy = p1.y - 4 * s + Math.sin(a) * 15 * s;
			ctx.fillStyle = '#ef4444';
			ctx.fillRect(ox - 4.5 * s, oy - 4.5 * s, 9 * s, 9 * s);
			ctx.fillStyle = '#ffffff';
			ctx.fillRect(ox - 4.5 * s, oy - 1.2 * s, 9 * s, 2.4 * s);
		}
	} else if (fx === 'turtle') {
		ctx.fillStyle = 'rgba(52, 211, 153, 0.32)';
		ctx.strokeStyle = '#34d399';
		ctx.lineWidth = 3.2 * s;
		ctx.beginPath();
		ctx.arc(p1.x, p1.y + 4 * s, 24 * s, Math.PI, Math.PI * 2);
		ctx.closePath();
		ctx.fill();
		ctx.stroke();
	} else if (fx === 'camel' || fx === 'camel_stomp') {
		if (fx === 'camel') {
			ctx.fillStyle = 'rgba(234, 179, 8, 0.45)';
			ctx.beginPath();
			ctx.moveTo(p1.x, p1.y);
			ctx.arc(p1.x, p1.y, Math.hypot(p2.x - p1.x, p2.y - p1.y) * Math.min(1, t * 1.4), ang - 0.32, ang + 0.32);
			ctx.closePath();
			ctx.fill();
		} else {
			ctx.strokeStyle = '#f59e0b';
			ctx.lineWidth = 4.2 * s;
			ctx.beginPath();
			ctx.arc(p1.x, p1.y, t * 56 * s, 0, Math.PI * 2);
			ctx.stroke();
		}
	} else if (fx === 'panda') {
		ctx.strokeStyle = '#f8fafc';
		ctx.lineWidth = 3.8 * s;
		ctx.beginPath();
		ctx.arc(p1.x, p1.y - 2 * s, 20 * s, 0, Math.PI);
		ctx.stroke();
		ctx.strokeStyle = '#4ade80';
		ctx.lineWidth = 3.2 * s;
		ctx.beginPath();
		ctx.arc(p2.x, p2.y, t * 44 * s, 0, Math.PI * 2);
		ctx.stroke();
	} else if (fx === 'glow_squid') {
		ctx.strokeStyle = '#2dd4bf';
		ctx.lineWidth = 4.4 * (1 - t * 0.4) * s;
		ctx.beginPath();
		ctx.moveTo(p1.x, p1.y);
		ctx.lineTo(p2.x, p2.y);
		ctx.stroke();
		drawRadialBloom(ctx, p2.x, p2.y - 4 * s, 20 * s, '#67e8f9', 0.72);
	} else if (fx === 'dolphin') {
		ctx.strokeStyle = '#38bdf8';
		ctx.lineWidth = 3.2 * s;
		ctx.beginPath();
		ctx.arc(p1.x, p1.y, (13 + t * 42) * s, 0, Math.PI * 2);
		ctx.stroke();
		ctx.beginPath();
		ctx.arc(p1.x, p1.y - 6 * s, 18 * s, Math.PI, Math.PI * 2);
		ctx.stroke();
	} else if (fx === 'cave_spider') {
		ctx.strokeStyle = '#4ade80';
		ctx.lineWidth = 3 * s;
		ctx.beginPath();
		ctx.moveTo(p1.x, p1.y);
		ctx.lineTo(p2.x, p2.y);
		ctx.stroke();
		ctx.fillStyle = '#bef264';
		ctx.beginPath();
		ctx.arc(p2.x, p2.y, 5.5 * s, 0, Math.PI * 2);
		ctx.fill();
	} else if (fx === 'librarian') {
		ctx.strokeStyle = '#c084fc';
		ctx.lineWidth = 2.8 * s;
		ctx.beginPath();
		ctx.arc(p2.x, p2.y, t * 42 * s, 0, Math.PI * 2);
		ctx.stroke();
		ctx.font = `700 ${Math.round(15 * s)}px "Be Vietnam Pro", sans-serif`;
		ctx.textAlign = 'center';
		ctx.fillStyle = '#e879f9';
		ctx.fillText('✦ ❖ ✦', p2.x, p2.y - (10 + t * 20) * s);
	} else if (fx === 'iceologer') {
		const cy = p2.y - (30 - Math.sin(t * Math.PI) * 16) * s;
		ctx.fillStyle = '#38bdf8';
		ctx.strokeStyle = '#ffffff';
		ctx.lineWidth = 2.2 * s;
		ctx.fillRect(p2.x - 13 * s, cy - 11 * s, 26 * s, 18 * s);
		ctx.strokeRect(p2.x - 13 * s, cy - 11 * s, 26 * s, 18 * s);
		ctx.strokeStyle = '#bae6fd';
		ctx.beginPath();
		ctx.ellipse(p2.x, p2.y, 42 * t * s, 28 * t * s, 0, 0, Math.PI * 2);
		ctx.stroke();
	} else if (fx === 'mauler') {
		ctx.strokeStyle = '#eab308';
		ctx.lineWidth = 3.4 * s;
		ctx.beginPath();
		ctx.arc(p1.x, p1.y - 4 * s, 22 * s, Math.PI * 0.7, Math.PI * 1.3);
		ctx.stroke();
		ctx.beginPath();
		ctx.arc(p1.x, p1.y - 4 * s, 22 * s, -Math.PI * 0.3, Math.PI * 0.3);
		ctx.stroke();
	} else if (fx === 'desert_scorpion') {
		ctx.strokeStyle = '#4ade80';
		ctx.lineWidth = 3.8 * s;
		ctx.beginPath();
		ctx.moveTo(p1.x, p1.y);
		ctx.quadraticCurveTo((p1.x + p2.x) / 2, Math.min(p1.y, p2.y) - 46 * s, p2.x, p2.y);
		ctx.stroke();
		ctx.fillStyle = 'rgba(234, 179, 8, 0.30)';
		ctx.strokeStyle = '#eab308';
		ctx.lineWidth = 2.2 * s;
		ctx.beginPath();
		ctx.ellipse(p2.x, p2.y, 52 * t * s, 34 * t * s, 0, 0, Math.PI * 2);
		ctx.fill();
		ctx.stroke();
	} else if (fx === 'dragonfly') {
		ctx.strokeStyle = '#38bdf8';
		ctx.fillStyle = 'rgba(56, 189, 248, 0.32)';
		ctx.lineWidth = 2.2 * s;
		ctx.beginPath();
		ctx.moveTo(p1.x, p1.y);
		ctx.lineTo(p2.x, p2.y);
		ctx.stroke();
		for (const wx of [-1, 1]) {
			for (const wy of [-8, 2]) {
				ctx.beginPath();
				ctx.ellipse(p2.x + wx * 13 * s, p2.y + wy * s, 11 * s, 4 * s, wx * wy * 0.04, 0, Math.PI * 2);
				ctx.fill();
				ctx.stroke();
			}
		}
	} else if (fx === 'capybara') {
		ctx.strokeStyle = '#38bdf8';
		ctx.lineWidth = 3.2 * s;
		ctx.beginPath();
		ctx.ellipse(p1.x, p1.y + 4 * s, 30 * s, 19 * s, 0, 0, Math.PI * 2);
		ctx.stroke();
		ctx.fillStyle = '#fb923c';
		ctx.beginPath();
		ctx.arc(p1.x + Math.cos(t * 5) * 15 * s, p1.y - (12 + t * 12) * s, 5 * s, 0, Math.PI * 2);
		ctx.fill();
	} else if (fx === 'tiger') {
		ctx.strokeStyle = '#f59e0b';
		ctx.lineWidth = 3.8 * s;
		ctx.beginPath();
		ctx.moveTo(p1.x, p1.y);
		ctx.lineTo(p2.x, p2.y);
		ctx.stroke();
		ctx.strokeStyle = '#fb7185';
		ctx.lineWidth = 3.4 * s;
		ctx.beginPath();
		ctx.moveTo(p2.x - 13 * s, p2.y - 13 * s);
		ctx.lineTo(p2.x + 13 * s, p2.y + 11 * s);
		ctx.stroke();
		ctx.beginPath();
		ctx.moveTo(p2.x - 4 * s, p2.y - 15 * s);
		ctx.lineTo(p2.x + 17 * s, p2.y + 5 * s);
		ctx.stroke();
	} else if (fx === 'entity303') {
		const ph = 70 * (1 - t * 0.35) * s;
		ctx.fillStyle = 'rgba(239, 68, 68, 0.40)';
		ctx.strokeStyle = '#f97316';
		ctx.lineWidth = 3 * s;
		ctx.fillRect(p2.x - 17 * s, p2.y - ph, 34 * s, ph);
		ctx.strokeRect(p2.x - 17 * s, p2.y - ph, 34 * s, ph);
		ctx.strokeStyle = '#ef4444';
		ctx.beginPath();
		ctx.arc(p2.x, p2.y, t * 52 * s, 0, Math.PI * 2);
		ctx.stroke();
		ctx.fillStyle = '#fecaca';
		ctx.fillRect(p2.x - 11 * s, p2.y - ph + 10 * s, 6.5 * s, 4.5 * s);
		ctx.fillRect(p2.x + 4.5 * s, p2.y - ph + 10 * s, 6.5 * s, 4.5 * s);
		ctx.fillStyle = '#ffffff';
		ctx.fillRect(p2.x - 3.2 * s, p2.y - ph - 11 * s, 6.4 * s, 19 * s);
		ctx.fillRect(p2.x - 9.5 * s, p2.y - ph - 4.5 * s, 19 * s, 5.5 * s);
	} else if (fx === 'golden_eden') {
		const rad = (18 + t * 58) * s;
		drawRadialBloom(ctx, p2.x, p2.y, rad, '#fde047', 0.45 * (1 - t));
		ctx.fillStyle = 'rgba(253, 224, 71, 0.28)';
		ctx.strokeStyle = '#fde047';
		ctx.lineWidth = 3.8 * s;
		ctx.beginPath();
		ctx.arc(p2.x, p2.y, rad, 0, Math.PI * 2);
		ctx.fill();
		ctx.stroke();
		for (let k = 0; k < 8; k++) {
			const a = (Math.PI * k) / 4 + t;
			ctx.beginPath();
			ctx.moveTo(p2.x, p2.y);
			ctx.lineTo(p2.x + Math.cos(a) * rad, p2.y + Math.sin(a) * rad);
			ctx.stroke();
		}
	} else if (fx === 'ravager' || fx === 'ravager_blast') {
		if (fx === 'ravager') {
			ctx.fillStyle = 'rgba(148, 163, 184, 0.36)';
			ctx.strokeStyle = '#eab308';
			ctx.lineWidth = 3.8 * s;
			ctx.beginPath();
			ctx.arc(p1.x, p1.y, 26 * s, 0, Math.PI * 2);
			ctx.fill();
			ctx.stroke();
		} else {
			ctx.strokeStyle = '#a855f7';
			ctx.fillStyle = 'rgba(168, 85, 247, 0.26)';
			ctx.lineWidth = 4.2 * s;
			ctx.beginPath();
			ctx.arc(p1.x, p1.y, (19 + t * 62) * s, 0, Math.PI * 2);
			ctx.fill();
			ctx.stroke();
		}
	} else if (fx === 'piglin_brute') {
		ctx.strokeStyle = '#f5c451';
		ctx.lineWidth = 3.8 * s;
		ctx.beginPath();
		ctx.arc(p1.x, p1.y, 26 * s, t * 4, t * 4 + Math.PI * 1.4);
		ctx.stroke();
		ctx.fillStyle = '#fb923c';
		ctx.beginPath();
		ctx.arc(p1.x + Math.cos(t * 6) * 26 * s, p1.y + Math.sin(t * 6) * 17 * s, 6.5 * s, 0, Math.PI * 2);
		ctx.fill();
	} else if (fx === 'zoglin') {
		ctx.strokeStyle = '#f97316';
		ctx.lineWidth = 3.8 * s;
		for (let k = 0; k < 6; k++) {
			const a = (Math.PI * k) / 3 + t;
			ctx.beginPath();
			ctx.moveTo(p1.x + Math.cos(a) * 11 * s, p1.y + Math.sin(a) * 9 * s);
			ctx.lineTo(p1.x + Math.cos(a) * 35 * s, p1.y + Math.sin(a) * 26 * s);
			ctx.stroke();
		}
	} else if (fx === 'slime') {
		const sy = p2.y - Math.sin(t * Math.PI) * 34 * s;
		const sz = (17 + Math.sin(t * Math.PI) * 6.5) * s;
		ctx.fillStyle = 'rgba(74, 222, 128, 0.48)';
		ctx.strokeStyle = '#4ade80';
		ctx.lineWidth = 2.8 * s;
		ctx.fillRect(p2.x - sz, sy - sz * 0.8, sz * 2, sz * 1.6);
		ctx.strokeRect(p2.x - sz, sy - sz * 0.8, sz * 2, sz * 1.6);
	} else if (fx === 'snow_golem') {
		for (let k = 0; k < 5; k++) {
			const bt = Math.max(0, Math.min(1, t * 1.4 - k * 0.1));
			const sx = p1.x + (p2.x - p1.x) * bt + (k - 2) * 5.5 * (1 - bt) * s;
			const sy = p1.y + (p2.y - p1.y) * bt - Math.sin(bt * Math.PI) * 15 * s;
			ctx.fillStyle = '#ffffff';
			ctx.beginPath();
			ctx.arc(sx, sy, 5 * s, 0, Math.PI * 2);
			ctx.fill();
		}
	} else if (fx === 'weaponsmith') {
		ctx.strokeStyle = '#fbbf24';
		ctx.fillStyle = 'rgba(251, 191, 36, 0.28)';
		ctx.lineWidth = 3.8 * s;
		ctx.fillRect(p1.x - 15 * s, p1.y - 6.5 * s, 30 * s, 13 * s);
		ctx.strokeRect(p1.x - 15 * s, p1.y - 6.5 * s, 30 * s, 13 * s);
		ctx.beginPath();
		ctx.arc(p1.x, p1.y, (19 + t * 24) * s, 0, Math.PI * 2);
		ctx.stroke();
	} else if (fx === 'vex') {
		ctx.strokeStyle = '#c084fc';
		ctx.lineWidth = 5.5 * (1 - t * 0.5) * s;
		ctx.beginPath();
		ctx.moveTo(p1.x, p1.y);
		ctx.lineTo(p2.x, p2.y);
		ctx.stroke();
		ctx.strokeStyle = '#67e8f9';
		ctx.lineWidth = 2.8 * s;
		ctx.beginPath();
		ctx.moveTo(p1.x, p1.y - 9 * s);
		ctx.lineTo(p2.x, p2.y - 9 * s);
		ctx.stroke();
	} else if (fx === 'allay') {
		const cols = ['#38bdf8', '#4ade80', '#f472b6', '#fde047'];
		ctx.font = `700 ${Math.round(16 * s)}px "Be Vietnam Pro", sans-serif`;
		ctx.textAlign = 'center';
		for (let k = 0; k < 6; k++) {
			ctx.fillStyle = cols[k % cols.length];
			const rx = p2.x + Math.cos(k * 1.1) * 28 * s;
			const ry = p2.y - 48 * (1 - t) * s + Math.sin(k * 1.4) * 15 * s;
			ctx.fillText(k % 2 === 0 ? '♦' : '♪', rx, ry);
		}
	} else if (fx === 'enderman_rage' || fx === 'enderman') {
		if (fx === 'enderman_rage') {
			ctx.strokeStyle = '#a855f7';
			ctx.lineWidth = 4.2 * s;
			ctx.beginPath();
			ctx.arc(p1.x, p1.y, t * 48 * s, 0, Math.PI * 2);
			ctx.stroke();
			ctx.fillStyle = '#e879f9';
			ctx.beginPath();
			ctx.ellipse(p1.x, p1.y - 13 * s, 13 * s, 5.5 * s, 0, 0, Math.PI * 2);
			ctx.fill();
		} else {
			ctx.strokeStyle = '#a855f7';
			ctx.lineWidth = 7.5 * (1 - t * 0.4) * s;
			ctx.beginPath();
			ctx.moveTo(p1.x, p1.y);
			ctx.lineTo(p2.x, p2.y);
			ctx.stroke();
			ctx.strokeStyle = '#f8fafc';
			ctx.lineWidth = 2.4 * s;
			ctx.beginPath();
			ctx.moveTo(p1.x, p1.y);
			ctx.lineTo(p2.x, p2.y);
			ctx.stroke();
		}
	} else if (fx === 'creeper_4') {
		const mx = p1.x + (p2.x - p1.x) * t;
		const my = p1.y + (p2.y - p1.y) * t - Math.sin(t * Math.PI) * 48 * s;
		ctx.fillStyle = '#ef4444';
		ctx.fillRect(mx - 5.5 * s, my - 5.5 * s, 11 * s, 11 * s);
		if (t > 0.7) {
			ctx.strokeStyle = '#22c55e';
			ctx.fillStyle = 'rgba(249, 115, 22, 0.36)';
			ctx.lineWidth = 3.4 * s;
			ctx.beginPath();
			ctx.arc(p2.x, p2.y, (t - 0.7) * 130 * s, 0, Math.PI * 2);
			ctx.fill();
			ctx.stroke();
		}
	} else if (fx === 'axolotl') {
		ctx.strokeStyle = '#f472b6';
		ctx.lineWidth = 3.8 * s;
		ctx.beginPath();
		ctx.moveTo(p1.x, p1.y);
		ctx.lineTo(p2.x, p2.y);
		ctx.stroke();
		ctx.strokeStyle = '#38bdf8';
		ctx.beginPath();
		ctx.arc(p2.x, p2.y, t * 44 * s, 0, Math.PI * 2);
		ctx.stroke();
	} else if (fx === 'nautilus' || fx === 'zombie_nautilus') {
		const isZom = fx === 'zombie_nautilus';
		ctx.strokeStyle = isZom ? '#4ade80' : '#38bdf8';
		ctx.lineWidth = 3.5 * s;
		for (let k = 0; k < 3; k++) {
			ctx.beginPath();
			ctx.arc(p1.x, p1.y, (13 + k * 7.5) * s, t * 3 + k, t * 3 + k + Math.PI * 1.3);
			ctx.stroke();
		}
		if (isZom) {
			ctx.fillStyle = 'rgba(74, 222, 128, 0.26)';
			ctx.beginPath();
			ctx.arc(p1.x, p1.y, 28 * s, 0, Math.PI * 2);
			ctx.fill();
		}
	} else if (fx === 'barnacle') {
		ctx.strokeStyle = '#0ea5e9';
		ctx.lineWidth = 4.2 * s;
		for (let k = 0; k < 4; k++) {
			const a = (Math.PI * k) / 2 + t * 2;
			ctx.beginPath();
			ctx.moveTo(p2.x, p2.y);
			ctx.quadraticCurveTo(p2.x + Math.cos(a) * 20 * s, p2.y - 26 * s, p2.x + Math.cos(a) * 38 * s, p2.y + Math.sin(a) * 20 * s);
			ctx.stroke();
		}
	} else if (fx === 'great_white_shark') {
		const snap = Math.sin(Math.min(1, t * 1.4) * Math.PI);
		const gap = 22 * (1 - snap * 0.85) * s;
		ctx.fillStyle = '#f8fafc';
		ctx.strokeStyle = '#38bdf8';
		ctx.lineWidth = 2.2 * s;
		for (const tx of [-12, -4, 4, 12]) {
			const ox = tx * s;
			ctx.beginPath();
			ctx.moveTo(p2.x + ox - 4.5 * s, p2.y - gap);
			ctx.lineTo(p2.x + ox + 4.5 * s, p2.y - gap);
			ctx.lineTo(p2.x + ox, p2.y - gap + 11 * s);
			ctx.closePath();
			ctx.fill();
			ctx.beginPath();
			ctx.moveTo(p2.x + ox - 4.5 * s, p2.y + gap);
			ctx.lineTo(p2.x + ox + 4.5 * s, p2.y + gap);
			ctx.lineTo(p2.x + ox, p2.y + gap - 11 * s);
			ctx.closePath();
			ctx.fill();
		}
		ctx.strokeStyle = '#fb7185';
		ctx.lineWidth = 3.2 * s;
		ctx.beginPath();
		ctx.moveTo(p1.x, p1.y);
		ctx.lineTo(p2.x, p2.y);
		ctx.stroke();
	} else if (fx === 'lion') {
		ctx.strokeStyle = '#f5c451';
		ctx.lineWidth = 3.8 * s;
		ctx.beginPath();
		ctx.arc(p1.x, p1.y, 24 * s, 0, Math.PI * 2);
		ctx.stroke();
		ctx.fillStyle = 'rgba(245, 196, 81, 0.34)';
		ctx.beginPath();
		ctx.moveTo(p1.x, p1.y);
		ctx.arc(p1.x, p1.y, 130 * Math.min(1, t * 1.3) * s, ang - 0.28, ang + 0.28);
		ctx.closePath();
		ctx.fill();
	} else if (fx === 'komodo_dragon') {
		for (let k = 0; k < 5; k++) {
			const ox = Math.cos(k * 1.3) * 28 * s;
			const oy = Math.sin(k * 1.7) * 18 * s;
			const drop = (1 - Math.min(1, t * 1.4)) * 42 * s;
			ctx.fillStyle = k % 2 === 0 ? '#eab308' : '#4ade80';
			ctx.fillRect(p2.x + ox - 5.5 * s, p2.y + oy - drop - 5.5 * s, 11 * s, 11 * s);
		}
	} else if (fx === 'vulture') {
		ctx.strokeStyle = '#fb7185';
		ctx.lineWidth = 4.2 * s;
		ctx.beginPath();
		ctx.arc(p1.x - 15 * s, p1.y - 6 * s, 22 * s, Math.PI * 0.9, Math.PI * 1.8);
		ctx.stroke();
		ctx.beginPath();
		ctx.arc(p1.x + 15 * s, p1.y - 6 * s, 22 * s, Math.PI * 1.2, Math.PI * 2.1);
		ctx.stroke();
	} else if (fx === 'iron_golem') {
		const drop = (1 - Math.min(1, t * 1.6)) * 28 * s;
		ctx.fillStyle = '#cbd5e1';
		ctx.strokeStyle = '#475569';
		ctx.lineWidth = 2.6 * s;
		ctx.fillRect(p2.x - 22 * s, p2.y - 13 * s - drop, 13 * s, 15 * s);
		ctx.strokeRect(p2.x - 22 * s, p2.y - 13 * s - drop, 13 * s, 15 * s);
		ctx.fillRect(p2.x + 9 * s, p2.y - 13 * s - drop, 13 * s, 15 * s);
		ctx.strokeRect(p2.x + 9 * s, p2.y - 13 * s - drop, 13 * s, 15 * s);
		ctx.strokeStyle = '#f5c451';
		ctx.lineWidth = 4.8 * s;
		ctx.beginPath();
		ctx.arc(p1.x, p1.y, (15 + t * 62) * s, 0, Math.PI * 2);
		ctx.stroke();
		ctx.strokeStyle = '#fb7185';
		ctx.lineWidth = 2.8 * s;
		ctx.beginPath();
		ctx.arc(p1.x, p1.y, (9 + t * 40) * s, 0, Math.PI * 2);
		ctx.stroke();
	} else if (fx === 'meow') {
		ctx.strokeStyle = '#67e8f9';
		ctx.fillStyle = 'rgba(103, 232, 249, 0.22)';
		ctx.lineWidth = 3.8 * s;
		ctx.beginPath();
		ctx.arc(p2.x, p2.y, (32 * t + 11) * s, 0, Math.PI * 2);
		ctx.fill();
		ctx.stroke();
		ctx.strokeStyle = '#bae6fd';
		ctx.lineWidth = 2.8 * s;
		ctx.beginPath();
		ctx.arc(p2.x, p2.y, (64 * t + 11) * s, 0, Math.PI * 2);
		ctx.stroke();
	} else if (fx === 'illusioner') {
		ctx.strokeStyle = '#c084fc';
		ctx.lineWidth = 3.2 * s;
		ctx.beginPath();
		ctx.arc(p1.x, p1.y, (22 + t * 42) * s, 0, Math.PI * 2);
		ctx.stroke();
	} else if (fx === 'magma_cube') {
		const my = p2.y - Math.sin(t * Math.PI) * 38 * s;
		const sz = (19 + Math.sin(t * Math.PI) * 5.5) * s;
		ctx.fillStyle = 'rgba(249, 115, 22, 0.52)';
		ctx.strokeStyle = '#fde047';
		ctx.lineWidth = 3 * s;
		ctx.fillRect(p2.x - sz, my - sz * 0.85, sz * 2, sz * 1.7);
		ctx.strokeRect(p2.x - sz, my - sz * 0.85, sz * 2, sz * 1.7);
	} else if (fx === 'ghast') {
		const mx = p1.x + (p2.x - p1.x) * Math.min(1, t * 1.3);
		const my = p1.y + (p2.y - p1.y) * Math.min(1, t * 1.3);
		drawRadialBloom(ctx, mx, my, 20 * s, '#f97316', 0.85);
		ctx.fillStyle = '#f97316';
		ctx.strokeStyle = '#fde047';
		ctx.lineWidth = 3 * s;
		ctx.beginPath();
		ctx.arc(mx, my, 12 * s, 0, Math.PI * 2);
		ctx.fill();
		ctx.stroke();
		if (t > 0.62) {
			ctx.fillStyle = 'rgba(239, 68, 68, 0.34)';
			ctx.beginPath();
			ctx.arc(p2.x, p2.y, (t - 0.62) * 175 * s, 0, Math.PI * 2);
			ctx.fill();
			ctx.stroke();
		}
	} else if (fx === 'elder_guardian') {
		ctx.strokeStyle = '#38bdf8';
		ctx.lineWidth = 6.5 * (1 - t * 0.3) * s;
		ctx.beginPath();
		ctx.moveTo(p1.x, p1.y - 6 * s);
		ctx.lineTo(p2.x, p2.y - 4 * s);
		ctx.stroke();
		ctx.strokeStyle = '#ffffff';
		ctx.lineWidth = 2.4 * s;
		ctx.beginPath();
		ctx.moveTo(p1.x, p1.y - 6 * s);
		ctx.lineTo(p2.x, p2.y - 4 * s);
		ctx.stroke();
		ctx.strokeStyle = '#f472b6';
		ctx.beginPath();
		ctx.ellipse(p2.x, p2.y - 4 * s, 18 * s, 10 * s, 0, 0, Math.PI * 2);
		ctx.stroke();
	} else if (fx === 'creaking') {
		ctx.strokeStyle = '#eab308';
		ctx.lineWidth = 3.8 * s;
		ctx.beginPath();
		ctx.arc(p2.x, p2.y, (17 + t * 54) * s, 0, Math.PI * 2);
		ctx.stroke();
		ctx.fillStyle = '#fde047';
		ctx.fillRect(p2.x - 9 * s, p2.y - 18 * s, 5.5 * s, 5.5 * s);
		ctx.fillRect(p2.x + 3.5 * s, p2.y - 18 * s, 5.5 * s, 5.5 * s);
	} else if (fx === 'sniffer') {
		ctx.strokeStyle = '#eab308';
		ctx.lineWidth = 4.2 * s;
		ctx.beginPath();
		ctx.arc(p1.x, p1.y, t * 94 * s, 0, Math.PI * 2);
		ctx.stroke();
		for (let k = 0; k < 8; k++) {
			const a = (Math.PI * k) / 4;
			const rx = p1.x + Math.cos(a) * 48 * s;
			const ry = p1.y + Math.sin(a) * 30 * s - (1 - Math.min(1, t * 1.4)) * 46 * s;
			ctx.fillStyle = '#d97706';
			ctx.fillRect(rx - 5.5 * s, ry - 5.5 * s, 11 * s, 11 * s);
		}
	} else if (fx === 'warden') {
		for (let k = 0; k < 3; k++) {
			const rt = Math.max(0, t - k * 0.14);
			if (rt <= 0) continue;
			ctx.strokeStyle = k % 2 === 0 ? '#2dd4bf' : '#0f766e';
			ctx.lineWidth = 4.5 * s;
			ctx.beginPath();
			ctx.arc(p2.x, p2.y, rt * 72 * s, 0, Math.PI * 2);
			ctx.stroke();
		}
		drawRadialBloom(ctx, p2.x, p2.y, 32 * (1 - t * 0.3) * s, '#2dd4bf', 0.55);
	} else if (fx === 'creeper_5') {
		const mx = p1.x + (p2.x - p1.x) * Math.min(1, t * 1.5);
		const my = p1.y + (p2.y - p1.y) * Math.min(1, t * 1.5) - Math.sin(Math.min(1, t * 1.5) * Math.PI) * 30 * s;
		ctx.fillStyle = '#fde047';
		ctx.fillRect(mx - 5.5 * s, my - 5.5 * s, 11 * s, 11 * s);
		if (t > 0.55) {
			ctx.strokeStyle = '#22c55e';
			ctx.lineWidth = 3.8 * s;
			ctx.beginPath();
			ctx.arc(p2.x, p2.y, (t - 0.55) * 104 * s, 0, Math.PI * 2);
			ctx.stroke();
		}
	} else if (fx === 'breeze' || fx === 'blaze') {
		if (fx === 'breeze') {
			ctx.strokeStyle = '#2dd4bf';
			ctx.lineWidth = 7.5 * (1 - t * 0.4) * s;
			ctx.beginPath();
			ctx.moveTo(p1.x, p1.y);
			ctx.lineTo(p2.x, p2.y);
			ctx.stroke();
			for (let k = 0; k < 3; k++) {
				ctx.beginPath();
				ctx.ellipse(p1.x, p1.y - k * 9 * s, (17 + k * 5.5) * s, 6.5 * s, t * 5, 0, Math.PI * 2);
				ctx.stroke();
			}
		} else {
			for (let k = 0; k < 4; k++) {
				const a = t * 6 + (Math.PI * k) / 2;
				ctx.fillStyle = '#fde047';
				ctx.fillRect(p1.x + Math.cos(a) * 24 * s - 2.2 * s, p1.y + Math.sin(a) * 15 * s - 9 * s, 4.4 * s, 18 * s);
			}
		}
	} else if (fx === 'wandering_trader') {
		for (let k = 0; k < 6; k++) {
			const bt = Math.max(0, Math.min(1, t * 1.3 - k * 0.08));
			const ex = p1.x + (p2.x - p1.x) * bt + Math.sin(k * 2) * 20 * bt * s;
			const ey = p1.y + (p2.y - p1.y) * bt - Math.sin(bt * Math.PI) * 35 * s;
			ctx.fillStyle = '#4ade80';
			ctx.save();
			ctx.translate(ex, ey);
			ctx.rotate(Math.PI / 4);
			ctx.fillRect(-4.5 * s, -4.5 * s, 9 * s, 9 * s);
			ctx.restore();
		}
	} else if (fx === 'frog_green' || fx === 'frog_warm' || fx === 'frog_cold') {
		if (fx === 'frog_green') {
			ctx.strokeStyle = '#4ade80';
			ctx.fillStyle = 'rgba(74, 222, 128, 0.24)';
			ctx.lineWidth = 3.8 * s;
			ctx.beginPath();
			ctx.arc(p1.x, p1.y, (19 + t * 54) * s, 0, Math.PI * 2);
			ctx.fill();
			ctx.stroke();
		} else if (fx === 'frog_warm') {
			ctx.strokeStyle = '#f97316';
			ctx.lineWidth = 4.2 * s;
			ctx.beginPath();
			ctx.arc(p1.x, p1.y, (19 + t * 54) * s, 0, Math.PI * 2);
			ctx.stroke();
			ctx.font = `700 ${Math.round(16 * s)}px "Be Vietnam Pro", sans-serif`;
			ctx.fillStyle = '#fde047';
			ctx.textAlign = 'center';
			ctx.fillText('♫ ♪', p1.x, p1.y - (18 + t * 18) * s);
		} else {
			ctx.strokeStyle = '#67e8f9';
			ctx.lineWidth = 4.2 * s;
			ctx.beginPath();
			ctx.moveTo(p1.x, p1.y);
			ctx.lineTo(p2.x, p2.y);
			ctx.stroke();
		}
	} else if (fx === 'wildfire_erupt' || fx === 'wildfire') {
		if (fx === 'wildfire_erupt') {
			ctx.strokeStyle = '#f97316';
			ctx.lineWidth = 4.2 * s;
			ctx.beginPath();
			ctx.arc(p1.x, p1.y, (19 + t * 88) * s, 0, Math.PI * 2);
			ctx.stroke();
			for (let k = 0; k < 4; k++) {
				const a = t * 4 + (Math.PI * k) / 2;
				ctx.fillStyle = '#78350f';
				ctx.strokeStyle = '#fde047';
				ctx.fillRect(p1.x + Math.cos(a) * 28 * s - 6.5 * s, p1.y + Math.sin(a) * 18 * s - 10 * s, 13 * s, 20 * s);
				ctx.strokeRect(p1.x + Math.cos(a) * 28 * s - 6.5 * s, p1.y + Math.sin(a) * 18 * s - 10 * s, 13 * s, 20 * s);
			}
		} else {
			const mx = p1.x + (p2.x - p1.x) * Math.min(1, t * 1.4);
			const my = p1.y + (p2.y - p1.y) * Math.min(1, t * 1.4);
			ctx.fillStyle = '#f97316';
			ctx.beginPath();
			ctx.arc(mx, my, 10 * s, 0, Math.PI * 2);
			ctx.fill();
		}
	} else if (fx === 'mammoth' || fx === 'mammoth_p2') {
		if (fx === 'mammoth') {
			ctx.strokeStyle = '#67e8f9';
			ctx.lineWidth = 3.8 * s;
			ctx.beginPath();
			ctx.arc(p2.x, p2.y, t * 42 * s, 0, Math.PI * 2);
			ctx.stroke();
		} else {
			ctx.strokeStyle = '#f8fafc';
			ctx.lineWidth = 5.2 * s;
			ctx.beginPath();
			ctx.arc(p1.x - 18 * s, p1.y, 26 * s, -Math.PI * 0.7, Math.PI * 0.1);
			ctx.stroke();
			ctx.beginPath();
			ctx.arc(p1.x + 18 * s, p1.y, 26 * s, Math.PI * 0.9, Math.PI * 1.7);
			ctx.stroke();
			ctx.strokeStyle = '#67e8f9';
			ctx.lineWidth = 4.2 * s;
			ctx.beginPath();
			ctx.arc(p1.x, p1.y, (18 + t * 72) * s, 0, Math.PI * 2);
			ctx.stroke();
		}
	} else if (fx === 'whale' || fx === 'whale_chomp') {
		ctx.strokeStyle = '#0ea5e9';
		ctx.lineWidth = 4.2 * s;
		for (let k = 0; k < 3; k++) {
			ctx.beginPath();
			ctx.arc(p2.x, p2.y, (15 + k * 13) * s, t * 5 + k, t * 5 + k + Math.PI * 1.3);
			ctx.stroke();
		}
		ctx.fillStyle = 'rgba(14, 165, 233, 0.36)';
		ctx.beginPath();
		ctx.arc(p2.x, p2.y, 30 * (1 - t * 0.3) * s, 0, Math.PI * 2);
		ctx.fill();
	} else if (fx === 'qmynh') {
		const rad = (22 + t * 100) * s;
		drawRadialBloom(ctx, p2.x, p2.y, rad, '#f5c451', 0.45 * (1 - t));
		ctx.fillStyle = 'rgba(245, 196, 81, 0.25)';
		ctx.strokeStyle = '#fde047';
		ctx.lineWidth = 4.8 * s;
		ctx.beginPath();
		ctx.arc(p2.x, p2.y, rad, 0, Math.PI * 2);
		ctx.fill();
		ctx.stroke();
		ctx.strokeStyle = '#ef4444';
		ctx.lineWidth = 2.8 * s;
		ctx.beginPath();
		ctx.arc(p2.x, p2.y, rad * 0.55, 0, Math.PI * 2);
		ctx.stroke();
	} else if (fx === 'wither_boss') {
		for (let k = -1; k <= 1; k++) {
			const prog = Math.min(1, t * 1.35);
			const mx = p1.x + (p2.x - p1.x) * prog + k * 15 * (1 - prog * 0.4) * s;
			const my = p1.y + (p2.y - p1.y) * prog - Math.abs(k) * 9 * s;
			ctx.fillStyle = '#0f172a';
			ctx.strokeStyle = '#a855f7';
			ctx.lineWidth = 2.6 * s;
			ctx.fillRect(mx - 6.5 * s, my - 6.5 * s, 13 * s, 13 * s);
			ctx.strokeRect(mx - 6.5 * s, my - 6.5 * s, 13 * s, 13 * s);
			ctx.fillStyle = '#fb7185';
			ctx.fillRect(mx - 3.5 * s, my - 2.2 * s, 2.4 * s, 2.4 * s);
			ctx.fillRect(mx + 1.1 * s, my - 2.2 * s, 2.4 * s, 2.4 * s);
		}
		if (t > 0.62) {
			ctx.strokeStyle = '#a855f7';
			ctx.lineWidth = 3.2 * s;
			ctx.beginPath();
			ctx.arc(p2.x, p2.y, (t - 0.62) * 120 * s, 0, Math.PI * 2);
			ctx.stroke();
		}
	} else if (fx === 'ender_dragon') {
		ctx.fillStyle = 'rgba(192, 132, 252, 0.30)';
		ctx.strokeStyle = '#e879f9';
		ctx.lineWidth = 4.2 * s;
		ctx.beginPath();
		ctx.arc(p2.x, p2.y, (18 + t * 68) * s, 0, Math.PI * 2);
		ctx.fill();
		ctx.stroke();
		for (let k = 0; k < 5; k++) {
			const a = t * 5 + (Math.PI * 2 * k) / 5;
			ctx.fillStyle = '#c084fc';
			ctx.beginPath();
			ctx.arc(p2.x + Math.cos(a) * 35 * s, p2.y + Math.sin(a) * 22 * s, 5.5 * s, 0, Math.PI * 2);
			ctx.fill();
		}
	} else if (fx === 'null_entity') {
		ctx.fillStyle = 'rgba(232, 121, 249, 0.42)';
		ctx.fillRect(p2.x - 22 * s, p2.y - 5.5 * s, 44 * s, 11 * s);
		ctx.fillRect(p2.x - 5.5 * s, p2.y - 26 * s, 11 * s, 44 * s);
		ctx.strokeStyle = '#0f172a';
		ctx.lineWidth = 3.2 * s;
		ctx.strokeRect(p2.x - 22 * s, p2.y - 5.5 * s, 44 * s, 11 * s);
		for (let k = 0; k < 4; k++) {
			const gx = p2.x + Math.sin(t * 25 + k * 2) * 20 * s;
			const gy = p2.y - 20 * s + k * 11 * s;
			ctx.fillStyle = k % 2 === 0 ? '#020617' : '#e879f9';
			ctx.fillRect(gx - 13 * s, gy, 26 * s, 3.4 * s);
		}
	} else if (fx === 'herobrine') {
		ctx.fillStyle = 'rgba(253, 224, 71, 0.30)';
		ctx.strokeStyle = '#fde047';
		ctx.lineWidth = 4.2 * s;
		ctx.beginPath();
		ctx.arc(p2.x, p2.y, (20 + t * 78) * s, 0, Math.PI * 2);
		ctx.fill();
		ctx.stroke();
		ctx.fillRect(p2.x - 15 * s, p2.y - 96 * (1 - t * 0.2) * s, 30 * s, 96 * s);
		drawLightning2D(ctx, p2.x - 9 * s, p2.y - 104 * s, p2.x, p2.y, '#ffffff', s);
		ctx.fillStyle = '#ffffff';
		ctx.fillRect(p2.x - 11 * s, p2.y - 26 * s, 7.5 * s, 4.5 * s);
		ctx.fillRect(p2.x + 3.5 * s, p2.y - 26 * s, 7.5 * s, 4.5 * s);
	} else if (fx === 'ocean_coral') {
		ctx.strokeStyle = '#2dd4bf';
		ctx.fillStyle = 'rgba(45, 212, 191, 0.18)';
		ctx.lineWidth = 3.2 * s;
		ctx.beginPath();
		ctx.arc(p1.x, p1.y, (26 + t * 48) * s, 0, Math.PI * 2);
		ctx.fill();
		ctx.stroke();
		const bCols = ['#38bdf8', '#f472b6', '#2dd4bf', '#fde047'];
		for (let k = 0; k < 4; k++) {
			const a = t * 3 + (Math.PI * k) / 2;
			ctx.fillStyle = bCols[k];
			ctx.beginPath();
			ctx.arc(p1.x + Math.cos(a) * 22 * s, p1.y - t * 30 * s + Math.sin(a) * 9 * s, 4.6 * s, 0, Math.PI * 2);
			ctx.fill();
		}
	} else if (fx === 'sea_breeze') {
		ctx.strokeStyle = '#38bdf8';
		ctx.lineWidth = 3.8 * s;
		ctx.beginPath();
		ctx.arc(p1.x, p1.y, (17 + t * 40) * s, t * 4, t * 4 + Math.PI * 1.4);
		ctx.stroke();
		ctx.strokeStyle = '#bae6fd';
		ctx.lineWidth = 2.4 * s;
		ctx.beginPath();
		ctx.arc(p1.x, p1.y, (11 + t * 26) * s, -t * 3, -t * 3 + Math.PI * 1.2);
		ctx.stroke();
	} else if (fx === 'golem_summon') {
		const ph = 100 * (1 - t * 0.25) * s;
		ctx.fillStyle = 'rgba(251, 191, 36, 0.32)';
		ctx.strokeStyle = '#f5c451';
		ctx.lineWidth = 4.2 * s;
		ctx.fillRect(p2.x - 17 * s, p2.y - ph, 34 * s, ph);
		ctx.beginPath();
		ctx.arc(p2.x, p2.y, (20 + t * 74) * s, 0, Math.PI * 2);
		ctx.stroke();
		ctx.fillStyle = '#10b981';
		ctx.beginPath();
		ctx.moveTo(p2.x, p2.y - ph - 13 * s);
		ctx.lineTo(p2.x + 9 * s, p2.y - ph - 2 * s);
		ctx.lineTo(p2.x, p2.y - ph + 9 * s);
		ctx.lineTo(p2.x - 9 * s, p2.y - ph - 2 * s);
		ctx.closePath();
		ctx.fill();
	} else if (fx === 'iron_golem_inferno') {
		ctx.strokeStyle = '#fb7185';
		ctx.fillStyle = 'rgba(249, 115, 22, 0.24)';
		ctx.lineWidth = 3.8 * s;
		ctx.beginPath();
		ctx.arc(p1.x, p1.y, (26 + t * 24) * s, 0, Math.PI * 2);
		ctx.fill();
		ctx.stroke();
		for (let k = 0; k < 4; k++) {
			const a = t * 6 + (Math.PI * k) / 2;
			ctx.fillStyle = '#fde047';
			ctx.beginPath();
			ctx.arc(p1.x + Math.cos(a) * 28 * s, p1.y + Math.sin(a) * 18 * s, 5 * s, 0, Math.PI * 2);
			ctx.fill();
		}
	} else if (fx === 'piglet_summon') {
		ctx.strokeStyle = '#f5c451';
		ctx.lineWidth = 3.2 * s;
		ctx.beginPath();
		ctx.moveTo(p1.x, p1.y);
		ctx.lineTo(p2.x, p2.y);
		ctx.stroke();
		ctx.fillStyle = 'rgba(244, 114, 182, 0.36)';
		ctx.strokeStyle = '#fde047';
		ctx.lineWidth = 3 * s;
		ctx.beginPath();
		ctx.arc(p2.x, p2.y, (15 + t * 30) * s, 0, Math.PI * 2);
		ctx.fill();
		ctx.stroke();
		ctx.fillStyle = '#fde047';
		ctx.fillRect(p2.x - 9 * s, p2.y - (24 + t * 9) * s, 18 * s, 5.5 * s);
	} else if (fx === 'slime_split') {
		ctx.strokeStyle = '#4ade80';
		ctx.lineWidth = 5.5 * (1 - t * 0.4) * s;
		ctx.beginPath();
		ctx.moveTo(p1.x, p1.y);
		ctx.quadraticCurveTo((p1.x + p2.x) / 2, Math.min(p1.y, p2.y) - 26 * s, p2.x, p2.y);
		ctx.stroke();
		ctx.fillStyle = 'rgba(74, 222, 128, 0.50)';
		ctx.strokeStyle = '#86efac';
		ctx.lineWidth = 2.6 * s;
		ctx.fillRect(p2.x - 12 * s, p2.y - 11 * s, 24 * s, 22 * s);
		ctx.strokeRect(p2.x - 12 * s, p2.y - 11 * s, 24 * s, 22 * s);
	} else if (fx === 'creaking_drop') {
		const drop = (1 - Math.min(1, t * 1.5)) * 76 * s;
		ctx.strokeStyle = '#eab308';
		ctx.lineWidth = 4.2 * s;
		ctx.beginPath();
		ctx.arc(p2.x, p2.y, (18 + t * 68) * s, 0, Math.PI * 2);
		ctx.stroke();
		ctx.fillStyle = '#78350f';
		ctx.strokeStyle = '#eab308';
		ctx.lineWidth = 2.8 * s;
		ctx.fillRect(p2.x - 12 * s, p2.y - 28 * s - drop, 24 * s, 30 * s);
		ctx.strokeRect(p2.x - 12 * s, p2.y - 28 * s - drop, 24 * s, 30 * s);
		ctx.fillStyle = '#fde047';
		ctx.fillRect(p2.x - 6.5 * s, p2.y - 22 * s - drop, 4.5 * s, 4.5 * s);
		ctx.fillRect(p2.x + 2 * s, p2.y - 22 * s - drop, 4.5 * s, 4.5 * s);
	} else if (fx === 'illusion_clone') {
		const bx = p1.x + (p2.x - p1.x) * Math.min(1, t * 1.4);
		const by = p1.y + (p2.y - p1.y) * Math.min(1, t * 1.4);
		ctx.strokeStyle = '#c084fc';
		ctx.lineWidth = 3.2 * s;
		ctx.beginPath();
		ctx.moveTo(p1.x, p1.y);
		ctx.lineTo(bx, by);
		ctx.stroke();
		ctx.fillStyle = '#f3e8ff';
		ctx.beginPath();
		ctx.arc(bx, by, 5 * s, 0, Math.PI * 2);
		ctx.fill();
	} else if (fx === 'dragon_hazard') {
		ctx.fillStyle = 'rgba(168, 85, 247, 0.28)';
		ctx.strokeStyle = '#e879f9';
		ctx.lineWidth = 3 * s;
		ctx.beginPath();
		ctx.ellipse(p2.x, p2.y, (52 + t * 14) * s, (30 + t * 9) * s, 0, 0, Math.PI * 2);
		ctx.fill();
		ctx.stroke();
		for (let k = 0; k < 4; k++) {
			const a = t * 4 + (Math.PI * k) / 2;
			ctx.fillStyle = '#f0abfc';
			ctx.beginPath();
			ctx.arc(p2.x + Math.cos(a) * 28 * s, p2.y + Math.sin(a) * 16 * s - t * 16 * s, 4.5 * s, 0, Math.PI * 2);
			ctx.fill();
		}
	} else if (fx === 'creeper_death') {
		ctx.fillStyle = 'rgba(249, 115, 22, 0.36)';
		ctx.strokeStyle = '#22c55e';
		ctx.lineWidth = 4.2 * s;
		ctx.beginPath();
		ctx.arc(p2.x, p2.y, (18 + t * 58) * s, 0, Math.PI * 2);
		ctx.fill();
		ctx.stroke();
		ctx.fillStyle = '#052e16';
		ctx.fillRect(p2.x - 9 * s, p2.y - 11 * s, 5.5 * s, 5.5 * s);
		ctx.fillRect(p2.x + 3.5 * s, p2.y - 11 * s, 5.5 * s, 5.5 * s);
		ctx.fillRect(p2.x - 4.5 * s, p2.y - 3.5 * s, 9 * s, 7.5 * s);
	} else {
		// Luminous radiant crest fallback for any unmapped custom fx
		const rad = (16 + t * 42) * s;
		drawRadialBloom(ctx, p2.x, p2.y, rad, ov.color || '#38bdf8', 0.55 * (1 - t));
		ctx.strokeStyle = ov.color || '#38bdf8';
		ctx.lineWidth = 3.2 * s;
		ctx.beginPath();
		ctx.arc(p2.x, p2.y, rad, 0, Math.PI * 2);
		ctx.stroke();
	}

	ctx.restore();
}

// =========================================================================
// MAIN VFX SYSTEM FACTORY
// =========================================================================

export function createVFXSystem(scene, tileToWorld) {
	const vfxRoot = new THREE.Group();
	vfxRoot.name = 'vfxRoot';
	scene.add(vfxRoot);

	// 2 Pooled dynamic 3D impact PointLights so skills & explosions actually illuminate the arena!
	const lightPool = [0, 1].map(() => {
		const light = new THREE.PointLight(0xffffff, 0, 5.8, 1.8);
		light.position.set(0, -10, 0);
		vfxRoot.add(light);
		return { light, life: 0, maxLife: 0.01, peak: 0 };
	});
	let nextLightIdx = 0;

	function flashLight(wx, wy, wz, color, peak = 3.2, dur = 0.34) {
		const slot = lightPool[nextLightIdx];
		nextLightIdx = (nextLightIdx + 1) % lightPool.length;
		slot.light.color.set(color || '#fde047');
		slot.light.position.set(wx, Math.max(0.6, wy + 0.55), wz);
		slot.light.intensity = peak;
		slot.peak = peak;
		slot.life = 0;
		slot.maxLife = dur;
	}

	const effects = [];
	const particles = [];
	const overlays = [];
	const floatingTexts = [];
	const MAX_EFFECTS = 85;
	const MAX_PARTICLES = 220;
	const MAX_OVERLAYS = 110;

	function addEffect(ef) {
		if (effects.length >= MAX_EFFECTS) {
			const old = effects.shift();
			if (old.mesh) {
				vfxRoot.remove(old.mesh);
				disposeGroup(old.mesh);
			}
		}
		if (ef.mesh) vfxRoot.add(ef.mesh);
		effects.push(ef);
	}

	function addOverlay(ov) {
		if (overlays.length >= MAX_OVERLAYS) overlays.shift();
		overlays.push(ov);
	}

	function spawnParticles(worldX, worldY, worldZ, colors, count = 8, speed = 2.6, opts = {}) {
		const pal = Array.isArray(colors) && colors.length > 0 ? colors : ['#fde047', '#f8fafc'];
		const texs = getVfxTextures();
		for (let i = 0; i < count; i++) {
			if (particles.length >= MAX_PARTICLES) {
				const old = particles.shift();
				vfxRoot.remove(old.mesh);
				old.mesh.material.dispose();
			}
			const useSprite = opts.sprite !== false && (i % 2 === 0 || opts.sprite === true);
			let mesh;
			const col = pal[i % pal.length];
			const sz = (opts.size || 0.2) * (0.7 + Math.random() * 0.65);
			if (useSprite && texs.glow) {
				mesh = makeGlowSprite(col, sz * 1.9, 0.92, opts.spark || i % 3 === 0);
			} else {
				const geo = opts.shape === 'octa' ? sharedGeos.octa : sharedGeos.box;
				mesh = new THREE.Mesh(geo, makeMat(col, 0.92, opts.additive !== false));
				mesh.scale.setScalar(sz * 0.72);
			}
			mesh.position.set(
				worldX + (Math.random() - 0.5) * (opts.spread || 0.32),
				worldY + (Math.random() - 0.5) * 0.22,
				worldZ + (Math.random() - 0.5) * (opts.spread || 0.32)
			);
			const ang = Math.random() * Math.PI * 2;
			const spd = speed * (0.45 + Math.random() * 0.8);
			vfxRoot.add(mesh);
			particles.push({
				mesh,
				isSprite: useSprite,
				vx: Math.cos(ang) * spd,
				vy: (opts.upBias ?? 1.8) + Math.random() * speed * 0.7,
				vz: Math.sin(ang) * spd,
				gravity: opts.gravity ?? 7.2,
				life: 0,
				maxLife: (opts.life || 0.44) * (0.75 + Math.random() * 0.5),
				baseScale: useSprite ? sz * 1.9 : sz * 0.72,
			});
		}
	}

	function spawnBeam(p1, p2, primary, secondary, dur = 0.28, thickness = 0.14, zigzag = false) {
		const g = new THREE.Group();
		_vDir.subVectors(p2, p1);
		const len = Math.max(0.1, _vDir.length());

		// Origin + impact luminous flares
		const f1 = makeGlowSprite(primary, 0.75, 0.85, true);
		f1.position.copy(p1);
		g.add(f1);
		const f2 = makeGlowSprite(secondary, 1.05, 0.95, true);
		f2.position.copy(p2);
		g.add(f2);

		if (!zigzag) {
			const beamGrp = new THREE.Group();
			const core = new THREE.Mesh(sharedGeos.cyl, makeMat('#ffffff', 0.95, true));
			core.scale.set(thickness * 0.4, len, thickness * 0.4);
			const outer = new THREE.Mesh(sharedGeos.cyl, makeMat(primary, 0.52, true));
			outer.scale.set(thickness * 1.25, len, thickness * 1.25);
			beamGrp.add(outer);
			beamGrp.add(core);
			beamGrp.position.copy(p1).add(p2).multiplyScalar(0.5);
			beamGrp.quaternion.setFromUnitVectors(_up, _vDir.clone().normalize());
			g.add(beamGrp);
		}

		addEffect({
			kind: 'beam',
			mesh: g,
			life: 0,
			maxLife: dur,
		});
		addOverlay({
			kind: 'beam',
			p1: p1.clone(),
			p2: p2.clone(),
			color: primary,
			zigzag,
			life: 0,
			maxLife: dur,
		});
	}

	function spawnRing(wx, wz, radius, color, dur = 0.42) {
		const texs = getVfxTextures();
		const g = new THREE.Group();
		const m = new THREE.Mesh(sharedGeos.plane, makeMat(color, 0.92, true, texs.ring));
		m.rotation.x = -Math.PI / 2;
		g.add(m);
		g.position.set(wx, 0.07, wz);
		addEffect({
			kind: 'ring',
			mesh: g,
			maxRadius: Math.max(0.95, radius * 1.8),
			life: 0,
			maxLife: dur,
		});
	}

	function spawnFloatingText(wx, wy, wz, text, color, scale = 1.0) {
		if (floatingTexts.length > 56) floatingTexts.shift();
		floatingTexts.push({
			wx: wx + (Math.random() - 0.5) * 0.35,
			wy: wy + 1.05,
			wz: wz + (Math.random() - 0.5) * 0.2,
			text,
			color,
			scale,
			life: 0,
			maxLife: 0.82,
		});
	}

	const MAJOR_SKILL_FX = new Set([
		'warden', 'ender_dragon', 'dragon_hazard', 'wither_boss', 'herobrine', 'entity303',
		'golden_eden', 'qmynh', 'longn', 'whale', 'whale_chomp', 'mammoth', 'mammoth_p2',
		'iceologer', 'evoker', 'wildfire', 'wildfire_erupt', 'iron_golem_inferno',
		'elder_guardian', 'great_white_shark', 'komodo_dragon', 'creeper_death', 'creeper_5',
		'null_entity', 'sniffer', 'blaze', 'breeze', 'capybara', 'moobloom', 'witch',
	]);

	function spawnSignature3DSkill(fx, p1, p2, col1, col2, col3) {
		const f = String(fx || '');
		const dir = _vDir.subVectors(p2, p1);
		const dist = Math.hypot(dir.x, dir.z);
		const yaw = dist > 0.05 ? Math.atan2(dir.x, dir.z) : 0;
		const texs = getVfxTextures();

		if (f === 'warden') {
			// Piercing sculk-cyan Sonic Boom beam + 5 traveling 3D sonic rings
			spawnBeam(p1, p2, '#2dd4bf', '#99f6e4', 0.68, 0.24, false);
			const g = new THREE.Group();
			for (let k = 0; k < 5; k++) {
				const ring = new THREE.Mesh(sharedGeos.torus, makeMat(k % 2 === 0 ? '#2dd4bf' : '#99f6e4', 0.95, true));
				ring.userData.role = 'sonicRing';
				ring.userData.start = p1.clone();
				ring.userData.end = p2.clone();
				ring.userData.delay = k * 0.1;
				ring.userData.yaw = yaw;
				ring.rotation.y = yaw;
				ring.position.copy(p1);
				g.add(ring);
			}
			addEffect({ kind: 'skill', mesh: g, life: 0, maxLife: 0.92 });
			return;
		}

		if (f === 'evoker') {
			// 5 sequential rising & snapping 3D Evoker Fang jaws along the cast line
			const g = new THREE.Group();
			const count = 5;
			for (let k = 0; k < count; k++) {
				const frac = count === 1 ? 1 : (k + 1) / count;
				const fxPos = new THREE.Vector3().lerpVectors(p1, p2, frac);
				const jaw = new THREE.Group();
				jaw.position.set(fxPos.x, 0.04, fxPos.z);
				jaw.rotation.y = yaw;
				const leftBlade = new THREE.Mesh(sharedGeos.box, makeMat('#cbd5e1', 0.96));
				leftBlade.scale.set(0.16, 0.72, 0.42);
				leftBlade.position.set(-0.14, 0.36, 0);
				leftBlade.rotation.z = 0.22;
				const rightBlade = new THREE.Mesh(sharedGeos.box, makeMat('#94a3b8', 0.96));
				rightBlade.scale.set(0.16, 0.72, 0.42);
				rightBlade.position.set(0.14, 0.36, 0);
				rightBlade.rotation.z = -0.22;
				const trim = new THREE.Mesh(sharedGeos.box, makeMat('#f5c451', 0.95, true));
				trim.scale.set(0.46, 0.12, 0.46);
				trim.position.y = 0.1;
				jaw.add(leftBlade, rightBlade, trim);
				jaw.userData.role = 'fang';
				jaw.userData.delay = k * 0.09;
				jaw.scale.setScalar(0.01);
				g.add(jaw);
			}
			addEffect({ kind: 'skill', mesh: g, life: 0, maxLife: 0.96 });
			return;
		}

		if (f === 'iceologer') {
			// Giant sculpted 3D floating Minecraft Ice Chunk slamming down onto p2
			const g = new THREE.Group();
			g.position.set(p2.x, 0, p2.z);
			const chunk = new THREE.Group();
			const mainIce = new THREE.Mesh(sharedGeos.box, makeMat('#67e8f9', 0.88));
			mainIce.scale.set(1.25, 0.82, 1.15);
			const topIce = new THREE.Mesh(sharedGeos.box, makeMat('#e0f2fe', 0.92, true));
			topIce.scale.set(0.88, 0.38, 0.88);
			topIce.position.y = 0.48;
			const glow = makeGlowSprite('#bae6fd', 2.1, 0.75);
			chunk.add(mainIce, topIce, glow);
			chunk.position.y = 3.2;
			chunk.userData.role = 'boulder';
			chunk.userData.startY = 3.2;
			chunk.userData.endY = 0.44;
			g.add(chunk);
			const rune = new THREE.Mesh(sharedGeos.plane, makeMat('#38bdf8', 0.9, true, texs.rune));
			rune.rotation.x = -Math.PI / 2;
			rune.position.y = 0.06;
			rune.scale.setScalar(2.0);
			rune.userData.role = 'rune';
			g.add(rune);
			addEffect({ kind: 'skill', mesh: g, life: 0, maxLife: 0.95 });
			return;
		}

		if (f === 'ender_dragon' || f === 'dragon_hazard') {
			// Sweeping 3D violet Dragon Breath cone + swirling Void plasma vortex pool
			const g = new THREE.Group();
			const mid = new THREE.Vector3().lerpVectors(p1, p2, 0.55);
			const coneLen = Math.max(1.8, dist + 0.6);
			const breath = new THREE.Mesh(sharedGeos.cone, makeMat('#a855f7', 0.46, true));
			breath.scale.set(1.6, coneLen, 1.6);
			breath.position.copy(mid);
			breath.position.y = 0.75;
			breath.quaternion.setFromUnitVectors(_up, new THREE.Vector3(p1.x - p2.x, 0.15, p1.z - p2.z).normalize());
			breath.userData.role = 'pulse';
			g.add(breath);

			for (let k = 0; k < 2; k++) {
				const vortex = new THREE.Mesh(sharedGeos.torus, makeMat(k === 0 ? '#e879f9' : '#7e22ce', 0.88, true));
				vortex.rotation.x = Math.PI / 2;
				vortex.position.set(p2.x, 0.14 + k * 0.2, p2.z);
				vortex.scale.setScalar(1.35 + k * 0.55);
				vortex.userData.role = 'whirlpool';
				vortex.userData.spinDir = k === 0 ? 1 : -1;
				g.add(vortex);
			}
			addEffect({ kind: 'skill', mesh: g, life: 0, maxLife: 1.05 });
			return;
		}

		if (f === 'wither_boss') {
			// 3 real 3D Wither Skull cube projectiles with glowing eyes streaking to p2
			for (let k = -1; k <= 1; k++) {
				const skull = new THREE.Group();
				const head = new THREE.Mesh(sharedGeos.box, makeMat(k === 0 ? '#38bdf8' : '#1e293b', 0.96));
				head.scale.setScalar(0.46);
				const eyes = new THREE.Mesh(sharedGeos.box, makeMat('#e0f2fe', 1.0, true));
				eyes.scale.set(0.34, 0.1, 0.08);
				eyes.position.set(0, 0.04, 0.22);
				skull.add(head, eyes, makeGlowSprite(k === 0 ? '#38bdf8' : '#a855f7', 1.15, 0.78));
				const start = p1.clone().add(new THREE.Vector3(Math.cos(yaw) * k * 0.55, 0.45, -Math.sin(yaw) * k * 0.55));
				const end = p2.clone().add(new THREE.Vector3(Math.cos(yaw) * k * 0.4, 0.1, -Math.sin(yaw) * k * 0.4));
				skull.position.copy(start);
				skull.lookAt(end);
				addEffect({
					kind: 'projectile',
					mesh: skull,
					start,
					end,
					arcHeight: 0.3 + Math.abs(k) * 0.15,
					trailColors: ['#38bdf8', '#475569'],
					trailTimer: 0,
					life: 0,
					maxLife: 0.44 + Math.abs(k) * 0.06,
				});
			}
			return;
		}

		if (f === 'herobrine' || f === 'lightning') {
			// Towering sky lightning column crashing onto a massive golden arcane rune at p2
			const g = new THREE.Group();
			g.position.set(p2.x, 0, p2.z);
			const core = new THREE.Mesh(sharedGeos.cyl, makeMat('#ffffff', 0.96, true));
			core.scale.set(0.28, 7.2, 0.28);
			core.position.y = 3.6;
			core.userData.role = 'hellPillar';
			const outer = new THREE.Mesh(sharedGeos.cyl, makeMat('#fde047', 0.55, true));
			outer.scale.set(0.78, 7.2, 0.78);
			outer.position.y = 3.6;
			outer.userData.role = 'hellPillar';
			const rune = new THREE.Mesh(sharedGeos.plane, makeMat('#f5c451', 0.95, true, texs.rune));
			rune.rotation.x = -Math.PI / 2;
			rune.position.y = 0.07;
			rune.scale.setScalar(2.6);
			rune.userData.role = 'rune';
			g.add(outer, core, rune, makeGlowSprite('#fef08a', 2.8, 0.9, true));
			addEffect({ kind: 'skill', mesh: g, life: 0, maxLife: 0.95 });
			return;
		}

		if (f === 'entity303') {
			// 3 towering crimson-orange Hellfire Pillars erupting vertically around p2
			const g = new THREE.Group();
			g.position.set(p2.x, 0, p2.z);
			for (let k = 0; k < 3; k++) {
				const a = (Math.PI * 2 * k) / 3;
				const ox = k === 0 ? 0 : Math.cos(a) * 0.95;
				const oz = k === 0 ? 0 : Math.sin(a) * 0.95;
				const pillar = new THREE.Mesh(sharedGeos.cyl, makeMat(k === 0 ? '#ef4444' : '#f97316', 0.72, true));
				pillar.scale.set(0.55, 4.4, 0.55);
				pillar.position.set(ox, 2.2, oz);
				pillar.userData.role = 'hellPillar';
				g.add(pillar);
				const core = new THREE.Mesh(sharedGeos.cyl, makeMat('#fde047', 0.85, true));
				core.scale.set(0.2, 4.4, 0.2);
				core.position.set(ox, 2.2, oz);
				core.userData.role = 'hellPillar';
				g.add(core);
			}
			addEffect({ kind: 'skill', mesh: g, life: 0, maxLife: 0.98 });
			return;
		}

		if (f === 'whale' || f === 'whale_chomp') {
			// Swirling 3D turquoise Ocean Whirlpool + central water geyser column
			const g = new THREE.Group();
			g.position.set(p2.x, 0, p2.z);
			for (let k = 0; k < 3; k++) {
				const tRing = new THREE.Mesh(sharedGeos.torus, makeMat(k === 1 ? '#bae6fd' : '#0ea5e9', 0.86, true));
				tRing.rotation.x = Math.PI / 2;
				tRing.position.y = 0.15 + k * 0.38;
				tRing.scale.setScalar(1.0 + k * 0.62);
				tRing.userData.role = 'whirlpool';
				tRing.userData.spinDir = k % 2 === 0 ? 1 : -1;
				g.add(tRing);
			}
			const geyser = new THREE.Mesh(sharedGeos.cyl, makeMat('#38bdf8', 0.62, true));
			geyser.scale.set(0.7, 3.2, 0.7);
			geyser.position.y = 1.6;
			geyser.userData.role = 'hellPillar';
			g.add(geyser);
			addEffect({ kind: 'skill', mesh: g, life: 0, maxLife: 1.0 });
			return;
		}

		if (f === 'mammoth' || f === 'mammoth_p2') {
			// Ring of 8 jagged 3D glacial ice crystal spikes erupting around impact
			const g = new THREE.Group();
			g.position.set(p2.x, 0, p2.z);
			for (let k = 0; k < 8; k++) {
				const a = (Math.PI * 2 * k) / 8;
				const sp = new THREE.Mesh(sharedGeos.shard, makeMat(k % 2 === 0 ? '#67e8f9' : '#e0f2fe', 0.92, true));
				sp.position.set(Math.cos(a) * 1.15, 0.05, Math.sin(a) * 1.15);
				sp.rotation.z = -Math.cos(a) * 0.25;
				sp.rotation.x = Math.sin(a) * 0.25;
				sp.scale.set(1.25, 1.55, 1.25);
				sp.userData.role = 'iceSpike';
				sp.userData.delay = k * 0.03;
				g.add(sp);
			}
			addEffect({ kind: 'skill', mesh: g, life: 0, maxLife: 0.95 });
			return;
		}

		if (f === 'qmynh') {
			// Giant 3D Minecraft TNT Block dropping onto p2 & blasting a golden shockwave
			const g = new THREE.Group();
			g.position.set(p2.x, 0, p2.z);
			const tnt = new THREE.Group();
			const redBody = new THREE.Mesh(sharedGeos.box, makeMat('#dc2626', 0.98));
			redBody.scale.set(0.86, 0.86, 0.86);
			const whiteBand = new THREE.Mesh(sharedGeos.box, makeMat('#f8fafc', 0.98));
			whiteBand.scale.set(0.88, 0.28, 0.88);
			const topCap = new THREE.Mesh(sharedGeos.box, makeMat('#1e293b', 0.98));
			topCap.scale.set(0.54, 0.06, 0.54);
			topCap.position.y = 0.44;
			tnt.add(redBody, whiteBand, topCap, makeGlowSprite('#fde047', 1.8, 0.72));
			tnt.position.y = 3.1;
			tnt.userData.role = 'tntDrop';
			g.add(tnt);
			const blast = new THREE.Mesh(sharedGeos.dome, makeMat('#f97316', 0.42, true));
			blast.scale.setScalar(1.3);
			blast.userData.role = 'expand';
			g.add(blast);
			addEffect({ kind: 'skill', mesh: g, life: 0, maxLife: 0.98 });
			return;
		}

		if (f === 'wildfire' || f === 'wildfire_erupt') {
			// 4 blazing rotating 3D golden-flame shield plates expanding around caster
			const g = new THREE.Group();
			g.position.set(p1.x, 0.72, p1.z);
			for (let k = 0; k < 4; k++) {
				const plate = new THREE.Mesh(sharedGeos.box, makeMat(k % 2 === 0 ? '#f97316' : '#f5c451', 0.94, true));
				plate.scale.set(0.52, 0.92, 0.14);
				plate.userData.role = 'shieldOrbit';
				plate.userData.baseAngle = (Math.PI * 2 * k) / 4;
				plate.userData.radius = f === 'wildfire_erupt' ? 1.75 : 1.05;
				g.add(plate);
			}
			addEffect({ kind: 'skill', mesh: g, life: 0, maxLife: 0.92 });
			return;
		}

		if (f === 'blaze' || f === 'breeze') {
			const g = new THREE.Group();
			if (f === 'breeze') {
				// Stacked translucent cyan Wind Cyclone funnel rings
				g.position.set(p2.x, 0, p2.z);
				for (let k = 0; k < 4; k++) {
					const ring = new THREE.Mesh(sharedGeos.torus, makeMat(k % 2 === 0 ? '#bae6fd' : '#38bdf8', 0.82, true));
					ring.rotation.x = Math.PI / 2;
					ring.position.y = 0.2 + k * 0.42;
					ring.scale.setScalar(0.65 + k * 0.34);
					ring.userData.role = 'cyclone';
					ring.userData.baseY = ring.position.y;
					ring.userData.spinDir = k % 2 === 0 ? 1 : -1;
					g.add(ring);
				}
			} else {
				// Spinning 3D Blaze Fire Rod ring around p1 + impact blast
				g.position.set(p1.x, 0.78, p1.z);
				for (let k = 0; k < 6; k++) {
					const rod = new THREE.Mesh(sharedGeos.box, makeMat('#fde047', 0.96, true));
					rod.scale.set(0.14, 0.76, 0.14);
					rod.userData.role = 'shieldOrbit';
					rod.userData.baseAngle = (Math.PI * 2 * k) / 6;
					rod.userData.radius = 1.15;
					g.add(rod);
				}
			}
			addEffect({ kind: 'skill', mesh: g, life: 0, maxLife: 0.88 });
			return;
		}

		if (f === 'golden_eden') {
			// Radiant golden sunburst dome + arcing Golden Friendship orb
			const g = new THREE.Group();
			g.position.set(p2.x, 0.04, p2.z);
			const dome = new THREE.Mesh(sharedGeos.dome, makeMat('#fde047', 0.38, true));
			dome.scale.setScalar(1.65);
			dome.userData.role = 'expand';
			const halo = new THREE.Mesh(sharedGeos.torus, makeMat('#f5c451', 0.92, true));
			halo.rotation.x = Math.PI / 2;
			halo.position.y = 0.25;
			halo.scale.setScalar(1.55);
			halo.userData.role = 'whirlpool';
			halo.userData.spinDir = 1;
			g.add(dome, halo, makeGlowSprite('#fef08a', 2.8, 0.9, true));
			addEffect({ kind: 'skill', mesh: g, life: 0, maxLife: 1.0 });
			return;
		}

		if (f === 'longn' || f === 'pillager' || f === 'skeleton' || f === 'stray' || f === 'bogged' || f === 'parched') {
			// Multi-arrow 3D fan volley
			const count = f === 'longn' ? 5 : 3;
			const spread = f === 'longn' ? 0.22 : 0.16;
			const arrowCol = f === 'longn' ? '#fde047' : f === 'stray' ? '#67e8f9' : f === 'bogged' ? '#84cc16' : f === 'parched' ? '#eab308' : col1;
			for (let k = 0; k < count; k++) {
				const off = (k - (count - 1) / 2) * spread;
				const ang = yaw + off;
				const len = Math.max(1.8, dist);
				const end = new THREE.Vector3(p1.x + Math.sin(ang) * len, p2.y, p1.z + Math.cos(ang) * len);
				const proj = buildProjectileVisual('arrow', arrowCol, '#ffffff', f === 'longn' ? 1.25 : 1.0);
				proj.position.copy(p1);
				proj.lookAt(end);
				addEffect({
					kind: 'projectile',
					mesh: proj,
					start: p1.clone(),
					end,
					arcHeight: 0.22,
					trailColors: [arrowCol, '#ffffff'],
					trailTimer: 0,
					life: 0,
					maxLife: 0.34,
				});
			}
			return;
		}

		if (f === 'guardian' || f === 'elder_guardian') {
			// Intense dual-core prismarine/gold charging 3D laser beam
			spawnBeam(p1, p2, f === 'elder_guardian' ? '#f5c451' : '#38bdf8', '#fef08a', 0.65, f === 'elder_guardian' ? 0.24 : 0.18, false);
			return;
		}

		if (f === 'salmon') {
			// 4 parallel high-pressure 3D water jets from p1 to p2
			const perpX = Math.cos(yaw);
			const perpZ = -Math.sin(yaw);
			for (let k = -1.5; k <= 1.5; k += 1) {
				const o1 = p1.clone().add(new THREE.Vector3(perpX * k * 0.2, 0, perpZ * k * 0.2));
				const o2 = p2.clone().add(new THREE.Vector3(perpX * k * 0.2, 0, perpZ * k * 0.2));
				spawnBeam(o1, o2, '#38bdf8', '#e0f2fe', 0.45, 0.09, false);
			}
			return;
		}

		if (f === 'pufferfish') {
			// 8 radiating 3D toxic poison spikes bursting outward from p1
			const g = new THREE.Group();
			g.position.set(p1.x, 0.55, p1.z);
			for (let k = 0; k < 8; k++) {
				const a = (Math.PI * 2 * k) / 8;
				const sp = new THREE.Mesh(sharedGeos.shard, makeMat(k % 2 === 0 ? '#fde047' : '#84cc16', 0.96, true));
				sp.rotation.z = -Math.PI / 2;
				sp.rotation.y = -a;
				sp.userData.role = 'spikeOut';
				sp.userData.dx = Math.cos(a);
				sp.userData.dz = Math.sin(a);
				g.add(sp);
			}
			addEffect({ kind: 'skill', mesh: g, life: 0, maxLife: 0.68 });
			return;
		}

		if (f === 'komodo_dragon' || f === 'sniffer' || f === 'creaking_drop') {
			// Tumbling 3D boulders/ancient rocks dropping onto p2
			const g = new THREE.Group();
			g.position.set(p2.x, 0, p2.z);
			for (let k = 0; k < 3; k++) {
				const rock = new THREE.Mesh(sharedGeos.icosa, makeMat(f === 'komodo_dragon' ? '#a16207' : '#65a30d', 0.95));
				rock.scale.setScalar(0.56 - k * 0.08);
				rock.position.set((k - 1) * 0.52, 2.8 + k * 0.45, (k % 2 === 0 ? 1 : -1) * 0.35);
				rock.userData.role = 'boulder';
				rock.userData.startY = rock.position.y;
				rock.userData.endY = 0.3;
				g.add(rock);
			}
			addEffect({ kind: 'skill', mesh: g, life: 0, maxLife: 0.85 });
			return;
		}

		if (f === 'spider' || f === 'cave_spider') {
			// 3D radial white-silk ground cobweb mesh at p2
			const g = new THREE.Group();
			g.position.set(p2.x, 0.08, p2.z);
			for (let k = 0; k < 6; k++) {
				const strand = new THREE.Mesh(sharedGeos.box, makeMat('#f8fafc', 0.82, true));
				strand.scale.set(2.3, 0.03, 0.045);
				strand.rotation.y = (Math.PI * k) / 6;
				strand.userData.role = 'pulse';
				g.add(strand);
			}
			const webRing = new THREE.Mesh(sharedGeos.torus, makeMat('#e2e8f0', 0.78, true));
			webRing.rotation.x = Math.PI / 2;
			webRing.scale.setScalar(1.35);
			webRing.userData.role = 'ring';
			g.add(webRing);
			addEffect({ kind: 'skill', mesh: g, life: 0, maxLife: 0.88 });
			return;
		}

		if (f === 'witch') {
			// Arcing splash potion bottle + expanding toxic emerald-purple puddle
			const bottle = buildProjectileVisual('potion', '#84cc16', '#c084fc', 1.25);
			bottle.position.copy(p1);
			addEffect({
				kind: 'projectile',
				mesh: bottle,
				start: p1.clone(),
				end: p2.clone(),
				arcHeight: 1.45,
				trailColors: ['#84cc16', '#c084fc'],
				trailTimer: 0,
				life: 0,
				maxLife: 0.38,
			});
			const g = new THREE.Group();
			g.position.set(p2.x, 0.06, p2.z);
			const puddle = new THREE.Mesh(sharedGeos.plane, makeMat('#84cc16', 0.72, true, texs.glow));
			puddle.rotation.x = -Math.PI / 2;
			puddle.scale.setScalar(2.4);
			puddle.userData.role = 'expand';
			g.add(puddle);
			addEffect({ kind: 'skill', mesh: g, life: 0, maxLife: 0.92 });
			return;
		}

		if (f === 'capybara' || f === 'moobloom' || f === 'cleric' || f === 'allay' || f === 'happy_ghast' || f === 'ocean_coral') {
			// Radiant 3D healing sanctuary dome / steaming turquoise hot-spring pool
			const g = new THREE.Group();
			g.position.set(p2.x, 0.05, p2.z);
			const dome = new THREE.Mesh(sharedGeos.dome, makeMat(f === 'capybara' ? '#38bdf8' : '#4ade80', 0.32, true));
			dome.scale.setScalar(1.55);
			dome.userData.role = 'pulse';
			const halo = new THREE.Mesh(sharedGeos.torus, makeMat('#bbf7d0', 0.88, true));
			halo.rotation.x = Math.PI / 2;
			halo.position.y = 0.22;
			halo.scale.setScalar(1.45);
			halo.userData.role = 'whirlpool';
			halo.userData.spinDir = 1;
			g.add(dome, halo);
			addEffect({ kind: 'skill', mesh: g, life: 0, maxLife: 0.92 });
			return;
		}

		if (f === 'great_white_shark' || f === 'crocodile' || f === 'alligator' || f === 'zombie') {
			// 3D snapping jaw fangs closing sharply around p2
			const g = new THREE.Group();
			g.position.set(p2.x, 0.55, p2.z);
			g.rotation.y = yaw;
			for (const side of [-1, 1]) {
				const jawGrp = new THREE.Group();
				for (let k = -1; k <= 1; k++) {
					const tooth = new THREE.Mesh(sharedGeos.shard, makeMat(f === 'great_white_shark' ? '#f8fafc' : '#fda4af', 0.96));
					tooth.position.set(k * 0.28, 0, 0.25);
					tooth.scale.set(0.65, 0.72, 0.65);
					if (side === 1) tooth.rotation.x = Math.PI;
					jawGrp.add(tooth);
				}
				jawGrp.position.y = side * 0.52;
				jawGrp.userData.role = side === 1 ? 'jawUpper' : 'jawLower';
				g.add(jawGrp);
			}
			addEffect({ kind: 'skill', mesh: g, life: 0, maxLife: 0.68 });
			return;
		}

		if (f === 'drowned') {
			// Spinning glowing cyan 3D Trident impaling from p1 to p2
			const proj = buildProjectileVisual('trident', '#38bdf8', '#e0f2fe', 1.45);
			proj.position.copy(p1);
			proj.lookAt(p2);
			addEffect({
				kind: 'projectile',
				mesh: proj,
				start: p1.clone(),
				end: p2.clone(),
				arcHeight: 0.28,
				trailColors: ['#38bdf8', '#e0f2fe'],
				trailTimer: 0,
				life: 0,
				maxLife: 0.36,
			});
			return;
		}

		if (f === 'iron_golem_inferno' || f === 'iron_golem' || f === 'ravager' || f === 'hoglin' || f === 'zoglin') {
			// Earth-shattering seismic slam + erupting stone slabs around p2
			const g = new THREE.Group();
			g.position.set(p2.x, 0, p2.z);
			for (let k = 0; k < 6; k++) {
				const a = (Math.PI * 2 * k) / 6;
				const slab = new THREE.Mesh(sharedGeos.box, makeMat(f === 'iron_golem_inferno' ? '#f97316' : '#94a3b8', 0.94));
				slab.scale.set(0.38, 0.92, 0.32);
				slab.position.set(Math.cos(a) * 1.05, 0.05, Math.sin(a) * 1.05);
				slab.rotation.y = -a;
				slab.rotation.z = 0.25;
				slab.userData.role = 'iceSpike';
				slab.userData.delay = k * 0.025;
				g.add(slab);
			}
			addEffect({ kind: 'skill', mesh: g, life: 0, maxLife: 0.88 });
			return;
		}

		if (/creeper/.test(f)) {
			// Multi-layered glowing fusion blast dome
			const g = new THREE.Group();
			g.position.set(p2.x, 0.06, p2.z);
			const inner = new THREE.Mesh(sharedGeos.dome, makeMat('#fef08a', 0.62, true));
			inner.scale.setScalar(1.15);
			inner.userData.role = 'expand';
			const outer = new THREE.Mesh(sharedGeos.dome, makeMat('#4ade80', 0.34, true));
			outer.scale.setScalar(1.7);
			outer.userData.role = 'expand';
			g.add(outer, inner);
			addEffect({ kind: 'skill', mesh: g, life: 0, maxLife: 0.85 });
		}
	}

	function handleEvents(events, unitAnimMap, ensureAnim) {
		if (!Array.isArray(events)) return;
		const seenBasicAttacks = new Set();
		for (const e of events) {
			const opts = {
				isBreezeForm: e.isBreezeForm,
				frogVariant: e.frogVariant,
				zombieNautilusForm: e.zombieNautilusForm,
			};
			const prof = getChampProfile(e.champId, opts);
			const atk = prof.attack;
			const sk = prof.skill;
			const themePal = THEME_COLORS[e.theme] || [atk.primary, atk.secondary, '#ffffff'];

			if (e.type === 'attack') {
				const p1 = tileToWorld(e.x1, e.z1, 0.78);
				const p2 = tileToWorld(e.x2, e.z2, 0.65);
				const dist2D = Math.hypot(p2.x - p1.x, p2.z - p1.z);
				const isRanged = Boolean(e.ranged || dist2D > 1.75);
				seenBasicAttacks.add(`${e.champId}|${e.x1}|${e.z1}|${e.x2}|${e.z2}`);

				const a = unitAnimMap?.get(e.attackerId) || ensureAnim?.(e.attackerId, p1.x, p1.z);
				if (a) {
					a.lungeT = 1.0;
					a.isRanged = isRanged;
					if (dist2D > 0.06) {
						a.actionTargetYaw = Math.atan2(p2.x - p1.x, p2.z - p1.z);
						a.actionFaceLockT = 0.30;
					}
				}

				soundEngine.playAttack(e.champId, opts);

				if (isRanged) {
					if (/beam|laser|lightning|volt|tongue|chain/.test(atk.shape)) {
						spawnBeam(
							p1,
							p2,
							atk.primary,
							atk.secondary,
							0.24,
							0.12 * (atk.size || 1),
							/lightning|volt|chain/.test(atk.shape)
						);
						spawnParticles(p2.x, p2.y, p2.z, [atk.primary, atk.secondary], 6, 2.2, { size: 0.14 });
					} else {
						const proj = buildProjectileVisual(atk.shape, atk.primary, atk.secondary, atk.size || 0.95);
						proj.position.copy(p1);
						proj.lookAt(p2);
						addEffect({
							kind: 'projectile',
							mesh: proj,
							start: p1.clone(),
							end: p2.clone(),
							arcHeight: /glob|potion|egg|mud|snow|rock|boulder|slime|honey|seed|carrot/.test(atk.shape) ? 0.92 : 0.24,
							trailColors: [atk.primary, atk.secondary],
							trailTimer: 0,
							life: 0,
							maxLife: 0.23,
						});
					}
				} else {
					const slash = buildMeleeVisual(atk.shape, atk.primary, atk.secondary, atk.size || 1.0);
					_vMid.copy(p1).lerp(p2, 0.76);
					slash.position.copy(_vMid);
					slash.rotation.y = Math.atan2(p2.x - p1.x, p2.z - p1.z);
					addEffect({
						kind: 'melee',
						mesh: slash,
						life: 0,
						maxLife: 0.22,
					});
					spawnParticles(p2.x, p2.y, p2.z, [atk.primary, atk.secondary], 5, 2.1, { size: 0.14, life: 0.28, spark: true });
				}
			} else if (e.type === 'cast') {
				const p = tileToWorld(e.x, e.z, 0.05);
				const a = unitAnimMap?.get(e.unitId) || ensureAnim?.(e.unitId, p.x, p.z);
				if (a) a.castT = 1.0;

				soundEngine.playSkill(e.champId, opts);
				flashLight(p.x, 0.75, p.z, sk.primary, 3.6, 0.44);

				const tx = Number.isFinite(e.tx) ? e.tx : e.x;
				const tz = Number.isFinite(e.tz) ? e.tz : e.z;
				const targetPos = tileToWorld(tx, tz, 0.05);
				const castDist = Math.hypot(targetPos.x - p.x, targetPos.z - p.z);

				// Only lock facing toward cast target when target is meaningfully distinct from caster
				// (prevents self-buff skills from snapping to a fixed 0-radian direction!)
				if (a && castDist > 0.14) {
					a.actionTargetYaw = Math.atan2(targetPos.x - p.x, targetPos.z - p.z);
					a.actionFaceLockT = 0.38;
				}

				const skillMesh = buildSkillVisual(sk.shape, sk.primary, sk.secondary, sk.accent || '#ffffff', (sk.scale || 1.28) * 1.08);
				const spawnAtTarget = /drop|meteor|ice|fang|eruption|beam|laser|breach|chomp|pillar/.test(sk.shape) && castDist > 0.14;
				skillMesh.position.set(spawnAtTarget ? targetPos.x : p.x, 0.04, spawnAtTarget ? targetPos.z : p.z);
				addEffect({
					kind: 'skill',
					mesh: skillMesh,
					life: 0,
					maxLife: 0.76,
				});

				spawnParticles(p.x, 0.65, p.z, [sk.primary, sk.secondary, sk.accent || '#ffffff'], 14, 3.2, {
					size: 0.2,
					life: 0.56,
					spark: true,
				});
			} else if (e.type === 'skillFx') {
				const p1 = tileToWorld(e.x1, e.z1, 0.58);
				const p2 = tileToWorld(e.x2 ?? e.x1, e.z2 ?? e.z1, 0.58);
				const fxChamp = e.champId || String(e.fx || '').replace(/_(fuse|wool|howl|stomp|blast|rage|erupt|p2|chomp|green|warm|cold|drop|death|summon|split|inferno|clone|hazard|web|4|prep|hit|ad|ap|slam)$/, '');
				const fxProf = getChampProfile(fxChamp, opts);
				const col1 = e.color || fxProf.skill.primary || themePal[0];
				const col2 = fxProf.skill.secondary || themePal[1];
				const col3 = fxProf.skill.accent || '#ffffff';
				const isMajor = MAJOR_SKILL_FX.has(e.fx) || MAJOR_SKILL_FX.has(fxChamp);

				// 1. High-definition bespoke camera-projected signature VFX (longer, clearer readability)
				addOverlay({
					kind: 'skillFx',
					fx: e.fx,
					p1: p1.clone(),
					p2: p2.clone(),
					color: col1,
					life: 0,
					maxLife: isMajor ? 1.05 : 0.82,
				});

				// 2. True 3D volumetric signature spell geometry matching each mob's skill description
				spawnSignature3DSkill(e.fx, p1, p2, col1, col2, col3);

				// 3. Real 3D floor shockwave + dynamic arena lighting + glowing particles
				flashLight(p2.x, 0.75, p2.z, col1, isMajor ? 4.4 : 3.6, isMajor ? 0.48 : 0.38);
				spawnRing(p2.x, p2.z, isMajor ? 1.45 : 1.15, col1, isMajor ? 0.58 : 0.46);
				spawnParticles(p2.x, 0.6, p2.z, [col1, col2, col3], isMajor ? 16 : 11, isMajor ? 3.4 : 2.9, {
					size: isMajor ? 0.21 : 0.17,
					life: isMajor ? 0.58 : 0.48,
					spark: true,
				});
			} else if (e.type === 'hit') {
				const p = tileToWorld(e.x, e.z, 0.68);
				const a = unitAnimMap?.get(e.targetId);
				if (a) {
					a.hitFlashT = 1.0;
					a.shakeT = 1.0;
				}
				if (e.isCrit || e.isSkill) {
					soundEngine.playHit(Boolean(e.isCrit), Boolean(e.isSkill));
				}
				const hitCol = e.isCrit ? '#fb923c' : e.isTrue ? '#fde047' : e.isMagic ? '#c084fc' : themePal[0];
				addOverlay({
					kind: 'hitFlash',
					p1: p.clone(),
					p2: p.clone(),
					color: hitCol,
					isCrit: Boolean(e.isCrit),
					life: 0,
					maxLife: e.isCrit ? 0.26 : 0.18,
				});
				spawnParticles(p.x, p.y, p.z, themePal, e.isCrit ? 8 : 3, e.isCrit ? 3.2 : 2.0, {
					size: e.isCrit ? 0.16 : 0.12,
					life: 0.3,
					spark: Boolean(e.isCrit),
				});
				const color = e.isCrit ? '#fb923c' : e.isTrue ? '#fde047' : e.isMagic ? '#c084fc' : '#f8fafc';
				const label = e.isCrit ? `✦${e.amount}` : `${e.amount}`;
				spawnFloatingText(p.x, p.y, p.z, label, color, e.isCrit ? 1.28 : e.isSkill ? 1.12 : 0.96);
			} else if (e.type === 'heal') {
				const p = tileToWorld(e.x, e.z, 0.65);
				soundEngine.playHeal();
				spawnParticles(p.x, p.y, p.z, THEME_COLORS.heal, 7, 1.3, {
					size: 0.16,
					gravity: -2.2,
					upBias: 1.6,
					life: 0.52,
					spark: true,
				});
				spawnFloatingText(p.x, p.y + 0.15, p.z, `+${e.amount}`, '#4ade80', 1.04);
			} else if (e.type === 'death') {
				const p = tileToWorld(e.x, e.z, 0.45);
				soundEngine.playDeath(e.champId || 'zombie');
				flashLight(p.x, 0.6, p.z, '#fb7185', 2.6, 0.3);
				spawnParticles(p.x, p.y, p.z, ['#fb7185', ...themePal], 16, 3.6, { size: 0.18, life: 0.56 });
				spawnRing(p.x, p.z, 1.1, '#fb7185', 0.42);
			} else if (e.type === 'teleport') {
				const p1 = tileToWorld(e.x1, e.z1, 0.5);
				const p2 = tileToWorld(e.x2, e.z2, 0.5);
				soundEngine.playTeleport();
				flashLight(p2.x, 0.7, p2.z, '#c084fc', 2.8, 0.3);
				spawnRing(p1.x, p1.z, 0.95, '#a855f7', 0.35);
				spawnRing(p2.x, p2.z, 1.25, '#c084fc', 0.42);
				spawnParticles(p1.x, 0.6, p1.z, THEME_COLORS.void, 8, 2.4, { size: 0.15, spark: true });
				spawnParticles(p2.x, 0.6, p2.z, THEME_COLORS.void, 10, 2.8, { size: 0.16, spark: true });
			} else if (e.type === 'explosion') {
				const p = tileToWorld(e.x, e.z, 0.45);
				soundEngine.playExplosion();
				flashLight(p.x, 0.85, p.z, '#f97316', 4.5, 0.44);
				const dome = buildSkillVisual('explosion_nova', '#f97316', '#fde047', '#ef4444', (e.radius || 1.6) * 0.85);
				dome.position.set(p.x, 0.05, p.z);
				addEffect({ kind: 'skill', mesh: dome, life: 0, maxLife: 0.52 });
				addOverlay({ kind: 'explosion', p1: p.clone(), p2: p.clone(), radius: e.radius || 1.5, life: 0, maxLife: 0.48 });
				spawnParticles(p.x, 0.55, p.z, THEME_COLORS.explosion, 20, 4.4, { size: 0.21, life: 0.54, spark: true });
			} else if (e.type === 'knockup') {
				const p2 = tileToWorld(e.x2 ?? e.x1, e.z2 ?? e.z1, 0.3);
				spawnRing(p2.x, p2.z, 1.15, '#eab308', 0.4);
				addOverlay({ kind: 'knockup', p1: p2.clone(), p2: p2.clone(), life: 0, maxLife: 0.4 });
				spawnParticles(p2.x, 0.3, p2.z, ['#eab308', '#fef08a'], 9, 3.4, { upBias: 3.2, size: 0.16, spark: true });
			} else if (e.type === 'beam' || e.type === 'allyBeam') {
				const p1 = tileToWorld(e.x1, e.z1, 0.72);
				const p2 = tileToWorld(e.x2, e.z2, 0.72);
				const c1 = e.type === 'allyBeam' ? '#4ade80' : e.color || themePal[0];
				const c2 = e.type === 'allyBeam' ? '#bbf7d0' : themePal[1];
				spawnBeam(p1, p2, c1, c2, 0.32, e.type === 'allyBeam' ? 0.1 : 0.15, e.theme === 'lightning');
			} else if (e.type === 'projectile') {
				// Skip duplicate basic-attack projectile already spawned by the 'attack' event in this batch
				if (e.champId && seenBasicAttacks.has(`${e.champId}|${e.x1}|${e.z1}|${e.x2}|${e.z2}`)) continue;
				const p1 = tileToWorld(e.x1, e.z1, 0.78);
				const p2 = tileToWorld(e.x2, e.z2, 0.65);
				const proj = buildProjectileVisual(
					e.champId ? atk.shape : e.theme || 'orb',
					e.color || atk.primary || themePal[0],
					atk.secondary || themePal[1],
					atk.size || 0.95
				);
				proj.position.copy(p1);
				proj.lookAt(p2);
				addEffect({
					kind: 'projectile',
					mesh: proj,
					start: p1.clone(),
					end: p2.clone(),
					arcHeight: 0.35,
					trailColors: [e.color || atk.primary, atk.secondary],
					trailTimer: 0,
					life: 0,
					maxLife: 0.26,
				});
			} else if (e.type === 'slash') {
				if (e.champId && seenBasicAttacks.has(`${e.champId}|${e.x1}|${e.z1}|${e.x2}|${e.z2}`)) continue;
				const p1 = tileToWorld(e.x1, e.z1, 0.7);
				const p2 = tileToWorld(e.x2, e.z2, 0.7);
				const slash = buildMeleeVisual(atk.shape, e.color || atk.primary, atk.secondary, 1.08);
				slash.position.copy(p2);
				slash.rotation.y = Math.atan2(p2.x - p1.x, p2.z - p1.z);
				addEffect({ kind: 'melee', mesh: slash, life: 0, maxLife: 0.24 });
			} else if (e.type === 'ring') {
				const p = tileToWorld(e.x, e.z, 0.1);
				spawnRing(p.x, p.z, e.radius || 1.3, e.color || themePal[0], 0.42);
			} else if (e.type === 'illusionClones') {
				const p = tileToWorld(e.x, e.z, 0.45);
				spawnRing(p.x, p.z, 1.5, '#c084fc', 0.56);
				addOverlay({ kind: 'illusionClones', p1: p.clone(), p2: p.clone(), life: 0, maxLife: 0.58 });
				spawnParticles(p.x, 0.6, p.z, THEME_COLORS.void, 12, 2.6, { size: 0.16, spark: true });
			}
		}
	}

	function update(dt) {
		// Decay dynamic 3D impact lights
		for (const slot of lightPool) {
			if (slot.light.intensity > 0) {
				slot.life += dt;
				const f = Math.max(0, 1 - slot.life / slot.maxLife);
				slot.light.intensity = slot.peak * f * f;
			}
		}

		// Update 3D effects
		for (let i = effects.length - 1; i >= 0; i--) {
			const ef = effects[i];
			ef.life += dt;
			const t = Math.min(1, ef.life / ef.maxLife);

			if (ef.kind === 'projectile') {
				ef.mesh.position.lerpVectors(ef.start, ef.end, t);
				ef.mesh.position.y += Math.sin(t * Math.PI) * (ef.arcHeight || 0.25);
				if (ef.mesh.userData.spinX) ef.mesh.rotation.x += ef.mesh.userData.spinX * dt;
				if (ef.mesh.userData.spinY) ef.mesh.rotation.y += ef.mesh.userData.spinY * dt;
				if (ef.mesh.userData.spinZ) ef.mesh.rotation.z += ef.mesh.userData.spinZ * dt;

				// Emit luminous wake trail sparkles
				ef.trailTimer = (ef.trailTimer || 0) + dt;
				if (ef.trailTimer >= 0.045) {
					ef.trailTimer = 0;
					spawnParticles(ef.mesh.position.x, ef.mesh.position.y, ef.mesh.position.z, ef.trailColors, 1, 0.5, {
						size: 0.13,
						gravity: 0.5,
						upBias: 0.15,
						life: 0.2,
						spread: 0.08,
						sprite: true,
					});
				}
			} else if (ef.kind === 'melee') {
				const sc = 0.72 + t * 0.65;
				ef.mesh.scale.setScalar(sc);
				ef.mesh.rotation.y += dt * 4.8;
				ef.mesh.traverse((o) => {
					if (o.material) o.material.opacity = Math.max(0, (1 - t) * 0.96);
				});
			} else if (ef.kind === 'beam') {
				const fade = 1 - t;
				ef.mesh.traverse((o) => {
					if (o.material) o.material.opacity = fade * 0.92;
				});
			} else if (ef.kind === 'ring') {
				const sc = 0.35 + t * ef.maxRadius;
				ef.mesh.scale.setScalar(sc);
				ef.mesh.traverse((o) => {
					if (o.material) o.material.opacity = (1 - t) * 0.9;
				});
			} else if (ef.kind === 'skill') {
				const fade = t < 0.68 ? 1 : (1 - t) / 0.32;
				for (const child of ef.mesh.children) {
					const role = child.userData.role;
					if (role === 'rune') {
						child.rotation.z += dt * 1.8;
						if (child.material) child.material.opacity = fade * 0.75;
					} else if (role === 'ring') {
						const sc = 0.6 + t * 2.2;
						child.scale.setScalar(sc);
						if (child.material) child.material.opacity = (1 - t) * 0.9;
					} else if (role === 'expand') {
						const sc = 0.35 + t * 1.4;
						child.scale.setScalar(sc);
						if (child.material) child.material.opacity = fade * 0.35;
					} else if (role === 'drop') {
						child.position.y = Math.max(0.32, 2.4 * (1 - t * 1.7));
						child.rotation.y += dt * 5;
						if (child.material) child.material.opacity = fade * 0.9;
					} else if (role === 'pulse') {
						const p = 0.85 + Math.sin(t * Math.PI) * 0.45;
						child.scale.x = child.scale.z = p;
						if (child.material) child.material.opacity = fade * 0.4;
					} else if (role === 'pulseSprite') {
						if (child.material) child.material.opacity = Math.sin(t * Math.PI) * 0.82;
					} else if (role === 'sonicRing') {
						const lt = Math.max(0, Math.min(1, (t - (child.userData.delay || 0)) * 1.55));
						child.visible = lt > 0;
						if (lt > 0) {
							child.position.lerpVectors(child.userData.start, child.userData.end, lt);
							child.scale.setScalar(0.55 + lt * 1.75);
							if (child.material) child.material.opacity = Math.sin(lt * Math.PI) * 0.96;
						}
					} else if (role === 'fang') {
						const lt = Math.max(0, Math.min(1, (t - (child.userData.delay || 0)) * 1.75));
						const pop = Math.sin(lt * Math.PI);
						child.scale.setScalar(Math.max(0.01, pop * 1.15));
						if (child.children.length >= 2) {
							const snap = lt > 0.45 ? Math.min(1, (lt - 0.45) * 4.5) : 0;
							child.children[0].rotation.z = 0.25 - snap * 0.32;
							child.children[1].rotation.z = -0.25 + snap * 0.32;
						}
					} else if (role === 'boulder' || role === 'tntDrop') {
						const dropT = Math.min(1, t * 1.9);
						const startY = child.userData.startY ?? 3.1;
						const endY = child.userData.endY ?? 0.45;
						child.position.y = startY + (endY - startY) * (dropT * dropT);
						child.rotation.y += dt * (role === 'tntDrop' ? 4.2 : 6.5);
						if (role === 'boulder') child.rotation.x += dt * 4.5;
						const visFade = role === 'tntDrop' && t > 0.62 ? Math.max(0, 1 - (t - 0.62) / 0.18) : fade;
						child.traverse((o) => {
							if (o.material) o.material.opacity = visFade * 0.96;
						});
					} else if (role === 'whirlpool') {
						child.rotation.z += dt * 6.5 * (child.userData.spinDir || 1);
						const sc = 0.72 + Math.sin(t * Math.PI) * 0.55;
						child.scale.setScalar(sc * 1.35);
						if (child.material) child.material.opacity = fade * 0.88;
					} else if (role === 'cyclone') {
						child.rotation.z += dt * 9.5 * (child.userData.spinDir || 1);
						child.position.y = (child.userData.baseY || 0.3) + t * 0.65;
						if (child.material) child.material.opacity = fade * 0.82;
					} else if (role === 'iceSpike') {
						const lt = Math.max(0, Math.min(1, (t - (child.userData.delay || 0)) * 2.1));
						const rise = Math.min(1, lt * 1.8);
						child.position.y = 0.05 + rise * 0.58;
						child.scale.y = Math.max(0.05, rise * 1.55);
						if (child.material) child.material.opacity = fade * 0.94;
					} else if (role === 'hellPillar') {
						const pulse = 0.65 + Math.sin(t * Math.PI) * 0.75;
						child.scale.x = child.scale.z = Math.max(0.12, pulse * 0.62);
						if (child.material) child.material.opacity = Math.sin(t * Math.PI) * 0.9;
					} else if (role === 'shieldOrbit') {
						const a = (child.userData.baseAngle || 0) + t * Math.PI * 3.2;
						const r = (child.userData.radius || 1.1) * (0.65 + t * 0.6);
						child.position.set(Math.cos(a) * r, Math.sin(t * Math.PI) * 0.25, Math.sin(a) * r);
						child.rotation.y = -a + Math.PI / 2;
						if (child.material) child.material.opacity = fade * 0.95;
					} else if (role === 'spikeOut') {
						const distOut = 0.25 + t * 1.75;
						child.position.set((child.userData.dx || 0) * distOut, 0, (child.userData.dz || 0) * distOut);
						if (child.material) child.material.opacity = fade * 0.96;
					} else if (role === 'jawUpper' || role === 'jawLower') {
						const snap = Math.sin(Math.min(1, t * 1.45) * Math.PI);
						const dirSign = role === 'jawUpper' ? 1 : -1;
						child.position.y = dirSign * (0.55 - snap * 0.42);
						child.traverse((o) => {
							if (o.material) o.material.opacity = fade * 0.96;
						});
					}
				}
			}

			if (ef.life >= ef.maxLife) {
				vfxRoot.remove(ef.mesh);
				disposeGroup(ef.mesh);
				effects.splice(i, 1);
			}
		}

		// Update 3D particles
		for (let i = particles.length - 1; i >= 0; i--) {
			const p = particles[i];
			p.life += dt;
			p.vy -= p.gravity * dt;
			p.mesh.position.x += p.vx * dt;
			p.mesh.position.y = Math.max(0.06, p.mesh.position.y + p.vy * dt);
			p.mesh.position.z += p.vz * dt;
			if (!p.isSprite) {
				p.mesh.rotation.x += dt * 6;
				p.mesh.rotation.y += dt * 5;
			}
			const fade = Math.max(0, 1 - p.life / p.maxLife);
			p.mesh.scale.setScalar(p.baseScale * (0.35 + fade * 0.65));
			p.mesh.material.opacity = fade * 0.92;
			if (p.life >= p.maxLife) {
				vfxRoot.remove(p.mesh);
				p.mesh.material.dispose();
				particles.splice(i, 1);
			}
		}

		// Update projected signature overlays
		for (let i = overlays.length - 1; i >= 0; i--) {
			overlays[i].life += dt;
			if (overlays[i].life >= overlays[i].maxLife) overlays.splice(i, 1);
		}

		// Update floating combat numbers
		for (let i = floatingTexts.length - 1; i >= 0; i--) {
			const ft = floatingTexts[i];
			ft.life += dt;
			ft.wy += dt * 1.4;
			if (ft.life >= ft.maxLife) floatingTexts.splice(i, 1);
		}
	}

	function drawProjectedVfx(ctx, projectToHud) {
		if (!overlays.length) return;
		for (const ov of overlays) {
			const p1 = projectToHud(ov.p1.x, ov.p1.y, ov.p1.z);
			const p2 = projectToHud(ov.p2.x, ov.p2.y, ov.p2.z);
			if (!p1?.visible && !p2?.visible) continue;
			// Measure exact local screen scale from 1 world unit around p2
			const pRef = projectToHud(ov.p2.x + 1.0, ov.p2.y, ov.p2.z);
			const pxPerUnit = pRef?.visible ? Math.hypot(pRef.x - p2.x, pRef.y - p2.y) : 56;
			const scale = Math.max(0.76, Math.min(1.82, (pxPerUnit / 56) * 1.18));
			renderProjectedOverlayEffect(ctx, ov, p1, p2, scale);
		}
	}

	function drawFloatingTexts(ctx, projectToHud) {
		for (const ft of floatingTexts) {
			const pt = projectToHud(ft.wx, ft.wy, ft.wz);
			if (!pt || !pt.visible) continue;
			const alpha = Math.max(0, 1 - ft.life / ft.maxLife);
			ctx.save();
			ctx.globalAlpha = Math.min(1, alpha * 1.45);
			ctx.font = `800 ${Math.round(14.5 * ft.scale)}px "Rajdhani", system-ui, sans-serif`;
			ctx.textAlign = 'center';
			ctx.textBaseline = 'middle';
			ctx.lineWidth = 3.4;
			ctx.strokeStyle = 'rgba(5, 10, 20, 0.94)';
			ctx.strokeText(ft.text, pt.x, pt.y);
			ctx.fillStyle = ft.color;
			ctx.fillText(ft.text, pt.x, pt.y);
			ctx.restore();
		}
	}

	function clear() {
		for (const slot of lightPool) {
			slot.light.intensity = 0;
			slot.life = slot.maxLife;
		}
		while (effects.length > 0) {
			const ef = effects.pop();
			if (ef.mesh) {
				vfxRoot.remove(ef.mesh);
				disposeGroup(ef.mesh);
			}
		}
		while (particles.length > 0) {
			const p = particles.pop();
			vfxRoot.remove(p.mesh);
			p.mesh.material.dispose();
		}
		overlays.length = 0;
		floatingTexts.length = 0;
	}

	function dispose() {
		clear();
		scene.remove(vfxRoot);
	}

	return {
		handleEvents,
		update,
		drawProjectedVfx,
		drawFloatingTexts,
		clear,
		dispose,
	};
}
