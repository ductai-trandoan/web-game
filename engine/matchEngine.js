const {
	gameData,
	CHAMPS_BY_ID,
	ITEMS_BY_ID,
	AUGMENTS_BY_ID,
	computeTeamTraits,
} = require('./traitUtils');
const { CombatEngine } = require('./combatEngine');
const augmentEffects = require('./augmentEffects');

const XP_TO_NEXT = [0, 2, 2, 6, 10, 20, 36, 60, 82, 100, 0];
const SHOP_ODDS = {
	1: [100, 0, 0, 0, 0],
	2: [100, 0, 0, 0, 0],
	3: [75, 25, 0, 0, 0],
	4: [55, 30, 15, 0, 0],
	5: [45, 33, 20, 2, 0],
	6: [30, 40, 25, 5, 0],
	7: [19, 30, 40, 10, 1],
	8: [17, 24, 32, 24, 3],
	9: [15, 18, 25, 30, 12],
	10: [5, 10, 20, 40, 25],
};
const COPIES_BY_COST = { 1: 30, 2: 25, 3: 18, 4: 10, 5: 9 };
const SHOP_CHAMPS = gameData.champions.filter((c) => c.inShop && c.cost >= 1 && c.cost <= 5);
function fielded(p, champId, minStar = 1, minItems = 0, itemId = null) {
	return p.getBoardUnits().some((u) => u.champId === champId && u.star >= minStar && (u.itemIds?.length || 0) >= minItems && (!itemId || u.itemIds.includes(itemId)));
}
function fieldedAny(p, champIds, minStar = 1, minItems = 0) {
	return champIds.some((id) => fielded(p, id, minStar, minItems));
}
const UNLOCKABLE_CHAMPIONS = [
	// Early unlocks use recognizable mob pairings and item builds.
	['zombie', (p) => p.level >= 2 && fielded(p, 'skeleton', 2, 1)],
	['skeleton', (p, m) => m.stage === 1 && p.shopRerolls >= 3, 'reroll'],
	['farmer', (p) => p.level >= 3 && fielded(p, 'mooshroom', 2)],
	['toolsmith', (p) => p.level >= 3 && fielded(p, 'farmer', 1, 1)],
	['witch', (p) => p.level >= 3 && fielded(p, 'vindicator', 2, 1)],
	['drowned', (p) => p.level >= 3 && fielded(p, 'zombie', 2, 1)],
	['stray', (p) => p.level >= 4 && fielded(p, 'skeleton', 2, 1, 'last_whisper')],
	['piglin', (p) => p.level >= 4 && fielded(p, 'hoglin', 2, 1)],
	['evoker', (p) => p.level >= 4 && fieldedAny(p, ['pillager', 'vindicator'], 2, 1)],
	['bogged', (p) => p.level >= 4 && fielded(p, 'skeleton', 2, 1)],
	['shulker', (p) => p.level >= 5 && fielded(p, 'endermite', 2, 1)],
	['guardian', (p) => p.level >= 5 && fielded(p, 'turtle', 2, 2)],
	['librarian', (p) => p.level >= 5 && fieldedAny(p, ['farmer', 'toolsmith', 'armorer'], 2, 1)],
	['iceologer', (p) => p.level >= 5 && fieldedAny(p, ['stray', 'snow_golem'], 2, 1)],
	['ravager', (p) => p.level >= 6 && fieldedAny(p, ['pillager', 'vindicator'], 2, 1)],
	['piglin_brute', (p) => p.level >= 6 && fielded(p, 'piglin', 2, 1)],
	['slime', (p) => p.level >= 6 && fieldedAny(p, ['creeper_1', 'creeper_2', 'creeper_3'], 2, 1)],
	['weaponsmith', (p) => p.level >= 6 && fielded(p, 'toolsmith', 2, 1)],
	['allay', (p) => p.level >= 6 && fieldedAny(p, ['firefly', 'parrot'], 2, 1)],
	['enderman', (p) => p.level >= 6 && fielded(p, 'endermite', 2, 1)],
	['nautilus', (p) => p.level >= 6 && fielded(p, 'drowned', 2, 1)],
	['sniffer', (p) => p.level >= 6 && fieldedAny(p, ['mooshroom', 'tadpole'], 2, 1)],
	['snow_golem', (p) => p.level >= 6 && fielded(p, 'stray', 2, 2)],
	['great_white_shark', (p) => p.level >= 6 && fieldedAny(p, ['dolphin', 'nautilus'], 2, 1)],
	// Late unlocks are tied to their closest in-game predecessor.
	['illusioner', (p) => p.level >= 7 && fielded(p, 'evoker', 2, 1)],
	['magma_cube', (p) => p.level >= 7 && fielded(p, 'slime', 2, 1)],
	['ghast', (p) => p.level >= 7 && fielded(p, 'allay', 2, 1)],
	['warden', (p) => p.level >= 8 && fielded(p, 'guardian', 2, 2)],
	['blaze_breeze', (p) => p.level >= 8 && fieldedAny(p, ['witch', 'evoker'], 2, 1)],
	['wildfire', (p) => p.level >= 8 && fielded(p, 'magma_cube', 2, 1)],
].filter(([id]) => CHAMPS_BY_ID[id]);
const UNLOCKABLE_IDS = new Set(UNLOCKABLE_CHAMPIONS.map(([id]) => id));
const BASE_COMPONENTS = gameData.items.filter((i) => i.category === 'COMPONENT' && !['golden_shovel', 'frying_pan'].includes(i.id));
const CAROUSEL_COMPONENT_IDS = BASE_COMPONENTS.map((i) => i.id);
const COMPLETED_ITEMS = gameData.items.filter((i) => i.category === 'COMPLETED');
const EMBLEM_ITEMS = gameData.items.filter((i) => i.category === 'EMBLEM');
const ARTIFACT_ITEMS = gameData.items.filter((i) => i.category === 'ARTIFACT');

// Stage gates for augments (2 = Lõi 1 [2-1], 3 = Lõi 2 [3-2], 4 = Lõi cuối [4-2])
const AUGMENT_STAGE_LIMITS = {
	// Only Lõi 1 (2-1): early openers, scaling-by-round, level-milestone rewards
	branching_out: { max: 2 },
	called_shot: { max: 2 },
	feeling_lucky: { max: 2 },
	kick_start: { max: 2 },
	late_game_specialist: { min: 3 },
	latent_forge: { min: 3 },
	missed_connections: { max: 2 },
	one_twos_three: { max: 2 },
	risky_moves: { min: 3 },
	birthday_reunion: { min: 3 },
	caretakers_favor: { max: 2 },
	clear_mind: { max: 2 },
	cluttered_mind: { max: 2 },
	early_learnings: { max: 2 },
	hustler: { max: 2 },
	patient_study: { max: 2 },
	warpath: { max: 2 },
	worth_the_wait_1: { max: 2 },
	birthday_present: { min: 3 },
	build_a_bud: { min: 3 },
	shopping_spree: { min: 3 },
	upward_mobility: { min: 3 },
	worth_the_wait_2: { min: 3 },
	knowledge_download_1: { min: 3 },
	silver_spoon: { min: 3 },
	rolling_for_days: { min: 3 },
	cognitive_overload: { min: 3 },
	magic_roll: { min: 3 },

	// Lõi 1–2 only (not 4-2): multi-round / multi-stage delayed payoffs
	future_focused: { min: 3 },
	good_for_something: { max: 3 },
	keeping_tempo: { max: 3 },
	kingslayer: { max: 3 },
	calculated_loss: { max: 3 },
	epoch: { max: 3 },
	buried_treasures_3: { max: 3 },
	cloning: { max: 3 },
	flexible: { max: 3 },
	luxury_subscription: { max: 3 },
	nesting_anvils: { max: 3 },
	tacticians_kitchen: { max: 3 },
	three_steps_ahead: { max: 3 },

	// Lõi 2–3 only (not 2-1): upgraded "+" versions, high-cost spikes, mid/late checks
	branching_out_plus: { min: 3 },
	champ_delivery_plus: { min: 3 },
	crit_rune_plus: { min: 3 },
	recombobulator: { min: 4 },
	three_four_time: { min: 3 },
	champ_delivery: { min: 3 },
	epic_rolldown: { min: 3 },
	gain_21_gold: { min: 3 },
	late_game_scaling: { min: 3 },
	legion_of_threes: { min: 3 },
	reunion_show_2: { min: 3 },
	spreading_roots_plus: { min: 3 },
	trade_sector_plus: { min: 3 },
	forged_in_strength: { min: 3 },
	golden_egg: { min: 3 },
	invested_plus: { min: 3 },
	verticality_3: { min: 3 },

	// Lõi cuối only (4-2): massive immediate gold / 5-cost / endgame capstones
	champ_delivery_pp: { min: 4 },
	feeling_lucky_plus: { min: 4 },
	one_two_five: { min: 4 },
	duo_queue: { min: 4 },
	gain_28_gold: { min: 4 },
	call_to_chaos: { min: 4 },
	invested_pp: { min: 4 },
	money_monsoon: { min: 4 },
};

function isAugmentAllowedAtStage(augId, augStage) {
	const lim = AUGMENT_STAGE_LIMITS[augId];
	if (!lim) return true;
	if (lim.min !== undefined && augStage < lim.min) return false;
	if (lim.max !== undefined && augStage > lim.max) return false;
	return true;
}
const SWINE_ITEMS = gameData.items.filter((i) => i.category === 'GOLDEN_SWINE');

let nextUid = 1;
function makeUnit(champId, star = 1, boardRow = -1, boardCol = -1, benchSlot = -1) {
	return {
		uid: `u_${nextUid++}`,
		champId,
		star,
		itemIds: [],
		boardRow,
		boardCol,
		benchSlot,
		zombieNautilusForm: false,
		isAlphaWildlife: false,
		frogVariant: ['temperate', 'warm', 'cold'][Math.floor(Math.random() * 3)],
		permanentApStacks: 0,
		permanentAdStacks: 0,
		ratKillStacks: 0,
		boardPlacementSeq: 0,
		overflowSellPending: false,
	};
}

class PlayerSeat {
	constructor(seatIndex, clientId, name, isBot) {
		this.seatIndex = seatIndex;
		this.clientId = clientId; // null for bots
		this.name = name;
		this.isBot = isBot;
		this.hp = 100;
		this.eliminated = false;
		this.eliminationRound = null;
		this.eliminationHp = null;
		this.eliminationPreviousHp = null;
		this.eliminationRoll = 0;
		this.eliminationSequence = null;
		this.gold = 4;
		this.level = 1;
		this.xp = 0;
		this.winStreak = 0;
		this.lossStreak = 0;
		this.shopRerolls = 0;
		this.freeRerolls = 0;
		this.shopLocked = false;
		this.shop = [null, null, null, null, null];
		this.board = Array.from({ length: 4 }, () => Array(7).fill(null));
		this.bench = Array(9).fill(null);
		this.itemBench = [];
		this.removers = 5;
		this.pendingAnvils = [];
		this.rebelSwineMatchItems = [...SWINE_ITEMS.map((x) => x.id)].sort(() => Math.random() - 0.5);
		this.grantedSwineItemCount = 0;
		this.traitGrantedSwineItems = [];
		this.chosenAugments = [];
		this.pendingAugments = [];
		this.augmentRerollsUsed = [false, false, false];
		this.raiderPoints = 0;
		this.raiderChestsOpened = 0;
		this.mythicCombatsFought = 0;
		this.richerPermanentDaPct = 0;
		this.richerSpentThisRound = 0;
		this.richerTriggeredThisRound = false;
		this.wildlifeCombatCounter = 0;
		this.nextShopOverrunWildlife = false;
		this.shopStar = [1, 1, 1, 1, 1];
		this.shopFrogVariant = [null, null, null, null, null];
		this.lockedFrogVariant = null;
		this.pinnedOrigin = null;
		this.pinnedClass = null;
		this.scoutSeat = seatIndex;
		this.delayedAugmentRewards = [];
		this.goldenEggRoundsLeft = 0;
		this.worthTheWait1ChampId = null;
		this.worthTheWait2ChampId = null;
		this.threeStepsAheadRemaining = 0;
		this.forgedInStrengthTriggered = false;
		this.earlyLearningsCombats = 0;
		this.boardPlacementSeq = 0;
		this.overflowSellUid = null;
		this.boysCosts = {};
		this.unlockedChamps = [];
		this.pendingUnlockedChamps = [];
		this.unlockNotifications = [];
	}

	maxTeamSize() {
		let cap = this.level;
		for (const u of this.getBoardUnits()) {
			for (const id of u.itemIds) {
				if (id === 'tacticians_crown' || id === 'tacticians_cape' || id === 'tacticians_shield') cap++;
			}
		}
		if (this.chosenAugments.includes('royalties')) cap++;
		if (this.chosenAugments.includes('cursed_crown')) cap += 2;
		const traits = this.computeTraits();
		if ((traits.originTiers.WILDLIFE || 0) >= 4) cap += 2;
		if ((traits.originCounts.GOLEM || 0) >= 4) cap += 1;
		return cap;
	}

	usedSlots() {
		let used = 0;
		for (const u of this.getBoardUnits()) {
			if (u.champId === 'ocean_coral') continue;
			used += CHAMPS_BY_ID[u.champId]?.teamSlots ?? 1;
		}
		return used;
	}

	getBoardUnits() {
		const list = [];
		for (let r = 0; r < 4; r++) {
			for (let c = 0; c < 7; c++) {
				if (this.board[r][c]) list.push(this.board[r][c]);
			}
		}
		return list;
	}

	getAllOwnedUnits() {
		const list = this.getBoardUnits();
		for (const u of this.bench) if (u) list.push(u);
		return list;
	}

	computeTraits() {
		return computeTeamTraits(this.getBoardUnits(), this.bench);
	}

