const gameData = require('../data/gameData.json');

const ORIGINS_BY_KEY = Object.fromEntries(gameData.origins.map((o) => [o.key, o]));
const CLASSES_BY_KEY = Object.fromEntries(gameData.classes.map((c) => [c.key, c]));
const ROLES_BY_KEY = gameData.roles;
const CHAMPS_BY_ID = Object.fromEntries(gameData.champions.map((c) => [c.id, c]));
const ITEMS_BY_ID = Object.fromEntries(gameData.items.map((it) => [it.id, it]));
const AUGMENTS_BY_ID = Object.fromEntries(gameData.augments.map((a) => [a.id, a]));

function getOriginTier(originKey, count, _emblemCount = 0) {
	const def = ORIGINS_BY_KEY[originKey];
	if (!def) return 0;
	if (originKey === 'GAME_WITH_THE_BOYS') {
		if (count === 1) return 1;
		if (count >= 4) return 2;
		return 0;
	}
	let tier = 0;
	for (const bp of def.breakpoints) {
		if (count >= bp) tier++;
	}
	return tier;
}

function getClassTier(classKey, count, _emblemCount = 0) {
	const def = CLASSES_BY_KEY[classKey];
	if (!def) return 0;
	let tier = 0;
	for (const bp of def.breakpoints) {
		if (count >= bp) tier++;
	}
	return tier;
}

function effectiveOrigins(unit) {
	const def = CHAMPS_BY_ID[unit.champId];
	if (!def) return [];
	if (unit.champId === 'nautilus') {
		return unit.zombieNautilusForm ? ['UNDEAD'] : ['VAST_OCEAN'];
	}
	return def.origins || [];
}

function effectiveClass(unit) {
	const def = CHAMPS_BY_ID[unit.champId];
	if (!def) return 'BRUISER';
	if ((def.origins || []).includes('SPOOKY_TWINS')) {
		return unit.boardRow >= 2 ? 'QUICKSTRIKER' : 'SORCERER';
	}
	return def.traitClass;
}

function effectiveRole(unit) {
	const def = CHAMPS_BY_ID[unit.champId];
	if (!def) return ROLES_BY_KEY.FIGHTER_AD;
	if ((def.origins || []).includes('SPOOKY_TWINS')) {
		return unit.boardRow >= 2 ? ROLES_BY_KEY.FIGHTER_AD : ROLES_BY_KEY.CASTER_AP;
	}
	return ROLES_BY_KEY[def.role] || ROLES_BY_KEY.FIGHTER_AD;
}

function syncNautilusForm(units) {
	let otherOcean = 0;
	let otherUndead = 0;
	const seen = new Set();
	for (const u of units) {
		if (!u || u.champId === 'ocean_coral' || u.champId === 'nautilus') continue;
		const def = CHAMPS_BY_ID[u.champId];
		if (!def) continue;
		if (!seen.has(u.champId)) {
			seen.add(u.champId);
			if (def.origins.includes('VAST_OCEAN')) otherOcean += def.traitMult || 1;
			if (def.origins.includes('UNDEAD')) otherUndead += def.traitMult || 1;
		}
		for (const itemId of u.itemIds || []) {
			const it = ITEMS_BY_ID[itemId];
			if (it?.emblemOrigin === 'VAST_OCEAN') otherOcean++;
			if (it?.emblemOrigin === 'UNDEAD') otherUndead++;
		}
	}
	const zombieForm = otherUndead > otherOcean;
	for (const u of units) {
		if (u && u.champId === 'nautilus') u.zombieNautilusForm = zombieForm;
	}
}

