const { gameData, CHAMPS_BY_ID, ITEMS_BY_ID } = require('./traitUtils');

const SHOP_CHAMPS = gameData.champions.filter((c) => c.inShop && c.cost >= 1 && c.cost <= 5);

function availableChampPool(match, p) {
	return SHOP_CHAMPS.filter((c) => !match?._isChampUnlockable?.(c.id) || match._isChampUnlocked(p, c.id));
}
const BASE_COMPONENTS = gameData.items.filter((i) => i.category === 'COMPONENT' && !['golden_shovel', 'frying_pan'].includes(i.id));
const COMPLETED_ITEMS = gameData.items.filter((i) => i.category === 'COMPLETED');
const EMBLEM_ITEMS = gameData.items.filter((i) => i.category === 'EMBLEM');
const ARTIFACT_ITEMS = gameData.items.filter((i) => i.category === 'ARTIFACT');
const SWINE_ITEMS = gameData.items.filter((i) => i.category === 'GOLDEN_SWINE');
const AUGMENT_RESOURCE_MULT = 0.70;

function augmentGold(p, amount) {
	p.gold += Math.max(1, Math.floor(Number(amount) * AUGMENT_RESOURCE_MULT));
}

function augmentXp(match, p, amount) {
	match._addXp(p, Math.max(1, Math.floor(Number(amount) * AUGMENT_RESOURCE_MULT)));
}

const BELT_ITEMS = [
	'steraks_gage', 'nashors_tooth', 'morellonomicon', 'spirit_visage',
	'sunfire_cape', 'evenshroud', 'warmogs_armor', 'strikers_flail',
];
const SWORD_ITEMS = [
	'deathblade', 'giant_slayer', 'hextech_gunblade', 'spear_of_shojin',
	'edge_of_night', 'bloodthirster', 'steraks_gage', 'infinity_edge',
];
const STAFF_ITEMS = [
	'hextech_gunblade', 'guinsoos_rageblade', 'rabadons_deathcap', 'archangels_staff',
	'crownguard', 'ionic_spark', 'morellonomicon', 'jeweled_gauntlet',
];
const SHIMMERSCALE_ARTIFACTS = ['gamblers_blade', 'gold_collector', 'moguls_mail'];

function pick(arr) {
	if (!arr || arr.length === 0) return null;
	return arr[Math.floor(Math.random() * arr.length)];
}

function giveRandomComponent(p) {
	const it = pick(BASE_COMPONENTS);
	if (it) p.itemBench.push(it.id);
}

function giveRandomCategoryItem(p, category) {
	const list = category === 'COMPLETED' ? COMPLETED_ITEMS
		: category === 'ARTIFACT' ? ARTIFACT_ITEMS
		: category === 'GOLDEN_SWINE' ? SWINE_ITEMS
		: category === 'EMBLEM' ? EMBLEM_ITEMS
		: BASE_COMPONENTS;
	const it = pick(list);
	if (it) p.itemBench.push(it.id);
}

function giveRandomEmblems(p, count) {
	const pool = [...EMBLEM_ITEMS].sort(() => Math.random() - 0.5);
	for (let i = 0; i < Math.min(count, pool.length); i++) {
		p.itemBench.push(pool[i].id);
	}
}

function giveChamp(match, p, champId, star = 1) {
	if (!CHAMPS_BY_ID[champId]) return;
	const slot = p.bench.findIndex((b) => b === null);
	if (slot >= 0) {
		p.bench[slot] = match.createUnit(champId, star, -1, -1, slot);
		match._resolveStarUps(p);
		return;
	}
	// Overflow onto board if bench full
	for (let r = 0; r < 4; r++) {
		for (let c = 0; c < 7; c++) {
			if (!p.board[r][c]) {
				match._setUnitAt(p, { area: 'board', row: r, col: c }, match.createUnit(champId, star, -1, -1, -1));
				match._resolveStarUps(p);
				return;
			}
		}
	}
	p.gold += CHAMPS_BY_ID[champId].cost || 1;
}

function giveRandomChamp(match, p, cost, star = 1) {
	const cands = availableChampPool(match, p).filter((c) => c.cost === cost);
	const c = pick(cands);
	if (c) giveChamp(match, p, c.id, star);
}

function giveDuplicateRandomChamp(match, p, cost, copies) {
	const cands = availableChampPool(match, p).filter((c) => c.cost === cost);
	const c = pick(cands);
	if (!c) return;
	for (let i = 0; i < copies; i++) giveChamp(match, p, c.id, 1);
}

function giveDistinctRandomChamps(match, p, cost, count) {
	const cands = availableChampPool(match, p).filter((c) => c.cost === cost).sort(() => Math.random() - 0.5);
	for (let i = 0; i < Math.min(count, cands.length); i++) {
		giveChamp(match, p, cands[i].id, 1);
	}
}

function applyRecombobulator(match, p) {
	for (let r = 0; r < 4; r++) {
		for (let c = 0; c < 7; c++) {
			const u = p.board[r][c];
			if (!u || u.champId === 'ocean_coral') continue;
			const curCost = CHAMPS_BY_ID[u.champId]?.cost || 1;
			const nextCost = Math.min(5, Math.max(2, curCost + 1));
			const cands = availableChampPool(match, p).filter((ch) => ch.cost === nextCost);
			const nextDef = pick(cands);
			if (nextDef) u.champId = nextDef.id;
		}
	}
	augmentGold(p, 4);
	match._resolveStarUps(p);
}

function applyBundleOShrooms(match, p, goldTier) {
	const opts = [0, 1, 2, 3].sort(() => Math.random() - 0.5);
	for (let i = 0; i < 2; i++) {
		switch (opts[i]) {
			case 0:
				augmentGold(p, goldTier ? 12 : 6);
				break;
			case 1:
				if (goldTier) giveRandomCategoryItem(p, 'COMPLETED');
				else giveRandomComponent(p);
				break;
			case 2:
				if (goldTier) giveRandomChamp(match, p, 4, 2);
				else {
					giveRandomChamp(match, p, 3, 1);
					giveRandomChamp(match, p, 3, 1);
				}
				break;
			case 3:
				p.freeRerolls += goldTier ? 12 : 5;
				break;
		}
	}
}