	addXp(amount) {
		const gainedLevels = [];
		this.xp += amount;
		while (this.level < 10 && this.xp >= XP_TO_NEXT[this.level]) {
			this.xp -= XP_TO_NEXT[this.level];
			this.level++;
			gainedLevels.push(this.level);
		}
		if (this.level >= 10) this.xp = 0;
		return gainedLevels;
	}
}

class MatchEngine {
	constructor(onBroadcastState) {
		this.onBroadcastState = onBroadcastState;
		this.phase = 'LOBBY'; // LOBBY, PLANNING, COMBAT, ENDED
		this.lobbyClients = new Map(); // clientId -> { client, name }
		this.players = [];
		this.pool = {};
		this.stage = 1;
		this.subRound = 1;
		this.totalRounds = 0;
		this.carouselCount = 0;
		this.carousel = null;
		this.phaseSec = 0;
		this.skipVotes = new Set();
		this.activeCombats = []; // { combat, homeSeat, awaySeat, isPve }
		this.tickHandle = null;
		this.lastTickMs = Date.now();
		this.broadcastAcc = 0;
		this.logs = [];
		this.chatMessages = [];
		this._lastChatAt = new Map();
		this._nextChatId = 1;
		this.eliminationSequence = 0;
		this.paused = false;
		this.pausedBy = null;
		this.boysCosts = {};
	}

	log(msg) {
		this.logs.unshift({ ts: Date.now(), msg });
		if (this.logs.length > 25) this.logs.length = 25;
	}

	_startLoop() {
		if (this.tickHandle) return;
		this.lastTickMs = Date.now();
		this.tickHandle = setInterval(() => this.tick(), 50);
	}

	_stopLoop() {
		if (this.tickHandle) {
			clearInterval(this.tickHandle);
			this.tickHandle = null;
		}
	}

	registerClient(client, name) {
		const cleanName = String(name || `Player_${client.id.replace('ws_', '')}`).trim().slice(0, 18) || 'Player';
		this.lobbyClients.set(client.id, { client, name: cleanName });
		this.log(`${cleanName} đã kết nối phòng chờ.`);
		this.broadcast();
	}

	unregisterClient(clientId) {
		const entry = this.lobbyClients.get(clientId);
		this.lobbyClients.delete(clientId);
		if (this.phase === 'LOBBY') {
			if (entry) this.log(`${entry.name} đã rời phòng chờ.`);
			this.broadcast();
			return;
		}
		const seat = this.players.find((p) => p.clientId === clientId && !p.isBot);
		if (seat) {
			this.leaveMatch(clientId);
		} else {
			this.broadcast();
		}
	}

	startMatch(requesterId) {
		if (this.phase !== 'LOBBY' && this.phase !== 'ENDED') return { ok: false, error: 'Trận đấu đang diễn ra.' };
		const humans = [...this.lobbyClients.entries()].slice(0, 8);
		if (humans.length === 0) return { ok: false, error: 'Chưa có người chơi.' };

		this._randomizeBoysCosts();
		this._initPool();
		this.players = [];
		this.stage = 1;
		this.subRound = 1;
		this.totalRounds = 0;
		this.carouselCount = 0;
		this.carousel = null;
		this.skipVotes.clear();
		this.activeCombats = [];
		this.logs = [];
		this.paused = false;
		this.pausedBy = null;
		this.log(`[Game With The Boys] Giá trận này: Longn ${this.boysCosts.longn}g · Golden_Eden ${this.boysCosts.golden_eden}g · MeoW ${this.boysCosts.meow}g · QMynh ${this.boysCosts.qmynh}g`);

		for (let i = 0; i < 8; i++) {
			if (i < humans.length) {
				const [cid, info] = humans[i];
				this.players.push(new PlayerSeat(i, cid, info.name, false));
			} else {
				this.players.push(new PlayerSeat(i, null, `Bot #${i - humans.length + 1}`, true));
			}
		}

		for (const p of this.players) {
			p.removers = 5;
			this._rollShopFor(p);
		}

		this.log(`Trận 8 nhà bắt đầu (${humans.length} người chơi + ${8 - humans.length} Bot)!`);
		this._enterCarousel();
		this._startLoop();
		return { ok: true };
	}

	_initPool() {
		this.pool = {};
		for (const c of SHOP_CHAMPS) {
			this.pool[c.id] = COPIES_BY_COST[this._champCost(c)] || 15;
		}
		this.pool.null_entity = 15;
		this.pool.entity303 = 18;
		this.pool.herobrine = 9;
	}

	_takeFromPool(champId, count = 1) {
		this.pool[champId] = Math.max(0, (this.pool[champId] || 0) - count);
	}

	_returnToPool(champId, star = 1) {
		const mult = star === 1 ? 1 : star === 2 ? 3 : star === 3 ? 9 : 27;
		if (this.pool[champId] !== undefined) this.pool[champId] += mult;
	}

	_randomizeBoysCosts() {
		const costs = [1, 2, 3, 4, 5].sort(() => Math.random() - 0.5);
		this.boysCosts = {
			longn: costs[0],
			golden_eden: costs[1],
			meow: costs[2],
			qmynh: costs[3],
		};
	}

	_champCost(champOrId) {
		const id = typeof champOrId === 'string' ? champOrId : champOrId?.id;
		if (this.boysCosts?.[id]) return this.boysCosts[id];
		return typeof champOrId === 'string' ? (CHAMPS_BY_ID[id]?.cost ?? 1) : (champOrId?.cost ?? 1);
	}

	_applyBoysCost(unit) {
		if (unit && this.boysCosts?.[unit.champId]) unit.effectiveCost = this.boysCosts[unit.champId];
		return unit;
	}

	_isChampUnlockable(champId) {
		return UNLOCKABLE_IDS.has(champId);
	}

	_isChampUnlocked(p, champId) {
		return !this._isChampUnlockable(champId) || (p.unlockedChamps || []).includes(champId);
	}

	_availableShopChamps(p) {
		const available = SHOP_CHAMPS.filter((ch) => this._isChampUnlocked(p, ch.id));
		for (const champId of p.unlockedChamps || []) {
			const def = CHAMPS_BY_ID[champId];
			if (def && !def.inShop && !available.some((ch) => ch.id === champId)) available.push(def);
		}
		return available;
	}

	_injectPendingUnlocks(p) {
		const pending = p.pendingUnlockedChamps || [];
		if (pending.length === 0) return;
		const shown = pending.splice(0, 5);
		for (let i = 0; i < shown.length; i++) {
			const slot = 5 - shown.length + i;
			p.shop[slot] = shown[i];
			p.shopStar[slot] = 1;
			p.shopFrogVariant[slot] = null;
		}
		p.pendingUnlockedChamps = pending;
	}

	_checkChampUnlocks(p, trigger = 'combat') {
		if (trigger === 'combat' && p.level >= 9) {
			const wither = p.getBoardUnits().find((u) => u.champId === 'wither_skeleton' && u.star >= 3);
			if (wither && !(p.unlockedChamps || []).includes('wither_boss')) {
				this._returnToPool('wither_skeleton', 3);
				this._takeFromPool('wither_boss', 3);
				wither.champId = 'wither_boss';
				wither.star = 2;
				p.unlockedChamps = [...(p.unlockedChamps || []), 'wither_boss'];
				p.pendingUnlockedChamps = [...(p.pendingUnlockedChamps || []), 'wither_boss'];
				p.unlockNotifications = [...(p.unlockNotifications || []), 'wither_boss'].slice(-40);
				this._syncTraitGrants(p);
				this.log(`${p.name}: Wither Skeleton 3★ tiến hóa thành Wither Boss 2★ và Wither Boss đã mở khóa trong cửa hàng!`);
			}
		}
		const unlocked = new Set(p.unlockedChamps || []);
		const newlyUnlocked = [];
		for (const [champId, rule, ruleTrigger = 'combat'] of UNLOCKABLE_CHAMPIONS) {
			if (ruleTrigger !== trigger) continue;
			if (unlocked.has(champId)) continue;
			if (!rule(p, this)) continue;
			unlocked.add(champId);
			newlyUnlocked.push(champId);
		}
		if (newlyUnlocked.length === 0) return;
		p.unlockedChamps = [...unlocked];
		p.pendingUnlockedChamps = [...(p.pendingUnlockedChamps || []), ...newlyUnlocked];
		p.unlockNotifications = [...(p.unlockNotifications || []), ...newlyUnlocked].slice(-40);
		for (const champId of newlyUnlocked) {
			this.log(`${p.name} đã mở khóa ${CHAMPS_BY_ID[champId]?.displayName || champId}! Xuất hiện ở lần roll shop kế tiếp.`);
		}
	}

	_rollShopFor(p) {
		this._syncFrogLock(p);
		p.shopStar = [1, 1, 1, 1, 1];
		const completed = this._threeStarChampionIds(p);
		const wildCount = p.computeTraits().originCounts.WILDLIFE || 0;
		if (p.nextShopOverrunWildlife && wildCount >= 5) {
			p.nextShopOverrunWildlife = false;
			const hiddenHighStar = p.level >= 7 && wildCount >= 5;
			const maxCost = p.level <= 2 ? 1 : p.level === 3 ? 2 : 3;
			let wildPool = this._availableShopChamps(p).filter((ch) => !completed.has(ch.id) && (ch.origins || []).includes('WILDLIFE') && this._champCost(ch) <= maxCost && (hiddenHighStar || (this.pool[ch.id] || 0) > 0));
			if (wildPool.length === 0) wildPool = this._availableShopChamps(p).filter((ch) => !completed.has(ch.id) && (ch.origins || []).includes('WILDLIFE'));
			if (wildPool.length > 0) {
				for (let i = 0; i < 5; i++) {
					const pick = wildPool[Math.floor(Math.random() * wildPool.length)];
					p.shop[i] = pick.id;
					p.shopStar[i] = hiddenHighStar ? (this._champCost(pick) <= 2 ? 3 : 2) : 1;
					p.shopFrogVariant[i] = null;
				}
				this.log(`${p.name} kích [Động Vật Hoang Dã (5)]: Cửa hàng tràn ngập ĐVHD${hiddenHighStar ? ' (★ Cấp Cao!)' : ''}!`);
				this._injectPendingUnlocks(p);
				return;
			}
		}

		const odds = SHOP_ODDS[Math.min(10, Math.max(1, p.level))];
		const creepy1 = p.chosenAugments.includes('creepypasta_1');
		const creepy2 = p.chosenAugments.includes('creepypasta_2');
		for (let i = 0; i < 5; i++) {
			const roll = Math.random() * 100;
			let acc = 0;
			let cost = 1;
			for (let c = 0; c < 5; c++) {
				acc += odds[c];
				if (roll < acc) {
					cost = c + 1;
					break;
				}
			}
			const cands = this._availableShopChamps(p).filter((ch) => !completed.has(ch.id) && this._champCost(ch) === cost && (this.pool[ch.id] || 0) > 0);
			if (creepy1 || creepy2) {
				if (cost === 1 && !completed.has('null_entity') && (this.pool.null_entity || 0) > 0) cands.push(CHAMPS_BY_ID.null_entity);
				if (cost === 3 && !completed.has('entity303') && (this.pool.entity303 || 0) > 0) cands.push(CHAMPS_BY_ID.entity303);
				if (creepy2 && cost >= 5 && !completed.has('herobrine') && (this.pool.herobrine || 0) > 0) cands.push(CHAMPS_BY_ID.herobrine);
			}
			const fallback = cands.length > 0 ? cands : this._availableShopChamps(p).filter((ch) => !completed.has(ch.id) && (this.pool[ch.id] || 0) > 0);
		const chosenId = fallback.length > 0 ? fallback[Math.floor(Math.random() * fallback.length)].id : null;
			p.shop[i] = chosenId;
			if (chosenId === 'frog') {
				const variants = ['temperate', 'warm', 'cold'];
				p.shopFrogVariant[i] = p.lockedFrogVariant || variants[Math.floor(Math.random() * variants.length)];
			} else {
				p.shopFrogVariant[i] = null;
			}
		}
		this._injectPendingUnlocks(p);
	}

	_threeStarChampionIds(p) {
		return new Set(p.getAllOwnedUnits().filter((u) => u.star >= 3).map((u) => u.champId));
	}

	_removeCompletedThreeStarsFromShop(p) {
		const completed = this._threeStarChampionIds(p);
		for (let i = 0; i < p.shop.length; i++) {
			if (p.shop[i] && completed.has(p.shop[i])) {
				p.shop[i] = null;
				p.shopFrogVariant[i] = null;
			}
		}
	}

	_isCarouselRound() {
		return (this.stage === 1 && this.subRound === 1) || (this.stage >= 2 && this.subRound === 4);
	}

	_isPveRound() {
		return (this.stage === 1 && this.subRound >= 2) || (this.stage >= 2 && this.subRound === 7);
	}

	_buildCarouselCostSlots(stage) {
		if (stage <= 1) return [1, 1, 1, 1, 1, 1, 1, 1, 1];
		if (stage === 2) return [3, 3, 2, 2, 2, 2, 1, 1, 1];
		if (stage === 3) return [4, 4, 3, 3, 3, 3, 2, 2, 2];
		if (stage === 4) return [5, 5, 4, 4, 4, 4, 3, 3, 3];
		return [5, 5, 5, 4, 4, 4, 4, 3, 3];
	}

