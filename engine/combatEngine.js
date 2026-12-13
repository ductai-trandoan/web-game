const {
	ORIGINS_BY_KEY,
	CLASSES_BY_KEY,
	CHAMPS_BY_ID,
	ITEMS_BY_ID,
	ROLES_BY_KEY,
	computeTeamTraits,
	effectiveOrigins,
	effectiveClass,
	effectiveRole,
	hpAtStar,
	adAtStar,
	biomeDiversityMultiplier,
} = require('./traitUtils');
const { applyCombatStart } = require('./augmentEffects');

const COLS = 7;
const TOTAL_ROWS = 8;
const NORMAL_COMBAT_SEC = 30.0;
const TOTAL_COMBAT_SEC = 40.0;

function distTiles(ax, az, bx, bz) {
	return Math.hypot(ax - bx, az - bz);
}

function hexNeighbors(row, col) {
	const dirs =
		row % 2 === 0
			? [
				[0, -1],
				[0, 1],
				[1, 0],
				[1, 1],
				[-1, 0],
				[-1, 1],
			]
			: [
				[0, -1],
				[0, 1],
				[1, -1],
				[1, 0],
				[-1, -1],
				[-1, 0],
			];
	const res = [];
	for (const [dr, dc] of dirs) {
		const nr = row + dr;
		const nc = col + dc;
		if (nr >= 0 && nr < TOTAL_ROWS && nc >= 0 && nc < COLS) {
			res.push([nr, nc]);
		}
	}
	return res;
}

function toCube(row, col) {
	const q = col - Math.floor((row + 1) / 2);
	const r = row;
	const s = -q - r;
	return [q, r, s];
}

function hexDist(r1, c1, r2, c2) {
	const [q1, r1c, s1] = toCube(r1, c1);
	const [q2, r2c, s2] = toCube(r2, c2);
	return (Math.abs(q1 - q2) + Math.abs(r1c - r2c) + Math.abs(s1 - s2)) / 2;
}

class CombatUnit {
	constructor(src, isHome, row, col, isSplitCopy = false) {
		this.src = src;
		this.id = isSplitCopy ? `${src.uid}_slime_${Math.random().toString(36).slice(2, 6)}` : src.uid;
		this.champId = src.champId;
		this.def = CHAMPS_BY_ID[src.champId];
		this.effectiveCost = src.effectiveCost || this.def.cost;
		if ((this.def.origins || []).includes('GAME_WITH_THE_BOYS') && src.effectiveCost) {
			const c = src.effectiveCost;
			const stats = this.champId === 'longn'
				? { hp: 400 + 100 * c, ad: 35 + 5 * c, as: 0.60 + 0.04 * c, armor: 15 + 5 * c, mr: 15 + 5 * c }
				: this.champId === 'golden_eden'
					? { hp: 400 + 100 * c, ad: 25 + 5 * c, as: 0.60 + 0.04 * c, armor: 15 + 5 * c, mr: 15 + 5 * c }
					: this.champId === 'meow'
						? { hp: 560 + 128 * c, ad: 35 + 5 * c, as: 0.65 + 0.04 * c, armor: 25 + 7 * c, mr: 25 + 7 * c }
						: { hp: 440 + 110 * c, ad: 6 + 0.8 * c, as: 0.72 + 0.045 * c, armor: 10 + 4 * c, mr: 10 + 4 * c };
			this.def = { ...this.def, cost: c, ...stats };
		}
		this.star = src.star || 1;
		this.isHome = isHome;
		this.isSplitCopy = Boolean(isSplitCopy);
		this.isCoral = this.champId === 'ocean_coral';
		this.itemIds = [...(src.itemIds || [])];
		if (!this.isSplitCopy && this.itemIds.includes('thiefs_gloves')) {
			const compPool = Object.values(ITEMS_BY_ID).filter((it) => it.category === 'COMPLETED' && it.id !== 'thiefs_gloves');
			for (let k = 0; k < 2 && compPool.length > 0; k++) {
				this.itemIds.push(compPool[Math.floor(Math.random() * compPool.length)].id);
			}
		}
		this.boardRow = src.boardRow ?? row;
		this.boardCol = src.boardCol ?? col;
		this.row = row;
		this.col = col;
		this.x = col + 0.5;
		this.z = row + 0.5;
		this.moveCd = 0.04;
		this.isMoving = false;
		this.moveFromX = this.x;
		this.moveFromZ = this.z;
		this.moveToX = this.x;
		this.moveToZ = this.z;
		this.moveElapsed = 0;
		this.moveDuration = 0;
		this.moveRetryCd = 0;
		this.origins = effectiveOrigins(src);
		this.traitClass = effectiveClass(src);
		this.role = effectiveRole(src);
		this.zombieNautilusForm = Boolean(src.zombieNautilusForm);
		this.isAlphaWildlife = Boolean(src.isAlphaWildlife);
		this.frogVariant = src.frogVariant || 'temperate';
		this.permanentApStacks = src.permanentApStacks || 0;
		this.ratKillStacks = src.ratKillStacks || 0;
		this.permanentAdStacks = src.permanentAdStacks || 0;

		const hpScale = this.isSplitCopy ? 0.45 : 1.0;
		const statScale = this.isSplitCopy ? 0.65 : 1.0;
		this.maxHp = hpAtStar(this.def, this.star) * hpScale;
		this.ad = adAtStar(this.def, this.star) * statScale * (1 + 0.01 * this.permanentAdStacks + 0.015 * this.ratKillStacks);
		this.ap = (100 + this.permanentApStacks) * statScale;
		this.as = this.def.as * (1 + (this.role.bonusAttackSpeed || 0));
		this.armor = this.def.armor;
		this.mr = this.def.mr;
		this.critChance = 0.25;
		this.critDamage = 1.40;
		this.omnivamp = 0;
		this.damageAmp = 0;
		this.durability = 0;
		this.range = this.def.range;
		this.maxMana = this.def.maxMana;
		this.mana = this.def.startMana;
		this.manaRegen = this.role.passiveManaRegen || 0;

		if ((this.def.origins || []).includes('SPOOKY_TWINS') && this.boardRow >= 2) {
			this.isBreezeForm = true;
			const hpStarScale = this.star === 1 ? 1 : this.star === 2 ? 1.8 : 3.24;
			const adStarScale = this.star === 1 ? 1 : this.star === 2 ? 1.5 : 2.25;
			this.maxHp = 1100 * hpStarScale * hpScale;
			this.ad = 80 * adStarScale * statScale * (1 + 0.01 * this.permanentAdStacks);
			this.as = 0.85 * (1 + (this.role.bonusAttackSpeed || 0));
			this.armor = 60;
			this.mr = 60;
			this.maxMana = 100;
			this.mana = 30;
			this.range = 1;
		} else {
			this.isBreezeForm = false;
		}
		if (this.champId === 'wither_skeleton' && (src.effectiveCost || this.def.cost) === 4) {
			this.maxHp *= 1.25;
			this.ad *= 1.20;
			this.ap += 20;
		}
		if ((src.witherEmpowerStacks || 0) > 0) {
			const ws = src.witherEmpowerStacks;
			this.maxHp += 250 * ws;
			this.ad *= 1 + 0.20 * ws;
			this.ap += 25 * ws;
			this.as *= 1 + 0.15 * ws;
		}
		if (this.champId === 'frog') {
			this.maxMana = this.frogVariant === 'warm' ? 100 : this.frogVariant === 'temperate' ? 50 : 60;
			this.range = this.frogVariant === 'temperate' ? 3 : 4;
		}

		// Item flat/pct stats
		let bAdPct = 0;
		let bApPct = 0;
		let bAsPct = 0;
		let bHpPct = 0;
		for (const itemId of this.itemIds) {
			const it = ITEMS_BY_ID[itemId];
			if (!it) continue;
			this.maxHp += it.hp || 0;
			bAdPct += it.ad || 0;
			bApPct += it.ap || 0;
			bAsPct += it.as || 0;
			this.armor += it.armor || 0;
			this.mr += it.mr || 0;
			this.critChance += (it.crit || 0) / 100;
			this.omnivamp += (it.omnivamp || 0) / 100;
			this.damageAmp += (it.dmgAmp || 0) / 100;
			this.durability += (it.durability || 0) / 100;
			this.manaRegen += it.manaRegen || 0;
			if (itemId === 'warmogs_armor') bHpPct += 0.18;
			if (itemId === 'sunfire_cape') bHpPct += 0.08;
			if (itemId === 'bramble_vest' || itemId === 'dragons_claw') bHpPct += 0.06;
			if (itemId === 'blue_buff') this.mana = Math.min(this.maxMana || 999, this.mana + 10);
			if (itemId === 'protectors_vow') this.mana = Math.min(this.maxMana || 999, this.mana + 20);
			if (itemId === 'fishbones') this.range += 2;
			if (itemId === 'rapid_firecannon') this.range += 1;
			if (itemId === 'adaptive_helm') {
				if (this.role.isTank || this.role.isFighter) {
					this.armor += 30;
					this.mr += 30;
				} else {
					bAdPct += 10;
					bApPct += 10;
				}
			}
		}
		if (this.hasItem('the_indomitable')) bHpPct += 0.15;
		const dbCount = this.countItem('deathblade');
		const capCount = this.countItem('rabadons_deathcap');
		const spellCritCount = this.countItem('infinity_edge') + this.countItem('jeweled_gauntlet');
		if (spellCritCount > 1) this.critDamage += 0.10 * (spellCritCount - 1);
		if (this.critChance > 1.0) {
			this.critDamage += Math.floor((this.critChance - 1.0) / 0.15) * 0.05;
			this.critChance = 1.0;
		}
		if (this.champId === 'zombie') bHpPct += 0.30;
		this.maxHp *= 1 + bHpPct;
		this.ad *= (1 + bAdPct / 100) * Math.pow(1.15, dbCount);
		this.ap = (this.ap + bApPct) * Math.pow(1.15, capCount);
		if (this.champId === 'komodo_dragon') {
			this.ap = 100 + (this.ap - 100) * 1.5 + 50;
		}
		this.as *= 1 + bAsPct / 100;
		this.hp = this.maxHp;
		this.shield = 0;
		this.skillShield = 0;
		this.storedManaRegen = 0;

		this.alive = true;
		this.attackCd = 0.25;
		this.attackCount = 0;
		this.castCount = 0;
		this.damageDealt = 0;
		this.damageTaken = 0;
		this.healingDone = 0;
		this.stunSec = 0;
		this.knockupSec = 0;
		this.burnSec = 0;
		this.woundSec = 0;
		this.sunderSec = 0;
		this.shredSec = 0;
		this.chillSec = 0;
		this.dazzleSec = 0;
		this.duelistStacks = 0;
		this.krakenStacks = 0;
		this.pitFighterHealed = false;
		this.pitFighterTrueDmgPct = 0;
		this.pitFighterHotSec = 0;
		this.pitFighterHotPerSec = 0;
		this.arthropodMoltSec = 0;
		this.arthropodMoltCd = 0;
		this.arthropodLowHpDone = false;
		this.arthropodHotSec = 0;
		this.skyStacks = 0;
		this.skyTruePct = 0;
		this.undeadRallyStacks = 0;
		this.empoweredAttacks = 0;
		this.empoweredDmg = 0;
		this.empoweredMagic = false;
		this.dotEffects = []; // { sourceId, dps, remaining, kind }
		this.wildfireErupted = false;
		this.mammothPhase2 = false;
		this.creeperDetonated = false;
		this.skeletonBuffSec = 0;
		this.skeletonBonusDmg = 0;
		this.skeletonAdBonus = 0;
		this.cowHealReady = false;
		this.chickenBuffSec = 0;
		this.chickenAsPct = 0;
		this.chickenAdBonus = 0;
		this.moobloomHotSec = 0;
		this.moobloomHotPerSec = 0;
		this.moobloomBashReady = false;
		this.parrotAscended = false;
		this.vindicatorEnrageSec = 0;
		this.vindicatorDurBonus = 0;
		this.creeper2Empowered = 0;
		this.ocelotSec = 0;
		this.rabbitShots = 0;
		this.rabbitAsPct = 0;
		this.armadilloSec = 0;
		this.armadilloHealPerSec = 0;
		this.armadilloBurstDmg = 0;
		this.armadilloDurBonus = 0;
		this.tropicalAllyId = null;
		this.tropicalBubblesLeft = 0;
		this.tropicalBubbleDmg = 0;
		this.pufferSec = 0;
		this.pufferAuraDmg = 0;
		this.mooshroomSec = 0;
		this.mooshroomAuraDmg = 0;
		this.mooshroomShGain = 0;
		this.tuffShots = 0;
		this.tuffBonusDmg = 0;
		this.crabBraceSec = 0;
		this.crabResBonus = 0;
		this.crabEmpowered = false;
		this.fireflySec = 0;
		this.fireflyDps = 0;
		this.fireflyTargetId = null;
		this.hoglinComboLeft = 0;
		this.guardianDrainSec = 0;
		this.guardianTargetId = null;
		this.guardianHealPerSec = 0;
		this.guardianDmgPerSec = 0;
		this.witherComboLeft = 0;
		this.happyGhastBuffSec = 0;
		this.happyGhastAsPct = 0;
		this.creeper3TntSec = 0;
		this.turtleBuffSec = 0;
		this.turtleHotPerSec = 0;
		this.dolphinSplashSec = 0;
		this.dolphinSelfHeal = 0;
		this.dolphinAllyHeal = 0;
		this.dolphinEnemyDmg = 0;
		this.iceologerStormSec = 0;
		this.iceologerDps = 0;
		this.iceologerX = 0;
		this.iceologerZ = 0;
		this.maulerCleaveReady = false;
		this.capybaraDanceSec = 0;
		this.capybaraPerSec = 0;
		this.capybaraPassiveToggle = false;
		this.capybaraAsBuffSec = 0;
		this.capybaraAsBuffPct = 0;
		this.beeOmnivampStacks = 0;
		this.ravagerPetrifySec = 0;
		this.ravagerBlastPending = false;
		this.ravagerBlastDmg = 0;
		this.piglinGoldSec = 0;
		this.zoglinFortifySec = 0;
		this.zoglinResBonus = 0;
		this.zoglinEndDmg = 0;
		this.zoglinEndShield = 0;
		this.snowGolemBalls = this.star >= 3 ? 10 : 6;
		this.weaponsmithFurySec = 0;
		this.weaponsmithLastTargetId = null;
		this.endermanEnraged = false;
		this.nautilusBuffSec = 0;
		this.nautilusHotPerSec = 0;
		this.vultureEmpowerLeft = 0;
		this.untargetableSec = 0;
		this.devouredByWhale = false;
		this._allowWhaleDmg = false;
		this.illusionerCloneCount = 0;
		this.illusionerCloneAttacksLeft = 0;
		this.illusionerCloneDmg = 0;
		this.illusionerAsBuffSec = 0;
		this.illusionerAsBuffPct = 0;
		this.ghastBarrageSec = 0;
		this.elderLaserSec = 0;
		this.elderLaserTargetId = null;
		this.elderLaserTrueDps = 0;
		this.elderLaserMrDrainPerSec = 0;
		this.creakingAtkCount = 0;
		this.snifferHitBySlam = false;
		this.wardenDrainSec = 0;
		this.wardenDrainDps = 0;
		this.frogWarmBoostSec = 0;
		this.frogWarmBoostPct = 0;
		this.frogWarmOnHitMagic = 0;
		this.whaleDevourSec = 0;
		this.whaleDevourDmg = 0;
		this.whaleDevourTargetId = null;
		this.golemInfernalSec = 0;
		this.herobrineFrenzySec = 0;
		this.herobrineOmniBonus = 0;
		this.vulnSec = 0;
		this.meowHotSec = 0;
		this.meowHotPerSec = 0;
		this.periodicSkillTimerSec = 0;
		this.dragonHazardSec = 0;
		this.dragonHazardX = 0;
		this.dragonHazardZ = 0;
		this.dragonHazardDps = 0;
		this.usedPlotArmor = false;
		this.usedFighterFlight = false;
		this.usedSteadfastShield = false;
		this.wildlifeBonusManaRegen = 0;
		this.wildlifeGrowthStacks = 0;
		this.creeperDamageHits = 0;
		this.quickstrikerFrenzySec = 0;
		this.cappaStacks = src.cappaStacks || 0;
		if (this.cappaStacks > 0 && this.hasItem('cappa_juice')) {
			this.ad *= 1 + 0.01 * this.cappaStacks;
			this.ap += this.cappaStacks;
		}
		this.dawncoreCasts = 0;
		this.crownguardShieldSec = 0;
		this.crownguardShieldAmt = 0;
		this.evenshroudBuffSec = 0;
		this.brambleCd = 0;
		this.titansStacks = 0;
		this.titansFull = false;
		this.strikersStacks = 0;
		this.strikersSec = 0;
		this.usedBloodthirster = false;
		this.usedEdgeOfNight = false;
		this.usedSteraks = false;
		this.usedZhonya = false;
		this.usedProtectorsVow = false;
		this.zhonyaSec = 0;
		this.swineEmpowered = false;
		this.swineIngotTimerSec = 0;
		this.swineRoyalHuskTriggered = false;
		this.swineLeechStacks = 0;
		this.swineSpinesDmgAcc = 0;
		this.aegisTimerAcc = 0;
		this.eternalPactTargetId = null;
		this.eternalPactDone = false;
		this.lichBaneReady = false;
		this.lightshieldCd = 3;
		this.manazaneSec = 0;
		this.manazaneTriggered = false;
		this.mogulsStacks = 0;
		this.mogulsTimerSec = 0;
		this.talismanTriggered = false;
		this.voidAccum = 0;
		this.indomitablePulled = false;
		this.defianceDot = [];
		this.currentTargetId = null;
		this.longnChanneling = false;
		this.longnArrowAcc = 0;
		this.facing = isHome ? 0 : Math.PI;
	}

	hasItem(id) {
		return this.itemIds.includes(id);
	}

	countItem(id) {
		let c = 0;
		for (const x of this.itemIds) if (x === id) c++;
		return c;
	}

	hasOrigin(k) {
		if (this.isCoral) return false;
		if (this.origins.includes(k)) return true;
		return this.itemIds.some((id) => ITEMS_BY_ID[id]?.emblemOrigin === k);
	}

	hasClass(k) {
		if (this.isCoral) return false;
		if (this.traitClass === k) return true;
		return this.itemIds.some((id) => ITEMS_BY_ID[id]?.emblemClass === k);
	}

	effectiveMaxMana() {
		let base = this.maxMana;
		if (this.champId === 'wildfire' && this.wildfireErupted) base = Math.max(10, base - 140);
		if (base > 0 && this.hasItem('dawncore')) {
			base = Math.max(15, Math.round((base - 10) * Math.pow(0.95, this.dawncoreCasts)));
		}
		if (base > 0 && this.undeadRallyStacks > 0) {
			return Math.max(10, Math.round(base * Math.max(0.2, 1 - 0.1 * this.undeadRallyStacks)));
		}
		return base;
	}

	/**
	 * True while unit has an active self-only skill buff, channel, skill shield,
	 * or empowered attacks (team-wide / ally buffs never lock mana).
	 */
	isManaLocked() {
		if (this.skillShield > 0 && this.shield > 0) return true;
		if (this.longnChanneling) return true;
		if (
			this.skeletonBuffSec > 0 ||
			this.moobloomHotSec > 0 ||
			this.vindicatorEnrageSec > 0 ||
			this.ocelotSec > 0 ||
			this.armadilloSec > 0 ||
			this.pufferSec > 0 ||
			this.mooshroomSec > 0 ||
			this.fireflySec > 0 ||
			this.guardianDrainSec > 0 ||
			this.creeper3TntSec > 0 ||
			this.turtleBuffSec > 0 ||
			this.capybaraDanceSec > 0 ||
			this.ravagerPetrifySec > 0 ||
			this.piglinGoldSec > 0 ||
			this.zoglinFortifySec > 0 ||
			this.weaponsmithFurySec > 0 ||
			this.nautilusBuffSec > 0 ||
			this.ghastBarrageSec > 0 ||
			this.elderLaserSec > 0 ||
			this.wardenDrainSec > 0 ||
			this.whaleDevourSec > 0 ||
			this.golemInfernalSec > 0 ||
			this.herobrineFrenzySec > 0
		) {
			return true;
		}
		if (
			this.empoweredAttacks > 0 ||
			this.cowHealReady ||
			this.moobloomBashReady ||
			this.creeper2Empowered > 0 ||
			this.rabbitShots > 0 ||
			(this.tuffShots > 0 && this.champId === 'tuff_golem') ||
			this.hoglinComboLeft > 0 ||
			this.witherComboLeft > 0 ||
			this.maulerCleaveReady ||
			this.vultureEmpowerLeft > 0 ||
			this.crabBraceSec > 0 ||
			this.crabEmpowered
		) {
			return true;
		}
		return false;
	}
}

class CombatEngine {
	constructor(homePlayer, awayPlayer, pveWave = null) {
		this.homePlayer = homePlayer;
		this.awayPlayer = awayPlayer;
		this.isPve = Boolean(pveWave);
		this.pveWave = pveWave;
		this.pveStage = pveWave?.stage || 1;
		this.pveSubRound = pveWave?.subRound || 1;
		this.elapsedSec = 0;
		this.secAcc = 0;
		this.finished = false;
		this.homeWon = false;
		this.isDraw = false;
		this.events = [];
		this.homeRallyDone = 0;
		this.awayRallyDone = 0;
		this.homeWardenHalved = false;
		this.awayWardenHalved = false;
		this.homeGolemSummoned = false;
		this.awayGolemSummoned = false;
		this.homeCreakingDropped = new Set();
		this.awayCreakingDropped = new Set();
		this.inCreeper6StarBlast = false;
		this.inCreeperTraitHeal = false;
		this.combatSecondsElapsed = 0;
		this.homeAugment12Applied = false;
		this.awayAugment12Applied = false;

		const homeBoard = homePlayer.getBoardUnits();
		this.homeTraits = computeTeamTraits(homeBoard, homePlayer.bench);
		this.homeUnits = homeBoard.map((u) => new CombatUnit(u, true, u.boardRow, u.boardCol));

		if (pveWave) {
			this.awayTraits = { originCounts: {}, classCounts: {}, originTiers: {}, classTiers: {} };
			this.awayUnits = [];
			for (const m of pveWave.monsters) {
				const spawnRow = m.boardRow < 4 ? 4 + m.boardRow : m.boardRow;
				const [fr, fc] = this._findNearestFreeHex(spawnRow, m.boardCol, null);
				const cu = new CombatUnit(m, false, fr, fc);
				this._applyPveCreepTuning(cu);
				this.awayUnits.push(cu);
			}
		} else {
			const awayBoard = awayPlayer.getBoardUnits();
			this.awayTraits = computeTeamTraits(awayBoard, awayPlayer.bench);
			this.awayUnits = [];
			for (const u of awayBoard) {
				const r0 = TOTAL_ROWS - 1 - u.boardRow;
				const c0 = COLS - 1 - u.boardCol;
				const [fr, fc] = this._findNearestFreeHex(r0, c0, null);
				this.awayUnits.push(new CombatUnit(u, false, fr, fc));
			}
		}

		this._applyStartOfCombatTraits(this.homeUnits, this.awayUnits, this.homeTraits, this.homePlayer);
		applyCombatStart(this.homePlayer, this.homeUnits, this.homeTraits);
		if (!this.isPve) {
			this._applyStartOfCombatTraits(this.awayUnits, this.homeUnits, this.awayTraits, this.awayPlayer);
			applyCombatStart(this.awayPlayer, this.awayUnits, this.awayTraits);
		}
		this.homeInitHp = Math.max(1, this.homeUnits.reduce((s, u) => (u.isCoral ? s : s + u.maxHp), 0));
		this.awayInitHp = Math.max(1, this.awayUnits.reduce((s, u) => (u.isCoral ? s : s + u.maxHp), 0));
		if ((this.homeTraits.originCounts.BOOM_BOOM || 0) >= 15) {
			this._triggerBoom15StartExplosion(this.homeUnits, this.awayUnits);
		}
		if (!this.isPve && (this.awayTraits.originCounts.BOOM_BOOM || 0) >= 15) {
			this._triggerBoom15StartExplosion(this.awayUnits, this.homeUnits);
		}
		this._checkFinished();
	}

	_applyPveCreepTuning(m) {
		if (this.pveStage === 1 && this.pveSubRound === 1) {
			m.maxHp = 210; m.hp = 210; m.ad = 16; m.armor = 0; m.mr = 0; m.as = 0.55; m.mana = 0; m.maxMana = 0;
		} else if (this.pveStage === 1 && this.pveSubRound === 2) {
			m.maxHp = 260; m.hp = 260; m.ad = 20; m.armor = 5; m.mr = 5; m.as = 0.60; m.mana = 0; m.maxMana = 0;
		} else if (this.pveStage === 1 && this.pveSubRound === 3) {
			m.maxHp = 330; m.hp = 330; m.ad = 23; m.armor = 10; m.mr = 10; m.as = 0.65; m.mana = 0; m.maxMana = 0;
		} else if (this.pveStage === 2) {
			m.maxHp = 620; m.hp = 620; m.ad = 38; m.armor = 20; m.mr = 20; m.as = 0.62; m.mana = 0; m.maxMana = 0;
		} else if (this.pveStage === 3) {
			m.maxHp = 900; m.hp = 900; m.ad = 48; m.armor = 25; m.mr = 25; m.as = 0.70; m.mana = 0;
		} else if (this.pveStage === 4) {
			m.maxHp = 1250; m.hp = 1250; m.ad = 62; m.armor = 30; m.mr = 30; m.as = 0.75; m.mana = 0;
		} else {
			m.maxHp = 3200; m.hp = 3200; m.ad = 95; m.armor = 40; m.mr = 40; m.as = 0.80; m.mana = 0;
		}
	}

	_applyAlphaWildlifeStatBuff(u) {
		u.damageAmp += 0.15;
		u.wildlifeBonusManaRegen += 1.5;
	}

	_applyWildlifeGrowthStack(u) {
		u.wildlifeGrowthStacks = (u.wildlifeGrowthStacks || 0) + 1;
		u.ad += adAtStar(u.def, u.star) * 0.04;
		u.ap += 4;
		u.as += u.def.as * 0.06;
		u.armor += 5;
		u.mr += 5;
		u.maxHp += 50;
		u.hp += 50;
		u.wildlifeBonusManaRegen += 1;
	}

	_triggerBoom15StartExplosion(allies, enemies) {
		const lead = allies.find((a) => a.alive && a.hasOrigin('BOOM_BOOM'));
		if (!lead) return;
		for (const a of allies) {
			if (a.alive && a.hasOrigin('BOOM_BOOM')) {
				this._pushEvent({ type: 'explosion', x: a.x, z: a.z, radius: 4.0, color: '#f97316', theme: 'explosion' });
			}
		}
		this.inCreeper6StarBlast = true;
		this.inCreeperTraitHeal = true;
		try {
			for (const e of [...enemies]) {
				if (!e.alive || e.isCoral) continue;
				this._dealDamage(lead, e, e.maxHp * 0.99, false, true, allies, enemies, true, true);
			}
		} finally {
			this.inCreeper6StarBlast = false;
			this.inCreeperTraitHeal = false;
		}
	}

	_tryCreakingDrop(owner, allies, enemies, initHp, isHome) {
		if (!owner?.bench) return;
		const curTotal = allies.reduce((s, u) => (u.alive && !u.isCoral && !u.joinedFromBench ? s + u.hp : s), 0);
		if (curTotal > initHp * 0.75) return;
		const dropped = isHome ? this.homeCreakingDropped : this.awayCreakingDropped;
		for (const b of owner.bench) {
			if (!b || b.champId !== 'creaking' || dropped.has(b.uid)) continue;
			dropped.add(b.uid);
			const [lr, lc] = this._findNearestFreeHex(isHome ? 3 : 4, 3, null);
			const cu = new CombatUnit(b, isHome, lr, lc);
			cu.joinedFromBench = true;
			const traits = isHome ? this.homeTraits : this.awayTraits;
			this._applyStartOfCombatTraits([cu], enemies, traits, owner, true);
			applyCombatStart(owner, [cu], traits);
			allies.push(cu);
			this._pushEvent({ type: 'skillFx', fx: 'creaking_drop', x1: cu.x, z1: cu.z, x2: cu.x, z2: cu.z, color: '#eab308', theme: 'sand' });
			for (const e of [...enemies]) {
				if (e.alive && !e.isCoral && distTiles(cu.x, cu.z, e.x, e.z) <= 3.1) {
					e.stunSec = Math.max(e.stunSec, 1.0);
					this._dealDamage(cu, e, cu.maxHp * 0.10, true, false, allies, enemies, true);
				}
			}
		}
	}

	_tryVillagerGolemSummon(allies, enemies, traits, initHp, isHome) {
		if (isHome ? this.homeGolemSummoned : this.awayGolemSummoned) return;
		const vTier = traits.originTiers.VILLAGER || 0;
		if (vTier <= 0) return;
		const curTotal = allies.reduce((s, u) => (u.alive && !u.isCoral && !u.joinedFromBench ? s + u.hp : s), 0);
		if (curTotal > initHp * 0.70) return;
		if (isHome) this.homeGolemSummoned = true;
		else this.awayGolemSummoned = true;

		let totalStars = 0;
		for (const a of allies) {
			if (!a.isCoral && a.hasOrigin('VILLAGER')) totalStars += a.star || 1;
		}
		const center = this._findDensestEnemyCenter(enemies, 2.2);
		if (!center) return;
		const [lr, lc] = this._findNearestFreeHex(center.row, center.col, null);
		const hpPerStar = vTier >= 4 ? 1.00 : vTier >= 3 ? 0.80 : vTier === 2 ? 0.45 : 0.30;
		const adPerStar = vTier >= 4 ? 45 : vTier >= 3 ? 32 : vTier === 2 ? 24 : 8;
		const baseRes = vTier >= 4 ? 160 : vTier >= 3 ? 120 : vTier === 2 ? 75 : 60;
		const src = { uid: `villager_golem_${isHome ? 'h' : 'a'}`, champId: 'iron_golem', star: vTier, boardRow: isHome ? 3 : 0, boardCol: lc, itemIds: [] };
		const golem = new CombatUnit(src, isHome, lr, lc);
		golem.maxHp = 425 * (1 + hpPerStar * totalStars);
		golem.hp = golem.maxHp;
		golem.ad = 40 + adPerStar * totalStars;
		golem.armor = baseRes;
		golem.mr = baseRes;
		golem.as = 0.70;
		golem.range = 1;
		golem.mana = 50;
		golem.critChance = 0.25;
		allies.push(golem);

		for (const a of allies) {
			if (!a.alive || a.isCoral) continue;
			a.as += a.def.as * 0.15;
			if (vTier >= 2 && a.hasOrigin('VILLAGER')) a.omnivamp += 0.15;
		}
		this._pushEvent({ type: 'skillFx', fx: 'golem_summon', x1: golem.x, z1: golem.z, x2: center.x, z2: center.z, color: '#fbbf24', theme: 'sand' });
	}

