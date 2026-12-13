// Procedural Web Audio Sound Engine for Teamfight Craftic
// Multi-layered Minecraft-authentic Web Audio synthesis with distinct per-mob attacks, skills & deaths.

import { getChampProfile } from '../three/champCatalog.js';

const STORAGE_MUTED = 'tfc_audio_muted';
const STORAGE_VOL = 'tfc_audio_volume';

class SoundEngine {
	constructor() {
		this.ctx = null;
		this.masterGain = null;
		this.noiseBuffer = null;
		this.muted = false;
		this.volume = 0.58;
		this.cooldowns = new Map();
		this.activeVoices = 0;
		this.maxVoices = 36;

		try {
			this.muted = localStorage.getItem(STORAGE_MUTED) === '1';
			const v = parseFloat(localStorage.getItem(STORAGE_VOL));
			if (Number.isFinite(v) && v >= 0 && v <= 1) this.volume = v;
		} catch (_) {}
	}

	_ensureContext() {
		if (this.muted) return null;
		if (!this.ctx) {
			const AC = window.AudioContext || window.webkitAudioContext;
			if (!AC) return null;
			this.ctx = new AC();
			this.masterGain = this.ctx.createGain();
			const comp = this.ctx.createDynamicsCompressor();
			comp.threshold.value = -13;
			comp.knee.value = 16;
			comp.ratio.value = 7;
			comp.attack.value = 0.003;
			comp.release.value = 0.14;
			this.masterGain.gain.value = this.volume;
			this.masterGain.connect(comp);
			comp.connect(this.ctx.destination);
			this._buildNoiseBuffer();
		}
		if (this.ctx.state === 'suspended') {
			this.ctx.resume().catch(() => {});
		}
		return this.ctx;
	}

	unlock() {
		this._ensureContext();
	}