function applySlightlyMagicRoll(match, p) {
	const roll = 1 + Math.floor(Math.random() * 6);
	if (roll === 1) augmentGold(p, 8);
	else if (roll === 2) { augmentXp(match, p, 10); augmentGold(p, 4); }
	else if (roll === 3) { giveRandomComponent(p); augmentGold(p, 4); }
	else if (roll === 4) { giveRandomChamp(match, p, 3, 1); giveRandomChamp(match, p, 3, 1); }
	else if (roll === 5) giveRandomCategoryItem(p, 'COMPLETED');
	else { augmentGold(p, 12); giveRandomComponent(p); }
}

function applyMagicRoll(match, p) {
	const roll = 1 + Math.floor(Math.random() * 6);
	if (roll === 1) { augmentGold(p, 16); p.freeRerolls += 4; }
	else if (roll === 2) { giveRandomCategoryItem(p, 'ARTIFACT'); augmentGold(p, 4); }
	else if (roll === 3) { giveRandomCategoryItem(p, 'COMPLETED'); giveRandomComponent(p); }
	else if (roll === 4) giveRandomChamp(match, p, 4, 2);
	else if (roll === 5) { giveRandomChamp(match, p, 5, 1); augmentGold(p, 10); }
	else { giveRandomCategoryItem(p, 'ARTIFACT'); giveRandomCategoryItem(p, 'COMPLETED'); augmentGold(p, 6); }
}

function applyCallToChaos(match, p) {
	const roll = Math.floor(Math.random() * 6);
	if (roll === 0) augmentGold(p, 66);
	else if (roll === 1) augmentXp(match, p, 58);
	else if (roll === 2) p.freeRerolls += 40;
	else if (roll === 3) p.itemBench.push('thiefs_gloves', 'thiefs_gloves', 'thiefs_gloves');
	else if (roll === 4) giveRandomChamp(match, p, 3, 3);
	else { giveRandomEmblems(p, 3); p.itemBench.push('reforger'); }
}

function hatchGoldenEgg(match, p) {
	p.goldenEggRoundsLeft = 0;
	p.itemBench.push('tacticians_crown');
	giveRandomCategoryItem(p, 'ARTIFACT');
	giveRandomCategoryItem(p, 'ARTIFACT');
	augmentGold(p, 30);
	match.log(`${p.name}: Trứng Vàng nở → +1 Vương Miện Chỉ Huy, 2 Tạo Tác & +30 Vàng!`);
}

function grantDelayedReward(match, p, r) {
	if (r.kind === 'GOLD') {
		augmentGold(p, Number(r.payload));
	} else if (r.kind === 'ITEM') {
		p.itemBench.push(r.payload);
	} else if (r.kind === 'COMPONENT') {
		const n = Number(r.payload);
		for (let i = 0; i < n; i++) giveRandomComponent(p);
	} else if (r.kind === 'COMPLETED') {
		const n = Number(r.payload);
		for (let i = 0; i < n; i++) {
			if (match?._grantAnvil) match._grantAnvil(p, 'COMPLETED');
			else giveRandomCategoryItem(p, 'COMPLETED');
		}
	} else if (r.kind === 'ARTIFACT') {
		const n = Number(r.payload);
		for (let i = 0; i < n; i++) {
			if (match?._grantAnvil) match._grantAnvil(p, 'ARTIFACT');
			else giveRandomCategoryItem(p, 'ARTIFACT');
		}
	} else if (r.kind === 'CHAMP_COST') {
		giveRandomChamp(match, p, Number(r.payload), 1);
	}
	match.log(`${p.name} nhận phần thưởng Lõi hẹn giờ (${r.kind}).`);
}

function checkLowHpTriggers(match, p) {
	if (p.chosenAugments.includes('forged_in_strength') && !p.forgedInStrengthTriggered && p.hp > 0 && p.hp < 35) {
		p.forgedInStrengthTriggered = true;
		p.hp = Math.min(100, p.hp + 10);
		giveRandomCategoryItem(p, 'COMPLETED');
		giveRandomCategoryItem(p, 'COMPLETED');
		match.log(`${p.name}: Tôi Luyện Trong Khó Khăn kích hoạt → +10 HP & 2 Trang Bị Hoàn Chỉnh!`);
	}
}

