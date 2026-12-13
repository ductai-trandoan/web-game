// Complete 116-champion visual & audio identity catalog.
// Every champion gets an independent, unique basic attack VFX, skill VFX, and SFX signature.

export const CHAMP_CATALOG = {
	// === AQUATIC & ABYSS ===
	salmon: {
		attack: { shape: 'fin_wave', primary: '#dc4a4a', secondary: '#38bdf8', impact: 'water_splash', size: 0.95 },
		skill: { shape: 'tidal_rush', primary: '#ef4444', secondary: '#38bdf8', accent: '#bae6fd', scale: 1.25 },
		sfx: { attack: 'water_slap', skill: 'tidal_surge', death: 'water_pop', pitch: 1.12 },
	},
	cod: {
		attack: { shape: 'scale_dart', primary: '#c8a97e', secondary: '#7dd3fc', impact: 'bubble_pop', size: 0.8 },
		skill: { shape: 'school_barrage', primary: '#d4b483', secondary: '#38bdf8', accent: '#e0f2fe', scale: 1.15 },
		sfx: { attack: 'fish_dart', skill: 'bubble_burst', death: 'water_pop', pitch: 1.28 },
	},
	tropical_fish: {
		attack: { shape: 'coral_prism', primary: '#fb923c', secondary: '#22d3ee', impact: 'sparkle_splash', size: 0.85 },
		skill: { shape: 'rainbow_ripple', primary: '#f472b6', secondary: '#22d3ee', accent: '#fde047', scale: 1.2 },
		sfx: { attack: 'chime_splash', skill: 'prism_wave', death: 'water_pop', pitch: 1.42 },
	},
	tadpole: {
		attack: { shape: 'mud_drop', primary: '#6b5344', secondary: '#38bdf8', impact: 'bubble_pop', size: 0.65 },
		skill: { shape: 'pond_ripple', primary: '#84cc16', secondary: '#38bdf8', accent: '#bef264', scale: 1.0 },
		sfx: { attack: 'bloop', skill: 'pond_splash', death: 'water_pop', pitch: 1.6 },
	},
	pufferfish: {
		attack: { shape: 'poison_spine', primary: '#facc15', secondary: '#84cc16', impact: 'venom_burst', size: 0.85 },
		skill: { shape: 'spike_nova', primary: '#fde047', secondary: '#4ade80', accent: '#f59e0b', scale: 1.45 },
		sfx: { attack: 'needle_pop', skill: 'puff_inflate', death: 'water_pop', pitch: 1.25 },
	},
	squid: {
		attack: { shape: 'ink_glob', primary: '#1e293b', secondary: '#475569', impact: 'ink_splat', size: 0.9 },
		skill: { shape: 'ink_cloud', primary: '#0f172a', secondary: '#38bdf8', accent: '#64748b', scale: 1.35 },
		sfx: { attack: 'squelch', skill: 'ink_blast', death: 'squelch', pitch: 0.95 },
	},
	glow_squid: {
		attack: { shape: 'glow_orb', primary: '#22d3ee', secondary: '#5eead4', impact: 'biolum_burst', size: 0.92 },
		skill: { shape: 'hypno_ring', primary: '#2dd4bf', secondary: '#38bdf8', accent: '#ccfbf1', scale: 1.4 },
		sfx: { attack: 'shimmer_bloop', skill: 'glow_chime', death: 'shimmer_bloop', pitch: 1.18 },
	},
	axolotl: {
		attack: { shape: 'gill_bolt', primary: '#f9a8d4', secondary: '#38bdf8', impact: 'water_splash', size: 0.88 },
		skill: { shape: 'regen_vortex', primary: '#f472b6', secondary: '#4ade80', accent: '#fbcfe8', scale: 1.3 },
		sfx: { attack: 'chirp_splash', skill: 'heal_chime', death: 'water_pop', pitch: 1.48 },
	},
	turtle: {
		attack: { shape: 'shell_bash', primary: '#22c55e', secondary: '#86efac', impact: 'heavy_thud', size: 1.05 },
		skill: { shape: 'aegis_dome', primary: '#16a34a', secondary: '#4ade80', accent: '#dcfce7', scale: 1.35 },
		sfx: { attack: 'shell_thud', skill: 'shield_gong', death: 'heavy_thud', pitch: 0.78 },
	},
	dolphin: {
		attack: { shape: 'sonar_arc', primary: '#60a5fa', secondary: '#bae6fd', impact: 'water_splash', size: 0.95 },
		skill: { shape: 'grace_wave', primary: '#38bdf8', secondary: '#e0f2fe', accent: '#7dd3fc', scale: 1.4 },
		sfx: { attack: 'dolphin_click', skill: 'sonar_trill', death: 'water_pop', pitch: 1.35 },
	},
	guardian: {
		attack: { shape: 'prismarine_beam', primary: '#2dd4bf', secondary: '#f97316', impact: 'laser_sear', size: 0.95 },
		skill: { shape: 'guardian_laser', primary: '#14b8a6', secondary: '#fb923c', accent: '#99f6e4', scale: 1.4 },
		sfx: { attack: 'laser_zap', skill: 'guardian_beam', death: 'crystal_crack', pitch: 1.05 },
	},
	elder_guardian: {
		attack: { shape: 'elder_beam', primary: '#7dd3fc', secondary: '#c084fc', impact: 'laser_sear', size: 1.25 },
		skill: { shape: 'mining_fatigue_nova', primary: '#38bdf8', secondary: '#a855f7', accent: '#e0f2fe', scale: 1.75 },
		sfx: { attack: 'deep_laser', skill: 'elder_curse', death: 'deep_gong', pitch: 0.62 },
	},
	nautilus: {
		attack: { shape: 'spiral_jet', primary: '#e2a77f', secondary: '#38bdf8', impact: 'water_splash', size: 0.92 },
		skill: { shape: 'whirlpool', primary: '#0ea5e9', secondary: '#e2a77f', accent: '#bae6fd', scale: 1.45 },
		sfx: { attack: 'shell_jet', skill: 'whirlpool_roar', death: 'shell_thud', pitch: 0.92 },
	},
	jellyfish: {
		attack: { shape: 'volt_tendril', primary: '#e879f9', secondary: '#38bdf8', impact: 'electric_spark', size: 0.88 },
		skill: { shape: 'bio_shock_dome', primary: '#d946ef', secondary: '#67e8f9', accent: '#f5d0fe', scale: 1.4 },
		sfx: { attack: 'zap_soft', skill: 'electric_pulse', death: 'shimmer_bloop', pitch: 1.3 },
	},
	barnacle: {
		attack: { shape: 'jaw_clamp', primary: '#7c3aed', secondary: '#38bdf8', impact: 'crunch_splash', size: 1.05 },
		skill: { shape: 'abyss_pull', primary: '#5b21b6', secondary: '#2dd4bf', accent: '#c4b5fd', scale: 1.5 },
		sfx: { attack: 'jaw_snap', skill: 'abyss_drag', death: 'heavy_thud', pitch: 0.72 },
	},
	ocean_coral: {
		attack: { shape: 'coral_pulse', primary: '#2dd4bf', secondary: '#fb7185', impact: 'water_splash', size: 0.9 },
		skill: { shape: 'reef_bloom', primary: '#14b8a6', secondary: '#f472b6', accent: '#99f6e4', scale: 1.35 },
		sfx: { attack: 'chime_splash', skill: 'heal_chime', death: 'crystal_crack', pitch: 1.2 },
	},
	great_white_shark: {
		attack: { shape: 'shark_bite', primary: '#cbd5e1', secondary: '#ef4444', impact: 'blood_splash', size: 1.25 },
		skill: { shape: 'jaws_breach', primary: '#94a3b8', secondary: '#dc2626', accent: '#38bdf8', scale: 1.65 },
		sfx: { attack: 'heavy_bite', skill: 'shark_breach', death: 'deep_splash', pitch: 0.68 },
	},
	whale: {
		attack: { shape: 'fluke_slam', primary: '#3b82f6', secondary: '#bae6fd', impact: 'tidal_crash', size: 1.4 },
		skill: { shape: 'leviathan_devour', primary: '#1d4ed8', secondary: '#38bdf8', accent: '#e0f2fe', scale: 1.9 },
		sfx: { attack: 'whale_thud', skill: 'whale_horn', death: 'whale_horn', pitch: 0.45 },
	},
	drowned: {
		attack: { shape: 'trident', primary: '#2dd4bf', secondary: '#0ea5e9', impact: 'water_pierce', size: 1.05 },
		skill: { shape: 'riptide_trident', primary: '#14b8a6', secondary: '#67e8f9', accent: '#fde047', scale: 1.4 },
		sfx: { attack: 'trident_throw', skill: 'thunder_splash', death: 'undead_groan', pitch: 0.88 },
	},
	crab: {
		attack: { shape: 'pincer_snip', primary: '#ef4444', secondary: '#fca5a5', impact: 'chitin_snap', size: 0.95 },
		skill: { shape: 'claw_crush', primary: '#dc2626', secondary: '#fb923c', accent: '#fecaca', scale: 1.25 },
		sfx: { attack: 'claw_snip', skill: 'claw_crush', death: 'chitin_crack', pitch: 1.15 },
	},

	// === UNDEAD & WITHERED ===
	zombie: {
		attack: { shape: 'rotten_claw', primary: '#4ade80', secondary: '#fb7185', impact: 'flesh_thud', size: 0.95 },
		skill: { shape: 'plague_bite', primary: '#22c55e', secondary: '#e11d48', accent: '#86efac', scale: 1.25 },
		sfx: { attack: 'zombie_hit', skill: 'zombie_chomp', death: 'undead_groan', pitch: 0.85 },
	},
	husk: {
		attack: { shape: 'desert_fist', primary: '#d97706', secondary: '#fde68a', impact: 'sand_poof', size: 0.98 },
		skill: { shape: 'sandstorm_drain', primary: '#eab308', secondary: '#b45309', accent: '#fef08a', scale: 1.3 },
		sfx: { attack: 'sand_thud', skill: 'sand_howl', death: 'undead_groan', pitch: 0.78 },
	},
	skeleton: {
		attack: { shape: 'bone_arrow', primary: '#f8fafc', secondary: '#cbd5e1', impact: 'arrow_hit', size: 0.95 },
		skill: { shape: 'rapid_volley', primary: '#ffffff', secondary: '#fde047', accent: '#e2e8f0', scale: 1.3 },
		sfx: { attack: 'bow_twang', skill: 'arrow_volley', death: 'bone_rattle', pitch: 1.05 },
	},
	stray: {
		attack: { shape: 'frost_arrow', primary: '#67e8f9', secondary: '#e0f2fe', impact: 'frost_shatter', size: 0.98 },
		skill: { shape: 'glacial_rain', primary: '#38bdf8', secondary: '#bae6fd', accent: '#ffffff', scale: 1.35 },
		sfx: { attack: 'ice_bow', skill: 'ice_shatter', death: 'bone_rattle', pitch: 1.18 },
	},
	bogged: {
		attack: { shape: 'poison_arrow', primary: '#84cc16', secondary: '#4d7c0f', impact: 'venom_burst', size: 0.96 },
		skill: { shape: 'toxic_spore_shot', primary: '#65a30d', secondary: '#bef264', accent: '#a3e635', scale: 1.3 },
		sfx: { attack: 'poison_bow', skill: 'acid_splash', death: 'bone_rattle', pitch: 0.94 },
	},
	parched: {
		attack: { shape: 'sand_arrow', primary: '#f59e0b', secondary: '#fef3c7', impact: 'sand_poof', size: 0.96 },
		skill: { shape: 'dune_piercer', primary: '#d97706', secondary: '#fde047', accent: '#fed7aa', scale: 1.3 },
		sfx: { attack: 'dry_bow', skill: 'sand_howl', death: 'bone_rattle', pitch: 0.9 },
	},
	wither_skeleton: {
		attack: { shape: 'charred_cleave', primary: '#334155', secondary: '#e11d48', impact: 'wither_ash', size: 1.15 },
		skill: { shape: 'wither_execution', primary: '#1e293b', secondary: '#f43f5e', accent: '#94a3b8', scale: 1.5 },
		sfx: { attack: 'heavy_blade', skill: 'wither_slash', death: 'bone_rattle', pitch: 0.65 },
	},
	wither_boss: {
		attack: { shape: 'wither_skull', primary: '#1e293b', secondary: '#38bdf8', impact: 'wither_blast', size: 1.3 },
		skill: { shape: 'wither_barrage', primary: '#0f172a', secondary: '#60a5fa', accent: '#f43f5e', scale: 1.85 },
		sfx: { attack: 'wither_shoot', skill: 'wither_roar', death: 'boss_boom', pitch: 0.52 },
	},
	phantom: {
		attack: { shape: 'spectral_swoop', primary: '#60a5fa', secondary: '#4ade80', impact: 'void_slash', size: 1.0 },
		skill: { shape: 'night_dive', primary: '#3b82f6', secondary: '#34d399', accent: '#93c5fd', scale: 1.4 },
		sfx: { attack: 'wing_swoop', skill: 'phantom_screech', death: 'ghost_fade', pitch: 1.25 },
	},
	zombified_piglin: {
		attack: { shape: 'gold_cleaver', primary: '#f59e0b', secondary: '#84cc16', impact: 'metal_spark', size: 1.0 },
		skill: { shape: 'undead_frenzy', primary: '#eab308', secondary: '#fb7185', accent: '#fef08a', scale: 1.3 },
		sfx: { attack: 'gold_sword', skill: 'pig_war_cry', death: 'undead_groan', pitch: 0.92 },
	},
	zoglin: {
		attack: { shape: 'tusk_gore', primary: '#fb7185', secondary: '#84cc16', impact: 'heavy_thud', size: 1.15 },
		skill: { shape: 'rampage_toss', primary: '#f43f5e', secondary: '#4ade80', accent: '#fda4af', scale: 1.5 },
		sfx: { attack: 'heavy_gore', skill: 'beast_charge', death: 'heavy_thud', pitch: 0.7 },
	},

	// === NETHER & FIRE ===
	piglin: {
		attack: { shape: 'gold_bolt', primary: '#fbbf24', secondary: '#f59e0b', impact: 'gold_spark', size: 0.92 },
		skill: { shape: 'greed_barrage', primary: '#f59e0b', secondary: '#fef08a', accent: '#d97706', scale: 1.25 },
		sfx: { attack: 'crossbow_snap', skill: 'coin_burst', death: 'pig_oink', pitch: 1.05 },
	},
	piglin_brute: {
		attack: { shape: 'golden_axe_arc', primary: '#f59e0b', secondary: '#ef4444', impact: 'heavy_cleave', size: 1.15 },
		skill: { shape: 'bastion_slam', primary: '#fbbf24', secondary: '#dc2626', accent: '#fde68a', scale: 1.5 },
		sfx: { attack: 'axe_cleave', skill: 'ground_slam', death: 'pig_oink', pitch: 0.72 },
	},
	hoglin: {
		attack: { shape: 'crimson_tusk', primary: '#f97316', secondary: '#fef08a', impact: 'heavy_thud', size: 1.1 },
		skill: { shape: 'nether_launch', primary: '#ea580c', secondary: '#fbbf24', accent: '#fed7aa', scale: 1.45 },
		sfx: { attack: 'heavy_gore', skill: 'beast_charge', death: 'pig_oink', pitch: 0.74 },
	},
	strider: {
		attack: { shape: 'lava_drop', primary: '#f97316', secondary: '#dc2626', impact: 'ember_burst', size: 0.95 },
		skill: { shape: 'magma_trail', primary: '#ef4444', secondary: '#fbbf24', accent: '#fb923c', scale: 1.35 },
		sfx: { attack: 'lava_pop', skill: 'magma_wave', death: 'lava_pop', pitch: 0.95 },
	},
	ghast: {
		attack: { shape: 'ghast_fireball', primary: '#f97316', secondary: '#fde047', impact: 'fire_blast', size: 1.25 },
		skill: { shape: 'inferno_bombard', primary: '#ef4444', secondary: '#f97316', accent: '#fef08a', scale: 1.75 },
		sfx: { attack: 'fireball_whoosh', skill: 'ghast_wail', death: 'ghost_fade', pitch: 0.85 },
	},
	happy_ghast: {
		attack: { shape: 'breeze_puff', primary: '#e0f2fe', secondary: '#7dd3fc', impact: 'wind_ring', size: 1.05 },
		skill: { shape: 'cloud_blessing', primary: '#bae6fd', secondary: '#fde68a', accent: '#ffffff', scale: 1.45 },
		sfx: { attack: 'wind_puff', skill: 'happy_chime', death: 'wind_puff', pitch: 1.22 },
	},
	blaze_breeze: {
		attack: { shape: 'blaze_rod_shot', primary: '#f97316', secondary: '#fde047', impact: 'ember_burst', size: 1.05 },
		skill: { shape: 'flame_vortex', primary: '#fb923c', secondary: '#ef4444', accent: '#fef08a', scale: 1.55 },
		sfx: { attack: 'blaze_shoot', skill: 'fire_tornado', death: 'ember_fizz', pitch: 1.0 },
	},
	wildfire: {
		attack: { shape: 'shield_inferno', primary: '#ef4444', secondary: '#fde047', impact: 'fire_blast', size: 1.22 },
		skill: { shape: 'hellfire_erupt', primary: '#dc2626', secondary: '#f97316', accent: '#fef08a', scale: 1.8 },
		sfx: { attack: 'heavy_fireball', skill: 'volcano_erupt', death: 'boss_boom', pitch: 0.68 },
	},
	magma_cube: {
		attack: { shape: 'magma_splat', primary: '#ea580c', secondary: '#fde047', impact: 'ember_burst', size: 1.05 },
		skill: { shape: 'lava_quake', primary: '#f97316', secondary: '#dc2626', accent: '#fef08a', scale: 1.5 },
		sfx: { attack: 'magma_squish', skill: 'magma_wave', death: 'lava_pop', pitch: 0.78 },
	},

	// === VOID & END ===
	enderman: {
		attack: { shape: 'void_rend', primary: '#a855f7', secondary: '#e879f9', impact: 'void_slash', size: 1.08 },
		skill: { shape: 'blink_assault', primary: '#9333ea', secondary: '#f0abfc', accent: '#c084fc', scale: 1.5 },
		sfx: { attack: 'void_swipe', skill: 'ender_teleport', death: 'ender_warp', pitch: 0.9 },
	},
	endermite: {
		attack: { shape: 'void_nibble', primary: '#c084fc', secondary: '#6b21a8', impact: 'void_spark', size: 0.75 },
		skill: { shape: 'rift_skitter', primary: '#a855f7', secondary: '#e879f9', accent: '#d8b4fe', scale: 1.15 },
		sfx: { attack: 'chitin_bite', skill: 'ender_teleport', death: 'chitin_crack', pitch: 1.55 },
	},
	shulker: {
		attack: { shape: 'shulker_bullet', primary: '#f8fafc', secondary: '#c084fc', impact: 'levitate_pop', size: 0.95 },
		skill: { shape: 'levitation_salvo', primary: '#e879f9', secondary: '#ffffff', accent: '#a855f7', scale: 1.4 },
		sfx: { attack: 'shulker_pop', skill: 'void_chime', death: 'shell_thud', pitch: 1.08 },
	},
	ender_dragon: {
		attack: { shape: 'dragon_orb', primary: '#d946ef', secondary: '#7e22ce', impact: 'dragon_burst', size: 1.45 },
		skill: { shape: 'dragon_breath_cataclysm', primary: '#c026d3', secondary: '#f0abfc', accent: '#581c87', scale: 2.1 },
		sfx: { attack: 'dragon_blast', skill: 'dragon_roar', death: 'boss_boom', pitch: 0.5 },
	},

	// === CREEPERS (BOOM BOOM) ===
	creeper_1: {
		attack: { shape: 'spark_butt', primary: '#4ade80', secondary: '#fde047', impact: 'gunpowder_pop', size: 0.95 },
		skill: { shape: 'creeper_nova', primary: '#22c55e', secondary: '#f97316', accent: '#fde047', scale: 1.45 },
		sfx: { attack: 'fuse_spark', skill: 'creeper_boom', death: 'creeper_boom', pitch: 1.15 },
	},
	creeper_2: {
		attack: { shape: 'spark_butt', primary: '#38bdf8', secondary: '#4ade80', impact: 'gunpowder_pop', size: 1.0 },
		skill: { shape: 'creeper_nova', primary: '#0ea5e9', secondary: '#fde047', accent: '#4ade80', scale: 1.55 },
		sfx: { attack: 'fuse_spark', skill: 'creeper_boom', death: 'creeper_boom', pitch: 1.05 },
	},
	creeper_3: {
		attack: { shape: 'spark_butt', primary: '#f59e0b', secondary: '#ef4444', impact: 'fire_blast', size: 1.08 },
		skill: { shape: 'creeper_nova', primary: '#f97316', secondary: '#ef4444', accent: '#fde047', scale: 1.65 },
		sfx: { attack: 'fuse_spark', skill: 'creeper_boom', death: 'creeper_boom', pitch: 0.92 },
	},
	creeper_4: {
		attack: { shape: 'spark_butt', primary: '#c084fc', secondary: '#38bdf8', impact: 'electric_spark', size: 1.15 },
		skill: { shape: 'creeper_nova', primary: '#a855f7', secondary: '#38bdf8', accent: '#f0abfc', scale: 1.78 },
		sfx: { attack: 'zap_crack', skill: 'creeper_boom', death: 'creeper_boom', pitch: 0.82 },
	},
	creeper_5: {
		attack: { shape: 'charged_arc', primary: '#38bdf8', secondary: '#fde047', impact: 'lightning_burst', size: 1.28 },
		skill: { shape: 'charged_cataclysm', primary: '#38bdf8', secondary: '#fde047', accent: '#ffffff', scale: 2.0 },
		sfx: { attack: 'thunder_crack', skill: 'mega_boom', death: 'mega_boom', pitch: 0.68 },
	},

	// === RAIDERS & ILLAGERS ===
	pillager: {
		attack: { shape: 'crossbow_bolt', primary: '#fbbf24', secondary: '#94a3b8', impact: 'arrow_hit', size: 0.96 },
		skill: { shape: 'piercing_line', primary: '#f59e0b', secondary: '#fde68a', accent: '#ef4444', scale: 1.35 },
		sfx: { attack: 'crossbow_snap', skill: 'heavy_pierce', death: 'illager_grunt', pitch: 1.02 },
	},
	vindicator: {
		attack: { shape: 'iron_axe_arc', primary: '#cbd5e1', secondary: '#ef4444', impact: 'heavy_cleave', size: 1.08 },
		skill: { shape: 'johnny_execute', primary: '#f8fafc', secondary: '#dc2626', accent: '#fbbf24', scale: 1.4 },
		sfx: { attack: 'axe_cleave', skill: 'axe_execute', death: 'illager_grunt', pitch: 0.86 },
	},
	evoker: {
		attack: { shape: 'totem_bolt', primary: '#f59e0b', secondary: '#a855f7', impact: 'void_spark', size: 0.95 },
		skill: { shape: 'evoker_fangs', primary: '#7c3aed', secondary: '#fbbf24', accent: '#c4b5fd', scale: 1.5 },
		sfx: { attack: 'magic_cast', skill: 'fang_snap', death: 'illager_grunt', pitch: 0.92 },
	},
	illusioner: {
		attack: { shape: 'mirror_arrow', primary: '#c084fc', secondary: '#60a5fa', impact: 'void_spark', size: 0.98 },
		skill: { shape: 'mirror_clones', primary: '#a855f7', secondary: '#38bdf8', accent: '#f0abfc', scale: 1.55 },
		sfx: { attack: 'magic_bow', skill: 'mirror_shimmer', death: 'ghost_fade', pitch: 1.1 },
	},
	iceologer: {
		attack: { shape: 'ice_shard', primary: '#67e8f9', secondary: '#38bdf8', impact: 'frost_shatter', size: 1.0 },
		skill: { shape: 'ice_chunk_drop', primary: '#38bdf8', secondary: '#e0f2fe', accent: '#0284c7', scale: 1.6 },
		sfx: { attack: 'ice_shard', skill: 'ice_crush', death: 'crystal_crack', pitch: 0.96 },
	},
	ravager: {
		attack: { shape: 'horn_ram', primary: '#94a3b8', secondary: '#eab308', impact: 'heavy_thud', size: 1.28 },
		skill: { shape: 'ravager_roar', primary: '#cbd5e1', secondary: '#f59e0b', accent: '#fb923c', scale: 1.65 },
		sfx: { attack: 'heavy_gore', skill: 'ravager_roar', death: 'deep_gong', pitch: 0.58 },
	},
	vex: {
		attack: { shape: 'phase_blade', primary: '#93c5fd', secondary: '#c084fc', impact: 'void_slash', size: 0.82 },
		skill: { shape: 'spectral_dash', primary: '#60a5fa', secondary: '#e879f9', accent: '#ffffff', scale: 1.2 },
		sfx: { attack: 'blade_zip', skill: 'vex_shriek', death: 'ghost_fade', pitch: 1.5 },
	},
	witch: {
		attack: { shape: 'potion_bottle', primary: '#a855f7', secondary: '#4ade80', impact: 'venom_burst', size: 0.95 },
		skill: { shape: 'cauldron_splash', primary: '#84cc16', secondary: '#c084fc', accent: '#bef264', scale: 1.45 },
		sfx: { attack: 'glass_splash', skill: 'potion_brew', death: 'glass_splash', pitch: 1.05 },
	},

	// === VILLAGERS ===
	farmer: {
		attack: { shape: 'hoe_sweep', primary: '#eab308', secondary: '#4ade80', impact: 'petal_poof', size: 0.92 },
		skill: { shape: 'golden_harvest', primary: '#fde047', secondary: '#4ade80', accent: '#fef08a', scale: 1.3 },
		sfx: { attack: 'wood_swing', skill: 'heal_chime', death: 'villager_hmm', pitch: 1.05 },
	},
	toolsmith: {
		attack: { shape: 'pickaxe_strike', primary: '#38bdf8', secondary: '#fbbf24', impact: 'metal_spark', size: 0.98 },
		skill: { shape: 'forge_temper', primary: '#38bdf8', secondary: '#fde047', accent: '#bae6fd', scale: 1.28 },
		sfx: { attack: 'anvil_clink', skill: 'forge_ring', death: 'villager_hmm', pitch: 1.0 },
	},
	cleric: {
		attack: { shape: 'holy_mote', primary: '#fef08a', secondary: '#c084fc', impact: 'holy_flash', size: 0.9 },
		skill: { shape: 'sanctuary_beam', primary: '#fde047', secondary: '#4ade80', accent: '#ffffff', scale: 1.4 },
		sfx: { attack: 'holy_chime', skill: 'sanctuary_chord', death: 'villager_hmm', pitch: 1.18 },
	},
	armorer: {
		attack: { shape: 'hammer_bash', primary: '#94a3b8', secondary: '#fbbf24', impact: 'metal_spark', size: 1.02 },
		skill: { shape: 'iron_bulwark', primary: '#cbd5e1', secondary: '#f59e0b', accent: '#f8fafc', scale: 1.35 },
		sfx: { attack: 'anvil_clink', skill: 'shield_gong', death: 'villager_hmm', pitch: 0.85 },
	},
	librarian: {
		attack: { shape: 'rune_page', primary: '#c084fc', secondary: '#fde68a', impact: 'void_spark', size: 0.92 },
		skill: { shape: 'enchant_tome', primary: '#a855f7', secondary: '#fde047', accent: '#e9d5ff', scale: 1.4 },
		sfx: { attack: 'page_whoosh', skill: 'enchant_chord', death: 'villager_hmm', pitch: 1.12 },
	},
	weaponsmith: {
		attack: { shape: 'tempered_blade', primary: '#fb923c', secondary: '#fde047', impact: 'metal_spark', size: 1.08 },
		skill: { shape: 'molten_blade_storm', primary: '#f97316', secondary: '#fde047', accent: '#ffffff', scale: 1.45 },
		sfx: { attack: 'heavy_blade', skill: 'forge_ring', death: 'villager_hmm', pitch: 0.9 },
	},
	wandering_trader: {
		attack: { shape: 'emerald_coin', primary: '#10b981', secondary: '#fde047', impact: 'gold_spark', size: 0.92 },
		skill: { shape: 'elixir_bazaar', primary: '#34d399', secondary: '#38bdf8', accent: '#fde047', scale: 1.4 },
		sfx: { attack: 'coin_clink', skill: 'potion_brew', death: 'villager_hmm', pitch: 1.08 },
	},
	rascal: {
		attack: { shape: 'torch_toss', primary: '#f59e0b', secondary: '#60a5fa', impact: 'gold_spark', size: 0.88 },
		skill: { shape: 'mine_ambush', primary: '#fbbf24', secondary: '#38bdf8', accent: '#fef08a', scale: 1.35 },
		sfx: { attack: 'quick_toss', skill: 'coin_burst', death: 'villager_hmm', pitch: 1.25 },
	},

	// === WILDLIFE & QUADRUPEDS ===
	cow: {
		attack: { shape: 'hoof_stomp', primary: '#f8fafc', secondary: '#94a3b8', impact: 'milk_splash', size: 1.0 },
		skill: { shape: 'milk_cleansing', primary: '#ffffff', secondary: '#4ade80', accent: '#bae6fd', scale: 1.3 },
		sfx: { attack: 'hoof_thud', skill: 'cow_bell', death: 'heavy_thud', pitch: 0.82 },
	},
	mooshroom: {
		attack: { shape: 'spore_puff', primary: '#ef4444', secondary: '#fca5a5', impact: 'spore_burst', size: 0.96 },
		skill: { shape: 'mushroom_stew_nova', primary: '#dc2626', secondary: '#f8fafc', accent: '#4ade80', scale: 1.38 },
		sfx: { attack: 'squelch', skill: 'spore_pop', death: 'heavy_thud', pitch: 0.9 },
	},
	moobloom: {
		attack: { shape: 'buttercup_bolt', primary: '#fde047', secondary: '#4ade80', impact: 'petal_poof', size: 0.92 },
		skill: { shape: 'meadow_bloom', primary: '#facc15', secondary: '#86efac', accent: '#f9a8d4', scale: 1.4 },
		sfx: { attack: 'petal_chime', skill: 'bloom_chord', death: 'petal_chime', pitch: 1.22 },
	},
	pig: {
		attack: { shape: 'snout_bump', primary: '#f9a8d4', secondary: '#fbbf24', impact: 'flesh_thud', size: 0.92 },
		skill: { shape: 'truffle_charge', primary: '#f472b6', secondary: '#fde047', accent: '#fbcfe8', scale: 1.28 },
		sfx: { attack: 'pig_oink', skill: 'coin_burst', death: 'pig_oink', pitch: 1.1 },
	},
	boar: {
		attack: { shape: 'boar_tusk', primary: '#b45309', secondary: '#fef3c7', impact: 'heavy_thud', size: 1.02 },
		skill: { shape: 'wild_stampede', primary: '#d97706', secondary: '#fbbf24', accent: '#fde68a', scale: 1.35 },
		sfx: { attack: 'heavy_gore', skill: 'beast_charge', death: 'pig_oink', pitch: 0.85 },
	},
	chicken: {
		attack: { shape: 'feather_dart', primary: '#ffffff', secondary: '#fbbf24', impact: 'feather_poof', size: 0.8 },
		skill: { shape: 'rooster_rally', primary: '#fef3c7', secondary: '#ef4444', accent: '#fde047', scale: 1.25 },
		sfx: { attack: 'cluck_pecks', skill: 'rooster_call', death: 'feather_poof', pitch: 1.45 },
	},
	duck: {
		attack: { shape: 'water_quack', primary: '#38bdf8', secondary: '#fbbf24', impact: 'water_splash', size: 0.82 },
		skill: { shape: 'splash_flurry', primary: '#0ea5e9', secondary: '#fde047', accent: '#bae6fd', scale: 1.25 },
		sfx: { attack: 'duck_quack', skill: 'pond_splash', death: 'feather_poof', pitch: 1.32 },
	},
	penguin: {
		attack: { shape: 'ice_pebble', primary: '#bae6fd', secondary: '#38bdf8', impact: 'frost_shatter', size: 0.86 },
		skill: { shape: 'belly_slide', primary: '#67e8f9', secondary: '#ffffff', accent: '#0284c7', scale: 1.3 },
		sfx: { attack: 'ice_shard', skill: 'ice_slide', death: 'water_pop', pitch: 1.24 },
	},
	sheep: {
		attack: { shape: 'wool_bash', primary: '#f8fafc', secondary: '#cbd5e1', impact: 'wool_poof', size: 0.94 },
		skill: { shape: 'fluffy_aegis', primary: '#ffffff', secondary: '#a855f7', accent: '#fde047', scale: 1.32 },
		sfx: { attack: 'soft_thud', skill: 'wool_shimmer', death: 'soft_thud', pitch: 1.05 },
	},
	wolf: {
		attack: { shape: 'fang_slash', primary: '#f8fafc', secondary: '#ef4444', impact: 'blood_splash', size: 0.98 },
		skill: { shape: 'pack_howl', primary: '#cbd5e1', secondary: '#f43f5e', accent: '#fde047', scale: 1.38 },
		sfx: { attack: 'wolf_bite', skill: 'wolf_howl', death: 'wolf_whine', pitch: 1.0 },
	},
	ocelot: {
		attack: { shape: 'claw_rake', primary: '#fbbf24', secondary: '#ef4444', impact: 'blood_splash', size: 0.92 },
		skill: { shape: 'jungle_pounce', primary: '#f59e0b', secondary: '#fb7185', accent: '#fef08a', scale: 1.32 },
		sfx: { attack: 'cat_claw', skill: 'cat_pounce', death: 'cat_claw', pitch: 1.28 },
	},
	rabbit: {
		attack: { shape: 'rapid_kick', primary: '#fef3c7', secondary: '#4ade80', impact: 'dust_poof', size: 0.82 },
		skill: { shape: 'lucky_flurry', primary: '#fde68a', secondary: '#4ade80', accent: '#ffffff', scale: 1.22 },
		sfx: { attack: 'quick_hop', skill: 'lucky_chime', death: 'soft_thud', pitch: 1.42 },
	},
	armadillo: {
		attack: { shape: 'scute_roll', primary: '#d97706', secondary: '#fcd34d', impact: 'shell_thud', size: 0.96 },
		skill: { shape: 'armadillo_shell', primary: '#b45309', secondary: '#f59e0b', accent: '#fef3c7', scale: 1.4 },
		sfx: { attack: 'shell_thud', skill: 'armor_curl', death: 'shell_thud', pitch: 0.92 },
	},
	camel: {
		attack: { shape: 'dune_kick', primary: '#eab308', secondary: '#fde68a', impact: 'sand_poof', size: 1.08 },
		skill: { shape: 'camel_stomp', primary: '#d97706', secondary: '#fef08a', accent: '#fb923c', scale: 1.48 },
		sfx: { attack: 'hoof_thud', skill: 'ground_slam', death: 'heavy_thud', pitch: 0.78 },
	},
	panda: {
		attack: { shape: 'bamboo_palm', primary: '#f8fafc', secondary: '#4ade80', impact: 'heavy_thud', size: 1.08 },
		skill: { shape: 'panda_roll', primary: '#86efac', secondary: '#f8fafc', accent: '#22c55e', scale: 1.45 },
		sfx: { attack: 'heavy_palm', skill: 'panda_slam', death: 'heavy_thud', pitch: 0.8 },
	},
	sniffer: {
		attack: { shape: 'moss_butt', primary: '#22c55e', secondary: '#ef4444', impact: 'petal_poof', size: 1.22 },
		skill: { shape: 'ancient_flora', primary: '#4ade80', secondary: '#f97316', accent: '#fde047', scale: 1.7 },
		sfx: { attack: 'heavy_thud', skill: 'earth_bloom', death: 'deep_gong', pitch: 0.62 },
	},
	frog: {
		attack: { shape: 'tongue_lash', primary: '#f472b6', secondary: '#4ade80', impact: 'water_splash', size: 0.92 },
		skill: { shape: 'frog_beat', primary: '#4ade80', secondary: '#f97316', accent: '#67e8f9', scale: 1.42 },
		sfx: { attack: 'frog_ribbit', skill: 'frog_chorus', death: 'water_pop', pitch: 1.05 },
	},
	rat: {
		attack: { shape: 'plague_gnaw', primary: '#84cc16', secondary: '#94a3b8', impact: 'venom_burst', size: 0.78 },
		skill: { shape: 'gutter_ambush', primary: '#65a30d', secondary: '#a3e635', accent: '#64748b', scale: 1.2 },
		sfx: { attack: 'rat_squeak', skill: 'venom_slash', death: 'rat_squeak', pitch: 1.55 },
	},
	mauler: {
		attack: { shape: 'crushing_jaws', primary: '#d97706', secondary: '#ef4444', impact: 'heavy_bite', size: 1.06 },
		skill: { shape: 'sand_ambush', primary: '#eab308', secondary: '#dc2626', accent: '#fef08a', scale: 1.4 },
		sfx: { attack: 'heavy_bite', skill: 'jaw_snap', death: 'heavy_thud', pitch: 0.82 },
	},
	capybara: {
		attack: { shape: 'citrus_toss', primary: '#fb923c', secondary: '#4ade80', impact: 'petal_poof', size: 0.88 },
		skill: { shape: 'zen_hotspring', primary: '#38bdf8', secondary: '#fde047', accent: '#f9a8d4', scale: 1.45 },
		sfx: { attack: 'bloop', skill: 'zen_chime', death: 'soft_thud', pitch: 1.05 },
	},
	tiger: {
		attack: { shape: 'tiger_claws', primary: '#f97316', secondary: '#fef08a', impact: 'blood_splash', size: 1.1 },
		skill: { shape: 'savage_cross_slash', primary: '#ea580c', secondary: '#ef4444', accent: '#fde047', scale: 1.5 },
		sfx: { attack: 'cat_claw', skill: 'tiger_roar', death: 'beast_charge', pitch: 0.84 },
	},
	lion: {
		attack: { shape: 'royal_claw', primary: '#fbbf24', secondary: '#f97316', impact: 'gold_spark', size: 1.18 },
		skill: { shape: 'king_shockwave', primary: '#f59e0b', secondary: '#fde047', accent: '#ef4444', scale: 1.65 },
		sfx: { attack: 'heavy_palm', skill: 'lion_roar', death: 'deep_gong', pitch: 0.68 },
	},
	komodo_dragon: {
		attack: { shape: 'venom_bite', primary: '#4ade80', secondary: '#a3e635', impact: 'venom_burst', size: 1.08 },
		skill: { shape: 'toxic_tail_whip', primary: '#22c55e', secondary: '#bef264', accent: '#15803d', scale: 1.5 },
		sfx: { attack: 'venom_bite', skill: 'acid_splash', death: 'heavy_thud', pitch: 0.78 },
	},

	// === FLYING & INSECTS ===
	parrot: {
		attack: { shape: 'music_note', primary: '#f472b6', secondary: '#38bdf8', impact: 'note_burst', size: 0.88 },
		skill: { shape: 'jukebox_symphony', primary: '#ec4899', secondary: '#fde047', accent: '#38bdf8', scale: 1.38 },
		sfx: { attack: 'note_pluck', skill: 'melody_chord', death: 'feather_poof', pitch: 1.35 },
	},
	allay: {
		attack: { shape: 'ether_note', primary: '#38bdf8', secondary: '#a855f7', impact: 'note_burst', size: 0.9 },
		skill: { shape: 'allay_serenade', primary: '#67e8f9', secondary: '#f472b6', accent: '#ffffff', scale: 1.45 },
		sfx: { attack: 'bell_note', skill: 'allay_chime', death: 'shimmer_bloop', pitch: 1.48 },
	},
	bat: {
		attack: { shape: 'sonic_ping', primary: '#2dd4bf', secondary: '#a855f7', impact: 'sonic_ring', size: 0.82 },
		skill: { shape: 'echolocation_wave', primary: '#14b8a6', secondary: '#c084fc', accent: '#99f6e4', scale: 1.3 },
		sfx: { attack: 'bat_chirp', skill: 'sonar_trill', death: 'bat_chirp', pitch: 1.65 },
	},
	bee: {
		attack: { shape: 'stinger', primary: '#fde047', secondary: '#1e293b', impact: 'honey_splash', size: 0.86 },
		skill: { shape: 'honey_swarm', primary: '#facc15', secondary: '#f59e0b', accent: '#fef08a', scale: 1.35 },
		sfx: { attack: 'bee_buzz', skill: 'swarm_buzz', death: 'bee_buzz', pitch: 1.35 },
	},
	firefly: {
		attack: { shape: 'glow_spark', primary: '#bef264', secondary: '#fde047', impact: 'holy_flash', size: 0.72 },
		skill: { shape: 'lantern_constellation', primary: '#a3e635', secondary: '#fef08a', accent: '#ffffff', scale: 1.3 },
		sfx: { attack: 'spark_twinkle', skill: 'holy_chime', death: 'spark_twinkle', pitch: 1.6 },
	},
	dragonfly: {
		attack: { shape: 'wind_needle', primary: '#2dd4bf', secondary: '#67e8f9', impact: 'wind_ring', size: 0.85 },
		skill: { shape: 'aerial_dart', primary: '#14b8a6', secondary: '#38bdf8', accent: '#ccfbf1', scale: 1.3 },
		sfx: { attack: 'blade_zip', skill: 'wind_whoosh', death: 'bee_buzz', pitch: 1.45 },
	},
	vulture: {
		attack: { shape: 'talon_rend', primary: '#fb7185', secondary: '#d97706', impact: 'blood_splash', size: 1.02 },
		skill: { shape: 'carrion_dive', primary: '#e11d48', secondary: '#f59e0b', accent: '#fda4af', scale: 1.45 },
		sfx: { attack: 'wing_swoop', skill: 'vulture_screech', death: 'feather_poof', pitch: 0.95 },
	},

	// === ARTHROPODS ===
	spider: {
		attack: { shape: 'fang_web', primary: '#e2e8f0', secondary: '#ef4444', impact: 'web_splat', size: 0.92 },
		skill: { shape: 'cobweb_snare', primary: '#f8fafc', secondary: '#94a3b8', accent: '#ef4444', scale: 1.35 },
		sfx: { attack: 'chitin_bite', skill: 'web_shot', death: 'chitin_crack', pitch: 1.05 },
	},
	cave_spider: {
		attack: { shape: 'venom_fang', primary: '#4ade80', secondary: '#14b8a6', impact: 'venom_burst', size: 0.86 },
		skill: { shape: 'neurotoxin_web', primary: '#22c55e', secondary: '#2dd4bf', accent: '#bef264', scale: 1.32 },
		sfx: { attack: 'venom_bite', skill: 'acid_splash', death: 'chitin_crack', pitch: 1.25 },
	},
	silverfish: {
		attack: { shape: 'stone_nib', primary: '#94a3b8', secondary: '#cbd5e1', impact: 'dust_poof', size: 0.78 },
		skill: { shape: 'infest_swarm', primary: '#64748b', secondary: '#e2e8f0', accent: '#94a3b8', scale: 1.2 },
		sfx: { attack: 'chitin_bite', skill: 'chitin_scurry', death: 'chitin_crack', pitch: 1.45 },
	},
	ant: {
		attack: { shape: 'mandible_clip', primary: '#ef4444', secondary: '#b45309', impact: 'chitin_snap', size: 0.82 },
		skill: { shape: 'colony_frenzy', primary: '#dc2626', secondary: '#fbbf24', accent: '#fca5a5', scale: 1.25 },
		sfx: { attack: 'claw_snip', skill: 'chitin_scurry', death: 'chitin_crack', pitch: 1.35 },
	},
	desert_scorpion: {
		attack: { shape: 'scorpion_sting', primary: '#eab308', secondary: '#84cc16', impact: 'venom_burst', size: 0.98 },
		skill: { shape: 'dune_impale', primary: '#d97706', secondary: '#4ade80', accent: '#fde047', scale: 1.42 },
		sfx: { attack: 'sting_strike', skill: 'acid_splash', death: 'chitin_crack', pitch: 0.96 },
	},

	// === GOLEMS & SLIMES ===
	copper_golem: {
		attack: { shape: 'spark_punch', primary: '#fb923c', secondary: '#38bdf8', impact: 'electric_spark', size: 0.94 },
		skill: { shape: 'copper_lightning', primary: '#fde047', secondary: '#2dd4bf', accent: '#f97316', scale: 1.35 },
		sfx: { attack: 'zap_soft', skill: 'thunder_crack', death: 'anvil_clink', pitch: 1.12 },
	},
	snow_golem: {
		attack: { shape: 'snowball', primary: '#ffffff', secondary: '#bae6fd', impact: 'frost_shatter', size: 0.9 },
		skill: { shape: 'blizzard_barrage', primary: '#e0f2fe', secondary: '#67e8f9', accent: '#ffffff', scale: 1.35 },
		sfx: { attack: 'snow_throw', skill: 'ice_shatter', death: 'snow_throw', pitch: 1.18 },
	},
	tuff_golem: {
		attack: { shape: 'stone_slam', primary: '#94a3b8', secondary: '#f59e0b', impact: 'heavy_thud', size: 1.0 },
		skill: { shape: 'relic_ward', primary: '#cbd5e1', secondary: '#fbbf24', accent: '#e2e8f0', scale: 1.35 },
		sfx: { attack: 'stone_thud', skill: 'shield_gong', death: 'stone_thud', pitch: 0.82 },
	},
	iron_golem: {
		attack: { shape: 'iron_uppercut', primary: '#e2e8f0', secondary: '#fbbf24', impact: 'ground_crack', size: 1.3 },
		skill: { shape: 'seismic_toss', primary: '#f8fafc', secondary: '#f59e0b', accent: '#ef4444', scale: 1.7 },
		sfx: { attack: 'iron_clang', skill: 'ground_slam', death: 'iron_clang', pitch: 0.6 },
	},
	creaking: {
		attack: { shape: 'resin_claw', primary: '#f97316', secondary: '#78716c', impact: 'wood_crack', size: 1.1 },
		skill: { shape: 'pale_garden_root', primary: '#ea580c', secondary: '#d6d3d1', accent: '#fde047', scale: 1.55 },
		sfx: { attack: 'wood_creak', skill: 'creaking_roar', death: 'wood_creak', pitch: 0.7 },
	},
	slime: {
		attack: { shape: 'slime_glob', primary: '#4ade80', secondary: '#86efac', impact: 'slime_splat', size: 0.96 },
		skill: { shape: 'gelatin_bounce', primary: '#22c55e', secondary: '#bef264', accent: '#dcfce7', scale: 1.4 },
		sfx: { attack: 'slime_boing', skill: 'slime_bounce', death: 'slime_boing', pitch: 1.02 },
	},
	glare: {
		attack: { shape: 'moss_wisp', primary: '#84cc16', secondary: '#fde047', impact: 'holy_flash', size: 0.85 },
		skill: { shape: 'shadow_flare', primary: '#a3e635', secondary: '#fef08a', accent: '#4ade80', scale: 1.3 },
		sfx: { attack: 'spark_twinkle', skill: 'bloom_chord', death: 'soft_thud', pitch: 1.35 },
	},

	// === BOSSES, LEGENDS & SPECIALS ===
	warden: {
		attack: { shape: 'sonic_claw', primary: '#2dd4bf', secondary: '#0f766e', impact: 'sonic_ring', size: 1.35 },
		skill: { shape: 'sonic_boom_beam', primary: '#14b8a6', secondary: '#5eead4', accent: '#ffffff', scale: 1.95 },
		sfx: { attack: 'sculk_thump', skill: 'sonic_boom', death: 'boss_boom', pitch: 0.5 },
	},
	mammoth: {
		attack: { shape: 'ivory_tusk_sweep', primary: '#bae6fd', secondary: '#fef3c7', impact: 'frost_quake', size: 1.38 },
		skill: { shape: 'glacial_stampede', primary: '#38bdf8', secondary: '#e0f2fe', accent: '#ffffff', scale: 1.9 },
		sfx: { attack: 'heavy_thud', skill: 'mammoth_trumpet', death: 'boss_boom', pitch: 0.52 },
	},
	herobrine: {
		attack: { shape: 'lightning_blade', primary: '#fde047', secondary: '#ffffff', impact: 'lightning_burst', size: 1.28 },
		skill: { shape: 'wrath_of_herobrine', primary: '#fef08a', secondary: '#38bdf8', accent: '#ffffff', scale: 2.0 },
		sfx: { attack: 'thunder_crack', skill: 'mega_thunder', death: 'boss_boom', pitch: 0.72 },
	},
	entity303: {
		attack: { shape: 'crimson_scythe', primary: '#ef4444', secondary: '#f8fafc', impact: 'fire_blast', size: 1.18 },
		skill: { shape: 'crimson_eclipse', primary: '#dc2626', secondary: '#f97316', accent: '#ffffff', scale: 1.65 },
		sfx: { attack: 'heavy_blade', skill: 'fire_tornado', death: 'ghost_fade', pitch: 0.78 },
	},
	null_entity: {
		attack: { shape: 'glitch_cube', primary: '#1e1b4b', secondary: '#c084fc', impact: 'void_slash', size: 1.15 },
		skill: { shape: 'void_corruption', primary: '#0f172a', secondary: '#a855f7', accent: '#e879f9', scale: 1.65 },
		sfx: { attack: 'glitch_zap', skill: 'ender_warp', death: 'glitch_zap', pitch: 0.65 },
	},
	longn: {
		attack: { shape: 'gold_katana', primary: '#fde047', secondary: '#f59e0b', impact: 'gold_spark', size: 1.05 },
		skill: { shape: 'golden_dash_slash', primary: '#facc15', secondary: '#ffffff', accent: '#f59e0b', scale: 1.45 },
		sfx: { attack: 'magic_bow', skill: 'arrow_volley', death: 'anvil_clink', pitch: 1.12 },
	},
	golden_eden: {
		attack: { shape: 'sun_lance', primary: '#fbbf24', secondary: '#fef08a', impact: 'holy_flash', size: 1.08 },
		skill: { shape: 'eden_radiance', primary: '#f59e0b', secondary: '#fef08a', accent: '#ffffff', scale: 1.55 },
		sfx: { attack: 'holy_chime', skill: 'sanctuary_chord', death: 'forge_ring', pitch: 1.0 },
	},
	meow: {
		attack: { shape: 'frost_paw', primary: '#67e8f9', secondary: '#f9a8d4', impact: 'frost_shatter', size: 1.02 },
		skill: { shape: 'frost_meow_nova', primary: '#38bdf8', secondary: '#fbcfe8', accent: '#ffffff', scale: 1.5 },
		sfx: { attack: 'cat_claw', skill: 'ice_shatter', death: 'cat_claw', pitch: 1.25 },
	},
	qmynh: {
		attack: { shape: 'star_comet', primary: '#fde047', secondary: '#f472b6', impact: 'sparkle_splash', size: 1.12 },
		skill: { shape: 'starlight_finale', primary: '#f59e0b', secondary: '#e879f9', accent: '#ffffff', scale: 1.85 },
		sfx: { attack: 'fuse_spark', skill: 'mega_boom', death: 'mega_boom', pitch: 1.08 },
	},
};

