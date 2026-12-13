// Exact client-side mirror of engine/matchEngine.js, engine/traitUtils.js, and engine/combatEngine.js
// Ensures zero discrepancies between displayed stats/streak gold and server simulation.

export function calcStreakGold(streak) {
	const s = Math.max(0, Number(streak) || 0);
	return s >= 6 ? 3 : s >= 5 ? 2 : s >= 3 ? 1 : 0;
}

export function hpAtStar(baseHp, star) {
	if (star === 2) return baseHp * 1.8;
	if (star === 3) return baseHp * 3.24;
	if (star >= 4) return baseHp * 5.832;
	return baseHp;
}

export function adAtStar(baseAd, star) {
	if (star === 2) return baseAd * 1.5;
	if (star === 3) return baseAd * 2.25;
	if (star >= 4) return baseAd * 3.375;
	return baseAd;
}

export function getEffectiveChampDef(def, unit = {}) {
	if (!def) return null;
	const effCost = unit.effectiveCost || def.cost;
	let out = { ...def, cost: effCost };

	if ((def.origins || []).includes('GAME_WITH_THE_BOYS') && unit.effectiveCost) {
		const c = unit.effectiveCost;
		const stats =
			def.id === 'longn'
				? { hp: 400 + 100 * c, ad: 35 + 5 * c, as: 0.60 + 0.04 * c, armor: 15 + 5 * c, mr: 15 + 5 * c }
				: def.id === 'golden_eden'
					? { hp: 400 + 100 * c, ad: 25 + 5 * c, as: 0.60 + 0.04 * c, armor: 15 + 5 * c, mr: 15 + 5 * c }
					: def.id === 'meow'
						? { hp: 560 + 128 * c, ad: 35 + 5 * c, as: 0.65 + 0.04 * c, armor: 25 + 7 * c, mr: 25 + 7 * c }
						: { hp: 440 + 110 * c, ad: 6 + 0.8 * c, as: 0.72 + 0.045 * c, armor: 10 + 4 * c, mr: 10 + 4 * c };
		out = { ...out, ...stats };
	}

	return out;
}