	_applyStartOfCombatTraits(units, enemies, traits, owner, isLateEntry = false) {
		const ot = traits.originTiers;
		const ct = traits.classTiers;

		// Raider (nerfed 3/6/9 scaling)
		const raiderT = ot.RAIDER || 0;
		if (raiderT > 0) {
			const base = raiderT === 1 ? 8 : raiderT === 2 ? 18 : 30;
			const mult = 1 + 0.04 * (owner?.raiderChestsOpened || 0);
			for (const u of units) {
				if (u.hasOrigin('RAIDER')) {
					u.ad *= 1 + (base * mult) / 100;
					u.ap += base * mult;
				}
			}
		}

		// Rebel Swine & Golden Swine Items
		const swineT = ot.REBEL_SWINE || 0;
		if (swineT > 0) {
			const asPct = swineT >= 5 ? 0.62 : swineT === 4 ? 0.48 : swineT === 3 ? 0.38 : swineT === 2 ? 0.20 : 0.08;
			const empowered = swineT >= 4;
			const swineMult = swineT >= 5 ? 2.8 : swineT >= 4 ? 2.2 : 1.0;
			for (const u of units) {
				if (u.hasOrigin('REBEL_SWINE')) {
					u.as += u.def.as * asPct;
					u.swineEmpowered = empowered;
					u.swineMult = swineMult;
				}
			}
		}
		for (const u of units) {
			if (u.champId === 'ocean_coral') continue;
			const mult = u.swineMult || (u.swineEmpowered ? 2.0 : 1.0);
			const swineHpBonus = mult >= 2.5 ? 300 : 200;
			if (u.hasItem('gold_fury')) u.damageAmp += 0.18 * mult;
			if (u.hasItem('gold_force')) {
				if (u.swineEmpowered) { u.maxHp += swineHpBonus; u.hp += swineHpBonus; }
				const res = u.maxHp * 0.006 * mult;
				u.armor += res;
				u.mr += res;
			}
			if (u.hasItem('gold_toxin')) { u.ad *= 1 + 0.20 * mult; u.ap += 20 * mult; }
			if (u.hasItem('gold_protection') && u.swineEmpowered) { u.maxHp += swineHpBonus; u.hp += swineHpBonus; }
			if (u.hasItem('crownguard')) {
				const sh = u.maxHp * 0.20;
				u.crownguardShieldAmt = sh;
				u.crownguardShieldSec = 8;
				this._grantShield(u, sh);
			}
			if (u.hasItem('evenshroud')) {
				u.armor += 15;
				u.mr += 15;
				u.evenshroudBuffSec = 15;
			}
			if (u.hasItem('hullcrusher')) {
				const hasAdj = units.some((o) => o !== u && o.champId !== 'ocean_coral' && Math.abs(o.boardRow - u.boardRow) <= 1 && Math.abs(o.boardCol - u.boardCol) <= 1);
				if (!hasAdj) {
					u.maxHp += 500; u.hp += 500; u.ad *= 1.15; u.ap += 15;
				}
			}
			if (u.hasItem('gamblers_blade') && owner) {
				u.as += u.def.as * (Math.min(30, Math.max(0, owner.gold || 0)) / 100);
			}
			if (u.hasItem('eternal_pact')) {
				const tankAlly = units.filter((o) => o !== u && o.champId !== 'ocean_coral').sort((a, b) => b.maxHp - a.maxHp)[0];
				if (tankAlly) {
					u.eternalPactTargetId = tankAlly.id;
					this._pushEvent({ type: 'allyBeam', x1: u.x, z1: u.z, x2: tankAlly.x, z2: tankAlly.z, color: '#c084fc' });
				}
			}
		}

		// Song of the Sky HP
		const skyT = ot.SONG_OF_THE_SKY || 0;
		if (skyT > 0) {
			const bonusHp = skyT >= 5 ? 1100 : skyT === 4 ? 800 : skyT === 3 ? 520 : skyT === 2 ? 280 : 120;
			for (const u of units) {
				if (u.hasOrigin('SONG_OF_THE_SKY')) {
					u.maxHp += bonusHp;
					u.hp += bonusHp;
				}
			}
		}

		// Undead AR/MR
		const undeadT = ot.UNDEAD || 0;
		if (undeadT > 0) {
			const res = undeadT === 1 ? 12 : undeadT === 2 ? 45 : undeadT === 3 ? 180 : 240;
			for (const u of units) {
				if (u.hasOrigin('UNDEAD')) {
					u.armor += res;
					u.mr += res;
				}
			}
		}

		// Arthropod Molt timer
		if ((ot.ARTHROPOD || 0) > 0) {
			for (const u of units) {
				if (u.hasOrigin('ARTHROPOD')) u.arthropodMoltCd = 4.0;
			}
		}

		// Mythic
		const mythicT = ot.MYTHIC || 0;
		if (mythicT > 0) {
			const isMythicTen = mythicT >= 4;
			const hpPct = isMythicTen ? 0.75 : mythicT === 1 ? 0.08 : mythicT === 2 ? 0.22 : 0.32;
			const offPct = isMythicTen ? 1.00 : mythicT === 1 ? 0.11 : mythicT === 2 ? 0.28 : 0.45;
			const isEpic = mythicT >= 4 || (owner?.mythicCombatsFought || 0) >= 4;
			const mult = isMythicTen ? 1.0 : isEpic ? 1.5 : 1.0;
			for (const u of units) {
				if (u.hasOrigin('MYTHIC')) {
					const bHp = u.maxHp * hpPct * mult;
					u.maxHp += bHp;
					u.hp += bHp;
					u.ad *= 1 + offPct * mult;
					u.ap += offPct * 100 * mult;
					if (isMythicTen) {
						u.damageAmp += 0.25;
						u.durability = Math.min(0.75, u.durability + 0.10);
					}
				}
			}
		}

		// Richer
		const richerT = ot.RICHER || 0;
		if (richerT > 0) {
			const baseDa = richerT === 1 ? 0.12 : richerT === 2 ? 0.28 : 0.35;
			const permDa = owner?.richerPermanentDaPct || 0;
			for (const u of units) {
				if (u.hasOrigin('RICHER')) u.damageAmp += baseDa + permDa;
			}
		}

		// Boom Boom (3+/12+) & Abyss (-10 AR/MR on enemies)
		const boomStars = traits.originCounts.BOOM_BOOM || 0;
		if (boomStars >= 3) {
			for (const u of units) {
				if (!u.isCoral && u.hasOrigin('BOOM_BOOM')) {
					u.ad *= 1.15;
					u.ap += 15;
					if (boomStars >= 12) u.durability = Math.min(0.75, u.durability + 0.05);
				}
			}
		}
		if (!isLateEntry && (ot.ABYSS || 0) > 0) {
			for (const e of enemies || []) {
				if (e.isCoral) continue;
				e.armor = Math.max(0, e.armor - 10);
				e.mr = Math.max(0, e.mr - 10);
			}
		}

		// Golem (1/2/3/4/5)
		const golemCount = traits.originCounts.GOLEM || 0;
		if (golemCount >= 1) {
			for (const u of units) {
				if (!u.isCoral && u.hasOrigin('GOLEM')) {
					u.maxHp += 500;
					u.hp += 500;
					if (golemCount >= 2) {
						u.armor += 20;
						u.mr += 20;
					}
					if (golemCount >= 3) u.damageAmp += 0.10;
				}
			}
		}

		// Void/End (per non-unique active trait)
		const voidT = ot.VOID_END || 0;
		if (voidT > 0) {
			let activeCount = 0;
			for (const [k, t] of Object.entries(ot)) {
				const def = ORIGINS_BY_KEY[k];
				if (t > 0 && !(def?.breakpoints?.length === 1 && def.breakpoints[0] === 1)) activeCount++;
			}
			for (const [k, t] of Object.entries(ct)) {
				const def = CLASSES_BY_KEY[k];
				if (t > 0 && !(def?.breakpoints?.length === 1 && def.breakpoints[0] === 1)) activeCount++;
			}
			const hpPer = voidT === 1 ? 0.015 : voidT === 2 ? 0.035 : 0.055;
			const ampPer = voidT === 1 ? 0.01 : voidT === 2 ? 0.02 : 0.03;
			for (const u of units) {
				if (u.isCoral) continue;
				const bHp = u.maxHp * hpPer * activeCount;
				u.maxHp += bHp;
				u.hp += bHp;
				u.damageAmp += ampPer * activeCount;
			}
		}

		// Four Blessings (Đa Dạng Quần Xã)
		const blessCount = traits.originCounts.FOUR_BLESSINGS || 0;
		if (blessCount > 0) {
			const mBase = biomeDiversityMultiplier(blessCount);
			const refPool = isLateEntry ? (units[0]?.isHome ? this.homeUnits : this.awayUnits) : units;
			const hasId = (id) => refPool.some((a) => !a.isCoral && a.champId === id);
			const hasTadpole = hasId('tadpole');
			const hasPuffer = hasId('pufferfish');
			const hasMooshroom = hasId('mooshroom');
			const hasHappyGhast = hasId('happy_ghast');
			const hasStrider = hasId('strider');
			const hasVex = hasId('vex');
			const hasFrog = hasId('frog');
			const hasSniffer = hasId('sniffer');
			let emblemCount = 0;
			for (const a of refPool) {
				if (a.isCoral) continue;
				for (const iid of a.itemIds) {
					if (iid === 'emblem_four_blessings') emblemCount++;
				}
			}
			for (const u of units) {
				if (u.isCoral) continue;
				const m = mBase * (u.hasOrigin('FOUR_BLESSINGS') ? 2 : 1);
				if (hasTadpole) { u.maxHp += 60 * m; u.hp += 60 * m; }
				if (hasPuffer) { u.armor += 6 * m; u.mr += 6 * m; }
				if (hasMooshroom) u.omnivamp += 0.03 * m;
				if (hasHappyGhast) u.ap += 9 * m;
				if (hasStrider) u.ad *= 1 + 0.08 * m;
				if (hasVex) u.critChance += 0.07 * m;
				if (hasFrog) u.as += u.def.as * 0.05 * m;
				if (hasSniffer) { u.maxHp += 60 * m; u.hp += 60 * m; u.armor += 6 * m; u.mr += 6 * m; }
				if (emblemCount > 0) u.damageAmp += 0.05 * emblemCount * m;
			}
		}

		// Wildlife (3/5/7/10): Alpha Mark buff & (7) combat start growth stack
		const wildlifeCount = traits.originCounts.WILDLIFE || 0;
		if (wildlifeCount >= 3) {
			for (const u of units) {
				if (u.isCoral || !u.hasOrigin('WILDLIFE')) continue;
				if (u.isAlphaWildlife) this._applyAlphaWildlifeStatBuff(u);
				if (wildlifeCount >= 7) this._applyWildlifeGrowthStack(u);
			}
		} else {
			for (const u of units) u.isAlphaWildlife = false;
		}

		// Game With The Boys ((1) active member aura, (4) all 4 + empowered Boys)
		const boysT = ot.GAME_WITH_THE_BOYS || 0;
		if (boysT > 0) {
			const hasLongn = units.some((u) => u.champId === 'longn');
			const hasMeow = units.some((u) => u.champId === 'meow');
			const hasQmynh = units.some((u) => u.champId === 'qmynh');
			for (const u of units) {
				if (hasLongn) u.omnivamp += 0.12;
				if (hasMeow) u.durability = Math.min(0.75, u.durability + 0.07);
				if (hasQmynh) {
					u.ad *= 1.12;
					u.ap += 12;
				}
				if (boysT >= 2 && u.hasOrigin('GAME_WITH_THE_BOYS')) {
					u.as *= 1.15;
					u.ad *= 1.08;
					u.ap += 8;
					u.omnivamp += 0.05;
					u.durability = Math.min(0.75, u.durability + 0.04);
				}
			}
		}

		// Classes
		const deadeyeT = ct.DEADEYE || 0;
		const wardenT = ct.WARDEN || 0;
		const sorcT = ct.SORCERER || 0;
		const renegadeT = ct.RENEGADE || 0;
		const choreoT = ct.CHOREOGRAPHER || 0;
		const quickT = ct.QUICKSTRIKER || 0;
		const bloodT = ct.BLOODTHIRSTY || 0;
		const bruiserT = ct.BRUISER || 0;
		const duelistT = ct.DUELIST || 0;
		const pitT = ct.PIT_FIGHTER || 0;

		const wardenRes = wardenT === 1 ? 24 : wardenT === 2 ? 60 : wardenT === 3 ? 110 : 0;
		const sorcTeam = sorcT === 1 ? 15 : sorcT === 2 ? 36 : sorcT === 3 ? 70 : 0;
		const sorcSelf = sorcT === 1 ? 25 : sorcT === 2 ? 65 : sorcT === 3 ? 125 : 0;
		const choreoSh = choreoT === 1 ? 150 : choreoT === 2 ? 250 : choreoT === 3 ? 425 : choreoT === 4 ? 650 : 0;
		const choreoAmp = choreoT === 1 ? 0.06 : choreoT === 2 ? 0.12 : choreoT === 3 ? 0.18 : choreoT === 4 ? 0.24 : 0;

		for (const u of units) {
			if (deadeyeT > 0 && u.hasClass('DEADEYE')) u.range += 1;
			if (wardenT > 0) {
				u.armor += wardenRes;
				u.mr += wardenRes;
			}
			if (sorcT > 0) u.ap += u.hasClass('SORCERER') ? sorcSelf : sorcTeam;
			if (renegadeT > 0 && u.hasClass('RENEGADE')) {
				u.critChance += renegadeT === 1 ? 0.15 : renegadeT === 2 ? 0.20 : renegadeT === 3 ? 0.25 : 0.35;
				u.critDamage += renegadeT === 1 ? 0.12 : renegadeT === 2 ? 0.16 : renegadeT === 3 ? 0.20 : 0.22;
				if (renegadeT >= 4) u.durability += 0.10;
			}
			if (choreoT > 0) {
				const mult = u.hasClass('CHOREOGRAPHER') ? 2 : 1;
				if (u.boardRow >= 2) u.shield += choreoSh * mult;
				else u.damageAmp += choreoAmp * mult;
			}
			if (quickT > 0 && u.hasClass('QUICKSTRIKER')) {
					u.as *= 1 + (quickT === 1 ? 0.15 : quickT === 2 ? 0.36 : 0.65);
			}
			if (bloodT > 0 && u.hasClass('BLOODTHIRSTY')) {
				u.omnivamp += bloodT === 1 ? 0.08 : bloodT === 2 ? 0.10 : 0.12;
				u.as += u.def.as * (bloodT === 1 ? 0.20 : bloodT === 2 ? 0.42 : 0.70);
			}
			if (bruiserT > 0) {
				u.maxHp += 100;
				if (u.hasClass('BRUISER')) u.maxHp *= 1 + (bruiserT === 1 ? 0.20 : bruiserT === 2 ? 0.50 : 1.05);
				u.hp = u.maxHp;
			}
			if (duelistT >= 3 && u.hasClass('DUELIST')) u.durability += 0.16;
			if (pitT > 0 && u.hasClass('PIT_FIGHTER')) {
				u.omnivamp += 0.15;
				u.pitFighterTrueDmgPct = pitT === 1 ? 0.06 : pitT === 2 ? 0.14 : pitT === 3 ? 0.26 : 0.40;
			}
			if (owner?.chosenAugments?.includes('celestial_blessing_1')) u.omnivamp += 0.12;
			if (owner?.chosenAugments?.includes('celestial_blessing_2')) u.omnivamp += 0.18;
			if (owner?.chosenAugments?.includes('celestial_blessing_3')) u.omnivamp += 0.25;
		}

		// Exodia saturation: a board built almost entirely from 4/5-cost units
		// should not scale without a trade-off once it reaches late-game density.
		const activeUnits = units.filter((u) => u.alive && !u.isCoral);
		const premiumUnits = activeUnits.filter((u) => (u.def?.cost || 1) >= 4);
		if (premiumUnits.length >= 5 && premiumUnits.length / Math.max(1, activeUnits.length) >= 0.75) {
			const penalty = premiumUnits.length >= 8 ? 0.24 : premiumUnits.length >= 6 ? 0.18 : 0.12;
			const hpPenalty = premiumUnits.length >= 8 ? 0.14 : premiumUnits.length >= 6 ? 0.10 : 0.06;
			for (const u of premiumUnits) {
				u.damageAmp -= penalty;
				u.maxHp *= 1 - hpPenalty;
				u.hp = Math.min(u.hp, u.maxHp);
			}
		}
	}

	step(dt) {
		if (this.finished) return;
		this.elapsedSec += dt;
		this.secAcc += dt;

		if (this.secAcc >= 1.0) {
			this.secAcc -= 1.0;
			this._tickOneSecond();
		}

		this._tryCreakingDrop(this.homePlayer, this.homeUnits, this.awayUnits, this.homeInitHp, true);
		if (!this.isPve && this.awayPlayer) {
			this._tryCreakingDrop(this.awayPlayer, this.awayUnits, this.homeUnits, this.awayInitHp, false);
		}
		this._tryVillagerGolemSummon(this.homeUnits, this.awayUnits, this.homeTraits, this.homeInitHp, true);
		if (!this.isPve) {
			this._tryVillagerGolemSummon(this.awayUnits, this.homeUnits, this.awayTraits, this.awayInitHp, false);
		}

		const otMult = this.elapsedSec > NORMAL_COMBAT_SEC ? 2.2 : 1.0;
		const all = [...this.homeUnits, ...this.awayUnits];
		for (const u of all) {
			if (!u.alive || u.isCoral) continue;
			this._flushStoredManaRegen(u);
			if (u.untargetableSec > 0) u.untargetableSec = Math.max(0, u.untargetableSec - dt);
			if (u.zhonyaSec > 0) {
				u.zhonyaSec = Math.max(0, u.zhonyaSec - dt);
				u.stunSec = 0;
				continue;
			}
			if (u.brambleCd > 0) u.brambleCd = Math.max(0, u.brambleCd - dt);
			if ((u.hasItem('quicksilver') && this.elapsedSec <= 18) || u.hasItem('silvermere_dawn') || u.hasItem('the_indomitable') || u.titansFull) {
				u.stunSec = 0;
			}
			if (u.hasItem('quicksilver') && this.elapsedSec <= 18) u.chillSec = 0;
			if (u.hasItem('mittens')) { u.chillSec = 0; u.burnSec = 0; u.woundSec = 0; }
			if (u.devouredByWhale && u.untargetableSec > 0) continue;
			if (u.weaponsmithFurySec > 0) u.stunSec = 0;
			if (u.knockupSec > 0) u.knockupSec = Math.max(0, u.knockupSec - dt);
			if (u.stunSec > 0) {
				u.stunSec = Math.max(0, u.stunSec - dt);
				continue;
			}
			const allies = u.isHome ? this.homeUnits : this.awayUnits;
			const enemies = u.isHome ? this.awayUnits : this.homeUnits;
			if (u.hasItem('aegis_of_dawn') || u.hasItem('aegis_of_dusk')) {
				const both = u.hasItem('aegis_of_dawn') && u.hasItem('aegis_of_dusk');
				u.aegisTimerAcc += dt;
				if (u.aegisTimerAcc >= (both ? 1.25 : 2.5)) {
					u.aegisTimerAcc = 0;
					for (const e of enemies) {
						if (!e.alive || distTiles(u.x, u.z, e.x, e.z) > 1.65) continue;
						if (u.hasItem('aegis_of_dawn') && e.armor > 0) {
							const st = Math.min(3, e.armor); e.armor -= st; u.armor += st;
						}
						if (u.hasItem('aegis_of_dusk') && e.mr > 0) {
							const st = Math.min(3, e.mr); e.mr -= st; u.mr += st;
						}
					}
					if (u.hasItem('aegis_of_dawn')) {
						this._heal(u, u.armor * 0.18);
						this._pushEvent({ type: 'ring', x: u.x, z: u.z, radius: 1.5, color: '#f5c451', theme: 'gold' });
					}
					if (u.hasItem('aegis_of_dusk')) {
						this._pushEvent({ type: 'ring', x: u.x, z: u.z, radius: 1.6, color: '#a855f7', theme: 'void' });
						for (const e of enemies) {
							if (e.alive && distTiles(u.x, u.z, e.x, e.z) <= 1.65) {
								this._dealDamage(u, e, u.mr * 0.18, true, false, allies, enemies, false, true);
							}
						}
					}
				}
			}
			if (u.crabBraceSec > 0) {
				u.crabBraceSec = Math.max(0, u.crabBraceSec - dt);
				if (u.crabBraceSec <= 0) {
					if (u.crabResBonus > 0) {
						u.armor = Math.max(0, u.armor - u.crabResBonus);
						u.mr = Math.max(0, u.mr - u.crabResBonus);
						u.crabResBonus = 0;
					}
					u.crabEmpowered = true;
				}
				continue;
			}
			if (u.ravagerPetrifySec > 0) {
				u.ravagerPetrifySec = Math.max(0, u.ravagerPetrifySec - dt);
				if (u.ravagerPetrifySec <= 0 && u.ravagerBlastPending) {
					this._triggerRavagerBlast(u, allies, enemies);
				}
				continue;
			}
			if (u.zoglinFortifySec > 0) {
				u.zoglinFortifySec = Math.max(0, u.zoglinFortifySec - dt);
				if (u.zoglinFortifySec <= 0) {
					u.armor = Math.max(0, u.armor - u.zoglinResBonus);
					u.mr = Math.max(0, u.mr - u.zoglinResBonus);
					u.zoglinResBonus = 0;
					this._pushEvent({ type: 'ring', x: u.x, z: u.z, radius: 2.3, color: '#f97316', theme: 'fire' });
					for (const e of enemies) {
						if (e.alive && distTiles(u.x, u.z, e.x, e.z) <= 2.35) {
							this._dealDamage(u, e, u.zoglinEndDmg, true, false, allies, enemies, true);
						}
					}
					for (const a of allies) {
						if (a.alive && distTiles(u.x, u.z, a.x, a.z) <= 2.55) {
							a.shield += u.zoglinEndShield;
							if (a !== u) this._pushEvent({ type: 'allyBeam', x1: u.x, z1: u.z, x2: a.x, z2: a.z, color: '#f97316' });
						}
					}
				}
				continue;
			}
			if (u.longnChanneling && u.champId === 'longn') {
				const arrowCost = 19;
				if (u.mana < arrowCost) {
					u.longnChanneling = false;
					u.longnArrowAcc = 0;
					this._flushStoredManaRegen(u);
				} else {
					const effAs = Math.max(0.25, this._effectiveAs(u));
					u.longnArrowAcc += dt * (3.0 + 0.50 * effAs);
					while (u.longnArrowAcc >= 1.0 && u.mana >= arrowCost) {
						u.longnArrowAcc -= 1.0;
						u.mana -= arrowCost;
						const t = this._findBestTarget(u, enemies);
						if (!t) break;
						const pct = u.star >= 3 ? 2.00 : u.star === 2 ? 1.30 : 0.85;
						const apR = u.star >= 3 ? 0.20 : u.star === 2 ? 0.15 : 0.10;
						const dx = t.x - u.x, dz = t.z - u.z;
						const len = Math.max(0.01, Math.hypot(dx, dz));
						const nx = dx / len, nz = dz / len;
						const endX = Math.max(0.3, Math.min(COLS - 0.3, u.x + nx * 6.5));
						const endZ = Math.max(0.3, Math.min(TOTAL_ROWS - 0.3, u.z + nz * 6.5));
						this._pushEvent({ type: 'skillFx', fx: 'longn', x1: u.x, z1: u.z, x2: endX, z2: endZ, color: '#fde047', theme: 'gold' });
						const hitLine = enemies
							.filter((e) => {
								if (!e.alive || e.isCoral) return false;
								const ex = e.x - u.x, ez = e.z - u.z;
								const proj = ex * nx + ez * nz;
								return proj >= -0.3 && proj <= 8.5 && Math.abs(ex * nz - ez * nx) <= 0.9;
							})
							.sort((a, b) => distTiles(u.x, u.z, a.x, a.z) - distTiles(u.x, u.z, b.x, b.z));
						if (hitLine.length === 0 && t.alive) hitLine.push(t);
						let arrowDmg = (u.ad * pct + apR * u.ap) * 0.85;
						for (const e of hitLine) {
							this._dealDamage(u, e, arrowDmg, false, false, allies, enemies, true);
							arrowDmg *= 0.65;
						}
					}
					continue;
				}
			}
			const target = this._findBestTarget(u, enemies);
			if (!target) continue;
			u.currentTargetId = target.id;
			if (!u.indomitablePulled && u.hasItem('the_indomitable') && hexDist(u.row, u.col, target.row, target.col) > 1) {
				u.indomitablePulled = true;
				const ox = target.x, oz = target.z;
				this._snapUnitNear(target, u.row, u.col, u.isHome ? 1 : -1);
				this._pushEvent({ type: 'teleport', x1: ox, z1: oz, x2: target.x, z2: target.z, theme: 'sand' });
			}

			// Ender Dragon 5s periodic Void Breath swoop
			if (u.champId === 'ender_dragon') {
				u.periodicSkillTimerSec += dt * otMult;
				if (u.periodicSkillTimerSec >= 5.0) {
					u.periodicSkillTimerSec = 0;
					u.castCount++;
					this._castSkill(u, target, allies, enemies, 1.0);
				}
			}

			// Frog (5g - Multicolor): sends beats to allies instead of basic attacking
			if (u.champId === 'frog') {
				u.attackCd -= dt * otMult;
				if (u.attackCd <= 0) {
					const effAs = Math.max(0.25, Math.min(5.0, this._effectiveAs(u)));
					u.attackCd = 1.0 / effAs;
					const maxM = u.effectiveMaxMana();
					if (maxM > 0 && u.mana >= maxM) {
						u.mana = 0;
						u.castCount++;
						this._castSkill(u, target, allies, enemies, 1.0);
					} else {
						const ally = allies.filter((a) => a.alive && a !== u).sort((a, b) => a.hp / Math.max(1, a.maxHp) - b.hp / Math.max(1, b.maxHp))[0] || u;
						const beatCol = u.frogVariant === 'warm' ? '#f97316' : u.frogVariant === 'cold' ? '#67e8f9' : '#4ade80';
						if (u.frogVariant === 'temperate') {
							const pct = u.star >= 3 ? 1.00 : u.star === 2 ? 0.07 : 0.04;
							this._heal(ally, ally.maxHp * pct);
						} else if (u.frogVariant === 'warm') {
							const asPct = u.star >= 3 ? 5.00 : u.star === 2 ? 0.35 : 0.25;
							ally.frogWarmBoostSec = Math.max(ally.frogWarmBoostSec, 4);
							ally.frogWarmBoostPct = Math.max(ally.frogWarmBoostPct, asPct);
						} else {
							const apGain = u.star >= 3 ? 100 : u.star === 2 ? 3 : 2;
							u.ap += apGain;
							if (ally !== u) ally.ap += apGain;
						}
						if (ally !== u) this._pushEvent({ type: 'allyBeam', x1: u.x, z1: u.z, x2: ally.x, z2: ally.z, color: beatCol });
						else this._pushEvent({ type: 'ring', x: u.x, z: u.z, radius: 1.4, color: beatCol, theme: 'note' });
						if (allies.filter((a) => a.alive).length <= 1) {
							this._pushEvent({ type: 'projectile', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: beatCol, theme: 'note' });
							this._dealDamage(u, target, u.ad, true, false, allies, enemies);
						}
						const gain = 10 + (u.itemIds.includes('spear_of_shojin') ? 5 : 0);
						if (maxM > 0) this._addMana(u, gain, true);
					}
				}
				continue;
			}

			const effRange = Math.max(1, Math.round(u.range || 1));

			// Continuous linear hex-to-hex traversal with seamless multi-hex chaining (zero pause between tiles)
			if (u.isMoving) {
				u.moveElapsed += dt * otMult;
				if (u.moveElapsed < u.moveDuration) {
					const p = Math.max(0, Math.min(1, u.moveElapsed / Math.max(0.001, u.moveDuration)));
					u.x = u.moveFromX + (u.moveToX - u.moveFromX) * p;
					u.z = u.moveFromZ + (u.moveToZ - u.moveFromZ) * p;
					u.facing = Math.atan2(u.moveToZ - u.moveFromZ, u.moveToX - u.moveFromX);
					continue;
				}
				const overflow = Math.max(0, u.moveElapsed - u.moveDuration);
				u.x = u.moveToX;
				u.z = u.moveToZ;
				u.isMoving = false;
				u.moveElapsed = 0;
				u.moveDuration = 0;

				const arrivedDist = hexDist(u.row, u.col, target.row, target.col);
				if (arrivedDist > effRange) {
					const nextCell = this._findNextHexStep(u, target);
					if (nextCell) {
						this._beginHexMove(u, nextCell[0], nextCell[1], overflow);
						continue;
					}
					u.moveRetryCd = 0.10;
				} else {
					u.facing = Math.atan2(target.z - u.z, target.x - u.x);
					u.attackCd = Math.min(u.attackCd, 0.12);
				}
			}

			const dHex = hexDist(u.row, u.col, target.row, target.col);

			if (dHex <= effRange) {
				u.facing = Math.atan2(target.z - u.z, target.x - u.x);
				u.attackCd -= dt * otMult;
				if (u.attackCd <= 0) {
					const effAs = Math.max(0.25, Math.min(5.0, this._effectiveAs(u)));
					u.attackCd = 1.0 / effAs;
					this._performAttackOrSkill(u, target, allies, enemies);
				}
			} else {
				u.moveRetryCd = Math.max(0, (u.moveRetryCd || 0) - dt * otMult);
				if (u.moveRetryCd <= 0) {
					const nextCell = this._findNextHexStep(u, target);
					if (nextCell) {
						this._beginHexMove(u, nextCell[0], nextCell[1], 0);
					} else {
						u.facing = Math.atan2(target.z - u.z, target.x - u.x);
						u.moveRetryCd = 0.12;
					}
				}
			}
		}

		this._checkFinished();
	}

	_checkFinished() {
		const homeAlive = this.homeUnits.some((u) => u.alive && !u.isCoral);
		const awayAlive = this.awayUnits.some((u) => u.alive && !u.isCoral);
		if (!homeAlive || !awayAlive || this.elapsedSec >= TOTAL_COMBAT_SEC) {
			this.finished = true;
			if (homeAlive && !awayAlive) this.homeWon = true;
			else if (!homeAlive && awayAlive) this.homeWon = false;
			else {
				const hSum = this.homeUnits.filter((u) => u.alive && !u.isCoral).reduce((s, u) => s + u.hp, 0);
				const aSum = this.awayUnits.filter((u) => u.alive && !u.isCoral).reduce((s, u) => s + u.hp, 0);
				this.isDraw = Math.abs(hSum - aSum) < 1;
				this.homeWon = hSum >= aSum;
			}
		}
	}