	_rollCarouselItems(stage) {
		const randComp = () => CAROUSEL_COMPONENT_IDS[Math.floor(Math.random() * CAROUSEL_COMPONENT_IDS.length)] || 'iron_sword';
		const oneOfEachPlus = (extraId) => [...CAROUSEL_COMPONENT_IDS.slice(0, 8), extraId];
		const p = Math.random() * 100.0;

		if (stage <= 1) {
			if (p < 65.0) return { label: 'Đủ 8 Mảnh + 1 Mảnh ngẫu nhiên', items: oneOfEachPlus(randComp()) };
			if (p < 76.0) return { label: 'Chợ Mảnh Công (Kiếm/Gậy/Cung/Nước Mắt/Ngọc)', items: ['iron_sword', 'iron_sword', 'blaze_rod', 'blaze_rod', 'bow', 'bow', 'ghast_tear', 'ghast_tear', 'emerald'] };
			if (p < 87.0) return { label: 'Chợ Đa Dụng + 1 Mảnh ngẫu nhiên', items: ['leather_belt', 'iron_chestplate', 'phantom_membrane', 'ghast_tear', 'emerald', 'blaze_rod', 'bow', 'iron_sword', randComp()] };
			if (p < 98.0) return { label: 'Chợ Mảnh Thủ (Giáp/Màng/Đai/Nước Mắt/Ngọc)', items: ['iron_chestplate', 'iron_chestplate', 'phantom_membrane', 'phantom_membrane', 'leather_belt', 'leather_belt', 'ghast_tear', 'ghast_tear', 'emerald'] };
			if (p < 99.5) return { label: 'ĐẶC BIỆT: TOÀN BỘ XẺNG VÀNG & CÚP VÀNG!', items: Array.from({ length: 9 }, (_, i) => (i % 2 === 0 ? 'golden_shovel' : 'frying_pan')) };
			return { label: 'SIÊU HIẾM: TOÀN BỘ VƯƠNG MIỆN (+1 SLOT)!', items: Array(9).fill('tacticians_crown') };
		}
		if (stage === 2 || stage === 4) {
			if (p < 76.0) return { label: 'Đủ 8 Mảnh + 1 Mảnh ngẫu nhiên', items: oneOfEachPlus(randComp()) };
			if (p < 98.0) {
				const pan = Math.random() < 0.5;
				return { label: pan ? 'Đủ 8 Mảnh + 1 Cúp Vàng' : 'Đủ 8 Mảnh + 1 Xẻng Vàng', items: oneOfEachPlus(pan ? 'frying_pan' : 'golden_shovel') };
			}
			return { label: 'HIẾM: XẺNG VÀNG & CÚP VÀNG + 6 MẢNH!', items: ['frying_pan', 'golden_shovel', 'golden_shovel', randComp(), randComp(), randComp(), randComp(), randComp(), randComp()] };
		}
		if (stage === 3) {
			if (p < 50.0) return { label: 'Đủ 8 Mảnh + 1 Mảnh ngẫu nhiên', items: oneOfEachPlus(randComp()) };
			if (p < 83.0) return { label: 'Mảnh Ngẫu Nhiên Hoàn Toàn', items: Array.from({ length: 9 }, randComp) };
			if (p < 98.0) {
				const pan = Math.random() < 0.5;
				return { label: pan ? 'Đủ 8 Mảnh + 1 Cúp Vàng' : 'Đủ 8 Mảnh + 1 Xẻng Vàng', items: oneOfEachPlus(pan ? 'frying_pan' : 'golden_shovel') };
			}
			return { label: 'HIẾM: XẺNG VÀNG & CÚP VÀNG + 6 MẢNH!', items: ['frying_pan', 'golden_shovel', 'golden_shovel', randComp(), randComp(), randComp(), randComp(), randComp(), randComp()] };
		}
		if (stage === 5) {
			if (p < 50.0) return { label: 'Mảnh Trang Bị Cơ Bản', items: oneOfEachPlus(randComp()) };
			if (p < 75.4) {
				return { label: 'Toàn Bộ Trang Bị Hoàn Chỉnh!', items: Array.from({ length: 9 }, () => COMPLETED_ITEMS[Math.floor(Math.random() * COMPLETED_ITEMS.length)]?.id || 'deathblade') };
			}
			if (p < 99.4) {
				const pools = [
					['Trang Bị Hoàn Chỉnh (Nhánh Kiếm)', ['deathblade', 'giant_slayer', 'hextech_gunblade', 'spear_of_shojin', 'edge_of_night', 'bloodthirster', 'steraks_gage', 'infinity_edge']],
					['Trang Bị Hoàn Chỉnh (Nhánh Giáp)', ['edge_of_night', 'titans_resolve', 'crownguard', 'protectors_vow', 'bramble_vest', 'gargoyle_stoneplate', 'sunfire_cape', 'steadfast_heart']],
					['Trang Bị Hoàn Chỉnh (Nhánh Đai)', ['steraks_gage', 'nashors_tooth', 'morellonomicon', 'spirit_visage', 'sunfire_cape', 'evenshroud', 'warmogs_armor', 'strikers_flail']],
					['Trang Bị Hoàn Chỉnh (Nhánh Cung)', ['giant_slayer', 'red_buff', 'guinsoos_rageblade', 'void_staff', 'titans_resolve', 'krakens_fury', 'nashors_tooth', 'last_whisper']],
					['Trang Bị Hoàn Chỉnh (Nhánh Màng)', ['bloodthirster', 'krakens_fury', 'ionic_spark', 'adaptive_helm', 'gargoyle_stoneplate', 'dragons_claw', 'evenshroud', 'quicksilver']],
					['Trang Bị Hoàn Chỉnh (Nhánh Nước Mắt)', ['spear_of_shojin', 'void_staff', 'archangels_staff', 'blue_buff', 'protectors_vow', 'adaptive_helm', 'spirit_visage', 'hand_of_justice']],
					['Trang Bị Hoàn Chỉnh (Nhánh Ngọc)', ['infinity_edge', 'last_whisper', 'jeweled_gauntlet', 'hand_of_justice', 'steadfast_heart', 'quicksilver', 'strikers_flail', 'thiefs_gloves']],
					['Trang Bị Hoàn Chỉnh (Nhánh Gậy)', ['hextech_gunblade', 'guinsoos_rageblade', 'rabadons_deathcap', 'archangels_staff', 'crownguard', 'ionic_spark', 'morellonomicon', 'jeweled_gauntlet']],
				];
				const [label, ids] = pools[Math.min(7, Math.floor((p - 75.4) / 3.0))];
				return { label, items: [...ids, ids[Math.floor(Math.random() * ids.length)]] };
			}
			return { label: 'SIÊU HIẾM: TOÀN BỘ VƯƠNG MIỆN (+1 SLOT)!', items: Array(9).fill('tacticians_crown') };
		}
		const sixItems = [];
		for (let i = 0; i < 5; i++) sixItems.push(COMPLETED_ITEMS[Math.floor(Math.random() * COMPLETED_ITEMS.length)]?.id || 'deathblade');
		for (let i = 0; i < 4; i++) sixItems.push(randComp());
		return { label: 'Nửa Đồ Hoàn Chỉnh + Nửa Mảnh Ngẫu Nhiên', items: sixItems };
	}

	_enterCarousel() {
		this.phase = 'CAROUSEL';
		this.carouselCount++;
		this.activeCombats = [];
		this.skipVotes.clear();
		const durationSec = 28;
		this.phaseSec = durationSec;

		const costSlots = this._buildCarouselCostSlots(this.stage).sort(() => Math.random() - 0.5);
		const roll = this._rollCarouselItems(this.stage);
		const rolledItems = [...roll.items].sort(() => Math.random() - 0.5);

		const entries = [];
		for (let i = 0; i < 9; i++) {
			const cost = costSlots[i] || 1;
			let pool = SHOP_CHAMPS.filter((c) => !UNLOCKABLE_IDS.has(c.id) && this._champCost(c) === cost);
			if (pool.length === 0) pool = SHOP_CHAMPS.filter((c) => !UNLOCKABLE_IDS.has(c.id) && this._champCost(c) === 1);
			const champ = pool[Math.floor(Math.random() * pool.length)];
			entries.push({
				index: i,
				champId: champ.id,
				itemId: rolledItems[i] || 'iron_sword',
				baseAngle: (2 * Math.PI * i) / 9,
				claimedBySeat: null,
				claimedByName: null,
			});
		}

		const aliveSorted = this.players
			.filter((p) => !p.eliminated)
			.sort((a, b) => a.hp - b.hp || Number(a.isBot) - Number(b.isBot) || a.seatIndex - b.seatIndex);
		const releases = {};
		aliveSorted.forEach((p, idx) => {
			const wave = Math.floor(idx / 2);
			const releaseSec = p.chosenAugments.includes('young_wild_free') ? 0.5 : 2.5 + wave * 4.0;
			releases[p.seatIndex] = {
				seatIndex: p.seatIndex,
				name: p.name,
				hp: p.hp,
				wave,
				releaseSec,
				claimed: false,
				claimedIndex: -1,
				botPickAt: releaseSec + 1.6 + Math.random() * 1.4,
			};
		});

		this.carousel = {
			number: this.carouselCount,
			label: roll.label,
			elapsedSec: 0,
			durationSec,
			angleOffset: 0,
			entries,
			releases,
			finishDelaySec: null,
		};

		this.log(`Vòng Đi Chợ #${this.carouselCount} (${this._stageLabel()}): ${roll.label}`);
		this.broadcast();
	}

	_claimCarouselEntry(p, entryIdx) {
		const c = this.carousel;
		if (!c) return { ok: false };
		const rel = c.releases[p.seatIndex];
		if (!rel || rel.claimed) return { ok: false, error: 'Bạn đã chọn ở vòng Đi Chợ này rồi.' };
		if (c.elapsedSec + 0.05 < rel.releaseSec) {
			const wait = Math.max(0.1, rel.releaseSec - c.elapsedSec).toFixed(1);
			return { ok: false, error: `Chưa tới lượt mở khóa! Còn ${wait}s (máu thấp được ra trước).` };
		}
		const entry = c.entries[entryIdx];
		if (!entry || entry.claimedBySeat !== null) {
			return { ok: false, error: 'Ô này đã có người lấy mất rồi!' };
		}

		entry.claimedBySeat = p.seatIndex;
		entry.claimedByName = p.name;
		rel.claimed = true;
		rel.claimedIndex = entry.index;

		this._takeFromPool(entry.champId, 1);
		const unit = this.createUnit(entry.champId, 1, -1, -1, -1);
		const emptyBench = p.bench.findIndex((b) => b === null);
		if (emptyBench >= 0) {
			unit.benchSlot = emptyBench;
			p.bench[emptyBench] = unit;
		} else {
			let placed = false;
			for (let r = 0; r < 4 && !placed; r++) {
				for (let col = 0; col < 7 && !placed; col++) {
					if (!p.board[r][col]) {
						this._setUnitAt(p, { area: 'board', row: r, col }, unit);
						placed = true;
					}
				}
			}
			if (!placed) p.bench[0] = p.bench[0] || unit;
		}
		p.itemBench.push(entry.itemId);
		this._resolveStarUps(p);
		this._syncTraitGrants(p);

		const chName = CHAMPS_BY_ID[entry.champId]?.displayName || entry.champId;
		const itName = ITEMS_BY_ID[entry.itemId]?.displayName || entry.itemId;
		this.log(`[Đi Chợ] ${p.name} đã chọn ${chName} + ${itName}`);
		return { ok: true, chName, itName };
	}

	_tickCarousel(dt) {
		const c = this.carousel;
		if (!c) return;
		const anyHumanPending = this.players.some((p) => !p.eliminated && !p.isBot && c.releases[p.seatIndex] && !c.releases[p.seatIndex].claimed);
		const stepDt = anyHumanPending ? dt : dt * 3.5;
		c.elapsedSec += stepDt;
		c.angleOffset = (c.angleOffset + 0.55 * dt) % (Math.PI * 2);
		this.phaseSec = Math.max(0, c.durationSec - c.elapsedSec);

		for (const p of this.players) {
			if (p.eliminated) continue;
			const rel = c.releases[p.seatIndex];
			if (!rel || rel.claimed || !p.isBot) continue;
			if (c.elapsedSec >= rel.releaseSec && c.elapsedSec >= rel.botPickAt) {
				const avail = c.entries
					.filter((e) => e.claimedBySeat === null)
					.sort((a, b) => (CHAMPS_BY_ID[b.champId]?.cost || 1) - (CHAMPS_BY_ID[a.champId]?.cost || 1));
				if (avail.length > 0) {
					const pick = avail[Math.floor(Math.random() * Math.min(3, avail.length))];
					this._claimCarouselEntry(p, pick.index);
				}
			}
		}

		const allClaimed = this.players.every((p) => p.eliminated || c.releases[p.seatIndex]?.claimed);
		if (allClaimed || c.elapsedSec >= c.durationSec) {
			if (!allClaimed) {
				for (const p of this.players) {
					if (p.eliminated) continue;
					const rel = c.releases[p.seatIndex];
					if (rel && !rel.claimed) {
						rel.releaseSec = 0; // force-unlock for auto-assign at timeout
						const avail = c.entries.find((e) => e.claimedBySeat === null);
						if (avail) this._claimCarouselEntry(p, avail.index);
					}
				}
			}
			if (c.finishDelaySec === null) {
				c.finishDelaySec = 0.7;
			} else {
				c.finishDelaySec -= dt;
				if (c.finishDelaySec <= 0) {
					this.carousel = null;
					this.subRound++;
					if ((this.stage === 1 && this.subRound > 4) || (this.stage >= 2 && this.subRound > 7)) {
						this.stage++;
						this.subRound = 1;
					}
					this._enterPlanning();
				}
			}
		}
	}

	_stageLabel() {
		return `${this.stage}-${this.subRound}`;
	}

	createUnit(champId, star = 1, boardRow = -1, boardCol = -1, benchSlot = -1) {
		return this._applyBoysCost(makeUnit(champId, star, boardRow, boardCol, benchSlot));
	}

	_addXp(p, amount) {
		const lvls = p.addXp(amount);
		for (const lvl of lvls) {
			augmentEffects.onLevelUp(this, p, lvl);
		}
	}