function applyImmediate(match, p, augId) {
	if (!p.chosenAugments.includes(augId)) p.chosenAugments.push(augId);
	const curRound = match.totalRounds;
	const delay = (offset, kind, payload) => p.delayedAugmentRewards.push({ triggerRound: curRound + offset, kind, payload });

	switch (augId) {
		case 'band_of_thieves': p.itemBench.push('thiefs_gloves'); break;
		case 'band_of_thieves_2': p.itemBench.push('thiefs_gloves', 'thiefs_gloves'); break;
		case 'beltsmith': { const x = pick(BELT_ITEMS); if (x) p.itemBench.push(x); break; }
		case 'swordsmith': { const x = pick(SWORD_ITEMS); if (x) p.itemBench.push(x); break; }
		case 'staffsmith': { const x = pick(STAFF_ITEMS); if (x) p.itemBench.push(x); break; }
		case 'called_shot': p.winStreak = Math.max(p.winStreak, 4); augmentGold(p, 4); break;
		case 'crit_rune': augmentGold(p, 8); break;
		case 'iron_assets': giveRandomComponent(p); augmentGold(p, 3); break;
		case 'item_grab_bag': giveRandomCategoryItem(p, 'COMPLETED'); break;
		case 'kick_start': giveRandomChamp(match, p, 2, 2); augmentGold(p, 1); break;
		case 'knowledge_download_1': augmentXp(match, p, 20); break;
		case 'knowledge_download_2': augmentXp(match, p, 30); break;
		case 'one_two_five': giveRandomComponent(p); augmentGold(p, 2); giveRandomChamp(match, p, 5, 1); break;
		case 'rolling_for_days': p.freeRerolls += 10; break;
		case 'silver_spoon': augmentXp(match, p, 10); break;
		case 'small_grab_bag': giveRandomComponent(p); giveRandomComponent(p); break;
		case 'young_wild_free': augmentGold(p, 5); break;
		case 'cybernetic_implants': p.itemBench.push('iron_sword'); break;
		case 'cybernetic_uplink': p.itemBench.push('ghast_tear'); break;
		case 'dance_party': giveChamp(match, p, 'cow', 1); giveChamp(match, p, 'squid', 1); break;
		case 'gain_21_gold': augmentGold(p, 21); break;
		case 'portable_forge': case 'living_forge':
			if (match?._grantAnvil) match._grantAnvil(p, 'ARTIFACT');
			else giveRandomCategoryItem(p, 'ARTIFACT');
			break;
		case 'trade_sector': augmentGold(p, 2); p.freeRerolls += 1; break;
		case 'espresso': p.itemBench.push('bow'); break;
		case 'duo_queue': giveRandomChamp(match, p, 5, 1); giveRandomChamp(match, p, 5, 1); giveRandomComponent(p); giveRandomComponent(p); break;
		case 'raiders_spoils': p.raiderPoints += 35; giveChamp(match, p, 'pillager', 1); giveChamp(match, p, 'vindicator', 1); break;
		case 'belt_overflow': p.itemBench.push('leather_belt', 'leather_belt', 'leather_belt', 'leather_belt'); break;
		case 'sword_overflow': p.itemBench.push('iron_sword', 'iron_sword', 'iron_sword', 'iron_sword'); break;
		case 'wand_overflow': p.itemBench.push('blaze_rod', 'blaze_rod', 'blaze_rod', 'blaze_rod'); break;
		case 'build_a_bud': giveRandomChamp(match, p, 1, 3); augmentGold(p, 9); break;
		case 'commerce_core': p.freeRerolls += 16; break;
		case 'hedge_fund': augmentGold(p, 22); break;
		case 'level_up': augmentXp(match, p, 10); break;
		case 'money_monsoon': augmentGold(p, 7); break;
		case 'one_buff_two_buff': p.itemBench.push('red_buff', 'blue_buff'); break;
		case 'royalties': p.itemBench.push('tacticians_crown'); augmentGold(p, 2); break;
		case 'unearthed_treasure': giveChamp(match, p, 'axolotl', 1); giveChamp(match, p, 'nautilus', 1); giveChamp(match, p, 'glow_squid', 1); augmentGold(p, 10); break;

		// Crowns & Crests
		case 'swine_crown': p.itemBench.push('emblem_rebel_swine'); giveRandomCategoryItem(p, 'GOLDEN_SWINE'); giveChamp(match, p, 'piglin_brute', 1); break;
		case 'undead_crown': p.itemBench.push('emblem_undead', 'protectors_vow'); giveChamp(match, p, 'bogged', 1); break;
		case 'ocean_crown': p.itemBench.push('emblem_vast_ocean', 'spear_of_shojin'); giveChamp(match, p, 'nautilus', 1); break;
		case 'raider_crown': p.itemBench.push('emblem_raider', 'giant_slayer'); giveChamp(match, p, 'evoker', 1); break;
		case 'void_crown': p.itemBench.push('emblem_void_end', 'jeweled_gauntlet'); giveChamp(match, p, 'enderman', 1); break;
		case 'sky_crown': p.itemBench.push('emblem_song_of_the_sky', 'blue_buff'); giveChamp(match, p, 'allay', 1); break;
		case 'wildlife_crown': p.itemBench.push('emblem_wildlife', 'guinsoos_rageblade'); giveChamp(match, p, 'panda', 1); break;
		case 'biome_crown': p.itemBench.push('emblem_four_blessings', 'adaptive_helm'); giveChamp(match, p, 'vex', 1); break;
		case 'ocean_crest': p.itemBench.push('emblem_vast_ocean'); giveChamp(match, p, 'dolphin', 1); break;
		case 'raider_crest': p.itemBench.push('emblem_raider'); giveChamp(match, p, 'vindicator', 1); break;
		case 'swine_crest': p.itemBench.push('emblem_rebel_swine'); giveChamp(match, p, 'hoglin', 1); break;
		case 'undead_crest': p.itemBench.push('emblem_undead'); giveChamp(match, p, 'stray', 1); break;
		case 'void_crest': p.itemBench.push('emblem_void_end'); giveChamp(match, p, 'shulker', 1); break;
		case 'biome_crest': p.itemBench.push('emblem_four_blessings'); giveChamp(match, p, 'pufferfish', 1); break;
		case 'mythic_crest': p.itemBench.push('emblem_mythic'); giveChamp(match, p, 'moobloom', 1); break;
		case 'richer_crest': p.itemBench.push('emblem_richer'); giveChamp(match, p, 'capybara', 1); break;
		case 'arthropod_crest': p.itemBench.push('emblem_arthropod'); giveChamp(match, p, 'mauler', 1); break;
		case 'villager_crest': p.itemBench.push('emblem_villager'); giveChamp(match, p, 'librarian', 1); break;
		case 'sky_crest': p.itemBench.push('emblem_song_of_the_sky'); giveChamp(match, p, 'firefly', 1); break;
		case 'wildlife_crest': p.itemBench.push('emblem_wildlife'); giveChamp(match, p, 'tiger', 1); break;
		case 'pit_fighter_crest': p.itemBench.push('emblem_pit_fighter'); giveChamp(match, p, 'boar', 1); break;
		case 'multistriker_crest': p.itemBench.push('emblem_multistriker'); giveChamp(match, p, 'dragonfly', 1); break;
		case 'disruptor_crest': p.itemBench.push('emblem_disruptor'); giveChamp(match, p, 'iceologer', 1); break;
		case 'bloodthirsty_crest': p.itemBench.push('emblem_bloodthirsty'); giveChamp(match, p, 'wolf', 1); break;
		case 'prodigy_crest': p.itemBench.push('emblem_prodigy'); giveChamp(match, p, 'cleric', 1); break;
		case 'steadfast_crest': p.itemBench.push('emblem_steadfast'); giveChamp(match, p, 'rascal', 1); break;
		case 'mythic_crown': p.itemBench.push('emblem_mythic', 'archangels_staff'); giveChamp(match, p, 'komodo_dragon', 1); break;
		case 'richer_crown': p.itemBench.push('emblem_richer', 'hand_of_justice'); giveChamp(match, p, 'lion', 1); break;
		case 'arthropod_crown': p.itemBench.push('emblem_arthropod', 'titans_resolve'); giveChamp(match, p, 'desert_scorpion', 1); break;
		case 'villager_crown': p.itemBench.push('emblem_villager', 'crownguard'); giveChamp(match, p, 'weaponsmith', 1); break;
		case 'pit_fighter_crown': p.itemBench.push('emblem_pit_fighter', 'bloodthirster'); giveChamp(match, p, 'great_white_shark', 1); break;
		case 'multistriker_crown': p.itemBench.push('emblem_multistriker', 'guinsoos_rageblade'); giveChamp(match, p, 'snow_golem', 1); break;
		case 'disruptor_crown': p.itemBench.push('emblem_disruptor', 'morellonomicon'); giveChamp(match, p, 'iceologer', 1); break;
		case 'bloodthirsty_crown': p.itemBench.push('emblem_bloodthirsty', 'bloodthirster'); giveChamp(match, p, 'piglin_brute', 1); break;
		case 'prodigy_crown': p.itemBench.push('emblem_prodigy', 'spear_of_shojin'); giveChamp(match, p, 'allay', 1); break;
		case 'steadfast_crown': p.itemBench.push('emblem_steadfast', 'gargoyle_stoneplate'); giveChamp(match, p, 'slime', 1); break;
		case 'deadeye_crest': p.itemBench.push('emblem_deadeye'); giveChamp(match, p, 'bogged', 1); break;
		case 'sorcerer_crest': p.itemBench.push('emblem_sorcerer'); giveChamp(match, p, 'evoker', 1); break;
		case 'warden_crest': p.itemBench.push('emblem_warden'); giveChamp(match, p, 'turtle', 1); break;
		case 'quickstriker_crest': p.itemBench.push('emblem_quickstriker'); giveChamp(match, p, 'dolphin', 1); break;
		case 'choreographer_crest': p.itemBench.push('emblem_choreographer'); giveChamp(match, p, 'camel', 1); break;
		case 'bruiser_crest': p.itemBench.push('emblem_bruiser'); giveChamp(match, p, 'panda', 1); break;
		case 'duelist_crest': p.itemBench.push('emblem_duelist'); giveChamp(match, p, 'vindicator', 1); break;
		case 'deadeye_crown': p.itemBench.push('emblem_deadeye', 'infinity_edge'); giveChamp(match, p, 'parched', 1); break;
		case 'sorcerer_crown': p.itemBench.push('emblem_sorcerer', 'rabadons_deathcap'); giveChamp(match, p, 'glow_squid', 1); break;
		case 'warden_crown': p.itemBench.push('emblem_warden', 'sunfire_cape'); giveChamp(match, p, 'ravager', 1); break;
		case 'renegade_crown': p.itemBench.push('emblem_renegade', 'hand_of_justice'); giveChamp(match, p, 'enderman', 1); break;
		case 'bruiser_crown': p.itemBench.push('emblem_bruiser', 'warmogs_armor'); giveChamp(match, p, 'ravager', 1); break;
		case 'duelist_crown': p.itemBench.push('emblem_duelist', 'guinsoos_rageblade'); giveChamp(match, p, 'vex', 1); break;

		// Trait / Special champions
		case 'epic_legend': p.mythicCombatsFought += 2; giveChamp(match, p, 'iceologer', 1); break;
		case 'golden_dividend': augmentGold(p, 10); p.richerPermanentDaPct += 0.06; giveChamp(match, p, 'capybara', 1); break;
		case 'hardened_carapace': giveChamp(match, p, 'mauler', 1); break;
		case 'arena_brawler': giveChamp(match, p, 'boar', 1); giveChamp(match, p, 'crab', 1); break;
		case 'rapid_barrage': giveChamp(match, p, 'dragonfly', 1); break;
		case 'dazzling_mirage': giveChamp(match, p, 'firefly', 1); giveChamp(match, p, 'glare', 1); break;
		case 'double_echo': giveChamp(match, p, 'jellyfish', 1); giveChamp(match, p, 'duck', 1); break;
		case 'warpath': giveRandomChamp(match, p, 2, 2); augmentGold(p, 6); break;
		case 'creepypasta_1':
			p.freeRerolls += 4;
			p.shop[0] = 'null_entity'; p.shop[1] = 'entity303';
			if (p.shopStar) { p.shopStar[0] = 1; p.shopStar[1] = 1; }
			if (p.shopFrogVariant) { p.shopFrogVariant[0] = null; p.shopFrogVariant[1] = null; }
			break;
		case 'creepypasta_2':
			p.freeRerolls += 10; augmentGold(p, 8);
			p.shop[0] = 'null_entity'; p.shop[1] = 'entity303'; p.shop[2] = 'herobrine';
			if (p.shopStar) { p.shopStar[0] = 1; p.shopStar[1] = 1; p.shopStar[2] = 1; }
			if (p.shopFrogVariant) { p.shopFrogVariant[0] = null; p.shopFrogVariant[1] = null; p.shopFrogVariant[2] = null; }
			break;

		// New Silver
		case 'branching_out': giveRandomEmblems(p, 1); p.itemBench.push('reforger'); break;
		case 'branching_out_plus': giveRandomEmblems(p, 1); p.itemBench.push('reforger'); augmentGold(p, 3); break;
		case 'bundle_o_shrooms': applyBundleOShrooms(match, p, false); break;
		case 'champ_delivery': giveRandomChamp(match, p, 3, 1); delay(3, 'CHAMP_COST', 4); break;
		case 'champ_delivery_plus': giveRandomChamp(match, p, 4, 1); augmentGold(p, 4); break;
		case 'champ_delivery_pp': giveRandomChamp(match, p, 5, 1); augmentGold(p, 3); break;
		case 'crafted_crafting': giveRandomComponent(p); break;
		case 'crit_rune_plus': augmentGold(p, 12); break;
		case 'feeling_lucky': augmentGold(p, 4); delay(2, 'ITEM', 'thiefs_gloves'); break;
		case 'feeling_lucky_plus': p.itemBench.push('thiefs_gloves'); augmentGold(p, 5); break;
		case 'four_four_time': augmentGold(p, 4); augmentXp(match, p, 4); p.freeRerolls += 4; break;
		case 'three_four_time': for (let i = 0; i < 3; i++) giveRandomChamp(match, p, 3, 1); augmentGold(p, 3); break;
		case 'future_focused': augmentGold(p, 10); delay(3, 'GOLD', 12); break;
		case 'latent_forge': delay(5, 'ARTIFACT', 1); break;
		case 'missed_connections': giveDistinctRandomChamps(match, p, 1, 4); augmentGold(p, 2); break;
		case 'one_twos_three':
			giveRandomChamp(match, p, 1, 1);
			giveRandomChamp(match, p, 2, 1);
			giveRandomChamp(match, p, 2, 1);
			giveRandomChamp(match, p, 3, 1);
			break;
		case 'recombobulator': applyRecombobulator(match, p); break;
		case 'reunion_show_1': giveDuplicateRandomChamp(match, p, 2, 2); augmentGold(p, 3); break;
		case 'slightly_magic_roll': applySlightlyMagicRoll(match, p); break;
		case 'silver_destiny': {
			augmentGold(p, 4);
			const extra = pick(match._rollAugments(p, 'SILVER', 1));
			if (extra) applyImmediate(match, p, extra.id);
			break;
		}
		case 'quick_streaks': augmentGold(p, 3); break;
		case 'component_buffet': giveRandomComponent(p); giveRandomComponent(p); p.itemBench.push('reforger'); break;
		case 'risky_moves': p.hp = Math.max(1, p.hp - 12); delay(4, 'GOLD', 24); break;

		// New Gold
		case 'all_that_shimmers': { const x = pick(SHIMMERSCALE_ARTIFACTS); if (x) p.itemBench.push(x); p.itemBench.push('magnetic_remover'); break; }
		case 'armed_and_generous': giveRandomCategoryItem(p, 'COMPLETED'); break;
		case 'backline_blueprint': p.itemBench.push('bow', 'blaze_rod'); break;
		case 'beltsmith_2': { const x = pick(BELT_ITEMS); if (x) p.itemBench.push(x); p.itemBench.push('leather_belt'); augmentGold(p, 4); break; }
		case 'staffsmith_2': { const x = pick(STAFF_ITEMS); if (x) p.itemBench.push(x); p.itemBench.push('blaze_rod'); augmentGold(p, 4); break; }
		case 'swordsmith_2': { const x = pick(SWORD_ITEMS); if (x) p.itemBench.push(x); p.itemBench.push('iron_sword'); augmentGold(p, 4); break; }
		case 'booster_pack': giveRandomChamp(match, p, 3, 2); giveRandomComponent(p); break;
		case 'bundle_o_shrooms_2': applyBundleOShrooms(match, p, true); break;
		case 'cluttered_mind': for (let i = 0; i < 3; i++) giveRandomChamp(match, p, 1, 1); break;
		case 'cognitive_overload': augmentXp(match, p, 18); p.freeRerolls += 6; break;
		case 'cry_me_a_river': p.itemBench.push('ghast_tear'); break;
		case 'double_trouble': giveDuplicateRandomChamp(match, p, 2, 2); break;
		case 'epoch': augmentXp(match, p, 6); p.freeRerolls += 3; break;
		case 'frontline_foundation': p.itemBench.push('iron_chestplate', 'leather_belt'); break;
		case 'gain_28_gold': augmentGold(p, 28); break;
		case 'hustler': augmentGold(p, 6); break;
		case 'legion_of_threes': giveRandomChamp(match, p, 3, 1); giveRandomChamp(match, p, 3, 1); break;
		case 'magic_roll': applyMagicRoll(match, p); break;
		case 'promised_protection': p.itemBench.push('protectors_vow'); break;
		case 'reunion_show_2': giveDuplicateRandomChamp(match, p, 3, 2); augmentGold(p, 5); break;
		case 'slammin': giveRandomComponent(p); break;
		case 'spreading_roots': giveRandomEmblems(p, 2); p.itemBench.push('magnetic_remover'); break;
		case 'spreading_roots_plus': giveRandomEmblems(p, 2); p.itemBench.push('reforger'); augmentGold(p, 4); break;
		case 'trade_sector_plus': augmentGold(p, 8); p.freeRerolls += 1; break;
		case 'urf_emblem': p.itemBench.push('golden_shovel', 'frying_pan'); break;
		case 'worth_the_wait_1': {
			const c = pick(availableChampPool(match, p).filter((ch) => ch.cost === 1));
			if (c) { p.worthTheWait1ChampId = c.id; giveChamp(match, p, c.id, 1); }
			break;
		}
		case 'gold_destiny': {
			augmentGold(p, 6);
			const extra = pick(match._rollAugments(p, 'GOLD', 1));
			if (extra) applyImmediate(match, p, extra.id);
			break;
		}

		// New Prismatic
		case 'buried_treasures_3':
			giveRandomComponent(p);
			for (let i = 1; i <= 5; i++) delay(i, 'COMPONENT', 1);
			break;
		case 'call_to_chaos': applyCallToChaos(match, p); break;
		case 'deadlier_blades': p.itemBench.push('deathblade'); break;
		case 'deadlier_caps': p.itemBench.push('rabadons_deathcap'); break;
		case 'flexible': giveRandomEmblems(p, 1); break;
		case 'forged_in_strength': giveRandomCategoryItem(p, 'ARTIFACT'); checkLowHpTriggers(match, p); break;
		case 'golden_egg': p.goldenEggRoundsLeft = 9; break;
		case 'golden_gamble': augmentGold(p, 10); giveRandomCategoryItem(p, 'GOLDEN_SWINE'); giveRandomCategoryItem(p, 'GOLDEN_SWINE'); break;
		case 'invested_plus': augmentGold(p, 26); break;
		case 'invested_pp': augmentGold(p, 45); break;
		case 'luxury_subscription': augmentGold(p, 10); giveRandomComponent(p); giveRandomChamp(match, p, 4, 1); break;
		case 'min_max':
			giveRandomCategoryItem(p, 'ARTIFACT');
			giveRandomCategoryItem(p, 'COMPLETED');
			p.itemBench.push('magnetic_remover', 'reforger');
			break;
		case 'nesting_anvils':
			if (match?._grantAnvil) {
				match._grantAnvil(p, 'COMPONENT');
				match._grantAnvil(p, 'COMPONENT');
				match._grantAnvil(p, 'COMPONENT');
			} else {
				giveRandomComponent(p); giveRandomComponent(p); giveRandomComponent(p);
			}
			delay(3, 'COMPLETED', 2);
			break;
		case 'prismatic_destiny': {
			augmentGold(p, 10);
			const extra = pick(match._rollAugments(p, 'PRISMATIC', 1));
			if (extra) applyImmediate(match, p, extra.id);
			break;
		}
		case 'prismatic_ticket': p.freeRerolls += 6; break;
		case 'shimmerscale_essence': p.itemBench.push('gamblers_blade', 'moguls_mail'); augmentGold(p, 12); break;
		case 'shopping_spree': augmentGold(p, 4); break;
		case 'sweet_treats': giveRandomCategoryItem(p, 'ARTIFACT'); break;
		case 'tacticians_kitchen': giveRandomEmblems(p, 1); delay(3, 'ITEM', 'tacticians_cape'); break;
		case 'trait_tree': giveRandomEmblems(p, 3); p.itemBench.push('magnetic_remover'); break;
		case 'three_steps_ahead': augmentGold(p, 15); p.threeStepsAheadRemaining = 3; break;
		case 'urfs_grab_bag':
			p.itemBench.push('golden_shovel', 'frying_pan');
			giveRandomComponent(p); giveRandomComponent(p);
			augmentGold(p, 6);
			break;
		case 'worth_the_wait_2': {
			const c = pick(availableChampPool(match, p).filter((ch) => ch.cost === 2));
			if (c) { p.worthTheWait2ChampId = c.id; giveChamp(match, p, c.id, 1); }
			break;
		}
		case 'late_game_specialist': if (p.level >= 9) augmentGold(p, 27); break;
		case 'epic_rolldown': if (p.level >= 8) p.freeRerolls += 20; break;
		default: break;
	}
}