	_tickOneSecond() {
		this.combatSecondsElapsed++;
		const sec = this.combatSecondsElapsed;
		const teams = [
			{ units: this.homeUnits, opp: this.awayUnits, traits: this.homeTraits, isHome: true, owner: this.homePlayer },
			{ units: this.awayUnits, opp: this.homeUnits, traits: this.awayTraits, isHome: false, owner: this.isPve ? null : this.awayPlayer },
		];
		for (const team of teams) {
			const ownerAugs = team.owner?.chosenAugments || [];
			const hasAug = (id) => ownerAugs.includes(id);
			const prodigyT = team.traits.classTiers.PRODIGY || 0;
			const skyT = team.traits.originTiers.SONG_OF_THE_SKY || 0;
			const arthT = team.traits.originTiers.ARTHROPOD || 0;
			const pitT = team.traits.classTiers.PIT_FIGHTER || 0;
			const boysT = team.traits.originTiers.GAME_WITH_THE_BOYS || 0;
			const hasGoldenEdenAura = boysT > 0 && team.units.some((a) => a.alive && a.champId === 'golden_eden');

			// Augment team-wide timed events (Java tickTimedCombatAugments)
			if (ownerAugs.length > 0) {
				if (hasAug('corrosion') && sec % 2 === 0) {
					let hitAny = false;
					for (const e of team.opp) {
						if (e.alive && e.boardRow >= 2) {
							e.armor = Math.max(0, e.armor - 3);
							e.mr = Math.max(0, e.mr - 3);
							hitAny = true;
						}
					}
					if (hitAny && team.units[0]) {
						this._pushEvent({ type: 'ring', x: team.units[0].x, z: team.units[0].z, radius: 2.2, color: '#4ade80', theme: 'poison' });
					}
				}
				if (hasAug('barons_lair') && sec === 8) {
					for (const u of team.units) {
						if (u.alive) {
							u.omnivamp += 0.20;
							this._pushEvent({ type: 'ring', x: u.x, z: u.z, radius: 1.4, color: '#c084fc', theme: 'void' });
						}
					}
				}
				if (hasAug('soul_awakening') && sec === 10) {
					for (const u of team.units) {
						if (u.alive) {
							u.damageAmp += 0.15;
							this._pushEvent({ type: 'ring', x: u.x, z: u.z, radius: 1.5, color: '#fef08a', theme: 'holy' });
						}
					}
				}
				if (hasAug('arcane_victory') && (sec === 8 || sec === 18)) {
					const src = team.units.find((a) => a.alive) || null;
					for (const e of team.opp) {
						if (!e.alive) continue;
						e.stunSec = Math.max(e.stunSec, 1.5);
						this._pushEvent({ type: 'ring', x: e.x, z: e.z, radius: 1.4, color: '#c084fc', theme: 'void' });
						if (src) this._dealDamage(src, e, 120, true, false, team.units, team.opp, true);
					}
				}
				const did12 = team.isHome ? this.homeAugment12Applied : this.awayAugment12Applied;
				if (!did12 && sec >= 12) {
					if (team.isHome) this.homeAugment12Applied = true;
					else this.awayAugment12Applied = true;
					if (hasAug('partial_ascension')) {
						for (const u of team.units) if (u.alive) { u.damageAmp += 0.20; this._pushEvent({ type: 'ring', x: u.x, z: u.z, radius: 1.5, color: '#fef08a', theme: 'holy' }); }
					}
					if (hasAug('ascension')) {
						for (const u of team.units) if (u.alive) { u.damageAmp += 0.35; this._pushEvent({ type: 'ring', x: u.x, z: u.z, radius: 1.7, color: '#f5c451', theme: 'gold' }); }
					}
					if (hasAug('espresso')) {
						for (const u of team.units) if (u.alive) u.as *= 1.18;
					}
					if (hasAug('the_drop_1') || hasAug('the_drop_2')) {
						const is2 = hasAug('the_drop_2');
						const healPct = is2 ? 0.16 : 0.10;
						const dmgPct = is2 ? 0.12 : 0.08;
						const src = team.units.find((a) => a.alive) || null;
						for (const u of team.units) {
							if (u.alive) {
								this._heal(u, u.maxHp * healPct);
								this._pushEvent({ type: 'ring', x: u.x, z: u.z, radius: 1.5, color: '#fef08a', theme: 'holy' });
							}
						}
						if (src) {
							for (const e of team.opp) {
								if (e.alive) {
									this._pushEvent({ type: 'ring', x: e.x, z: e.z, radius: 1.3, color: '#f5c451', theme: 'gold' });
									this._dealDamage(src, e, e.maxHp * dmgPct, false, true, team.units, team.opp, true);
								}
							}
						}
					}
				}
			}

			// Undead Rally per 25% HP lost
			const undeadT = team.traits.originTiers.UNDEAD || 0;
			if (undeadT > 0) {
				const initHp = team.isHome ? this.homeInitHp : this.awayInitHp;
				const curHp = team.units.filter((u) => u.alive && !u.isCoral).reduce((s, u) => s + u.hp, 0);
				const rallies = Math.floor(Math.max(0, 1 - curHp / initHp) / 0.25);
				let done = team.isHome ? this.homeRallyDone : this.awayRallyDone;
				while (done < rallies) {
					done++;
					for (const u of team.units) {
						if (u.alive && !u.isCoral && u.hasOrigin('UNDEAD')) {
							u.undeadRallyStacks++;
							if (undeadT >= 4) {
								this._heal(u, u.maxHp * 0.30);
								this._grantShield(u, u.maxHp * 0.35);
								u.as += u.def.as * 0.30;
							}
						}
					}
					if (undeadT >= 3) {
						const smitePct = undeadT >= 4 ? 0.30 : 0.08;
						for (const e of team.opp) {
							if (e.alive && !e.isCoral) this._dealDamage(null, e, e.maxHp * smitePct, false, true, team.units, team.opp);
						}
					}
				}
				if (team.isHome) this.homeRallyDone = done;
				else this.awayRallyDone = done;
			}

			// Deadeye (2/4/6) every 3s: sniper shot at highest-%-HP enemy
			const deadeyeT = team.traits.classTiers.DEADEYE || 0;
			if (deadeyeT > 0 && sec % 3 === 0) {
				const mult = deadeyeT === 1 ? 1.20 : deadeyeT === 2 ? 1.80 : 2.80;
				for (const u of team.units) {
					if (!u.alive || u.isCoral || !u.hasClass('DEADEYE')) continue;
					const prey = team.opp
						.filter((e) => e.alive && !e.isCoral && e.untargetableSec <= 0)
						.sort((a, b) => b.hp / Math.max(1, b.maxHp) - a.hp / Math.max(1, a.maxHp))[0];
					if (!prey) continue;
					this._pushEvent({ type: 'projectile', x1: u.x, z1: u.z, x2: prey.x, z2: prey.z, color: '#fef08a', theme: 'holy' });
					this._dealDamage(u, prey, u.ad * mult, false, false, team.units, team.opp, true);
					if ((team.traits.classTiers.TRICKSHOT || 0) > 0 && u.hasClass('TRICKSHOT') && u.range >= 2) {
						const tt = team.traits.classTiers.TRICKSHOT;
						const bounces = tt >= 3 ? 2 : 1;
						const ratio = tt >= 2 ? 0.33 : 0.22;
						for (const b of team.opp.filter((e) => e.alive && !e.isCoral && e !== prey).sort((a, c) => distTiles(prey.x, prey.z, a.x, a.z) - distTiles(prey.x, prey.z, c.x, c.z)).slice(0, bounces)) {
							this._dealDamage(u, b, u.ad * mult * ratio, false, false, team.units, team.opp, false, true);
						}
					}
				}
			}

			// Vast Ocean (3/5/7) Coral 3x3 buff every 3s & (7) Sea Breeze every 10s
			const vastT = team.traits.originTiers.VAST_OCEAN || 0;
			if (vastT > 0) {
				if (sec % 3 === 0) {
					const asPct = vastT === 1 ? 0.25 : 0.45;
					const manaGain = vastT === 1 ? 5 : 9;
					for (const coral of team.units) {
						if (!coral.isCoral) continue;
						this._pushEvent({ type: 'skillFx', fx: 'ocean_coral', x1: coral.x, z1: coral.z, x2: coral.x, z2: coral.z, color: '#2dd4bf', theme: 'water' });
						for (const ally of team.units) {
							if (!ally.alive || ally.isCoral) continue;
							if (Math.abs(ally.row - coral.row) <= 1 && Math.abs(ally.col - coral.col) <= 1) {
								this._heal(ally, ally.maxHp * 0.02);
								if (ally.hasOrigin('VAST_OCEAN')) {
									ally.as += ally.def.as * asPct;
									if (ally.effectiveMaxMana() > 0) this._addMana(ally, manaGain);
								}
							}
						}
					}
				}
				if (vastT >= 3 && sec % 10 === 0) {
					for (const ally of team.units) {
						if (!ally.alive || ally.isCoral || !ally.hasOrigin('VAST_OCEAN')) continue;
						this._heal(ally, ally.maxHp * 0.20);
						if (ally.effectiveMaxMana() > 0) this._addMana(ally, 30);
						this._pushEvent({ type: 'skillFx', fx: 'sea_breeze', x1: ally.x, z1: ally.z, x2: ally.x, z2: ally.z, color: '#38bdf8', theme: 'water' });
					}
				}
			}

			for (const u of team.units) {
				if (!u.alive || u.isCoral) continue;
				if (u.quickstrikerFrenzySec > 0) u.quickstrikerFrenzySec = Math.max(0, u.quickstrikerFrenzySec - 1);
				if ((team.traits.originCounts.WILDLIFE || 0) >= 7 && sec % 5 === 0 && u.hasOrigin('WILDLIFE')) {
					this._applyWildlifeGrowthStack(u);
					this._pushEvent({ type: 'ring', x: u.x, z: u.z, radius: 1.5, color: '#4ade80', theme: 'poison' });
				}
				if (u.burnSec > 0) {
					u.burnSec--;
					this._dealDamage(null, u, u.maxHp * 0.01, false, true, team.opp, team.units);
					if (!u.alive) continue;
				}
				if (u.entity303BurnSec > 0) {
					u.entity303BurnSec--;
					this._dealDamage(u.entity303BurnSource || null, u, u.maxHp * 0.03, true, true, team.opp, team.units);
					if (!u.alive) continue;
				}
				if (u.woundSec > 0) u.woundSec--;
				if (u.sunderSec > 0) u.sunderSec--;
				if (u.shredSec > 0) u.shredSec--;
				if (u.chillSec > 0) u.chillSec--;
				if (u.dazzleSec > 0) u.dazzleSec--;
				if (u.vulnSec > 0) u.vulnSec--;
				if (u.capybaraAsBuffSec > 0) {
					u.capybaraAsBuffSec--;
					if (u.capybaraAsBuffSec <= 0) u.capybaraAsBuffPct = 0;
				}
				if (u.meowHotSec > 0) {
					u.meowHotSec--;
					this._heal(u, u.meowHotPerSec);
				}

				// DoT ticks
				if (u.dotEffects.length > 0) {
					for (let i = u.dotEffects.length - 1; i >= 0; i--) {
						const d = u.dotEffects[i];
						d.remaining -= 1;
						const src = team.opp.find((x) => x.id === d.sourceId) || null;
						this._dealDamage(src, u, d.dps, true, false, team.opp, team.units);
						if (!u.alive) break;
						if (d.remaining <= 0) u.dotEffects.splice(i, 1);
					}
					if (!u.alive) continue;
				}

				// Mana regen (Prodigy + GWTB Golden_Eden + Wildlife + role + items + augments)
				// During self-skill manalock, per-second mana regen is banked and released once lock ends.
				let mRegen = u.manaRegen + (u.wildlifeBonusManaRegen || 0);
				if (hasGoldenEdenAura) mRegen += 2.5;
				if (boysT >= 2 && u.hasOrigin('GAME_WITH_THE_BOYS')) mRegen += 1.5;
				if (prodigyT > 0) {
					mRegen += u.hasClass('PRODIGY') ? (prodigyT === 1 ? 2 : prodigyT === 2 ? 3 : prodigyT === 3 ? 5 : 6) : 1;
				}
				if (hasAug('caster_apprentice') && u.role.isCaster) mRegen += 2;
				if (hasAug('cry_me_a_river')) mRegen += sec >= 12 ? 3 : 1;
				if (u.manazaneSec > 0) { u.manazaneSec--; mRegen += 22; }
				if (u.effectiveMaxMana() > 0 && mRegen > 0) {
					if (u.isManaLocked()) {
						const regEff = mRegen * (1 + 0.15 * u.countItem('adaptive_helm'));
						u.storedManaRegen += regEff;
					} else {
						this._flushStoredManaRegen(u);
						this._addMana(u, mRegen);
					}
				} else {
					this._flushStoredManaRegen(u);
				}
				if (hasAug('focused_fire') && sec % 5 === 0) u.ad *= 1.04;
				if (hasAug('submit_to_the_pit') && u.boardRow >= 2) { u.ad *= 1.03; u.ap += 3; }
				if (hasAug('barons_lair') && sec >= 8) { u.ad *= 1.04; u.ap += 4; }
				if (hasAug('soul_awakening') && sec <= 10) { u.ad *= 1.03; u.ap += 3; }

				// Completed, Tactician, Golden Swine & Artifact per-second passives
				for (const itemId of u.itemIds) {
					if (itemId === 'guinsoos_rageblade') u.as += u.def.as * 0.07;
					if (itemId === 'quicksilver') u.as += u.def.as * 0.03;
					if (itemId === 'archangels_staff' && sec % 5 === 0) u.ap += 20;
					if (itemId === 'spirit_visage') this._heal(u, (u.maxHp - u.hp) * 0.02);
					if (itemId === 'dragons_claw' && sec % 2 === 0) this._heal(u, u.maxHp * 0.025);
				}
				if (u.defianceDot.length > 0) {
					for (let di = u.defianceDot.length - 1; di >= 0; di--) {
						const dd = u.defianceDot[di];
						dd.sec--;
						u.hp = Math.max(1, u.hp - dd.perSec);
						if (dd.sec <= 0) u.defianceDot.splice(di, 1);
					}
				}
				if (u.crownguardShieldSec > 0) {
					u.crownguardShieldSec--;
					if (u.crownguardShieldSec <= 0 && u.shield > 0) {
						u.shield = Math.max(0, u.shield - u.crownguardShieldAmt);
						u.crownguardShieldAmt = 0;
						u.skillShield = Math.min(u.skillShield, u.shield);
					}
				}
				if (u.evenshroudBuffSec > 0) {
					u.evenshroudBuffSec--;
					if (u.evenshroudBuffSec <= 0) {
						u.armor = Math.max(0, u.armor - 15);
						u.mr = Math.max(0, u.mr - 15);
					}
				}
				if (u.hasItem('evenshroud')) {
					for (const e of team.opp) {
						if (e.alive && distTiles(u.x, u.z, e.x, e.z) <= 2.15) e.sunderSec = Math.max(e.sunderSec, 2);
					}
				}
				if (u.hasItem('ionic_spark')) {
					for (const e of team.opp) {
						if (e.alive && distTiles(u.x, u.z, e.x, e.z) <= 2.15) e.shredSec = Math.max(e.shredSec, 2);
					}
				}
				if (u.hasItem('sunfire_cape') && sec % 2 === 0) {
					const prey = team.opp.filter((e) => e.alive && distTiles(u.x, u.z, e.x, e.z) <= 2.15).sort((a, b) => a.burnSec - b.burnSec)[0];
					if (prey) {
						prey.burnSec = Math.max(prey.burnSec, 10);
						prey.woundSec = Math.max(prey.woundSec, 10);
						this._pushEvent({ type: 'ring', x: prey.x, z: prey.z, radius: 1.4, color: '#f97316', theme: 'fire' });
					}
				}
				if (u.strikersSec > 0) {
					u.strikersSec--;
					if (u.strikersSec <= 0) {
						u.damageAmp = Math.max(0, u.damageAmp - u.strikersStacks * 0.05);
						u.strikersStacks = 0;
					}
				}
				if (u.hasItem('tacticians_cape') && sec === 10 && team.owner && Math.random() < 0.10) {
					team.owner.gold += 1;
				}
				if (u.hasItem('lightshield_crest')) {
					u.lightshieldCd--;
					if (u.lightshieldCd <= 0) {
						u.lightshieldCd = 3;
						const low = team.units.filter((a) => a.alive).sort((a, b) => a.hp / Math.max(1, a.maxHp) - b.hp / Math.max(1, b.maxHp))[0];
						if (low) {
							this._grantShield(low, (u.armor + u.mr) * 0.70);
							if (low !== u) this._pushEvent({ type: 'allyBeam', x1: u.x, z1: u.z, x2: low.x, z2: low.z, color: '#fef08a' });
						}
					}
				}
				if (u.hasItem('moguls_mail') && u.mogulsStacks >= 35 && team.owner) {
					u.mogulsTimerSec++;
					if (u.mogulsTimerSec >= 11) { u.mogulsTimerSec = 0; team.owner.gold += 1; }
				}
				if (!u.talismanTriggered && u.hasItem('talisman_of_ascension') && sec >= 22) {
					u.talismanTriggered = true;
					u.maxHp *= 2; u.hp = Math.min(u.maxHp, u.hp * 2);
					u.manaRegen += 12; u.damageAmp += 1.20;
					this._pushEvent({ type: 'ring', x: u.x, z: u.z, radius: 2.0, color: '#f5c451', theme: 'gold' });
				}
				if (u.hasItem('void_gauntlet')) {
					const gain = u.maxHp * 0.025;
					u.maxHp += gain; u.hp += gain; u.voidAccum += gain;
				}
				if (u.hasItem('gold_toxin')) {
					u.swineIngotTimerSec++;
					if (u.swineIngotTimerSec >= 9) {
						u.swineIngotTimerSec = 0;
						u.stunSec = 0; u.chillSec = 0;
						u.untargetableSec = Math.max(u.untargetableSec, u.swineEmpowered ? 2.0 : 1.0);
						this._pushEvent({ type: 'ring', x: u.x, z: u.z, radius: 1.5, color: '#f5c451', theme: 'gold' });
					}
				}
				if (!u.swineRoyalHuskTriggered && u.hasItem('gold_protection') && u.hp < u.maxHp * 0.50) {
					u.swineRoyalHuskTriggered = true;
					const [pr, pc] = this._findNearestFreeHex(u.row, u.col, null);
					const pigSrc = { uid: `${u.id}_pig`, champId: 'pig', star: u.star, boardRow: pr, boardCol: pc, itemIds: [] };
					const piglet = new CombatUnit(pigSrc, team.isHome, pr, pc);
					const pct = u.swineEmpowered ? 0.60 : 0.30;
					piglet.maxHp = Math.max(150, u.maxHp * pct);
					piglet.hp = piglet.maxHp;
					team.units.push(piglet);
					this._pushEvent({ type: 'skillFx', fx: 'piglet_summon', x1: u.x, z1: u.z, x2: piglet.x, z2: piglet.z, color: '#f5c451', theme: 'gold' });
				}

				// Song of the Sky stacks (up to 8)
				if (skyT > 0 && u.hasOrigin('SONG_OF_THE_SKY')) {
					if (u.skyStacks < 8) {
						u.skyStacks++;
						const pct = skyT >= 5 ? 5 : skyT === 4 ? 4 : skyT === 3 ? 3 : skyT === 2 ? 2 : 1;
						u.ad += adAtStar(u.def, u.star) * (pct / 100);
						u.ap += pct;
						if (u.skyStacks === 8) u.skyTruePct = skyT >= 5 ? 0.34 : skyT === 4 ? 0.28 : skyT === 3 ? 0.22 : skyT === 2 ? 0.16 : 0.10;
					}
				}

				// Arthropod Molt
				if (arthT > 0 && u.hasOrigin('ARTHROPOD')) {
					let moltExpired = false;
					if (u.arthropodMoltSec > 0) {
						u.arthropodMoltSec--;
						moltExpired = u.arthropodMoltSec <= 0;
					}
					if (u.arthropodHotSec > 0) {
						u.arthropodHotSec--;
						this._heal(u, u.maxHp * 0.10);
					}
					let trig = false;
					if (arthT >= 2 && !u.arthropodLowHpDone && u.hp <= u.maxHp * 0.60) {
						u.arthropodLowHpDone = true;
						u.arthropodHotSec = arthT >= 4 ? 5 : 3;
						trig = true;
					}
					if (arthT >= 4 && moltExpired) trig = true;
					if (u.arthropodMoltCd > 0) {
						u.arthropodMoltCd--;
						if (u.arthropodMoltCd <= 0) trig = true;
					}
					if (trig) {
						u.arthropodMoltSec = 4;
						u.arthropodMoltCd = arthT >= 4 ? 0 : 4 + (arthT >= 3 ? 3 : 4);
					}
				}

				// Pit Fighter 50% HP heal
				if (pitT > 0 && u.hasClass('PIT_FIGHTER')) {
					if (!u.pitFighterHealed && u.hp <= u.maxHp * 0.50) {
						u.pitFighterHealed = true;
						const pct = pitT === 1 ? 0.10 : pitT === 2 ? 0.35 : pitT === 3 ? 0.55 : 0.80;
						u.pitFighterHotSec = 2;
						u.pitFighterHotPerSec = (u.maxHp * pct) / 2;
					}
					if (u.pitFighterHotSec > 0) {
						u.pitFighterHotSec--;
						this._heal(u, u.pitFighterHotPerSec);
					}
				}

				// 1-cost & periodic unit passives/auras
				if (u.skeletonBuffSec > 0) {
					u.skeletonBuffSec--;
					if (u.skeletonBuffSec <= 0 && u.skeletonAdBonus > 0) {
						u.ad = Math.max(1, u.ad - u.skeletonAdBonus);
						u.skeletonAdBonus = 0;
					}
				}
				if (u.chickenBuffSec > 0) {
					u.chickenBuffSec--;
					if (u.chickenBuffSec <= 0) {
						u.chickenAsPct = 0;
						if (u.chickenAdBonus > 0) {
							u.ad = Math.max(1, u.ad - u.chickenAdBonus);
							u.chickenAdBonus = 0;
						}
					}
				}
				if (u.moobloomHotSec > 0) {
					u.moobloomHotSec--;
					this._heal(u, u.moobloomHotPerSec);
				}
				if (u.champId === 'creeper_1' && !(this.isPve && !u.isHome && this.pveStage <= 2)) {
					const sparkDmg = (u.star >= 4 ? 38 : u.star === 3 ? 25 : u.star === 2 ? 15 : 10) * (u.ap / 100);
					this._pushEvent({ type: 'skillFx', fx: 'creeper_fuse', x1: u.x, z1: u.z, x2: u.x, z2: u.z, color: '#4ade80', theme: 'lightning' });
					for (const e of team.opp) {
						if (e.alive && !e.isCoral && distTiles(u.x, u.z, e.x, e.z) <= 1.75) {
							this._dealDamage(u, e, sparkDmg, true, false, team.units, team.opp, false);
						}
					}
					if (!u.creeperDetonated && (u.hp <= u.maxHp * 0.50 || this.elapsedSec >= 3.5)) {
						u.creeperDetonated = true;
						const sMult = u.star >= 3 ? 2.5 : u.star === 2 ? 1.55 : 1.0;
						this._grantSkillShield(u, 120 * sMult + u.maxHp * 0.14);
						const blast = 175 * (u.ap / 100) * sMult;
						this._pushEvent({ type: 'skillFx', fx: 'creeper_1', x1: u.x, z1: u.z, x2: u.x, z2: u.z, color: '#22c55e', theme: 'explosion' });
						for (const e of team.opp) {
							if (e.alive && !e.isCoral && distTiles(u.x, u.z, e.x, e.z) <= 2.1) {
								this._dealDamage(u, e, blast, true, false, team.units, team.opp, true);
							}
						}
					}
				}
				// 2-cost periodic passives/auras
				if (u.vindicatorEnrageSec > 0) {
					u.vindicatorEnrageSec--;
					if (u.vindicatorEnrageSec <= 0 && u.vindicatorDurBonus > 0) {
						u.durability = Math.max(0, u.durability - u.vindicatorDurBonus);
						u.vindicatorDurBonus = 0;
					}
				}
				if (u.ocelotSec > 0) u.ocelotSec--;
				if (u.armadilloSec > 0) {
					u.armadilloSec--;
					this._heal(u, u.armadilloHealPerSec);
					if (u.armadilloSec <= 0) {
						if (u.armadilloDurBonus > 0) {
							u.durability = Math.max(0, u.durability - u.armadilloDurBonus);
							u.armadilloDurBonus = 0;
						}
						if (u.armadilloBurstDmg > 0) {
							this._pushEvent({ type: 'ring', x: u.x, z: u.z, radius: 1.8, color: '#eab308', theme: 'sand' });
							for (const e of team.opp) {
								if (e.alive && distTiles(u.x, u.z, e.x, e.z) <= 1.75) {
									this._dealDamage(u, e, u.armadilloBurstDmg, true, false, team.units, team.opp, true);
								}
							}
						}
					}
				}
				if (u.tropicalBubblesLeft > 0) {
					u.tropicalBubblesLeft--;
					const ally = team.units.find((a) => a.id === u.tropicalAllyId && a.alive) || u;
					const prey = team.opp.filter((e) => e.alive).sort((a, b) => distTiles(ally.x, ally.z, a.x, a.z) - distTiles(ally.x, ally.z, b.x, b.z))[0];
					if (prey) {
						this._pushEvent({ type: 'projectile', x1: u.x, z1: u.z, x2: prey.x, z2: prey.z, color: '#f472b6', theme: 'water' });
						this._dealDamage(u, prey, u.tropicalBubbleDmg, true, false, team.units, team.opp, true);
					}
				}
				if (u.pufferSec > 0) {
					u.pufferSec--;
					this._pushEvent({ type: 'ring', x: u.x, z: u.z, radius: 2.0, color: '#4ade80', theme: 'poison' });
					for (const e of team.opp) {
						if (e.alive && distTiles(u.x, u.z, e.x, e.z) <= 2.15) {
							this._dealDamage(u, e, u.pufferAuraDmg, true, false, team.units, team.opp, true);
						}
					}
				}
				if (u.mooshroomSec > 0) {
					u.mooshroomSec--;
					this._grantSkillShield(u, u.mooshroomShGain);
					this._pushEvent({ type: 'ring', x: u.x, z: u.z, radius: 1.7, color: '#f9a8d4', theme: 'petal' });
					for (const e of team.opp) {
						if (e.alive && distTiles(u.x, u.z, e.x, e.z) <= 1.75) {
							this._dealDamage(u, e, u.mooshroomAuraDmg, true, false, team.units, team.opp, true);
						}
					}
					if (u.mooshroomSec <= 0 && u.shield > 0) {
						const remSh = u.skillShield > 0 ? Math.min(u.shield, u.skillShield) : u.shield;
						u.shield = Math.max(0, u.shield - remSh);
						u.skillShield = 0;
						this._heal(u, remSh * 0.40);
					}
				}
				if (u.fireflySec > 0) {
					u.fireflySec--;
					const prey = team.opp.find((e) => e.id === u.fireflyTargetId && e.alive) || this._findBestTarget(u, team.opp);
					if (prey) {
						this._pushEvent({ type: 'projectile', x1: u.x, z1: u.z, x2: prey.x, z2: prey.z, color: '#fef08a', theme: 'holy' });
						this._dealDamage(u, prey, u.fireflyDps, true, false, team.units, team.opp, true);
					}
				}
				// 3-cost & 4-cost periodic passives/auras
				if (u.happyGhastBuffSec > 0) u.happyGhastBuffSec--;
				if (u.creeper3TntSec > 0) u.creeper3TntSec--;
				if (u.guardianDrainSec > 0) {
					u.guardianDrainSec--;
					const prey = team.opp.find((e) => e.id === u.guardianTargetId && e.alive) || this._findBestTarget(u, team.opp);
					this._heal(u, u.guardianHealPerSec);
					if (prey) {
						this._pushEvent({ type: 'beam', x1: u.x, z1: u.z, x2: prey.x, z2: prey.z, color: '#2dd4bf', theme: 'sonic' });
						this._dealDamage(u, prey, u.guardianDmgPerSec, true, false, team.units, team.opp, true);
					}
				}
				if (u.turtleBuffSec > 0) {
					u.turtleBuffSec--;
					this._heal(u, u.turtleHotPerSec);
					this._pushEvent({ type: 'ring', x: u.x, z: u.z, radius: 1.4, color: '#38bdf8', theme: 'water' });
				}
				if (u.dolphinSplashSec > 0) {
					u.dolphinSplashSec--;
					this._heal(u, u.dolphinSelfHeal);
					this._pushEvent({ type: 'ring', x: u.x, z: u.z, radius: 1.8, color: '#38bdf8', theme: 'water' });
					for (const a of team.units) {
						if (a !== u && a.alive && distTiles(u.x, u.z, a.x, a.z) <= 1.85) {
							this._heal(a, u.dolphinAllyHeal);
							this._pushEvent({ type: 'allyBeam', x1: u.x, z1: u.z, x2: a.x, z2: a.z, color: '#38bdf8' });
						}
					}
					for (const e of team.opp) {
						if (e.alive && distTiles(u.x, u.z, e.x, e.z) <= 1.85) {
							this._dealDamage(u, e, u.dolphinEnemyDmg, true, false, team.units, team.opp, true);
						}
					}
				}
				if (u.iceologerStormSec > 0) {
					const stormTick = 4 - u.iceologerStormSec; // 0, 1, 2, 3
					const stormRad = 1.45 + stormTick * 0.38;
					u.iceologerStormSec--;
					const near = team.opp.filter((e) => e.alive).sort((a, b) => distTiles(u.iceologerX, u.iceologerZ, a.x, a.z) - distTiles(u.iceologerX, u.iceologerZ, b.x, b.z))[0];
					if (near) {
						const sd = Math.max(0.01, distTiles(u.iceologerX, u.iceologerZ, near.x, near.z));
						const move = Math.min(0.85, sd);
						u.iceologerX += ((near.x - u.iceologerX) / sd) * move;
						u.iceologerZ += ((near.z - u.iceologerZ) / sd) * move;
					}
					this._pushEvent({ type: 'ring', x: u.iceologerX, z: u.iceologerZ, radius: stormRad, color: '#67e8f9', theme: 'frost' });
					for (const e of team.opp) {
						if (!e.alive) continue;
						const ed = distTiles(u.iceologerX, u.iceologerZ, e.x, e.z);
						if (ed <= stormRad) {
							e.chillSec = Math.max(e.chillSec, 3);
							const falloff = Math.max(0.25, 1.0 - Math.max(0, ed - 0.75) * 0.60);
							this._dealDamage(u, e, u.iceologerDps * falloff, true, false, team.units, team.opp, true);
						}
					}
				}
				if (u.champId === 'mauler' && sec % 4 === 0) {
					u.maulerCleaveReady = true;
				}
				if (u.champId === 'capybara' && sec % 3 === 0) {
					u.capybaraPassiveToggle = !u.capybaraPassiveToggle;
					if (u.capybaraPassiveToggle) {
						const lowAlly = team.units.filter((a) => a.alive && !a.isCoral).sort((a, b) => a.hp / Math.max(1, a.maxHp) - b.hp / Math.max(1, b.maxHp))[0];
						if (lowAlly) {
							const hR = u.star >= 3 ? 3.00 : u.star === 2 ? 2.00 : 1.40;
							this._heal(lowAlly, hR * u.ap);
							if (lowAlly !== u) this._pushEvent({ type: 'allyBeam', x1: u.x, z1: u.z, x2: lowAlly.x, z2: lowAlly.z, color: '#4ade80' });
						}
					} else {
						const carry = team.units.filter((a) => a.alive && !a.isCoral && a !== u).sort((a, b) => (b.ad + b.ap) - (a.ad + a.ap))[0] || u;
						carry.capybaraAsBuffSec = Math.max(carry.capybaraAsBuffSec, 4);
						carry.capybaraAsBuffPct = Math.max(carry.capybaraAsBuffPct, u.star >= 3 ? 0.50 : u.star === 2 ? 0.38 : 0.30);
						if (carry !== u) this._pushEvent({ type: 'allyBeam', x1: u.x, z1: u.z, x2: carry.x, z2: carry.z, color: '#fb923c' });
					}
				}
				if (u.capybaraDanceSec > 0) {
					u.capybaraDanceSec--;
					this._heal(u, u.capybaraPerSec);
					this._pushEvent({ type: 'ring', x: u.x, z: u.z, radius: 1.5, color: '#f9a8d4', theme: 'petal' });
				}
				if (u.champId === 'nautilus') {
					const effAs = Math.max(0.25, this._effectiveAs(u));
					if (u.effectiveMaxMana() > 0) this._addMana(u, 5 * effAs);
					const trailDps = (u.star >= 3 ? 0.45 : u.star === 2 ? 0.22 : 0.13) * u.ap;
					for (const e of team.opp) {
						if (e.alive && !e.isCoral && distTiles(u.x, u.z, e.x, e.z) <= 1.85) {
							this._dealDamage(u, e, trailDps, true, false, team.units, team.opp, false);
						}
					}
				}
				if (u.piglinGoldSec > 0) {
					u.piglinGoldSec--;
					this._pushEvent({ type: 'ring', x: u.x, z: u.z, radius: 1.7, color: '#f5c451', theme: 'gold' });
					const adR = u.star >= 3 ? 6.00 : u.star === 2 ? 0.75 : 0.50;
					const apR = u.star >= 3 ? 2.00 : u.star === 2 ? 0.30 : 0.20;
					const hit2 = team.opp.filter((e) => e.alive).sort((a, b) => distTiles(u.x, u.z, a.x, a.z) - distTiles(u.x, u.z, b.x, b.z)).slice(0, 2);
					for (const e of hit2) {
						this._pushEvent({ type: 'projectile', x1: u.x, z1: u.z, x2: e.x, z2: e.z, color: '#f5c451', theme: 'gold' });
						this._dealDamage(u, e, adR * u.ad + apR * u.ap, false, false, team.units, team.opp, true);
					}
				}
				if (u.weaponsmithFurySec > 0) u.weaponsmithFurySec--;
				if (u.nautilusBuffSec > 0) {
					u.nautilusBuffSec--;
					this._heal(u, u.nautilusHotPerSec);
					this._pushEvent({ type: 'ring', x: u.x, z: u.z, radius: 1.7, color: '#38bdf8', theme: 'water' });
				}
				// 5-cost, 6-cost, 7-cost, 0-cost periodic timers
				if (u.illusionerAsBuffSec > 0) {
					u.illusionerAsBuffSec--;
					if (u.illusionerAsBuffSec <= 0) u.illusionerAsBuffPct = 0;
				}
				if (u.ghastBarrageSec > 0) u.ghastBarrageSec--;
				if (u.illusionerCloneAttacksLeft > 0 && u.illusionerCloneCount > 0) {
					u.illusionerCloneAttacksLeft--;
					const live = team.opp.filter((e) => e.alive);
					for (let c = 0; c < u.illusionerCloneCount && live.length > 0; c++) {
						const aliveNow = team.opp.filter((e) => e.alive);
						if (aliveNow.length === 0) break;
						const v = aliveNow[Math.floor(Math.random() * aliveNow.length)];
						if (c < 4) this._pushEvent({ type: 'skillFx', fx: 'illusion_clone', x1: u.x, z1: u.z, x2: v.x, z2: v.z, color: '#c084fc', theme: 'void' });
						this._dealDamage(u, v, u.illusionerCloneDmg, true, false, team.units, team.opp, true);
					}
					if (u.illusionerCloneAttacksLeft <= 0) {
						u.illusionerCloneCount = 0;
						u.illusionerCloneDmg = 0;
					}
				}
				if (u.elderLaserSec > 0 && u.elderLaserTrueDps > 0) {
					u.elderLaserSec--;
					if (u.star >= 3) {
						for (const e of team.opp) {
							if (e.alive) {
								this._pushEvent({ type: 'beam', x1: u.x, z1: u.z, x2: e.x, z2: e.z, color: '#38bdf8', theme: 'water' });
								e.mr = Math.max(0, e.mr - u.elderLaserMrDrainPerSec);
								this._dealDamage(u, e, u.elderLaserTrueDps, true, false, team.units, team.opp, true);
							}
						}
					} else {
						const locked = team.opp.find((e) => e.alive && e.id === u.elderLaserTargetId) || this._findBestTarget(u, team.opp);
						if (locked && locked.alive) {
							u.elderLaserTargetId = locked.id;
							this._pushEvent({ type: 'beam', x1: u.x, z1: u.z, x2: locked.x, z2: locked.z, color: '#38bdf8', theme: 'water' });
							locked.mr = Math.max(0, locked.mr - u.elderLaserMrDrainPerSec);
							this._dealDamage(u, locked, u.elderLaserTrueDps, true, false, team.units, team.opp, true);
						}
					}
				}
				if (u.wardenDrainSec > 0 && u.wardenDrainDps > 0) {
					u.wardenDrainSec--;
					this._pushEvent({ type: 'ring', x: u.x, z: u.z, radius: 2.5, color: '#2dd4bf', theme: 'sonic' });
					for (const e of team.opp) {
						if (e.alive && distTiles(u.x, u.z, e.x, e.z) <= 2.55) {
							const before = e.hp + e.shield;
							this._dealDamage(u, e, u.wardenDrainDps, true, false, team.units, team.opp, true);
							const dealt = Math.max(0, before - (e.hp + e.shield));
							if (dealt > 0) this._heal(u, dealt * 0.20);
						}
					}
				}
				if (u.frogWarmBoostSec > 0) {
					u.frogWarmBoostSec--;
					if (u.frogWarmBoostSec <= 0) {
						u.frogWarmBoostPct = 0;
						u.frogWarmOnHitMagic = 0;
					}
				}
				if (u.whaleDevourSec > 0 && u.whaleDevourTargetId) {
					const slice = Math.min(1.0, u.whaleDevourSec);
					u.whaleDevourSec = Math.max(0, u.whaleDevourSec - 1.0);
					this._pushEvent({ type: 'ring', x: u.x, z: u.z, radius: 1.8, color: '#38bdf8', theme: 'water' });
					const victim = team.opp.find((e) => e.id === u.whaleDevourTargetId);
					if (victim && victim.alive) {
						victim._allowWhaleDmg = true;
						this._dealDamage(u, victim, (u.whaleDevourDmg / 2.5) * slice, true, false, team.units, team.opp, true);
						victim._allowWhaleDmg = false;
					}
					if (u.whaleDevourSec <= 0 || !victim || !victim.alive) {
						u.durability = Math.max(0, u.durability - 0.30);
						if (victim && !victim.alive) {
							const owner = team.isHome ? this.homePlayer : this.awayPlayer;
							if (owner) owner.gold += Math.max(1, victim.def?.cost || 1);
						} else if (victim && victim.alive) {
							victim.devouredByWhale = false;
							victim.untargetableSec = 0;
							const far = team.opp.filter((e) => e.alive && e !== victim).sort((a, b) => distTiles(u.x, u.z, b.x, b.z) - distTiles(u.x, u.z, a.x, a.z))[0];
							if (far) {
								const ox = victim.x, oz = victim.z;
								this._snapUnitNear(victim, far.row, far.col, 1);
								this._pushEvent({ type: 'teleport', x1: ox, z1: oz, x2: victim.x, z2: victim.z, theme: 'water' });
								far.stunSec = Math.max(far.stunSec, 1.0);
							}
							victim.stunSec = Math.max(victim.stunSec, 1.0);
						}
						u.whaleDevourSec = 0;
						u.whaleDevourDmg = 0;
						u.whaleDevourTargetId = null;
					}
				}
				if (u.golemInfernalSec > 0) {
					u.golemInfernalSec--;
					this._pushEvent({ type: 'skillFx', fx: 'iron_golem_inferno', x1: u.x, z1: u.z, x2: u.x, z2: u.z, color: '#fb7185', theme: 'blood' });
					const live = team.opp.filter((e) => e.alive);
					for (let r = 0; r < 2 && live.length > 0; r++) {
						const dest = live[Math.floor(Math.random() * live.length)];
						this._pushEvent({ type: 'slash', x1: u.x, z1: u.z, x2: dest.x, z2: dest.z, color: '#fb7185', theme: 'blood' });
						this._dealDamage(u, dest, u.ad * 2.10, false, false, team.units, team.opp, true);
					}
				}
				if (u.herobrineFrenzySec > 0) {
					u.herobrineFrenzySec--;
					if (u.herobrineFrenzySec <= 0 && u.herobrineOmniBonus > 0) {
						u.omnivamp = Math.max(0, u.omnivamp - u.herobrineOmniBonus);
						u.herobrineOmniBonus = 0;
					}
				}
				if (u.dragonHazardSec > 0) {
					u.dragonHazardSec--;
					this._pushEvent({ type: 'skillFx', fx: 'dragon_hazard', x1: u.dragonHazardX, z1: u.dragonHazardZ, x2: u.dragonHazardX, z2: u.dragonHazardZ, color: '#a855f7', theme: 'void' });
					for (const e of team.opp) {
						if (e.alive && distTiles(u.dragonHazardX, u.dragonHazardZ, e.x, e.z) <= 3.0) {
							this._dealDamage(u, e, u.dragonHazardDps, true, false, team.units, team.opp, true);
						}
					}
				}
				this._flushStoredManaRegen(u);
			}
		}
	}

	_effectiveAs(u) {
		let as = u.as;
		const uTraits = u.isHome ? this.homeTraits : this.awayTraits;
		if (u.quickstrikerFrenzySec > 0 && u.hasClass('QUICKSTRIKER')) {
			const qt = uTraits.classTiers.QUICKSTRIKER || 0;
			const qBonus = qt === 1 ? 0.15 : qt === 2 ? 0.30 : qt >= 3 ? 0.55 : 0;
			as += u.def.as * qBonus;
		}
		if (u.hasClass('BLOODTHIRSTY')) {
			const bt = uTraits.classTiers.BLOODTHIRSTY || 0;
			if (bt > 0) {
				const missPct = Math.max(0, Math.min(1, 1 - u.hp / Math.max(1, u.maxHp)));
				const bAs = bt === 1 ? 0.20 : bt === 2 ? 0.35 : 0.55;
				as += u.def.as * bAs * missPct;
			}
		}
		if (u.arthropodMoltSec > 0) {
			const arthT = u.isHome ? this.homeTraits.originTiers.ARTHROPOD || 0 : this.awayTraits.originTiers.ARTHROPOD || 0;
			const moltAmp = arthT >= 4 ? 2.0 : arthT >= 3 ? 1.5 : 1.0;
			as += u.def.as * 0.90 * moltAmp * (u.arthropodMoltSec / 4);
		}
		if (u.chickenBuffSec > 0 && u.chickenAsPct > 0) as += u.def.as * u.chickenAsPct;
		if (u.rabbitShots > 0 && u.rabbitAsPct > 0) as += u.def.as * u.rabbitAsPct;
		if (u.tuffShots > 0) as += u.def.as * 0.40;
		if (u.happyGhastBuffSec > 0 && u.happyGhastAsPct > 0) as += u.def.as * u.happyGhastAsPct;
		if (u.piglinGoldSec > 0) as += u.def.as * 0.70;
		if (u.weaponsmithFurySec > 0) as += u.def.as * (u.star >= 3 ? 3.00 : 0.99);
		if (u.vultureEmpowerLeft > 0) as += u.def.as * 1.25;
		if (u.illusionerAsBuffSec > 0 && u.illusionerAsBuffPct > 0) {
			as += u.def.as * u.illusionerAsBuffPct * (u.illusionerAsBuffSec / 4);
		}
		if (u.frogWarmBoostSec > 0 && u.frogWarmBoostPct > 0) as += u.def.as * u.frogWarmBoostPct;
		if (u.capybaraAsBuffSec > 0 && u.capybaraAsBuffPct > 0) as += u.def.as * u.capybaraAsBuffPct;
		if (u.herobrineFrenzySec > 0) as += u.def.as * 0.45;
		if (u.hasItem('hellfire_hatchet')) {
			const missPct = Math.max(0, 100 * (1 - u.hp / Math.max(1, u.maxHp)));
			as += u.def.as * (missPct * 0.015);
		}
		if (u.champId === 'toolsmith') {
			const miss = Math.max(0, 1 - u.hp / Math.max(1, u.maxHp));
			as += u.def.as * miss * 0.80;
		}
		if (u.chillSec > 0) as *= 0.80;
		if (u.hasItem('silvermere_dawn')) return 0.50;
		return as;
	}

	_isHexOccupied(row, col, ignoreUnit = null) {
		if (row < 0 || row >= TOTAL_ROWS || col < 0 || col >= COLS) return true;
		for (const u of this.homeUnits || []) {
			if (u.alive && !u.isCoral && u !== ignoreUnit && !u.devouredByWhale && u.row === row && u.col === col) return true;
		}
		for (const u of this.awayUnits || []) {
			if (u.alive && !u.isCoral && u !== ignoreUnit && !u.devouredByWhale && u.row === row && u.col === col) return true;
		}
		return false;
	}

	_placeAtHex(u, row, col) {
		u.row = Math.max(0, Math.min(TOTAL_ROWS - 1, Math.round(row)));
		u.col = Math.max(0, Math.min(COLS - 1, Math.round(col)));
		u.x = u.col + 0.5;
		u.z = u.row + 0.5;
		u.isMoving = false;
		u.moveFromX = u.x;
		u.moveFromZ = u.z;
		u.moveToX = u.x;
		u.moveToZ = u.z;
		u.moveElapsed = 0;
		u.moveDuration = 0;
	}

	_beginHexMove(u, nextRow, nextCol, carrySec = 0) {
		u.moveFromX = u.x;
		u.moveFromZ = u.z;
		u.row = Math.max(0, Math.min(TOTAL_ROWS - 1, Math.round(nextRow)));
		u.col = Math.max(0, Math.min(COLS - 1, Math.round(nextCol)));
		u.moveToX = u.col + 0.5;
		u.moveToZ = u.row + 0.5;
		const stepDist = Math.max(0.5, Math.hypot(u.moveToX - u.moveFromX, u.moveToZ - u.moveFromZ));
		const MOVE_TILES_PER_SEC = 2.25;
		u.moveDuration = stepDist / MOVE_TILES_PER_SEC;
		u.moveElapsed = Math.min(u.moveDuration * 0.99, Math.max(0, carrySec));
		u.isMoving = true;
		const p = u.moveDuration > 0 ? u.moveElapsed / u.moveDuration : 1;
		u.x = u.moveFromX + (u.moveToX - u.moveFromX) * p;
		u.z = u.moveFromZ + (u.moveToZ - u.moveFromZ) * p;
		u.facing = Math.atan2(u.moveToZ - u.moveFromZ, u.moveToX - u.moveFromX);
	}

	_findNearestFreeHex(targetRow, targetCol, ignoreUnit = null, preferDr = 0) {
		const tr = Math.max(0, Math.min(TOTAL_ROWS - 1, Math.round(targetRow)));
		const tc = Math.max(0, Math.min(COLS - 1, Math.round(targetCol)));
		if (!this._isHexOccupied(tr, tc, ignoreUnit)) {
			return [tr, tc];
		}
		const visited = new Set([`${tr},${tc}`]);
		const queue = [[tr, tc]];
		while (queue.length > 0) {
			const [r, c] = queue.shift();
			const nbs = hexNeighbors(r, c);
			if (preferDr !== 0) {
				nbs.sort((a, b) => Math.abs((a[0] - tr) - preferDr) - Math.abs((b[0] - tr) - preferDr));
			}
			for (const [nr, nc] of nbs) {
				const key = `${nr},${nc}`;
				if (visited.has(key)) continue;
				visited.add(key);
				if (!this._isHexOccupied(nr, nc, ignoreUnit)) {
					return [nr, nc];
				}
				queue.push([nr, nc]);
			}
		}
		return [tr, tc];
	}

	_snapUnitNear(u, anchorRow, anchorCol, preferDr = 0) {
		const tr = Math.max(0, Math.min(TOTAL_ROWS - 1, anchorRow + preferDr));
		const [nr, nc] = this._findNearestFreeHex(tr, anchorCol, u, preferDr);
		this._placeAtHex(u, nr, nc);
	}