function computeTeamTraits(boardUnits, benchUnits = []) {
	syncNautilusForm(boardUnits);
	const originCounts = {};
	const classCounts = {};
	const originEmblems = {};
	const classEmblems = {};
	const seenIds = new Set();
	const bestCreeperByCost = {};

	for (const u of boardUnits) {
		if (!u || u.champId === 'ocean_coral') continue;
		const def = CHAMPS_BY_ID[u.champId];
		if (!def) continue;

		if (def.origins.includes('BOOM_BOOM')) {
			bestCreeperByCost[def.cost] = Math.max(bestCreeperByCost[def.cost] || 0, u.star || 1);
		}
		if (!seenIds.has(u.champId)) {
			seenIds.add(u.champId);
			const origs = effectiveOrigins(u);
			const isGolem = origs.includes('GOLEM');
			const baseMult = def.traitMult || 1;
			for (const o of origs) {
				if (o === 'BOOM_BOOM') continue;
				const mult = isGolem && o !== 'GOLEM' ? Math.max(2, baseMult) : baseMult;
				originCounts[o] = (originCounts[o] || 0) + mult;
			}
			const tc = effectiveClass(u);
			const cMult = isGolem ? Math.max(2, baseMult) : baseMult;
			classCounts[tc] = (classCounts[tc] || 0) + cMult;
		}

		for (const itemId of u.itemIds || []) {
			const it = ITEMS_BY_ID[itemId];
			if (!it) continue;
			if (it.emblemOrigin) {
				originCounts[it.emblemOrigin] = (originCounts[it.emblemOrigin] || 0) + 1;
				originEmblems[it.emblemOrigin] = (originEmblems[it.emblemOrigin] || 0) + 1;
			}
			if (it.emblemClass) {
				classCounts[it.emblemClass] = (classCounts[it.emblemClass] || 0) + 1;
				classEmblems[it.emblemClass] = (classEmblems[it.emblemClass] || 0) + 1;
			}
		}
	}

	const creeperStars = Object.values(bestCreeperByCost).reduce((a, b) => a + b, 0);
	if (creeperStars > 0) originCounts.BOOM_BOOM = creeperStars;

	for (const u of benchUnits) {
		if (!u) continue;
		const def = CHAMPS_BY_ID[u.champId];
		if (def && def.origins.includes('ANOMALY') && !seenIds.has(u.champId)) {
			seenIds.add(u.champId);
			originCounts.ANOMALY = (originCounts.ANOMALY || 0) + 1;
			const tc = effectiveClass(u);
			classCounts[tc] = (classCounts[tc] || 0) + 1;
		}
	}

	const originTiers = {};
	for (const [k, v] of Object.entries(originCounts)) {
		originTiers[k] = getOriginTier(k, v, originEmblems[k] || 0);
	}
	const classTiers = {};
	for (const [k, v] of Object.entries(classCounts)) {
		classTiers[k] = getClassTier(k, v, classEmblems[k] || 0);
	}

	return { originCounts, classCounts, originEmblems, classEmblems, originTiers, classTiers };
}

function hpAtStar(def, star) {
	if (star === 2) return def.hp * 1.8;
	if (star === 3) return def.hp * 3.24;
	if (star >= 4) return def.hp * 5.832;
	return def.hp;
}

function adAtStar(def, star) {
	if (star === 2) return def.ad * 1.5;
	if (star === 3) return def.ad * 2.25;
	if (star >= 4) return def.ad * 3.375;
	return def.ad;
}

function biomeDiversityMultiplier(count) {
	if (count <= 0) return 0;
	const table = [0, 1.0, 1.1, 1.25, 1.4, 1.6, 1.8, 2.0];
	return table[Math.min(7, count)];
}

module.exports = {
	gameData,
	ORIGINS_BY_KEY,
	CLASSES_BY_KEY,
	ROLES_BY_KEY,
	CHAMPS_BY_ID,
	ITEMS_BY_ID,
	AUGMENTS_BY_ID,
	getOriginTier,
	getClassTier,
	effectiveOrigins,
	effectiveClass,
	effectiveRole,
	syncNautilusForm,
	computeTeamTraits,
	hpAtStar,
	adAtStar,
	biomeDiversityMultiplier,
};