function onLevelUp(match, p, newLevel) {
	if (p.chosenAugments.includes('late_game_specialist') && newLevel === 9) augmentGold(p, 27);
	if (p.chosenAugments.includes('epic_rolldown') && newLevel === 8) p.freeRerolls += 20;
	if (p.chosenAugments.includes('caretakers_favor') && newLevel >= 5 && newLevel <= 8) giveRandomComponent(p);
	if (p.chosenAugments.includes('birthday_reunion')) {
		if (newLevel === 6) { giveRandomComponent(p); augmentGold(p, 4); }
		else if (newLevel === 9) giveRandomChamp(match, p, 5, 2);
	}
	if (p.chosenAugments.includes('birthday_present')) {
		const cost = Math.max(1, Math.min(5, newLevel - 4));
		giveRandomChamp(match, p, cost, 2);
		augmentGold(p, 2);
	}
	if (p.chosenAugments.includes('shopping_spree')) p.freeRerolls += newLevel + 1;
	if (p.chosenAugments.includes('upward_mobility')) {
		p.hp = Math.min(100, p.hp + 2);
		p.freeRerolls += 2;
	}
}

function applyRoundStart(match, p, roundNumber) {
	if (p.chosenAugments.includes('trade_sector') || p.chosenAugments.includes('trade_sector_plus')) p.freeRerolls += 1;
	if (p.chosenAugments.includes('commerce_core')) p.freeRerolls += 3;
	if (p.chosenAugments.includes('money_monsoon')) augmentGold(p, 7);
	if (p.chosenAugments.includes('royalties')) augmentGold(p, 2);
	if (p.chosenAugments.includes('hustler')) augmentGold(p, 3);
	if (p.chosenAugments.includes('living_forge') && roundNumber > 0 && roundNumber % 5 === 0) {
		if (match?._grantAnvil) match._grantAnvil(p, 'ARTIFACT');
		else giveRandomCategoryItem(p, 'ARTIFACT');
		match.log(`${p.name}: Lò Rèn Sống tạo +1 Đe Trang Bị Tạo Tác!`);
	}
	if (p.chosenAugments.includes('invested_plus') && p.gold >= 50) {
		p.freeRerolls += 2 + Math.max(0, Math.floor((p.gold - 50) / 10));
	}
	if (p.chosenAugments.includes('invested_pp') && p.gold >= 50) p.freeRerolls += 3;
	if (p.chosenAugments.includes('worth_the_wait_1') && p.worthTheWait1ChampId) giveChamp(match, p, p.worthTheWait1ChampId, 1);
	if (p.chosenAugments.includes('worth_the_wait_2') && p.worthTheWait2ChampId) giveChamp(match, p, p.worthTheWait2ChampId, 1);

	if (p.goldenEggRoundsLeft > 0) {
		p.goldenEggRoundsLeft--;
		if (p.goldenEggRoundsLeft <= 0) hatchGoldenEgg(match, p);
	}

	if (p.delayedAugmentRewards.length > 0) {
		const remain = [];
		for (const r of p.delayedAugmentRewards) {
			if (roundNumber >= r.triggerRound) grantDelayedReward(match, p, r);
			else remain.push(r);
		}
		p.delayedAugmentRewards = remain;
	}
}