	_enterPlanning() {
		this.phase = 'PLANNING';
		this.phaseSec = 35;
		this.skipVotes.clear();
		this.activeCombats = [];

		let augTier = null;
		if (this.stage === 2 && this.subRound === 1) augTier = Math.random() < 0.5 ? 'SILVER' : 'GOLD';
		else if (this.stage === 3 && this.subRound === 2) augTier = Math.random() < 0.5 ? 'GOLD' : 'PRISMATIC';
		else if (this.stage === 4 && this.subRound === 2) augTier = 'PRISMATIC';

		const isNewStage = this.totalRounds > 0 && this.subRound === 1 && this.stage >= 2;
		for (const p of this.players) {
			if (p.eliminated) continue;
			if (this.totalRounds > 0) {
				const maxInt = p.chosenAugments.includes('hustler') ? 0 : p.chosenAugments.includes('hedge_fund') ? 10 : p.chosenAugments.includes('investment_strategy_2') ? 7 : 5;
				const interest = Math.min(maxInt, Math.floor(p.gold / 10));
				const streak = Math.max(p.winStreak, p.lossStreak);
				const streakGold = streak >= 6 ? 3 : streak >= 5 ? 2 : streak >= 3 ? 1 : 0;
				const baseIncome = this.stage === 1
					? (this.subRound <= 2 ? 2 : this.subRound === 3 ? 3 : 4)
					: this.stage === 2 && this.subRound === 1 ? 4 : 5;
				p.gold += baseIncome + interest + streakGold;
				this._addXp(p, 2);
			}
			if (isNewStage) p.removers += 1;
			p.richerSpentThisRound = 0;
			p.richerTriggeredThisRound = false;
			augmentEffects.applyRoundStart(this, p, this.totalRounds);
			if (isNewStage) augmentEffects.applyStageStart(this, p);
			this._syncTraitGrants(p);

			if (!p.shopLocked) this._rollShopFor(p);
			else p.shopLocked = false;

			if (augTier && p.chosenAugments.length < 3) {
				p.pendingAugments = this._rollAugments(p, augTier, 3);
				p.augmentRerollsUsed = [false, false, false];
				if (p.isBot && p.pendingAugments.length > 0) {
					this._applyAugmentImmediate(p, p.pendingAugments[0].id);
					p.pendingAugments = [];
				}
			}

			if (p.isBot) this._runBotTurn(p);
		}
		this.log(`Giai đoạn Chuẩn Bị ${this._stageLabel()} (35s)`);
		this.broadcast();
	}

	_rollAugments(p, tier, count) {
		const traits = p.computeTraits();
		const augStage = this.stage >= 2 ? Math.min(4, this.stage) : Math.min(4, 2 + (p.chosenAugments?.length || 0));
		const unavailable = new Set([
			...(p.chosenAugments || []),
			...(p.pendingAugments || []).map((a) => a.id),
		]);
		const eligible = gameData.augments.filter((a) => {
			if (a.tier !== tier) return false;
			if (unavailable.has(a.id)) return false;
			if (!isAugmentAllowedAtStage(a.id, augStage)) return false;
			if (a.requiredOrigin && (traits.originTiers[a.requiredOrigin] || 0) <= 0) return false;
			if (a.requiredClass && (traits.classTiers[a.requiredClass] || 0) <= 0) return false;
			return true;
		});
		const boostCreepy2 = tier === 'PRISMATIC' && p.chosenAugments.includes('creepypasta_1');
		const pool = eligible.map((a) => ({
			aug: a,
			weight: boostCreepy2 && a.id === 'creepypasta_2' ? 15 : 1,
		}));
		const picked = [];
		while (picked.length < count && pool.length > 0) {
			const totalW = pool.reduce((s, item) => s + item.weight, 0);
			let r = Math.random() * totalW;
			let idx = pool.length - 1;
			for (let i = 0; i < pool.length; i++) {
				r -= pool[i].weight;
				if (r <= 0) {
					idx = i;
					break;
				}
			}
			picked.push(pool[idx].aug);
			pool.splice(idx, 1);
		}
		return picked;
	}

	_applyAugmentImmediate(p, augId) {
		augmentEffects.applyImmediate(this, p, augId);
	}

	_runBotTurn(bot) {
		while (bot.gold >= 6 && bot.level < 8) {
			const botXpCost = 4;
			bot.gold -= botXpCost;
			bot.addXp(botXpCost);
		}
		for (let i = 0; i < 5; i++) {
			const cid = bot.shop[i];
			if (!cid) continue;
			const def = CHAMPS_BY_ID[cid];
			const unitCost = this._champCost(cid);
			if (!def || bot.gold < unitCost) continue;
			const emptyBench = bot.bench.findIndex((b) => b === null);
			if (emptyBench < 0) continue;
			bot.gold -= unitCost;
			bot.shop[i] = null;
			this._takeFromPool(cid, 1);
			bot.bench[emptyBench] = this.createUnit(cid, 1, -1, -1, emptyBench);
			this._resolveStarUps(bot);
		}
		// Auto-deploy bench to board up to maxTeamSize
		for (let i = 0; i < bot.bench.length; i++) {
			const u = bot.bench[i];
			if (!u) continue;
			const slotsNeed = CHAMPS_BY_ID[u.champId]?.teamSlots ?? 1;
			if (bot.usedSlots() + slotsNeed > bot.maxTeamSize()) break;
			const isRanged = (CHAMPS_BY_ID[u.champId]?.range || 1) >= 2;
			const rows = isRanged ? [0, 1, 2, 3] : [3, 2, 1, 0];
			let placed = false;
			for (const r of rows) {
				for (let c = 0; c < 7; c++) {
					if (!bot.board[r][c]) {
						this._setUnitAt(bot, { area: 'board', row: r, col: c }, u);
						bot.bench[i] = null;
						placed = true;
						break;
					}
				}
				if (placed) break;
			}
		}
	}

	_startCombat() {
		this.phase = 'COMBAT';
		this.phaseSec = 40;
		this.skipVotes.clear();
		this.activeCombats = [];

		// Auto-fill every spare slot from a random bench unit that fits.
		// A unit that occupies more slots than the remaining space is not eligible.
		for (const p of this.players) {
			if (p.eliminated) continue;
			this._autoFillBoardFromBench(p);
			while (this._refreshOverflowCandidate(p)) {
				const overflow = p.getBoardUnits().find((u) => u.uid === p.overflowSellUid);
				if (!overflow) break;
				this._sellOverflowUnit(p, overflow);
			}
		}

		const living = this.players.filter((p) => !p.eliminated);
		if (this._isPveRound()) {
			const monsters = this._buildPveWave();
			const waveName = this._pveWaveName();
			for (const p of living) {
				const cloned = monsters.map((m) => ({ ...m, itemIds: [...m.itemIds] }));
				this.activeCombats.push({
					combat: new CombatEngine(p, null, {
						stage: this.stage,
						subRound: this.stage === 1 ? Math.max(1, this.subRound - 1) : this.subRound,
						waveName,
						monsters: cloned,
					}),
					homeSeat: p.seatIndex,
					awaySeat: -1,
					isPve: true,
				});
			}
			this.log(`Vòng Quái ${this._stageLabel()}: ${waveName}`);
		} else {
			const shuffled = [...living].sort(() => Math.random() - 0.5);
			for (let i = 0; i < shuffled.length; i += 2) {
				const home = shuffled[i];
				const away = shuffled[i + 1] || shuffled[0];
				this.activeCombats.push({
					combat: new CombatEngine(home, away, null),
					homeSeat: home.seatIndex,
					awaySeat: away === home ? -1 : away.seatIndex,
					isPve: false,
				});
			}
			this.log(`Giao tranh PvP ${this._stageLabel()} (${this.activeCombats.length} cặp đấu)!`);
		}
		this.broadcast();
	}

	_pveWaveName() {
		if (this.stage === 1 && this.subRound <= 2) return 'Lính Đêm (2 Zombie)';
		if (this.stage === 1 && this.subRound === 3) return 'Đội Tuần Tra (2 Zombie + 1 Skeleton)';
		if (this.stage === 1 && this.subRound >= 4) return 'Bầy Đêm Khởi Đầu (2 Zombie + 2 Skeleton)';
		if (this.stage === 2) return 'Bầy Đá Cổ (3 Husk 2★)';
		if (this.stage === 3) return 'Bầy Sói Hoang (4 Wolf 2★)';
		if (this.stage === 4) return 'Bầy Phantom Bóng Đêm (3 Phantom 2★ + Ravager 2★)';
		return 'Rồng Cổ Đại (Ender Dragon PvE)';
	}

	_buildPveWave() {
		const monsters = [];
			const add = (id, star, row, col) => monsters.push(this.createUnit(id, star, row, col, -1));
		if (this.stage === 1 && this.subRound <= 2) {
			add('zombie', 1, 1, 2);
			add('zombie', 1, 1, 4);
		} else if (this.stage === 1 && this.subRound === 3) {
			add('zombie', 1, 1, 2);
			add('zombie', 1, 1, 4);
			add('skeleton', 1, 3, 3);
		} else if (this.stage === 1 && this.subRound >= 4) {
			add('zombie', 1, 1, 2);
			add('zombie', 1, 1, 4);
			add('skeleton', 1, 3, 1);
			add('skeleton', 1, 3, 5);
		} else if (this.stage === 2) {
			add('husk', 2, 1, 1);
			add('husk', 2, 1, 3);
			add('husk', 2, 1, 5);
		} else if (this.stage === 3) {
			add('wolf', 2, 1, 1);
			add('wolf', 2, 1, 2);
			add('wolf', 2, 1, 4);
			add('wolf', 2, 1, 5);
		} else if (this.stage === 4) {
			add('phantom', 2, 1, 1);
			add('phantom', 2, 1, 3);
			add('phantom', 2, 1, 5);
			add('ravager', 2, 0, 3);
		} else {
			add('ender_dragon', 1, 2, 3);
		}
		return monsters;
	}

	_resolveCombat() {
		this.totalRounds++;
		const stageDmg =
			this.stage <= 1
				? 0
				: this.stage === 2
					? 2
					: this.stage === 3
						? 5
						: this.stage === 4
							? 7
							: this.stage === 5
								? 9
								: this.stage === 6
									? 11
									: this.stage === 7
										? 17
										: 150;

		for (const pair of this.activeCombats) {
			const home = this.players[pair.homeSeat];
			const away = pair.awaySeat >= 0 ? this.players[pair.awaySeat] : null;
			const ce = pair.combat;

			// Track Mythic, Raider, Wildlife (5) & Golem (5) Golden Egg
			if (home && !home.eliminated) {
				const hTraits = home.computeTraits();
				if ((hTraits.originTiers.MYTHIC || 0) > 0) home.mythicCombatsFought++;
				this._grantRaiderChests(home, ce.homeWon);
				this._advanceWildlifeCounter(home);
				this._checkGolemGoldenEgg(home);
			}
			if (away && !away.eliminated) {
				const aTraits = away.computeTraits();
				if ((aTraits.originTiers.MYTHIC || 0) > 0) away.mythicCombatsFought++;
				this._grantRaiderChests(away, !ce.homeWon);
				this._advanceWildlifeCounter(away);
				this._checkGolemGoldenEgg(away);
			}

			if (pair.isPve) {
				if (ce.homeWon && home && !home.eliminated) {
					home.gold += 1 + Math.floor(Math.random() * 2);
					if (this.stage === 1 && this.subRound >= 4) {
						this._grantAnvil(home, 'COMPONENT');
					} else if (this.stage === 2) {
						const comp = BASE_COMPONENTS[Math.floor(Math.random() * BASE_COMPONENTS.length)];
						if (comp) home.itemBench.push(comp.id);
						this._grantAnvil(home, 'COMPONENT');
					} else if (this.stage === 3) {
						this._grantAnvil(home, 'COMPONENT');
						if (Math.random() < 0.45) home.itemBench.push('reforger');
					} else if (this.stage === 4) {
						this._grantAnvil(home, 'COMPLETED');
					} else if (this.stage >= 5) {
						this._grantAnvil(home, 'COMPLETED');
						this._grantAnvil(home, 'ARTIFACT');
					} else {
						const comp = BASE_COMPONENTS[Math.floor(Math.random() * BASE_COMPONENTS.length)];
						if (comp) home.itemBench.push(comp.id);
					}
				}
			} else if (away) {
				const winner = ce.homeWon ? home : away;
				const loser = ce.homeWon ? away : home;
				const winOldHp = winner.hp;
				const loseOldHp = loser.hp;
				if (!ce.isDraw) {
					const winStep = winner.chosenAugments.includes('quick_streaks') ? 2 : 1;
					const loseStep = loser.chosenAugments.includes('quick_streaks') ? 2 : 1;
					winner.winStreak += winStep;
					winner.lossStreak = 0;
					winner.gold += 1;
					if (winner.chosenAugments.includes('dance_party')) {
						const choreos = winner.computeTraits().classCounts.CHOREOGRAPHER || 0;
						if (choreos > 0) winner.gold += choreos;
					}
					for (const u of winner.getBoardUnits()) {
						for (const id of u.itemIds || []) {
							if (id === 'tacticians_crown' && Math.random() < 0.10) winner.gold += 1;
						}
					}
					loser.lossStreak += loseStep;
					loser.winStreak = 0;
					const survivors = (ce.homeWon ? ce.homeUnits : ce.awayUnits).filter((u) => u.alive).length;
					const unitDmg = survivors;
					let dmg = Math.max(1, stageDmg + unitDmg);
					if (loser.chosenAugments.includes('cursed_crown')) dmg *= 2;
					const rawHpAfterDamage = loser.hp - dmg;
					loser.hp = Math.max(0, rawHpAfterDamage);
					if (loser.hp <= 0) {
						loser.eliminationRound = this.totalRounds;
						loser.eliminationHp = rawHpAfterDamage;
						loser.eliminationPreviousHp = loseOldHp;
						loser.eliminationRoll = Math.random();
						loser.eliminationSequence = ++this.eliminationSequence;
						this._eliminateSeat(loser);
					}
				}
				augmentEffects.applyPostPvpCombat(this, winner, !ce.isDraw, loseOldHp > winOldHp);
				augmentEffects.applyPostPvpCombat(this, loser, false, winOldHp > loseOldHp);
			}
			if (home && !home.eliminated) this._checkChampUnlocks(home, 'combat');
			if (away && !away.eliminated) this._checkChampUnlocks(away, 'combat');
		}

		const remaining = this.players.filter((p) => !p.eliminated);
		if (remaining.length <= 1) {
			this.phase = 'ENDED';
			this.log(`Trận đấu kết thúc! Người chiến thắng: ${remaining[0]?.name || 'Hòa'}`);
			this.broadcast();
			return;
		}

		this.subRound++;
		if ((this.stage === 1 && this.subRound > 4) || (this.stage >= 2 && this.subRound > 7)) {
			this.stage++;
			this.subRound = 1;
		}
		if (this._isCarouselRound()) {
			this._enterCarousel();
		} else {
			this._enterPlanning();
		}
	}