	setMuted(flag) {
		this.muted = Boolean(flag);
		if (this.masterGain && this.ctx) {
			this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.02);
		}
		try {
			localStorage.setItem(STORAGE_MUTED, this.muted ? '1' : '0');
		} catch (_) {}
	}

	setVolume(vol) {
		this.volume = Math.max(0, Math.min(1, vol));
		if (this.masterGain && this.ctx && !this.muted) {
			this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.02);
		}
		try {
			localStorage.setItem(STORAGE_VOL, String(this.volume));
		} catch (_) {}
	}

	_buildNoiseBuffer() {
		if (!this.ctx) return;
		const sr = this.ctx.sampleRate;
		const len = Math.floor(sr * 1.5);
		const buf = this.ctx.createBuffer(1, len, sr);
		const data = buf.getChannelData(0);
		for (let i = 0; i < len; i++) {
			data[i] = Math.random() * 2 - 1;
		}
		this.noiseBuffer = buf;
	}

	_canPlay(key, minGapMs = 45) {
		if (this.muted || this.activeVoices >= this.maxVoices) return false;
		const now = performance.now();
		const last = this.cooldowns.get(key) || 0;
		if (now - last < minGapMs) return false;
		this.cooldowns.set(key, now);
		return true;
	}

	_tone({
		type = 'sine',
		freq = 440,
		endFreq = null,
		midFreq = null,
		midRatio = 0.45,
		dur = 0.14,
		gain = 0.16,
		delay = 0,
		attack = 0.006,
		filterFreq = null,
		filterType = 'lowpass',
		q = 1,
		detune = 0,
	}) {
		const ctx = this._ensureContext();
		if (!ctx || !this.masterGain || this.activeVoices >= this.maxVoices + 12) return;
		const t0 = ctx.currentTime + delay;
		const osc = ctx.createOscillator();
		const g = ctx.createGain();
		osc.type = type;
		if (detune) osc.detune.setValueAtTime(detune, t0);
		osc.frequency.setValueAtTime(Math.max(25, freq), t0);
		if (midFreq !== null) {
			osc.frequency.exponentialRampToValueAtTime(Math.max(25, midFreq), t0 + Math.max(0.012, dur * midRatio));
		}
		if (endFreq !== null) {
			osc.frequency.exponentialRampToValueAtTime(Math.max(25, endFreq), t0 + Math.max(0.018, dur));
		}
		g.gain.setValueAtTime(0.0001, t0);
		g.gain.linearRampToValueAtTime(gain, t0 + Math.min(attack, dur * 0.35));
		g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

		if (filterFreq) {
			const filt = ctx.createBiquadFilter();
			filt.type = filterType;
			filt.frequency.setValueAtTime(Math.max(40, filterFreq), t0);
			filt.Q.value = q;
			osc.connect(filt);
			filt.connect(g);
		} else {
			osc.connect(g);
		}
		g.connect(this.masterGain);
		this.activeVoices++;
		osc.onended = () => {
			this.activeVoices = Math.max(0, this.activeVoices - 1);
		};
		osc.start(t0);
		osc.stop(t0 + dur + 0.025);
	}

	_fmTone({
		carrierType = 'sine',
		modType = 'sine',
		freq = 440,
		endFreq = null,
		modFreq = 180,
		modIndex = 120,
		dur = 0.16,
		gain = 0.14,
		delay = 0,
		attack = 0.005,
		filterFreq = null,
	}) {
		const ctx = this._ensureContext();
		if (!ctx || !this.masterGain || this.activeVoices >= this.maxVoices + 12) return;
		const t0 = ctx.currentTime + delay;
		const car = ctx.createOscillator();
		const mod = ctx.createOscillator();
		const modG = ctx.createGain();
		const outG = ctx.createGain();

		car.type = carrierType;
		mod.type = modType;
		car.frequency.setValueAtTime(Math.max(25, freq), t0);
		if (endFreq !== null) {
			car.frequency.exponentialRampToValueAtTime(Math.max(25, endFreq), t0 + Math.max(0.02, dur));
		}
		mod.frequency.setValueAtTime(Math.max(10, modFreq), t0);
		modG.gain.setValueAtTime(modIndex, t0);
		modG.gain.exponentialRampToValueAtTime(Math.max(1, modIndex * 0.12), t0 + dur);

		outG.gain.setValueAtTime(0.0001, t0);
		outG.gain.linearRampToValueAtTime(gain, t0 + Math.min(attack, dur * 0.3));
		outG.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

		mod.connect(modG);
		modG.connect(car.frequency);

		if (filterFreq) {
			const filt = ctx.createBiquadFilter();
			filt.type = 'lowpass';
			filt.frequency.setValueAtTime(filterFreq, t0);
			car.connect(filt);
			filt.connect(outG);
		} else {
			car.connect(outG);
		}
		outG.connect(this.masterGain);

		this.activeVoices++;
		car.onended = () => {
			this.activeVoices = Math.max(0, this.activeVoices - 1);
		};
		mod.start(t0);
		car.start(t0);
		mod.stop(t0 + dur + 0.025);
		car.stop(t0 + dur + 0.025);
	}

	_noise({
		dur = 0.12,
		gain = 0.14,
		delay = 0,
		attack = 0.006,
		filterType = 'bandpass',
		freq = 1200,
		endFreq = null,
		q = 1.4,
	}) {
		const ctx = this._ensureContext();
		if (!ctx || !this.masterGain || !this.noiseBuffer || this.activeVoices >= this.maxVoices + 12) return;
		const t0 = ctx.currentTime + delay;
		const src = ctx.createBufferSource();
		src.buffer = this.noiseBuffer;
		const filt = ctx.createBiquadFilter();
		filt.type = filterType;
		filt.frequency.setValueAtTime(Math.max(40, freq), t0);
		if (endFreq !== null) {
			filt.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t0 + Math.max(0.02, dur));
		}
		filt.Q.value = q;
		const g = ctx.createGain();
		g.gain.setValueAtTime(0.0001, t0);
		g.gain.linearRampToValueAtTime(gain, t0 + Math.min(attack, dur * 0.35));
		g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);

		src.connect(filt);
		filt.connect(g);
		g.connect(this.masterGain);
		this.activeVoices++;
		src.onended = () => {
			this.activeVoices = Math.max(0, this.activeVoices - 1);
		};
		src.start(t0, Math.random() * 0.5, dur + 0.03);
	}

	// === SIGNATURE MINECRAFT-STYLE SYNTHESIS BUILDING BLOCKS ===

	// Authentic Minecraft bow release: taut string pluck + wooden thump + whistling arrow zip
	_playBowShot(p, variant = 'wood', delay = 0) {
		// 1. Taut bowstring elastic twang (fast pitch bend + vibrating harmonic)
		this._tone({
			type: 'triangle',
			freq: 520 * p,
			midFreq: 210 * p,
			endFreq: 115 * p,
			midRatio: 0.3,
			dur: 0.11,
			gain: 0.17,
			delay,
			attack: 0.002,
		});
		this._fmTone({
			carrierType: 'triangle',
			freq: 310 * p,
			endFreq: 145 * p,
			modFreq: 95 * p,
			modIndex: 140,
			dur: 0.09,
			gain: 0.1,
			delay,
			attack: 0.002,
		});
		// 2. Crisp arrow cutting air ("fwoosh-zip!")
		this._noise({
			dur: 0.11,
			gain: 0.14,
			delay: delay + 0.012,
			attack: 0.004,
			filterType: 'bandpass',
			freq: 3600 * p,
			endFreq: 1400 * p,
			q: 3.2,
		});
		// 3. Variant-specific tail
		if (variant === 'bone') {
			// Skeleton subtle dry bone clack
			this._tone({ type: 'square', freq: 1180 * p, endFreq: 760 * p, dur: 0.032, gain: 0.05, delay: delay + 0.005, filterFreq: 2200 });
		} else if (variant === 'ice') {
			// Stray crystalline frost chime
			this._tone({ type: 'sine', freq: 2150 * p, endFreq: 1480 * p, dur: 0.11, gain: 0.09, delay: delay + 0.02 });
			this._noise({ dur: 0.08, gain: 0.08, delay: delay + 0.02, filterType: 'highpass', freq: 4400 });
		} else if (variant === 'poison') {
			// Bogged wet toxic bubble hiss
			this._tone({ type: 'sine', freq: 340 * p, endFreq: 780 * p, dur: 0.065, gain: 0.09, delay: delay + 0.03 });
			this._noise({ dur: 0.09, gain: 0.09, delay: delay + 0.025, filterType: 'bandpass', freq: 2600, endFreq: 900, q: 2.5 });
		} else if (variant === 'sand') {
			// Parched dry desert wind sweep
			this._noise({ dur: 0.12, gain: 0.11, delay: delay + 0.015, filterType: 'bandpass', freq: 1650 * p, endFreq: 680 * p, q: 1.6 });
		} else if (variant === 'crossbow') {
			// Mechanical wooden latch CLICK + heavier bolt snap
			this._tone({ type: 'square', freq: 1680 * p, endFreq: 420 * p, dur: 0.022, gain: 0.13, delay, attack: 0.001, filterFreq: 2800 });
			this._tone({ type: 'sawtooth', freq: 440 * p, endFreq: 120 * p, dur: 0.075, gain: 0.12, delay: delay + 0.014, filterFreq: 1400 });
		} else if (variant === 'magic') {
			// Illusioner / Longn shimmering golden/arcane arrow resonance
			this._tone({ type: 'sine', freq: 1175 * p, endFreq: 1760 * p, dur: 0.12, gain: 0.085, delay: delay + 0.015 });
			this._tone({ type: 'triangle', freq: 880 * p, endFreq: 1320 * p, dur: 0.1, gain: 0.065, delay: delay + 0.025 });
		}
	}

	// Authentic water bubble pops ("bóng nước"): rapid upward-curving resonant sine droplets + liquid spray
	_playBubblePop(p, delay = 0, gain = 0.14, baseFreq = 310) {
		this._tone({
			type: 'sine',
			freq: baseFreq * p,
			midFreq: baseFreq * 1.45 * p,
			endFreq: baseFreq * 3.1 * p,
			midRatio: 0.55,
			dur: 0.072,
			gain,
			delay,
			attack: 0.003,
		});
		// Tiny crisp water surface tension "blip" at the end of the pop
		this._tone({
			type: 'sine',
			freq: baseFreq * 2.8 * p,
			endFreq: baseFreq * 4.0 * p,
			dur: 0.028,
			gain: gain * 0.45,
			delay: delay + 0.048,
			attack: 0.002,
		});
	}

	_playBubbleStream(p, count = 4, spacing = 0.055, withJet = true) {
		if (withJet) {
			this._noise({
				dur: count * spacing + 0.16,
				gain: 0.15,
				filterType: 'bandpass',
				freq: 780 * p,
				endFreq: 2300 * p,
				q: 2.4,
			});
		}
		for (let i = 0; i < count; i++) {
			const pitchStep = 0.88 + i * 0.14 + Math.random() * 0.12;
			this._playBubblePop(p * pitchStep, i * spacing, 0.135 - i * 0.008, 290 + i * 45);
		}
	}

	// Metallic forge/anvil/iron clang using inharmonic FM partials
	_playMetalClang(p, heavy = false, delay = 0) {
		const base = heavy ? 310 : 780;
		this._fmTone({
			carrierType: 'triangle',
			modType: 'square',
			freq: base * p,
			endFreq: base * 0.92 * p,
			modFreq: base * 2.71 * p,
			modIndex: heavy ? 420 : 580,
			dur: heavy ? 0.28 : 0.2,
			gain: heavy ? 0.18 : 0.13,
			delay,
			attack: 0.002,
		});
		this._tone({
			type: 'sine',
			freq: base * 1.52 * p,
			endFreq: base * 1.48 * p,
			dur: heavy ? 0.24 : 0.16,
			gain: 0.08,
			delay,
			attack: 0.002,
		});
		if (heavy) {
			this._tone({ type: 'sine', freq: 115 * p, endFreq: 42, dur: 0.22, gain: 0.22, delay });
		}
	}

	// Iconic Creeper/TNT fuse hiss + booming detonation
	_playCreeperExplosion(p, mega = false) {
		// Signature "ssssss" fuse hiss
		this._noise({
			dur: mega ? 0.24 : 0.16,
			gain: mega ? 0.19 : 0.16,
			filterType: 'bandpass',
			freq: 4200,
			endFreq: 5600,
			q: 3.2,
		});
		const boomDelay = mega ? 0.15 : 0.1;
		// Punchy sub-bass shockwave
		this._tone({
			type: 'sine',
			freq: (mega ? 145 : 125) * p,
			endFreq: 28,
			dur: mega ? 0.58 : 0.42,
			gain: mega ? 0.32 : 0.26,
			delay: boomDelay,
			attack: 0.003,
		});
		// Roaring explosion blast body
		this._noise({
			dur: mega ? 0.52 : 0.38,
			gain: mega ? 0.28 : 0.23,
			delay: boomDelay,
			attack: 0.004,
			filterType: 'lowpass',
			freq: mega ? 1500 : 1100,
			endFreq: 130,
		});
		// Crackling debris/shrapnel pops
		this._noise({
			dur: mega ? 0.28 : 0.18,
			gain: 0.14,
			delay: boomDelay + 0.05,
			filterType: 'highpass',
			freq: 2200,
		});
		if (mega) {
			this._tone({ type: 'sawtooth', freq: 88, endFreq: 26, dur: 0.45, gain: 0.18, delay: boomDelay + 0.02, filterFreq: 420 });
		}
	}

	// Dry skeleton bone rattle
	_playBoneRattle(p, count = 3) {
		for (let i = 0; i < count; i++) {
			const d = i * 0.048;
			this._fmTone({
				carrierType: 'triangle',
				freq: (920 + i * 160) * p,
				endFreq: (520 + i * 90) * p,
				modFreq: 310 * p,
				modIndex: 220,
				dur: 0.055,
				gain: 0.12,
				delay: d,
				attack: 0.002,
			});
		}
	}

	// Iconic Enderman reverse-warble teleport sound
	_playEnderWarble(p) {
		this._fmTone({
			carrierType: 'sine',
			freq: 220 * p,
			endFreq: 860 * p,
			modFreq: 42 * p,
			modIndex: 180,
			dur: 0.2,
			gain: 0.15,
		});
		this._fmTone({
			carrierType: 'triangle',
			freq: 780 * p,
			endFreq: 250 * p,
			modFreq: 55 * p,
			modIndex: 140,
			dur: 0.22,
			gain: 0.12,
			delay: 0.08,
		});
	}

	// Sharp insectoid / crustacean chitin snap
	_playChitinSnap(p, count = 2) {
		for (let i = 0; i < count; i++) {
			const d = i * 0.052;
			this._tone({ type: 'square', freq: 1550 * p, endFreq: 480 * p, dur: 0.032, gain: 0.11, delay: d, attack: 0.001, filterFreq: 3400 });
			this._noise({ dur: 0.035, gain: 0.12, delay: d, filterType: 'bandpass', freq: 2900 * p, q: 3.0 });
		}
	}

	// === PER-MOB BASIC ATTACK SFX (EVERY SINGLE KEY HANDLED UNIQUELY) ===

	playAttack(champId, opts = {}) {
		const profile = getChampProfile(champId, opts);
		const sfx = profile.sfx || { attack: 'heavy_blade', pitch: 1 };
		if (!this._canPlay(`atk_${champId}`, 70)) return;
		const p = (sfx.pitch || 1) * (0.94 + Math.random() * 0.12);

		switch (sfx.attack) {
			// --- AQUATIC & WATER BUBBLES ---
			case 'water_slap': // Salmon — bubbly water bubble slap + wet hydro splash!
				this._playBubblePop(p * 0.95, 0, 0.145, 310);
				this._playBubblePop(p * 1.25, 0.042, 0.12, 410);
				this._noise({ dur: 0.11, gain: 0.14, filterType: 'bandpass', freq: 950 * p, endFreq: 2400 * p, q: 2.4 });
				break;
			case 'fish_dart': // Cod — brisk watery scale dart + crisp bubble
				this._playBubblePop(p * 1.15, 0, 0.12, 380);
				this._noise({ dur: 0.08, gain: 0.12, filterType: 'bandpass', freq: 1400 * p, endFreq: 2800 * p, q: 2.2 });
				break;
			case 'chime_splash': // Tropical Fish / Ocean Coral — bubbly splash + crystal note
				this._playBubblePop(p, 0, 0.11, 440);
				this._tone({ type: 'sine', freq: 1180 * p, endFreq: 1560 * p, dur: 0.11, gain: 0.085, delay: 0.025 });
				this._noise({ dur: 0.075, gain: 0.09, filterType: 'highpass', freq: 2200 });
				break;
			case 'bloop': // Tadpole / Capybara — iconic round droplet bloop
				this._playBubblePop(p, 0, 0.15, 290);
				break;
			case 'shimmer_bloop': // Glow Squid — luminous glowing underwater bubble
				this._playBubblePop(p, 0, 0.13, 350);
				this._tone({ type: 'triangle', freq: 1320 * p, endFreq: 1980 * p, dur: 0.14, gain: 0.08, delay: 0.02 });
				break;
			case 'chirp_splash': // Axolotl — adorable chirpy squeak + splash
				this._tone({ type: 'sine', freq: 880 * p, midFreq: 1480 * p, endFreq: 1050 * p, dur: 0.09, gain: 0.12 });
				this._playBubblePop(p * 1.1, 0.04, 0.09, 420);
				break;
			case 'needle_pop': // Pufferfish — pneumatic spine dart pop
				this._tone({ type: 'triangle', freq: 620 * p, endFreq: 1450 * p, dur: 0.045, gain: 0.13, attack: 0.002 });
				this._noise({ dur: 0.04, gain: 0.13, delay: 0.015, filterType: 'highpass', freq: 3800 });
				break;
			case 'squelch': // Squid / Mooshroom — thick wet squelch
				this._fmTone({ carrierType: 'triangle', freq: 185 * p, endFreq: 420 * p, modFreq: 75 * p, modIndex: 110, dur: 0.11, gain: 0.14 });
				this._noise({ dur: 0.09, gain: 0.11, filterType: 'bandpass', freq: 720 * p, endFreq: 380 * p, q: 3.2 });
				break;
			case 'dolphin_click': // Dolphin — distinct rapid echolocation clicks + high whistle
				this._tone({ type: 'sine', freq: 2200 * p, endFreq: 3100 * p, dur: 0.028, gain: 0.11 });
				this._tone({ type: 'sine', freq: 2450 * p, endFreq: 1850 * p, dur: 0.028, gain: 0.1, delay: 0.036 });
				this._tone({ type: 'sine', freq: 1680 * p, endFreq: 2650 * p, dur: 0.075, gain: 0.085, delay: 0.07 });
				break;
			case 'laser_zap': // Guardian — underwater prismarine sonar zap
				this._fmTone({ carrierType: 'sawtooth', freq: 580 * p, endFreq: 290 * p, modFreq: 64 * p, modIndex: 90, dur: 0.15, gain: 0.11, filterFreq: 2400 });
				this._playBubblePop(p * 1.2, 0.03, 0.06, 520);
				break;
			case 'deep_laser': // Elder Guardian — deep ominous bass sonar beam
				this._fmTone({ carrierType: 'sawtooth', freq: 260 * p, endFreq: 120 * p, modFreq: 32 * p, modIndex: 75, dur: 0.22, gain: 0.16, filterFreq: 1200 });
				this._tone({ type: 'sine', freq: 110 * p, endFreq: 68 * p, dur: 0.2, gain: 0.15 });
				break;
			case 'shell_jet': // Nautilus — pressurized spiral water jet + bubbling
				this._noise({ dur: 0.15, gain: 0.15, filterType: 'bandpass', freq: 1100 * p, endFreq: 2500 * p, q: 2.5 });
				this._playBubblePop(p, 0.01, 0.12, 320);
				this._playBubblePop(p * 1.3, 0.06, 0.1, 440);
				break;
			case 'trident_throw': // Drowned — spinning metallic trident whoosh + water spray
				this._noise({ dur: 0.14, gain: 0.15, filterType: 'bandpass', freq: 1900 * p, endFreq: 580 * p, q: 2.4 });
				this._fmTone({ carrierType: 'triangle', freq: 680 * p, endFreq: 340 * p, modFreq: 48, modIndex: 95, dur: 0.13, gain: 0.11 });
				this._playBubblePop(p, 0.04, 0.07, 360);
				break;
			case 'whale_thud': // Whale — massive underwater tail boom + deep splash
				this._tone({ type: 'sine', freq: 115 * p, endFreq: 38, dur: 0.24, gain: 0.24 });
				this._noise({ dur: 0.18, gain: 0.16, filterType: 'lowpass', freq: 680, endFreq: 240 });
				this._playBubblePop(p * 0.7, 0.06, 0.1, 210);
				break;

			// --- BOWS, CROSSBOWS & ARROWS (CRYSTAL CLEAR DISTINCTION!) ---
			case 'bow_twang': // Skeleton
				this._playBowShot(p, 'bone');
				break;
			case 'ice_bow': // Stray
				this._playBowShot(p, 'ice');
				break;
			case 'poison_bow': // Bogged
				this._playBowShot(p, 'poison');
				break;
			case 'dry_bow': // Parched
				this._playBowShot(p, 'sand');
				break;
			case 'crossbow_snap': // Pillager / Piglin
				this._playBowShot(p, 'crossbow');
				break;
			case 'magic_bow': // Illusioner / Longn
				this._playBowShot(p, 'magic');
				break;

			// --- FIRE, NETHER & WIND ---
			case 'blaze_shoot': // Blaze — crackling metallic fire rods + flame spit
				this._fmTone({ carrierType: 'sawtooth', freq: 340 * p, endFreq: 160 * p, modFreq: 190, modIndex: 150, dur: 0.11, gain: 0.11, filterFreq: 1800 });
				this._noise({ dur: 0.14, gain: 0.16, filterType: 'bandpass', freq: 1800 * p, endFreq: 520 * p, q: 1.5 });
				break;
			case 'fireball_whoosh': // Ghast — roaring flame whoosh + faint high ghast breath
				this._noise({ dur: 0.18, gain: 0.18, filterType: 'lowpass', freq: 1400 * p, endFreq: 260 * p });
				this._tone({ type: 'sawtooth', freq: 210 * p, endFreq: 80 * p, dur: 0.16, gain: 0.12, filterFreq: 850 });
				this._tone({ type: 'sine', freq: 980 * p, endFreq: 720 * p, dur: 0.11, gain: 0.055 });
				break;
			case 'heavy_fireball': // Wildfire — heavy flame shield clank + furnace roar
				this._playMetalClang(p * 0.75, false, 0);
				this._noise({ dur: 0.18, gain: 0.18, delay: 0.02, filterType: 'lowpass', freq: 1300, endFreq: 240 });
				break;
			case 'lava_pop': // Strider — thick popping magma bubble + sizzle
				this._tone({ type: 'sine', freq: 140 * p, endFreq: 390 * p, dur: 0.095, gain: 0.15 });
				this._noise({ dur: 0.09, gain: 0.11, delay: 0.03, filterType: 'highpass', freq: 2600 });
				break;
			case 'magma_squish': // Magma Cube — heavy sizzling lava-slime bounce
				this._tone({ type: 'triangle', freq: 135 * p, endFreq: 310 * p, dur: 0.13, gain: 0.16 });
				this._noise({ dur: 0.1, gain: 0.12, filterType: 'bandpass', freq: 1900, endFreq: 600, q: 1.8 });
				break;
			case 'wind_puff': // Breeze / Happy Ghast — airy whistling wind charge!
				this._noise({ dur: 0.15, gain: 0.16, filterType: 'bandpass', freq: 920 * p, endFreq: 2600 * p, q: 3.0 });
				this._tone({ type: 'sine', freq: 520 * p, endFreq: 980 * p, dur: 0.11, gain: 0.085 });
				break;

			// --- UNDEAD, WITHER & VOID ---
			case 'zombie_hit': // Zombie — low undead groan + heavy flesh punch
				this._fmTone({ carrierType: 'sawtooth', freq: 145 * p, endFreq: 105 * p, modFreq: 38, modIndex: 45, dur: 0.16, gain: 0.12, filterFreq: 620 });
				this._tone({ type: 'sine', freq: 135 * p, endFreq: 52, dur: 0.1, gain: 0.17 });
				break;
			case 'sand_thud': // Husk — dry gravelly sand impact
				this._tone({ type: 'sine', freq: 128 * p, endFreq: 50, dur: 0.12, gain: 0.17 });
				this._noise({ dur: 0.13, gain: 0.15, filterType: 'bandpass', freq: 1500 * p, endFreq: 520 * p, q: 1.2 });
				break;
			case 'wither_shoot': // Wither Boss — dark skull hiss + sinister blast
				this._noise({ dur: 0.16, gain: 0.17, filterType: 'bandpass', freq: 1900, endFreq: 340, q: 1.8 });
				this._fmTone({ carrierType: 'sawtooth', freq: 240 * p, endFreq: 72 * p, modFreq: 55, modIndex: 130, dur: 0.18, gain: 0.15, filterFreq: 950 });
				break;
			case 'void_swipe': // Enderman — eerie ender warble + void slice
				this._fmTone({ carrierType: 'sine', freq: 440 * p, endFreq: 185 * p, modFreq: 48, modIndex: 140, dur: 0.14, gain: 0.13 });
				this._noise({ dur: 0.09, gain: 0.11, filterType: 'highpass', freq: 2400 });
				break;
			case 'shulker_pop': // Shulker — hollow wooden box pop + glowing missile chirp
				this._tone({ type: 'triangle', freq: 420 * p, endFreq: 760 * p, dur: 0.06, gain: 0.14, attack: 0.002 });
				this._tone({ type: 'sine', freq: 920 * p, endFreq: 1380 * p, dur: 0.09, gain: 0.09, delay: 0.03 });
				break;
			case 'dragon_blast': // Ender Dragon — deep breath blast + plasma roar
				this._tone({ type: 'sawtooth', freq: 180 * p, endFreq: 68 * p, dur: 0.2, gain: 0.17, filterFreq: 900 });
				this._noise({ dur: 0.18, gain: 0.16, filterType: 'bandpass', freq: 900, endFreq: 320, q: 1.8 });
				break;
			case 'glitch_zap': // Null Entity — stepped digital glitch burst
				this._tone({ type: 'square', freq: 980 * p, dur: 0.03, gain: 0.1, filterFreq: 2600 });
				this._tone({ type: 'square', freq: 240 * p, dur: 0.035, gain: 0.11, delay: 0.03, filterFreq: 2200 });
				this._tone({ type: 'square', freq: 1420 * p, dur: 0.035, gain: 0.09, delay: 0.065, filterFreq: 3200 });
				break;

			// --- CREEPERS, ELECTRICITY & THUNDER ---
			case 'fuse_spark': // Creeper 1–3 / QMynh — sizzling gunpowder spark!
				this._noise({ dur: 0.11, gain: 0.16, filterType: 'bandpass', freq: 4400 * p, endFreq: 2600 * p, q: 2.6 });
				this._tone({ type: 'sawtooth', freq: 1120 * p, endFreq: 360 * p, dur: 0.065, gain: 0.08, filterFreq: 3000 });
				break;
			case 'zap_soft': // Jellyfish / Copper Golem — crisp electric tingle
				this._fmTone({ carrierType: 'sawtooth', freq: 740 * p, endFreq: 380 * p, modFreq: 240, modIndex: 280, dur: 0.09, gain: 0.1, filterFreq: 3200 });
				this._noise({ dur: 0.06, gain: 0.1, filterType: 'highpass', freq: 3800 });
				break;
			case 'zap_crack': // Creeper 4 — high-voltage arc snap
				this._noise({ dur: 0.1, gain: 0.17, filterType: 'highpass', freq: 3400 });
				this._fmTone({ carrierType: 'sawtooth', freq: 1240 * p, endFreq: 220 * p, modFreq: 310, modIndex: 380, dur: 0.11, gain: 0.13, filterFreq: 3200 });
				break;
			case 'thunder_crack': // Creeper 5 / Herobrine — sharp electric lightning whip
				this._noise({ dur: 0.14, gain: 0.2, filterType: 'bandpass', freq: 3200, endFreq: 420, q: 1.1 });
				this._tone({ type: 'sawtooth', freq: 1380 * p, endFreq: 110 * p, dur: 0.13, gain: 0.14, filterFreq: 2800 });
				break;

			// --- WEAPONS, METAL, GLASS & MAGIC ---
			case 'heavy_blade': // Wither Skeleton / Weaponsmith / Entity303
				this._noise({ dur: 0.12, gain: 0.16, filterType: 'bandpass', freq: 1650 * p, endFreq: 460 * p, q: 1.6 });
				this._fmTone({ carrierType: 'triangle', freq: 460 * p, endFreq: 150 * p, modFreq: 220, modIndex: 130, dur: 0.13, gain: 0.13 });
				break;
			case 'gold_sword': // Zombified Piglin
				this._noise({ dur: 0.09, gain: 0.13, filterType: 'highpass', freq: 2400 * p });
				this._playMetalClang(p * 1.15, false, 0.01);
				break;
			case 'axe_cleave': // Vindicator / Piglin Brute — weighty chopping cleave
				this._noise({ dur: 0.13, gain: 0.17, filterType: 'bandpass', freq: 1350 * p, endFreq: 380 * p, q: 1.4 });
				this._tone({ type: 'sawtooth', freq: 280 * p, endFreq: 82 * p, dur: 0.12, gain: 0.16, filterFreq: 950 });
				break;
			case 'blade_zip': // Vex / Dragonfly — razor fast darting slash
				this._noise({ dur: 0.075, gain: 0.14, filterType: 'highpass', freq: 3200 * p, endFreq: 1200 * p });
				this._tone({ type: 'triangle', freq: 1150 * p, endFreq: 340 * p, dur: 0.075, gain: 0.11 });
				break;
			case 'anvil_clink': // Toolsmith / Armorer
				this._playMetalClang(p, false, 0);
				break;
			case 'iron_clang': // Iron Golem
				this._playMetalClang(p, true, 0);
				break;
			case 'coin_clink': // Wandering Trader — bright double emerald/coin clink
				this._tone({ type: 'sine', freq: 1860 * p, endFreq: 1820 * p, dur: 0.09, gain: 0.11, attack: 0.002 });
				this._tone({ type: 'sine', freq: 2480 * p, endFreq: 2420 * p, dur: 0.11, gain: 0.1, delay: 0.045, attack: 0.002 });
				break;
			case 'glass_splash': // Witch — crisp breaking glass bottle + splash fizz
				this._tone({ type: 'sine', freq: 2650 * p, endFreq: 1920 * p, dur: 0.055, gain: 0.11, attack: 0.001 });
				this._tone({ type: 'sine', freq: 3340 * p, endFreq: 2480 * p, dur: 0.05, gain: 0.09, delay: 0.025, attack: 0.001 });
				this._noise({ dur: 0.12, gain: 0.14, delay: 0.02, filterType: 'highpass', freq: 3600 });
				break;
			case 'ice_shard': // Iceologer / Penguin — icy crystal snap
				this._tone({ type: 'sine', freq: 1980 * p, endFreq: 1180 * p, dur: 0.09, gain: 0.11, attack: 0.002 });
				this._noise({ dur: 0.09, gain: 0.12, filterType: 'highpass', freq: 4200 });
				break;
			case 'magic_cast': // Evoker — arcane illager wand pulse
				this._tone({ type: 'triangle', freq: 520 * p, endFreq: 880 * p, dur: 0.13, gain: 0.12 });
				this._tone({ type: 'sine', freq: 780 * p, endFreq: 1170 * p, dur: 0.13, gain: 0.08, delay: 0.03 });
				break;
			case 'page_whoosh': // Librarian — crisp book page flutter + soft rune chime
				this._noise({ dur: 0.09, gain: 0.13, filterType: 'bandpass', freq: 2200 * p, endFreq: 1100 * p, q: 1.8 });
				this._tone({ type: 'sine', freq: 1175 * p, dur: 0.1, gain: 0.075, delay: 0.035 });
				break;
			case 'wood_swing': // Farmer — light wooden tool swish + thwack
				this._noise({ dur: 0.085, gain: 0.12, filterType: 'bandpass', freq: 1100 * p, endFreq: 480 * p, q: 1.6 });
				this._tone({ type: 'triangle', freq: 340 * p, endFreq: 165 * p, dur: 0.07, gain: 0.12 });
				break;
			case 'wood_creak': // Creaking — eerie hollow dry tree creak
				this._fmTone({ carrierType: 'sawtooth', freq: 195 * p, endFreq: 120 * p, modFreq: 26, modIndex: 85, dur: 0.17, gain: 0.13, filterFreq: 950 });
				this._tone({ type: 'square', freq: 740 * p, endFreq: 420 * p, dur: 0.035, gain: 0.07, delay: 0.06, filterFreq: 1400 });
				break;
			case 'quick_toss': // Rascal — snappy flick swoosh
				this._noise({ dur: 0.075, gain: 0.12, filterType: 'bandpass', freq: 2100 * p, endFreq: 950 * p, q: 2.0 });
				this._tone({ type: 'sine', freq: 620 * p, endFreq: 880 * p, dur: 0.06, gain: 0.08 });
				break;
			case 'snow_throw': // Snow Golem — soft crunchy snowball throw
				this._noise({ dur: 0.11, gain: 0.14, filterType: 'bandpass', freq: 1850 * p, endFreq: 750 * p, q: 1.1 });
				break;

			// --- MUSICAL, CHIMES & FAIRY ---
			case 'note_pluck': // Parrot — classic Minecraft Note Block harp pluck!
			case 'bell_note': // Allay
			case 'holy_chime': // Cleric / Golden Eden
			case 'petal_chime': // Moobloom
			case 'spark_twinkle': { // Firefly / Glare
				const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
				const f = scale[Math.floor(Math.random() * scale.length)] * (p > 1.35 ? 1.25 : 1);
				const isBell = sfx.attack === 'bell_note' || sfx.attack === 'holy_chime';
				this._tone({ type: isBell ? 'sine' : 'triangle', freq: f, dur: isBell ? 0.22 : 0.16, gain: 0.13, attack: 0.002 });
				this._tone({ type: 'sine', freq: f * (isBell ? 2.0 : 1.5), dur: 0.14, gain: 0.065, delay: 0.015 });
				break;
			}

			// --- ANIMALS, BEASTS, BITES & INSECTS ---
			case 'wolf_bite': // Wolf — sharp growl-snap
				this._noise({ dur: 0.065, gain: 0.18, filterType: 'bandpass', freq: 1800 * p, q: 2.2 });
				this._tone({ type: 'sawtooth', freq: 280 * p, endFreq: 105 * p, dur: 0.09, gain: 0.14, filterFreq: 1200 });
				break;
			case 'heavy_bite': // Great White Shark / Mauler — massive crunching jaws!
			case 'jaw_snap': // Barnacle
				this._noise({ dur: 0.075, gain: 0.21, filterType: 'bandpass', freq: 1350 * p, q: 2.0 });
				this._tone({ type: 'sawtooth', freq: 195 * p, endFreq: 62 * p, dur: 0.12, gain: 0.18, filterFreq: 920 });
				this._tone({ type: 'square', freq: 920 * p, endFreq: 310 * p, dur: 0.032, gain: 0.11, attack: 0.001, filterFreq: 2000 });
				break;
			case 'venom_bite': // Komodo Dragon / Cave Spider — bite + toxic hiss
				this._tone({ type: 'sawtooth', freq: 290 * p, endFreq: 110 * p, dur: 0.08, gain: 0.13, filterFreq: 1300 });
				this._noise({ dur: 0.1, gain: 0.13, delay: 0.03, filterType: 'highpass', freq: 3400 });
				break;
			case 'sting_strike': // Desert Scorpion — whip flick + sharp sting
				this._noise({ dur: 0.07, gain: 0.14, filterType: 'bandpass', freq: 2800 * p, endFreq: 1200 * p, q: 2.4 });
				this._tone({ type: 'sawtooth', freq: 880 * p, endFreq: 280 * p, dur: 0.07, gain: 0.11, delay: 0.025, filterFreq: 2400 });
				break;
			case 'claw_snip': // Crab / Ant — crisp double pincer snip
				this._playChitinSnap(p, 2);
				break;
			case 'chitin_bite': // Spider / Silverfish / Endermite — rapid insectoid chitter
				this._playChitinSnap(p * 1.15, 2);
				break;
			case 'cat_claw': // Ocelot / Tiger / Meow — swift sharp claw slash + faint hiss
				this._noise({ dur: 0.085, gain: 0.15, filterType: 'highpass', freq: 2800 * p, endFreq: 1100 * p });
				this._tone({ type: 'triangle', freq: 940 * p, endFreq: 420 * p, dur: 0.07, gain: 0.1 });
				break;
			case 'frog_ribbit': // Frog — classic croaky double ribbit!
				this._fmTone({ carrierType: 'triangle', freq: 195 * p, endFreq: 430 * p, modFreq: 52, modIndex: 90, dur: 0.08, gain: 0.14 });
				this._fmTone({ carrierType: 'triangle', freq: 230 * p, endFreq: 490 * p, modFreq: 58, modIndex: 95, dur: 0.09, gain: 0.12, delay: 0.072 });
				break;
			case 'pig_oink': // Pig — nasal oink-oink
				this._tone({ type: 'sawtooth', freq: 220 * p, midFreq: 340 * p, endFreq: 260 * p, dur: 0.1, gain: 0.13, filterFreq: 820, filterType: 'bandpass', q: 2.5 });
				break;
			case 'cluck_pecks': // Chicken — staccato cluck-bawk
				this._tone({ type: 'triangle', freq: 640 * p, endFreq: 980 * p, dur: 0.045, gain: 0.12 });
				this._tone({ type: 'triangle', freq: 820 * p, endFreq: 520 * p, dur: 0.055, gain: 0.11, delay: 0.052 });
				break;
			case 'duck_quack': // Duck — unmistakable nasal formant quack!
				this._tone({ type: 'sawtooth', freq: 340 * p, midFreq: 410 * p, endFreq: 290 * p, dur: 0.11, gain: 0.16, filterFreq: 1250, filterType: 'bandpass', q: 3.4 });
				break;
			case 'rat_squeak': // Rat — tiny double squeak
				this._tone({ type: 'sine', freq: 1650 * p, endFreq: 2350 * p, dur: 0.045, gain: 0.1 });
				this._tone({ type: 'sine', freq: 2150 * p, endFreq: 1580 * p, dur: 0.045, gain: 0.09, delay: 0.05 });
				break;
			case 'bat_chirp': // Bat — ultra-high echolocation sonar ping
				this._tone({ type: 'sine', freq: 2400 * p, endFreq: 3400 * p, dur: 0.04, gain: 0.09 });
				this._tone({ type: 'sine', freq: 2900 * p, endFreq: 2100 * p, dur: 0.045, gain: 0.08, delay: 0.045 });
				break;
			case 'bee_buzz': // Bee — vibrating wing buzz
				this._fmTone({ carrierType: 'sawtooth', freq: 220 * p, endFreq: 255 * p, modFreq: 118, modIndex: 65, dur: 0.14, gain: 0.1, filterFreq: 1600 });
				break;
			case 'wing_swoop': // Phantom / Vulture — air-cutting leathery wing flap
				this._noise({ dur: 0.14, gain: 0.15, filterType: 'bandpass', freq: 720 * p, endFreq: 1680 * p, q: 1.8 });
				this._tone({ type: 'triangle', freq: 280 * p, endFreq: 150 * p, dur: 0.11, gain: 0.09 });
				break;
			case 'slime_boing': // Slime — wet bouncy boing!
				this._tone({ type: 'sine', freq: 175 * p, midFreq: 440 * p, endFreq: 240 * p, dur: 0.13, gain: 0.16 });
				this._noise({ dur: 0.06, gain: 0.09, filterType: 'bandpass', freq: 950 * p, q: 3.0 });
				break;
			case 'quick_hop': // Rabbit — nimble spring hop
				this._tone({ type: 'sine', freq: 260 * p, endFreq: 560 * p, dur: 0.065, gain: 0.12 });
				break;
			case 'soft_thud': // Sheep — puffy wool bump
				this._tone({ type: 'sine', freq: 190 * p, endFreq: 95 * p, dur: 0.095, gain: 0.14 });
				this._noise({ dur: 0.06, gain: 0.08, filterType: 'lowpass', freq: 650 });
				break;

			// --- HEAVY IMPACTS, GORES & SCULK ---
			case 'sculk_thump': // Warden — ominous sculk heartbeat thump!
				this._tone({ type: 'sine', freq: 95 * p, endFreq: 36, dur: 0.18, gain: 0.23 });
				this._tone({ type: 'sine', freq: 120 * p, endFreq: 44, dur: 0.14, gain: 0.16, delay: 0.1 });
				this._fmTone({ carrierType: 'sine', freq: 380 * p, endFreq: 170 * p, modFreq: 42, modIndex: 80, dur: 0.15, gain: 0.08 });
				break;
			case 'shell_thud': // Turtle / Armadillo — hollow knocking shell thump
				this._tone({ type: 'triangle', freq: 290 * p, endFreq: 120 * p, dur: 0.1, gain: 0.16 });
				this._tone({ type: 'sine', freq: 140 * p, endFreq: 68 * p, dur: 0.11, gain: 0.15 });
				break;
			case 'stone_thud': // Tuff Golem — gritty rock knock
				this._tone({ type: 'triangle', freq: 195 * p, endFreq: 72 * p, dur: 0.12, gain: 0.18 });
				this._noise({ dur: 0.09, gain: 0.15, filterType: 'bandpass', freq: 980 * p, q: 1.5 });
				break;
			case 'heavy_gore': // Hoglin / Zoglin / Ravager / Boar — snort + heavy impact
				this._tone({ type: 'sawtooth', freq: 155 * p, endFreq: 92 * p, dur: 0.13, gain: 0.15, filterFreq: 620 });
				this._tone({ type: 'sine', freq: 130 * p, endFreq: 44, dur: 0.16, gain: 0.21, delay: 0.03 });
				break;
			case 'hoof_thud': // Cow / Camel — crisp earthy hoof stomp
			case 'heavy_palm': // Panda / Lion
			case 'heavy_thud': // Sniffer / Mammoth
			default:
				this._tone({ type: 'sine', freq: 145 * p, endFreq: 48 * p, dur: 0.15, gain: 0.19 });
				this._noise({ dur: 0.08, gain: 0.12, filterType: 'lowpass', freq: 580 * p });
		}
	}

	// === PER-MOB SIGNATURE SKILL SFX (EVERY SINGLE KEY UNIQUELY DESIGNED!) ===

	playSkill(champId, opts = {}) {
		const profile = getChampProfile(champId, opts);
		const sfx = profile.sfx || { skill: 'magic_cast', pitch: 1 };
		if (!this._canPlay(`skl_${champId}`, 130)) return;
		const p = (sfx.pitch || 1) * (0.96 + Math.random() * 0.08);

		switch (sfx.skill) {
			// --- BOW VOLLEYS & CROSSBOW PIERCE ---
			case 'arrow_volley': { // Skeleton / Longn — unmistakable 5-arrow rapid bowstring barrage!
				const v = champId === 'longn' ? 'magic' : 'bone';
				for (let i = 0; i < 5; i++) {
					this._playBowShot(p * (0.95 + i * 0.055), v, i * 0.068);
				}
				break;
			}
			case 'heavy_pierce': // Pillager — mechanical crossbow lock + piercing super-bolt!
				this._playBowShot(p * 0.9, 'crossbow', 0);
				this._noise({ dur: 0.24, gain: 0.18, delay: 0.02, filterType: 'bandpass', freq: 3800, endFreq: 850, q: 2.8 });
				this._tone({ type: 'sawtooth', freq: 720 * p, endFreq: 180 * p, dur: 0.2, gain: 0.13, delay: 0.02, filterFreq: 2200 });
				break;

			// --- WATER BUBBLES, JETS, WHIRLPOOLS & OCEAN ---
			case 'tidal_surge': // Salmon — signature 4-stream WATER BUBBLE ("bóng nước") hydro barrage!
				this._playBubbleStream(p, 6, 0.048, true);
				this._tone({ type: 'sine', freq: 240 * p, endFreq: 680 * p, dur: 0.22, gain: 0.12 });
				break;
			case 'bubble_burst': // Cod — playful cascading school of water bubbles!
				this._playBubbleStream(p * 1.15, 5, 0.045, true);
				break;
			case 'prism_wave': // Tropical Fish — sparkling rainbow bubble chime wave!
				this._playBubbleStream(p * 1.2, 4, 0.055, true);
				[784, 987.77, 1174.66, 1567.98].forEach((f, i) => {
					this._tone({ type: 'sine', freq: f, dur: 0.2, gain: 0.085, delay: i * 0.045 });
				});
				break;
			case 'pond_splash': // Tadpole / Duck — splashy pond plunge + rippling bubbles!
				this._noise({ dur: 0.24, gain: 0.18, filterType: 'bandpass', freq: 680 * p, endFreq: 2200 * p, q: 1.8 });
				this._playBubbleStream(p, 4, 0.055, false);
				if (champId === 'duck') {
					this._tone({ type: 'sawtooth', freq: 360 * p, midFreq: 430 * p, endFreq: 300 * p, dur: 0.11, gain: 0.14, filterFreq: 1300, filterType: 'bandpass', q: 3.4 });
				}
				break;
			case 'whirlpool_roar': // Nautilus — swirling pressurized vortex + deep bubbles!
				this._noise({ dur: 0.45, gain: 0.2, filterType: 'bandpass', freq: 380 * p, endFreq: 1900 * p, q: 2.6 });
				this._playBubbleStream(p * 0.85, 6, 0.06, false);
				this._tone({ type: 'sine', freq: 180 * p, endFreq: 85 * p, dur: 0.36, gain: 0.16 });
				break;
			case 'puff_inflate': // Pufferfish — pneumatic puff-up + spiky burst!
				this._tone({ type: 'sine', freq: 210 * p, endFreq: 680 * p, dur: 0.14, gain: 0.16 });
				for (let i = 0; i < 4; i++) {
					this._tone({ type: 'triangle', freq: (880 + i * 240) * p, endFreq: 1800 * p, dur: 0.045, gain: 0.1, delay: 0.11 + i * 0.025 });
				}
				this._noise({ dur: 0.14, gain: 0.16, delay: 0.12, filterType: 'highpass', freq: 3200 });
				break;
			case 'ink_blast': // Squid — pressurized wet ink blast + bubbly cloud
				this._fmTone({ carrierType: 'triangle', freq: 190 * p, endFreq: 75 * p, modFreq: 65, modIndex: 130, dur: 0.24, gain: 0.18 });
				this._noise({ dur: 0.3, gain: 0.19, filterType: 'lowpass', freq: 1100, endFreq: 260 });
				this._playBubblePop(p * 0.8, 0.06, 0.12, 240);
				break;
			case 'glow_chime': // Glow Squid — luminous underwater sonar bells + bubbles
				this._playBubbleStream(p, 3, 0.07, false);
				[659.25, 880, 1318.5].forEach((f, i) => {
					this._tone({ type: 'sine', freq: f, dur: 0.32, gain: 0.1, delay: i * 0.06 });
				});
				break;
			case 'shark_breach': // Great White Shark — huge splash breach + ferocious JAWS crunch!
				this._noise({ dur: 0.32, gain: 0.22, filterType: 'bandpass', freq: 620, endFreq: 2400, q: 1.5 });
				this._tone({ type: 'sawtooth', freq: 185 * p, endFreq: 52, dur: 0.24, gain: 0.22, delay: 0.08, filterFreq: 850 });
				this._tone({ type: 'square', freq: 980 * p, endFreq: 260 * p, dur: 0.045, gain: 0.14, delay: 0.09, filterFreq: 2000 });
				break;
			case 'thunder_splash': // Drowned — spinning riptide trident + water surge + lightning crack!
				this._playBubbleStream(p, 3, 0.045, true);
				this._noise({ dur: 0.26, gain: 0.22, delay: 0.08, filterType: 'bandpass', freq: 2600, endFreq: 340, q: 1.2 });
				this._tone({ type: 'sawtooth', freq: 760 * p, endFreq: 95, dur: 0.24, gain: 0.16, delay: 0.08, filterFreq: 1900 });
				break;
			case 'abyss_drag': // Barnacle / Zombie Nautilus — deep eerie suction + crunch!
				this._tone({ type: 'sawtooth', freq: 220 * p, endFreq: 68 * p, dur: 0.35, gain: 0.17, filterFreq: 750 });
				this._noise({ dur: 0.32, gain: 0.18, filterType: 'bandpass', freq: 1400 * p, endFreq: 320 * p, q: 2.6 });
				this._playBubblePop(p * 0.75, 0.12, 0.12, 220);
				break;
			case 'guardian_beam': // Guardian — iconic rising warbling beam lock + laser sear!
				this._fmTone({ carrierType: 'sawtooth', freq: 340 * p, endFreq: 760 * p, modFreq: 48, modIndex: 120, dur: 0.38, gain: 0.16, filterFreq: 2200 });
				this._tone({ type: 'sine', freq: 680 * p, endFreq: 1360 * p, dur: 0.32, gain: 0.1, delay: 0.05 });
				break;
			case 'elder_curse': // Elder Guardian — chilling deep bass horn + spooky sonar pulse!
				this._fmTone({ carrierType: 'sawtooth', freq: 145 * p, endFreq: 88 * p, modFreq: 24, modIndex: 85, dur: 0.55, gain: 0.22, filterFreq: 900 });
				this._tone({ type: 'sine', freq: 72, endFreq: 46, dur: 0.55, gain: 0.24 });
				break;
			case 'sonar_trill': // Dolphin / Bat — sparkling echolocation trill!
				for (let i = 0; i < 4; i++) {
					this._tone({ type: 'sine', freq: (1450 + i * 280) * p, endFreq: (2100 + i * 180) * p, dur: 0.065, gain: 0.11, delay: i * 0.05 });
				}
				break;
			case 'electric_pulse': // Jellyfish — crackling bio-electric shockwave!
				this._fmTone({ carrierType: 'sawtooth', freq: 880 * p, endFreq: 240 * p, modFreq: 260, modIndex: 360, dur: 0.26, gain: 0.15, filterFreq: 3000 });
				this._noise({ dur: 0.22, gain: 0.17, filterType: 'highpass', freq: 2800 });
				break;
			case 'whale_horn': // Whale — majestic deep whale song + tidal splash!
				this._tone({ type: 'sawtooth', freq: 105 * p, midFreq: 165 * p, endFreq: 88 * p, dur: 0.58, gain: 0.2, filterFreq: 620 });
				this._tone({ type: 'sine', freq: 62, endFreq: 46, dur: 0.6, gain: 0.24 });
				this._noise({ dur: 0.36, gain: 0.16, delay: 0.14, filterType: 'bandpass', freq: 720, endFreq: 1800, q: 1.5 });
				break;

			// --- CREEPERS & GIANT TNT ---
			case 'creeper_boom':
				this._playCreeperExplosion(p, false);
				break;
			case 'mega_boom':
				this._playCreeperExplosion(p, true);
				break;

			// --- BOSSES & ICONIC SIGNATURE SKILLS ---
			case 'sonic_boom': // Warden — sculk heartbeat + resonant charging hum + devastating sonic cannon!
				this._tone({ type: 'sine', freq: 88, endFreq: 34, dur: 0.16, gain: 0.24 });
				this._fmTone({ carrierType: 'sawtooth', freq: 130, endFreq: 42, modFreq: 68, modIndex: 180, dur: 0.55, gain: 0.24, delay: 0.08, filterFreq: 950 });
				this._tone({ type: 'sine', freq: 920, endFreq: 185, dur: 0.44, gain: 0.18, delay: 0.09 });
				this._noise({ dur: 0.42, gain: 0.2, delay: 0.08, filterType: 'bandpass', freq: 520, endFreq: 2100, q: 3.4 });
				break;
			case 'fang_snap': // Evoker / Mauler — 4 rapid sequential metallic-stone jaw CLACKS!
				for (let i = 0; i < 4; i++) {
					const d = i * 0.072;
					this._tone({ type: 'square', freq: (1080 - i * 80) * p, endFreq: 260 * p, dur: 0.042, gain: 0.14, delay: d, attack: 0.001, filterFreq: 2400 });
					this._noise({ dur: 0.055, gain: 0.16, delay: d, filterType: 'bandpass', freq: 1850 * p, q: 2.2 });
				}
				break;
			case 'dragon_roar': // Ender Dragon — iconic echoing metallic dragon roar!
				this._fmTone({ carrierType: 'sawtooth', freq: 195 * p, endFreq: 64 * p, modFreq: 44, modIndex: 150, dur: 0.58, gain: 0.23, filterFreq: 1100 });
				this._noise({ dur: 0.52, gain: 0.21, filterType: 'bandpass', freq: 720 * p, endFreq: 240 * p, q: 2.0 });
				this._tone({ type: 'sine', freq: 95, endFreq: 38, dur: 0.55, gain: 0.22 });
				break;
			case 'wither_roar': // Wither Boss — terrifying dark bass roar + 3 rapid skull shots!
				this._fmTone({ carrierType: 'sawtooth', freq: 150 * p, endFreq: 54 * p, modFreq: 36, modIndex: 140, dur: 0.52, gain: 0.23, filterFreq: 850 });
				for (let i = 0; i < 3; i++) {
					this._noise({ dur: 0.12, gain: 0.16, delay: 0.06 + i * 0.09, filterType: 'bandpass', freq: 1700, endFreq: 320, q: 1.8 });
				}
				break;
			case 'mammoth_trumpet': // Mammoth — brassy soaring elephant trumpet + glacial quake!
				this._tone({ type: 'sawtooth', freq: 165 * p, midFreq: 310 * p, endFreq: 240 * p, midRatio: 0.55, dur: 0.46, gain: 0.19, filterFreq: 1250 });
				this._tone({ type: 'sine', freq: 92, endFreq: 36, dur: 0.42, gain: 0.24, delay: 0.08 });
				break;
			case 'mega_thunder': // Herobrine — blinding lightning crack + rolling thunderclap!
				this._noise({ dur: 0.16, gain: 0.26, filterType: 'highpass', freq: 2400 });
				this._tone({ type: 'sawtooth', freq: 1120 * p, endFreq: 85, dur: 0.24, gain: 0.2, filterFreq: 2400 });
				this._noise({ dur: 0.55, gain: 0.24, delay: 0.06, filterType: 'lowpass', freq: 950, endFreq: 120 });
				this._tone({ type: 'sine', freq: 110, endFreq: 32, dur: 0.52, gain: 0.26, delay: 0.06 });
				break;
			case 'thunder_crack': // Copper Golem — snappy copper lightning bolt!
				this._noise({ dur: 0.2, gain: 0.2, filterType: 'bandpass', freq: 2800, endFreq: 320, q: 1.2 });
				this._tone({ type: 'sawtooth', freq: 880 * p, endFreq: 120, dur: 0.2, gain: 0.16, filterFreq: 2200 });
				break;

			// --- FIRE, ICE, WIND & ACID ---
			case 'fire_tornado': // Blaze / Entity303 — crackling fire vortex!
				this._noise({ dur: 0.46, gain: 0.22, filterType: 'bandpass', freq: 650, endFreq: 2100, q: 1.8 });
				this._fmTone({ carrierType: 'sawtooth', freq: 240 * p, endFreq: 110 * p, modFreq: 140, modIndex: 140, dur: 0.38, gain: 0.15, filterFreq: 1300 });
				break;
			case 'volcano_erupt': // Wildfire — clanging flame shields + erupting magma blast!
				this._playMetalClang(p * 0.8, true, 0);
				this._noise({ dur: 0.48, gain: 0.24, delay: 0.05, filterType: 'lowpass', freq: 1450, endFreq: 190 });
				this._tone({ type: 'sine', freq: 120, endFreq: 34, dur: 0.46, gain: 0.25, delay: 0.05 });
				break;
			case 'magma_wave': // Strider / Magma Cube — bubbling molten surge!
				this._noise({ dur: 0.36, gain: 0.2, filterType: 'lowpass', freq: 1100, endFreq: 240 });
				this._tone({ type: 'sine', freq: 150 * p, endFreq: 390 * p, dur: 0.14, gain: 0.15 });
				this._tone({ type: 'sine', freq: 185 * p, endFreq: 460 * p, dur: 0.14, gain: 0.13, delay: 0.12 });
				break;
			case 'ghast_wail': // Ghast — iconic crying high Ghast wail + booming fireball!
				this._tone({ type: 'sine', freq: 820 * p, midFreq: 1280 * p, endFreq: 640 * p, midRatio: 0.38, dur: 0.38, gain: 0.14 });
				this._tone({ type: 'triangle', freq: 825 * p, midFreq: 1260 * p, endFreq: 620 * p, midRatio: 0.38, dur: 0.38, gain: 0.08, detune: 14 });
				this._noise({ dur: 0.28, gain: 0.19, delay: 0.12, filterType: 'lowpass', freq: 1200, endFreq: 220 });
				break;
			case 'wind_whoosh': // Breeze / Dragonfly — spiraling whistling wind cyclone!
				this._noise({ dur: 0.42, gain: 0.21, filterType: 'bandpass', freq: 620 * p, endFreq: 2900 * p, q: 3.4 });
				this._tone({ type: 'sine', freq: 440 * p, midFreq: 1080 * p, endFreq: 620 * p, dur: 0.34, gain: 0.12 });
				break;
			case 'ice_crush': // Iceologer — whistling falling glacier + shattering smash!
				this._tone({ type: 'sine', freq: 1480 * p, endFreq: 520 * p, dur: 0.18, gain: 0.12 });
				this._tone({ type: 'sine', freq: 120, endFreq: 38, dur: 0.28, gain: 0.24, delay: 0.12 });
				this._noise({ dur: 0.26, gain: 0.2, delay: 0.12, filterType: 'highpass', freq: 3400 });
				this._tone({ type: 'triangle', freq: 2150 * p, endFreq: 980 * p, dur: 0.18, gain: 0.12, delay: 0.13 });
				break;
			case 'ice_shatter': // Stray / Snow Golem / Meow — sparkling crystalline freeze & shatter!
				this._noise({ dur: 0.24, gain: 0.18, filterType: 'highpass', freq: 3600 });
				[1568, 2093, 2637].forEach((f, i) => {
					this._tone({ type: 'sine', freq: f * (p > 1.2 ? 1.08 : 1), endFreq: f * 0.65, dur: 0.15, gain: 0.1, delay: i * 0.04 });
				});
				break;
			case 'ice_slide': // Penguin — slick rising-falling ice glissando + splash!
				this._tone({ type: 'sine', freq: 520 * p, midFreq: 1240 * p, endFreq: 680 * p, dur: 0.26, gain: 0.13 });
				this._noise({ dur: 0.24, gain: 0.14, filterType: 'highpass', freq: 3200 });
				break;
			case 'acid_splash': // Bogged / Komodo / Cave Spider / Scorpion — wet toxic splat + bubbling sizzle!
				this._noise({ dur: 0.3, gain: 0.18, filterType: 'bandpass', freq: 2600, endFreq: 900, q: 2.0 });
				this._playBubbleStream(p * 1.1, 4, 0.055, false);
				break;
			case 'potion_brew': // Witch / Wandering Trader — breaking potion bottle + fizzy brew bubbles!
				this._tone({ type: 'sine', freq: 2800 * p, endFreq: 1950 * p, dur: 0.06, gain: 0.12, attack: 0.001 });
				this._noise({ dur: 0.22, gain: 0.16, delay: 0.02, filterType: 'highpass', freq: 3800 });
				this._playBubbleStream(p * 1.25, 4, 0.05, false);
				break;

			// --- VOID, END & ILLUSION ---
			case 'ender_teleport':
				this._playEnderWarble(p);
				break;
			case 'ender_warp': // Null Entity — glitched void tear
				this._playEnderWarble(p * 0.8);
				for (let i = 0; i < 4; i++) {
					this._tone({ type: 'square', freq: (320 + ((i * 537) % 1200)) * p, dur: 0.04, gain: 0.1, delay: i * 0.045, filterFreq: 2600 });
				}
				break;
			case 'void_chime': // Shulker — levitation shimmer chime
				this._tone({ type: 'triangle', freq: 360 * p, endFreq: 880 * p, dur: 0.22, gain: 0.14 });
				this._tone({ type: 'sine', freq: 720 * p, endFreq: 1440 * p, dur: 0.24, gain: 0.1, delay: 0.07 });
				break;
			case 'mirror_shimmer': // Illusioner — shimmering twin crystal chords
				[659.25, 987.77, 1318.5, 1975.5].forEach((f, i) => {
					this._tone({ type: 'sine', freq: f, dur: 0.24, gain: 0.09, delay: i * 0.04 });
				});
				break;

			// --- METALLIC, FORGE, AXE, SHIELD & SLAM ---
			case 'forge_ring': // Toolsmith / Weaponsmith — iconic Minecraft double anvil hammer ring!
				this._playMetalClang(p, false, 0);
				this._playMetalClang(p * 1.06, false, 0.13);
				break;
			case 'shield_gong': // Turtle / Armorer / Tuff Golem — deep protective shield gong
				this._playMetalClang(p * 0.72, true, 0);
				break;
			case 'ground_slam': // Iron Golem / Piglin Brute / Camel — seismic impact!
				this._tone({ type: 'sine', freq: 145 * p, endFreq: 36, dur: 0.38, gain: 0.26 });
				this._noise({ dur: 0.26, gain: 0.2, filterType: 'lowpass', freq: 820, endFreq: 160 });
				this._playMetalClang(p * 0.65, false, 0.02);
				break;
			case 'axe_execute': // Vindicator — savage double heavy axe chop!
				this._noise({ dur: 0.16, gain: 0.19, filterType: 'bandpass', freq: 1500 * p, endFreq: 380 * p });
				this._tone({ type: 'sawtooth', freq: 310 * p, endFreq: 82 * p, dur: 0.16, gain: 0.18, filterFreq: 1100 });
				this._playMetalClang(p * 0.9, false, 0.07);
				break;
			case 'wither_slash': // Wither Skeleton — dark greatsword execution + bone rattle!
				this._noise({ dur: 0.22, gain: 0.19, filterType: 'bandpass', freq: 1400 * p, endFreq: 320 * p });
				this._tone({ type: 'sawtooth', freq: 210 * p, endFreq: 68 * p, dur: 0.24, gain: 0.17, filterFreq: 900 });
				this._playBoneRattle(p * 0.85, 2);
				break;
			case 'coin_burst': // Piglin / Rascal / Pig — cascading coin shower!
				[1318.5, 1568, 1975.5, 2349.3].forEach((f, i) => {
					this._tone({ type: 'sine', freq: f, dur: 0.13, gain: 0.105, delay: i * 0.045, attack: 0.002 });
				});
				break;

			// --- HEALS, SANCTUARIES, CHIMES & MUSIC ---
			case 'heal_chime':
			case 'sanctuary_chord':
			case 'bloom_chord':
			case 'happy_chime':
			case 'enchant_chord':
			case 'starlight_fanfare': {
				const chord = sfx.skill === 'enchant_chord'
					? [587.33, 739.99, 880, 1174.66, 1479.98]
					: [523.25, 659.25, 783.99, 1046.5];
				chord.forEach((f, idx) => {
					this._tone({ type: 'triangle', freq: f * (p > 1.25 ? 1.08 : 1), dur: 0.28, gain: 0.095, delay: idx * 0.045 });
					this._tone({ type: 'sine', freq: f * 2, dur: 0.18, gain: 0.04, delay: idx * 0.045 + 0.01 });
				});
				break;
			}
			case 'melody_chord': // Parrot — bouncy Minecraft Note Block riff!
				[523.25, 659.25, 783.99, 659.25, 1046.5].forEach((f, i) => {
					this._tone({ type: 'triangle', freq: f, dur: 0.13, gain: 0.12, delay: i * 0.055, attack: 0.002 });
				});
				break;
			case 'allay_chime': // Allay — delicate celestial singing bells
				[880, 1174.66, 1318.5, 1760].forEach((f, i) => {
					this._tone({ type: 'sine', freq: f, dur: 0.3, gain: 0.09, delay: i * 0.05 });
				});
				break;
			case 'zen_chime': // Capybara — peaceful hot-spring bubbles + tranquil zen gong!
				this._playBubbleStream(p * 0.9, 3, 0.075, false);
				this._tone({ type: 'sine', freq: 392, dur: 0.55, gain: 0.14 });
				this._tone({ type: 'sine', freq: 587.33, dur: 0.42, gain: 0.08, delay: 0.08 });
				break;
			case 'lucky_chime': // Rabbit — rapid lucky sparkle arpeggio
				[783.99, 987.77, 1174.66, 1567.98].forEach((f, i) => {
					this._tone({ type: 'triangle', freq: f, dur: 0.12, gain: 0.1, delay: i * 0.036 });
				});
				break;
			case 'earth_bloom': // Sniffer — deep earth rumble + botanical chime!
				this._tone({ type: 'sine', freq: 108, endFreq: 48, dur: 0.32, gain: 0.2 });
				[523.25, 659.25, 783.99].forEach((f, i) => {
					this._tone({ type: 'triangle', freq: f, dur: 0.24, gain: 0.09, delay: 0.12 + i * 0.05 });
				});
				break;

			// --- ANIMAL VOICES, ROARS, SWARMS & INSECTS ---
			case 'wolf_howl': // Wolf — unmistakable rising-then-falling lone wolf howl!
				this._tone({ type: 'sine', freq: 320 * p, midFreq: 620 * p, endFreq: 420 * p, midRatio: 0.45, dur: 0.52, gain: 0.16 });
				this._tone({ type: 'triangle', freq: 640 * p, midFreq: 1240 * p, endFreq: 840 * p, midRatio: 0.45, dur: 0.48, gain: 0.05 });
				break;
			case 'frog_chorus': // Frog — rhythmic croaky triple ribbit chorus!
				for (let i = 0; i < 3; i++) {
					this._fmTone({ carrierType: 'triangle', freq: (185 + i * 35) * p, endFreq: (440 + i * 65) * p, modFreq: 54, modIndex: 95, dur: 0.11, gain: 0.14, delay: i * 0.095 });
				}
				break;
			case 'rooster_call': // Chicken — bright 4-note rooster crow!
				[660, 880, 784, 1046.5].forEach((f, i) => {
					this._tone({ type: 'triangle', freq: f, endFreq: f * (i === 3 ? 0.92 : 1.08), dur: i === 3 ? 0.18 : 0.075, gain: 0.12, delay: i * 0.068 });
				});
				break;
			case 'cow_bell': // Cow — friendly moo + warm cowbell + milk splash!
				this._tone({ type: 'sawtooth', freq: 155 * p, midFreq: 185 * p, endFreq: 135 * p, dur: 0.34, gain: 0.14, filterFreq: 580 });
				this._fmTone({ carrierType: 'triangle', freq: 560, endFreq: 550, modFreq: 845, modIndex: 120, dur: 0.22, gain: 0.11, delay: 0.05 });
				break;
			case 'wool_shimmer': // Sheep — gentle baa + puffy shield shimmer
				this._fmTone({ carrierType: 'sawtooth', freq: 270 * p, endFreq: 235 * p, modFreq: 28, modIndex: 35, dur: 0.26, gain: 0.12, filterFreq: 950 });
				this._tone({ type: 'sine', freq: 784, endFreq: 1175, dur: 0.2, gain: 0.08, delay: 0.08 });
				break;
			case 'spore_pop': // Mooshroom — organic spore burst + warm chime
				this._noise({ dur: 0.2, gain: 0.16, filterType: 'bandpass', freq: 950, endFreq: 420, q: 1.8 });
				this._playBubblePop(p * 0.9, 0.02, 0.14, 280);
				this._tone({ type: 'sine', freq: 659.25, endFreq: 987.77, dur: 0.2, gain: 0.09, delay: 0.08 });
				break;
			case 'lion_roar':
			case 'tiger_roar':
			case 'ravager_roar':
				this._fmTone({ carrierType: 'sawtooth', freq: 175 * p, endFreq: 66 * p, modFreq: 38, modIndex: 110, dur: 0.46, gain: 0.22, filterFreq: 950 });
				this._noise({ dur: 0.38, gain: 0.2, filterType: 'bandpass', freq: 540 * p, endFreq: 220 * p, q: 2.0 });
				break;
			case 'creaking_roar': // Creaking — haunting twisting wooden groan + snapping branches
				this._fmTone({ carrierType: 'sawtooth', freq: 160 * p, endFreq: 95 * p, modFreq: 22, modIndex: 95, dur: 0.42, gain: 0.17, filterFreq: 880 });
				this._playChitinSnap(p * 0.75, 3);
				break;
			case 'cat_pounce': // Ocelot — sharp feline hiss + triple claw slashes
				this._noise({ dur: 0.14, gain: 0.16, filterType: 'highpass', freq: 2900 });
				this._tone({ type: 'triangle', freq: 880 * p, midFreq: 1220 * p, endFreq: 640 * p, dur: 0.16, gain: 0.12 });
				this._noise({ dur: 0.08, gain: 0.15, delay: 0.1, filterType: 'highpass', freq: 2600 });
				break;
			case 'phantom_screech': // Phantom — eerie swooping screech!
			case 'vulture_screech': // Vulture
				this._tone({ type: 'sawtooth', freq: 1280 * p, endFreq: 460 * p, dur: 0.32, gain: 0.13, filterFreq: 2200 });
				this._noise({ dur: 0.22, gain: 0.14, filterType: 'bandpass', freq: 1800 * p, endFreq: 680 * p });
				break;
			case 'vex_shriek': // Vex — mischievous high spectral shriek + blade zip
				this._tone({ type: 'sine', freq: 1180 * p, midFreq: 1860 * p, endFreq: 1320 * p, dur: 0.22, gain: 0.12 });
				this._noise({ dur: 0.11, gain: 0.13, delay: 0.08, filterType: 'highpass', freq: 3200 });
				break;
			case 'pig_war_cry': // Zombified Piglin — fierce snort + golden sword clang
				this._tone({ type: 'sawtooth', freq: 195 * p, midFreq: 280 * p, endFreq: 165 * p, dur: 0.22, gain: 0.16, filterFreq: 850 });
				this._playMetalClang(p * 1.1, false, 0.08);
				break;
			case 'beast_charge': // Hoglin / Zoglin / Boar — thundering hooves + tusk rush!
				for (let i = 0; i < 3; i++) {
					this._tone({ type: 'sine', freq: 135 * p, endFreq: 48, dur: 0.1, gain: 0.18, delay: i * 0.075 });
				}
				this._tone({ type: 'sawtooth', freq: 170 * p, endFreq: 95 * p, dur: 0.24, gain: 0.16, delay: 0.05, filterFreq: 750 });
				break;
			case 'zombie_chomp': // Zombie — undead snarl + wet crunch
				this._fmTone({ carrierType: 'sawtooth', freq: 140 * p, endFreq: 90 * p, modFreq: 35, modIndex: 55, dur: 0.24, gain: 0.16, filterFreq: 650 });
				this._noise({ dur: 0.09, gain: 0.18, delay: 0.06, filterType: 'bandpass', freq: 1500 * p, q: 2.0 });
				break;
			case 'sand_howl': // Husk / Parched — swirling desert sandstorm!
				this._noise({ dur: 0.42, gain: 0.2, filterType: 'bandpass', freq: 750 * p, endFreq: 1950 * p, q: 2.2 });
				this._tone({ type: 'sine', freq: 340 * p, endFreq: 210 * p, dur: 0.34, gain: 0.09 });
				break;
			case 'claw_crush': // Crab — heavy double pincer clamp-CRUNCH!
				this._playChitinSnap(p * 0.85, 2);
				this._tone({ type: 'sine', freq: 160 * p, endFreq: 55, dur: 0.18, gain: 0.2, delay: 0.04 });
				break;
			case 'armor_curl': // Armadillo — tumbling hollow shell + lock!
				this._tone({ type: 'triangle', freq: 260 * p, endFreq: 120 * p, dur: 0.14, gain: 0.16 });
				this._tone({ type: 'triangle', freq: 340 * p, endFreq: 160 * p, dur: 0.16, gain: 0.15, delay: 0.1 });
				break;
			case 'panda_slam': // Panda — bouncy roll + heavy thud!
				this._tone({ type: 'sine', freq: 240 * p, endFreq: 360 * p, dur: 0.12, gain: 0.14 });
				this._tone({ type: 'sine', freq: 135 * p, endFreq: 40, dur: 0.3, gain: 0.25, delay: 0.1 });
				break;
			case 'swarm_buzz': // Bee — intense vibrating bee swarm!
				this._fmTone({ carrierType: 'sawtooth', freq: 235 * p, endFreq: 295 * p, modFreq: 126, modIndex: 85, dur: 0.36, gain: 0.13, filterFreq: 1800 });
				this._fmTone({ carrierType: 'sawtooth', freq: 275 * p, endFreq: 215 * p, modFreq: 142, modIndex: 75, dur: 0.34, gain: 0.1, delay: 0.05, filterFreq: 1800 });
				break;
			case 'web_shot': // Spider — silk-spitting "thwip-sssh!" + snare
				this._noise({ dur: 0.18, gain: 0.18, filterType: 'bandpass', freq: 3400 * p, endFreq: 980 * p, q: 2.8 });
				this._tone({ type: 'triangle', freq: 680 * p, endFreq: 260 * p, dur: 0.12, gain: 0.12 });
				break;
			case 'chitin_scurry': // Silverfish / Ant — rapid scattering insect clicks
				this._playChitinSnap(p * 1.25, 4);
				break;
			case 'slime_bounce': // Slime — triple escalating bouncy slime boings!
				for (let i = 0; i < 3; i++) {
					this._tone({ type: 'sine', freq: (165 + i * 45) * p, midFreq: (420 + i * 90) * p, endFreq: (230 + i * 40) * p, dur: 0.13, gain: 0.15, delay: i * 0.09 });
				}
				break;
			case 'venom_slash': // Rat — quick squeak + toxic swipe
				this._tone({ type: 'sine', freq: 1850 * p, endFreq: 2550 * p, dur: 0.06, gain: 0.1 });
				this._noise({ dur: 0.12, gain: 0.15, delay: 0.04, filterType: 'highpass', freq: 2800 });
				break;
			default:
				this._tone({ type: 'triangle', freq: 440 * p, endFreq: 780 * p, dur: 0.2, gain: 0.13 });
				this._noise({ dur: 0.14, gain: 0.11, filterType: 'bandpass', freq: 1500 * p });
		}
	}

	playHit(isCrit = false, isSkill = false) {
		if (!this._canPlay(isCrit ? 'crit' : 'hit', isCrit ? 70 : 60)) return;
		if (isCrit) {
			// Crisp Minecraft crit-hit star-thwack!
			this._tone({ type: 'triangle', freq: 920, endFreq: 420, dur: 0.11, gain: 0.14, attack: 0.002 });
			this._tone({ type: 'sine', freq: 1380, endFreq: 880, dur: 0.09, gain: 0.08, delay: 0.02 });
			this._noise({ dur: 0.075, gain: 0.14, filterType: 'highpass', freq: 2400 });
		} else if (isSkill) {
			this._tone({ type: 'sine', freq: 230, endFreq: 105, dur: 0.09, gain: 0.095 });
		}
	}

	playHeal() {
		if (!this._canPlay('heal', 150)) return;
		this._tone({ type: 'sine', freq: 659.25, endFreq: 987.77, dur: 0.16, gain: 0.075 });
	}

	// Distinct per-species death sounds using profile.sfx.death!
	playDeath(champId, opts = {}) {
		if (!this._canPlay(`death_${champId}`, 95)) return;
		const profile = getChampProfile(champId, opts);
		const dType = profile.sfx?.death || 'heavy_thud';
		const p = profile.sfx?.pitch || 1;

		switch (dType) {
			case 'bone_rattle':
				this._playBoneRattle(p, 4);
				break;
			case 'water_pop':
			case 'deep_splash':
			case 'shimmer_bloop':
				this._playBubbleStream(p * 0.9, 3, 0.045, true);
				break;
			case 'creeper_boom':
			case 'mega_boom':
			case 'boss_boom':
				this._playCreeperExplosion(p * 0.9, dType !== 'creeper_boom');
				break;
			case 'undead_groan':
				this._fmTone({ carrierType: 'sawtooth', freq: 155 * p, endFreq: 72 * p, modFreq: 28, modIndex: 55, dur: 0.3, gain: 0.15, filterFreq: 620 });
				break;
			case 'villager_hmm':
				this._tone({ type: 'sawtooth', freq: 260 * p, midFreq: 210 * p, endFreq: 165 * p, dur: 0.24, gain: 0.13, filterFreq: 780, filterType: 'bandpass', q: 2.5 });
				break;
			case 'illager_grunt':
				this._tone({ type: 'sawtooth', freq: 190 * p, endFreq: 115 * p, dur: 0.22, gain: 0.15, filterFreq: 680 });
				break;
			case 'ender_warp':
				this._playEnderWarble(p * 0.85);
				break;
			case 'ghost_fade':
				this._tone({ type: 'sine', freq: 680 * p, endFreq: 220 * p, dur: 0.32, gain: 0.12 });
				this._noise({ dur: 0.25, gain: 0.1, filterType: 'bandpass', freq: 1400, endFreq: 420 });
				break;
			case 'chitin_crack':
				this._playChitinSnap(p * 0.85, 3);
				break;
			case 'crystal_crack':
			case 'glass_splash':
				this._noise({ dur: 0.18, gain: 0.15, filterType: 'highpass', freq: 3600 });
				this._tone({ type: 'sine', freq: 1980 * p, endFreq: 780 * p, dur: 0.16, gain: 0.11 });
				break;
			case 'iron_clang':
			case 'anvil_clink':
			case 'forge_ring':
				this._playMetalClang(p * 0.8, dType === 'iron_clang', 0);
				break;
			case 'pig_oink':
				this._tone({ type: 'sawtooth', freq: 260 * p, endFreq: 150 * p, dur: 0.2, gain: 0.14, filterFreq: 820 });
				break;
			case 'slime_boing':
			case 'squelch':
				this._tone({ type: 'triangle', freq: 240 * p, endFreq: 90 * p, dur: 0.2, gain: 0.15 });
				this._noise({ dur: 0.12, gain: 0.11, filterType: 'bandpass', freq: 760 * p, q: 2.5 });
				break;
			case 'wolf_whine':
				this._tone({ type: 'sine', freq: 620 * p, endFreq: 280 * p, dur: 0.26, gain: 0.12 });
				break;
			case 'feather_poof':
			case 'wind_puff':
			case 'snow_throw':
				this._noise({ dur: 0.18, gain: 0.14, filterType: 'bandpass', freq: 1600 * p, endFreq: 520 * p });
				break;
			case 'lava_pop':
			case 'ember_fizz':
				this._noise({ dur: 0.22, gain: 0.15, filterType: 'highpass', freq: 2400 });
				this._tone({ type: 'sine', freq: 240 * p, endFreq: 95 * p, dur: 0.16, gain: 0.12 });
				break;
			case 'deep_gong':
			case 'whale_horn':
				this._tone({ type: 'sine', freq: 110 * p, endFreq: 42, dur: 0.42, gain: 0.22 });
				break;
			default:
				this._tone({ type: 'sawtooth', freq: 210 * p, endFreq: 68 * p, dur: 0.22, gain: 0.13, filterFreq: 850 });
				this._noise({ dur: 0.16, gain: 0.11, filterType: 'lowpass', freq: 880, endFreq: 200 });
		}
	}

	playExplosion() {
		if (!this._canPlay('explosion', 110)) return;
		this._playCreeperExplosion(1.0, false);
	}

	playTeleport() {
		if (!this._canPlay('teleport', 100)) return;
		this._playEnderWarble(1.05);
	}

	// === UI & GAMEPLAY SFX ===

	playUi(kind) {
		if (!this._canPlay(`ui_${kind}`, 40)) return;
		switch (kind) {
			case 'buy':
				this._tone({ type: 'triangle', freq: 660, dur: 0.08, gain: 0.13 });
				this._tone({ type: 'triangle', freq: 990, dur: 0.11, gain: 0.13, delay: 0.055 });
				break;
			case 'sell':
				this._tone({ type: 'triangle', freq: 1180, dur: 0.08, gain: 0.12 });
				this._tone({ type: 'triangle', freq: 1560, dur: 0.12, gain: 0.12, delay: 0.05 });
				break;
			case 'reroll':
				this._noise({ dur: 0.08, gain: 0.11, filterType: 'bandpass', freq: 1800, endFreq: 900 });
				this._tone({ type: 'sine', freq: 420, endFreq: 560, dur: 0.09, gain: 0.09 });
				break;
			case 'levelup':
				[523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
					this._tone({ type: 'triangle', freq: f, dur: 0.22, gain: 0.13, delay: i * 0.06 });
				});
				break;
			case 'starup':
				[587.33, 739.99, 880, 1174.66].forEach((f, i) => {
					this._tone({ type: 'triangle', freq: f, dur: 0.28, gain: 0.16, delay: i * 0.055 });
				});
				break;
			case 'equip':
			case 'combine':
				this._playMetalClang(1.35, false, 0);
				this._tone({ type: 'sine', freq: 1320, dur: 0.18, gain: 0.1, delay: 0.06 });
				break;
			case 'pickup':
				this._tone({ type: 'sine', freq: 340, endFreq: 480, dur: 0.07, gain: 0.1 });
				break;
			case 'drop':
				this._tone({ type: 'sine', freq: 260, endFreq: 160, dur: 0.08, gain: 0.12 });
				break;
			case 'combatStart':
				this._tone({ type: 'sawtooth', freq: 196, endFreq: 196, dur: 0.36, gain: 0.16, filterFreq: 750 });
				this._tone({ type: 'sawtooth', freq: 293.66, endFreq: 293.66, dur: 0.45, gain: 0.15, delay: 0.18, filterFreq: 900 });
				break;
			case 'carousel':
				this._tone({ type: 'triangle', freq: 783.99, dur: 0.12, gain: 0.13 });
				this._tone({ type: 'triangle', freq: 1046.5, dur: 0.2, gain: 0.14, delay: 0.08 });
				break;
			default:
				this._tone({ type: 'sine', freq: 520, dur: 0.06, gain: 0.08 });
		}
	}
}

export const soundEngine = new SoundEngine();
