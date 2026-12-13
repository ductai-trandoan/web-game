import React, { useState } from 'react';
import {
	BoltIcon,
	CheckIcon,
	CoinIcon,
	CrystalIcon,
	DropIcon,
	EyeIcon,
	FlameIcon,
	HeartIcon,
	HomeIcon,
	SwordsIcon,
	VolumeIcon,
} from './Icons.jsx';
import { calcStreakGold } from '../utils/unitStats.js';
import { soundEngine } from '../audio/soundEngine.js';

const PHASE_NAMES = {
	LOBBY: 'Phòng Chờ',
	CAROUSEL: 'Đi Chợ',
	PLANNING: 'Chuẩn Bị',
	COMBAT: 'Giao Tranh',
	ENDED: 'Kết Thúc',
};

export function TopBar({ state, onOpenLobby, onSkip, onHome, onLeave }) {
	const [muted, setMuted] = useState(soundEngine.muted);
	const [volume, setVolume] = useState(soundEngine.volume);
	const phase = state?.phase || 'LOBBY';
	const inMatch = phase !== 'LOBBY' && Boolean(state?.self);
	const scouting = inMatch && state.self.scoutSeat !== state.self.seatIndex;
	const showSkip = inMatch && phase === 'PLANNING' && !state.self.eliminated;

	const pct =
		phase === 'CAROUSEL'
			? ((state?.phaseSec ?? 0) / (state?.carousel?.durationSec || 28)) * 100
			: phase === 'PLANNING'
				? ((state?.phaseSec ?? 0) / 35) * 100
				: phase === 'COMBAT'
					? ((state?.phaseSec ?? 0) / 40) * 100
					: 100;

	let skipLabel = 'Bỏ qua chờ';
	const skipDone = Boolean(state?.hasVotedSkip);
	if ((state?.livingHumans || 0) >= 2) {
		skipLabel = skipDone
			? `Đã sẵn sàng (${state.skipVotes}/${state.livingHumans})`
			: `Sẵn sàng đấu (${state.skipVotes}/${state.livingHumans})`;
	}

	const interest = state?.self
		? Math.min(state.self.maxInterest ?? 5, Math.floor((state.self.gold || 0) / 10))
		: 0;
	const winS = state?.self?.winStreak || 0;
	const lossS = state?.self?.lossStreak || 0;
	const streakN = Math.max(winS, lossS);
	const streakGold = calcStreakGold(streakN);

	return (
		<header className="topbar">
			<div className="topbar-left">
				<span className="brand">
					<SwordsIcon size={15} />
					Teamfight Craftic
				</span>
				<div className="stage-trapezoid">
					<span id="stageBadge" className="stage-label">
						{phase === 'LOBBY' ? 'LOBBY' : `VÒNG ${state?.stageLabel || ''}`}
					</span>
					<span id="phaseBadge" className="phase-label">
						{state?.paused ? 'TẠM DỪNG' : PHASE_NAMES[phase] || phase}
					</span>
					<div className="timer-wrap">
						<div
							id="timerBar"
							className="timer-bar"
							style={{ width: `${Math.max(0, Math.min(100, pct))}%` }}
						/>
					</div>
					<span id="timerText" className="timer-text">
						{phase === 'LOBBY' || !state ? '--' : `${state?.paused ? '⏸ ' : ''}${state.phaseSec}s`}
					</span>
				</div>
				{inMatch && state?.paused ? (
					<span id="pausedBanner" className="pill pill-paused" aria-live="polite">
						Tạm dừng{state.pausedBy ? ` bởi ${state.pausedBy}` : ''} · Gõ /resume để tiếp tục
					</span>
				) : null}
				{inMatch && state?.self ? (
					<span id="topPlayerStats" className="pill pill-stats">
						<span className="stat-hp">
							<HeartIcon size={13} /> {state.self.hp}
						</span>
						<span className="stat-sep">·</span>
						<span className="stat-gold">
							<CoinIcon size={13} /> {state.self.gold}g (+{interest})
						</span>
						<span className="stat-sep">·</span>
						<span className="stat-lv">
							<CrystalIcon size={13} /> Lv.{state.self.level} (
							{state.self.level >= 10 ? 'MAX' : `${state.self.xp}/${state.self.xpToNext} XP`})
						</span>
						<span className="stat-sep">·</span>
						<span className={`stat-streak${winS > 0 ? ' is-win' : lossS > 0 ? ' is-loss' : ''}`}>
							{lossS > 0 ? <DropIcon size={13} /> : <FlameIcon size={13} />}
							{winS > 0 ? `Thắng ${winS}` : lossS > 0 ? `Thua ${lossS}` : 'Chuỗi 0'}
							{streakGold > 0 ? ` (+${streakGold}g)` : ''}
						</span>
					</span>
				) : null}
				{inMatch && state?.self?.scoutingBy?.length > 0 ? (
					<span id="watcherBanner" className="pill pill-watcher" aria-live="polite">
						<EyeIcon size={13} /> Đang xem nhà bạn:{' '}
						<strong>{state.self.scoutingBy.map((v) => v.name).join(', ')}</strong>
					</span>
				) : null}
			</div>
			<div className="topbar-right">
				<div className="audio-ctrl" title="Âm thanh hiệu ứng (SFX)">
					<button
						type="button"
						className={`btn btn-secondary audio-mute-btn${muted ? ' is-muted' : ''}`}
						aria-label={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
						aria-pressed={muted}
						onClick={() => {
							const next = !muted;
							setMuted(next);
							soundEngine.setMuted(next);
							if (!next) {
								soundEngine.unlock();
								soundEngine.playUi('pickup');
							}
						}}
					>
						<VolumeIcon muted={muted} size={14} />
					</button>
					<input
						type="range"
						className="audio-vol-slider"
						min={0}
						max={100}
						value={muted ? 0 : Math.round(volume * 100)}
						aria-label="Âm lượng hiệu ứng"
						onChange={(e) => {
							const v = Number(e.target.value) / 100;
							setVolume(v);
							if (v > 0 && muted) {
								setMuted(false);
								soundEngine.setMuted(false);
							}
							soundEngine.setVolume(v);
						}}
					/>
				</div>
				<button id="btnLobby" className="btn btn-secondary" type="button" onClick={onOpenLobby}>
					Phòng Chờ
				</button>
				{showSkip && (
					<button id="btnSkip" className="btn btn-primary" type="button" onClick={onSkip}>
						{skipDone ? <CheckIcon size={13} /> : <BoltIcon size={13} />}
						{skipLabel}
					</button>
				)}
				{scouting && (
					<button id="btnHome" className="btn btn-warn" type="button" onClick={onHome}>
						<HomeIcon size={13} /> Về sân nhà
					</button>
				)}
				{inMatch && (
					<button id="btnLeave" className="btn btn-danger" type="button" onClick={onLeave}>
						Thoát trận
					</button>
				)}
			</div>
		</header>
	);
}