	_grantRaiderChests(p, won) {
		const RAIDER_THRESHOLDS = [25, 65, 115, 175, 250, 345, 460, 600, 770, 980, 1250, 1600];
		const rTier = p.computeTraits().originTiers.RAIDER || 0;
		if (rTier > 0 && won) p.raiderPoints += 3 * (rTier === 1 ? 1 : rTier === 2 ? 2 : 3);
		while (p.raiderChestsOpened < RAIDER_THRESHOLDS.length && p.raiderPoints >= RAIDER_THRESHOLDS[p.raiderChestsOpened]) {
			const idx = p.raiderChestsOpened++;
			let reward = '';
			if (idx === 0) {
				p.gold += 3;
				reward = '+3 Vàng';
			} else if (idx === 1) {
				const comp = BASE_COMPONENTS[Math.floor(Math.random() * BASE_COMPONENTS.length)];
				if (comp) p.itemBench.push(comp.id);
				reward = '1 Mảnh Trang Bị';
			} else if (idx === 2) {
				p.gold += 5;
				reward = '+5 Vàng';
			} else if (idx === 3) {
				const comp = BASE_COMPONENTS[Math.floor(Math.random() * BASE_COMPONENTS.length)];
				if (comp) p.itemBench.push(comp.id);
				p.gold += 3;
				reward = '1 Mảnh + 3 Vàng';
			} else if (idx === 4) {
				this._grantAnvil(p, 'COMPONENT');
				reward = '1 Đe Mảnh';
			} else if (idx === 5 || idx === 6) {
				const comp = COMPLETED_ITEMS[Math.floor(Math.random() * COMPLETED_ITEMS.length)];
				if (comp) p.itemBench.push(comp.id);
				p.gold += 4;
				reward = '1 Trang Bị Hoàn Chỉnh + 4 Vàng';
			} else if (idx === 7 || idx === 8) {
				this._grantAnvil(p, 'ARTIFACT');
				p.gold += 8;
				reward = '1 Đe Tạo Tác + 8 Vàng';
			} else {
				p.itemBench.push('tacticians_crown');
				p.gold += 15;
				reward = '1 Vương Miện Chỉ Huy + 15 Vàng';
			}
			this.log(`${p.name} [Kẻ Cướp] mở Rương #${p.raiderChestsOpened}: ${reward}!`);
		}
	}

	_eliminateSeat(p) {
		p.hp = 0;
		p.eliminated = true;
		for (const u of p.getAllOwnedUnits()) this._returnToPool(u.champId, u.star);
		p.board = Array.from({ length: 4 }, () => Array(7).fill(null));
		p.bench = Array(9).fill(null);
		p.shop = [null, null, null, null, null];
		this.skipVotes.delete(p.clientId);
		this.log(`${p.name} đã bị loại!`);
	}

	tick() {
		const now = Date.now();
		const dt = Math.min(0.1, (now - this.lastTickMs) / 1000);
		this.lastTickMs = now;
		if (this.paused && this.phase !== 'LOBBY' && this.phase !== 'ENDED') {
			return;
		}

		if (this.phase === 'CAROUSEL') {
			this._tickCarousel(dt);
		} else if (this.phase === 'PLANNING') {
			this.phaseSec -= dt;
			if (this.phaseSec <= 0) this._startCombat();
		} else if (this.phase === 'COMBAT') {
			let allDone = true;
			for (const pair of this.activeCombats) {
				if (!pair.combat.finished) {
					pair.combat.step(dt);
					if (!pair.combat.finished) allDone = false;
				}
			}
			if (allDone) this._resolveCombat();
		}

		this.broadcastAcc += dt;
		const rate = this.phase === 'COMBAT' ? 0.08 : this.phase === 'CAROUSEL' ? 0.12 : 0.35;
		if (this.broadcastAcc >= rate) {
			this.broadcastAcc = 0;
			this.broadcast();
		}
	}

	livingHumanCount() {
		return this.players.filter((p) => !p.isBot && !p.eliminated && p.clientId).length;
	}