	_applyKnockup(target, source, distance = 1, duration = 1, theme = 'sonic') {
		if (!target?.alive) return;
		const ox = target.x;
		const oz = target.z;
		const dx = target.x - (source?.x ?? target.x);
		const dz = target.z - (source?.z ?? target.z);
		const len = Math.max(0.01, Math.hypot(dx, dz));
		const nx = dx / len;
		const nz = dz / len;
		let row = target.row;
		let col = target.col;
		for (let step = 0; step < Math.max(1, Math.round(distance)); step++) {
			const candidates = hexNeighbors(row, col)
				.filter(([r, c]) => !this._isHexOccupied(r, c, target))
				.sort((a, b) => {
					const adx = a[1] + 0.5 - target.x;
					const adz = a[0] + 0.5 - target.z;
					const bdx = b[1] + 0.5 - target.x;
					const bdz = b[0] + 0.5 - target.z;
					return (bdx * nx + bdz * nz) - (adx * nx + adz * nz);
				});
			if (candidates.length === 0) break;
			[row, col] = candidates[0];
		}
		if (row !== target.row || col !== target.col) this._placeAtHex(target, row, col);
		target.knockupSec = Math.max(target.knockupSec || 0, duration);
		target.stunSec = Math.max(target.stunSec || 0, duration);
		this._pushEvent({ type: 'knockup', targetId: target.id, x1: ox, z1: oz, x2: target.x, z2: target.z, distance, duration, theme });
	}

	_findNextHexStep(u, target) {
		const startR = u.row;
		const startC = u.col;
		const range = Math.max(1, Math.round(u.range || 1));
		const open = [{ r: startR, c: startC, g: 0, f: hexDist(startR, startC, target.row, target.col), first: null }];
		const bestG = new Map([[`${startR},${startC}`, 0]]);
		let bestFallback = null;
		let bestFallbackScore = Infinity;
		while (open.length) {
			open.sort((a, b) => a.f - b.f || a.g - b.g);
			const cur = open.shift();
			const d = hexDist(cur.r, cur.c, target.row, target.col);
			const first = cur.first || [cur.r, cur.c];
			const fallbackScore = d + cur.g * 0.02;
			if (cur.g > 0 && fallbackScore < bestFallbackScore) {
				bestFallbackScore = fallbackScore;
				bestFallback = first;
			}
			if (cur.g > 0 && d <= range) return first;
			for (const [nr, nc] of hexNeighbors(cur.r, cur.c)) {
				if (this._isHexOccupied(nr, nc, u)) continue;
				const ng = cur.g + 1;
				const key = `${nr},${nc}`;
				if (ng >= (bestG.get(key) ?? Infinity)) continue;
				bestG.set(key, ng);
				open.push({ r: nr, c: nc, g: ng, f: ng + hexDist(nr, nc, target.row, target.col), first: cur.first || [nr, nc] });
			}
		}
		return bestFallback;
	}

	_findBestTarget(attacker, enemies) {
		let best = null;
		let bestScore = Infinity;
		for (const e of enemies) {
			if (!e.alive || e.isCoral || e.untargetableSec > 0) continue;
			const hd = hexDist(attacker.row, attacker.col, e.row, e.col);
			const d = hd + distTiles(attacker.x, attacker.z, e.x, e.z) * 0.01;
			const score = d - (e.role.targetPriority || 0) * 0.35;
			if (score < bestScore) {
				bestScore = score;
				best = e;
			}
		}
		return best;
	}

	_findDensestEnemyCenter(enemies, radius = 2.0) {
		const alive = enemies.filter((e) => e.alive);
		if (alive.length === 0) return null;
		let best = alive[0];
		let bestCnt = -1;
		for (const cand of alive) {
			const cnt = alive.reduce((s, o) => s + (distTiles(cand.x, cand.z, o.x, o.z) <= radius ? 1 : 0), 0);
			if (cnt > bestCnt) {
				bestCnt = cnt;
				best = cand;
			}
		}
		return best;
	}

	_triggerRavagerBlast(u, allies, enemies) {
		u.ravagerBlastPending = false;
		u.ravagerPetrifySec = 0;
		if (u.skillShield > 0) {
			u.shield = Math.max(0, u.shield - u.skillShield);
			u.skillShield = 0;
		}
		this._flushStoredManaRegen(u);
		this._pushEvent({ type: 'skillFx', fx: 'ravager_blast', x1: u.x, z1: u.z, x2: u.x, z2: u.z, color: '#a855f7', theme: 'sand' });
		for (const e of enemies) {
			if (e.alive && distTiles(u.x, u.z, e.x, e.z) <= 2.25) {
				this._dealDamage(u, e, u.ravagerBlastDmg, true, false, allies, enemies, true);
			}
		}
	}

	_themeForUnit(u) {
		if (!u) return 'physical';
		const id = u.champId;
		if (['wildfire', 'magma_cube', 'strider', 'piglin', 'piglin_brute', 'hoglin', 'zoglin', 'entity303', 'ghast'].includes(id)) return 'fire';
		if (['husk', 'camel', 'mauler', 'ravager', 'sniffer', 'creaking'].includes(id)) return 'sand';
		if (['parrot', 'allay'].includes(id)) return 'note';
		if (['moobloom', 'capybara'].includes(id)) return 'petal';
		if (['cow', 'sheep'].includes(id)) return 'milk';
		if (['chicken'].includes(id)) return 'feather';
		if (['iceologer', 'stray', 'polar_bear', 'penguin', 'snow_golem', 'meow', 'mammoth'].includes(id) || (id === 'frog' && u.frogVariant === 'cold')) return 'frost';
		if (['warden', 'blaze_breeze', 'breeze', 'bat', 'happy_ghast', 'dragonfly'].includes(id)) return 'sonic';
		if (['ender_dragon', 'enderman', 'endermite', 'shulker', 'void_gauntlet', 'null_entity', 'evoker', 'vex', 'librarian', 'illusioner'].includes(id) || u.hasOrigin('VOID_END')) return 'void';
		if (['guardian', 'elder_guardian', 'drowned', 'squid', 'glow_squid', 'dolphin', 'axolotl', 'turtle', 'cod', 'salmon', 'pufferfish', 'tropical_fish', 'tadpole', 'nautilus', 'ocean_coral', 'jellyfish', 'great_white_shark', 'whale', 'barnacle', 'crab', 'duck'].includes(id) || u.hasOrigin('VAST_OCEAN') || u.hasOrigin('ABYSS')) return 'water';
		if (['slime', 'bogged', 'witch', 'spider', 'cave_spider', 'desert_scorpion', 'komodo_dragon', 'silverfish', 'ant', 'rat'].includes(id) || u.hasOrigin('WE_ARE_SLIME') || u.hasOrigin('ARTHROPOD')) return 'poison';
		if (['creeper_1', 'creeper_2', 'creeper_3', 'creeper_4', 'creeper_5', 'copper_golem', 'herobrine'].includes(id)) return 'lightning';
		if (['wither_boss', 'wither_skeleton', 'zombie', 'skeleton', 'parched', 'phantom', 'zombified_piglin', 'zombie_villager', 'tiger', 'vulture'].includes(id) || u.hasOrigin('UNDEAD') || u.hasOrigin('WITHERED') || u.hasOrigin('CREEPYPASTA')) return 'blood';
		if (['glare', 'frog', 'bee', 'firefly', 'farmer', 'cleric', 'panda', 'wandering_trader'].includes(id) || u.hasOrigin('FOUR_BLESSINGS') || u.hasOrigin('SONG_OF_THE_SKY')) return 'holy';
		if (u.hasOrigin('RICHER') || u.hasOrigin('REBEL_SWINE') || ['golden_eden', 'longn', 'toolsmith', 'pillager', 'pig', 'rascal', 'tuff_golem', 'armorer', 'weaponsmith', 'lion', 'iron_golem', 'qmynh'].includes(id)) return 'gold';
		return u.role?.magicDamage ? 'void' : 'physical';
	}