function applyStageStart(match, p) {
	if (p.chosenAugments.includes('epoch')) {
		augmentXp(match, p, 6);
		p.freeRerolls += 3;
	}
	if (p.chosenAugments.includes('flexible')) giveRandomEmblems(p, 1);
	if (p.chosenAugments.includes('luxury_subscription')) {
		augmentGold(p, 10);
		giveRandomComponent(p);
		giveRandomChamp(match, p, 4, 1);
	}
}

function applyPostPvpCombat(match, p, won, oppMoreHp) {
	p.earlyLearningsCombats++;
	if (p.chosenAugments.includes('kingslayer') && won) augmentGold(p, oppMoreHp ? 5 : 1);
	if (p.chosenAugments.includes('keeping_tempo')) {
		const twoPlus = p.getBoardUnits().filter((u) => u.champId !== 'ocean_coral' && u.star >= 2).length;
		if (twoPlus >= 2) { augmentXp(match, p, 2); augmentGold(p, 1); }
	}
	if (p.chosenAugments.includes('calculated_loss') && !won) { augmentGold(p, 2); p.freeRerolls += 1; }
	if (p.chosenAugments.includes('clear_mind') && p.bench.every((b) => b === null)) augmentXp(match, p, 4);
	if (p.chosenAugments.includes('cluttered_mind') && p.bench.every((b) => b !== null)) augmentXp(match, p, 4);
	if (p.chosenAugments.includes('patient_study')) augmentXp(match, p, won ? 2 : 4);
	if (p.chosenAugments.includes('slammin')) {
		const hasComp = p.itemBench.some((id) => ITEMS_BY_ID[id]?.category === 'COMPONENT');
		if (!hasComp) augmentXp(match, p, 3);
	}
	if (p.chosenAugments.includes('cloning')) {
		const elig = p.getBoardUnits().filter((u) => {
			const def = CHAMPS_BY_ID[u.champId];
			return u.champId !== 'ocean_coral' && def && def.inShop && def.cost <= 4;
		});
		const picked = pick(elig);
		if (picked) giveChamp(match, p, picked.champId, 1);
	}
	if (p.chosenAugments.includes('three_steps_ahead') && p.threeStepsAheadRemaining > 0) {
		p.threeStepsAheadRemaining--;
		augmentGold(p, 4);
		augmentXp(match, p, 4);
	}
	if (won && p.goldenEggRoundsLeft > 0) {
		p.goldenEggRoundsLeft--;
		if (p.goldenEggRoundsLeft <= 0) hatchGoldenEgg(match, p);
	}
	checkLowHpTriggers(match, p);
}

