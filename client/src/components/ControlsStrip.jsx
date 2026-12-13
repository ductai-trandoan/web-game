import React, { useEffect, useRef, useState } from 'react';
import {
	AnvilIcon,
	CheckIcon,
	CoinIcon,
	CrystalIcon,
	DropIcon,
	FlameIcon,
	HeartIcon,
	LockIcon,
	PinIcon,
	RefreshIcon,
	RemoverIcon,
	StarIcon,
	SwordsIcon,
} from './Icons.jsx';
import { calcStreakGold } from '../utils/unitStats.js';

export function ControlsStrip({
	state,
	byChamp,
	byOrigin,
	byClass,
	byItem,
	byRole = {},
	manifest,
	selectedItemIdx,
	draggingItemIdx,
	dropTargetItemIdx,
	overSellZone,
	sellBtnRef,
	shopGridRef,
	onBuyXp,
	onReroll,
	onToggleLock,
	onSellSelected,
	onBuyShop,
	onInspectShopDef,
	onHoverItem,
	onItemPointerDown,
	onItemKeyActivate,
	onShopPointerDown,
	suppressNextShopClickRef,
	removerMode,
	onRemoverToolClick,
	onOpenAnvil,
}) {
	const self = state?.self;
	const shop = self?.shop || [null, null, null, null, null];
	const shopCosts = self?.shopCosts || [];
	const items = self?.itemBench || [];
	const removersCount = (self?.removers ?? 0) + items.filter((id) => id === 'magnetic_remover').length;
	const pendingAnvils = self?.pendingAnvils || [];
	const interest = self ? Math.min(self.maxInterest ?? 5, Math.floor((self.gold || 0) / 10)) : 0;
	const maxInterest = self?.maxInterest ?? 5;
	const winS = self?.winStreak || 0;
	const lossS = self?.lossStreak || 0;
	const streakN = Math.max(winS, lossS);
	const streakGold = calcStreakGold(streakN);
	const xpToNext = self?.xpToNext || 0;
	const xpPct =
		self && self.level >= 10
			? 100
			: xpToNext > 0
				? Math.max(0, Math.min(100, (self.xp / xpToNext) * 100))
				: 0;
	const odds = self?.shopOdds || [100, 0, 0, 0, 0];

	const [goldPulsing, setGoldPulsing] = useState(false);
	const [rerolling, setRerolling] = useState(false);
	const prevGoldRef = useRef(self?.gold);

	useEffect(() => {
		if (self?.gold === undefined) {
			prevGoldRef.current = undefined;
			return;
		}
		if (prevGoldRef.current !== undefined && prevGoldRef.current !== self.gold) {
			setGoldPulsing(true);
			const t = setTimeout(() => setGoldPulsing(false), 300);
			prevGoldRef.current = self.gold;
			return () => clearTimeout(t);
		}
		prevGoldRef.current = self.gold;
	}, [self?.gold]);

	const ownedByChamp = {};
	if (self) {
		const scan = (u) => {
			if (!u) return;
			const cur = ownedByChamp[u.champId] || { total: 0, star1: 0, star2: 0, maxStar: 1 };
			cur.total++;
			if ((u.star || 1) === 1) cur.star1++;
			else if (u.star === 2) cur.star2++;
			cur.maxStar = Math.max(cur.maxStar, u.star || 1);
			ownedByChamp[u.champId] = cur;
		};
		for (const row of self.board || []) for (const u of row) scan(u);
		for (const u of self.bench || []) scan(u);
	}

	function isPinned(cid) {
		if (!self) return false;
		const def = byChamp[cid];
		if (!def) return false;
		if (self.pinnedOrigin && def.origins.includes(self.pinnedOrigin)) return true;
		if (self.pinnedClass && def.traitClass === self.pinnedClass) return true;
		return false;
	}

	function handleRerollClick() {
		setRerolling(true);
		setTimeout(() => setRerolling(false), 240);
		onReroll();
	}

	return (
		<div className="controls-strip">
			{pendingAnvils.length > 0 ? (
				<button id="btnOpenAnvil" type="button" className="anvil-banner-btn" onClick={onOpenAnvil}>
					<AnvilIcon size={15} />
					Đang có <strong>{pendingAnvils.length}</strong> {pendingAnvils[0]?.title || 'Đe Rèn Đồ'} — Mở để chọn
				</button>
			) : null}

			<div className="controls-top-row">
				{self ? (
					<div id="shopHudBar" className="shop-hud-bar">
						<div className="hud-gold-box">
							<span className={`hud-gold-num${goldPulsing ? ' is-pulsing' : ''}`}>
								<CoinIcon size={15} />
								{self.gold}g
							</span>
							<span className="hud-interest-pill">+{interest} lãi</span>
							<span className={`hud-streak-pill${winS > 0 ? ' is-win' : lossS > 0 ? ' is-loss' : ''}`}>
								{lossS > 0 ? <DropIcon size={12} /> : <FlameIcon size={12} />}
								{winS > 0 ? `Thắng ${winS}` : lossS > 0 ? `Thua ${lossS}` : '0'}
								{streakGold > 0 ? ` (+${streakGold}g)` : ''}
							</span>
							<span className="hud-slots-num">
								<SwordsIcon size={13} /> {self.usedSlots}/{self.maxTeamSize}
							</span>
						</div>

						<div className="hud-xp-box">
							<div className="hud-xp-top">
								<strong className="hud-lv-badge">Lv.{self.level}</strong>
								<span className="hud-xp-nums">
									{self.level >= 10 ? 'MAX' : `${self.xp}/${xpToNext} XP`}
								</span>
								<div className="hud-odds-row">
									{odds.map((pct, idx) => (
										<span key={idx} className={`hud-odd c${idx + 1}${pct === 0 ? ' is-zero' : ''}`}>
											{idx + 1}g:{pct}%
										</span>
									))}
								</div>
							</div>
							<div className="xp-bar-track" role="progressbar" aria-valuenow={Math.round(xpPct)} aria-valuemin={0} aria-valuemax={100} aria-label="Tiến độ kinh nghiệm">
								<div className="xp-bar-fill" style={{ width: `${xpPct}%` }} />
							</div>
						</div>
					</div>
				) : null}

				<div className="econ-group">
					<button
						id="btnXp"
						className="btn btn-info"
						type="button"
						disabled={!self || self.level >= 10 || self.gold < (self.xpCost ?? 4)}
						onClick={onBuyXp}
					>
						<CrystalIcon size={13} />
						Mua XP <span className="gold-tag">{self?.xpCost ?? 4}g</span>
					</button>
					<button
						id="btnReroll"
						className="btn btn-warn"
						type="button"
						disabled={!self || ((self.freeRerolls || 0) <= 0 && self.gold < 2)}
						onClick={handleRerollClick}
					>
						<RefreshIcon size={13} />
						Đổi{' '}
						<span id="rerollCost" className="gold-tag">
							{self?.freeRerolls > 0 ? `×${self.freeRerolls}` : '2g'}
						</span>
					</button>
					<button id="btnLock" className="btn btn-secondary" type="button" onClick={onToggleLock}>
						<LockIcon locked={Boolean(self?.shopLocked)} size={13} />
						{self?.shopLocked ? 'Mở' : 'Khóa'}
					</button>
					<button
						id="btnSellHint"
						ref={sellBtnRef}
						className={`btn btn-danger-outline${overSellZone ? ' sell-zone-active' : ''}`}
						type="button"
						data-sell-zone="true"
						onClick={onSellSelected}
					>
						<CoinIcon size={13} />
						Bán [E]
					</button>
				</div>
			</div>

			<div
				id="shopGrid"
				ref={shopGridRef}
				className={`shop-grid${overSellZone ? ' sell-zone-active' : ''}${rerolling ? ' is-rerolling' : ''}`}
				data-sell-zone="true"
			>
				{shop.map((cid, i) => {
					const def = cid ? byChamp[cid] : null;
					if (!def) {
						return (
							<div key={i} className="shop-card empty">
								<span className="muted">{self ? 'Đã mua' : `Ô ${i + 1}`}</span>
							</div>
						);
					}
					const pinned = isPinned(cid);
					const owned = ownedByChamp[cid] || { total: 0, star1: 0, star2: 0 };
					const cost = shopCosts[i] ?? def.cost;
					const willStar3 = owned.star2 >= 2 && owned.star1 >= 2;
					const willStar2 = !willStar3 && owned.star1 >= 2;
					const hasCopy = owned.total > 0;
					const unaffordable = Boolean(self && (self.gold || 0) < cost);
					const origNames = def.origins.map((o) => byOrigin[o]?.displayName || o).join(' · ');
					const clsName = byClass[def.traitClass]?.displayName || def.traitClass;
					const mobSrc = manifest.mobs?.[cid] || '';

					return (
						<div
							key={`${i}_${cid}`}
							data-cost={cost}
							data-shop-slot={i}
							data-champ-id={cid}
							className={`shop-card${pinned ? ' pinned' : ''}${
								willStar3 ? ' upgrade-3' : willStar2 ? ' upgrade-2' : hasCopy ? ' owned' : ''
							}${unaffordable ? ' unaffordable' : ''}`}
							onMouseEnter={() => onInspectShopDef({ ...def, effectiveCost: cost })}
							onMouseLeave={() => onInspectShopDef(null, def.id)}
							onPointerDown={(e) => onShopPointerDown(e, i, cid, mobSrc)}
							onClick={() => {
								if (suppressNextShopClickRef.current) return;
								onBuyShop(i);
							}}
						>
							<button
								type="button"
								className="shop-info-btn"
								aria-label={`Xem chi tiết ${def.displayName}`}
								onClick={(ev) => {
									ev.stopPropagation();
									onInspectShopDef({ ...def, effectiveCost: cost });
								}}
							>
								?
							</button>
							{mobSrc ? <img className="pixel-art shop-portrait" src={mobSrc} alt={def.displayName} /> : null}
							<div className="shop-info">
								{willStar3 ? (
									<div className="shop-owned-tag star3">
										<StarIcon size={11} /> LÊN 3★ (Có ×{owned.total})
									</div>
								) : willStar2 ? (
									<div className="shop-owned-tag star2">
										<StarIcon size={11} /> LÊN 2★ (Có ×{owned.total})
									</div>
								) : hasCopy ? (
									<div className="shop-owned-tag">
										<CheckIcon size={11} /> Đang có ×{owned.total}
									</div>
								) : null}
								<div className="shop-traits shop-origin-line">{origNames}</div>
								<div className="shop-traits shop-class-line">{clsName}</div>
								<div className="shop-skill-line">{def.skillName}</div>
							</div>
							<div className="shop-head-bar">
								<span className="shop-name">
									{pinned ? <PinIcon size={11} /> : null} {def.displayName}
								</span>
								<span className="shop-cost">
									<CoinIcon size={11} /> {cost}g
								</span>
							</div>
						</div>
					);
				})}
			</div>

			<div className="items-section">
				<div className="items-header">
					<span>
						Kho Đồ <span className="muted">(Kéo lên tướng để lắp/ghép · Kéo 2 mảnh để ghép/rèn)</span>
					</span>
					<button
						id="btnRemoverTool"
						type="button"
						className={`btn-mini remover-tool-btn${removerMode ? ' active' : ''}`}
						aria-pressed={removerMode}
						onClick={onRemoverToolClick}
					>
						<RemoverIcon size={12} />
						Kìm Tháo Đồ: <strong>×{removersCount}</strong>
						{removerMode ? ' (Chọn tướng)' : ''}
					</button>
				</div>
				<div id="itemBench" className="item-bench">
					{items.length === 0 ? (
						<span className="muted">Chưa có trang bị trong kho</span>
					) : (
						items.map((id, idx) => {
							const def = byItem[id];
							const info = manifest.items?.[id];
							const cls = [
								'item-slot',
								info?.glint ? 'glint' : '',
								selectedItemIdx === idx ? 'selected' : '',
								draggingItemIdx === idx ? 'dragging-source' : '',
								dropTargetItemIdx === idx ? 'drop-target' : '',
							]
								.filter(Boolean)
								.join(' ');
							return (
								<div
									key={`${idx}_${id}`}
									className={cls}
									role="button"
									tabIndex={0}
									data-item-idx={idx}
									data-item-id={id}
									aria-label={def?.displayName || id}
									onMouseEnter={() => onHoverItem(id)}
									onMouseLeave={() => onHoverItem(null, id)}
									onPointerDown={(e) => onItemPointerDown(e, idx, id, info?.src || '')}
									onKeyDown={(e) => {
										if (e.key === 'Enter' || e.key === ' ') {
											e.preventDefault();
											onItemKeyActivate(idx, id);
										}
									}}
								>
									{info?.src ? (
										<img className="pixel-art" src={info.src} alt={def?.displayName || id} />
									) : (
										<span>{(def?.displayName || id).slice(0, 4)}</span>
									)}
								</div>
							);
						})
					)}
				</div>
			</div>
		</div>
	);
}
