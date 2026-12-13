#!/usr/bin/env node
/**
 * Syncs Origins, TraitClasses, Roles, Champions, Items, and Augments
 * directly from the Java mod sources into web-game/data/gameData.json.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '../..');
const CORE = path.join(ROOT, 'src/main/java/com/teamfightcraftic/core');
const OUT_DIR = path.join(__dirname, '../data');
const OUT_FILE = path.join(OUT_DIR, 'gameData.json');

function readJava(file) {
	return fs.readFileSync(path.join(CORE, file), 'utf8');
}

function unescapeJava(str) {
	return str.replace(/\\"/g, '"').replace(/\\\\/g, '\\');
}

function parseOrigins() {
	const src = readJava('Origin.java');
	const enumBlock = src.slice(src.indexOf('public enum Origin'), src.indexOf('private final String id;'));
	const re = /([A-Z0-9_]+)\("([^"]+)",\s*"([^"]+)",\s*new int\[\]\{([^}]*)\},\s*(true|false),\s*\r?\n\s*"((?:[^"\\]|\\.)*)"\)/g;
	const origins = [];
	const reqMax = {
		UNDEAD: 3,
		RAIDER: 2,
		MYTHIC: 2,
		REBEL_SWINE: 1,
		WILDLIFE: 1,
		SONG_OF_THE_SKY: 1,
		VOID_END: 1,
	};
	let m;
	while ((m = re.exec(enumBlock)) !== null) {
		const bps = m[4].trim() ? m[4].split(',').map((s) => Number(s.trim())) : [];
		origins.push({
			key: m[1],
			id: m[2],
			displayName: m[3],
			breakpoints: bps,
			hasEmblem: m[5] === 'true',
			requiredEmblemsForMaxTier: reqMax[m[1]] || 0,
			description: unescapeJava(m[6]),
		});
	}
	return origins;
}

function parseClasses() {
	const src = readJava('TraitClass.java');
	const enumBlock = src.slice(src.indexOf('public enum TraitClass'), src.indexOf('private final String id;'));
	const re = /([A-Z0-9_]+)\("([^"]+)",\s*"([^"]+)",\s*new int\[\]\{([^}]*)\},\s*\r?\n\s*"((?:[^"\\]|\\.)*)"\)/g;
	const classes = [];
	const reqMax = {
		MULTISTRIKER: 2,
		PIT_FIGHTER: 1,
		SORCERER: 1,
		RENEGADE: 1,
		CHOREOGRAPHER: 1,
	};
	let m;
	while ((m = re.exec(enumBlock)) !== null) {
		const bps = m[4].trim() ? m[4].split(',').map((s) => Number(s.trim())) : [];
		classes.push({
			key: m[1],
			id: m[2],
			displayName: m[3],
			breakpoints: bps,
			requiredEmblemsForMaxTier: reqMax[m[1]] || 0,
			description: unescapeJava(m[5]),
		});
	}
	return classes;
}

function parseRoles() {
	const src = readJava('ChampionRole.java');
	const re = /([A-Z0-9_]+)\("([^"]+)",\s*(true|false),\s*(true|false),\s*(true|false),\s*(-?\d+),\s*([\d.]+)f?,\s*([\d.]+)f?,\s*(-?\d+)\)/g;
	const roles = {};
	let m;
	while ((m = re.exec(src)) !== null) {
		roles[m[1]] = {
			key: m[1],
			displayName: m[2],
			magicDamage: m[3] === 'true',
			isTank: m[4] === 'true',
			isFighter: m[5] === 'true',
			manaPerAttack: Number(m[6]),
			passiveManaRegen: Number(m[7]),
			bonusAttackSpeed: Number(m[8]),
			targetPriority: Number(m[9]),
		};
	}
	return roles;
}

function parseChampions() {
	const src = readJava('ChampionRegistry.java');
	const champions = [];
	const re = /reg\("([^"]+)",\s*"([^"]+)",\s*"([^"]+)",\s*(\d+),\s*(\d+),\s*(\d+),\s*(true|false),\s*List\.of\(([^)]*)\),\s*TraitClass\.([A-Z0-9_]+),\s*ChampionRole\.([A-Z0-9_]+),\s*([\d.]+)f?,\s*([\d.]+)f?,\s*([\d.]+)f?,\s*([\d.]+)f?,\s*([\d.]+)f?,\s*(\d+),\s*(\d+),\s*([\d.]+)f?,\s*"((?:[^"\\]|\\.)*)"\)/g;
	let m;
	while ((m = re.exec(src)) !== null) {
		const origs = m[8].trim()
			? m[8].split(',').map((s) => s.trim().replace('Origin.', '')).filter(Boolean)
			: [];
		champions.push({
			id: m[1],
			displayName: m[2],
			entityId: m[3],
			cost: Number(m[4]),
			teamSlots: Number(m[5]),
			traitMult: Number(m[6]),
			inShop: m[7] === 'true',
			origins: origs,
			traitClass: m[9],
			role: m[10],
			hp: Number(m[11]),
			ad: Number(m[12]),
			as: Number(m[13]),
			armor: Number(m[14]),
			mr: Number(m[15]),
			startMana: Number(m[16]),
			maxMana: Number(m[17]),
			range: Number(m[18]),
			skillName: unescapeJava(m[19]),
		});
	}

	// Also add the 4 Game With The Boys champs with randomized/base stats matching randomizeBoysCosts (avg cost 3)
	const boys = [
		{ id: 'longn', displayName: 'Longn', entityId: 'minecraft:mannequin', cost: 2, teamSlots: 1, traitMult: 1, inShop: true, origins: ['GAME_WITH_THE_BOYS'], traitClass: 'DEADEYE', role: 'MARKSMAN_AD', hp: 600, ad: 45, as: 0.68, armor: 25, mr: 25, startMana: 15, maxMana: 85, range: 5, skillName: 'Mưa Tên Xuyên Phá' },
		{ id: 'golden_eden', displayName: 'Golden_Eden', entityId: 'minecraft:mannequin', cost: 3, teamSlots: 1, traitMult: 1, inShop: true, origins: ['GAME_WITH_THE_BOYS'], traitClass: 'SORCERER', role: 'CASTER_AP', hp: 700, ad: 40, as: 0.72, armor: 30, mr: 30, startMana: 0, maxMana: 140, range: 4, skillName: 'Ultimate Friendship Bomb' },
		{ id: 'meow', displayName: 'MeoW', entityId: 'minecraft:mannequin', cost: 4, teamSlots: 1, traitMult: 1, inShop: true, origins: ['GAME_WITH_THE_BOYS'], traitClass: 'QUICKSTRIKER', role: 'FIGHTER_AP', hp: 1072, ad: 55, as: 0.81, armor: 53, mr: 53, startMana: 40, maxMana: 120, range: 1, skillName: 'Bão Tuyết MeoW' },
		{ id: 'qmynh', displayName: 'QMynh', entityId: 'minecraft:mannequin', cost: 5, teamSlots: 1, traitMult: 1, inShop: true, origins: ['GAME_WITH_THE_BOYS'], traitClass: 'PRODIGY', role: 'CASTER_AP', hp: 900, ad: 10, as: 0.90, armor: 30, mr: 30, startMana: 0, maxMana: 140, range: 4, skillName: 'Siêu Bom QMynh' },
	];
	for (const b of boys) {
		if (!champions.some((c) => c.id === b.id)) champions.push(b);
	}
	attachSkillDescriptions(champions);
	return champions;
}

function attachSkillDescriptions(champions) {
	const skillPath = path.join(CORE, 'ChampionSkillDescriptions.java');
	if (!fs.existsSync(skillPath)) return;
	const src = fs.readFileSync(skillPath, 'utf8');
	const swStart = src.indexOf('return switch (id) {');
	const swEnd = src.indexOf('private static int r(', swStart);
	if (swStart < 0 || swEnd < 0) return;

	let body = src.slice(swStart + 'return switch (id) {'.length, swEnd);
	const defIdx = body.lastIndexOf('default -> "Kỹ năng đặc trưng');
	if (defIdx >= 0) body = body.slice(0, defIdx);

	const stripColors = (s) => String(s || '').replace(/§[0-9a-zA-Z]/g, '').replace(/\s+/g, ' ').trim();
	const __r = (v) => Math.round(v);
	const __pct = (ratio) => Math.round(ratio * 100) + '%';
	const __phy = (v) => `${v} ST vật lí`;
	const __mag = (v) => `${v} ST phép`;
	const __tru = (v) => `${v} ST chuẩn`;
	const __shd = (v) => `${v} Lá Chắn`;
	const __heal = (v) => `${v} Hồi Máu`;
	const __dot = (v) => `${v} ST độc`;

	function javaToJsExpr(code) {
		let js = code
			.replace(/(\d+\.\d+|\d+)f\b/g, '$1')
			.replace(/\bString\.format\("([^"]+)",\s*([^)]+)\)/g, (_, fmt, arg) => {
				const d = /\.(\d+)f/.exec(fmt);
				return `Number(${arg}).toFixed(${d ? d[1] : 2})`;
			})
			.replace(/\bswitch\s*\(([^)]+)\)\s*\{([^}]*)\}/g, (_, expr, inner) => {
				const arms = inner
					.replace(/case\s+([^->]+)->\s*([^;]+);/g, 'case $1: return ($2);')
					.replace(/default\s*->\s*([^;]+);/g, 'default: return ($1);');
				return `(() => { switch (${expr}) { ${arms} } })()`;
			})
			.replace(/\b(float|int|double|boolean|String)\s+/g, 'let ')
			.replace(/\byield\s+/g, 'return ')
			.replace(/"([^"]+)"\.equals\(([^)]+)\)/g, '("$1" === ($2))')
			.replace(/\bu\.definition\(\)\.id\(\)/g, 'u.id')
			.replace(/\bu\.star\(\)/g, 'star')
			.replace(/\bu\.effectiveCost\(\)/g, 'cost')
			.replace(/\bu\.attackSpeed\(\)/g, 'u.as')
			.replace(/\bu\.permanentApStacks/g, '0')
			.replace(/\bu\.permanentAdStacks/g, '0')
			.replace(/\bu\.ratKillStacks/g, '0')
			.replace(/\b([r])(?=\()/g, '__$1')
			.replace(/\bpct\(/g, '__pct(')
			.replace(/\bphy\(/g, '__phy(')
			.replace(/\bmag\(/g, '__mag(')
			.replace(/\btru\(/g, '__tru(')
			.replace(/\bshd\(/g, '__shd(')
			.replace(/\bheal\(/g, '__heal(')
			.replace(/\bdot\(/g, '__dot(');
		return js;
	}

	// Extract every `case "id" -> { ... }` or `case "id" -> expr;`
	const evaluators = {};
	const caseRe = /case\s+"([^"]+)"\s*->\s*/g;
	const matches = [];
	let m;
	while ((m = caseRe.exec(body)) !== null) {
		matches.push({ id: m[1], idx: m.index, bodyStart: m.index + m[0].length });
	}
	for (let i = 0; i < matches.length; i++) {
		const cur = matches[i];
		const rawSlice = body.slice(cur.bodyStart, i + 1 < matches.length ? matches[i + 1].idx : body.length).trim();
		let fnBody;
		if (rawSlice.startsWith('{')) {
			// strip matching outer { ... }
			const lastBrace = rawSlice.lastIndexOf('}');
			fnBody = javaToJsExpr(rawSlice.slice(1, lastBrace));
		} else {
			const semi = rawSlice.lastIndexOf(';');
			fnBody = 'return (' + javaToJsExpr(semi >= 0 ? rawSlice.slice(0, semi) : rawSlice) + ');';
		}
		try {
			evaluators[cur.id] = new Function(
				'u', 'star', 'cost', 'starMult', 'adStarMult', 'ad', 'ap', 'apM', 'hp', 'bc', 'apTag', 'pofMult',
				'__r', '__pct', '__phy', '__mag', '__tru', '__shd', '__heal', '__dot',
				fnBody
			);
		} catch (err) {
			console.warn(`[Warn] Failed compiling skill desc for ${cur.id}:`, err.message);
		}
	}

	for (const c of champions) {
		const fn = evaluators[c.id];
		if (!fn) continue;
		const byStar = {};
		for (const star of [1, 2, 3]) {
			const hpScale = star === 1 ? 1 : star === 2 ? 1.8 : 3.24;
			const adScale = star === 1 ? 1 : star === 2 ? 1.5 : 2.25;
			const starMult = star === 3 ? 2.55 : star === 2 ? 1.55 : 1.0;
			const adStarMult = star === 3 ? 1.22 : star === 2 ? 1.10 : 1.0;
			const hp = c.hp * hpScale;
			const ad = c.ad * adScale;
			const ap = 100;
			const u = {
				id: c.id,
				ad,
				ap,
				maxHp: hp,
				as: c.as,
				armor: c.armor,
				mr: c.mr,
				isAlphaWildlife: false,
				isBreezeForm: () => false,
				frogVariant: 'temperate',
			};
			try {
				byStar[star] = stripColors(fn(u, star, c.cost, starMult, adStarMult, ad, ap, 1.0, hp, 1, '100% AP', 1.0, __r, __pct, __phy, __mag, __tru, __shd, __heal, __dot));
			} catch (err) {
				console.warn(`[Warn] Eval error for ${c.id} ${star}★:`, err.message);
			}
		}
		if (byStar[1]) {
			c.skillDesc = byStar[1];
			c.skillDescByStar = byStar;
		}
	}
}