	handleAction(clientId, msg) {
		const type = msg?.type;
		if (type === 'start_match') return this.startMatch(clientId);
		if (type === 'set_name') {
			const c = this.lobbyClients.get(clientId);
			if (c) {
				c.name = String(msg.name || c.name).trim().slice(0, 18) || c.name;
				this.broadcast();
			}
			return { ok: true };
		}
		if (type === 'chat') {
			const text = String(msg.text || '').trim().slice(0, 160);
			if (!text) return { ok: false };
			const now = Date.now();
			const seatPlayer = this.players.find((pl) => pl.clientId === clientId);
			const lobbyInfo = this.lobbyClients.get(clientId);
			const senderName = seatPlayer?.name || lobbyInfo?.name || 'Player';
			const cmd = text.toLowerCase();
			if (cmd === '/pause' || cmd.startsWith('/pause ')) {
				if (this.phase === 'LOBBY' || this.phase === 'ENDED') {
					return { ok: false, error: 'Chưa vào trận đấu, không thể tạm dừng.' };
				}
				if (seatPlayer && seatPlayer.eliminated) {
					return { ok: false, error: 'Người chơi đã bị loại không thể tạm dừng trận đấu.' };
				}
				if (this.paused) {
					return { ok: false, error: 'Trận đấu đang tạm dừng rồi. Gõ /resume để tiếp tục.' };
				}
				this.paused = true;
				this.pausedBy = senderName;
				this.log(`${senderName} đã tạm dừng trận đấu (/pause).`);
				this.chatMessages.push({
					id: `chat_${this._nextChatId++}`,
					clientId: 'system',
					seatIndex: -1,
					senderName: 'Hệ Thống',
					text: `${senderName} đã tạm dừng trận đấu (/pause). Gõ /resume để tiếp tục.`,
					ts: now,
					isSystem: true,
				});
				if (this.chatMessages.length > 60) this.chatMessages.shift();
				this.broadcast();
				return { ok: true };
			}
			if (cmd === '/resume' || cmd.startsWith('/resume ')) {
				if (this.phase === 'LOBBY' || this.phase === 'ENDED') {
					return { ok: false, error: 'Chưa vào trận đấu.' };
				}
				if (seatPlayer && seatPlayer.eliminated) {
					return { ok: false, error: 'Người chơi đã bị loại không thể tiếp tục trận đấu.' };
				}
				if (!this.paused) {
					return { ok: false, error: 'Trận đấu đang chạy rồi.' };
				}
				this.paused = false;
				this.pausedBy = null;
				this.lastTickMs = Date.now();
				this.log(`${senderName} đã tiếp tục trận đấu (/resume).`);
				this.chatMessages.push({
					id: `chat_${this._nextChatId++}`,
					clientId: 'system',
					seatIndex: -1,
					senderName: 'Hệ Thống',
					text: `${senderName} đã tiếp tục trận đấu (/resume).`,
					ts: now,
					isSystem: true,
				});
				if (this.chatMessages.length > 60) this.chatMessages.shift();
				this.broadcast();
				return { ok: true };
			}
			if (now - (this._lastChatAt.get(clientId) || 0) < 250) return { ok: false };
			this._lastChatAt.set(clientId, now);
			this.chatMessages.push({
				id: `chat_${this._nextChatId++}`,
				clientId,
				seatIndex: seatPlayer ? seatPlayer.seatIndex : -1,
				senderName,
				text,
				ts: now,
				isSystem: false,
			});
			if (this.chatMessages.length > 60) this.chatMessages.shift();
			this.broadcast();
			return { ok: true };
		}

		const p = this.players.find((pl) => pl.clientId === clientId);
		if (!p) return { ok: false, error: 'Không tìm thấy người chơi trong trận.' };

		if (type === 'scout') {
			const seat = Number(msg.seatIndex);
			const prevSeat = p.scoutSeat;
			if (seat >= 0 && seat < 8) p.scoutSeat = seat;
			if (seat >= 0 && seat < 8 && seat !== p.seatIndex && seat !== prevSeat) {
				const target = this.players[seat];
				if (target && !target.isBot && target.clientId) {
					const targetClient = this.lobbyClients.get(target.clientId)?.client;
					if (targetClient) {
						targetClient.sendJson({ type: 'toast', message: `${p.name} đang xem sân của bạn!` });
					}
				}
			}
			this.broadcast();
			return { ok: true };
		}
		if (type === 'pin_trait') {
			if (msg.originKey) {
				p.pinnedOrigin = p.pinnedOrigin === msg.originKey ? null : msg.originKey;
				p.pinnedClass = null;
			} else if (msg.classKey) {
				p.pinnedClass = p.pinnedClass === msg.classKey ? null : msg.classKey;
				p.pinnedOrigin = null;
			} else {
				p.pinnedOrigin = null;
				p.pinnedClass = null;
			}
			this.broadcast();
			return { ok: true };
		}
		if (type === 'leave_match') {
			return this.leaveMatch(clientId);
		}
		if (p.eliminated) return { ok: false, error: 'Bạn đã bị loại.' };

		if (type === 'pick_carousel') {
			if (this.phase !== 'CAROUSEL' || !this.carousel) return { ok: false, error: 'Hiện không phải vòng Đi Chợ.' };
			const res = this._claimCarouselEntry(p, Number(msg.index));
			if (res.ok) this.broadcast();
			return res;
		}

		if (type === 'skip_planning') {
			if (this.paused) return { ok: false, error: 'Trận đấu đang tạm dừng. Gõ /resume để tiếp tục.' };
			if (this.phase !== 'PLANNING') return { ok: false };
			const living = this.livingHumanCount();
			if (living <= 1) {
				this._startCombat();
				return { ok: true };
			}
			this.skipVotes.add(clientId);
			const voted = this._livingSkipVoteCount();
			this.log(`${p.name} sẵn sàng bỏ qua chờ (${voted}/${living})`);
			if (voted >= living) {
				this._startCombat();
			} else {
				this.broadcast();
			}
			return { ok: true };
		}

		if (type === 'buy_xp') {
			const xpCost = p.chosenAugments.includes('upward_mobility') ? 3 : 4;
			if (p.gold < xpCost || p.level >= 10) return { ok: false, error: `Không đủ ${xpCost} vàng hoặc đã Lv.10.` };
			p.gold -= xpCost;
			this._addXp(p, p.chosenAugments.includes('level_up') ? 6 : 4);
			this._checkRicherSpend(p, xpCost);
			this.broadcast();
			return { ok: true };
		}

		if (type === 'reroll') {
			if (p.freeRerolls > 0) {
				p.freeRerolls--;
			} else {
				if (p.gold < 2) return { ok: false, error: 'Không đủ 2 Vàng.' };
				p.gold -= 2;
				this._checkRicherSpend(p, 4); // Reroll counts double toward Richer spend
			}
			this._rollShopFor(p);
			p.shopRerolls++;
			this._checkChampUnlocks(p, 'reroll');
			if (p.chosenAugments.includes('prismatic_ticket') && Math.random() < 0.45) {
				p.freeRerolls++;
			}
			this.broadcast();
			return { ok: true };
		}

		if (type === 'toggle_lock') {
			p.shopLocked = !p.shopLocked;
			this.broadcast();
			return { ok: true };
		}

		if (type === 'buy_shop') {
			const idx = Number(msg.slot);
			if (idx < 0 || idx >= 5 || !p.shop[idx]) return { ok: false };
			const def = CHAMPS_BY_ID[p.shop[idx]];
			const buyStar = Math.max(1, Math.min(3, p.shopStar?.[idx] || 1));
			const priceMult = buyStar === 3 ? 9 : buyStar === 2 ? 3 : 1;
			const unitCost = this._champCost(def || p.shop[idx]);
			const price = unitCost * priceMult;
			if (!def || p.gold < price) return { ok: false, error: 'Không đủ vàng.' };

			// Allow buying directly if 2 copies already owned (auto 2-star!) even with full bench
			const sameCount = p.getAllOwnedUnits().filter((u) => u.champId === def.id && u.star === 1).length;
			const freeSlot = p.bench.findIndex((b) => b === null);
			if (freeSlot < 0 && (buyStar > 1 || sameCount < 2)) return { ok: false, error: 'Hàng chờ đầy!' };

			p.gold -= price;
			const frogVar = def.id === 'frog' ? (p.lockedFrogVariant || p.shopFrogVariant?.[idx] || 'temperate') : null;
			p.shop[idx] = null;
			if (p.shopStar) p.shopStar[idx] = 1;
			if (p.shopFrogVariant) p.shopFrogVariant[idx] = null;
			this._takeFromPool(def.id, buyStar === 3 ? 9 : buyStar === 2 ? 3 : 1);
			const unit = this.createUnit(def.id, buyStar, -1, -1, freeSlot);
			if (frogVar) {
				unit.frogVariant = frogVar;
				if (!p.lockedFrogVariant) p.lockedFrogVariant = frogVar;
			}
			if (freeSlot >= 0) p.bench[freeSlot] = unit;
			else p.bench.push(unit); // temporary overflow cleaned by star-up
			this._resolveStarUps(p);
			this._syncFrogLock(p);
			if (p.bench.length > 9) p.bench.length = 9;
			this._syncTraitGrants(p);
			this.broadcast();
			return { ok: true };
		}

		if (type === 'move_unit') {
			if (this.phase !== 'PLANNING') return { ok: false, error: 'Chỉ di chuyển tướng trong Giai đoạn Chuẩn Bị.' };
			const from = msg.from; // { area: 'board'|'bench', row, col, slot }
			const to = msg.to;
			const srcUnit = this._getUnitAt(p, from);
			if (!srcUnit) return { ok: false };
			const dstUnit = this._getUnitAt(p, to);

			if (srcUnit.champId === 'creaking' && to.area === 'board') {
				return { ok: false, error: 'Creaking (Dị Tượng) chỉ đứng ở Hàng Chờ và tự nhảy xuống sân khi đội mất 25% Máu!' };
			}
			if (dstUnit && dstUnit.champId === 'creaking' && from.area === 'board') {
				return { ok: false, error: 'Creaking (Dị Tượng) chỉ đứng ở Hàng Chờ!' };
			}
			if ((srcUnit.champId === 'ocean_coral' || dstUnit?.champId === 'ocean_coral') && (to.area === 'bench' || from.area === 'bench')) {
				return { ok: false, error: 'San Hô chỉ đặt trên bàn cờ!' };
			}

			// Check slot cap when moving bench -> board (without swap)
			if (from.area === 'bench' && to.area === 'board' && !dstUnit) {
				const need = CHAMPS_BY_ID[srcUnit.champId]?.teamSlots ?? 1;
				if (p.usedSlots() + need > p.maxTeamSize()) return { ok: false, error: 'Đã đạt giới hạn Slot sân!' };
			}
			this._setUnitAt(p, to, srcUnit);
			this._setUnitAt(p, from, dstUnit || null);
			if (to.area === 'bench') this._popGoldenSwineToBench(p, srcUnit);
			if (from.area === 'bench' && dstUnit) this._popGoldenSwineToBench(p, dstUnit);
			this._syncTraitGrants(p);
			p.computeTraits();
			this.broadcast();
			return { ok: true };
		}

		if (type === 'sell_unit') {
			const loc = msg.loc;
			const u = this._getUnitAt(p, loc);
			if (!u) return { ok: false };
			if (u.champId === 'ocean_coral') return { ok: false, error: 'Không thể bán San Hô!' };
			if (this.phase !== 'PLANNING' && loc.area === 'board') return { ok: false, error: 'Không thể bán tướng trên sân khi đang giao tranh.' };
			const def = CHAMPS_BY_ID[u.champId];
			const copies = u.star === 2 ? 3 : u.star === 3 ? 9 : u.star >= 4 ? 27 : 1;
			const unitCost = this._champCost(def || u.champId);
			let val = unitCost * copies;
			if (u.star > 1 && unitCost > 1) val = Math.max(1, val - 1);
			p.gold += val;
			p.itemBench.push(...u.itemIds);
			this._returnToPool(u.champId, u.star);
			this._setUnitAt(p, loc, null);
			if (u.champId === 'frog') this._syncFrogLock(p);
			this._syncTraitGrants(p);
			this.broadcast();
			return { ok: true };
		}

		if (type === 'combine_items') {
			const i1 = Number(msg.idx1);
			const i2 = Number(msg.idx2);
			if (i1 === i2 || i1 < 0 || i2 < 0 || i1 >= p.itemBench.length || i2 >= p.itemBench.length) return { ok: false };
			const id1 = p.itemBench[i1];
			const id2 = p.itemBench[i2];
			if (id1 === 'reforger' || id2 === 'reforger') {
				const refIdx = id1 === 'reforger' ? i1 : i2;
				const tgtIdx = id1 === 'reforger' ? i2 : i1;
				const oldId = p.itemBench[tgtIdx];
				const newId = this._reforgeSingleItem(oldId);
				if (!newId || newId === oldId) {
					return { ok: false, error: 'Không thể dùng Búa Rèn lên vật phẩm này.' };
				}
				p.itemBench[tgtIdx] = newId;
				p.itemBench.splice(refIdx, 1);
				if (Array.isArray(p.traitGrantedSwineItems)) {
					const sIdx = p.traitGrantedSwineItems.indexOf(oldId);
					if (sIdx >= 0) p.traitGrantedSwineItems[sIdx] = newId;
				}
				this.log(`${p.name} dùng Búa Rèn rèn ${ITEMS_BY_ID[oldId]?.displayName || oldId} → ${ITEMS_BY_ID[newId]?.displayName || newId}!`);
				this.broadcast();
				return { ok: true };
			}
			const match = gameData.items.find((it) => it.recipe && ((it.recipe[0] === id1 && it.recipe[1] === id2) || (it.recipe[0] === id2 && it.recipe[1] === id1)));
			if (!match) return { ok: false, error: 'Hai mảnh này không ghép được.' };
			const hi = Math.max(i1, i2);
			const lo = Math.min(i1, i2);
			p.itemBench.splice(hi, 1);
			p.itemBench.splice(lo, 1);
			p.itemBench.push(match.id);
			if (p.chosenAugments.includes('crafted_crafting') && match.category === 'COMPLETED') {
				p.freeRerolls += 2;
			}
			this.broadcast();
			return { ok: true };
		}

		if (type === 'pick_anvil') {
			const anvilIdx = Number(msg.anvilIdx ?? 0);
			const choiceIdx = Number(msg.choiceIdx);
			if (anvilIdx < 0 || anvilIdx >= p.pendingAnvils.length) return { ok: false };
			const anvil = p.pendingAnvils[anvilIdx];
			if (!anvil || choiceIdx < 0 || choiceIdx >= anvil.choices.length) return { ok: false };
			const pickedId = anvil.choices[choiceIdx];
			p.pendingAnvils.splice(anvilIdx, 1);
			p.itemBench.push(pickedId);
			this._syncTraitGrants(p);
			this.log(`${p.name} mở ${anvil.title}: nhận [${ITEMS_BY_ID[pickedId]?.displayName || pickedId}]!`);
			this.broadcast();
			return { ok: true };
		}

		if (type === 'use_remover') {
			const unit = p.getAllOwnedUnits().find((u) => u.uid === msg.unitId);
			if (!unit) return { ok: false, error: 'Không tìm thấy tướng để tháo trang bị.' };
			if (!unit.itemIds || unit.itemIds.length === 0) return { ok: false, error: 'Tướng chưa mang trang bị nào.' };
			if (p.removers > 0) {
				p.removers--;
			} else {
				const idx = p.itemBench.indexOf('magnetic_remover');
				if (idx < 0) return { ok: false, error: 'Đã hết Kìm Tháo Đồ!' };
				p.itemBench.splice(idx, 1);
			}
			const count = unit.itemIds.length;
			p.itemBench.push(...unit.itemIds);
			unit.itemIds = [];
			this._syncTraitGrants(p);
			this.log(`${p.name} dùng Kìm Tháo Đồ gỡ ${count} trang bị về Kho Đồ.`);
			this.broadcast();
			return { ok: true };
		}

		if (type === 'equip_item') {
			const itemIdx = Number(msg.itemIdx);
			if (itemIdx < 0 || itemIdx >= p.itemBench.length) return { ok: false };
			const itemId = p.itemBench[itemIdx];
			const unit = p.getAllOwnedUnits().find((u) => u.uid === msg.unitId);
			if (!unit) return { ok: false };
			if (itemId === 'magnetic_remover') {
				if (unit.itemIds.length === 0) return { ok: false, error: 'Tướng chưa mang trang bị nào.' };
				p.itemBench.splice(itemIdx, 1);
				p.itemBench.push(...unit.itemIds);
				unit.itemIds = [];
				this._syncTraitGrants(p);
				this.broadcast();
				return { ok: true };
			}
			if (itemId === 'reforger') {
				if (unit.itemIds.length === 0) return { ok: false };
				p.itemBench.splice(itemIdx, 1);
				const reforged = [];
				for (const eqId of unit.itemIds) {
					const cat = ITEMS_BY_ID[eqId]?.category;
					const pool = gameData.items.filter((x) => x.category === cat && x.id !== eqId && !['golden_shovel', 'frying_pan'].includes(x.id));
					const next = pool.length > 0 ? pool[Math.floor(Math.random() * pool.length)].id : eqId;
					if (Array.isArray(p.traitGrantedSwineItems)) {
						const sIdx = p.traitGrantedSwineItems.indexOf(eqId);
						if (sIdx >= 0) p.traitGrantedSwineItems[sIdx] = next;
					}
					reforged.push(next);
				}
				p.itemBench.push(...reforged);
				unit.itemIds = [];
				this._syncTraitGrants(p);
				this.broadcast();
				return { ok: true };
			}
			if (itemId === 'alpha_mark') {
				const wildCount = p.computeTraits().originCounts.WILDLIFE || 0;
				if (wildCount < 3) {
					return { ok: false, error: 'Cần kích mốc 3 Động Vật Hoang Dã để phong Đầu Đàn!' };
				}
				const isWild = (CHAMPS_BY_ID[unit.champId]?.origins || []).includes('WILDLIFE')
					|| unit.itemIds.some((id) => ITEMS_BY_ID[id]?.emblemOrigin === 'WILDLIFE');
				if (!isWild) {
					return { ok: false, error: 'Chỉ tướng tộc Động Vật Hoang Dã mới nhận được Dấu Ấn Đầu Đàn!' };
				}
				for (const u of p.getAllOwnedUnits()) {
					u.isAlphaWildlife = false;
				}
				unit.isAlphaWildlife = true;
				this._syncAlphaMark(p);
				this.log(`${p.name} phong [${CHAMPS_BY_ID[unit.champId]?.displayName || unit.champId}] làm Đầu Đàn (+15% Khuếch Đại ST, +1.5 NL/s & cường hóa kỹ năng)!`);
				this.broadcast();
				return { ok: true };
			}
			if (itemId === 'thiefs_gloves' && unit.itemIds.length > 0) {
				return { ok: false, error: 'Bao Tay Đạo Chích cần cả 3 ô trống!' };
			}
			if (unit.itemIds.includes('thiefs_gloves')) {
				return { ok: false, error: 'Tướng đang đeo Bao Tay Đạo Chích!' };
			}
			const inDef = ITEMS_BY_ID[itemId];
			if (inDef?.category === 'GOLDEN_SWINE') {
				const isSwine = (CHAMPS_BY_ID[unit.champId]?.origins || []).includes('REBEL_SWINE')
					|| unit.itemIds.some((id) => ITEMS_BY_ID[id]?.emblemOrigin === 'REBEL_SWINE');
				if (!isSwine) return { ok: false, error: 'Trang bị Vàng chỉ dùng được cho tướng tộc Bầy Heo Nổi Loạn!' };
				if (unit.itemIds.some((id) => ITEMS_BY_ID[id]?.category === 'GOLDEN_SWINE')) {
					return { ok: false, error: 'Mỗi tướng Bầy Heo chỉ mang tối đa 1 Trang Bị Vàng!' };
				}
			}
			// Auto-combine with an existing component on the unit (even if 3 slots occupied by a component)
			const combineMatch = this._findCombineOnUnit(unit, itemId);
			if (combineMatch) {
				const { slotIndex, crafted } = combineMatch;
				if (crafted.unique && unit.itemIds.some((id, idx) => idx !== slotIndex && id === crafted.id)) {
					return { ok: false, error: `${crafted.displayName} là trang bị Duy Nhất trên 1 tướng!` };
				}
				if (crafted.emblemOrigin && (CHAMPS_BY_ID[unit.champId]?.origins || []).includes(crafted.emblemOrigin)) {
					return { ok: false, error: 'Tướng đã sẵn có Tộc của Ấn này!' };
				}
				if (crafted.emblemClass && CHAMPS_BY_ID[unit.champId]?.traitClass === crafted.emblemClass) {
					return { ok: false, error: 'Tướng đã sẵn có Hệ của Ấn này!' };
				}
				p.itemBench.splice(itemIdx, 1);
				unit.itemIds[slotIndex] = crafted.id;
				if (p.chosenAugments.includes('crafted_crafting') && crafted.category === 'COMPLETED') {
					p.freeRerolls += 2;
				}
				this._syncTraitGrants(p);
				this.broadcast();
				return { ok: true };
			}
			if (unit.itemIds.length >= 3) {
				return { ok: false, error: 'Tướng đã đủ 3 ô trang bị!' };
			}
			if (inDef?.unique && unit.itemIds.includes(itemId)) {
				return { ok: false, error: `${inDef.displayName} là trang bị Duy Nhất!` };
			}
			if (inDef?.emblemOrigin && ((CHAMPS_BY_ID[unit.champId]?.origins || []).includes(inDef.emblemOrigin) || unit.itemIds.includes(itemId))) {
				return { ok: false, error: 'Tướng đã có Tộc này rồi!' };
			}
			if (inDef?.emblemClass && (CHAMPS_BY_ID[unit.champId]?.traitClass === inDef.emblemClass || unit.itemIds.includes(itemId))) {
				return { ok: false, error: 'Tướng đã có Hệ này rồi!' };
			}
			p.itemBench.splice(itemIdx, 1);
			unit.itemIds.push(itemId);
			this._syncTraitGrants(p);
			this.broadcast();
			return { ok: true };
		}

		if (type === 'choose_augment') {
			const idx = Number(msg.idx);
			if (idx < 0 || idx >= p.pendingAugments.length) return { ok: false };
			const chosen = p.pendingAugments[idx];
			p.pendingAugments = [];
			this._applyAugmentImmediate(p, chosen.id);
			this._syncTraitGrants(p);
			this.log(`${p.name} đã chọn Lõi: ${chosen.name}`);
			this.broadcast();
			return { ok: true };
		}

		if (type === 'reroll_augment') {
			const idx = Number(msg.idx);
			if (idx < 0 || idx >= p.pendingAugments.length || p.augmentRerollsUsed[idx]) return { ok: false };
			const tier = p.pendingAugments[idx].tier;
			const exclude = new Set([...p.chosenAugments, ...p.pendingAugments.map((a) => a.id)]);
			const cands = this._rollAugments(p, tier, 8).filter((a) => !exclude.has(a.id));
			if (cands.length > 0) {
				p.pendingAugments[idx] = cands[0];
				p.augmentRerollsUsed[idx] = true;
			}
			this.broadcast();
			return { ok: true };
		}

		return { ok: false, error: 'Lệnh không hợp lệ.' };
	}