function applyCombatStart(owner, allies, traits) {
	if (!owner?.chosenAugments?.length) return;
	const frontRowCount = allies.filter((u) => u.champId !== 'ocean_coral' && u.boardRow === 3).length;
	const backRowCount = allies.filter((u) => u.champId !== 'ocean_coral' && u.boardRow === 0).length;

	let activeTraits = 0;
	for (const t of Object.values(traits.originTiers || {})) if (t > 0) activeTraits++;
	for (const t of Object.values(traits.classTiers || {})) if (t > 0) activeTraits++;

	let completedItemCount = 0;
	for (const u of allies) {
		if (u.champId === 'ocean_coral') continue;
		for (const id of u.itemIds) {
			const cat = ITEMS_BY_ID[id]?.category;
			if (cat === 'COMPLETED' || cat === 'ARTIFACT' || cat === 'GOLDEN_SWINE' || cat === 'TACTICIAN') completedItemCount++;
		}
	}

	let ownedEmblems = 0;
	for (const id of owner.itemBench || []) if (ITEMS_BY_ID[id]?.category === 'EMBLEM') ownedEmblems++;
	for (const u of owner.getAllOwnedUnits()) for (const id of u.itemIds || []) if (ITEMS_BY_ID[id]?.category === 'EMBLEM') ownedEmblems++;

	const copyCounts = {};
	for (const u of allies) {
		if (u.champId !== 'ocean_coral') copyCounts[u.champId] = (copyCounts[u.champId] || 0) + 1;
	}

	for (const aug of owner.chosenAugments) {
		for (const u of allies) {
			if (u.champId === 'ocean_coral') continue;
			switch (aug) {
				case 'boxing_lessons': u.maxHp += 30 * frontRowCount; u.hp += 30 * frontRowCount; break;
				case 'crit_rune': u.critChance += 0.05; break;
				case 'crit_rune_plus': u.critChance += 0.08; break;
				case 'fighter_flight_1': if (u.role.isFighter || u.role.key?.startsWith('ASSASSIN')) u.as *= 1.10; break;
				case 'fighter_flight_2': if (u.role.isFighter || u.role.key?.startsWith('ASSASSIN')) u.as *= 1.18; break;
				case 'focused_fire': u.ad *= 1.10; break;
				case 'glass_cannon_1': if (u.boardRow === 0) { u.hp *= 0.80; u.damageAmp += 0.16; } break;
				case 'glass_cannon_2': if (u.boardRow === 0) { u.hp *= 0.80; u.damageAmp += 0.25; } break;
				case 'group_hug_1': case 'group_hug_2': {
					const perAdj = aug === 'group_hug_2' ? 10 : 7;
					const adj = allies.filter((o) => o !== u && o.champId !== 'ocean_coral' && Math.abs(o.boardRow - u.boardRow) <= 1 && Math.abs(o.boardCol - u.boardCol) <= 1).length;
					u.armor += perAdj * adj; u.mr += perAdj * adj;
					break;
				}
				case 'makeshift_armor_1': if (u.itemIds.length === 0) { u.armor += 30; u.mr += 30; } break;
				case 'makeshift_armor_2': if (u.itemIds.length === 0) { u.armor += 50; u.mr += 50; } break;
				case 'bodyguard_training': { const b = 15 + 2 * owner.level; u.armor += b; u.mr += b; break; }
				case 'cybernetic_implants': if (u.itemIds.length > 0) { u.maxHp += 100; u.hp += 100; u.ad *= 1.15; } break;
				case 'cybernetic_uplink': if (u.itemIds.length > 0) { u.maxHp += 100; u.hp += 100; u.manaRegen += 2; } break;
				case 'plot_armor': u.armor += 10; u.mr += 10; break;
				case 'tons_of_stats': u.maxHp += 44; u.hp += 44; u.ad *= 1.04; u.ap += 4; u.as *= 1.04; u.armor += 4; u.mr += 4; break;
				case 'tons_of_stats_prismatic': u.maxHp += 88; u.hp += 88; u.ad *= 1.08; u.ap += 8; u.as *= 1.08; u.armor += 8; u.mr += 8; break;
				case 'espresso': u.as *= 1.10; break;
				case 'giant_and_mighty': u.maxHp = (u.maxHp + 225) * 1.10; u.hp = u.maxHp; break;
				case 'hold_the_line': if (u.boardRow < 2) { u.ad *= 1 + 0.11 * frontRowCount; u.ap += 11 * frontRowCount; } break;
				case 'caster_apprentice': if (u.role.isCaster) u.ap += 18; break;
				case 'fighter_apprentice': if (u.role.isFighter) { u.ad *= 1.15; u.as *= 1.15; } break;
				case 'marksman_apprentice': if (u.role.isMarksman) { u.ad *= 1.12; u.ap += 12; u.as *= 1.15; } break;
				case 'tank_apprentice': if (u.role.isTank) { u.maxHp += 150; u.hp += 150; u.armor += 20; u.mr += 20; } break;
				case 'strange_duet_1': if (backRowCount === 2 && u.boardRow === 0) { u.ad *= 1.20; u.ap += 20; } break;
				case 'strange_duet_2': if (backRowCount === 2 && u.boardRow === 0) { u.ad *= 1.35; u.ap += 35; u.as *= 1.15; } break;
				case 'strange_duet_3': if (backRowCount === 2 && u.boardRow === 0) { u.ad *= 1.55; u.ap += 55; u.as *= 1.30; u.omnivamp += 0.20; } break;
				case 'find_your_center': if (u.boardRow === 3 && u.boardCol === 3) { u.damageAmp += 0.15; u.maxHp *= 1.20; u.hp = u.maxHp; } break;
				case 'twin_guardians': if (frontRowCount === 2 && u.boardRow === 3) { u.armor += 35; u.mr += 35; u.maxHp += 150; u.hp += 150; } break;
				case 'verticality_1': u.maxHp += 10 * activeTraits; u.hp += 10 * activeTraits; u.as *= 1 + 0.02 * activeTraits; break;
				case 'verticality_2': u.maxHp += 20 * activeTraits; u.hp += 20 * activeTraits; u.as *= 1 + 0.04 * activeTraits; break;
				case 'verticality_3': u.maxHp += 35 * activeTraits; u.hp += 35 * activeTraits; u.as *= 1 + 0.07 * activeTraits; break;
				case 'armed_and_generous': u.maxHp += 40 * completedItemCount; u.hp += 40 * completedItemCount; break;
				case 'backline_blueprint': if (u.boardRow < 2) { u.as *= 1.12; u.ap += 10; } break;
				case 'frontline_foundation': if (u.boardRow >= 2) { u.maxHp += 220; u.hp += 220; u.armor += 15; u.mr += 15; } break;
				case 'double_trouble': if (copyCounts[u.champId] === 2) { u.ad *= 1.30; u.ap += 30; u.armor += 30; u.mr += 30; } break;
				case 'early_learnings': { const b = 8 + 2 * (owner.earlyLearningsCombats || 0); u.ad *= 1 + b / 100; u.ap += b; break; }
				case 'gilded_steel': if (u.boardRow >= 2) { u.maxHp *= 1.15; u.hp = u.maxHp; u.shield += u.maxHp * 0.12; } break;
				case 'investment_strategy_1': { const hp = Math.min(300, owner.gold * 6); u.maxHp += hp; u.hp += hp; break; }
				case 'investment_strategy_2': { const hp = Math.min(700, owner.gold * 10); u.maxHp += hp; u.hp += hp; break; }
				case 'late_game_scaling': { const pct = 0.10 + Math.max(0, owner.level - 5) * 0.03; u.ad *= 1 + pct; u.ap += pct * 100; u.as *= 1 + pct; break; }
				case 'legion_of_threes': if (u.def.cost === 3) { u.maxHp += 200; u.hp += 200; u.as *= 1.18; u.ad *= 1.12; u.ap += 12; } break;
				case 'promised_protection': u.shield += u.maxHp * 0.15; break;
				case 'urf_emblem': if (u.itemIds.some((id) => ITEMS_BY_ID[id]?.category === 'EMBLEM')) { u.as *= 1.25; u.maxHp += 250; u.hp += 250; } break;
				case 'comeback_story': { const mis = Math.max(0, 100 - owner.hp); u.damageAmp += mis * 0.015; u.maxHp += mis * 6; u.hp += mis * 6; break; }
				case 'deadlier_blades': { const c = u.itemIds.filter((id) => id === 'deathblade').length; if (c > 0) { u.ad *= 1 + 0.25 * c; u.damageAmp += 0.15 * c; } break; }
				case 'deadlier_caps': { const c = u.itemIds.filter((id) => id === 'rabadons_deathcap').length; if (c > 0) { u.ap += 25 * c; u.damageAmp += 0.15 * c; } break; }
				case 'flexible': if (ownedEmblems > 0) { u.maxHp += 50 * ownedEmblems; u.hp += 50 * ownedEmblems; } break;
				case 'mad_science': u.maxHp *= 1.20; u.hp = u.maxHp; u.ad *= 1.20; u.ap += 20; u.as *= 1.20; u.armor = Math.max(0, u.armor - 15); u.mr = Math.max(0, u.mr - 15); break;
				case 'sweet_treats': u.maxHp += 120 * completedItemCount; u.hp += 120 * completedItemCount; break;
				case 'epic_legend': if (u.hasOrigin('MYTHIC')) { u.ad *= 1.12; u.ap += 12; } break;
				case 'hardened_carapace': if (u.hasOrigin('ARTHROPOD')) { u.armor += 18; u.mr += 18; u.omnivamp += 0.10; } break;
				case 'arena_brawler': if (u.hasClass('PIT_FIGHTER')) { u.maxHp += 180; u.hp += 180; u.as *= 1.12; } break;
				case 'rapid_barrage': if (u.hasClass('MULTISTRIKER')) { u.as *= 1.15; u.critChance += 0.12; } break;
				case 'dazzling_mirage': if (u.hasClass('DISRUPTOR')) { u.ap += 22; u.maxHp += 150; u.hp += 150; } break;
				case 'double_echo': if (u.hasClass('REPLICATOR')) { u.ap += 22; const b = u.maxHp * 0.15; u.maxHp += b; u.hp += b; } break;
			}
		}
	}
}

module.exports = {
	applyImmediate,
	onLevelUp,
	applyRoundStart,
	applyStageStart,
	applyPostPvpCombat,
	applyCombatStart,
};