export function getChampProfile(champId, opts = {}) {
	if (champId === 'blaze_breeze' && opts.isBreezeForm) {
		return {
			attack: { shape: 'wind_charge', primary: '#67e8f9', secondary: '#e0f2fe', impact: 'wind_ring', size: 1.08 },
			skill: { shape: 'breeze_cyclone', primary: '#38bdf8', secondary: '#bae6fd', accent: '#ffffff', scale: 1.55 },
			sfx: { attack: 'wind_puff', skill: 'wind_whoosh', death: 'wind_puff', pitch: 1.18 },
		};
	}
	if (champId === 'nautilus' && opts.zombieNautilusForm) {
		return {
			attack: { shape: 'cursed_jet', primary: '#2dd4bf', secondary: '#4ade80', impact: 'venom_burst', size: 0.96 },
			skill: { shape: 'undead_maelstrom', primary: '#14b8a6', secondary: '#84cc16', accent: '#99f6e4', scale: 1.5 },
			sfx: { attack: 'shell_jet', skill: 'abyss_drag', death: 'undead_groan', pitch: 0.78 },
		};
	}
	if (champId === 'frog' && opts.frogVariant) {
		if (opts.frogVariant === 'warm') {
			return {
				attack: { shape: 'tongue_lash', primary: '#fb923c', secondary: '#fde047', impact: 'ember_burst', size: 0.95 },
				skill: { shape: 'frog_beat', primary: '#f97316', secondary: '#fde047', accent: '#fed7aa', scale: 1.45 },
				sfx: { attack: 'frog_ribbit', skill: 'frog_chorus', death: 'water_pop', pitch: 0.92 },
			};
		}
		if (opts.frogVariant === 'cold') {
			return {
				attack: { shape: 'tongue_lash', primary: '#67e8f9', secondary: '#bae6fd', impact: 'frost_shatter', size: 0.95 },
				skill: { shape: 'frog_beat', primary: '#38bdf8', secondary: '#e0f2fe', accent: '#67e8f9', scale: 1.45 },
				sfx: { attack: 'frog_ribbit', skill: 'frog_chorus', death: 'water_pop', pitch: 1.24 },
			};
		}
	}
	return CHAMP_CATALOG[champId] || {
		attack: { shape: 'iron_axe_arc', primary: '#fbbf24', secondary: '#f8fafc', impact: 'metal_spark', size: 0.95 },
		skill: { shape: 'tidal_rush', primary: '#38bdf8', secondary: '#fde047', accent: '#ffffff', scale: 1.3 },
		sfx: { attack: 'heavy_blade', skill: 'magic_cast', death: 'heavy_thud', pitch: 1.0 },
	};
}