function parseItems() {
	const src = readJava('TftItemRegistry.java');
	const items = [];
	const push = (obj) => items.push(obj);

	for (const m of src.matchAll(/comp\("([^"]+)",\s*"([^"]+)",\s*([\d.]+),\s*([\d.]+),\s*([\d.]+),\s*([\d.]+),\s*([\d.]+),\s*([\d.]+),\s*([\d.]+),\s*([\d.]+)\);/g)) {
		push({ id: m[1], displayName: m[2], category: 'COMPONENT', recipe: null, hp: +m[3], ad: +m[4], ap: +m[5], as: +m[6], armor: +m[7], mr: +m[8], crit: +m[9], manaRegen: +m[10], omnivamp: 0, dmgAmp: 0, durability: 0, unique: false, passive: 'Mảnh trang bị cơ bản' });
	}
	for (const m of src.matchAll(/completed\("([^"]+)",\s*"([^"]+)",\s*"([^"]+)",\s*"([^"]+)",\s*([\d.]+),\s*([\d.]+),\s*([\d.]+),\s*([\d.]+),\s*([\d.]+),\s*([\d.]+),\s*([\d.]+),\s*([\d.]+),\s*([\d.]+),\s*([\d.]+),\s*([\d.]+),\s*(true|false),\s*"((?:[^"\\]|\\.)*)"\);/g)) {
		push({ id: m[1], displayName: m[2], category: 'COMPLETED', recipe: [m[3], m[4]], hp: +m[5], ad: +m[6], ap: +m[7], as: +m[8], armor: +m[9], mr: +m[10], crit: +m[11], manaRegen: +m[12], omnivamp: +m[13], dmgAmp: +m[14], durability: +m[15], unique: m[16] === 'true', passive: unescapeJava(m[17]) });
	}
	for (const m of src.matchAll(/tactician\("([^"]+)",\s*"([^"]+)",\s*"([^"]+)",\s*"([^"]+)",\s*"((?:[^"\\]|\\.)*)"\);/g)) {
		push({ id: m[1], displayName: m[2], category: 'TACTICIAN', recipe: [m[3], m[4]], hp: 0, ad: 0, ap: 0, as: 0, armor: 0, mr: 0, crit: 0, manaRegen: 0, omnivamp: 0, dmgAmp: 0, durability: 0, unique: false, passive: unescapeJava(m[5]) });
	}
	for (const m of src.matchAll(/originEmblem\("([^"]+)",\s*"([^"]+)",\s*(null|"[^"]+"),\s*Origin\.([A-Z0-9_]+),\s*([\d.]+),\s*([\d.]+),\s*([\d.]+),\s*([\d.]+),\s*([\d.]+),\s*([\d.]+),\s*([\d.]+),\s*([\d.]+)\);/g)) {
		const compB = m[3] === 'null' ? null : m[3].replace(/"/g, '');
		push({ id: m[1], displayName: m[2], category: 'EMBLEM', emblemOrigin: m[4], recipe: compB ? ['golden_shovel', compB] : null, hp: +m[5], ad: +m[6], ap: +m[7], as: +m[8], armor: +m[9], mr: +m[10], crit: +m[11], manaRegen: +m[12], omnivamp: 0, dmgAmp: 0, durability: 0, unique: true, passive: `Chủ sở hữu nhận thêm Tộc ${m[4]}.` });
	}
	for (const m of src.matchAll(/classEmblem\("([^"]+)",\s*"([^"]+)",\s*(null|"[^"]+"),\s*TraitClass\.([A-Z0-9_]+),\s*([\d.]+),\s*([\d.]+),\s*([\d.]+),\s*([\d.]+),\s*([\d.]+),\s*([\d.]+),\s*([\d.]+),\s*([\d.]+)\);/g)) {
		const compB = m[3] === 'null' ? null : m[3].replace(/"/g, '');
		push({ id: m[1], displayName: m[2], category: 'EMBLEM', emblemClass: m[4], recipe: compB ? ['frying_pan', compB] : null, hp: +m[5], ad: +m[6], ap: +m[7], as: +m[8], armor: +m[9], mr: +m[10], crit: +m[11], manaRegen: +m[12], omnivamp: 0, dmgAmp: 0, durability: 0, unique: true, passive: `Chủ sở hữu nhận thêm Hệ ${m[4]}.` });
	}
	for (const m of src.matchAll(/goldenSwine\("([^"]+)",\s*"([^"]+)",\s*([\d.]+),\s*([\d.]+),\s*([\d.]+),\s*([\d.]+),\s*([\d.]+),\s*([\d.]+),\s*"((?:[^"\\]|\\.)*)"\);/g)) {
		push({ id: m[1], displayName: m[2], category: 'GOLDEN_SWINE', recipe: null, hp: +m[3], ad: +m[4], ap: +m[5], as: +m[6], armor: +m[7], mr: +m[8], crit: 0, manaRegen: 0, omnivamp: 0, dmgAmp: 0, durability: 0, unique: true, passive: unescapeJava(m[9]) });
	}
	for (const m of src.matchAll(/artifact\("([^"]+)",\s*"([^"]+)",\s*([\d.]+),\s*([\d.]+),\s*([\d.]+),\s*([\d.]+),\s*([\d.]+),\s*([\d.]+),\s*([\d.]+),\s*([\d.]+),\s*([\d.]+),\s*([\d.]+),\s*([\d.]+),\s*(true|false),\s*"((?:[^"\\]|\\.)*)"\);/g)) {
		push({ id: m[1], displayName: m[2], category: 'ARTIFACT', recipe: null, hp: +m[3], ad: +m[4], ap: +m[5], as: +m[6], armor: +m[7], mr: +m[8], crit: +m[9], manaRegen: +m[10], omnivamp: +m[11], dmgAmp: +m[12], durability: +m[13], unique: m[14] === 'true', passive: unescapeJava(m[15]) });
	}
	for (const m of src.matchAll(/consumable\("([^"]+)",\s*"([^"]+)",\s*"((?:[^"\\]|\\.)*)"\);/g)) {
		push({ id: m[1], displayName: m[2], category: 'CONSUMABLE', recipe: null, hp: 0, ad: 0, ap: 0, as: 0, armor: 0, mr: 0, crit: 0, manaRegen: 0, omnivamp: 0, dmgAmp: 0, durability: 0, unique: false, passive: unescapeJava(m[3]) });
	}
	return items;
}

function parseAugments() {
	const src = readJava('AugmentRegistry.java');
	const augs = [];
	for (const m of src.matchAll(/reg\("([^"]+)",\s*"([^"]+)",\s*AugmentTier\.([A-Z]+),\s*"((?:[^"\\]|\\.)*)"\);/g)) {
		augs.push({ id: m[1], name: m[2], tier: m[3], description: unescapeJava(m[4]), requiredOrigin: null, requiredClass: null });
	}
	for (const m of src.matchAll(/regOrigin\("([^"]+)",\s*"([^"]+)",\s*AugmentTier\.([A-Z]+),\s*Origin\.([A-Z0-9_]+),\s*"((?:[^"\\]|\\.)*)"\);/g)) {
		augs.push({ id: m[1], name: m[2], tier: m[3], description: unescapeJava(m[5]), requiredOrigin: m[4], requiredClass: null });
	}
	for (const m of src.matchAll(/regClass\("([^"]+)",\s*"([^"]+)",\s*AugmentTier\.([A-Z]+),\s*TraitClass\.([A-Z0-9_]+),\s*"((?:[^"\\]|\\.)*)"\);/g)) {
		augs.push({ id: m[1], name: m[2], tier: m[3], description: unescapeJava(m[5]), requiredOrigin: null, requiredClass: m[4] });
	}
	return augs;
}

const data = {
	origins: parseOrigins(),
	classes: parseClasses(),
	roles: parseRoles(),
	champions: parseChampions(),
	items: parseItems(),
	augments: parseAugments(),
};

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.writeFileSync(OUT_FILE, JSON.stringify(data, null, 2), 'utf8');

console.log(`Synced -> ${OUT_FILE}`);
console.log(`Origins: ${data.origins.length}, Classes: ${data.classes.length}, Roles: ${Object.keys(data.roles).length}`);
console.log(`Champions: ${data.champions.length} (shop: ${data.champions.filter((c) => c.inShop).length})`);
console.log(`Items: ${data.items.length}, Augments: ${data.augments.length}`);