	_skillVfxForUnit(u) {
		const id = u?.champId || '';
		const name = String(u?.def?.skillName || '').toLowerCase();
		if (/dịch chuyển|lướt|đột kích|vồ|nhảy|sà xuống|teleport/.test(name)) return 'dash';
		if (/hồi|lá chắn|thu hoạch|suối|sữa|thánh|soup|súp/.test(name)) return 'heal';
		if (/bão|mưa|phun|nổ|bom|pháo|sét|cột lửa/.test(name)) return 'nova';
		if (/bắn|tia|mũi tên|đạn|phát|ném|vòi/.test(name)) return 'projectile';
		if (/khiên|giáp|da dày|cuộn|cứng|bảo hộ/.test(name)) return 'shield';
		const styles = ['burst', 'wave', 'spiral', 'cross', 'meteor'];
		let hash = 0;
		for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) | 0;
		return styles[Math.abs(hash) % styles.length];
	}

	_pushEvent(ev) {
		if (this.events.length < 90) {
			this.events.push(ev);
		}
	}

	_addMana(u, rawAmt, skipItemMult = false) {
		const maxM = (this.isPve && !u.isHome && this.pveStage <= 2) ? 0 : u.effectiveMaxMana();
		if (maxM <= 0 || rawAmt <= 0) return;
		if (u.isManaLocked()) return;
		const eff = skipItemMult ? rawAmt : rawAmt * (1 + 0.15 * u.countItem('adaptive_helm'));
		u.mana = Math.min(maxM, u.mana + eff);
	}

	_grantSkillShield(u, amt) {
		if (!u || !u.alive || amt <= 0) return;
		const eff = amt * (1 + 0.25 * u.countItem('crownguard'));
		u.shield += eff;
		u.skillShield += eff;
		if (u.hasItem('forbidden_idol')) {
			const hpGain = eff * 0.40;
			u.maxHp += hpGain;
			u.hp += hpGain;
		}
	}

	_flushStoredManaRegen(u) {
		if (!u || !u.alive || u.storedManaRegen <= 0 || u.isManaLocked()) return;
		const maxM = (this.isPve && !u.isHome && this.pveStage <= 2) ? 0 : u.effectiveMaxMana();
		if (maxM <= 0) {
			u.storedManaRegen = 0;
			return;
		}
		const amt = u.storedManaRegen;
		u.storedManaRegen = 0;
		u.mana = Math.min(maxM, u.mana + amt);
	}

	_grantShield(u, amt) {
		if (!u || !u.alive || amt <= 0) return;
		const eff = amt * (1 + 0.25 * u.countItem('crownguard'));
		u.shield += eff;
		if (u.hasItem('forbidden_idol')) {
			const hpGain = eff * 0.40;
			u.maxHp += hpGain;
			u.hp += hpGain;
		}
	}

	_snapStunsForHorizon(u, enemies) {
		if (!u.hasItem('horizon_focus')) return null;
		return enemies.map((e) => [e, e.stunSec]);
	}

	_checkHorizonStuns(u, snap, allies, enemies) {
		if (!snap) return;
		for (const [e, prev] of snap) {
			if (e.alive && e.stunSec > prev + 0.01) {
				this._pushEvent({ type: 'beam', x1: u.x, z1: u.z, x2: e.x, z2: e.z, color: '#fde047', theme: 'lightning' });
				this._dealDamage(u, e, e.maxHp * 0.30, true, false, allies, enemies, false, true);
			}
		}
	}

	_performAttackOrSkill(u, target, allies, enemies) {
		u.attackCount++;
		const hSnap = this._snapStunsForHorizon(u, enemies);
		if (u.hasItem('fishbones')) {
			const inRng = enemies.filter((e) => e.alive && distTiles(u.x, u.z, e.x, e.z) <= u.range + 0.65);
			if (inRng.length > 0) target = inRng[Math.floor(Math.random() * inRng.length)];
		}
		const isWeakPveMob = this.isPve && !u.isHome && this.pveStage <= 2;
		const maxM = isWeakPveMob ? 0 : u.effectiveMaxMana();
		const manaReady = !isWeakPveMob && maxM > 0 && u.mana >= maxM;
		const specReady = !isWeakPveMob && u.role.key?.startsWith('SPECIALIST') && maxM === 0 && u.champId !== 'ender_dragon' && u.attackCount % 3 === 0;

		if (manaReady || specReady) {
			if (u.champId === 'longn' && manaReady) {
				u.longnChanneling = true;
				u.longnArrowAcc = 1.0;
				u.castCount++;
				this._pushEvent({ type: 'cast', unitId: u.id, champId: u.champId, x: u.x, z: u.z, tx: target.x, tz: target.z, theme: this._themeForUnit(u), vfxStyle: this._skillVfxForUnit(u), role: u.role.key });
				return;
			}
			if (manaReady) u.mana = 0;
			u.castCount++;
			this._castSkill(u, target, allies, enemies, 1.0);
			const traits = u.isHome ? this.homeTraits : this.awayTraits;
			const repT = traits.classTiers.REPLICATOR || 0;
			if (repT > 0 && u.hasClass('REPLICATOR')) {
				const scale = repT >= 2 ? 0.45 : 0.22;
				const nextT = target.alive ? target : this._findBestTarget(u, enemies);
				if (nextT) this._castSkill(u, nextT, allies, enemies, scale);
			}
			return;
		}

		// QMynh Passive: Basic attacks replaced with bouncing TNT bomb (1..4 bounces by cost)
		if (u.champId === 'qmynh') {
			const cost = Math.min(5, Math.max(1, u.def.cost || 5));
			const bounces = cost >= 5 && u.star >= 3 ? 4 : cost <= 2 ? 1 : cost <= 4 ? 2 : 3;
			const apR = u.star === 1 ? 0.50 : u.star === 2 ? 0.80 : cost >= 5 ? 1.85 : cost === 4 ? 1.35 : 1.00;
			const bombDmg = u.ad + apR * u.ap;
			this._pushEvent({ type: 'projectile', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#f97316', theme: 'fire' });
			this._pushEvent({ type: 'explosion', x: target.x, z: target.z, radius: 1.4, color: '#f97316', theme: 'explosion' });
			this._dealDamage(u, target, bombDmg, true, false, allies, enemies);
			let prev = target;
			const visited = new Set([target]);
			for (let b = 0; b < bounces; b++) {
				const next = enemies.filter((e) => e.alive && !visited.has(e)).sort((a, c) => distTiles(prev.x, prev.z, a.x, a.z) - distTiles(prev.x, prev.z, c.x, c.z))[0] || enemies.find((e) => e.alive && e !== prev);
				if (!next) break;
				visited.add(next);
				this._pushEvent({ type: 'projectile', x1: prev.x, z1: prev.z, x2: next.x, z2: next.z, color: '#f5c451', theme: 'gold' });
				this._pushEvent({ type: 'explosion', x: next.x, z: next.z, radius: 1.2, color: '#f97316', theme: 'explosion' });
				this._dealDamage(u, next, bombDmg, true, false, allies, enemies);
				prev = next;
			}
			if (maxM > 0) {
				let gain = (u.role.manaPerAttack || 7) + (u.itemIds.includes('spear_of_shojin') ? 5 : 0);
				this._addMana(u, gain, true);
			}
			return;
		}

		// Basic Attack
		const isMagicAuto = u.champId === 'mammoth';
		const raw = u.ad;
		const theme = this._themeForUnit(u);
		const colorMap = {
			fire: '#f97316', frost: '#67e8f9', void: '#c084fc', poison: '#4ade80',
			water: '#38bdf8', lightning: '#fde047', gold: '#f5c451', blood: '#fb7185',
			holy: '#fef08a', sonic: '#2dd4bf', physical: '#fbbf24',
			note: '#f472b6', petal: '#fde047', sand: '#eab308', milk: '#f8fafc', feather: '#fef3c7',
		};
		const evColor = colorMap[theme] || (u.role.magicDamage ? '#60a5fa' : '#fbbf24');
		this._pushEvent({
			type: 'attack',
			attackerId: u.id, targetId: target.id,
			champId: u.champId,
			star: u.star,
			isBreezeForm: Boolean(u.isBreezeForm),
			frogVariant: u.frogVariant || 'temperate',
			zombieNautilusForm: Boolean(u.zombieNautilusForm),
			x1: u.x, z1: u.z, x2: target.x, z2: target.z,
			ranged: u.range >= 2, theme, color: evColor,
		});
		this._pushEvent({
			type: u.range >= 2 ? 'projectile' : 'slash',
			champId: u.champId,
			isBreezeForm: Boolean(u.isBreezeForm),
			frogVariant: u.frogVariant || 'temperate',
			x1: u.x, z1: u.z, x2: target.x, z2: target.z,
			color: evColor, theme,
		});
		if (u.vindicatorEnrageSec > 0) {
			const r = u.star >= 4 ? 3.50 : u.star === 3 ? 2.35 : u.star === 2 ? 1.60 : 1.10;
			this._pushEvent({ type: 'slash', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#fb7185', theme: 'blood' });
			this._dealDamage(u, target, u.ad * r, false, false, allies, enemies, true);
		} else {
			this._dealDamage(u, target, raw, isMagicAuto, false, allies, enemies);
		}
		if (u.hasItem('krakens_fury') && u.krakenStacks < 15) {
			u.krakenStacks++;
			u.ad *= 1.035;
			if (u.krakenStacks === 15) u.as *= 1.15;
		}
		if (u.hasItem('gold_fury') && u.attackCount % 3 === 0) {
			u.damageAmp += u.swineEmpowered ? 0.02 : 0.01;
		}
		if (u.hasItem('flickerblades')) {
			u.as += u.def.as * 0.04;
			if (u.attackCount % 3 === 0) { u.ad *= 1.02; u.ap += 2; }
		}
		if (u.hasItem('gamblers_blade') && Math.random() < 0.06) {
			const owner = u.isHome ? this.homePlayer : (this.isPve ? null : this.awayPlayer);
			if (owner) owner.gold += 1;
		}
		if (u.hasItem('hellfire_hatchet') && target.alive) {
			this._dealDamage(u, target, u.maxHp * 0.03, false, false, allies, enemies, false, true);
		}
		if (u.lichBaneReady && target.alive) {
			u.lichBaneReady = false;
			this._pushEvent({ type: 'slash', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#c084fc', theme: 'void' });
			this._dealDamage(u, target, 1.80 * u.ap, true, false, allies, enemies, false, true);
		}
		if (u.hasItem('silvermere_dawn') && target.alive) {
			target.stunSec = Math.max(target.stunSec, 0.8);
		}
		if (u.hasItem('statikk_shiv') && u.attackCount % 3 === 0) {
			const zDmg = 15 + 0.35 * u.ap;
			for (const e of enemies.filter((x) => x.alive).slice(0, 6)) {
				this._pushEvent({ type: 'beam', x1: u.x, z1: u.z, x2: e.x, z2: e.z, color: '#fde047', theme: 'lightning' });
				this._dealDamage(u, e, zDmg, true, false, allies, enemies, false, true);
			}
		}
		if (u.hasItem('titanic_hydra')) {
			const cDmg = u.maxHp * 0.02 + u.ad * 0.04;
			this._pushEvent({ type: 'ring', x: target.x, z: target.z, radius: 1.5, color: '#fbbf24', theme: 'physical' });
			for (const e of enemies) {
				if (e.alive && distTiles(target.x, target.z, e.x, e.z) <= 1.55) {
					this._dealDamage(u, e, cDmg, false, false, allies, enemies, false, true);
				}
			}
		}
		if (u.hasItem('wits_end') && target.alive) {
			const st = Math.max(1, this.pveStage || 2);
			this._dealDamage(u, target, 42 + 12 * st, true, false, allies, enemies, false, true);
		}

		if (u.champId === 'toolsmith') {
			const h = (u.star >= 4 ? 50 : u.star === 3 ? 35 : u.star === 2 ? 25 : 20) * (u.ap / 100);
			this._heal(u, h);
			if (u.attackCount % 2 === 1) {
				this._pushEvent({ type: 'skillFx', fx: 'toolsmith', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#38bdf8', theme: 'gold' });
			}
		}
		if (u.skeletonBuffSec > 0 && target.alive) {
			const bonus = u.star >= 4 ? 38 : u.star === 3 ? 25 : u.star === 2 ? 18 : 12;
			this._dealDamage(u, target, bonus, false, false, allies, enemies);
		}
		if (u.cowHealReady) {
			u.cowHealReady = false;
			const r = u.star >= 4 ? 3.60 : u.star === 3 ? 3.00 : u.star === 2 ? 2.60 : 2.20;
			this._heal(u, r * u.ap * (u.isAlphaWildlife ? 1.25 : 1));
			this._pushEvent({ type: 'skillFx', fx: 'cow', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#f8fafc', theme: 'milk' });
		}
		if (u.moobloomBashReady && target.alive) {
			u.moobloomBashReady = false;
			const r = u.star >= 4 ? 3.00 : u.star === 3 ? 1.80 : u.star === 2 ? 1.20 : 0.80;
			this._pushEvent({ type: 'skillFx', fx: 'moobloom_hit', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#fde047', theme: 'petal' });
			this._dealDamage(u, target, u.maxHp * 0.15 + r * u.ap, true, false, allies, enemies, true);
		}
		if (u.creeper2Empowered > 0 && target.alive) {
			u.creeper2Empowered--;
			const adR = u.star >= 4 ? 5.60 : u.star === 3 ? 3.80 : u.star === 2 ? 2.50 : 1.75;
			const healR = u.star >= 4 ? 3.20 : u.star === 3 ? 2.50 : u.star === 2 ? 1.95 : 1.50;
			this._pushEvent({ type: 'explosion', x: target.x, z: target.z, radius: 1.3, color: '#f97316', theme: 'explosion' });
			this._dealDamage(u, target, u.ad * adR, false, false, allies, enemies, true);
			this._heal(u, u.ap * healR);
		}
		if (u.champId === 'bat' && target.alive) {
			const bAp = u.star >= 3 ? 1.15 : u.star === 2 ? 0.75 : 0.50;
			this._dealDamage(u, target, u.ap * bAp, true, false, allies, enemies);
		}
		if (u.champId === 'shulker' && target.alive) {
			const sAp = u.star >= 3 ? 1.15 : u.star === 2 ? 0.72 : 0.48;
			this._dealDamage(u, target, u.ap * sAp, true, false, allies, enemies);
		}
		if (u.champId === 'wither_skeleton' && target.alive) {
			const wsAd = u.star >= 3 ? 0.65 : u.star === 2 ? 0.45 : 0.30;
			const wsAp = u.star >= 3 ? 0.65 : u.star === 2 ? 0.45 : 0.30;
			this._dealDamage(u, target, u.ad * wsAd + u.ap * wsAp, true, false, allies, enemies);
		}
		if (u.champId === 'piglin_brute' && u.attackCount % 3 === 0 && target.alive) {
			const pbR = u.star >= 3 ? 2.00 : u.star === 2 ? 1.05 : 0.70;
			this._pushEvent({ type: 'slash', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#f5c451', theme: 'gold' });
			this._dealDamage(u, target, u.ad * pbR, false, false, allies, enemies, true);
		}
		if (u.champId === 'weaponsmith') {
			const switched = u.weaponsmithLastTargetId && u.weaponsmithLastTargetId !== target.id;
			u.weaponsmithLastTargetId = target.id;
			if (u.attackCount % 4 === 0 || switched) {
				const wR = (u.star >= 3 ? 4.00 : u.star === 2 ? 1.90 : 1.25) * (u.attackCount % 4 === 0 ? 1.0 : 0.70);
				this._pushEvent({ type: 'ring', x: target.x, z: target.z, radius: 1.5, color: '#f5c451', theme: 'gold' });
				for (const e of enemies) {
					if (e.alive && distTiles(target.x, target.z, e.x, e.z) <= 1.6) {
						this._dealDamage(u, e, u.ad * wR, false, false, allies, enemies, true);
					}
				}
			}
		}
		if (u.champId === 'desert_scorpion') {
			const gain = (u._lastAtkCrit ? 0.10 : 0.05) * (u.ap / 100);
			u.as += u.def.as * gain;
		}
		if (u.champId === 'enderman' && u.endermanEnraged && u._lastAtkCrit) {
			this._pushEvent({ type: 'ring', x: target.x, z: target.z, radius: 1.5, color: '#a855f7', theme: 'void' });
			for (const e of enemies) {
				if (e !== target && e.alive && distTiles(target.x, target.z, e.x, e.z) <= 1.6) {
					this._dealDamage(u, e, raw * 0.50, false, false, allies, enemies, false, true);
				}
			}
		}
		if (u.ocelotSec > 0 && target.alive) {
			const adR = u.star >= 4 ? 1.75 : u.star === 3 ? 1.40 : 1.20;
			const apR = u.star >= 4 ? 0.60 : u.star === 3 ? 0.40 : u.star === 2 ? 0.25 : 0.15;
			const bleed = (adR * u.ad + apR * u.ap) * (u.isAlphaWildlife ? 1.3 : 1);
			for (const e of enemies) {
				if (e.alive && distTiles(u.x, u.z, e.x, e.z) <= 1.75) {
					e.dotEffects.push({ sourceId: u.id, dps: bleed, remaining: 1, kind: 'bleed' });
				}
			}
		}
		if (u.rabbitShots > 0) {
			u.rabbitShots--;
			const adR = u.star >= 4 ? 1.70 : u.star === 3 ? 1.15 : u.star === 2 ? 0.70 : 0.50;
			const hits = enemies.filter((e) => e.alive).sort((a, b) => distTiles(target.x, target.z, a.x, a.z) - distTiles(target.x, target.z, b.x, b.z)).slice(0, 3);
			for (const e of hits) {
				this._pushEvent({ type: 'skillFx', fx: 'rabbit', x1: u.x, z1: u.z, x2: e.x, z2: e.z, color: '#f97316', theme: 'gold' });
				this._dealDamage(u, e, u.ad * adR, false, false, allies, enemies, true);
			}
		}
		if (u.tuffShots > 0 && target.alive) {
			u.tuffShots--;
			this._dealDamage(u, target, u.tuffBonusDmg, true, false, allies, enemies, true);
		}
		if (u.crabEmpowered && target.alive) {
			u.crabEmpowered = false;
			const lowCostAllies = allies.filter((a) => a.alive && (a.def?.cost || 1) <= 2).length;
			this._pushEvent({ type: 'skillFx', fx: 'crab_slam', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#38bdf8', theme: 'water' });
			this._dealDamage(u, target, u.ad * (4.0 + lowCostAllies), false, false, allies, enemies, true);
		}
		if (u.hoglinComboLeft > 0 && target.alive) {
			u.hoglinComboLeft--;
			if (u.hoglinComboLeft > 0) {
				const hR = u.star >= 3 ? 2.10 : u.star === 2 ? 1.70 : 1.40;
				const dR = u.star >= 3 ? 0.80 : u.star === 2 ? 0.50 : 0.35;
				this._heal(u, hR * u.ap);
				this._pushEvent({ type: 'slash', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#f97316', theme: 'fire' });
				this._dealDamage(u, target, dR * u.ap, true, false, allies, enemies, true);
			} else {
				const dR = u.star >= 3 ? 1.85 : u.star === 2 ? 1.20 : 0.80;
				this._pushEvent({ type: 'ring', x: target.x, z: target.z, radius: 1.5, color: '#f97316', theme: 'fire' });
				this._dealDamage(u, target, u.maxHp * 0.10 + dR * u.ap, true, false, allies, enemies, true);
				if (target.alive) target.stunSec = Math.max(target.stunSec, 1.0);
			}
		}
		if (u.witherComboLeft > 0 && target.alive) {
			const step = 4 - u.witherComboLeft;
			u.witherComboLeft--;
			if (step <= 2) {
				const r = u.star >= 3 ? 2.70 : u.star === 2 ? 1.50 : 1.00;
				this._pushEvent({ type: 'slash', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: step === 2 ? '#a855f7' : '#fb7185', theme: step === 2 ? 'void' : 'blood' });
				this._dealDamage(u, target, r * u.ap, true, false, allies, enemies, true);
				if (step === 2 && target.alive) target.stunSec = Math.max(target.stunSec, 1.2);
			} else {
				const r = u.star >= 3 ? 5.60 : u.star === 2 ? 3.15 : 2.10;
				this._pushEvent({ type: 'ring', x: target.x, z: target.z, radius: 1.6, color: '#a855f7', theme: 'void' });
				this._dealDamage(u, target, r * u.ap, true, false, allies, enemies, true);
			}
		}
		if (u.creeper3TntSec > 0 && target.alive) {
			const adR = u.star >= 3 ? 1.45 : u.star === 2 ? 0.95 : 0.65;
			const apR = u.star >= 3 ? 0.55 : u.star === 2 ? 0.36 : 0.24;
			for (let b = 0; b < 2; b++) {
				const cur = target.alive ? target : this._findBestTarget(u, enemies);
				if (!cur) break;
				this._pushEvent({ type: 'explosion', x: cur.x, z: cur.z, radius: 1.5, color: '#f97316', theme: 'explosion' });
				for (const e of enemies) {
					if (e.alive && distTiles(cur.x, cur.z, e.x, e.z) <= 1.65) {
						this._dealDamage(u, e, u.ad * adR, false, false, allies, enemies, true);
						if (e.alive) this._dealDamage(u, e, u.ap * apR, true, false, allies, enemies, true);
					}
				}
			}
		}
		if (u.maulerCleaveReady && target.alive) {
			u.maulerCleaveReady = false;
			this._pushEvent({ type: 'ring', x: target.x, z: target.z, radius: 1.6, color: '#eab308', theme: 'sand' });
			const cDmg = u.ad * 1.5 + u.mr * 1.2;
			for (const e of enemies) {
				if (e.alive && distTiles(target.x, target.z, e.x, e.z) <= 1.65) {
					this._dealDamage(u, e, cDmg, true, false, allies, enemies, true);
				}
			}
		}
		if (u.vultureEmpowerLeft > 0 && target.alive) {
			u.vultureEmpowerLeft--;
			if (hexDist(u.row, u.col, target.row, target.col) > 1) {
				const ox = u.x, oz = u.z;
				this._snapUnitNear(u, target.row, target.col, u.isHome ? 1 : -1);
				this._pushEvent({ type: 'teleport', x1: ox, z1: oz, x2: u.x, z2: u.z, theme: 'blood' });
			}
			const perHit = u.ad * (u.star >= 3 ? 1.60 : u.star === 2 ? 0.75 : 0.55);
			this._pushEvent({ type: 'ring', x: target.x, z: target.z, radius: 1.4, color: '#fef3c7', theme: 'feather' });
			for (let s = 0; s < 5; s++) {
				if (!target.alive) break;
				if (s % 2 === 0) this._pushEvent({ type: 'slash', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#fb7185', theme: 'blood' });
				this._dealDamage(u, target, perHit, false, false, allies, enemies, true);
			}
		}

		if (u.champId === 'mammoth') {
			const bonus = u.ap * (u.star >= 3 ? 9.99 : u.star === 2 ? 1.5 : 1.0) * (u.mammothPhase2 ? 1.33 : 1) * (u.isAlphaWildlife ? 1.25 : 1);
			this._pushEvent({ type: 'skillFx', fx: 'mammoth', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#67e8f9', theme: 'frost' });
			if (target.alive) this._dealDamage(u, target, bonus, true, false, allies, enemies);
			for (const e of enemies) {
				if (e !== target && e.alive && distTiles(target.x, target.z, e.x, e.z) <= 1.65) {
					this._dealDamage(u, e, bonus * 0.50, true, false, allies, enemies, false, true);
				}
			}
		}
		if (u.frogWarmOnHitMagic > 0 && target.alive) {
			this._dealDamage(u, target, u.frogWarmOnHitMagic, true, false, allies, enemies);
		}
		if (u.champId === 'ghast') {
			const bonus = (u.star >= 3 ? 5.00 : u.star === 2 ? 0.40 : 0.25) * u.ap;
			if (target.alive) {
				target.mr = Math.max(0, target.mr - 3);
				this._dealDamage(u, target, bonus, true, false, allies, enemies);
			}
			if (u.ghastBarrageSec > 0) {
				const live = enemies.filter((e) => e.alive);
				for (let b = 0; b < 2 && live.length > 0; b++) {
					const ex = live[Math.floor(Math.random() * live.length)];
					if (ex && ex.alive) {
						ex.mr = Math.max(0, ex.mr - 3);
						this._pushEvent({ type: 'projectile', x1: u.x, z1: u.z, x2: ex.x, z2: ex.z, color: '#f97316', theme: 'fire' });
						this._dealDamage(u, ex, raw, isMagicAuto, false, allies, enemies);
						if (ex.alive) this._dealDamage(u, ex, bonus, true, false, allies, enemies);
					}
				}
			}
		}
		if (u.champId === 'creaking') {
			u.creakingAtkCount++;
			if (u.creakingAtkCount % 3 === 0) {
				const mrDmg = u.mr * (u.star >= 3 ? 90.00 : u.star === 2 ? 5.70 : 3.80);
				this._pushEvent({ type: 'ring', x: target.x, z: target.z, radius: 1.8, color: '#eab308', theme: 'sand' });
				for (const e of enemies) {
					if (e.alive && distTiles(target.x, target.z, e.x, e.z) <= 1.85) {
						this._dealDamage(u, e, mrDmg, true, false, allies, enemies, true);
					}
				}
			}
		}
		if (u.champId === 'sniffer') {
			if (target.alive) this._applyKnockup(target, u, 1, 0.35, 'sand');
			this._pushEvent({ type: 'ring', x: target.x, z: target.z, radius: 1.6, color: '#eab308', theme: 'sand' });
			for (const e of enemies) {
				if (e !== target && e.alive && distTiles(target.x, target.z, e.x, e.z) <= 1.65) {
					this._dealDamage(u, e, raw * 0.50, false, false, allies, enemies, true);
				}
			}
		}
		if (u.empoweredAttacks > 0) {
			const empT = target.alive ? target : this._findBestTarget(u, enemies);
			if (empT) {
				u.empoweredAttacks--;
				this._dealDamage(u, empT, u.empoweredDmg, u.empoweredMagic, false, allies, enemies);
			}
		}

		// Trickshot bounce (ranged >= 2 only)
		const traits = u.isHome ? this.homeTraits : this.awayTraits;
		const trickT = traits.classTiers.TRICKSHOT || 0;
		if (trickT > 0 && u.hasClass('TRICKSHOT') && u.range >= 2) {
			const bounces = trickT >= 3 ? 2 : 1;
			const ratio = trickT === 1 ? 0.22 : 0.33;
			let cur = target;
			let curDmg = raw;
			for (let b = 0; b < bounces; b++) {
				curDmg *= ratio;
				const next = enemies.find((e) => e.alive && e !== cur);
				if (!next) break;
				this._pushEvent({ type: 'projectile', x1: cur.x, z1: cur.z, x2: next.x, z2: next.z, color: '#38bdf8', theme: 'lightning' });
				this._dealDamage(u, next, curDmg, isMagicAuto, false, allies, enemies);
				cur = next;
			}
		}

		// Multistriker extra 2 hits
		const msT = traits.classTiers.MULTISTRIKER || 0;
		if (msT > 0 && u.hasClass('MULTISTRIKER')) {
			if (msT >= 3) this._heal(u, u.maxHp * (msT >= 4 ? 0.10 : 0.03));
			const chance = msT === 1 ? 0.25 : msT === 2 ? 0.65 : msT === 3 ? 0.80 : 1.0;
			if (Math.random() < chance) {
				for (let ex = 0; ex < 2; ex++) {
					const tEx = target.alive ? target : this._findBestTarget(u, enemies);
					if (!tEx) break;
					this._dealDamage(u, tEx, raw, isMagicAuto, false, allies, enemies);
					if (msT >= 3) this._heal(u, u.maxHp * (msT >= 4 ? 0.10 : 0.03));
				}
			}
		}

		// Duelist AS stacks
		const duelistT = traits.classTiers.DUELIST || 0;
		if (duelistT > 0 && u.hasClass('DUELIST') && u.duelistStacks < 12) {
			u.duelistStacks++;
			u.as += u.def.as * (duelistT === 1 ? 0.04 : duelistT === 2 ? 0.07 : 0.10);
		}

		if (maxM > 0) {
			let gain = maxM <= 3 ? 1 : (u.role.manaPerAttack || 7);
			if (maxM > 3 && u.hasItem('spear_of_shojin')) gain += 5;
			if (maxM > 3 && u.hasItem('nashors_tooth')) gain += u._lastAtkCrit ? 4 : 2;
			this._addMana(u, gain, maxM <= 3);
		}
		this._flushStoredManaRegen(u);
		this._checkHorizonStuns(u, hSnap, allies, enemies);
	}

	_castSkill(u, target, allies, enemies, scale) {
		const isMagic = u.role.magicDamage;
		const starScale = u.star === 1 ? 1.0 : u.star === 2 ? 1.55 : u.star === 3 ? 2.5 : 4.0;
		const costMult = u.def.cost <= 3 ? (0.85 + u.def.cost * 0.28) : (1.69 + (u.def.cost - 3) * 0.16);
		const theme = this._themeForUnit(u);
		const hSnap = this._snapStunsForHorizon(u, enemies);
		if (u.hasItem('dawncore')) u.dawncoreCasts++;
		if (u.hasItem('lich_bane')) u.lichBaneReady = true;
		if (!u.manazaneTriggered && u.hasItem('manazane')) {
			u.manazaneTriggered = true;
			u.manazaneSec = 5;
		}
		for (const e of enemies) {
			if (!e.alive) continue;
			if (e.champId === 'cow') {
				this._addMana(e, 5);
			}
			if (e.hasItem('ionic_spark') && distTiles(u.x, u.z, e.x, e.z) <= 2.35 && u.effectiveMaxMana() > 0) {
				this._pushEvent({ type: 'beam', x1: e.x, z1: e.z, x2: u.x, z2: u.z, color: '#fde047', theme: 'lightning' });
				this._dealDamage(e, u, u.effectiveMaxMana() * 1.5, true, false, enemies, allies, false, true);
				break;
			}
		}

		// Assassin leap to backline (with teleport VFX!)
		if (u.role.key?.startsWith('ASSASSIN') && !['rat', 'phantom', 'dragonfly', 'tiger', 'vulture', 'null_entity'].includes(u.champId)) {
			const far = [...enemies].filter((e) => e.alive).sort((a, b) => distTiles(u.x, u.z, b.x, b.z) - distTiles(u.x, u.z, a.x, a.z))[0];
			if (far) {
				const ox = u.x, oz = u.z;
				this._snapUnitNear(u, far.row, far.col, u.isHome ? 1 : -1);
				this._pushEvent({ type: 'teleport', x1: ox, z1: oz, x2: u.x, z2: u.z, theme: 'void' });
				target = far;
			}
		}

		this._pushEvent({
			type: 'cast',
			unitId: u.id, champId: u.champId,
			star: u.star,
			isBreezeForm: Boolean(u.isBreezeForm),
			frogVariant: u.frogVariant || 'temperate',
			zombieNautilusForm: Boolean(u.zombieNautilusForm),
			x: u.x, z: u.z, tx: target.x, tz: target.z,
			theme, vfxStyle: this._skillVfxForUnit(u), role: u.role.key,
		});

		let primaryDmg = 0;
		// --- Signature 1-Cost Skills matching Java CombatEngine ---
		if (u.champId === 'pillager') {
			const apR = u.star >= 3 ? 1.35 : u.star === 2 ? 0.90 : 0.60;
			let dmg = (u.ad * 7.0 + apR * u.ap) * scale;
			primaryDmg = dmg;
			const dx = target.x - u.x, dz = target.z - u.z;
			const len = Math.max(0.01, Math.hypot(dx, dz));
			const nx = dx / len, nz = dz / len;
			const endX = Math.max(0.3, Math.min(COLS - 0.3, u.x + nx * 6.5));
			const endZ = Math.max(0.3, Math.min(TOTAL_ROWS - 0.3, u.z + nz * 6.5));
			this._pushEvent({ type: 'skillFx', fx: 'pillager', x1: u.x, z1: u.z, x2: endX, z2: endZ, color: '#f5c451', theme: 'gold' });
			const hitList = enemies.filter((e) => {
				if (!e.alive) return false;
				const ex = e.x - u.x, ez = e.z - u.z;
				const proj = ex * nx + ez * nz;
				if (proj < -0.3 || proj > 8.5) return false;
				return Math.abs(ex * nz - ez * nx) <= 0.95;
			}).sort((a, b) => distTiles(u.x, u.z, a.x, a.z) - distTiles(u.x, u.z, b.x, b.z));
			if (hitList.length === 0 && target.alive) hitList.push(target);
			for (const e of hitList) {
				this._dealDamage(u, e, dmg, false, false, allies, enemies, true);
				dmg *= 0.60;
			}
		} else if (u.champId === 'zombie') {
			const apR = u.star >= 4 ? 2.65 : u.star === 3 ? 1.75 : u.star === 2 ? 1.15 : 0.75;
			this._heal(u, (u.maxHp * 0.05 + apR * u.ap) * scale);
			const dmg = (u.maxHp * 0.25 + u.ad * 2.0) * scale;
			primaryDmg = dmg;
			this._pushEvent({ type: 'skillFx', fx: 'zombie', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#fb7185', theme: 'blood' });
			this._dealDamage(u, target, dmg, false, false, allies, enemies, true);
		} else if (u.champId === 'skeleton') {
			if (u.skeletonBuffSec <= 0) {
				u.skeletonAdBonus = u.ad * 0.40;
				u.ad += u.skeletonAdBonus;
			}
			u.skeletonBuffSec = 5;
			primaryDmg = u.ad;
			this._pushEvent({ type: 'skillFx', fx: 'skeleton', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#f8fafc', theme: 'gold' });
		} else if (u.champId === 'husk') {
			const dmgR = u.star >= 4 ? 5.80 : u.star === 3 ? 4.00 : u.star === 2 ? 2.70 : 1.80;
			const healR = u.star >= 4 ? 3.20 : u.star === 3 ? 2.60 : u.star === 2 ? 2.20 : 1.80;
			const dmg = dmgR * u.ap * scale;
			primaryDmg = dmg;
			this._pushEvent({ type: 'skillFx', fx: 'husk', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#eab308', theme: 'sand' });
			for (const e of enemies) {
				if (e.alive && distTiles(u.x, u.z, e.x, e.z) <= 1.75) {
					this._dealDamage(u, e, dmg, true, false, allies, enemies, true);
				}
			}
			this._heal(u, healR * u.ap * scale);
			const ally = allies.filter((a) => a !== u && a.alive).sort((a, b) => distTiles(u.x, u.z, a.x, a.z) - distTiles(u.x, u.z, b.x, b.z))[0];
			if (ally) {
				this._heal(ally, healR * 0.50 * u.ap * scale);
				this._pushEvent({ type: 'allyBeam', x1: u.x, z1: u.z, x2: ally.x, z2: ally.z, color: '#4ade80' });
			}
		} else if (u.champId === 'parrot') {
			const actR = u.star >= 4 ? 6.60 : u.star === 3 ? 4.40 : u.star === 2 ? 2.95 : 1.95;
			const dmg = actR * u.ap * scale;
			primaryDmg = dmg;
			this._pushEvent({ type: 'skillFx', fx: 'parrot', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#f472b6', theme: 'note' });
			this._dealDamage(u, target, dmg, true, false, allies, enemies, true);
			if (u.parrotAscended) {
				const bR = u.star >= 4 ? 3.80 : u.star === 3 ? 2.55 : u.star === 2 ? 1.70 : 1.15;
				const ex = enemies.find((e) => e.alive && e !== target && distTiles(target.x, target.z, e.x, e.z) <= 2.5) || target;
				if (ex && ex.alive) {
					this._pushEvent({ type: 'skillFx', fx: 'parrot', x1: u.x, z1: u.z, x2: ex.x, z2: ex.z, color: '#38bdf8', theme: 'note' });
					this._dealDamage(u, ex, bR * u.ap * scale, true, false, allies, enemies, true);
				}
			}
			if (!u.parrotAscended && u.castCount >= 4) {
				u.parrotAscended = true;
				u.as += u.def.as * 0.50;
				this._pushEvent({ type: 'ring', x: u.x, z: u.z, radius: 1.8, color: '#f472b6', theme: 'note' });
			}
		} else if (u.champId === 'endermite') {
			const mult = target.hp > u.hp ? 3.20 : 2.20;
			const dmg = u.ad * mult * scale;
			primaryDmg = dmg;
			this._pushEvent({ type: 'skillFx', fx: 'endermite', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#a855f7', theme: 'void' });
			this._dealDamage(u, target, dmg, false, false, allies, enemies, true);
			if (target.alive) {
				target.stunSec = Math.max(target.stunSec, u.star >= 4 ? 2.5 : u.star === 3 ? 2.0 : u.star === 2 ? 1.75 : 1.5);
				const red = (u.star >= 4 ? 25 : u.star === 3 ? 20 : u.star === 2 ? 18 : 15) * (u.ap / 100);
				target.armor = Math.max(0, target.armor - red);
			}
		} else if (u.champId === 'silverfish') {
			const miss = Math.max(0, Math.min(1, 1 - u.hp / Math.max(1, u.maxHp)));
			const missMult = 1 + 0.75 * miss;
			const healR = u.star >= 4 ? 3.0 : u.star === 3 ? 2.5 : u.star === 2 ? 2.2 : 2.0;
			this._heal(u, healR * u.ap * missMult * scale);
			const dmg = u.ad * 2.80 * missMult * scale;
			primaryDmg = dmg;
			this._pushEvent({ type: 'skillFx', fx: 'silverfish', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#cbd5e1', theme: 'poison' });
			this._dealDamage(u, target, dmg, false, false, allies, enemies, true);
		} else if (u.champId === 'farmer') {
			const healR = u.star >= 4 ? 4.30 : u.star === 3 ? 3.60 : u.star === 2 ? 2.90 : 2.60;
			const dmgR = u.star >= 4 ? 8.80 : u.star === 3 ? 5.85 : u.star === 2 ? 3.90 : 2.60;
			const hAmt = healR * u.ap * scale;
			this._heal(u, hAmt);
			this._pushEvent({ type: 'skillFx', fx: 'farmer', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#4ade80', theme: 'holy' });
			primaryDmg = dmgR * u.ap * scale;
			this._dealDamage(u, target, primaryDmg, true, false, allies, enemies, true);
		} else if (u.champId === 'tadpole') {
			const baseR = u.star >= 4 ? 6.75 : u.star === 3 ? 4.50 : u.star === 2 ? 3.00 : 2.00;
			const dmg = (baseR + (target.woundSec > 0 ? 0.30 : 0)) * u.ap * scale;
			primaryDmg = dmg;
			this._pushEvent({ type: 'skillFx', fx: 'tadpole', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#38bdf8', theme: 'water' });
			this._dealDamage(u, target, dmg, true, false, allies, enemies, true);
			if (target.alive) target.woundSec = Math.max(target.woundSec, 5);
		} else if (u.champId === 'cow') {
			u.cowHealReady = true;
			this._pushEvent({ type: 'skillFx', fx: 'cow_prep', x1: u.x, z1: u.z, x2: u.x, z2: u.z, color: '#f8fafc', theme: 'milk' });
		} else if (u.champId === 'chicken') {
			const dur = u.star >= 4 ? 10 : u.star === 3 ? 8 : u.star === 2 ? 7 : 6;
			if (u.chickenBuffSec <= 0) {
				u.chickenAdBonus = u.ad * ((u.star >= 3 ? 0.85 : 0.80) + (u.isAlphaWildlife ? 0.25 : 0));
				u.ad += u.chickenAdBonus;
			}
			const asPct = (u.star >= 4 ? 0.35 : u.star === 3 ? 0.25 : u.star === 2 ? 0.20 : 0.15) * (u.ap / 100) + (u.isAlphaWildlife ? 0.10 : 0);
			for (const a of allies) {
				if (a.alive && (a === u || distTiles(u.x, u.z, a.x, a.z) <= 1.75)) {
					a.chickenBuffSec = Math.max(a.chickenBuffSec, dur);
					a.chickenAsPct = Math.max(a.chickenAsPct, asPct);
					if (a !== u) this._pushEvent({ type: 'allyBeam', x1: u.x, z1: u.z, x2: a.x, z2: a.z, color: '#fde047' });
				}
			}
			this._pushEvent({ type: 'skillFx', fx: 'chicken', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#fef3c7', theme: 'feather' });
		} else if (u.champId === 'sheep') {
			const shR = (u.star >= 4 ? 3.20 : u.star === 3 ? 2.40 : u.star === 2 ? 1.80 : 1.60) * (u.isAlphaWildlife ? 1.2 : 1);
			const lowAlly = allies.filter((a) => a.alive).sort((a, b) => a.hp - b.hp)[0];
			if (lowAlly) {
				lowAlly.shield += shR * u.ap * scale;
				this._pushEvent({ type: 'skillFx', fx: 'sheep_wool', x1: u.x, z1: u.z, x2: lowAlly.x, z2: lowAlly.z, color: '#f8fafc', theme: 'milk' });
			}
			const atkR = (u.star >= 4 ? 13.50 : u.star === 3 ? 9.00 : u.star === 2 ? 5.40 : 3.60) * (u.isAlphaWildlife ? 1.25 : 1);
			u.empoweredAttacks = 1;
			u.empoweredDmg = atkR * u.ap * scale;
			u.empoweredMagic = true;
			primaryDmg = u.empoweredDmg;
			this._pushEvent({ type: 'skillFx', fx: 'sheep', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#f8fafc', theme: 'milk' });
		} else if (u.champId === 'cod') {
			const dmg = (u.ad * 2.75 + 0.20 * u.ap) * scale;
			primaryDmg = dmg;
			this._pushEvent({ type: 'skillFx', fx: 'cod', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#38bdf8', theme: 'water' });
			this._dealDamage(u, target, dmg, false, false, allies, enemies, true);
		} else if (u.champId === 'salmon') {
			const shotR = u.star >= 4 ? 3.40 : u.star === 3 ? 2.25 : u.star === 2 ? 1.30 : 0.85;
			const shotDmg = shotR * u.ap * scale;
			primaryDmg = shotDmg * 4;
			this._pushEvent({ type: 'skillFx', fx: 'salmon', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#0ea5e9', theme: 'water' });
			for (let s = 0; s < 4; s++) {
				const t = target.alive ? target : this._findBestTarget(u, enemies);
				if (!t) break;
				this._pushEvent({ type: 'projectile', x1: u.x, z1: u.z, x2: t.x, z2: t.z, color: '#38bdf8', theme: 'water' });
				this._dealDamage(u, t, shotDmg, true, false, allies, enemies, true);
			}
		} else if (u.champId === 'glare') {
			const perProj = (u.star >= 4 ? 2.75 : u.star === 3 ? 1.55 : u.star === 2 ? 1.05 : 0.70) * u.ap * scale;
			primaryDmg = perProj * 3;
			this._pushEvent({ type: 'skillFx', fx: 'glare', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#bef264', theme: 'holy' });
			for (let p = 0; p < 3; p++) {
				const t = target.alive ? target : this._findBestTarget(u, enemies);
				if (!t) break;
				this._dealDamage(u, t, perProj, true, false, allies, enemies, true);
			}
		} else if (u.champId === 'moobloom') {
			const apR = u.star >= 4 ? 5.75 : u.star === 3 ? 4.60 : u.star === 2 ? 3.15 : 2.65;
			u.moobloomHotSec = 2;
			u.moobloomHotPerSec = ((u.maxHp * 0.07 + apR * u.ap) * scale) / 2;
			u.moobloomBashReady = true;
			this._pushEvent({ type: 'skillFx', fx: 'moobloom', x1: u.x, z1: u.z, x2: u.x, z2: u.z, color: '#fde047', theme: 'petal' });
		} else if (u.champId === 'ant') {
			const adR = u.star >= 4 ? 7.00 : u.star === 3 ? 4.10 : u.star === 2 ? 2.40 : 1.60;
			const apR = u.star >= 4 ? 0.40 : u.star === 3 ? 0.25 : u.star === 2 ? 0.15 : 0.10;
			const sh = (u.star >= 4 ? 310 : u.star === 3 ? 200 : u.star === 2 ? 90 : 60) * scale;
			this._grantSkillShield(u, sh);
			primaryDmg = (u.ad * adR + u.ap * apR) * scale;
			this._pushEvent({ type: 'skillFx', fx: 'ant', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#84cc16', theme: 'poison' });
			this._dealDamage(u, target, primaryDmg, false, false, allies, enemies, true);
		} else if (u.champId === 'duck') {
			const total = (u.star >= 3 ? 10.0 : u.star === 2 ? 6.0 : 4.0) * u.ap * scale;
			primaryDmg = total;
			target.dotEffects.push({ sourceId: u.id, dps: total / 16, remaining: 16, kind: 'magic' });
			this._pushEvent({ type: 'skillFx', fx: 'duck', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#2dd4bf', theme: 'sonic' });
			const second = enemies.find((e) => e.alive && e !== target);
			if (second) {
				second.dotEffects.push({ sourceId: u.id, dps: total / 16, remaining: 16, kind: 'magic' });
				this._pushEvent({ type: 'skillFx', fx: 'duck', x1: u.x, z1: u.z, x2: second.x, z2: second.z, color: '#38bdf8', theme: 'sonic' });
			}
		} else if (u.champId === 'rat') {
			const low = enemies.filter((e) => e.alive && distTiles(u.x, u.z, e.x, e.z) <= 3.5).sort((a, b) => a.hp - b.hp)[0] || target;
			const ox = u.x, oz = u.z;
			this._snapUnitNear(u, low.row, low.col, u.isHome ? 1 : -1);
			this._pushEvent({ type: 'skillFx', fx: 'rat', x1: ox, z1: oz, x2: low.x, z2: low.z, color: '#4ade80', theme: 'poison' });
			const apR = u.star >= 3 ? 0.90 : u.star === 2 ? 0.60 : 0.40;
			primaryDmg = (u.ad * 3.0 + u.ap * apR) * scale;
			this._dealDamage(u, low, primaryDmg, false, false, allies, enemies, true);
		} else if (u.champId === 'vindicator') {
			if (u.vindicatorEnrageSec <= 0) {
				const addDur = Math.min(Math.max(0, 0.70 - u.durability), 0.15 * (u.ap / 100));
				u.vindicatorDurBonus = addDur;
				u.durability += addDur;
			}
			u.vindicatorEnrageSec = 5;
			this._pushEvent({ type: 'skillFx', fx: 'vindicator', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#fb7185', theme: 'blood' });
		} else if (u.champId === 'witch') {
			const shR = u.star >= 4 ? 1.80 : u.star === 3 ? 1.35 : u.star === 2 ? 1.00 : 0.80;
			const low2 = allies.filter((a) => a.alive).sort((a, b) => a.hp - b.hp).slice(0, 2);
			for (const a of low2) {
				a.shield += shR * u.ap * scale;
				this._pushEvent({ type: 'allyBeam', x1: u.x, z1: u.z, x2: a.x, z2: a.z, color: '#c084fc' });
			}
			const totR = u.star >= 4 ? 15.60 : u.star === 3 ? 10.40 : u.star === 2 ? 6.60 : 4.40;
			const potDmg = ((totR * u.ap) / 4) * scale;
			primaryDmg = potDmg * 4;
			const near2 = enemies.filter((e) => e.alive).sort((a, b) => distTiles(u.x, u.z, a.x, a.z) - distTiles(u.x, u.z, b.x, b.z)).slice(0, 2);
			for (let p = 0; p < 4 && near2.length > 0; p++) {
				const v = near2[p % near2.length];
				if (!v || !v.alive) continue;
				this._pushEvent({ type: 'skillFx', fx: 'witch', x1: u.x, z1: u.z, x2: v.x, z2: v.z, color: '#84cc16', theme: 'poison' });
				this._dealDamage(u, v, potDmg, true, false, allies, enemies, true);
			}
		} else if (u.champId === 'drowned') {
			const prey = enemies.filter((e) => e.alive && distTiles(u.x, u.z, e.x, e.z) <= 2.3).sort((a, b) => a.hp - b.hp)[0] || target;
			const adR = u.star >= 4 ? 12.25 : u.star === 3 ? 8.15 : u.star === 2 ? 4.60 : 3.05;
			primaryDmg = u.ad * adR * scale;
			this._pushEvent({ type: 'skillFx', fx: 'drowned', x1: u.x, z1: u.z, x2: prey.x, z2: prey.z, color: '#38bdf8', theme: 'water' });
			this._dealDamage(u, prey, primaryDmg, false, false, allies, enemies, true);
			if (!prey.alive) {
				const owner = u.isHome ? this.homePlayer : (this.isPve ? null : this.awayPlayer);
				if (owner && Math.random() < Math.min(1, 0.30 * (u.ap / 100))) {
					owner.gold += 1;
				}
			}
		} else if (u.champId === 'stray') {
			const adR = u.star >= 4 ? 4.50 : u.star === 3 ? 3.00 : u.star === 2 ? 1.95 : 1.35;
			const apR = u.star >= 4 ? 0.60 : u.star === 3 ? 0.40 : u.star === 2 ? 0.30 : 0.20;
			const dmg = (adR * u.ad + apR * u.ap) * scale;
			primaryDmg = dmg;
			this._pushEvent({ type: 'skillFx', fx: 'stray', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#67e8f9', theme: 'frost' });
			this._dealDamage(u, target, dmg, false, target.hp / Math.max(1, target.maxHp) < 0.30, allies, enemies, true);
			for (const e of enemies) {
				if (e !== target && e.alive && distTiles(target.x, target.z, e.x, e.z) <= 1.75) {
					this._dealDamage(u, e, dmg * 0.33, false, e.hp / Math.max(1, e.maxHp) < 0.30, allies, enemies, true);
				}
			}
		} else if (u.champId === 'piglin') {
			const dmg = u.ad * 7.25 * scale;
			primaryDmg = dmg;
			this._pushEvent({ type: 'skillFx', fx: 'piglin', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#f97316', theme: 'fire' });
			this._dealDamage(u, target, dmg, false, false, allies, enemies, true);
			if (target.alive) target.stunSec = Math.max(target.stunSec, u.star >= 4 ? 2.5 : u.star === 3 ? 2.0 : 1.5);
			for (const e of enemies) {
				if (e !== target && e.alive && distTiles(target.x, target.z, e.x, e.z) <= 1.6) {
					this._dealDamage(u, e, dmg * 0.10 * (u.ap / 100), false, false, allies, enemies, true);
				}
			}
		} else if (u.champId === 'zombified_piglin') {
			const apR = u.star >= 4 ? 0.30 : u.star === 3 ? 0.20 : u.star === 2 ? 0.15 : 0.10;
			const dmg = (u.ad * 2.0 + apR * u.ap) * scale;
			primaryDmg = dmg;
			this._pushEvent({ type: 'skillFx', fx: 'zombified_piglin', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#f5c451', theme: 'gold' });
			this._dealDamage(u, target, dmg, false, false, allies, enemies, true);
		} else if (u.champId === 'bat') {
			const apR = u.star >= 3 ? 1.70 : u.star === 2 ? 1.05 : 0.70;
			const baseDmg = apR * u.ap * scale;
			primaryDmg = baseDmg * 3;
			const baseAng = Math.atan2(target.z - u.z, target.x - u.x);
			this._pushEvent({ type: 'skillFx', fx: 'bat', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#2dd4bf', theme: 'sonic' });
			for (const off of [-0.32, 0, 0.32]) {
				const nx = Math.cos(baseAng + off), nz = Math.sin(baseAng + off);
				const hitLine = enemies
					.filter((e) => {
						if (!e.alive) return false;
						const ex = e.x - u.x, ez = e.z - u.z;
						const proj = ex * nx + ez * nz;
						return proj >= -0.2 && proj <= 4.5 && Math.abs(ex * nz - ez * nx) <= 0.85;
					})
					.sort((a, b) => distTiles(u.x, u.z, a.x, a.z) - distTiles(u.x, u.z, b.x, b.z));
				if (hitLine.length === 0 && off === 0 && target.alive) hitLine.push(target);
				let waveDmg = baseDmg;
				for (const e of hitLine) {
					this._dealDamage(u, e, waveDmg, true, false, allies, enemies, true);
					waveDmg *= 0.50;
				}
			}
		} else if (u.champId === 'copper_golem') {
			const r = u.star >= 4 ? 3.60 : u.star === 3 ? 2.50 : u.star === 2 ? 1.75 : 1.25;
			const dmg = r * u.ap * scale;
			primaryDmg = dmg;
			const hit3 = enemies.filter((e) => e.alive).sort((a, b) => distTiles(u.x, u.z, a.x, a.z) - distTiles(u.x, u.z, b.x, b.z)).slice(0, 3);
			for (const e of hit3) {
				this._pushEvent({ type: 'skillFx', fx: 'copper_golem', x1: u.x, z1: u.z, x2: e.x, z2: e.z, color: '#f59e0b', theme: 'lightning' });
				this._dealDamage(u, e, dmg, true, false, allies, enemies, true);
				if (e.alive) {
					const sAr = e.armor * 0.20, sMr = e.mr * 0.20;
					e.armor -= sAr; e.mr -= sMr;
					u.armor += sAr; u.mr += sMr;
				}
			}
		} else if (u.champId === 'creeper_2') {
			u.creeper2Empowered = 3;
			this._pushEvent({ type: 'skillFx', fx: 'creeper_2', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#22c55e', theme: 'explosion' });
		} else if (u.champId === 'wolf') {
			const sR = u.star >= 4 ? 2.45 : u.star === 3 ? 2.15 : 2.00;
			primaryDmg = u.ad * sR * scale;
			this._pushEvent({ type: 'skillFx', fx: 'wolf', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#f8fafc', theme: 'blood' });
			this._dealDamage(u, target, primaryDmg, false, false, allies, enemies, true);
			const period = u.isAlphaWildlife ? 2 : 3;
			if (u.castCount % period === 0) {
				const aoe = u.ad * (u.star >= 4 ? 3.55 : u.star === 3 ? 3.25 : 3.10) * scale;
				this._pushEvent({ type: 'skillFx', fx: 'wolf_howl', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#fb7185', theme: 'blood' });
				for (const e of enemies) {
					if (e.alive && distTiles(u.x, u.z, e.x, e.z) <= 1.75) this._dealDamage(u, e, aoe, false, false, allies, enemies, true);
				}
				const hAmt = (u.star >= 4 ? 350 : u.star === 3 ? 275 : u.star === 2 ? 225 : 175) * (u.ap / 100) * (u.isAlphaWildlife ? 1.3 : 1);
				this._heal(u, hAmt);
			}
		} else if (u.champId === 'ocelot') {
			u.ocelotSec = 6;
			this._pushEvent({ type: 'skillFx', fx: 'ocelot', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#fbbf24', theme: 'blood' });
		} else if (u.champId === 'rabbit') {
			u.rabbitShots = u.isAlphaWildlife ? 4 : 3;
			u.rabbitAsPct = 0.80 * (u.ap / 100);
			this._pushEvent({ type: 'skillFx', fx: 'rabbit', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#f97316', theme: 'gold' });
		} else if (u.champId === 'armadillo') {
			if (u.armadilloSec <= 0) {
				const addDur = Math.min(Math.max(0, 0.80 - u.durability), u.isAlphaWildlife ? 0.35 : 0.20);
				u.armadilloDurBonus = addDur;
				u.durability += addDur;
			}
			u.armadilloSec = 4;
			const healR = u.star >= 4 ? 3.75 : u.star === 3 ? 3.25 : u.star === 2 ? 3.00 : 2.75;
			const burstR = (u.star >= 4 ? 6.75 : u.star === 3 ? 4.50 : u.star === 2 ? 3.00 : 2.00) * (u.isAlphaWildlife ? 1.35 : 1);
			u.armadilloHealPerSec = (healR * u.ap * scale) / 4;
			u.armadilloBurstDmg = burstR * u.ap * scale;
			primaryDmg = u.armadilloBurstDmg;
			this._pushEvent({ type: 'skillFx', fx: 'armadillo', x1: u.x, z1: u.z, x2: u.x, z2: u.z, color: '#eab308', theme: 'sand' });
		} else if (u.champId === 'tropical_fish') {
			const lowAlly = allies.filter((a) => a.alive).sort((a, b) => a.hp - b.hp)[0] || u;
			let hR = u.star >= 4 ? 3.00 : u.star === 3 ? 2.50 : u.star === 2 ? 2.25 : 2.00;
			if (lowAlly.hp < lowAlly.maxHp * 0.50) hR += 0.50;
			this._heal(lowAlly, hR * u.ap * scale);
			this._pushEvent({ type: 'skillFx', fx: 'tropical_fish', x1: u.x, z1: u.z, x2: lowAlly.x, z2: lowAlly.z, color: '#f472b6', theme: 'water' });
			const bR = u.star >= 4 ? 3.50 : u.star === 3 ? 2.35 : u.star === 2 ? 1.50 : 1.00;
			u.tropicalAllyId = lowAlly.id;
			u.tropicalBubblesLeft = 5;
			u.tropicalBubbleDmg = bR * u.ap * scale;
			primaryDmg = u.tropicalBubbleDmg * 5;
		} else if (u.champId === 'squid') {
			const dmg = (u.star >= 4 ? 3.35 : u.star === 3 ? 2.25 : u.star === 2 ? 1.55 : 1.05) * u.ap * scale;
			primaryDmg = dmg * 3;
			for (let s = 0; s < 3; s++) {
				const c = target.alive ? target : this._findBestTarget(u, enemies);
				if (!c) break;
				this._pushEvent({ type: 'skillFx', fx: 'squid', x1: u.x, z1: u.z, x2: c.x, z2: c.z, color: '#a855f7', theme: 'void' });
				for (const e of enemies) {
					if (e.alive && distTiles(c.x, c.z, e.x, e.z) <= 1.6) this._dealDamage(u, e, dmg, true, false, allies, enemies, true);
				}
			}
		} else if (u.champId === 'spider') {
			const sh = (u.star >= 4 ? 5.50 : u.star === 3 ? 4.00 : u.star === 2 ? 3.00 : 2.50) * u.ap * scale;
			u.shield += sh;
			const dmg = (u.star >= 4 ? 4.85 : u.star === 3 ? 3.25 : u.star === 2 ? 2.25 : 1.50) * u.ap * scale;
			primaryDmg = dmg;
			this._pushEvent({ type: 'skillFx', fx: 'spider', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#e2e8f0', theme: 'poison' });
			for (const e of enemies) {
				if (e.alive && distTiles(target.x, target.z, e.x, e.z) <= 1.9) {
					e.stunSec = Math.max(e.stunSec, u.star >= 4 ? 2.5 : u.star === 3 ? 2.0 : u.star === 2 ? 1.75 : 1.5);
					this._dealDamage(u, e, dmg, true, false, allies, enemies, true);
				}
			}
		} else if (u.champId === 'cleric') {
			const dmg = (u.star >= 4 ? 8.00 : u.star === 3 ? 5.50 : u.star === 2 ? 3.00 : 2.00) * u.ap * scale;
			primaryDmg = dmg;
			this._pushEvent({ type: 'skillFx', fx: 'cleric', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#fef08a', theme: 'holy' });
			this._dealDamage(u, target, dmg, true, false, allies, enemies, true);
			const sh = (u.star >= 4 ? 2.00 : u.star === 3 ? 1.30 : u.star === 2 ? 0.90 : 0.60) * u.ap * scale;
			for (const a of allies.filter((x) => x.alive).sort((a, b) => a.hp - b.hp).slice(0, 2)) {
				a.shield += sh;
				this._pushEvent({ type: 'allyBeam', x1: u.x, z1: u.z, x2: a.x, z2: a.z, color: '#fde047' });
			}
		} else if (u.champId === 'armorer') {
			target.shredSec = Math.max(target.shredSec, 4);
			const dmg = (u.star >= 4 ? 9.65 : u.star === 3 ? 6.45 : u.star === 2 ? 4.15 : 2.75) * u.ap * scale;
			primaryDmg = dmg;
			this._pushEvent({ type: 'skillFx', fx: 'armorer', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#f5c451', theme: 'gold' });
			this._dealDamage(u, target, dmg, true, false, allies, enemies, true);
			this._heal(u, (u.star >= 4 ? 2.60 : u.star === 3 ? 2.00 : u.star === 2 ? 1.50 : 1.20) * u.ap * scale);
		} else if (u.champId === 'pufferfish') {
			const gain = (u.star >= 4 ? 4.40 : u.star === 3 ? 3.80 : u.star === 2 ? 3.40 : 3.00) * u.ap;
			if (u.pufferSec <= 0) { u.maxHp += gain; u.hp += gain; }
			u.pufferSec = 6;
			u.pufferAuraDmg = (u.star >= 4 ? 0.72 : u.star === 3 ? 0.48 : u.star === 2 ? 0.32 : 0.20) * u.ap * scale;
			primaryDmg = u.pufferAuraDmg * 6;
			this._pushEvent({ type: 'skillFx', fx: 'pufferfish', x1: u.x, z1: u.z, x2: u.x, z2: u.z, color: '#4ade80', theme: 'poison' });
		} else if (u.champId === 'mooshroom') {
			this._grantSkillShield(u, (u.star >= 4 ? 7.50 : u.star === 3 ? 5.50 : u.star === 2 ? 4.25 : 3.50) * u.ap * scale);
			u.mooshroomSec = 4;
			u.mooshroomShGain = (u.star >= 4 ? 1.35 : u.star === 3 ? 1.05 : u.star === 2 ? 0.90 : 0.75) * u.ap * scale;
			u.mooshroomAuraDmg = (u.star >= 4 ? 1.50 : u.star === 3 ? 1.00 : u.star === 2 ? 0.70 : 0.45) * u.ap * scale;
			primaryDmg = u.mooshroomAuraDmg * 4;
			this._pushEvent({ type: 'skillFx', fx: 'mooshroom', x1: u.x, z1: u.z, x2: u.x, z2: u.z, color: '#f9a8d4', theme: 'petal' });
		} else if (u.champId === 'tuff_golem') {
			const selfSh = (u.star >= 3 ? 5.50 : u.star === 2 ? 4.30 : 3.50) * u.ap * scale;
			const allySh = (u.star >= 3 ? 3.75 : u.star === 2 ? 2.75 : 2.00) * u.ap * scale;
			const bonusMag = (u.star >= 3 ? 0.80 : u.star === 2 ? 0.55 : 0.35) * u.ap * scale;
			this._grantSkillShield(u, selfSh); u.tuffShots = 3; u.tuffBonusDmg = bonusMag;
			this._pushEvent({ type: 'skillFx', fx: 'tuff_golem', x1: u.x, z1: u.z, x2: u.x, z2: u.z, color: '#f5c451', theme: 'gold' });
			const ally = allies.filter((a) => a !== u && a.alive).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
			if (ally) {
				ally.shield += allySh; ally.tuffShots = 3; ally.tuffBonusDmg = bonusMag;
				this._pushEvent({ type: 'skillFx', fx: 'tuff_golem', x1: u.x, z1: u.z, x2: ally.x, z2: ally.z, color: '#f5c451', theme: 'gold' });
			}
		} else if (u.champId === 'penguin') {
			const high = enemies.filter((e) => e.alive && distTiles(u.x, u.z, e.x, e.z) <= u.range + 1.5).sort((a, b) => b.hp - a.hp)[0] || target;
			const ox = u.x, oz = u.z;
			this._snapUnitNear(u, high.row, high.col, u.isHome ? -1 : 1);
			this._pushEvent({ type: 'skillFx', fx: 'penguin', x1: ox, z1: oz, x2: high.x, z2: high.z, color: '#67e8f9', theme: 'frost' });
			const mDmg = (u.star >= 3 ? 5.20 : u.star === 2 ? 3.45 : 2.30) * u.ap * scale;
			const aDmg = (u.star >= 3 ? 3.15 : u.star === 2 ? 2.10 : 1.40) * u.ap * scale;
			primaryDmg = mDmg;
			this._dealDamage(u, high, mDmg, true, false, allies, enemies, true);
			for (const e of enemies) {
				if (e !== high && e.alive && distTiles(u.x, u.z, e.x, e.z) <= 1.75) this._dealDamage(u, e, aDmg, true, false, allies, enemies, true);
			}
			u.ad *= 1.10; u.ap += 10;
		} else if (u.champId === 'rascal') {
			const adR = u.star >= 3 ? 1.50 : u.star === 2 ? 1.00 : 0.65;
			const healR = u.star >= 4 ? 2.80 : u.star === 3 ? 2.00 : u.star === 2 ? 1.45 : 1.05;
			const perHit = u.ad * adR * scale;
			primaryDmg = perHit * 3;
			let cur = target;
			for (let s = 0; s < 3; s++) {
				this._heal(u, healR * u.ap * scale);
				if (!cur || !cur.alive) cur = this._findBestTarget(u, enemies);
				if (!cur) break;
				this._pushEvent({ type: 'skillFx', fx: 'rascal', x1: u.x, z1: u.z, x2: cur.x, z2: cur.z, color: '#f5c451', theme: 'gold' });
				this._dealDamage(u, cur, perHit, false, false, allies, enemies, true);
				if (s === 2 && cur.alive) cur.stunSec = Math.max(cur.stunSec, 1.5);
			}
		} else if (u.champId === 'boar') {
			const hpGain = (u.star >= 3 ? 3.25 : u.star === 2 ? 2.30 : 1.80) * u.ap;
			u.maxHp += hpGain; u.hp += hpGain;
			const dmg = (u.maxHp * 0.08 + u.ad * (u.star >= 3 ? 2.40 : u.star === 2 ? 1.45 : 1.00)) * scale;
			primaryDmg = dmg;
			this._pushEvent({ type: 'skillFx', fx: 'boar', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#fb7185', theme: 'blood' });
			for (const e of enemies) {
				if (e.alive && distTiles(u.x, u.z, e.x, e.z) <= 1.85) this._dealDamage(u, e, dmg, false, false, allies, enemies, true);
			}
		} else if (u.champId === 'crab') {
			const res = (u.star >= 3 ? 1.80 : u.star === 2 ? 1.30 : 1.00) * u.ap;
			if (u.crabBraceSec <= 0) {
				u.crabResBonus = res;
				u.armor += res; u.mr += res;
			}
			u.crabBraceSec = 2.5;
			this._pushEvent({ type: 'skillFx', fx: 'crab', x1: u.x, z1: u.z, x2: u.x, z2: u.z, color: '#38bdf8', theme: 'water' });
		} else if (u.champId === 'firefly') {
			const tot = (u.star >= 3 ? 12.40 : u.star === 2 ? 8.25 : 5.50) * u.ap * scale;
			primaryDmg = tot;
			u.fireflySec = 3;
			u.fireflyDps = tot / 3;
			u.fireflyTargetId = target.id;
			this._pushEvent({ type: 'skillFx', fx: 'firefly', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#fef08a', theme: 'holy' });
		} else if (u.champId === 'jellyfish') {
			const adMode = u.ad > u.def.ad * 1.15 && u.ap <= 115;
			if (adMode) {
				const mDmg = (u.ad * (u.star >= 3 ? 7.25 : u.star === 2 ? 4.60 : 3.05) + u.ap * 0.30) * scale;
				primaryDmg = mDmg;
				this._pushEvent({ type: 'skillFx', fx: 'jellyfish_ad', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#67e8f9', theme: 'frost' });
				for (const e of enemies) {
					if (e.alive && distTiles(target.x, target.z, e.x, e.z) <= 1.65) {
						this._dealDamage(u, e, e === target ? mDmg : mDmg * 0.65, false, false, allies, enemies, true);
						if (e.alive) e.chillSec = Math.max(e.chillSec, 3);
					}
				}
			} else {
				const mDmg = (u.star >= 3 ? 5.35 : u.star === 2 ? 3.40 : 2.25) * u.ap * scale;
				const dotT = (u.star >= 3 ? 4.10 : u.star === 2 ? 2.65 : 1.75) * u.ap * scale;
				primaryDmg = mDmg;
				this._pushEvent({ type: 'skillFx', fx: 'jellyfish_ap', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#38bdf8', theme: 'water' });
				this._dealDamage(u, target, mDmg, true, false, allies, enemies, true);
				for (const e of enemies) {
					if (e.alive && distTiles(target.x, target.z, e.x, e.z) <= 1.75) {
						e.dotEffects.push({ sourceId: u.id, dps: dotT / 3, remaining: 3, kind: 'magic' });
					}
				}
			}
			// --- Signature 3-Cost Skills matching Java CombatEngine ---
		} else if (u.champId === 'evoker') {
			const far = [...enemies].filter((e) => e.alive).sort((a, b) => distTiles(u.x, u.z, b.x, b.z) - distTiles(u.x, u.z, a.x, a.z))[0] || target;
			const apR = u.star >= 3 ? 5.50 : u.star === 2 ? 3.45 : 2.30;
			const dmg = apR * u.ap * u.critDamage * scale;
			primaryDmg = dmg;
			const dx = far.x - u.x, dz = far.z - u.z;
			const len = Math.max(0.01, Math.hypot(dx, dz));
			const nx = dx / len, nz = dz / len;
			const endX = Math.max(0.3, Math.min(COLS - 0.3, u.x + nx * 6.5));
			const endZ = Math.max(0.3, Math.min(TOTAL_ROWS - 0.3, u.z + nz * 6.5));
			this._pushEvent({ type: 'skillFx', fx: 'evoker', x1: u.x, z1: u.z, x2: endX, z2: endZ, color: '#c084fc', theme: 'void' });
			const hitList = enemies.filter((e) => {
				if (!e.alive) return false;
				const ex = e.x - u.x, ez = e.z - u.z;
				const proj = ex * nx + ez * nz;
				return proj >= -0.3 && proj <= 8.5 && Math.abs(ex * nz - ez * nx) <= 0.95;
			});
			if (hitList.length === 0 && target.alive) hitList.push(target);
			for (const e of hitList) {
				this._dealDamage(u, e, dmg, true, false, allies, enemies, true);
			}
		} else if (u.champId === 'bogged') {
			const prey = enemies.filter((e) => e.alive && !e.dotEffects.some((d) => d.kind === 'poison')).sort((a, b) => distTiles(u.x, u.z, a.x, a.z) - distTiles(u.x, u.z, b.x, b.z))[0] || target;
			const tot = (u.star >= 3 ? 10.50 : u.star === 2 ? 5.70 : 3.80) * u.ap * scale;
			primaryDmg = tot;
			this._pushEvent({ type: 'skillFx', fx: 'bogged', x1: u.x, z1: u.z, x2: prey.x, z2: prey.z, color: '#4ade80', theme: 'poison' });
			prey.dotEffects.push({ sourceId: u.id, dps: tot / 10, remaining: 10, kind: 'poison' });
		} else if (u.champId === 'parched') {
			const adR = u.star >= 3 ? 9.00 : u.star === 2 ? 5.60 : 3.75;
			const dmg = adR * u.ad * scale;
			primaryDmg = dmg;
			this._pushEvent({ type: 'skillFx', fx: 'parched', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#eab308', theme: 'sand' });
			this._dealDamage(u, target, dmg, false, false, allies, enemies, true);
			if (target.alive) this._applyKnockup(target, u, 1, 1.0, 'sand');
		} else if (u.champId === 'hoglin') {
			u.hoglinComboLeft = 3;
			this._pushEvent({ type: 'skillFx', fx: 'hoglin', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#f97316', theme: 'fire' });
		} else if (u.champId === 'bee') {
			u.beeOmnivampStacks++;
			u.omnivamp += 0.08 * (u.ap / 100);
			const adR = u.star >= 3 ? 2.05 : 2.00;
			const hitDmg = adR * u.ad * scale;
			primaryDmg = hitDmg * 2;
			this._pushEvent({ type: 'skillFx', fx: 'bee', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#fde047', theme: 'holy' });
			const cone = enemies.filter((e) => e.alive && distTiles(target.x, target.z, e.x, e.z) <= 1.85);
			for (let s = 0; s < 2; s++) {
				for (const e of cone) {
					if (e.alive) this._dealDamage(u, e, hitDmg, false, false, allies, enemies, true);
				}
			}
		} else if (u.champId === 'phantom') {
			const prey = enemies.filter((e) => e.alive && distTiles(u.x, u.z, e.x, e.z) <= 3.5).sort((a, b) => a.hp / Math.max(1, a.maxHp) - b.hp / Math.max(1, b.maxHp))[0] || target;
			const ox = u.x, oz = u.z;
			this._snapUnitNear(u, prey.row, prey.col, u.isHome ? 1 : -1);
			this._pushEvent({ type: 'skillFx', fx: 'phantom', x1: ox, z1: oz, x2: prey.x, z2: prey.z, color: '#818cf8', theme: 'blood' });
			const adR = u.star >= 3 ? 6.15 : u.star === 2 ? 3.85 : 2.55;
			primaryDmg = adR * u.ad * scale;
			this._dealDamage(u, prey, primaryDmg, false, false, allies, enemies, true);
			const maxHealR = u.star >= 2 ? 2.20 : 1.50;
			const miss = Math.max(0, Math.min(1, 1 - u.hp / Math.max(1, u.maxHp)));
			this._heal(u, (0.70 + (maxHealR - 0.70) * miss) * u.ap * scale);
		} else if (u.champId === 'shulker') {
			u.as += u.def.as * 0.25;
			if (u.castCount % 3 === 0) u.range += 1;
			const apR = u.star >= 3 ? 3.80 : u.star === 2 ? 2.40 : 1.60;
			primaryDmg = apR * u.ap * scale;
			this._pushEvent({ type: 'skillFx', fx: 'shulker', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#c084fc', theme: 'void' });
			this._dealDamage(u, target, primaryDmg, true, false, allies, enemies, true);
		} else if (u.champId === 'guardian') {
			target.mr = Math.max(0, target.mr - 15);
			u.guardianDrainSec = 2;
			u.guardianTargetId = target.id;
			u.guardianHealPerSec = ((u.star >= 3 ? 7.90 : u.star === 2 ? 4.70 : 3.95) * u.ap * scale) / 2;
			u.guardianDmgPerSec = ((u.star >= 3 ? 1.70 : u.star === 2 ? 1.05 : 0.70) * u.ap * scale) / 2;
			primaryDmg = u.guardianDmgPerSec * 2;
			this._pushEvent({ type: 'skillFx', fx: 'guardian', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#2dd4bf', theme: 'sonic' });
		} else if (u.champId === 'wither_skeleton') {
			u.witherComboLeft = 3;
			const isFourCost = (u.src?.effectiveCost || u.def?.cost) === 4;
			this._pushEvent({ type: 'skillFx', fx: isFourCost ? 'wither_skeleton_4' : 'wither_skeleton', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: isFourCost ? '#a855f7' : '#fb7185', theme: isFourCost ? 'void' : 'blood' });
		} else if (u.champId === 'happy_ghast') {
			const c = this._findDensestEnemyCenter(enemies, 2.0) || target;
			const dmg = (u.star >= 4 ? 3.20 : u.star === 3 ? 2.25 : u.star === 2 ? 1.45 : 0.95) * u.ap * scale;
			primaryDmg = dmg;
			this._pushEvent({ type: 'skillFx', fx: 'happy_ghast', x1: u.x, z1: u.z, x2: c.x, z2: c.z, color: '#2dd4bf', theme: 'sonic' });
			for (const e of enemies) {
				if (e.alive && distTiles(c.x, c.z, e.x, e.z) <= 2.05) {
					this._dealDamage(u, e, dmg, true, false, allies, enemies, true);
				}
			}
			const asPct = u.star >= 4 ? 0.45 : u.star === 3 ? 0.35 : u.star === 2 ? 0.25 : 0.20;
			for (const a of allies) {
				if (a.alive && distTiles(u.x, u.z, a.x, a.z) <= 2.55) {
					a.happyGhastBuffSec = Math.max(a.happyGhastBuffSec, 5);
					a.happyGhastAsPct = Math.max(a.happyGhastAsPct, asPct);
					if (a !== u) this._pushEvent({ type: 'allyBeam', x1: u.x, z1: u.z, x2: a.x, z2: a.z, color: '#2dd4bf' });
				}
			}
		} else if (u.champId === 'strider') {
			const hR = u.star >= 3 ? 3.80 : u.star === 2 ? 3.25 : 3.00;
			this._heal(u, (u.maxHp * 0.10 + hR * u.ap) * scale);
			const near = enemies.filter((e) => e.alive && distTiles(u.x, u.z, e.x, e.z) <= 3.0);
			const c = this._findDensestEnemyCenter(near.length > 0 ? near : enemies, 1.8) || target;
			const dmg = (u.star >= 3 ? 3.35 : u.star === 2 ? 2.25 : 1.50) * u.ap * scale;
			primaryDmg = dmg;
			this._pushEvent({ type: 'skillFx', fx: 'strider', x1: u.x, z1: u.z, x2: c.x, z2: c.z, color: '#f97316', theme: 'fire' });
			for (const e of enemies) {
				if (e.alive && distTiles(c.x, c.z, e.x, e.z) <= 1.85) {
					this._dealDamage(u, e, dmg, true, false, allies, enemies, true);
				}
			}
		} else if (u.champId === 'creeper_3') {
			u.creeper3TntSec = 6;
			this._pushEvent({ type: 'skillFx', fx: 'creeper_3', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#ef4444', theme: 'explosion' });
		} else if (u.champId === 'turtle') {
			u.turtleBuffSec = 3;
			u.turtleHotPerSec = ((u.star >= 3 ? 6.85 : u.star === 2 ? 4.75 : 3.75) * u.ap * scale * (u.isAlphaWildlife ? 1.25 : 1)) / 3;
			const dmg = (u.star >= 3 ? 1.95 : u.star === 2 ? 1.20 : 0.80) * u.ap * scale;
			primaryDmg = dmg;
			const near3 = enemies.filter((e) => e.alive).sort((a, b) => distTiles(u.x, u.z, a.x, a.z) - distTiles(u.x, u.z, b.x, b.z)).slice(0, 3);
			this._pushEvent({ type: 'skillFx', fx: 'turtle', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#34d399', theme: 'water' });
			for (const e of near3) {
				this._pushEvent({ type: 'projectile', x1: u.x, z1: u.z, x2: e.x, z2: e.z, color: '#34d399', theme: 'water' });
				this._dealDamage(u, e, dmg, true, false, allies, enemies, true);
				if (e.alive) e.stunSec = Math.max(e.stunSec, 1.5);
			}
		} else if (u.champId === 'camel') {
			const alphaMult = u.isAlphaWildlife ? 1.25 : 1;
			const mainDmg = (u.star >= 3 ? 5.75 : u.star === 2 ? 3.60 : 2.40) * u.ap * scale * alphaMult;
			const nearDmg = (u.star >= 3 ? 3.60 : u.star === 2 ? 2.25 : 1.50) * u.ap * scale * alphaMult;
			primaryDmg = mainDmg;
			this._pushEvent({ type: 'skillFx', fx: 'camel', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#eab308', theme: 'sand' });
			this._dealDamage(u, target, mainDmg, true, false, allies, enemies, true);
			for (const e of enemies) {
				if (e !== target && e.alive && distTiles(target.x, target.z, e.x, e.z) <= 1.55) {
					this._dealDamage(u, e, nearDmg, true, false, allies, enemies, true);
				}
			}
			const period = u.isAlphaWildlife ? 2 : 3;
			if (u.castCount % period === 0) {
				const sDmg = (u.star >= 3 ? 2.80 : u.star === 2 ? 1.80 : 1.20) * u.ap * scale * alphaMult;
				this._pushEvent({ type: 'skillFx', fx: 'camel_stomp', x1: u.x, z1: u.z, x2: u.x, z2: u.z, color: '#f59e0b', theme: 'sand' });
				const near3 = enemies.filter((e) => e.alive).sort((a, b) => distTiles(u.x, u.z, a.x, a.z) - distTiles(u.x, u.z, b.x, b.z)).slice(0, 3);
				for (const e of near3) {
					e.stunSec = Math.max(e.stunSec, 1.5);
					this._dealDamage(u, e, sDmg, true, false, allies, enemies, true);
				}
			}
		} else if (u.champId === 'panda') {
			const alphaMult = u.isAlphaWildlife ? 1.25 : 1;
			const baseSh = u.star >= 3 ? 475 : u.star === 2 ? 425 : 375;
			this._grantSkillShield(u, (baseSh + Math.max(0, u.maxHp - u.hp) * 0.25) * scale * alphaMult);
			const mDmg = (u.star >= 3 ? 6.80 : u.star === 2 ? 4.20 : 2.75) * u.ap * scale * alphaMult;
			const cDmg = (u.star >= 3 ? 3.40 : u.star === 2 ? 2.10 : 1.30) * u.ap * scale * alphaMult;
			primaryDmg = mDmg;
			this._pushEvent({ type: 'skillFx', fx: 'panda', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#4ade80', theme: 'holy' });
			this._dealDamage(u, target, mDmg, true, false, allies, enemies, true);
			for (const e of enemies) {
				if (e !== target && e.alive && distTiles(target.x, target.z, e.x, e.z) <= 1.85) {
					this._dealDamage(u, e, cDmg, true, false, allies, enemies, true);
				}
			}
		} else if (u.champId === 'glow_squid') {
			const prey = enemies.filter((e) => e.alive && !e.dotEffects.some((d) => d.kind === 'glow')).sort((a, b) => distTiles(u.x, u.z, a.x, a.z) - distTiles(u.x, u.z, b.x, b.z))[0] || target;
			const tot = (u.star >= 3 ? 13.90 : u.star === 2 ? 8.20 : 5.45) * u.ap * scale;
			primaryDmg = tot;
			this._pushEvent({ type: 'skillFx', fx: 'glow_squid', x1: u.x, z1: u.z, x2: prey.x, z2: prey.z, color: '#2dd4bf', theme: 'water' });
			prey.dotEffects.push({ sourceId: u.id, dps: tot / 15, remaining: 15, kind: 'glow' });
		} else if (u.champId === 'dolphin') {
			u.dolphinSplashSec = 3;
			u.dolphinSelfHeal = ((u.star >= 3 ? 2.25 : u.star === 2 ? 2.00 : 1.75) * u.ap * scale) / 3;
			u.dolphinAllyHeal = ((u.star >= 3 ? 1.10 : u.star === 2 ? 0.85 : 0.60) * u.ap * scale) / 3;
			u.dolphinEnemyDmg = ((u.star >= 3 ? 3.60 : u.star === 2 ? 2.25 : 1.50) * u.ap * scale) / 3;
			primaryDmg = u.dolphinEnemyDmg * 3;
			this._pushEvent({ type: 'skillFx', fx: 'dolphin', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#38bdf8', theme: 'water' });
		} else if (u.champId === 'cave_spider') {
			const hitDmg = (u.star >= 4 ? 3.65 : u.star === 3 ? 2.45 : u.star === 2 ? 1.60 : 1.05) * u.ap * scale;
			primaryDmg = hitDmg * 5;
			let prev = u;
			let cur = target;
			for (let b = 0; b < 5; b++) {
				if (!cur || !cur.alive) cur = this._findBestTarget(u, enemies);
				if (!cur) break;
				this._pushEvent({ type: 'skillFx', fx: 'cave_spider', x1: prev.x, z1: prev.z, x2: cur.x, z2: cur.z, color: '#4ade80', theme: 'poison' });
				cur.vulnSec = Math.max(cur.vulnSec, 3);
				this._dealDamage(u, cur, hitDmg, true, false, allies, enemies, true);
				prev = cur;
				cur = enemies.find((e) => e.alive && e !== prev) || prev;
			}
		} else if (u.champId === 'librarian') {
			const bursts = u.castCount % 3 === 0 ? 3 : 1;
			const bDmg = (u.star >= 3 ? 3.90 : u.star === 2 ? 2.30 : 1.55) * u.ap * scale;
			primaryDmg = bDmg * bursts;
			const pool = enemies.filter((e) => e.alive);
			for (let b = 0; b < bursts && pool.length > 0; b++) {
				const c = b === 0 && target.alive ? target : pool[b % pool.length];
				if (!c || !c.alive) continue;
				this._pushEvent({ type: 'skillFx', fx: 'librarian', x1: u.x, z1: u.z, x2: c.x, z2: c.z, color: '#c084fc', theme: 'void' });
				for (const e of enemies) {
					if (e.alive && distTiles(c.x, c.z, e.x, e.z) <= 1.75) {
						this._dealDamage(u, e, bDmg, true, false, allies, enemies, true);
					}
				}
			}
		} else if (u.champId === 'iceologer') {
			u.iceologerStormSec = 4;
			u.iceologerDps = (u.star >= 3 ? 5.00 : u.star === 2 ? 2.90 : 1.90) * u.ap * scale;
			u.iceologerX = target.x;
			u.iceologerZ = target.z;
			primaryDmg = u.iceologerDps * 4;
			this._pushEvent({ type: 'skillFx', fx: 'iceologer', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#67e8f9', theme: 'frost' });
			for (const e of enemies) {
				if (e.alive && distTiles(target.x, target.z, e.x, e.z) <= 1.9) {
					e.chillSec = Math.max(e.chillSec, 3);
					this._dealDamage(u, e, u.iceologerDps * 0.5, true, false, allies, enemies, true);
				}
			}
		} else if (u.champId === 'mauler') {
			const apR = u.star >= 3 ? 4.25 : u.star === 2 ? 4.00 : 3.75;
			this._grantSkillShield(u, (u.maxHp * 0.10 + apR * u.ap) * scale);
			u.maulerCleaveReady = true;
			this._pushEvent({ type: 'skillFx', fx: 'mauler', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#eab308', theme: 'sand' });
		} else if (u.champId === 'desert_scorpion') {
			const mainDmg = (u.star >= 3 ? 9.00 : u.star === 2 ? 3.00 : 2.00) * u.ad * scale;
			const poolDmg = (u.star >= 3 ? 40.00 : u.star === 2 ? 8.75 : 5.75) * u.ad * scale;
			primaryDmg = mainDmg + poolDmg;
			this._pushEvent({ type: 'skillFx', fx: 'desert_scorpion', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#4ade80', theme: 'poison' });
			this._dealDamage(u, target, mainDmg, false, false, allies, enemies, true);
			const group = enemies.filter((e) => e.alive && distTiles(target.x, target.z, e.x, e.z) <= 2.5);
			if (group.length > 0) {
				const split = poolDmg / group.length;
				for (const e of group) this._dealDamage(u, e, split, false, false, allies, enemies, true);
			}
		} else if (u.champId === 'dragonfly') {
			this._heal(u, (u.star >= 3 ? 2.10 : u.star === 2 ? 1.80 : 1.60) * u.ap * scale);
			const rLim = 2.5 + Math.max(0, u.castCount - 1);
			const prey = enemies.filter((e) => e.alive && distTiles(u.x, u.z, e.x, e.z) <= rLim).sort((a, b) => a.hp - b.hp)[0] || target;
			const ox = u.x, oz = u.z;
			this._snapUnitNear(u, prey.row, prey.col, u.isHome ? 1 : -1);
			this._pushEvent({ type: 'skillFx', fx: 'dragonfly', x1: ox, z1: oz, x2: prey.x, z2: prey.z, color: '#38bdf8', theme: 'sonic' });
			const first = 2.50 * u.ad * scale;
			const follow = 1.80 * u.ad * scale;
			primaryDmg = first + follow * 2;
			this._dealDamage(u, prey, first, false, false, allies, enemies, true);
			for (let s = 0; s < 2 && prey.alive; s++) {
				this._dealDamage(u, prey, follow, false, false, allies, enemies, true);
			}
		} else if (u.champId === 'capybara') {
			u.capybaraDanceSec = 3;
			const apR = u.star >= 3 ? 4.50 : u.star === 2 ? 2.80 : 2.00;
			u.capybaraPerSec = ((u.maxHp * 0.12 + apR * u.ap) * scale) / 3;
			this._pushEvent({ type: 'skillFx', fx: 'capybara', x1: u.x, z1: u.z, x2: u.x, z2: u.z, color: '#fb923c', theme: 'water' });
		} else if (u.champId === 'tiger') {
			const apR = u.star >= 3 ? 1.70 : u.star === 2 ? 1.05 : 0.70;
			const baseTot = (5.00 * u.ad + apR * u.ap) * scale * (u.isAlphaWildlife ? 1.25 : 1);
			primaryDmg = baseTot;
			let mult = 1.0;
			let prevTarget = null;
			for (let c = 0; c < 4; c++) {
				const cand = enemies
					.filter((e) => e.alive && e !== prevTarget && distTiles(u.x, u.z, e.x, e.z) <= 4.5)
					.sort((a, b) => a.itemIds.length - b.itemIds.length || a.hp - b.hp)[0] || (c === 0 ? target : null);
				if (!cand || !cand.alive) break;
				const ox = u.x, oz = u.z;
				this._snapUnitNear(u, cand.row, cand.col, u.isHome ? 1 : -1);
				this._pushEvent({ type: 'skillFx', fx: 'tiger', x1: ox, z1: oz, x2: cand.x, z2: cand.z, color: '#f59e0b', theme: 'blood' });
				const hitDmg = (baseTot * mult) / 3;
				for (let s = 0; s < 3 && cand.alive; s++) {
					this._dealDamage(u, cand, hitDmg, false, false, allies, enemies, true);
				}
				if (cand.alive) break;
				prevTarget = cand;
				mult *= 0.70;
			}
		} else if (u.champId === 'entity303') {
			const dmg = (u.star >= 3 ? 7.20 : u.star === 2 ? 4.40 : 2.90) * u.ap * scale;
			primaryDmg = dmg;
			const centers = [target, ...enemies.filter((e) => e !== target && e.alive).sort((a, b) => distTiles(u.x, u.z, a.x, a.z) - distTiles(u.x, u.z, b.x, b.z)).slice(0, 2)];
			for (const c of centers) {
				if (!c) continue;
				this._pushEvent({ type: 'skillFx', fx: 'entity303', x1: u.x, z1: u.z, x2: c.x, z2: c.z, color: '#ef4444', theme: 'fire' });
				for (const e of enemies) {
					if (e.alive && distTiles(c.x, c.z, e.x, e.z) <= 2.05) {
						e.entity303BurnSec = Math.max(e.entity303BurnSec || 0, 4);
						e.entity303BurnSource = u;
						e.stunSec = Math.max(e.stunSec, 1.25);
						this._dealDamage(u, e, dmg, true, false, allies, enemies, true);
					}
				}
			}
		} else if (u.champId === 'golden_eden') {
			const c = this._findDensestEnemyCenter(enemies, 2.2) || target;
			const base = u.star >= 3 ? 250 : u.star === 2 ? 200 : 150;
			const costScale = 2.0;
			const pof = 1 + 0.15 * allies.filter((a) => a.alive).length;
			const dmg = base * (u.ap / 100) * costScale * pof * scale;
			primaryDmg = dmg;
			this._pushEvent({ type: 'skillFx', fx: 'golden_eden', x1: u.x, z1: u.z, x2: c.x, z2: c.z, color: '#fde047', theme: 'gold' });
			for (const e of enemies) {
				if (e.alive && distTiles(c.x, c.z, e.x, e.z) <= 2.25) {
					this._dealDamage(u, e, dmg, true, false, allies, enemies, true);
				}
			}
			// --- Signature 4-Cost Skills matching Java CombatEngine ---
		} else if (u.champId === 'ravager') {
			this._grantSkillShield(u, (u.star >= 3 ? 20.00 : u.star === 2 ? 8.50 : 7.00) * u.ap * scale);
			u.ravagerPetrifySec = 4;
			u.ravagerBlastPending = true;
			const resR = u.star >= 3 ? 9.99 : u.star === 2 ? 0.45 : 0.30;
			const apR = u.star >= 3 ? 20.00 : u.star === 2 ? 0.60 : 0.40;
			u.ravagerBlastDmg = (resR * (u.armor + u.mr) + apR * u.ap) * scale;
			primaryDmg = u.ravagerBlastDmg;
			this._pushEvent({ type: 'skillFx', fx: 'ravager', x1: u.x, z1: u.z, x2: u.x, z2: u.z, color: '#eab308', theme: 'sand' });
		} else if (u.champId === 'piglin_brute') {
			u.piglinGoldSec = 5;
			this._pushEvent({ type: 'skillFx', fx: 'piglin_brute', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#f5c451', theme: 'gold' });
		} else if (u.champId === 'zoglin') {
			u.zoglinFortifySec = 4;
			const res = u.star >= 3 ? 1000 : u.star === 2 ? 160 : 130;
			u.armor += res;
			u.mr += res;
			u.zoglinResBonus = res;
			u.zoglinEndDmg = (u.star >= 3 ? 18.00 : u.star === 2 ? 1.50 : 1.00) * u.ap * scale;
			u.zoglinEndShield = (u.star >= 3 ? 20.00 : u.star === 2 ? 2.00 : 1.60) * u.ap * scale;
			primaryDmg = u.zoglinEndDmg;
			this._pushEvent({ type: 'skillFx', fx: 'zoglin', x1: u.x, z1: u.z, x2: u.x, z2: u.z, color: '#f97316', theme: 'fire' });
		} else if (u.champId === 'slime') {
			const dmg = (u.star >= 3 ? 12.00 : u.star === 2 ? 1.80 : 1.20) * u.ap * scale;
			const healRatio = u.star >= 3 ? 8.00 : u.star === 2 ? 1.40 : 1.00;
			primaryDmg = dmg;
			for (let b = 0; b < 3; b++) {
				const c = (b === 0 ? target : enemies.filter((e) => e.alive).sort((a, d) => distTiles(u.x, u.z, a.x, a.z) - distTiles(u.x, u.z, d.x, d.z))[0]) || target;
				if (!c || !c.alive) break;
				this._pushEvent({ type: 'skillFx', fx: 'slime', x1: u.x, z1: u.z, x2: c.x, z2: c.z, color: '#4ade80', theme: 'poison' });
				let totalHit = 0;
				for (const e of enemies) {
					if (e.alive && distTiles(c.x, c.z, e.x, e.z) <= 1.85) {
						e.stunSec = Math.max(e.stunSec, 1.0);
						const before = e.hp + e.shield;
						this._dealDamage(u, e, dmg, true, false, allies, enemies, true);
						totalHit += Math.max(0, before - (e.hp + e.shield));
					}
				}
				this._heal(u, totalHit * healRatio);
			}
		} else if (u.champId === 'snow_golem') {
			const count = u.snowGolemBalls;
			const per = (u.star >= 3 ? 1.80 : u.star === 2 ? 0.70 : 0.45) * u.ap * scale;
			primaryDmg = per * count;
			this._pushEvent({ type: 'skillFx', fx: 'snow_golem', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#ffffff', theme: 'frost' });
			for (let s = 0; s < count; s++) {
				const cur = target.alive ? target : this._findBestTarget(u, enemies);
				if (!cur) break;
				this._dealDamage(u, cur, per, true, false, allies, enemies, true);
			}
			u.snowGolemBalls++;
		} else if (u.champId === 'weaponsmith') {
			u.weaponsmithFurySec = 5;
			u.stunSec = 0;
			this._pushEvent({ type: 'skillFx', fx: 'weaponsmith', x1: u.x, z1: u.z, x2: u.x, z2: u.z, color: '#f5c451', theme: 'gold' });
		} else if (u.champId === 'vex') {
			const dx = target.x - u.x, dz = target.z - u.z;
			const len = Math.max(0.01, Math.hypot(dx, dz));
			const nx = dx / len, nz = dz / len;
			const endX = Math.max(0.3, Math.min(COLS - 0.3, u.x + nx * 3.5));
			const endZ = Math.max(0.3, Math.min(TOTAL_ROWS - 0.3, u.z + nz * 3.5));
			this._pushEvent({ type: 'skillFx', fx: 'vex', x1: u.x, z1: u.z, x2: endX, z2: endZ, color: '#c084fc', theme: 'void' });
			const hitList = enemies.filter((e) => {
				if (!e.alive) return false;
				const ex = e.x - u.x, ez = e.z - u.z;
				const proj = ex * nx + ez * nz;
				return proj >= -0.3 && proj <= 3.6 && Math.abs(ex * nz - ez * nx) <= 0.95;
			});
			if (hitList.length === 0 && target.alive) hitList.push(target);
			const mixR = u.star >= 3 ? 1.15 : u.star === 2 ? 0.45 : 0.30;
			const splitTot = (u.star >= 3 ? 4.20 : u.star === 2 ? 2.05 : 1.35) * u.ap * scale;
			const perMix = mixR * (u.ad + u.ap) * scale;
			const perSplit = splitTot / Math.max(1, hitList.length);
			primaryDmg = perMix * 2 + splitTot;
			for (const e of hitList) {
				this._applyKnockup(e, u, 1, 1.5, 'void');
				this._dealDamage(u, e, perMix, false, false, allies, enemies, true);
				if (e.alive) this._dealDamage(u, e, perMix + perSplit, true, false, allies, enemies, true);
			}
		} else if (u.champId === 'allay') {
			const count = 15 + 5 * Math.max(0, u.castCount - 1);
			const per = (u.star >= 3 ? 1.50 : u.star === 2 ? 0.42 : 0.28) * u.ap * scale;
			primaryDmg = per * count;
			this._pushEvent({ type: 'skillFx', fx: 'allay', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#38bdf8', theme: 'note' });
			let group = enemies.filter((e) => e.alive && distTiles(target.x, target.z, e.x, e.z) <= 2.55);
			if (group.length === 0 && target.alive) group = [target];
			for (let i = 0; i < count; i++) {
				group = group.filter((e) => e.alive);
				if (group.length === 0) {
					const fallback = this._findBestTarget(u, enemies);
					if (!fallback) break;
					group = [fallback];
				}
				const c = group[i % group.length];
				this._dealDamage(u, c, per, true, false, allies, enemies, true);
			}
		} else if (u.champId === 'enderman') {
			if (!u.endermanEnraged) {
				u.endermanEnraged = true;
				u.critChance += 0.30;
				const near = enemies.filter((e) => e.alive && distTiles(u.x, u.z, e.x, e.z) <= 1.85);
				const list = near.length > 0 ? near : [target];
				const dmg = (u.star >= 3 ? 10.00 : 4.00) * u.ad * (list.length === 1 ? 2 : 1) * scale;
				primaryDmg = dmg;
				this._pushEvent({ type: 'skillFx', fx: 'enderman_rage', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#a855f7', theme: 'void' });
				for (const e of list) {
					if (e.alive) this._dealDamage(u, e, dmg, false, false, allies, enemies, true);
				}
			} else {
				const dx = target.x - u.x, dz = target.z - u.z;
				const len = Math.max(0.01, Math.hypot(dx, dz));
				const nx = dx / len, nz = dz / len;
				const endX = Math.max(0.3, Math.min(COLS - 0.3, u.x + nx * 4.5));
				const endZ = Math.max(0.3, Math.min(TOTAL_ROWS - 0.3, u.z + nz * 4.5));
				this._pushEvent({ type: 'skillFx', fx: 'enderman', x1: u.x, z1: u.z, x2: endX, z2: endZ, color: '#e879f9', theme: 'void' });
				const hitList = enemies.filter((e) => {
					if (!e.alive) return false;
					const ex = e.x - u.x, ez = e.z - u.z;
					const proj = ex * nx + ez * nz;
					return proj >= -0.3 && proj <= 4.6 && Math.abs(ex * nz - ez * nx) <= 0.95;
				});
				if (hitList.length === 0 && target.alive) hitList.push(target);
				const adR = u.star >= 3 ? 6.00 : 2.40;
				const apR = u.star >= 3 ? 1.35 : u.star === 2 ? 0.45 : 0.30;
				const dmg = (adR * u.ad + apR * u.ap) * (hitList.length === 1 ? 2 : 1) * scale;
				primaryDmg = dmg;
				for (const e of hitList) this._dealDamage(u, e, dmg, false, false, allies, enemies, true);
			}
		} else if (u.champId === 'creeper_4') {
			const adR = u.star >= 3 ? 7.50 : 3.75;
			const apR = u.star >= 3 ? 1.20 : u.star === 2 ? 0.40 : 0.25;
			const dmg = (adR * u.ad + apR * u.ap) * scale;
			primaryDmg = dmg;
			const far4 = enemies.filter((e) => e.alive).sort((a, b) => distTiles(u.x, u.z, b.x, b.z) - distTiles(u.x, u.z, a.x, a.z)).slice(0, 4);
			for (const e of far4) {
				this._pushEvent({ type: 'skillFx', fx: 'creeper_4', x1: u.x, z1: u.z, x2: e.x, z2: e.z, color: '#22c55e', theme: 'explosion' });
				this._dealDamage(u, e, dmg, false, false, allies, enemies, true);
			}
		} else if (u.champId === 'axolotl') {
			const pR = u.star >= 3 ? 8.50 : u.star === 2 ? 3.90 : 2.60;
			const sR = u.star >= 3 ? 4.00 : u.star === 2 ? 1.85 : 1.25;
			const decay = u.star >= 3 ? 0.10 : 0.20;
			let mult = 1.0;
			primaryDmg = pR * u.ap * scale;
			for (let r = 0; r < 6; r++) {
				const c = this._findDensestEnemyCenter(enemies, 1.85);
				if (!c) break;
				const cluster = enemies.filter((e) => e.alive && distTiles(c.x, c.z, e.x, e.z) <= 1.85);
				const primary = [...cluster].sort((a, b) => a.hp - b.hp)[0] || c;
				const ox = u.x, oz = u.z;
				this._snapUnitNear(u, primary.row, primary.col, u.isHome ? 1 : -1);
				this._pushEvent({ type: 'skillFx', fx: 'axolotl', x1: ox, z1: oz, x2: primary.x, z2: primary.z, color: '#f472b6', theme: 'water' });
				this._dealDamage(u, primary, pR * u.ap * mult * scale, true, false, allies, enemies, true);
				for (const e of cluster) {
					if (e !== primary && e.alive) {
						this._dealDamage(u, e, sR * u.ap * mult * scale, true, false, allies, enemies, true);
					}
				}
				if (primary.alive) break;
				mult = Math.max(0.2, mult - decay);
			}
		} else if (u.champId === 'nautilus') {
			u.nautilusBuffSec = 4;
			u.nautilusHotPerSec = (u.star >= 3 ? 5.00 : u.star === 2 ? 0.80 : 0.15) * u.ap * scale;
			this._pushEvent({ type: 'skillFx', fx: u.zombieNautilusForm ? 'zombie_nautilus' : 'nautilus', x1: u.x, z1: u.z, x2: u.x, z2: u.z, color: u.zombieNautilusForm ? '#4ade80' : '#38bdf8', theme: u.zombieNautilusForm ? 'poison' : 'water' });
		} else if (u.champId === 'barnacle') {
			const c = this._findDensestEnemyCenter(enemies, 2.1) || target;
			const stunD = u.star >= 3 ? 8.0 : u.star === 2 ? 2.0 : 1.75;
			const dmg = (u.star >= 3 ? 12.00 : u.star === 2 ? 2.25 : 1.50) * u.ap * scale;
			primaryDmg = dmg;
			this._pushEvent({ type: 'skillFx', fx: 'barnacle', x1: u.x, z1: u.z, x2: c.x, z2: c.z, color: '#0ea5e9', theme: 'water' });
			let totDealt = 0;
			for (const e of enemies) {
				if (e.alive && distTiles(c.x, c.z, e.x, e.z) <= 2.1) {
					e.stunSec = Math.max(e.stunSec, stunD);
					const before = e.hp + e.shield;
					this._dealDamage(u, e, dmg, true, false, allies, enemies, true);
					totDealt += Math.max(0, before - (e.hp + e.shield));
				}
			}
			const baseH = u.star >= 3 ? 600 : u.star === 2 ? 300 : 250;
			this._heal(u, baseH + totDealt * 0.50);
		} else if (u.champId === 'great_white_shark') {
			const prey = enemies.filter((e) => e.alive && distTiles(u.x, u.z, e.x, e.z) <= 2.55).sort((a, b) => a.hp - b.hp)[0] || target;
			const ox = u.x, oz = u.z;
			this._snapUnitNear(u, prey.row, prey.col, u.isHome ? 1 : -1);
			this._pushEvent({ type: 'skillFx', fx: 'great_white_shark', x1: ox, z1: oz, x2: prey.x, z2: prey.z, color: '#38bdf8', theme: 'water' });
			const dashDmg = (u.star >= 3 ? 3.60 : u.star === 2 ? 1.20 : 0.80) * u.ad * scale;
			for (const e of enemies) {
				if (e.alive && (e === prey || distTiles((ox + u.x) / 2, (oz + u.z) / 2, e.x, e.z) <= 1.4)) {
					this._dealDamage(u, e, dashDmg, false, false, allies, enemies, true);
				}
			}
			const slashes = 4 + Math.max(0, u.castCount - 1);
			const sDmg = ((u.star >= 3 ? 5.50 : u.star === 2 ? 0.75 : 0.50) * u.ad + (u.star >= 3 ? 0.50 : u.star === 2 ? 0.10 : 0.05) * u.ap) * scale;
			primaryDmg = dashDmg + sDmg * slashes;
			for (let s = 0; s < slashes; s++) {
				const cur = prey.alive ? prey : this._findBestTarget(u, enemies);
				if (!cur) break;
				this._dealDamage(u, cur, sDmg, false, false, allies, enemies, true);
			}
		} else if (u.champId === 'lion') {
			const alphaMult = u.isAlphaWildlife ? 1.25 : 1;
			this._grantSkillShield(u, (u.star >= 3 ? 12.00 : u.star === 2 ? 3.25 : 2.80) * u.ap * scale * alphaMult);
			if (target.alive) this._applyKnockup(target, u, 1, 1.5, 'gold');
			const slamDmg = (u.star >= 3 ? 12.00 : 6.00) * u.ad * scale * alphaMult;
			const waveDmg = (u.star >= 3 ? 5.00 : 1.80) * u.ad * scale * alphaMult;
			primaryDmg = slamDmg;
			this._dealDamage(u, target, slamDmg, false, false, allies, enemies, true);
			const dx = target.x - u.x, dz = target.z - u.z;
			const len = Math.max(0.01, Math.hypot(dx, dz));
			const nx = dx / len, nz = dz / len;
			const endX = Math.max(0.3, Math.min(COLS - 0.3, u.x + nx * 6.0));
			const endZ = Math.max(0.3, Math.min(TOTAL_ROWS - 0.3, u.z + nz * 6.0));
			this._pushEvent({ type: 'skillFx', fx: 'lion', x1: u.x, z1: u.z, x2: endX, z2: endZ, color: '#f5c451', theme: 'gold' });
			for (const e of enemies) {
				if (e !== target && e.alive) {
					const ex = e.x - u.x, ez = e.z - u.z;
					const proj = ex * nx + ez * nz;
					if (proj >= 0 && proj <= 6.2 && Math.abs(ex * nz - ez * nx) <= 1.0) {
						this._applyKnockup(e, u, 1, 0.75, 'gold');
						this._dealDamage(u, e, waveDmg, false, false, allies, enemies, true);
					}
				}
			}
		} else if (u.champId === 'komodo_dragon') {
			const count = u.star >= 3 ? 24 : 12;
			const per = (u.star >= 3 ? 1.99 : u.star === 2 ? 0.84 : 0.56) * u.ap * scale;
			primaryDmg = per * count;
			this._pushEvent({ type: 'skillFx', fx: 'komodo_dragon', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#4ade80', theme: 'sand' });
			let pool = enemies.filter((e) => e.alive && distTiles(target.x, target.z, e.x, e.z) <= 2.2);
			if (pool.length === 0 && target.alive) pool = [target];
			for (let b = 0; b < count; b++) {
				pool = pool.filter((e) => e.alive);
				if (pool.length === 0) {
					const fb = this._findBestTarget(u, enemies);
					if (!fb) break;
					pool = [fb];
				}
				const c = pool[b % pool.length];
				const critHit = Math.random() < u.critChance ? u.critDamage : 1.0;
				this._dealDamage(u, c, per * critHit, true, false, allies, enemies, true);
			}
		} else if (u.champId === 'vulture') {
			u.vultureEmpowerLeft += 2;
			this._pushEvent({ type: 'skillFx', fx: 'vulture', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#fb7185', theme: 'blood' });
		} else if (u.champId === 'iron_golem') {
			const dmg = (u.star >= 3 ? 2.10 : 2.00) * u.ad * scale;
			primaryDmg = dmg;
			this._pushEvent({ type: 'skillFx', fx: 'iron_golem', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#f5c451', theme: 'gold' });
			let totDealt = 0;
			for (const e of enemies) {
				if (e.alive && distTiles(u.x, u.z, e.x, e.z) <= 2.55) {
					const before = e.hp + e.shield;
					this._dealDamage(u, e, dmg, false, false, allies, enemies, true);
					totDealt += Math.max(0, before - (e.hp + e.shield));
				}
			}
			if (u.star >= 2 && totDealt > 0) this._heal(u, totDealt * 0.15);
			if (u.star >= 3) u.golemInfernalSec = 4;
		} else if (u.champId === 'meow') {
			const inRange = enemies.filter((e) => e.alive && distTiles(u.x, u.z, e.x, e.z) <= 2.55);
			const spot = this._findDensestEnemyCenter(inRange.length > 0 ? inRange : enemies, 2.0) || target;
			const ox = u.x, oz = u.z;
			this._snapUnitNear(u, spot.row, spot.col, u.isHome ? 1 : -1);
			this._pushEvent({ type: 'skillFx', fx: 'meow', x1: ox, z1: oz, x2: u.x, z2: u.z, color: '#67e8f9', theme: 'frost' });
			const healAmt = (u.star >= 3 ? 3.00 : u.star === 2 ? 2.50 : 2.00) * u.ap * scale;
			const missing = Math.max(0, u.maxHp - u.hp);
			this._heal(u, Math.min(missing, healAmt));
			if (healAmt > missing) this._grantSkillShield(u, healAmt - missing);
			const innerDmg = (u.star >= 3 ? 4.20 : u.star === 2 ? 2.60 : 1.75) * u.ap * scale;
			const outerDmg = (u.star >= 3 ? 2.40 : u.star === 2 ? 1.50 : 1.00) * u.ap * scale;
			primaryDmg = innerDmg;
			for (const e of enemies) {
				if (!e.alive) continue;
				const dist = distTiles(u.x, u.z, e.x, e.z);
				if (dist <= 1.25) this._dealDamage(u, e, innerDmg, true, false, allies, enemies, true);
				else if (dist <= 2.25) this._dealDamage(u, e, outerDmg, true, false, allies, enemies, true);
			}
			if (u.castCount % 2 === 0) {
				const snowDmg = 1.20 * u.ap * scale;
				this._pushEvent({ type: 'ring', x: u.x, z: u.z, radius: 3.4, color: '#bae6fd', theme: 'frost' });
				for (const e of enemies) {
					if (e.alive && !e.isCoral) {
						e.chillSec = Math.max(e.chillSec, 3);
						if (distTiles(u.x, u.z, e.x, e.z) <= 3.2) {
							this._dealDamage(u, e, snowDmg, true, false, allies, enemies, true);
						}
					}
				}
				const teamHotPerSec = ((u.star >= 3 ? 2.50 : u.star === 2 ? 2.00 : 1.50) * u.ap * scale) / 3;
				for (const a of allies) {
					if (a.alive && !a.isCoral) {
						a.meowHotSec = Math.max(a.meowHotSec, 3);
						a.meowHotPerSec = Math.max(a.meowHotPerSec, teamHotPerSec);
					}
				}
			}
			// --- Signature 5-Cost, 6-Cost, 7-Cost & Special Skills matching Java CombatEngine ---
		} else if (u.champId === 'illusioner') {
			u.illusionerCloneCount = u.star >= 3 ? 20 : 4;
			u.illusionerCloneAttacksLeft = 4;
			u.illusionerCloneDmg = (u.star >= 3 ? 9.99 : u.star === 2 ? 1.20 : 0.80) * u.ap * scale;
			this._pushEvent({ type: 'illusionClones', unitId: u.id, x: u.x, z: u.z, count: u.illusionerCloneCount, attacks: 4, theme: 'void' });
			this._pushEvent({ type: 'skillFx', fx: 'illusioner', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#c084fc', theme: 'void' });
			const asBoost = 0.15 + (u.star >= 3 ? 9.99 : u.star === 2 ? 0.60 : 0.40) * (u.ap / 100);
			for (const a of allies) {
				if (a.alive) {
					a.illusionerAsBuffSec = 4;
					a.illusionerAsBuffPct = Math.max(a.illusionerAsBuffPct, asBoost);
					if (a !== u) this._pushEvent({ type: 'allyBeam', x1: u.x, z1: u.z, x2: a.x, z2: a.z, color: '#c084fc' });
				}
			}
			primaryDmg = u.illusionerCloneDmg * u.illusionerCloneCount;
		} else if (u.champId === 'magma_cube') {
			const dmg = ((u.star >= 3 ? 10.00 : u.star === 2 ? 1.75 : 1.15) * u.ap + (u.star >= 3 ? 0.50 : 0.08) * u.maxHp) * scale;
			const healAmt = (u.star >= 3 ? 20.00 : u.star === 2 ? 1.00 : 0.80) * u.ap * scale;
			primaryDmg = dmg * 3;
			const near3 = enemies.filter((e) => e.alive).sort((a, b) => distTiles(u.x, u.z, a.x, a.z) - distTiles(u.x, u.z, b.x, b.z)).slice(0, 3);
			for (let b = 0; b < 3; b++) {
				const c = near3.length > 0 ? near3[b % near3.length] : this._findBestTarget(u, enemies);
				if (!c || !c.alive) break;
				this._pushEvent({ type: 'skillFx', fx: 'magma_cube', x1: u.x, z1: u.z, x2: c.x, z2: c.z, color: '#f97316', theme: 'fire' });
				this._dealDamage(u, c, dmg, true, false, allies, enemies, true);
				if (c.alive) c.stunSec = Math.max(c.stunSec, 1.0);
				this._heal(u, healAmt);
			}
		} else if (u.champId === 'ghast') {
			const clump = this._findDensestEnemyCenter(enemies, 2.2) || target;
			const dmg = (u.star >= 3 ? 50.00 : u.star === 2 ? 7.50 : 5.00) * u.ap * scale;
			primaryDmg = dmg;
			this._pushEvent({ type: 'skillFx', fx: 'ghast', x1: u.x, z1: u.z, x2: clump.x, z2: clump.z, color: '#f97316', theme: 'fire' });
			for (const e of enemies) {
				if (e.alive && distTiles(clump.x, clump.z, e.x, e.z) <= 2.25) {
					this._dealDamage(u, e, dmg, true, false, allies, enemies, true);
				}
			}
			u.ghastBarrageSec = 10;
		} else if (u.champId === 'elder_guardian') {
			const totalDmg = (u.star >= 3 ? 10.00 : u.star === 2 ? 11.25 : 7.50) * u.ap * scale;
			u.elderLaserTargetId = target.id;
			u.elderLaserSec = 3;
			u.elderLaserTrueDps = totalDmg / 3;
			u.elderLaserMrDrainPerSec = u.star >= 3 ? 100 : u.star === 2 ? 30 : 15;
			primaryDmg = totalDmg;
			this._pushEvent({ type: 'skillFx', fx: 'elder_guardian', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#38bdf8', theme: 'water' });
		} else if (u.champId === 'creaking') {
			const cluster = this._findDensestEnemyCenter(enemies, 2.5) || target;
			const ox = u.x, oz = u.z;
			this._snapUnitNear(u, cluster.row, cluster.col, u.isHome ? 1 : -1);
			this._pushEvent({ type: 'skillFx', fx: 'creaking', x1: ox, z1: oz, x2: u.x, z2: u.z, color: '#eab308', theme: 'sand' });
			const sh = (u.star >= 3 ? 20.00 : u.star === 2 ? 6.00 : 5.00) * u.ap * scale;
			for (const a of allies) {
				if (a.alive && distTiles(u.x, u.z, a.x, a.z) <= 2.55) {
					a.shield += sh;
					if (a !== u) this._pushEvent({ type: 'allyBeam', x1: u.x, z1: u.z, x2: a.x, z2: a.z, color: '#eab308' });
				}
			}
			const dmg = (u.mr * (u.star >= 3 ? 50.00 : u.star === 2 ? 5.25 : 3.50) + u.armor * (u.star >= 3 ? 10.00 : u.star === 2 ? 2.25 : 1.50)) * scale;
			primaryDmg = dmg;
			for (const e of enemies) {
				if (e.alive && distTiles(u.x, u.z, e.x, e.z) <= 2.55) {
					this._dealDamage(u, e, dmg, true, false, allies, enemies, true);
				}
			}
		} else if (u.champId === 'sniffer') {
			const baseSlam = (u.maxHp * 0.02 + u.ad * (u.star >= 3 ? 4.20 : u.star === 2 ? 1.80 : 1.25)) * scale;
			primaryDmg = baseSlam;
			this._pushEvent({ type: 'skillFx', fx: 'sniffer', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#eab308', theme: 'sand' });
			for (const e of enemies) {
				if (!e.alive) continue;
				const dist = distTiles(u.x, u.z, e.x, e.z);
				const falloff = Math.max(0.40, 1.0 - 0.15 * dist);
				this._dealDamage(u, e, baseSlam * falloff, false, false, allies, enemies, true);
				if (e.alive && !e.snifferHitBySlam) {
					e.snifferHitBySlam = true;
					this._applyKnockup(e, u, 1, 1.75, 'sand');
				}
			}
			const rocks = u.star >= 3 ? 24 : 10;
			const rockDmg = (u.ad * (u.star >= 3 ? 4.50 : u.star === 2 ? 2.05 : 1.35) + u.ap * (u.star >= 3 ? 0.60 : u.star === 2 ? 0.30 : 0.20)) * scale;
			for (let rk = 0; rk < rocks; rk++) {
				const live = enemies.filter((e) => e.alive);
				if (live.length === 0) break;
				const hit = live[Math.floor(Math.random() * live.length)];
				this._dealDamage(u, hit, rockDmg, false, false, allies, enemies, true);
			}
		} else if (u.champId === 'warden') {
			const cluster = this._findDensestEnemyCenter(enemies, 2.5) || target;
			const ox = u.x, oz = u.z;
			this._snapUnitNear(u, cluster.row, cluster.col, u.isHome ? 1 : -1);
			this._pushEvent({ type: 'skillFx', fx: 'warden', x1: ox, z1: oz, x2: u.x, z2: u.z, color: '#2dd4bf', theme: 'sonic' });
			const fearDur = u.star >= 3 ? 5.0 : 1.0;
			for (const e of enemies) {
				if (e.alive && distTiles(u.x, u.z, e.x, e.z) <= 2.55) {
					e.stunSec = Math.max(e.stunSec, fearDur);
				}
			}
			u.wardenDrainSec = u.star >= 3 ? 30 : 5;
			u.wardenDrainDps = (u.star >= 3 ? 7.50 : u.star === 2 ? 1.25 : 0.85) * u.ap * scale;
			primaryDmg = u.wardenDrainDps * u.wardenDrainSec;
		} else if (u.champId === 'creeper_5') {
			const mDmg = (u.star >= 3 ? 40.00 : u.star === 2 ? 6.75 : 4.50) * u.ap * scale;
			primaryDmg = mDmg * 5;
			const aliveAll = enemies.filter((e) => e.alive);
			if (aliveAll.length === 1) {
				const sole = aliveAll[0];
				this._pushEvent({ type: 'skillFx', fx: 'creeper_5', x1: u.x, z1: u.z, x2: sole.x, z2: sole.z, color: '#22c55e', theme: 'explosion' });
				for (let m = 0; m < 5; m++) {
					if (!sole.alive) {
						u.mana = Math.min(u.effectiveMaxMana(), u.mana + 20);
						continue;
					}
					sole.woundSec = Math.max(sole.woundSec, 5);
					sole.burnSec = Math.max(sole.burnSec, 5);
					this._dealDamage(u, sole, mDmg, true, false, allies, enemies, true);
				}
			} else {
				const rowE = aliveAll.filter((e) => Math.abs(Math.round(e.z) - Math.round(target.z)) <= 1.2);
				const hits = Math.min(5, rowE.length);
				for (let m = 0; m < hits; m++) {
					const e = rowE[m];
					e.woundSec = Math.max(e.woundSec, 5);
					e.burnSec = Math.max(e.burnSec, 5);
					this._pushEvent({ type: 'skillFx', fx: 'creeper_5', x1: u.x, z1: u.z, x2: e.x, z2: e.z, color: '#22c55e', theme: 'explosion' });
					this._dealDamage(u, e, mDmg, true, false, allies, enemies, true);
				}
				const misses = 5 - hits;
				if (misses > 0) u.mana = Math.min(u.effectiveMaxMana(), u.mana + 20 * misses);
			}
		} else if (u.champId === 'blaze_breeze') {
			if (u.isBreezeForm) {
				this._grantSkillShield(u, (u.star >= 3 ? 213.37 : u.star === 2 ? 10.00 : 7.00) * u.ap * scale);
				const mainDmg = u.ad * (u.star >= 3 ? 54.00 : u.star === 2 ? 7.80 : 5.20) * scale;
				const waveDmg = u.ad * (u.star >= 3 ? 27.00 : u.star === 2 ? 3.12 : 2.08) * scale;
				primaryDmg = mainDmg;
				this._dealDamage(u, target, mainDmg, false, false, allies, enemies, true);
				const dx = target.x - u.x, dz = target.z - u.z;
				const len = Math.max(0.01, Math.hypot(dx, dz));
				const nx = dx / len, nz = dz / len;
				const endX = Math.max(0.3, Math.min(COLS - 0.3, u.x + nx * 6.0));
				const endZ = Math.max(0.3, Math.min(TOTAL_ROWS - 0.3, u.z + nz * 6.0));
				this._pushEvent({ type: 'skillFx', fx: 'breeze', x1: u.x, z1: u.z, x2: endX, z2: endZ, color: '#2dd4bf', theme: 'sonic' });
				const wave = enemies.filter((e) => {
					if (!e.alive) return false;
					const ex = e.x - u.x, ez = e.z - u.z;
					const proj = ex * nx + ez * nz;
					return proj >= -0.3 && proj <= 6.2 && Math.abs(ex * nz - ez * nx) <= 1.2;
				});
				for (const e of wave) this._dealDamage(u, e, waveDmg, false, false, allies, enemies, true);
				if (wave.length <= 2) u.mana = Math.min(u.effectiveMaxMana(), u.mana + 30);
			} else {
				const blasts = u.star >= 3 ? 99 : 10;
				const maxTgt = u.star >= 3 ? 10 : 4;
				const bDmg = (u.star >= 3 ? 25.00 : u.star === 2 ? 6.50 : 3.90) * u.ap * scale;
				primaryDmg = bDmg * blasts;
				this._pushEvent({ type: 'skillFx', fx: 'blaze', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#f97316', theme: 'fire' });
				const closest = enemies.filter((e) => e.alive).sort((a, b) => distTiles(u.x, u.z, a.x, a.z) - distTiles(u.x, u.z, b.x, b.z)).slice(0, maxTgt);
				for (let f = 0; f < blasts && closest.length > 0; f++) {
					let e = closest[Math.floor(Math.random() * closest.length)];
					if (!e.alive) e = closest.find((x) => x.alive);
					if (!e) break;
					this._dealDamage(u, e, bDmg, true, false, allies, enemies, true);
				}
			}
		} else if (u.champId === 'wandering_trader') {
			const bonusAsPct = Math.max(0, (this._effectiveAs(u) / Math.max(0.1, u.def.as) - 1) * 100);
			const emeralds = 21 + Math.floor(bonusAsPct / 25);
			const eDmg = (u.star >= 3 ? 2.50 : u.star === 2 ? 0.65 : 0.40) * u.ap * scale;
			primaryDmg = eDmg * emeralds;
			this._pushEvent({ type: 'skillFx', fx: 'wandering_trader', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#4ade80', theme: 'holy' });
			const pool = [];
			if (target.alive) pool.push(target);
			for (const e of enemies.filter((x) => x !== target && x.alive).sort((a, b) => distTiles(u.x, u.z, a.x, a.z) - distTiles(u.x, u.z, b.x, b.z)).slice(0, 3)) {
				pool.push(e);
			}
			for (let k = 0; k < emeralds && pool.length > 0; k++) {
				let v = pool[k % pool.length];
				if (!v || !v.alive) v = pool.find((x) => x.alive) || this._findBestTarget(u, enemies);
				if (!v) break;
				v.mr = Math.max(0, v.mr - 1);
				this._dealDamage(u, v, eDmg, true, false, allies, enemies, true);
			}
		} else if (u.champId === 'frog') {
			if (u.frogVariant === 'temperate') {
				const sh = (u.star >= 3 ? 33.33 : u.star === 2 ? 5.50 : 3.50) * u.ap * scale;
				this._pushEvent({ type: 'skillFx', fx: 'frog_green', x1: u.x, z1: u.z, x2: u.x, z2: u.z, color: '#4ade80', theme: 'holy' });
				for (const a of allies) {
					if (a.alive) {
						a.shield += sh;
						if (a !== u) this._pushEvent({ type: 'allyBeam', x1: u.x, z1: u.z, x2: a.x, z2: a.z, color: '#4ade80' });
					}
				}
			} else if (u.frogVariant === 'warm') {
				const asPct = (u.star >= 3 ? 7.77 : u.star === 2 ? 1.75 : 1.25) * (u.ap / 100);
				const onHit = (u.star >= 3 ? 7.77 : u.star === 2 ? 1.35 : 0.90) * u.ap * scale;
				this._pushEvent({ type: 'skillFx', fx: 'frog_warm', x1: u.x, z1: u.z, x2: u.x, z2: u.z, color: '#f97316', theme: 'fire' });
				for (const a of allies) {
					if (a.alive) {
						a.frogWarmBoostSec = Math.max(a.frogWarmBoostSec, 6);
						a.frogWarmBoostPct = Math.max(a.frogWarmBoostPct, asPct);
						a.frogWarmOnHitMagic = Math.max(a.frogWarmOnHitMagic, onHit);
						if (a !== u) this._pushEvent({ type: 'allyBeam', x1: u.x, z1: u.z, x2: a.x, z2: a.z, color: '#f97316' });
					}
				}
			} else {
				const count = u.star >= 3 ? 11 : 5;
				const dmg = (u.star >= 3 ? 99.99 : u.star === 2 ? 6.75 : 4.50) * u.ap * scale;
				primaryDmg = dmg;
				const nearN = enemies.filter((e) => e.alive).sort((a, b) => distTiles(u.x, u.z, a.x, a.z) - distTiles(u.x, u.z, b.x, b.z)).slice(0, count);
				for (const e of nearN) {
					this._pushEvent({ type: 'skillFx', fx: 'frog_cold', x1: u.x, z1: u.z, x2: e.x, z2: e.z, color: '#67e8f9', theme: 'frost' });
					this._dealDamage(u, e, dmg, true, false, allies, enemies, true);
				}
			}
		} else if (u.champId === 'wildfire') {
			if (!u.wildfireErupted) {
				u.wildfireErupted = true;
				const total = (u.star >= 3 ? 80.00 : u.star === 2 ? 22.50 : 15.00) * u.ap * scale;
				primaryDmg = total;
				this._pushEvent({ type: 'skillFx', fx: 'wildfire_erupt', x1: u.x, z1: u.z, x2: u.x, z2: u.z, color: '#f97316', theme: 'fire' });
				for (const e of enemies) {
					if (e.alive) {
						e.burnSec = Math.max(e.burnSec, 45);
						e.woundSec = Math.max(e.woundSec, 45);
						e.dotEffects.push({ sourceId: u.id, dps: total / 45, remaining: 45, kind: 'burn' });
					}
				}
			} else {
				const dmg = (u.star >= 3 ? 30.00 : u.star === 2 ? 3.60 : 2.40) * u.ap * scale;
				primaryDmg = dmg;
				this._pushEvent({ type: 'skillFx', fx: 'wildfire', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#f97316', theme: 'fire' });
				this._dealDamage(u, target, dmg, true, false, allies, enemies, true);
			}
		} else if (u.champId === 'whale') {
			if (target.weaponsmithFurySec > 0) {
				const dmg = (u.star >= 3 ? 200.00 : u.star === 2 ? 15.00 : 10.00) * u.ap * scale;
				primaryDmg = dmg;
				this._pushEvent({ type: 'skillFx', fx: 'whale_chomp', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#38bdf8', theme: 'water' });
				this._dealDamage(u, target, dmg, true, false, allies, enemies, true);
			} else {
				const dmg = (u.star >= 3 ? 300.00 : u.star === 2 ? 18.00 : 12.00) * u.ap * scale;
				primaryDmg = dmg;
				u.whaleDevourSec = 2.5;
				u.whaleDevourDmg = dmg;
				u.whaleDevourTargetId = target.id;
				u.durability = Math.min(0.85, u.durability + 0.30);
				target.devouredByWhale = true;
				target.untargetableSec = Math.max(target.untargetableSec, 2.5);
				this._pushEvent({ type: 'skillFx', fx: 'whale', x1: target.x, z1: target.z, x2: u.x, z2: u.z, color: '#0ea5e9', theme: 'water' });
			}
		} else if (u.champId === 'qmynh') {
			const unitCost = Math.min(5, Math.max(1, u.def.cost || 5));
			const fiveStar3 = unitCost >= 5 && u.star >= 3;
			const epicenter = this._findDensestEnemyCenter(enemies, 4.0) || target;
			const costMult = 1.0 - (5 - unitCost) * 0.08;
			const minR = u.star === 1 ? 1.00 : u.star === 2 ? 1.50 : unitCost >= 5 ? 4.50 : unitCost === 4 ? 2.80 : 2.10;
			const maxR = u.star === 1 ? 6.20 : u.star === 2 ? 9.80 : unitCost >= 5 ? 24.00 : unitCost === 4 ? 18.00 : 13.50;
			const maxRad = fiveStar3 ? 20.0 : 4.1;
			this._pushEvent({ type: 'skillFx', fx: 'qmynh', x1: u.x, z1: u.z, x2: epicenter.x, z2: epicenter.z, color: '#f5c451', theme: 'gold' });
			for (const e of enemies) {
				if (!e.alive) continue;
				const dist = distTiles(epicenter.x, epicenter.z, e.x, e.z);
				if (dist <= maxRad) {
					const t = Math.min(1.0, dist / 4.0);
					const hitDmg = (maxR + (minR - maxR) * t) * u.ap * costMult * scale;
					primaryDmg = Math.max(primaryDmg, hitDmg);
					if (fiveStar3) {
						e.stunSec = Math.max(e.stunSec, 2.0);
						this._dealDamage(u, e, hitDmg * 0.65, true, false, allies, enemies, true);
						if (e.alive) this._dealDamage(u, e, hitDmg * 0.35, false, true, allies, enemies, true);
					} else {
						this._dealDamage(u, e, hitDmg, true, false, allies, enemies, true);
					}
				}
			}
		} else if (u.champId === 'wither_boss') {
			const strikes = u.star >= 3 ? 100 : u.star === 2 ? 20 : 15;
			const dmg = (u.star >= 3 ? 25.00 : u.star === 2 ? 2.40 : 1.60) * u.ap * scale;
			primaryDmg = dmg * strikes;
			this._pushEvent({ type: 'skillFx', fx: 'wither_boss', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#a855f7', theme: 'blood' });
			for (let s = 0; s < strikes; s++) {
				const live = enemies.filter((e) => e.alive);
				if (live.length === 0) break;
				const targets = u.star >= 3 ? live : [live[Math.floor(Math.random() * live.length)]];
				for (const e of targets) {
					if (s < 4) this._pushEvent({ type: 'skillFx', fx: 'wither_boss', x1: u.x, z1: u.z, x2: e.x, z2: e.z, color: '#fb7185', theme: 'explosion' });
					const before = e.hp + e.shield;
					this._dealDamage(u, e, dmg, true, false, allies, enemies, true);
					const dealt = Math.max(0, before - (e.hp + e.shield));
					if (dealt > 0) this._heal(u, dealt * 0.20);
				}
			}
		} else if (u.champId === 'ender_dragon') {
			const dmg = 5.00 * u.ap * starScale * scale;
			primaryDmg = dmg;
			this._pushEvent({ type: 'skillFx', fx: 'ender_dragon', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#c084fc', theme: 'void' });
			for (const e of enemies) {
				if (e.alive && distTiles(target.x, target.z, e.x, e.z) <= 2.65) {
					this._dealDamage(u, e, dmg, true, false, allies, enemies, true);
					if (e.alive) {
						this._applyKnockup(e, u, 1, 1.5, 'void');
						e.shredSec = Math.max(e.shredSec, 4);
					}
				}
			}
			u.dragonHazardSec = 4;
			u.dragonHazardX = target.x;
			u.dragonHazardZ = target.z;
			u.dragonHazardDps = 1.10 * u.ap * starScale * scale;
		} else if (u.champId === 'null_entity') {
			const prey = enemies.filter((e) => e.alive).sort((a, b) => a.hp - b.hp)[0] || target;
			const ox = u.x, oz = u.z;
			this._snapUnitNear(u, prey.row, prey.col, u.isHome ? 1 : -1);
			this._pushEvent({ type: 'skillFx', fx: 'null_entity', x1: ox, z1: oz, x2: prey.x, z2: prey.z, color: '#e879f9', theme: 'void' });
			const dmg = (u.star >= 3 ? 5.60 : u.star === 2 ? 3.40 : 2.20) * u.ap * scale;
			const sh = (u.star >= 3 ? 4.40 : u.star === 2 ? 2.80 : 1.80) * u.ap * scale;
			primaryDmg = dmg;
			this._grantSkillShield(u, sh);
			u.untargetableSec = Math.max(u.untargetableSec, 1.0);
			prey.sunderSec = Math.max(prey.sunderSec, 4);
			prey.shredSec = Math.max(prey.shredSec, 4);
			this._dealDamage(u, prey, dmg, true, false, allies, enemies, true);
		} else if (u.champId === 'herobrine') {
			const epicenter = this._findDensestEnemyCenter(enemies, 3.0) || target;
			const ox = u.x, oz = u.z;
			this._snapUnitNear(u, epicenter.row, epicenter.col, u.isHome ? 1 : -1);
			this._pushEvent({ type: 'skillFx', fx: 'herobrine', x1: ox, z1: oz, x2: epicenter.x, z2: epicenter.z, color: '#fde047', theme: 'lightning' });
			const totalDmg = ((u.star >= 3 ? 22.00 : u.star === 2 ? 8.70 : 5.20) * u.ap + (u.star >= 3 ? 4.00 : u.star === 2 ? 2.60 : 2.10) * u.ad) * scale;
			primaryDmg = totalDmg;
			for (const e of enemies) {
				if (e.alive && distTiles(epicenter.x, epicenter.z, e.x, e.z) <= 3.1) {
					this._applyKnockup(e, u, 1, 1.5, 'lightning');
					e.stunSec = Math.max(e.stunSec, 1.5);
					this._dealDamage(u, e, totalDmg * 0.5, true, false, allies, enemies, true);
					if (e.alive) this._dealDamage(u, e, totalDmg * 0.5, false, true, allies, enemies, true);
				}
			}
			this._heal(u, u.maxHp * 0.20);
			if (u.herobrineFrenzySec <= 0) {
				const addOmni = Math.min(Math.max(0, 0.85 - u.omnivamp), 0.30);
				u.herobrineOmniBonus = addOmni;
				u.omnivamp += addOmni;
			}
			u.herobrineFrenzySec = Math.max(u.herobrineFrenzySec, 5);
		} else if (u.role.isTank) {
			const sh = (180 + u.def.cost * 65) * (u.ap / 100) * starScale * scale;
			this._grantSkillShield(u, sh);
			this._heal(u, sh * 0.45);
			const blast = (110 + u.def.cost * 45) * (u.ap / 100) * starScale * scale;
			primaryDmg = blast;
			this._pushEvent({ type: 'ring', x: u.x, z: u.z, radius: 1.9, color: '#38bdf8', theme });
			for (const e of enemies) {
				if (e.alive && distTiles(u.x, u.z, e.x, e.z) <= 2.1) {
					e.stunSec = Math.max(e.stunSec, 1.0);
					this._dealDamage(u, e, blast, true, false, allies, enemies, true);
				}
			}
		} else if (u.role.key?.includes('CASTER')) {
			const hitCount = u.star >= 3 ? 4 : 3;
			const dmg = 165 * costMult * (u.ap / 100) * starScale * scale;
			primaryDmg = dmg;
			let cur = target;
			for (let i = 0; i < hitCount; i++) {
				if (!cur || !cur.alive) cur = this._findBestTarget(u, enemies);
				if (!cur) break;
				this._pushEvent({ type: 'beam', x1: u.x, z1: u.z, x2: cur.x, z2: cur.z, color: '#c084fc', theme });
				this._dealDamage(u, cur, dmg, true, false, allies, enemies, true);
				const splash = enemies.find((e) => e.alive && e !== cur && distTiles(cur.x, cur.z, e.x, e.z) <= 1.8);
				if (splash) this._dealDamage(u, splash, dmg * 0.45, true, false, allies, enemies, true);
			}
		} else if (u.role.key?.includes('MARKSMAN')) {
			const dmg = u.ad * (2.6 + u.def.cost * 0.45) * starScale * scale;
			primaryDmg = dmg;
			this._pushEvent({ type: 'projectile', x1: u.x, z1: u.z, x2: target.x, z2: target.z, color: '#f97316', theme });
			this._dealDamage(u, target, dmg, isMagic, false, allies, enemies, true);
			u.empoweredAttacks = 2;
			u.empoweredDmg = (isMagic ? u.ap * 0.9 : u.ad * 0.9) * scale;
			u.empoweredMagic = isMagic;
		} else {
			// Fighter / Assassin / Specialist burst + sustain
			const dmg = (isMagic ? u.ap * 2.2 : u.ad * 2.6) * costMult * starScale * scale;
			primaryDmg = dmg;
			this._heal(u, dmg * 0.25);
			this._pushEvent({ type: 'ring', x: target.x, z: target.z, radius: 1.5, color: '#f43f5e', theme });
			let cur = target;
			for (let s = 0; s < 3; s++) {
				if (!cur || !cur.alive) cur = this._findBestTarget(u, enemies);
				if (!cur) break;
				this._dealDamage(u, cur, dmg / 2.2, isMagic, false, allies, enemies, true);
			}
		}

		// Disruptor dazzle on skill damage
		const traits = u.isHome ? this.homeTraits : this.awayTraits;
		if (primaryDmg > 0 && (traits.classTiers.DISRUPTOR || 0) > 0 && u.hasClass('DISRUPTOR')) {
			if (target.alive) target.dazzleSec = Math.max(target.dazzleSec, 4);
		}
		// Spooky Twins twin assist (Blaze <-> Breeze)
		if (u.hasOrigin('SPOOKY_TWINS') && scale >= 0.99) {
			const assistDmg = 1.50 * u.ap * starScale;
			if (u.isBreezeForm) {
				for (const e of enemies.filter((x) => x.alive).slice(0, 2)) {
					this._pushEvent({ type: 'projectile', x1: u.x, z1: u.z, x2: e.x, z2: e.z, color: '#f97316', theme: 'fire' });
					this._dealDamage(u, e, assistDmg, true, false, allies, enemies, true);
				}
			} else {
				this._pushEvent({ type: 'ring', x: u.x, z: u.z, radius: 2.2, color: '#2dd4bf', theme: 'sonic' });
				for (const e of enemies) {
					if (e.alive && distTiles(u.x, u.z, e.x, e.z) <= 2.25) {
						e.stunSec = Math.max(e.stunSec, 0.75);
						this._dealDamage(u, e, assistDmg, true, false, allies, enemies, true);
					}
				}
			}
		}
		this._checkHorizonStuns(u, hSnap, allies, enemies);
	}

	_heal(u, amt, skipFarmerShare = false) {
		if (!u || !u.alive || amt <= 0) return;
		const mult = 1 + 0.25 * u.countItem('crownguard');
		const eff = amt * mult * (u.woundSec > 0 ? 0.67 : 1);
		const gained = Math.min(u.maxHp - u.hp, eff);
		u.hp += gained;
		u.healingDone += gained;
		if (gained >= 15) {
			this._pushEvent({ type: 'heal', unitId: u.id, x: u.x, z: u.z, amount: Math.round(gained) });
		}
		if (!skipFarmerShare && u.champId === 'farmer' && eff > 0) {
			const team = u.isHome ? this.homeUnits : this.awayUnits;
			const near2 = team
				.filter((a) => a !== u && a.alive && !a.isCoral)
				.sort((a, b) => distTiles(u.x, u.z, a.x, a.z) - distTiles(u.x, u.z, b.x, b.z))
				.slice(0, 2);
			for (const a of near2) {
				this._heal(a, eff * 0.25, true);
				if (eff * 0.25 >= 20) this._pushEvent({ type: 'allyBeam', x1: u.x, z1: u.z, x2: a.x, z2: a.z, color: '#4ade80' });
			}
		}
	}

	_dealDamage(attacker, target, raw, isMagic, isTrue, atkAllies, defTeam, isSkill = false, isItemEcho = false) {
		if (!target || !target.alive || target.isCoral || raw <= 0) return;
		if (target.zhonyaSec > 0) return;
		if (target.devouredByWhale && !target._allowWhaleDmg) return;
		let dmg = raw;
		let didCrit = false;
		if (attacker) {
			let hojAmp = 0;
			let hojOmni = 0;
			const hojCnt = attacker.countItem('hand_of_justice');
			if (hojCnt > 0) {
				if (attacker.hp > attacker.maxHp * 0.50) hojAmp = 0.18 * hojCnt;
				else hojOmni = 0.12 * hojCnt;
			}
			attacker._hojOmniBonus = hojOmni;
			dmg *= 1 + attacker.damageAmp + hojAmp;
			if (attacker.hasItem('giant_slayer') && target.role.isTank) dmg *= 1.15;
			if (attacker.dazzleSec > 0) dmg *= 0.90;
			const atkTraits = attacker.isHome ? this.homeTraits : this.awayTraits;
			const disT = atkTraits.classTiers.DISRUPTOR || 0;
			if (disT > 0 && attacker.hasClass('DISRUPTOR')) {
				if (isSkill) target.dazzleSec = Math.max(target.dazzleSec, 4);
				if (target.dazzleSec > 0) dmg *= disT >= 2 ? 1.40 : 1.18;
			}
			const renT = atkTraits.classTiers.RENEGADE || 0;
			const canCrit = !isSkill || (renT > 0 && attacker.hasClass('RENEGADE')) || attacker.hasItem('infinity_edge') || attacker.hasItem('jeweled_gauntlet');
			if (canCrit && Math.random() < attacker.critChance) {
				dmg *= attacker.critDamage;
				didCrit = true;
				if (!isItemEcho && attacker.hasItem('strikers_flail')) {
					attacker.strikersSec = 5;
					if (attacker.strikersStacks < 4) {
						attacker.strikersStacks++;
						attacker.damageAmp += 0.05;
					}
				}
			}
			if (!isSkill && !isItemEcho) attacker._lastAtkCrit = didCrit;
			if (!isItemEcho) {
				if (attacker.hasItem('red_buff')) { target.burnSec = Math.max(target.burnSec, 5); target.woundSec = Math.max(target.woundSec, 5); }
				if (attacker.hasItem('morellonomicon')) { target.burnSec = Math.max(target.burnSec, 10); target.woundSec = Math.max(target.woundSec, 10); }
				if (attacker.hasItem('last_whisper')) target.sunderSec = Math.max(target.sunderSec, 3);
				if (attacker.hasItem('void_staff')) target.shredSec = Math.max(target.shredSec, 5);
				if (attacker.hasItem('blighting_jewel') && isMagic) {
					target.mr = Math.max(0, target.mr - 3);
					if (target.mr <= 0) this._addMana(attacker, 2);
				}
				if (attacker.hasItem('titans_resolve') && attacker.titansStacks < 25) {
					attacker.titansStacks++; attacker.ad *= 1.02; attacker.ap += 2;
					if (attacker.titansStacks === 25) { attacker.titansFull = true; attacker.maxHp *= 1.15; attacker.hp *= 1.15; }
				}
			}
		}

		if (target.vulnSec > 0) dmg *= 1.10;
		if (!isTrue) {
			if (target.champId === 'pig') {
				const baseFlat = target.star >= 4 ? 40 : target.star === 3 ? 25 : target.star === 2 ? 15 : 12;
				const red = baseFlat * (target.ap / 100);
				dmg = Math.max(1, dmg - red);
				if (this.elapsedSec - (target._lastPigFxSec || -9) >= 0.85) {
					target._lastPigFxSec = this.elapsedSec;
					this._pushEvent({ type: 'skillFx', fx: 'pig', x1: target.x, z1: target.z, x2: target.x, z2: target.z, color: '#f9a8d4', theme: 'gold' });
				}
			}
			if (target.champId === 'creeper_1') {
				const flatRed = target.star >= 4 ? 32 : target.star === 3 ? 24 : target.star === 2 ? 18 : 15;
				dmg = Math.max(1, dmg - flatRed);
			}
			let res = isMagic ? target.mr : target.armor;
			if (target.turtleBuffSec > 0) res += target.isAlphaWildlife ? 65 : 50;
			if (target.nautilusBuffSec > 0) res += target.star >= 3 ? 100 : target.star === 2 ? 60 : 35;
			if (target.hasItem('gargoyle_stoneplate')) {
				const targetingMe = atkAllies.filter((a) => a.alive && a.currentTargetId === target.id).length;
				res += 10 * targetingMe;
			}
			if (isMagic && target.shredSec > 0) res *= 0.70;
			if (!isMagic && target.sunderSec > 0) res *= 0.70;
			dmg *= 100 / (100 + Math.max(0, res));
			const sfExtra = (target.hasItem('steadfast_heart') && target.hp > target.maxHp * 0.50) ? 0.10 : 0;
			const targetArthT = target.isHome ? this.homeTraits.originTiers.ARTHROPOD || 0 : this.awayTraits.originTiers.ARTHROPOD || 0;
			const moltDurability = target.arthropodMoltSec > 0 ? 0.15 * (targetArthT >= 4 ? 2.0 : targetArthT >= 3 ? 1.5 : 1.0) : 0;
			const dr = Math.min(0.82, target.durability + sfExtra + moltDurability);
			dmg *= 1 - dr;
			if (!isSkill && target.hasItem('bramble_vest')) dmg *= 0.95;
		}
		if (!isItemEcho && target.hasItem('deaths_defiance')) {
			const stagger = dmg * 0.50;
			dmg *= 0.50;
			target.defianceDot.push({ sec: 4, perSec: stagger / 4 });
		}
		if (!isItemEcho && target.hasItem('titans_resolve') && target.titansStacks < 25) {
			target.titansStacks++; target.ad *= 1.02; target.ap += 2;
			if (target.titansStacks === 25) { target.titansFull = true; target.maxHp *= 1.15; target.hp *= 1.15; }
		}
		if (!isItemEcho && target.hasItem('moguls_mail') && target.mogulsStacks < 35) {
			target.mogulsStacks++; target.armor += 1; target.mr += 1; target.maxHp += 3; target.hp += 3;
		}
		if (!isItemEcho && target.hasItem('bramble_vest') && target.brambleCd <= 0 && attacker && attacker !== target) {
			target.brambleCd = 2.0;
			this._pushEvent({ type: 'ring', x: target.x, z: target.z, radius: 1.6, color: '#eab308', theme: 'sand' });
			for (const e of atkAllies) {
				if (e.alive && distTiles(target.x, target.z, e.x, e.z) <= 1.65) {
					this._dealDamage(target, e, 100, true, false, defTeam, atkAllies, false, true);
				}
			}
		}

		if (target.shield > 0) {
			const abs = Math.min(target.shield, dmg);
			target.shield -= abs;
			target.skillShield = Math.max(0, target.skillShield - abs);
			if (target.shield <= 0) target.skillShield = 0;
			dmg -= abs;
			if (target.ravagerBlastPending && target.shield <= 0 && target.alive) {
				this._triggerRavagerBlast(target, defTeam, atkAllies);
			}
			this._flushStoredManaRegen(target);
		}
		target.hp -= dmg;
		target.damageTaken += dmg;
		const tMaxM = (this.isPve && !target.isHome && this.pveStage <= 2) ? 0 : target.effectiveMaxMana();
		if (target.role?.isTank && tMaxM > 0 && target.hp > 0) {
			this._addMana(target, 5);
		}
		if (dmg >= 1) {
			this._pushEvent({
				type: 'hit',
				targetId: target.id,
				champId: attacker?.champId || null,
				targetChampId: target.champId,
				x: target.x, z: target.z,
				amount: Math.round(dmg),
				isCrit: didCrit,
				isMagic, isTrue, isSkill,
				theme: attacker ? this._themeForUnit(attacker) : 'physical',
			});
		}
		if (attacker) {
			attacker.damageDealt += dmg;
			const dynOmni = (attacker.piglinGoldSec > 0 ? 0.10 : 0) + (attacker.weaponsmithFurySec > 0 ? (attacker.star >= 3 ? 0.25 : 0.10) * (attacker.ap / 100) : 0) + (attacker._hojOmniBonus || 0);
			const atkTraits2 = attacker.isHome ? this.homeTraits : this.awayTraits;
			let bloodVamp = 0;
			if (attacker.hasClass('BLOODTHIRSTY')) {
				const bt = atkTraits2.classTiers.BLOODTHIRSTY || 0;
				if (bt > 0) {
					const missPct = Math.max(0, Math.min(1, 1 - attacker.hp / Math.max(1, attacker.maxHp)));
					bloodVamp = (bt === 1 ? 0.10 : bt === 2 ? 0.18 : 0.28) * missPct;
				}
			}
			const totOmni = attacker.omnivamp + dynOmni + bloodVamp;
			if (totOmni > 0) this._heal(attacker, dmg * totOmni);
			if (isMagic && attacker.hasItem('wits_end')) this._heal(attacker, dmg * 0.25);
			if (!isItemEcho && dmg > 0 && attacker.hasItem('hextech_gunblade')) {
				const low = atkAllies.filter((a) => a.alive).sort((a, b) => a.hp / Math.max(1, a.maxHp) - b.hp / Math.max(1, b.maxHp))[0];
				if (low) {
					this._heal(low, dmg * 0.20);
					if (low !== attacker && dmg >= 80) this._pushEvent({ type: 'allyBeam', x1: attacker.x, z1: attacker.z, x2: low.x, z2: low.z, color: '#4ade80' });
				}
			}
			if (!isItemEcho && dmg > 0 && attacker.hasItem('gold_vitality')) {
				const mult = attacker.swineEmpowered ? 2.0 : 1.0;
				const low = atkAllies.filter((a) => a.alive).sort((a, b) => a.hp - b.hp)[0];
				if (low) this._heal(low, dmg * 0.15 * mult);
				if (attacker.swineLeechStacks < 10 && target.alive) {
					attacker.swineLeechStacks++;
					const stAd = target.ad * 0.02 * mult, stAp = target.ap * 0.02 * mult;
					target.ad = Math.max(1, target.ad - stAd); target.ap = Math.max(10, target.ap - stAp);
					attacker.ad += stAd; attacker.ap += stAp;
				}
			}
			if (!isItemEcho && dmg > 0 && attacker.hasItem('gold_bombardment')) {
				attacker.swineSpinesDmgAcc += dmg;
				if (attacker.swineSpinesDmgAcc >= 1000) {
					attacker.swineSpinesDmgAcc -= 1000;
					const spineDmg = 100 * (attacker.swineEmpowered ? 2.0 : 1.0);
					for (const e of defTeam.filter((x) => x.alive).sort((a, b) => distTiles(attacker.x, attacker.z, a.x, a.z) - distTiles(attacker.x, attacker.z, b.x, b.z)).slice(0, 2)) {
						this._pushEvent({ type: 'projectile', x1: attacker.x, z1: attacker.z, x2: e.x, z2: e.z, color: '#f5c451', theme: 'gold' });
						this._dealDamage(attacker, e, spineDmg, false, false, atkAllies, defTeam, false, true);
					}
				}
			}
			if (!isTrue && dmg > 0 && attacker.skyTruePct > 0 && target.alive) {
				this._dealDamage(attacker, target, dmg * attacker.skyTruePct, false, true, atkAllies, defTeam, false);
			}
			if (!isTrue && dmg > 0 && attacker.pitFighterTrueDmgPct > 0 && target.alive) {
				this._dealDamage(attacker, target, dmg * attacker.pitFighterTrueDmgPct, false, true, atkAllies, defTeam, false);
			}
			if (isSkill && !isItemEcho && dmg > 0 && attacker.hasClass('PRODIGY') && (atkTraits2.classTiers.PRODIGY || 0) >= 4) {
				const low = atkAllies.filter((a) => a.alive && !a.isCoral).sort((a, b) => a.hp / Math.max(1, a.maxHp) - b.hp / Math.max(1, b.maxHp))[0];
				if (low) this._heal(low, dmg * 0.10);
			}
			if (dmg > 0 && attacker.hasOrigin('BOOM_BOOM')) {
				const boomStars = atkTraits2.originCounts.BOOM_BOOM || 0;
				if (boomStars >= 9 && !this.inCreeperTraitHeal) {
					this.inCreeperTraitHeal = true;
					try {
						const low = atkAllies.filter((a) => a.alive && !a.isCoral && a.hasOrigin('BOOM_BOOM')).sort((a, b) => a.hp - b.hp)[0];
						if (low) this._heal(low, dmg * 0.10);
					} finally {
						this.inCreeperTraitHeal = false;
					}
				}
				if (boomStars >= 6 && !this.inCreeper6StarBlast) {
					attacker.creeperDamageHits = (attacker.creeperDamageHits || 0) + 1;
					if (attacker.creeperDamageHits >= 5) {
						attacker.creeperDamageHits = 0;
						this.inCreeper6StarBlast = true;
						try {
							const blastDmg = 2.0 * attacker.ap;
							this._pushEvent({ type: 'explosion', x: target.x, z: target.z, radius: 2.0, color: '#f97316', theme: 'explosion' });
							for (const e of [...defTeam]) {
								if (e.alive && !e.isCoral && distTiles(target.x, target.z, e.x, e.z) <= 2.05) {
									this._dealDamage(attacker, e, blastDmg, true, false, atkAllies, defTeam, true, true);
								}
							}
						} finally {
							this.inCreeper6StarBlast = false;
						}
					}
				}
			}
		}

		// Low-HP Item triggers (Bloodthirster, Edge of Night, Sterak's Gage, Protector's Vow, Zhonya's Paradox)
		if (target.hp > 0) {
			const hpRatio = target.hp / Math.max(1, target.maxHp);
			if (!target.usedBloodthirster && hpRatio <= 0.60 && target.hasItem('bloodthirster')) {
				target.usedBloodthirster = true;
				this._grantShield(target, target.maxHp * 0.25);
				target.omnivamp += 0.15;
				this._pushEvent({ type: 'ring', x: target.x, z: target.z, radius: 1.5, color: '#fb7185', theme: 'blood' });
			}
			if (!target.usedEdgeOfNight && hpRatio <= 0.40 && target.hasItem('edge_of_night')) {
				target.usedEdgeOfNight = true;
				target.untargetableSec = Math.max(target.untargetableSec, 1.0);
				target.burnSec = 0; target.woundSec = 0; target.stunSec = 0;
				this._heal(target, (target.maxHp - target.hp) * 0.15);
				this._pushEvent({ type: 'teleport', x1: target.x, z1: target.z, x2: target.x, z2: target.z, theme: 'void' });
			}
			if (!target.usedSteraks && hpRatio <= 0.40 && target.hasItem('steraks_gage')) {
				target.usedSteraks = true;
				this._grantShield(target, target.maxHp * 0.40);
				this._pushEvent({ type: 'ring', x: target.x, z: target.z, radius: 1.5, color: '#f5c451', theme: 'gold' });
			}
			if (!target.usedProtectorsVow && hpRatio <= 0.40 && target.hasItem('protectors_vow')) {
				target.usedProtectorsVow = true;
				this._addMana(target, 15);
				this._grantShield(target, target.maxHp * 0.20);
				this._pushEvent({ type: 'ring', x: target.x, z: target.z, radius: 1.5, color: '#67e8f9', theme: 'frost' });
			}
			if (!target.usedZhonya && hpRatio <= 0.40 && target.hasItem('zhonyas_paradox')) {
				target.usedZhonya = true;
				target.zhonyaSec = 3.0;
				target.untargetableSec = Math.max(target.untargetableSec, 3.0);
				target.stunSec = 0;
				this._pushEvent({ type: 'ring', x: target.x, z: target.z, radius: 1.6, color: '#f5c451', theme: 'gold' });
			}
			if (attacker && attacker.hasItem('gold_collector') && target.hp <= target.maxHp * 0.12) {
				target.hp = 0;
			}
		}

		// Steadfast Class (2/4/6) shield at <=50% HP: 20%/35%/55% Max HP to self AND lowest-HP ally!
		if (!target.usedSteadfastShield && target.hp > 0 && target.hp <= target.maxHp * 0.50 && target.hasClass('STEADFAST')) {
			const tTraits = target.isHome ? this.homeTraits : this.awayTraits;
			const stTier = tTraits.classTiers.STEADFAST || 0;
			if (stTier > 0) {
				target.usedSteadfastShield = true;
				const sh = target.maxHp * (stTier === 1 ? 0.20 : stTier === 2 ? 0.35 : 0.55);
				this._grantShield(target, sh);
				this._pushEvent({ type: 'ring', x: target.x, z: target.z, radius: 1.5, color: '#94a3b8', theme: 'frost' });
				const vTeam = target.isHome ? this.homeUnits : this.awayUnits;
				const lowAlly = vTeam
					.filter((a) => a.alive && !a.isCoral && a !== target)
					.sort((a, b) => a.hp / Math.max(1, a.maxHp) - b.hp / Math.max(1, b.maxHp))[0];
				if (lowAlly) {
					this._grantShield(lowAlly, sh);
					this._pushEvent({ type: 'allyBeam', x1: target.x, z1: target.z, x2: lowAlly.x, z2: lowAlly.z, color: '#cbd5e1' });
				}
			}
		}

		// Mammoth Phase 2 trigger & Low-HP combat augments
		if (target.hp > 0 && target.hp <= target.maxHp * 0.50) {
			const targetOwner = target.isHome ? this.homePlayer : (this.isPve ? null : this.awayPlayer);
			if (targetOwner?.chosenAugments?.length) {
				if (!target.usedPlotArmor && targetOwner.chosenAugments.includes('plot_armor')) {
					target.usedPlotArmor = true;
					target.armor += 30;
					target.mr += 30;
				}
				if (!target.usedFighterFlight && (target.role.isFighter || target.role.key?.startsWith('ASSASSIN'))) {
					if (targetOwner.chosenAugments.includes('fighter_flight_2')) {
						target.usedFighterFlight = true;
						target.as *= 1.18;
					} else if (targetOwner.chosenAugments.includes('fighter_flight_1')) {
						target.usedFighterFlight = true;
						target.as *= 1.10;
					}
				}
			}
		}
		if (target.champId === 'mammoth' && !target.mammothPhase2 && target.hp > 0) {
			const thresh = target.star >= 3 ? 0.90 : 0.50;
			if (target.hp <= target.maxHp * thresh) {
				target.mammothPhase2 = true;
				this._grantSkillShield(target, target.maxHp * (target.star >= 3 ? 4.0 : 1.0));
				target.as += target.def.as;
				target.omnivamp += target.star >= 3 ? 1.25 : 0.30;
				this._pushEvent({ type: 'skillFx', fx: 'mammoth_p2', x1: target.x, z1: target.z, x2: target.x, z2: target.z, color: '#67e8f9', theme: 'frost' });
				const phaseDmg = (target.star >= 3 ? 13370 : target.star === 2 ? 450 : 300) * (target.isAlphaWildlife ? 1.25 : 1);
				for (const e of atkAllies) {
					if (e.alive && distTiles(target.x, target.z, e.x, e.z) <= 2.6) {
						this._applyKnockup(e, target, 2, 1.0, 'frost');
						this._dealDamage(target, e, phaseDmg, true, false, defTeam, atkAllies, true, true);
					}
				}
			}
		}

		if (target.hp <= 0) {
			const overkill = Math.max(0, -target.hp);
			target.hp = 0;
			target.alive = false;
			this._pushEvent({
				type: 'death',
				unitId: target.id, champId: target.champId,
				x: target.x, z: target.z,
				theme: this._themeForUnit(target),
			});
			const victimOwner = target.isHome ? this.homePlayer : (this.isPve ? null : this.awayPlayer);
			if (victimOwner && target.hasItem('tacticians_shield') && Math.random() < 0.10) {
				victimOwner.gold += 1;
			}
			if (target.hasItem('cappa_juice')) {
				target.cappaStacks = Math.floor(target.cappaStacks * 0.8);
				if (target.src) target.src.cappaStacks = target.cappaStacks;
			}
			if (target.hasItem('lightshield_crest')) {
				for (const a of defTeam) {
					if (a.alive) this._grantShield(a, (target.armor + target.mr) * 0.70);
				}
			}
			if (target.hasItem('void_gauntlet')) {
				const boomDmg = target.maxHp * 0.30 + target.voidAccum;
				const near = atkAllies.filter((e) => e.alive && distTiles(target.x, target.z, e.x, e.z) <= 4.1);
				this._pushEvent({ type: 'explosion', x: target.x, z: target.z, radius: 3.5, color: '#c084fc', theme: 'void' });
				if (near.length > 0) {
					const split = boomDmg / near.length;
					for (const e of near) this._dealDamage(target, e, split, true, false, defTeam, atkAllies, false, true);
				}
			}
			for (const a of defTeam) {
				if (a.alive && !a.eternalPactDone && a.hasItem('eternal_pact') && a.eternalPactTargetId === target.id) {
					a.eternalPactDone = true;
					a.manaRegen += 10;
					a.ap += 40;
					this._pushEvent({ type: 'ring', x: a.x, z: a.z, radius: 1.6, color: '#c084fc', theme: 'void' });
				}
			}
			if (victimOwner?.chosenAugments?.includes('good_for_something') && target.champId !== 'ocean_coral' && target.itemIds.length === 0 && Math.random() < 0.45) {
				victimOwner.gold += 1;
			}
			const killerOwnerForOrbs = attacker ? (attacker.isHome ? this.homePlayer : (this.isPve ? null : this.awayPlayer)) : (!target.isHome ? this.homePlayer : (this.isPve ? null : this.awayPlayer));
			if (killerOwnerForOrbs && (killerOwnerForOrbs.chosenAugments.includes('healing_orbs_1') || killerOwnerForOrbs.chosenAugments.includes('healing_orbs_2'))) {
				const healOrbAmt = killerOwnerForOrbs.chosenAugments.includes('healing_orbs_2') ? 575 : 250;
				const orbTeam = target.isHome ? this.awayUnits : this.homeUnits;
				const nearest = orbTeam.filter((a) => a.alive).sort((a, b) => distTiles(target.x, target.z, a.x, a.z) - distTiles(target.x, target.z, b.x, b.z))[0];
				if (nearest) {
					this._heal(nearest, healOrbAmt);
					this._pushEvent({ type: 'allyBeam', x1: target.x, z1: target.z, x2: nearest.x, z2: nearest.z, color: '#4ade80' });
				}
			}
			if (attacker) {
				if (attacker.champId === 'vulture') attacker.vultureEmpowerLeft += 1;
				if (attacker.champId === 'glare' || attacker.champId === 'komodo_dragon') {
					attacker.permanentApStacks++;
					if (attacker.src) attacker.src.permanentApStacks = (attacker.src.permanentApStacks || 0) + 1;
					attacker.ap += attacker.champId === 'komodo_dragon' ? 1.5 : 1.0;
				}
				if (attacker.champId === 'rat') {
					attacker.ratKillStacks++;
					if (attacker.src) attacker.src.ratKillStacks = (attacker.src.ratKillStacks || 0) + 1;
					attacker.ad += adAtStar(attacker.def, attacker.star) * 0.015;
				}
				if (attacker.champId === 'cod') {
					attacker.permanentAdStacks++;
					if (attacker.src) attacker.src.permanentAdStacks = (attacker.src.permanentAdStacks || 0) + 1;
					attacker.ad += adAtStar(attacker.def, attacker.star) * 0.01;
				}
				const atkOwner = attacker.isHome ? this.homePlayer : this.awayPlayer;
				if (atkOwner) {
					if (attacker.hasItem('gold_collector') && Math.random() < 0.33) atkOwner.gold += 1;
					const traits = attacker.isHome ? this.homeTraits : this.awayTraits;
					const rTier = traits.originTiers.RAIDER || 0;
					if (rTier > 0) atkOwner.raiderPoints += rTier >= 3 ? 3 : rTier === 2 ? 2 : 1;
					const richT = traits.originTiers.RICHER || 0;
					if (richT > 0 && attacker.hasOrigin('RICHER')) {
						const ch = richT === 1 ? 0.20 : richT === 2 ? 0.60 : 1.0;
						if (Math.random() < ch) atkOwner.gold += 1;
					}
				}
				if (attacker.hasItem('rapid_firecannon')) attacker.range += 1;
				if (attacker.hasItem('seekers_armguard')) { attacker.armor += 20; attacker.mr += 20; attacker.ap += 20; }
				if (attacker.hasItem('cappa_juice')) {
					attacker.cappaStacks++;
					if (attacker.src) attacker.src.cappaStacks = attacker.cappaStacks;
					attacker.ad *= 1.01; attacker.ap += 1;
				}
				if (!isItemEcho && attacker.hasItem('ludens_tempest')) {
					const lDmg = overkill + 130;
					for (const e of defTeam.filter((x) => x.alive).sort((a, b) => distTiles(target.x, target.z, a.x, a.z) - distTiles(target.x, target.z, b.x, b.z)).slice(0, 2)) {
						this._pushEvent({ type: 'beam', x1: target.x, z1: target.z, x2: e.x, z2: e.z, color: '#c084fc', theme: 'void' });
						this._dealDamage(attacker, e, lDmg, true, false, atkAllies, defTeam, false, true);
					}
				}
			}

			const victimTeam = target.isHome ? this.homeUnits : this.awayUnits;
			const oppTeam = target.isHome ? this.awayUnits : this.homeUnits;
			const victimTraits = target.isHome ? this.homeTraits : this.awayTraits;

			// Warden: halve team AR/MR bonus when the last Warden dies
			if (target.hasClass('WARDEN') && !(target.isHome ? this.homeWardenHalved : this.awayWardenHalved)) {
				const anyWardenAlive = victimTeam.some((a) => a.alive && !a.isCoral && a.hasClass('WARDEN'));
				if (!anyWardenAlive) {
					const wt = victimTraits.classTiers.WARDEN || 0;
					const halfDrop = wt === 1 ? 12 : wt === 2 ? 25 : wt >= 3 ? 45 : 0;
					if (halfDrop > 0) {
						if (target.isHome) this.homeWardenHalved = true;
						else this.awayWardenHalved = true;
						for (const a of victimTeam) {
							if (a.alive && !a.isCoral) {
								a.armor = Math.max(0, a.armor - halfDrop);
								a.mr = Math.max(0, a.mr - halfDrop);
							}
						}
					}
				}
			}

			// Abyss: +10 Mana when an enemy dies; Longn passive: enemy death +5 Mana, ally death +3 Mana
			for (const a of oppTeam) {
				if (!a.alive || a.isCoral) continue;
				if (a.hasOrigin('ABYSS')) this._addMana(a, 10);
				if (a.champId === 'longn') this._addMana(a, 5);
			}
			for (const a of victimTeam) {
				if (!a.alive || a.isCoral) continue;
				if (a.champId === 'longn') this._addMana(a, 3);
			}

			// Glow Squid DoT spread on death: transfer remaining glow infection to nearest uninfected enemy
			const glowDots = target.dotEffects.filter((d) => d.kind === 'glow' && d.remaining > 0);
			if (glowDots.length > 0) {
				const liveSame = victimTeam.filter((e) => e.alive && !e.isCoral && e !== target);
				const uninfected = liveSame.filter((e) => !e.dotEffects.some((d) => d.kind === 'glow'));
				const pool = uninfected.length > 0 ? uninfected : liveSame;
				const nextHost = pool.sort((a, b) => distTiles(target.x, target.z, a.x, a.z) - distTiles(target.x, target.z, b.x, b.z))[0];
				if (nextHost) {
					for (const gd of glowDots) {
						nextHost.dotEffects.push({ sourceId: gd.sourceId, dps: gd.dps, remaining: gd.remaining, kind: 'glow' });
					}
					this._pushEvent({ type: 'skillFx', fx: 'glow_squid', x1: target.x, z1: target.z, x2: nextHost.x, z2: nextHost.z, color: '#2dd4bf', theme: 'water' });
				}
			}

			// Quickstriker takedown frenzy (3s double AS bonus)
			if (attacker && attacker.alive && attacker.hasClass('QUICKSTRIKER')) {
				attacker.quickstrikerFrenzySec = 3;
			}

			// Boom Boom Creeper death detonation
			if (target.champId.startsWith('creeper_')) {
				const boomCount = Math.max(1, victimTraits.originCounts.BOOM_BOOM || 1);
				const deathDmg = (140 + 50 * (target.def?.cost || 1)) * (1 + 0.08 * boomCount);
				this._pushEvent({ type: 'skillFx', fx: 'creeper_death', x1: target.x, z1: target.z, x2: target.x, z2: target.z, color: '#22c55e', theme: 'explosion' });
				for (const e of [...oppTeam]) {
					if (e.alive && !e.isCoral && distTiles(target.x, target.z, e.x, e.z) <= 1.85) {
						this._dealDamage(target, e, deathDmg, true, false, victimTeam, oppTeam, true, true);
					}
				}
			}

			// We Are Slime (2): split into 2 smaller copies inheriting all items
			if (!target.isSplitCopy && target.hasOrigin('WE_ARE_SLIME') && (victimTraits.originCounts.WE_ARE_SLIME || 0) >= 2) {
				const vOwner = target.isHome ? this.homePlayer : (this.isPve ? null : this.awayPlayer);
				for (let k = 0; k < 2; k++) {
					const [fr, fc] = this._findNearestFreeHex(target.row, target.col + (k === 0 ? -1 : 1), null);
					const copySrc = {
						uid: `${target.id}_c${k}`,
						champId: target.champId,
						star: target.star,
						boardRow: target.boardRow,
						boardCol: target.boardCol,
						itemIds: [...target.itemIds],
						zombieNautilusForm: target.zombieNautilusForm,
						isAlphaWildlife: target.isAlphaWildlife,
						frogVariant: target.frogVariant,
						permanentApStacks: target.permanentApStacks,
						ratKillStacks: target.ratKillStacks,
						permanentAdStacks: target.permanentAdStacks,
					};
					const copy = new CombatUnit(copySrc, target.isHome, fr, fc, true);
					this._applyStartOfCombatTraits([copy], oppTeam, victimTraits, vOwner, true);
					if (vOwner) applyCombatStart(vOwner, [copy], victimTraits);
					victimTeam.push(copy);
					this._pushEvent({ type: 'skillFx', fx: 'slime_split', x1: target.x, z1: target.z, x2: copy.x, z2: copy.z, color: '#4ade80', theme: 'poison' });
				}
			}
		}
	}

	drainEvents() {
		return this.events.splice(0, this.events.length);
	}

	_flipEvent(ev) {
		const out = { ...ev };
		if (typeof out.x === 'number') out.x = Number((COLS - out.x).toFixed(2));
		if (typeof out.z === 'number') out.z = Number((TOTAL_ROWS - out.z).toFixed(2));
		if (typeof out.tx === 'number') out.tx = Number((COLS - out.tx).toFixed(2));
		if (typeof out.tz === 'number') out.tz = Number((TOTAL_ROWS - out.tz).toFixed(2));
		if (typeof out.x1 === 'number') out.x1 = Number((COLS - out.x1).toFixed(2));
		if (typeof out.z1 === 'number') out.z1 = Number((TOTAL_ROWS - out.z1).toFixed(2));
		if (typeof out.x2 === 'number') out.x2 = Number((COLS - out.x2).toFixed(2));
		if (typeof out.z2 === 'number') out.z2 = Number((TOTAL_ROWS - out.z2).toFixed(2));
		return out;
	}

	snapshot({ flip = false, eventsOverride = null } = {}) {
		const rawEvents = eventsOverride !== null ? eventsOverride : this.events.splice(0, this.events.length);
		const evs = flip ? rawEvents.map((e) => this._flipEvent(e)) : rawEvents;
		const homeList = (flip ? this.awayUnits : this.homeUnits).map((u) => this._unitSnap(u, flip, true));
		const awayList = (flip ? this.homeUnits : this.awayUnits).map((u) => this._unitSnap(u, flip, false));
		return {
			elapsedSec: Number(this.elapsedSec.toFixed(2)),
			finished: this.finished,
			homeWon: flip ? (!this.isDraw && !this.homeWon) : this.homeWon,
			isDraw: this.isDraw,
			homeUnits: homeList,
			awayUnits: awayList,
			events: evs,
		};
	}

	_unitSnap(u, flip = false, forceIsHome = null) {
		const ux = flip ? COLS - u.x : u.x;
		const uz = flip ? TOTAL_ROWS - u.z : u.z;
		const uFacing = flip ? (u.facing + Math.PI) % (Math.PI * 2) : u.facing;
		return {
			id: u.id,
			champId: u.champId,
			name: u.def.displayName,
			cost: u.def.cost,
			star: u.star,
			isHome: forceIsHome === null ? u.isHome : forceIsHome,
			x: Number(ux.toFixed(2)),
			z: Number(uz.toFixed(2)),
			hp: Math.round(u.hp),
			maxHp: Math.round(u.maxHp),
			shield: Math.round(u.shield),
			mana: Math.round(u.mana),
			maxMana: u.effectiveMaxMana(),
			ad: Math.round(u.ad),
			ap: Math.round(u.ap),
			as: Number(Math.max(0.25, this._effectiveAs(u)).toFixed(2)),
			armor: Math.round(u.armor),
			mr: Math.round(u.mr),
			range: u.range,
			critChance: Math.round((u.critChance || 0.25) * 100),
			critDamage: Math.round((u.critDamage || 1.40) * 100),
			omnivamp: Math.round((u.omnivamp || 0) * 100),
			damageAmp: Math.round((u.damageAmp || 0) * 100),
			durability: Math.round((u.durability || 0) * 100),
			manaRegen: Number((u.manaRegen || 0).toFixed(1)),
			effectiveCost: u.effectiveCost || u.def.cost,
			origins: u.origins,
			traitClass: u.traitClass,
			roleKey: u.role?.key || u.def.role,
			isBreezeForm: Boolean(u.isBreezeForm),
			frogVariant: u.frogVariant || 'temperate',
			zombieNautilusForm: Boolean(u.zombieNautilusForm),
			isSplitCopy: Boolean(u.isSplitCopy),
			alive: u.alive,
			stunned: u.stunSec > 0,
			statusFlags: {
				stun: u.stunSec > 0,
				burn: u.burnSec > 0,
				wound: u.woundSec > 0,
				sunder: u.sunderSec > 0,
				shred: u.shredSec > 0,
				chill: u.chillSec > 0,
				dazzle: u.dazzleSec > 0,
			},
			currentTargetId: u.currentTargetId || null,
			facing: Number(uFacing.toFixed(2)),
			isMoving: Boolean(u.isMoving && u.stunSec <= 0),
			damageDealt: Math.round(u.damageDealt),
			damageTaken: Math.round(u.damageTaken || 0),
			healingDone: Math.round(u.healingDone || 0),
			castCount: u.castCount || 0,
			permanentApStacks: u.permanentApStacks || 0,
			permanentAdStacks: u.permanentAdStacks || 0,
			ratKillStacks: u.ratKillStacks || 0,
			vultureEmpowerLeft: u.vultureEmpowerLeft || 0,
			isAlphaWildlife: Boolean(u.isAlphaWildlife),
			manaLocked: u.isManaLocked(),
			storedManaRegen: Math.round(u.storedManaRegen || 0),
			itemIds: u.itemIds,
		};
	}
}

module.exports = { CombatEngine };