	leaveMatch(clientId) {
		const p = this.players.find((pl) => pl.clientId === clientId && !pl.isBot);
		if (!p) return { ok: false };
		if (!p.eliminated) {
			p.eliminationRound = this.totalRounds;
			p.eliminationPreviousHp = p.hp;
			p.eliminationHp = Math.min(-1, p.hp - 999);
			p.eliminationRoll = Math.random();
			p.eliminationSequence = ++this.eliminationSequence;
			p.hp = 0;
			this._eliminateSeat(p);
		}
		p.clientId = null;
		this.log(`${p.name} đã thoát trận — sàn đấu của họ đã trống.`);

		const remainingHumans = this.livingHumanCount();
		if (remainingHumans <= 0) {
			this._stopLoop();
			this.players = [];
			this.activeCombats = [];
			this.skipVotes.clear();
			this.paused = false;
			this.pausedBy = null;
			this.phase = 'LOBBY';
			this.log('Không còn người chơi — đã dọn dẹp và quay về Phòng Chờ.');
		} else if (this.phase === 'PLANNING' && this._livingSkipVoteCount() >= remainingHumans) {
			this._startCombat();
		}
		this.broadcast();
		return { ok: true };
	}

	_livingSkipVoteCount() {
		let c = 0;
		for (const p of this.players) {
			if (!p.isBot && !p.eliminated && p.clientId && this.skipVotes.has(p.clientId)) c++;
		}
		return c;
	}

	_checkRicherSpend(p, amt) {
		p.richerSpentThisRound = (p.richerSpentThisRound || 0) + amt;
		if ((p.computeTraits().originTiers.RICHER || 0) > 0 && p.richerSpentThisRound >= 8 && !p.richerTriggeredThisRound) {
			p.richerTriggeredThisRound = true;
			p.richerPermanentDaPct += 0.02;
		}
	}

	_syncFrogLock(p) {
		const ownedFrog = p.getAllOwnedUnits().find((u) => u.champId === 'frog');
		p.lockedFrogVariant = ownedFrog ? ownedFrog.frogVariant : null;
		if (p.lockedFrogVariant && p.shopFrogVariant) {
			for (let i = 0; i < 5; i++) {
				if (p.shop[i] === 'frog') p.shopFrogVariant[i] = p.lockedFrogVariant;
			}
		}
	}

	_syncOceanCorals(p) {
		const vastTier = p.computeTraits().originTiers.VAST_OCEAN || 0;
		const desired = vastTier <= 0 ? 0 : vastTier === 1 ? 1 : 2;
		const existing = [];
		for (let r = 0; r < 4; r++) {
			for (let c = 0; c < 7; c++) {
				if (p.board[r][c]?.champId === 'ocean_coral') existing.push({ r, c, u: p.board[r][c] });
			}
		}
		while (existing.length > desired) {
			const rem = existing.pop();
			p.board[rem.r][rem.c] = null;
		}
		while (existing.length < desired) {
			let best = null;
			let bestScore = -1e9;
			for (let r = 0; r < 4; r++) {
				for (let c = 0; c < 7; c++) {
					if (p.board[r][c]) continue;
					let sc = 0;
					for (const a of p.getBoardUnits()) {
						if (a.champId === 'ocean_coral') continue;
						const d = Math.abs(a.boardRow - r) + Math.abs(a.boardCol - c);
						if ((CHAMPS_BY_ID[a.champId]?.origins || []).includes('VAST_OCEAN')) {
							sc += d <= 2 ? 12 - d : -d;
						}
					}
					if (r === 2 || r === 3) sc += 2;
					if (sc > bestScore) { bestScore = sc; best = { r, c }; }
				}
			}
			if (!best) break;
			const coral = makeUnit('ocean_coral', 1, best.r, best.c, -1);
			p.board[best.r][best.c] = coral;
			existing.push({ r: best.r, c: best.c, u: coral });
		}
	}

	_checkGolemGoldenEgg(p) {
		if (!p || p.eliminated || (p.computeTraits().originCounts.GOLEM || 0) < 5) return;
		const roll = Math.floor(Math.random() * 4);
		let desc = '';
		if (roll === 0) {
			const pick = ARTIFACT_ITEMS[Math.floor(Math.random() * ARTIFACT_ITEMS.length)];
			if (pick) p.itemBench.push(pick.id);
			p.gold += 10;
			desc = '1 Tạo Tác + 10 Vàng';
		} else if (roll === 1) {
			p.itemBench.push('tacticians_crown');
			p.gold += 10;
			desc = '1 Vương Miện Chỉ Huy + 10 Vàng';
		} else if (roll === 2) {
			const c5 = SHOP_CHAMPS.filter((ch) => ch.cost === 5);
			for (let k = 0; k < 2 && c5.length > 0; k++) {
				const slot = p.bench.findIndex((b) => b === null);
				if (slot >= 0) p.bench[slot] = this.createUnit(c5[Math.floor(Math.random() * c5.length)].id, 1, -1, -1, slot);
			}
			p.gold += 10;
			desc = '2 tướng 5 vàng + 10 Vàng';
		} else {
			const pick = COMPLETED_ITEMS[Math.floor(Math.random() * COMPLETED_ITEMS.length)];
			if (pick) p.itemBench.push(pick.id);
			p.itemBench.push('reforger');
			p.gold += 15;
			desc = '1 Trang Bị Hoàn Chỉnh + 1 Búa Rèn + 15 Vàng';
		}
		this.log(`${p.name} [5 Golem — Trứng Vàng]: nhận ${desc}!`);
	}

	_advanceWildlifeCounter(p) {
		if (!p || p.eliminated || (p.computeTraits().originCounts.WILDLIFE || 0) < 5) return;
		p.wildlifeCombatCounter = (p.wildlifeCombatCounter || 0) + 1;
		if (p.wildlifeCombatCounter >= 3) {
			p.wildlifeCombatCounter = 0;
			p.nextShopOverrunWildlife = true;
			this.log(`${p.name} [Động Vật Hoang Dã (5)]: Shop kế tiếp sẽ tràn ngập ĐVHD!`);
		}
	}

	_reforgeSingleItem(oldId) {
		if (oldId === 'golden_shovel') return 'frying_pan';
		if (oldId === 'frying_pan') return 'golden_shovel';
		const oldDef = ITEMS_BY_ID[oldId];
		if (!oldDef || oldDef.category === 'CONSUMABLE') return null;
		const pool = gameData.items.filter((d) => {
			if (d.id === oldId || d.category !== oldDef.category) return false;
			if (oldDef.category === 'COMPONENT' && (d.id === 'golden_shovel' || d.id === 'frying_pan')) return false;
			return true;
		});
		if (pool.length === 0) return null;
		return pool[Math.floor(Math.random() * pool.length)].id;
	}

	_grantAnvil(p, kind = 'COMPONENT') {
		const meta = {
			COMPONENT: { title: 'Đe Mảnh Trang Bị', pool: BASE_COMPONENTS },
			COMPLETED: { title: 'Đe Trang Bị Hoàn Chỉnh', pool: COMPLETED_ITEMS },
			ARTIFACT: { title: 'Đe Trang Bị Tạo Tác', pool: ARTIFACT_ITEMS },
			EMBLEM: { title: 'Đe Ấn Tộc/Hệ', pool: EMBLEM_ITEMS },
		}[kind] || { title: 'Đe Mảnh Trang Bị', pool: BASE_COMPONENTS };
		const shuffled = [...meta.pool].sort(() => Math.random() - 0.5);
		const choices = shuffled.slice(0, 4).map((x) => x.id);
		if (choices.length === 0) return;
		if (p.isBot) {
			p.itemBench.push(choices[0]);
			return;
		}
		p.pendingAnvils.push({
			id: `anv_${nextUid++}`,
			kind,
			title: meta.title,
			choices,
		});
		this.log(`${p.name} nhận được 1 ${meta.title}!`);
	}

	_findRecipeItem(id1, id2) {
		return gameData.items.find(
			(it) =>
				Array.isArray(it.recipe) &&
				it.recipe.length === 2 &&
				((it.recipe[0] === id1 && it.recipe[1] === id2) || (it.recipe[0] === id2 && it.recipe[1] === id1))
		) || null;
	}

	_findCombineOnUnit(unit, incomingId) {
		if (!unit || !Array.isArray(unit.itemIds)) return null;
		for (let i = 0; i < unit.itemIds.length; i++) {
			const crafted = this._findRecipeItem(unit.itemIds[i], incomingId);
			if (crafted) return { slotIndex: i, crafted };
		}
		return null;
	}

	_tryCombineOnUnit(p, unit) {
		let did = true;
		while (did && unit && unit.itemIds.length >= 2) {
			did = false;
			for (let i = 0; i < unit.itemIds.length && !did; i++) {
				for (let j = i + 1; j < unit.itemIds.length && !did; j++) {
					const crafted = this._findRecipeItem(unit.itemIds[i], unit.itemIds[j]);
					if (crafted) {
						unit.itemIds[i] = crafted.id;
						unit.itemIds.splice(j, 1);
						if (p.chosenAugments.includes('crafted_crafting') && crafted.category === 'COMPLETED') {
							p.freeRerolls += 2;
						}
						did = true;
					}
				}
			}
		}
	}

	_popGoldenSwineToBench(p, u) {
		if (!u || !u.itemIds?.length) return;
		const kept = [];
		for (const id of u.itemIds) {
			if (ITEMS_BY_ID[id]?.category === 'GOLDEN_SWINE') {
				p.itemBench.push(id);
			} else {
				kept.push(id);
			}
		}
		u.itemIds = kept;
	}

	_syncTraitGrants(p) {
		if (!p) return;
		this._syncAlphaMark(p);
		this._checkRebelSwineGrant(p);
		this._syncOceanCorals(p);
	}

	_removeOneItemFromPlayer(p, targetId) {
		if (!p || !targetId) return false;
		const benchIdx = p.itemBench.lastIndexOf(targetId);
		if (benchIdx >= 0) {
			p.itemBench.splice(benchIdx, 1);
			return true;
		}
		for (const u of p.getAllOwnedUnits()) {
			const uIdx = (u.itemIds || []).lastIndexOf(targetId);
			if (uIdx >= 0) {
				u.itemIds.splice(uIdx, 1);
				return true;
			}
		}
		return false;
	}

	_checkRebelSwineGrant(p) {
		if (!p || !p.rebelSwineMatchItems?.length) return;
		if (!Array.isArray(p.traitGrantedSwineItems)) p.traitGrantedSwineItems = [];
		const traits = p.computeTraits();
		const count = traits.originCounts.REBEL_SWINE || 0;
		const tier = traits.originTiers.REBEL_SWINE || 0;
		const targetGranted = tier >= 5 ? 4 : tier >= 3 ? 3 : tier === 2 ? 2 : tier === 1 ? 1 : 0;
		while (p.traitGrantedSwineItems.length < targetGranted && p.traitGrantedSwineItems.length < p.rebelSwineMatchItems.length) {
			const nextId =
				p.rebelSwineMatchItems.find((id) => !p.traitGrantedSwineItems.includes(id)) ||
				p.rebelSwineMatchItems[p.traitGrantedSwineItems.length];
			p.traitGrantedSwineItems.push(nextId);
			p.itemBench.push(nextId);
			p.grantedSwineItemCount = p.traitGrantedSwineItems.length;
			const itemName = ITEMS_BY_ID[nextId]?.displayName || nextId;
			this.log(`${p.name} kích Bầy Heo (${count}): nhận Trang Bị Vàng [${itemName}]!`);
		}
		while (p.traitGrantedSwineItems.length > targetGranted) {
			const removeId = p.traitGrantedSwineItems.pop();
			let removed = this._removeOneItemFromPlayer(p, removeId);
			if (!removed) {
				const anySwineId =
					p.itemBench.find((id) => ITEMS_BY_ID[id]?.category === 'GOLDEN_SWINE') ||
					p.getAllOwnedUnits().flatMap((u) => u.itemIds || []).find((id) => ITEMS_BY_ID[id]?.category === 'GOLDEN_SWINE');
				if (anySwineId) removed = this._removeOneItemFromPlayer(p, anySwineId);
			}
			p.grantedSwineItemCount = p.traitGrantedSwineItems.length;
			if (removed) {
				const itemName = ITEMS_BY_ID[removeId]?.displayName || removeId;
				this.log(`${p.name} giảm mốc Bầy Heo (${count}): thu hồi Trang Bị Vàng [${itemName}].`);
			}
		}
	}