export function computeAccurateUnitStats(unit, baseDef, byItem = {}, byRole = {}) {
	if (!unit || !baseDef) return null;

	const def = getEffectiveChampDef(baseDef, unit);
	const star = unit.star || 1;
	const items = unit.itemIds || [];
	const boardRow = unit.boardRow ?? unit.row ?? 0;

	const isBreezeForm =
		Boolean(unit.isBreezeForm) ||
		((def.origins || []).includes('SPOOKY_TWINS') && boardRow >= 2 && unit.area !== 'bench');
	const zombieNautilusForm = Boolean(unit.zombieNautilusForm);
	const frogVariant = unit.frogVariant || 'temperate';

	const origins =
		unit.origins ||
		(def.id === 'nautilus' ? (zombieNautilusForm ? ['UNDEAD'] : ['VAST_OCEAN']) : def.origins || []);
	const traitClass =
		unit.traitClass || ((def.origins || []).includes('SPOOKY_TWINS') ? (isBreezeForm ? 'QUICKSTRIKER' : 'SORCERER') : def.traitClass);
	const roleKey =
		unit.roleKey || ((def.origins || []).includes('SPOOKY_TWINS') ? (isBreezeForm ? 'FIGHTER_AD' : 'CASTER_AP') : def.role);
	const role = byRole[roleKey] || {};

	const isSplitCopy = Boolean(unit.isSplitCopy);
	const hpScale = isSplitCopy ? 0.45 : 1.0;
	const statScale = isSplitCopy ? 0.65 : 1.0;

	const permAdStacks = unit.permanentAdStacks || 0;
	const ratKillStacks = unit.ratKillStacks || 0;
	const permApStacks = unit.permanentApStacks || 0;

	let maxHp = hpAtStar(def.hp || 0, star) * hpScale;
	let ad = adAtStar(def.ad || 0, star) * statScale * (1 + 0.01 * permAdStacks + 0.015 * ratKillStacks);
	let ap = (100 + permApStacks) * statScale;
	let as = (def.as || 0.7) * (1 + (role.bonusAttackSpeed || 0));
	let armor = def.armor || 0;
	let mr = def.mr || 0;
	let critChance = 0.25;
	let critDamage = 1.4;
	let omnivamp = 0;
	let damageAmp = 0;
	let durability = 0;
	let range = def.range || 1;
	let maxMana = def.maxMana || 0;
	let startMana = def.startMana || 0;
	let manaRegen = role.passiveManaRegen || 0;

	if (isBreezeForm) {
		const hpStarScale = star === 1 ? 1 : star === 2 ? 1.8 : star === 3 ? 3.24 : 5.832;
		const adStarScale = star === 1 ? 1 : star === 2 ? 1.5 : star === 3 ? 2.25 : 3.375;
		maxHp = 1100 * hpStarScale * hpScale;
		ad = 80 * adStarScale * statScale * (1 + 0.01 * permAdStacks);
		as = 0.85 * (1 + (role.bonusAttackSpeed || 0));
		armor = 60;
		mr = 60;
		maxMana = 100;
		startMana = 30;
		range = 1;
	}

	if (def.id === 'wither_skeleton' && (unit.effectiveCost || def.cost) === 4) {
		maxHp *= 1.25;
		ad *= 1.2;
		ap += 20;
	}

	if ((unit.witherEmpowerStacks || 0) > 0) {
		const ws = unit.witherEmpowerStacks;
		maxHp += 250 * ws;
		ad *= 1 + 0.2 * ws;
		ap += 25 * ws;
		as *= 1 + 0.15 * ws;
	}

	if (def.id === 'frog') {
		maxMana = frogVariant === 'warm' ? 100 : frogVariant === 'temperate' ? 50 : 60;
		range = frogVariant === 'temperate' ? 3 : 4;
	}

	let bAdPct = 0;
	let bApPct = 0;
	let bAsPct = 0;
	let bHpPct = 0;
	let dbCount = 0;
	let capCount = 0;
	let spellCritCount = 0;
	let hasIndomitable = false;

	for (const id of items) {
		const it = byItem[id];
		if (!it) continue;
		maxHp += it.hp || 0;
		bAdPct += it.ad || 0;
		bApPct += it.ap || 0;
		bAsPct += it.as || 0;
		armor += it.armor || 0;
		mr += it.mr || 0;
		critChance += (it.crit || 0) / 100;
		omnivamp += (it.omnivamp || 0) / 100;
		damageAmp += (it.dmgAmp || 0) / 100;
		durability += (it.durability || 0) / 100;
		manaRegen += it.manaRegen || 0;
		if (id === 'warmogs_armor') bHpPct += 0.18;
		if (id === 'sunfire_cape') bHpPct += 0.08;
		if (id === 'bramble_vest' || id === 'dragons_claw') bHpPct += 0.06;
		if (id === 'the_indomitable') hasIndomitable = true;
		if (id === 'blue_buff') startMana = Math.min(maxMana || 999, startMana + 10);
		if (id === 'protectors_vow') startMana = Math.min(maxMana || 999, startMana + 20);
		if (id === 'fishbones') range += 2;
		if (id === 'rapid_firecannon') range += 1;
		if (id === 'adaptive_helm') {
			if (role.isTank || role.isFighter) {
				armor += 30;
				mr += 30;
			} else {
				bAdPct += 10;
				bApPct += 10;
			}
		}
		if (id === 'deathblade') dbCount++;
		if (id === 'rabadons_deathcap') capCount++;
		if (id === 'infinity_edge' || id === 'jeweled_gauntlet') spellCritCount++;
	}

	if (hasIndomitable) bHpPct += 0.15;
	if (spellCritCount > 1) critDamage += 0.1 * (spellCritCount - 1);
	if (critChance > 1.0) {
		critDamage += Math.floor((critChance - 1.0) / 0.15) * 0.05;
		critChance = 1.0;
	}

	if (unit.isAlphaWildlife) {
		damageAmp += 0.15;
		manaRegen += 1.5;
	}

	maxHp *= 1 + bHpPct;
	ad *= (1 + bAdPct / 100) * Math.pow(1.15, dbCount);
	ap = (ap + bApPct) * Math.pow(1.15, capCount);
	if (def.id === 'komodo_dragon') {
		ap = 100 + (ap - 100) * 1.5 + 50;
	}
	as *= 1 + bAsPct / 100;

	return {
		effectiveCost: def.cost,
		origins,
		traitClass,
		roleKey,
		isBreezeForm,
		zombieNautilusForm,
		frogVariant,
		maxHp: Math.round(unit.maxHp ?? maxHp),
		hp: Math.max(0, Math.round(unit.hp ?? unit.maxHp ?? maxHp)),
		shield: Math.max(0, Math.round(unit.shield ?? 0)),
		maxMana: Math.round(unit.maxMana ?? maxMana),
		mana: Math.max(0, Math.round(unit.mana ?? startMana)),
		ad: Math.round(unit.ad ?? ad),
		ap: Math.round(unit.ap ?? ap),
		as: Number((unit.as ?? as).toFixed(2)),
		armor: Math.round(unit.armor ?? armor),
		mr: Math.round(unit.mr ?? mr),
		critChance: Math.round(unit.critChance ?? critChance * 100),
		critDamage: Math.round(unit.critDamage ?? critDamage * 100),
		omnivamp: Math.round(unit.omnivamp ?? omnivamp * 100),
		damageAmp: Math.round(unit.damageAmp ?? damageAmp * 100),
		durability: Math.round(unit.durability ?? durability * 100),
		manaRegen: Number((unit.manaRegen ?? manaRegen).toFixed(1)),
		range: unit.range ?? range,
	};
}