	_syncAlphaMark(p) {
		const wildCount = p.computeTraits().originCounts.WILDLIFE || 0;
		if (wildCount >= 3) {
			if (!p.itemBench.includes('alpha_mark')) p.itemBench.push('alpha_mark');
			let foundAlpha = false;
			for (const u of p.getAllOwnedUnits()) {
				const isWild = (CHAMPS_BY_ID[u.champId]?.origins || []).includes('WILDLIFE')
					|| (u.itemIds || []).some((id) => ITEMS_BY_ID[id]?.emblemOrigin === 'WILDLIFE');
				if (u.isAlphaWildlife && (!isWild || foundAlpha)) {
					u.isAlphaWildlife = false;
				} else if (u.isAlphaWildlife) {
					foundAlpha = true;
				}
				// Strip legacy alpha_mark if it ever lingered inside itemIds
				const idx = (u.itemIds || []).indexOf('alpha_mark');
				if (idx >= 0) u.itemIds.splice(idx, 1);
			}
		} else {
			for (const u of p.getAllOwnedUnits()) {
				u.isAlphaWildlife = false;
				const idx = (u.itemIds || []).indexOf('alpha_mark');
				if (idx >= 0) u.itemIds.splice(idx, 1);
			}
			for (let i = p.itemBench.length - 1; i >= 0; i--) {
				if (p.itemBench[i] === 'alpha_mark') p.itemBench.splice(i, 1);
			}
		}
	}

	_resolveStarUps(p) {
		let merged = true;
		while (merged) {
			merged = false;
			const byKey = new Map();
			for (const u of p.getAllOwnedUnits()) {
				const maxStar = this._champCost(u.champId) <= 2 ? 4 : 3;
				if (u.star >= maxStar) continue;
				const k = `${u.champId}_${u.star}`;
				if (!byKey.has(k)) byKey.set(k, []);
				byKey.get(k).push(u);
			}
			for (const list of byKey.values()) {
				if (list.length >= 3) {
					list.sort((a, b) => (b.boardRow >= 0 ? 1 : 0) - (a.boardRow >= 0 ? 1 : 0));
					const keeper = list[0];
					keeper.star++;
					for (let i = 1; i <= 2; i++) {
						const sac = list[i];
						keeper.isAlphaWildlife = Boolean(keeper.isAlphaWildlife || sac.isAlphaWildlife);
						keeper.permanentApStacks = (keeper.permanentApStacks || 0) + (sac.permanentApStacks || 0);
						keeper.permanentAdStacks = (keeper.permanentAdStacks || 0) + (sac.permanentAdStacks || 0);
						keeper.ratKillStacks = (keeper.ratKillStacks || 0) + (sac.ratKillStacks || 0);
						for (const id of sac.itemIds) {
							if (keeper.itemIds.length < 3) keeper.itemIds.push(id);
							else p.itemBench.push(id);
						}
						this._removeUnit(p, sac);
					}
					this._tryCombineOnUnit(p, keeper);
					merged = true;
					break;
				}
			}
		}
		this._removeCompletedThreeStarsFromShop(p);
	}

	_removeUnit(p, u) {
		for (let r = 0; r < 4; r++) {
			for (let c = 0; c < 7; c++) {
				if (p.board[r][c] === u) p.board[r][c] = null;
			}
		}
		for (let i = 0; i < p.bench.length; i++) {
			if (p.bench[i] === u) p.bench[i] = null;
		}
	}

	_getUnitAt(p, loc) {
		if (!loc) return null;
		if (loc.area === 'board') return p.board[loc.row]?.[loc.col] || null;
		if (loc.area === 'bench') return p.bench[loc.slot] || null;
		return null;
	}

	_setUnitAt(p, loc, unit) {
		if (loc.area === 'board') {
			p.board[loc.row][loc.col] = unit;
			if (unit) {
			const wasOnBoard = unit.boardRow >= 0 && unit.boardCol >= 0 && unit.benchSlot < 0;
				unit.boardRow = loc.row;
				unit.boardCol = loc.col;
				unit.benchSlot = -1;
				if (!wasOnBoard) unit.boardPlacementSeq = ++p.boardPlacementSeq;
			}
		} else if (loc.area === 'bench') {
			p.bench[loc.slot] = unit;
			if (unit) {
				unit.boardRow = -1;
				unit.boardCol = -1;
				unit.benchSlot = loc.slot;
			}
		}
		this._refreshOverflowCandidate(p);
	}

	_autoFillBoardFromBench(p) {
		while (true) {
			const remaining = p.maxTeamSize() - p.usedSlots();
			if (remaining <= 0) return;
			const candidates = [];
			for (let i = 0; i < p.bench.length; i++) {
				const u = p.bench[i];
				if (!u || u.champId === 'creaking') continue;
				const need = CHAMPS_BY_ID[u.champId]?.teamSlots ?? 1;
				if (need <= remaining) candidates.push({ index: i, unit: u });
			}
			if (candidates.length === 0) return;
			const picked = candidates[Math.floor(Math.random() * candidates.length)];
			let row = -1;
			let col = -1;
			for (let r = 0; r < 4 && row < 0; r++) {
				for (let c = 0; c < 7; c++) {
					if (!p.board[r][c]) { row = r; col = c; break; }
				}
			}
			if (row < 0) return;
			this._setUnitAt(p, { area: 'board', row, col }, picked.unit);
			p.bench[picked.index] = null;
			this.log(`[Tự động xếp quân] ${p.name} đưa ${CHAMPS_BY_ID[picked.unit.champId]?.displayName || picked.unit.champId} lên sân.`);
		}
	}

	_refreshOverflowCandidate(p) {
		for (const u of p.getAllOwnedUnits()) u.overflowSellPending = false;
		if (p.usedSlots() <= p.maxTeamSize()) {
			p.overflowSellUid = null;
			return null;
		}
		const candidates = p.getBoardUnits()
			.filter((u) => u.champId !== 'ocean_coral')
			.sort((a, b) => (a.boardPlacementSeq || 0) - (b.boardPlacementSeq || 0));
		const latest = candidates[candidates.length - 1] || null;
		p.overflowSellUid = latest?.uid || null;
		if (latest) latest.overflowSellPending = true;
		return latest;
	}

	_sellOverflowUnit(p, u) {
		if (!u) return false;
		const def = CHAMPS_BY_ID[u.champId];
		const copies = u.star === 2 ? 3 : u.star === 3 ? 9 : u.star >= 4 ? 27 : 1;
		const unitCost = this._champCost(def || u.champId);
		let value = unitCost * copies;
		if (u.star > 1 && unitCost > 1) value = Math.max(1, value - 1);
		p.gold += value;
		p.itemBench.push(...u.itemIds);
		this._returnToPool(u.champId, u.star);
		this._removeUnit(p, u);
		p.overflowSellUid = null;
		this._syncTraitGrants(p);
		this.log(`[Tự động bán quân dư] ${p.name} bán ${def?.displayName || u.champId} vì vượt giới hạn Slot sân.`);
		return true;
	}

	_buildSnapshotFor(clientId, eventsByCombat = null) {
		const self = this.players.find((p) => p.clientId === clientId) || null;
		const standings = this.players
			.map((p) => ({
				seatIndex: p.seatIndex,
				name: p.name,
				isBot: p.isBot,
				hp: p.hp,
				eliminated: p.eliminated,
				eliminationRound: p.eliminated ? p.eliminationRound : null,
				eliminationHp: p.eliminated ? p.eliminationHp : null,
				eliminationPreviousHp: p.eliminated ? p.eliminationPreviousHp : null,
				level: p.level,
				winStreak: p.winStreak || 0,
				lossStreak: p.lossStreak || 0,
				goldTier: Math.min(5, Math.floor(p.gold / 10)) * 10,
				chosenAugments: [...(p.chosenAugments || [])],
				isSelf: p === self,
				scoutingMe: Boolean(self && p !== self && !p.isBot && !p.eliminated && p.scoutSeat === self.seatIndex),
				scouterCount: this.players.filter((v) => v !== p && !v.isBot && !v.eliminated && v.scoutSeat === p.seatIndex).length,
			}))
			.sort((a, b) => {
				if (a.eliminated !== b.eliminated) return Number(a.eliminated) - Number(b.eliminated);
				if (!a.eliminated) return b.hp - a.hp;
				const pa = this.players.find((p) => p.seatIndex === a.seatIndex);
				const pb = this.players.find((p) => p.seatIndex === b.seatIndex);
				if (pa.eliminationRound !== pb.eliminationRound) {
					return (pb.eliminationRound ?? 0) - (pa.eliminationRound ?? 0) ||
						(pb.eliminationSequence ?? 0) - (pa.eliminationSequence ?? 0);
				}
				return (pb.eliminationHp ?? 0) - (pa.eliminationHp ?? 0) ||
					(pb.eliminationPreviousHp ?? 0) - (pa.eliminationPreviousHp ?? 0) ||
					(pb.eliminationRoll ?? 0) - (pa.eliminationRoll ?? 0);
			});

		let viewSeat = self ? self.scoutSeat : 0;
		const viewPlayer = this.players[viewSeat] || self;
		let combatSnap = null;
		if (this.phase === 'COMBAT' && viewPlayer) {
			const pair = this.activeCombats.find((c) => c.homeSeat === viewPlayer.seatIndex || c.awaySeat === viewPlayer.seatIndex);
			if (pair) {
				const flip = pair.awaySeat === viewPlayer.seatIndex;
				const evs = eventsByCombat ? (eventsByCombat.get(pair.combat) || []) : null;
				combatSnap = pair.combat.snapshot({ flip, eventsOverride: evs });
			}
		}

		return {
			type: 'state',
			phase: this.phase,
			paused: this.paused,
			pausedBy: this.pausedBy,
			stage: this.stage,
			subRound: this.subRound,
			stageLabel: this._stageLabel(),
			phaseSec: Math.max(0, Math.ceil(this.phaseSec)),
			livingHumans: this.livingHumanCount(),
			skipVotes: this._livingSkipVoteCount(),
			hasVotedSkip: this.skipVotes.has(clientId),
			lobbyPlayers: [...this.lobbyClients.entries()].map(([cid, info]) => ({ id: cid, name: info.name, isSelf: cid === clientId })),
			standings,
			logs: this.logs,
			chatMessages: this.chatMessages.map((m) => ({
				id: m.id,
				senderName: m.senderName,
				seatIndex: m.seatIndex,
				text: m.text,
				ts: m.ts,
				isSelf: m.clientId === clientId,
				isSystem: Boolean(m.isSystem),
			})),
			self: self
				? {
					seatIndex: self.seatIndex,
					name: self.name,
					hp: self.hp,
					eliminated: self.eliminated,
					gold: self.gold,
					level: self.level,
					xp: self.xp,
					xpToNext: XP_TO_NEXT[self.level] || 0,
					usedSlots: self.usedSlots(),
					maxTeamSize: self.maxTeamSize(),
					winStreak: self.winStreak,
					lossStreak: self.lossStreak,
					freeRerolls: self.freeRerolls,
					xpCost: self.chosenAugments.includes('upward_mobility') ? 3 : 4,
					maxInterest: self.chosenAugments.includes('hustler') ? 0 : self.chosenAugments.includes('hedge_fund') ? 10 : self.chosenAugments.includes('investment_strategy_2') ? 7 : 5,
					shopLocked: self.shopLocked,
					shop: self.shop,
					shopCosts: self.shop.map((cid) => (cid ? this._champCost(cid) : null)),
					bench: self.bench,
					board: self.board,
					itemBench: self.itemBench,
					removers: self.removers,
					pendingAnvils: self.pendingAnvils,
					shopOdds: SHOP_ODDS[self.level] || SHOP_ODDS[1],
					chosenAugments: self.chosenAugments,
					pendingAugments: self.pendingAugments,
					unlockedChamps: [...(self.unlockedChamps || [])],
					pendingUnlockedChamps: [...(self.pendingUnlockedChamps || [])],
					unlockNotifications: [...(self.unlockNotifications || [])],
					augmentRerollsUsed: self.augmentRerollsUsed,
					pinnedOrigin: self.pinnedOrigin,
					pinnedClass: self.pinnedClass,
					scoutSeat: self.scoutSeat,
					scoutingBy: this.players
						.filter((v) => v !== self && !v.isBot && !v.eliminated && v.scoutSeat === self.seatIndex)
						.map((v) => ({ seatIndex: v.seatIndex, name: v.name })),
					traits: self.computeTraits(),
				}
				: null,
			viewArena: viewPlayer
				? {
					seatIndex: viewPlayer.seatIndex,
					name: viewPlayer.name,
					board: viewPlayer.board,
					chosenAugments: [...(viewPlayer.chosenAugments || [])],
					traits: viewPlayer.computeTraits(),
					scouters: this.players
						.filter((v) => v !== viewPlayer && !v.isBot && !v.eliminated && v.scoutSeat === viewPlayer.seatIndex)
						.map((v) => ({ seatIndex: v.seatIndex, name: v.name })),
				}
				: null,
			combat: combatSnap,
			carousel:
				this.phase === 'CAROUSEL' && this.carousel
					? {
						number: this.carousel.number,
						label: this.carousel.label,
						elapsedSec: Number(this.carousel.elapsedSec.toFixed(2)),
						durationSec: this.carousel.durationSec,
						angleOffset: Number(this.carousel.angleOffset.toFixed(4)),
						myReleaseSec: self ? this.carousel.releases[self.seatIndex]?.releaseSec ?? 0 : 0,
						myWaitSec: self
							? Math.max(0, Number(((this.carousel.releases[self.seatIndex]?.releaseSec ?? 0) - this.carousel.elapsedSec).toFixed(1)))
							: 0,
						myUnlocked: self
							? this.carousel.elapsedSec >= (this.carousel.releases[self.seatIndex]?.releaseSec ?? 0)
							: false,
						myClaimed: self ? Boolean(this.carousel.releases[self.seatIndex]?.claimed) : false,
						entries: this.carousel.entries,
						queue: Object.values(this.carousel.releases).sort((a, b) => a.releaseSec - b.releaseSec || a.hp - b.hp),
					}
					: null,
		};
	}

	broadcast() {
		if (!this.onBroadcastState) return;
		const eventsByCombat = new Map();
		for (const pair of this.activeCombats) {
			eventsByCombat.set(pair.combat, pair.combat.drainEvents());
		}
		for (const [cid, info] of this.lobbyClients.entries()) {
			info.client.sendJson(this._buildSnapshotFor(cid, eventsByCombat));
		}
	}
}

module.exports = { MatchEngine };
