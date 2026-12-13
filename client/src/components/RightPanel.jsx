import React, { useState } from 'react';
import {
	BoltIcon,
	CheckIcon,
	CloseIcon,
	CoinIcon,
	CrystalIcon,
	DropIcon,
	EyeIcon,
	FlameIcon,
	HeartIcon,
	RefreshIcon,
	RemoverIcon,
	ShieldIcon,
	SparkIcon,
	SwordsIcon,
	TargetIcon,
} from './Icons.jsx';
import { getRoleMeta } from '../constants/roles.js';
import { computeAccurateUnitStats, getEffectiveChampDef } from '../utils/unitStats.js';

const ALPHA_SKILL_BONUS = {
	cow: 'Hồi máu kỹ năng +25%.',
	chicken: 'Kỹ năng cộng thêm +25% AD và +10% Tốc Đánh cho hào quang.',
	sheep: 'Lá chắn kỹ năng +20% và đòn cường hóa gây thêm +25% ST phép.',
	wolf: 'Cứ mỗi 2 lần tung chiêu (thay vì 3) kích hoạt quét AOE & hồi máu +30%.',
	ocelot: 'Sát thương Chảy Máu từ đòn đánh tăng +30%.',
	rabbit: 'Kỹ năng cường hóa 4 đòn đánh (thay vì 3).',
	armadillo: 'Giảm 35% sát thương nhận (thay vì 20%) và vụ nổ cuối +35% ST.',
	turtle: 'Tăng +65 Giáp/KP (thay vì +50) và hồi máu kỹ năng +25%.',
	camel: 'Sát thương kỹ năng +25% và giậm choáng mỗi 2 lần tung chiêu (thay vì 3).',
	panda: 'Lá chắn & sát thương kỹ năng +25%.',
	tiger: 'Sát thương chém kỹ năng tăng +25%.',
	lion: 'Lá chắn, cú đập và sóng xung kích tăng +25%.',
	mammoth: 'Sát thương phép nội tại & vụ nổ Giai Đoạn 2 tăng +25%.',
};

const ITEM_CAT_LABELS = {
	COMPONENT: 'Mảnh trang bị',
	COMPLETED: 'Trang bị hoàn chỉnh',
	EMBLEM: 'Ấn Tộc / Hệ',
	ARTIFACT: 'Cổ vật (Artifact)',
	GOLDEN_SWINE: 'Báu vật Hoàng Kim',
	TACTICIAN: 'Vương miện Chiến Thuật Gia',
	CONSUMABLE: 'Vật phẩm tiêu hao',
};

function formatKillStackInfo(hoveredUnit) {
	if (!hoveredUnit) return null;
	const id = hoveredUnit.champId;
	const apStacks = hoveredUnit.permanentApStacks || 0;
	const adStacks = hoveredUnit.permanentAdStacks || 0;
	const ratStacks = hoveredUnit.ratKillStacks || 0;
	if (id === 'cod') {
		return `Tích lũy hạ gục vĩnh viễn: ${adStacks} lần (+${adStacks}% AD)`;
	}
	if (id === 'glare') {
		return `Tích lũy hạ gục vĩnh viễn: ${apStacks} lần (+${apStacks}% AP)`;
	}
	if (id === 'komodo_dragon') {
		return `Tích lũy hạ gục vĩnh viễn: ${apStacks} lần (+${Math.round(apStacks * 1.5)}% AP sau nội tại)`;
	}
	if (id === 'rat') {
		const pct = Number((ratStacks * 1.5).toFixed(1));
		return `Tích lũy hạ gục vĩnh viễn: ${ratStacks} lần (+${pct}% AD)`;
	}
	if (id === 'vulture') {
		const emp = hoveredUnit.vultureEmpowerLeft || 0;
		return hoveredUnit.isCombat
			? `Cường hóa hạ gục trong trận: còn ${emp} đòn đánh (+125% AS)`
			: 'Hạ gục trong giao tranh cường hóa thêm +1 đòn đánh';
	}
	return null;
}

function formatDynamicSkillDesc(hoveredUnit, rawText) {
	if (!rawText || !hoveredUnit) return rawText || '';
	if (hoveredUnit.champId === 'cod') {
		const s = hoveredUnit.permanentAdStacks || 0;
		return rawText.replace(/\(\+0% AD\)/g, `(+${s}% AD)`);
	}
	if (hoveredUnit.champId === 'glare') {
		const s = hoveredUnit.permanentApStacks || 0;
		return rawText.replace(/\(\+0%\)/g, `(+${s}%)`);
	}
	if (hoveredUnit.champId === 'komodo_dragon') {
		const s = hoveredUnit.permanentApStacks || 0;
		return rawText.replace(/\(\+0%\)/g, `(+${Math.round(s * 1.5)}% · ${s} hạ gục)`);
	}
	if (hoveredUnit.champId === 'rat') {
		const s = hoveredUnit.ratKillStacks || 0;
		const pct = Number((s * 1.5).toFixed(1));
		return rawText.replace(/\(0 cộng dồn\)/g, `(${s} cộng dồn · +${pct}% AD)`);
	}
	return rawText;
}

function formatItemStats(it) {
	if (!it) return [];
	const stats = [];
	if (it.hp) stats.push(`+${it.hp} HP`);
	if (it.ad) stats.push(`+${it.ad}% AD`);
	if (it.ap) stats.push(`+${it.ap}% AP`);
	if (it.as) stats.push(`+${it.as}% AS`);
	if (it.armor) stats.push(`+${it.armor} Giáp`);
	if (it.mr) stats.push(`+${it.mr} Kháng phép`);
	if (it.crit) stats.push(`+${it.crit}% Chí mạng`);
	if (it.manaRegen) stats.push(`+${it.manaRegen} NL/s`);
	if (it.omnivamp) stats.push(`+${it.omnivamp}% Hút máu`);
	if (it.dmgAmp) stats.push(`+${it.dmgAmp}% Khuếch đại ST`);
	if (it.durability) stats.push(`+${it.durability}% Chống chịu`);
	return stats;
}

export function RightPanel({
	state,
	byChamp,
	byOrigin,
	byClass,
	byItem,
	byAugment = {},
	byRole = {},
	itemsList = [],
	manifest,
	costColors,
	hoveredTrait,
	hoveredItemId,
	hoveredUnit,
	hoveredShopDef,
	onClearInspect,
	onUseRemover,
	onScout,
}) {
	const standings = state?.standings || [];
	const combat = state?.combat;
	const [inspectedAug, setInspectedAug] = useState(null);
	const [meterMetric, setMeterMetric] = useState('damageDealt'); // damageDealt | damageTaken | healingDone
	const [meterSide, setMeterSide] = useState('home'); // home | away

	const AUG_TIER_LABELS = {
		SILVER: 'Bạc',
		GOLD: 'Vàng',
		PRISMATIC: 'Kim Cương',
	};

	function renderInspectorBody() {
		if (hoveredTrait) {
			const t = hoveredTrait;
			const src = manifest.traits?.[t.key];
			const ownedIds = new Set();
			if (state?.self?.board) {
				for (const row of state.self.board) {
					for (const u of row) if (u) ownedIds.add(u.champId);
				}
			}
			if (state?.self?.bench) {
				for (const u of state.self.bench) if (u) ownedIds.add(u.champId);
			}
			const traitChamps = Object.values(byChamp)
				.filter(
					(c) =>
						c &&
						c.id !== 'ocean_coral' &&
						c.id !== 'iron_golem' &&
						(t.isOrigin ? (c.origins || []).includes(t.key) : c.traitClass === t.key)
				)
				.sort((a, b) => a.cost - b.cost || a.displayName.localeCompare(b.displayName));

			return (
				<>
					<div className="inspector-head">
						{src ? (
							<img
								className="pixel-art inspector-portrait"
								style={{ borderColor: t.tier > 0 ? '#f5c451' : '#2a3a54' }}
								src={src}
								alt=""
							/>
						) : null}
						<div>
							<div>
								<strong style={{ color: t.tier > 0 ? '#f5c451' : '#e6edf7' }}>
									{t.def.displayName}
								</strong>{' '}
								({t.count})
							</div>
							<div className="muted">
								{t.isOrigin ? 'Tộc' : 'Hệ'} · Mốc:{' '}
								{(t.def.breakpoints || []).map((bp, i) => (
									<React.Fragment key={bp}>
										{i > 0 ? ' / ' : ''}
										{t.count >= bp ? <strong style={{ color: '#f5c451' }}>{bp}</strong> : bp}
									</React.Fragment>
								))}
							</div>
						</div>
					</div>
					<div style={{ fontSize: '11.5px', lineHeight: 1.45 }}>{t.def.description || ''}</div>
					{traitChamps.length > 0 ? (
						<div className="trait-champs-section">
							<div className="trait-champs-title">
								Tướng thuộc {t.isOrigin ? 'Tộc' : 'Hệ'} ({traitChamps.length}):
							</div>
							<div className="trait-champs-list">
								{traitChamps.map((c) => {
									const cSrc = manifest.mobs?.[c.id];
									const isOwned = ownedIds.has(c.id);
									return (
										<span
											key={c.id}
											data-cost={c.cost}
											className={`trait-champ-chip${isOwned ? ' is-owned' : ''}`}
										>
											{cSrc ? <img className="pixel-art" src={cSrc} alt="" /> : null}
											<span className="trait-champ-name">{c.displayName}</span>
											<span className="trait-champ-cost">{c.cost}g</span>
											{isOwned ? <span className="trait-champ-own"><CheckIcon size={11} /></span> : null}
										</span>
									);
								})}
							</div>
						</div>
					) : null}
					<div className="muted" style={{ marginTop: 4 }}>
						Click để Ghim &amp; đánh dấu tướng trên sân/shop
					</div>
				</>
			);
		}

		if (hoveredItemId && byItem[hoveredItemId]) {
			const it = byItem[hoveredItemId];
			const src = manifest.items?.[hoveredItemId]?.src;
			const stats = formatItemStats(it);
			const recipeNames = Array.isArray(it.recipe)
				? it.recipe.map((rid) => byItem[rid]?.displayName || rid).join(' + ')
				: '';

			const benchIds = state?.self?.itemBench || [];
			const benchCounts = {};
			for (const bid of benchIds) benchCounts[bid] = (benchCounts[bid] || 0) + 1;

			const possibleRecipes = itemsList
				.filter((cand) => Array.isArray(cand.recipe) && cand.recipe.includes(hoveredItemId))
				.map((cand) => {
					const otherId = cand.recipe[0] === hoveredItemId ? cand.recipe[1] : cand.recipe[0];
					const canCraft =
						otherId === hoveredItemId
							? (benchCounts[otherId] || 0) >= 2
							: (benchCounts[otherId] || 0) >= 1;
					return { result: cand, otherId, canCraft };
				})
				.sort((a, b) => Number(b.canCraft) - Number(a.canCraft));

			return (
				<>
					<div className="inspector-head">
						{src ? <img className="pixel-art inspector-portrait" src={src} alt="" /> : null}
						<div>
							<div>
								<strong style={{ color: '#f5c451' }}>{it.displayName}</strong>
							</div>
							<div className="muted">{ITEM_CAT_LABELS[it.category] || it.category}</div>
						</div>
					</div>
					<div>{stats.join(' · ') || 'Vật phẩm hiệu ứng đặc biệt'}</div>
					{recipeNames ? (
						<div className="muted" style={{ marginTop: 3 }}>
							Ghép từ: <strong>{recipeNames}</strong>
						</div>
					) : null}
					{it.passive ? <div className="inspector-item-desc">{it.passive}</div> : null}
					{hoveredItemId === 'alpha_mark' ? (() => {
						const ownedUnits = [];
						for (const row of state?.self?.board || []) {
							for (const u of row || []) if (u) ownedUnits.push(u);
						}
						for (const u of state?.self?.bench || []) if (u) ownedUnits.push(u);
						const currentAlpha = ownedUnits.find((u) => u.isAlphaWildlife);
						const wildCount = state?.self?.traits?.originCounts?.WILDLIFE || 0;
						const ownedWildIds = [...new Set(
							ownedUnits
								.filter((u) => {
									const d = byChamp[u.champId];
									return (d?.origins || []).includes('WILDLIFE') || (u.itemIds || []).some((id) => byItem[id]?.emblemOrigin === 'WILDLIFE');
								})
								.map((u) => u.champId)
						)];
						const previewIds = ownedWildIds.length > 0 ? ownedWildIds : Object.keys(ALPHA_SKILL_BONUS);
						return (
							<div className="inspector-alpha-box">
								<div className="inspector-alpha-title">
									★ Tác dụng Dấu Ấn Đầu Đàn (Buff — không chiếm ô đồ)
								</div>
								<div>• Buff chung: <strong>+15% Khuếch Đại ST</strong> &amp; <strong>+1.5 Năng Lượng/giây</strong>.</div>
								<div>• Dùng lên tướng ĐVHD để gắn buff, dấu ấn <strong>tự hoàn trả lại Kho</strong> (chỉ 1 tướng giữ cùng lúc).</div>
								<div>
									• Trạng thái:{' '}
									{wildCount < 3 ? (
										<span style={{ color: '#fb7185' }}>Cần mốc 3 ĐVHD (hiện có {wildCount})</span>
									) : currentAlpha ? (
										<strong style={{ color: '#fde68a' }}>
											Đang phong: {byChamp[currentAlpha.champId]?.displayName || currentAlpha.champId}
										</strong>
									) : (
										<span className="muted">Chưa chọn tướng Đầu Đàn — hãy kéo vào 1 tướng ĐVHD</span>
									)}
								</div>
								<div style={{ marginTop: 4, fontWeight: 700, color: '#fde68a' }}>
									{ownedWildIds.length > 0 ? 'Cường hóa riêng ĐVHD đang có:' : 'Cường hóa kỹ năng riêng theo tướng:'}
								</div>
								{previewIds.map((cid) => (
									<div key={cid} className="muted" style={{ fontSize: 11.5 }}>
										<strong style={{ color: 'var(--text-bright)' }}>{byChamp[cid]?.displayName || cid}:</strong>{' '}
										{ALPHA_SKILL_BONUS[cid] || 'Nhận +15% Khuếch Đại ST & +1.5 NL/giây.'}
									</div>
								))}
							</div>
						);
					})() : null}
					{possibleRecipes.length > 0 ? (
						<div className="inspector-recipes-section">
							<div className="inspector-recipes-title">Có thể ghép thành ({possibleRecipes.length}):</div>
							<div className="inspector-recipes-list">
								{possibleRecipes.map(({ result, otherId, canCraft }) => {
									const otherDef = byItem[otherId];
									const otherSrc = manifest.items?.[otherId]?.src;
									const resSrc = manifest.items?.[result.id]?.src;
									const resStats = formatItemStats(result);
									return (
										<div
											key={result.id}
											className={`inspector-recipe-row${canCraft ? ' can-craft' : ''}`}
										>
											<div className="recipe-top">
												<span className="recipe-pair">
													<span>+</span>
													{otherSrc ? <img className="pixel-art" src={otherSrc} alt="" /> : null}
													<span>{otherDef?.displayName || otherId}</span>
													<span>→</span>
													{resSrc ? <img className="pixel-art" src={resSrc} alt="" /> : null}
													<strong style={{ color: '#f5c451' }}>{result.displayName}</strong>
												</span>
												{canCraft ? <span className="recipe-badge">✓ Có sẵn</span> : null}
											</div>
											<div className="recipe-effect">
												{resStats.length > 0 ? (
													<span style={{ color: '#93c5fd' }}>{resStats.join(' · ')} — </span>
												) : null}
												<span>{result.passive || ''}</span>
											</div>
										</div>
									);
								})}
							</div>
						</div>
					) : null}
				</>
			);
		}

		if (hoveredUnit && byChamp[hoveredUnit.champId]) {
			const baseDef = byChamp[hoveredUnit.champId];
			const acc = computeAccurateUnitStats(hoveredUnit, baseDef, byItem, byRole);
			const origs = (acc.origins || baseDef.origins).map((o) => byOrigin[o]?.displayName || o).join(', ');
			const cls = byClass[acc.traitClass]?.displayName || acc.traitClass;
			const roleMeta = getRoleMeta(byRole, acc.roleKey);
			const src = manifest.mobs?.[hoveredUnit.champId];
			const items = hoveredUnit.itemIds || [];
			const star = hoveredUnit.star || 1;
			const rawSkillText = baseDef.skillDescByStar?.[String(star)] || baseDef.skillDesc || '';
			const skillText = formatDynamicSkillDesc(hoveredUnit, rawSkillText);
			const stackSummary = formatKillStackInfo(hoveredUnit);

			const isCombat = Boolean(hoveredUnit.isCombat);
			const combatTarget =
				isCombat && hoveredUnit.currentTargetId
					? [...(state?.combat?.homeUnits || []), ...(state?.combat?.awayUnits || [])].find(
							(u) => u.id === hoveredUnit.currentTargetId
						)
					: null;

			const {
				effectiveCost,
				maxHp,
				hp,
				shield,
				maxMana,
				mana,
				ad,
				ap,
				as,
				armor,
				mr,
				critChance,
				critDamage,
				omnivamp,
				damageAmp,
				durability,
				manaRegen,
				range,
				isBreezeForm,
				zombieNautilusForm,
				frogVariant,
			} = acc;

			const hpPct = maxHp > 0 ? Math.max(0, Math.min(100, (hp / maxHp) * 100)) : 100;
			const shieldPct = maxHp > 0 && shield > 0 ? Math.min(100 - hpPct, (shield / maxHp) * 100) : 0;
			const manaPct = maxMana > 0 ? Math.max(0, Math.min(100, (mana / maxMana) * 100)) : 0;
			const carouselClaimed =
				hoveredUnit.isCarousel &&
				hoveredUnit.claimedBySeat !== null &&
				hoveredUnit.claimedBySeat !== undefined &&
				hoveredUnit.claimedBySeat >= 0;

			const formTag =
				hoveredUnit.champId === 'blaze_breeze'
					? isBreezeForm
						? 'Dạng Breeze (Hàng đầu)'
						: 'Dạng Blaze (Hàng sau)'
					: hoveredUnit.champId === 'nautilus' && zombieNautilusForm
						? 'Dạng Xác Sống'
						: hoveredUnit.champId === 'frog'
							? frogVariant === 'warm'
								? 'Ếch Nhiệt Đới'
								: frogVariant === 'cold'
									? 'Ếch Băng Giá'
									: 'Ếch Ôn Hòa'
							: null;

			const def = baseDef;

			return (
				<>
					<div className="inspector-head" style={{ justifyContent: 'space-between' }}>
						<div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
							{src ? (
								<img
									className="pixel-art inspector-portrait"
									style={{ borderColor: costColors[effectiveCost] || costColors[def.cost] }}
									src={src}
									alt=""
								/>
							) : null}
							<div style={{ minWidth: 0 }}>
								<div>
									<strong style={{ color: costColors[effectiveCost] || costColors[def.cost] }}>
										{def.displayName} {'★'.repeat(star)}
									</strong>{' '}
									({effectiveCost}g)
								</div>
								<div className="muted">
									{origs} · {cls}
								</div>
								<div className="inspector-role-row">
									<span className="role-badge" style={{ borderColor: roleMeta.color, color: roleMeta.color }}>
										{roleMeta.shortLabel} · {roleMeta.dmgLabel}
									</span>
									{formTag ? <span className="live-pill form-tag">{formTag}</span> : null}
									<span className="muted">{roleMeta.passive}</span>
								</div>
							</div>
						</div>
						<div className="inspector-badges">
							{hoveredUnit.isAlphaWildlife ? (
								<span className="live-pill alpha" title="Đầu Đàn Động Vật Hoang Dã">
									★ ĐẦU ĐÀN
								</span>
							) : null}
							{carouselClaimed ? (
								<span className="live-pill">
									<CheckIcon size={11} /> {hoveredUnit.claimedByName || 'Đã lấy'}
								</span>
							) : null}
							{hoveredUnit.isPinned && onClearInspect ? (
								<button
									type="button"
									className="btn-mini"
									aria-label="Đóng soi chi tiết"
									onClick={onClearInspect}
								>
									<CloseIcon size={11} />
								</button>
							) : null}
						</div>
					</div>

					<div className="inspector-bars">
						<div className="live-bar-row">
							<span className="live-bar-label">
								<HeartIcon size={12} /> {hp}/{maxHp}
								{shield > 0 ? <strong style={{ color: 'var(--gold-bright)' }}> (+{shield})</strong> : null}
							</span>
							<div className="live-bar-track is-segmented">
								<div
									className={`live-bar-hp${hoveredUnit.isHome === false ? ' enemy' : ''}`}
									style={{ width: `${hpPct}%` }}
								/>
								{shieldPct > 0 ? <div className="live-bar-shield" style={{ width: `${shieldPct}%` }} /> : null}
							</div>
						</div>
						{maxMana > 0 ? (
							<div className="live-bar-row">
								<span className="live-bar-label">
									<CrystalIcon size={12} /> {mana}/{maxMana}
								</span>
								<div className="live-bar-track">
									<div className="live-bar-mana" style={{ width: `${manaPct}%` }} />
								</div>
							</div>
						) : null}
					</div>

					<div className="inspector-stats-grid">
						<span><SwordsIcon size={12} /> AD: <strong>{ad}</strong></span>
						<span><SparkIcon size={12} /> AP: <strong>{ap}%</strong></span>
						<span><BoltIcon size={12} /> AS: <strong>{as}</strong></span>
						<span><ShieldIcon size={12} /> Giáp: <strong>{armor}</strong></span>
						<span>KP: <strong>{mr}</strong></span>
						<span><TargetIcon size={12} /> Tầm: <strong>{range}</strong></span>
						<span>CM: <strong>{critChance}%</strong></span>
						<span>STCM: <strong>{critDamage}%</strong></span>
						{omnivamp > 0 ? <span>Hút máu: <strong>{omnivamp}%</strong></span> : null}
						{damageAmp > 0 ? <span>KĐST: <strong>+{damageAmp}%</strong></span> : null}
						{durability > 0 ? <span>Chống chịu: <strong>{durability}%</strong></span> : null}
						{manaRegen > 0 ? <span>NL/s: <strong>+{manaRegen}</strong></span> : null}
						{hoveredUnit.manaLocked ? (
							<span style={{ color: '#f59e0b' }}>
								Khóa mana{hoveredUnit.storedManaRegen > 0 ? ` (trữ +${hoveredUnit.storedManaRegen})` : ''}
							</span>
						) : null}
						{hoveredUnit.stunned ? <span style={{ color: 'var(--teal)' }}>Đang choáng</span> : null}
						{combatTarget ? <span style={{ color: 'var(--hp-enemy-bright, #fb7185)' }}>Đang nhắm: {combatTarget.name}</span> : null}
					</div>
					{hoveredUnit.statusFlags && Object.values(hoveredUnit.statusFlags).some(Boolean) ? (
						<div className="inspector-status-row">
							{hoveredUnit.statusFlags.stun ? <span className="status-tag stun">Choáng</span> : null}
							{hoveredUnit.statusFlags.burn ? <span className="status-tag burn">Thiêu Đốt</span> : null}
							{hoveredUnit.statusFlags.wound ? <span className="status-tag wound">Vết Thương Sâu</span> : null}
							{hoveredUnit.statusFlags.sunder ? <span className="status-tag sunder">Phá Giáp</span> : null}
							{hoveredUnit.statusFlags.shred ? <span className="status-tag shred">Giảm KP</span> : null}
							{hoveredUnit.statusFlags.chill ? <span className="status-tag chill">Làm Lạnh</span> : null}
							{hoveredUnit.statusFlags.dazzle ? <span className="status-tag dazzle">Lóa Mắt</span> : null}
						</div>
					) : null}

					{isCombat ? (
						<div className="inspector-combat-row">
							<span><SwordsIcon size={12} /> Gây ST: <strong>{hoveredUnit.damageDealt || 0}</strong></span>
							<span><ShieldIcon size={12} /> Chịu: <strong>{hoveredUnit.damageTaken || 0}</strong></span>
							<span><HeartIcon size={12} /> Hồi: <strong>{hoveredUnit.healingDone || 0}</strong></span>
							<span><SparkIcon size={12} /> Chiêu: <strong>{hoveredUnit.castCount || 0}</strong></span>
						</div>
					) : null}

					<div>
						Chiêu: <strong style={{ color: 'var(--teal)' }}>{def.skillName}</strong>
					</div>
					{hoveredUnit.isAlphaWildlife ? (
						<div className="inspector-alpha-box">
							<div className="inspector-alpha-title">★ Buff Đầu Đàn (Không tốn ô trang bị)</div>
							<div>+15% Khuếch Đại ST · +1.5 Năng Lượng/giây</div>
							<div>{ALPHA_SKILL_BONUS[hoveredUnit.champId] || 'Cường hóa toàn diện từ Dấu Ấn Đầu Đàn.'}</div>
						</div>
					) : (def.origins || []).includes('WILDLIFE') || items.some((id) => byItem[id]?.emblemOrigin === 'WILDLIFE') ? (
						<div className="muted" style={{ fontSize: 11.5, marginTop: 3 }}>
							Nếu phong Đầu Đàn: +15% KĐST, +1.5 NL/s — {ALPHA_SKILL_BONUS[hoveredUnit.champId] || 'áp dụng buff ĐVHD.'}
						</div>
					) : null}
					{stackSummary ? <div className="inspector-stack-pill">{stackSummary}</div> : null}
					{skillText ? <div className="inspector-skill-desc">{skillText}</div> : null}
					{items.length === 0 ? (
						<div className="muted" style={{ marginTop: 4 }}>
							Trang bị: Chưa có
						</div>
					) : (
						<div className="inspector-items-list">
							{items.map((id, idx) => {
								const itDef = byItem[id];
								const itSrc = manifest.items?.[id]?.src;
								const itStats = formatItemStats(itDef);
								return (
									<div key={`${idx}_${id}`} className="inspector-item-detail">
										<div className="inspector-item-title">
											{itSrc ? <img className="pixel-art" src={itSrc} alt="" /> : null}
											<strong style={{ color: 'var(--gold-bright)' }}>{itDef?.displayName || id}</strong>
											{itStats.length > 0 ? (
												<span className="muted">({itStats.join(', ')})</span>
											) : null}
										</div>
										{itDef?.passive ? (
											<div className="inspector-item-passive">{itDef.passive}</div>
										) : null}
									</div>
								);
							})}
							{!isCombat &&
							!hoveredUnit.isCarousel &&
							hoveredUnit.uid &&
							state?.phase === 'PLANNING' &&
							state?.self?.scoutSeat === state?.self?.seatIndex &&
							((state.self.removers ?? 0) > 0 || (state.self.itemBench || []).includes('magnetic_remover')) &&
							onUseRemover ? (
								<button
									type="button"
									className="btn btn-secondary remover-inline-btn"
									onClick={() => onUseRemover(hoveredUnit.uid)}
								>
									<RemoverIcon size={13} /> Gỡ toàn bộ trang bị ({state.self.removers ?? 0} Kìm)
								</button>
							) : null}
						</div>
					)}
				</>
			);
		}

		if (hoveredShopDef) {
			const d = getEffectiveChampDef(hoveredShopDef, hoveredShopDef);
			const shopStats = computeAccurateUnitStats(
				{ champId: d.id, star: 1, effectiveCost: d.cost, itemIds: [] },
				hoveredShopDef,
				byItem,
				byRole
			);
			const origs = d.origins.map((o) => byOrigin[o]?.displayName || o).join(', ');
			const cls = byClass[d.traitClass]?.displayName || d.traitClass;
			const roleMeta = getRoleMeta(byRole, d.role);
			const src = manifest.mobs?.[d.id];
			const desc1 = d.skillDescByStar?.['1'] || d.skillDesc || '';
			return (
				<>
					<div className="inspector-head">
						{src ? (
							<img
								className="pixel-art inspector-portrait"
								style={{ borderColor: costColors[d.cost] }}
								src={src}
								alt=""
							/>
						) : null}
						<div>
							<div>
								<strong style={{ color: costColors[d.cost] }}>{d.displayName}</strong> ({d.cost}g)
							</div>
							<div className="muted">
								{origs} · {cls}
							</div>
							<div className="inspector-role-row">
								<span className="role-badge" style={{ borderColor: roleMeta.color, color: roleMeta.color }}>
									{roleMeta.shortLabel} · {roleMeta.dmgLabel}
								</span>
								<span className="muted">{roleMeta.passive}</span>
							</div>
						</div>
					</div>
					<div className="inspector-stats-grid">
						<span><HeartIcon size={12} /> HP: <strong>{shopStats?.maxHp ?? d.hp}</strong></span>
						<span><SwordsIcon size={12} /> AD: <strong>{shopStats?.ad ?? d.ad}</strong></span>
						<span><BoltIcon size={12} /> AS: <strong>{shopStats?.as ?? d.as}</strong></span>
						<span><ShieldIcon size={12} /> Giáp: <strong>{shopStats?.armor ?? d.armor}</strong></span>
						<span>KP: <strong>{shopStats?.mr ?? d.mr}</strong></span>
						<span><CrystalIcon size={12} /> NL: <strong>{d.startMana}/{d.maxMana}</strong></span>
						<span><TargetIcon size={12} /> Tầm: <strong>{d.range}</strong></span>
						<span>CM: <strong>25% / 140%</strong></span>
					</div>
					<div style={{ marginTop: 4 }}>
						Chiêu: <strong style={{ color: '#38bdf8' }}>{d.skillName}</strong>
					</div>
					{desc1 ? <div className="inspector-skill-desc">{desc1}</div> : null}
				</>
			);
		}

		if (inspectedAug) {
			const aug = byAugment[inspectedAug.id];
			if (aug) {
				return (
					<>
						<div className="inspector-head">
							<SparkIcon size={16} />
							<div>
								<div>
									<strong style={{ color: 'var(--gold-bright)' }}>{aug.name}</strong>{' '}
									<span className={`aug-tier-tag ${aug.tier}`}>{AUG_TIER_LABELS[aug.tier] || aug.tier}</span>
								</div>
								<div className="muted">Lõi của {inspectedAug.ownerName}</div>
							</div>
						</div>
						<div style={{ fontSize: '12px', lineHeight: 1.45 }}>{aug.description}</div>
					</>
				);
			}
		}

		const viewAugs = state?.viewArena?.chosenAugments || state?.self?.chosenAugments || [];
		const viewOwnerName = state?.viewArena?.name || state?.self?.name;
		if (state?.phase && state.phase !== 'LOBBY' && viewOwnerName) {
			return (
				<div className="inspector-aug-overview">
					<div className="inspector-aug-title">
						<SparkIcon size={13} /> Lõi đã chọn — <strong>{viewOwnerName}</strong> ({viewAugs.length}/3)
					</div>
					{viewAugs.length === 0 ? (
						<div className="muted">Chưa chọn Lõi nào. Rê chuột vào tướng, kho đồ, shop, tộc/hệ để xem chi tiết.</div>
					) : (
						<div className="inspector-aug-list">
							{viewAugs.map((aid, idx) => {
								const aug = byAugment[aid];
								if (!aug) return null;
								return (
									<div key={`${aid}_${idx}`} className={`inspector-aug-item ${aug.tier}`}>
										<div className="inspector-aug-item-head">
											<strong>{aug.name}</strong>
											<span className={`aug-tier-tag ${aug.tier}`}>{AUG_TIER_LABELS[aug.tier] || aug.tier}</span>
										</div>
										<div className="inspector-aug-desc">{aug.description}</div>
									</div>
								);
							})}
						</div>
					)}
				</div>
			);
		}

		return (
			<div className="muted">
				Rê chuột hoặc chạm vào tướng, kho đồ, shop, tộc/hệ để xem chi tiết &amp; mô tả kỹ năng.
			</div>
		);
	}

	const meterUnits = combat
		? [...(meterSide === 'away' ? combat.awayUnits || [] : combat.homeUnits || [])]
				.sort((a, b) => (b[meterMetric] || 0) - (a[meterMetric] || 0))
				.slice(0, 6)
		: [];
	const maxMeterVal = Math.max(1, meterUnits[0]?.[meterMetric] || 1);

	return (
		<aside className="panel panel-right">
			<div className="panel-header">BẢNG XẾP HẠNG (Click để Do thám)</div>
			<div id="standingsList" className="standings-list">
				{standings.map((s) => {
					const isViewing = state?.viewArena?.seatIndex === s.seatIndex && !s.isSelf;
					const augIds = s.chosenAugments || [];
					return (
						<div
							key={s.seatIndex}
							className={`standing-row${s.isSelf ? ' self' : ''}${isViewing ? ' scouting' : ''}${s.eliminated ? ' dead' : ''}`}
							onClick={() => onScout(s.seatIndex)}
						>
							<div className="standing-main">
								<span>
									{s.name} (Lv.{s.level})
									{(s.winStreak || 0) >= 2 ? (
										<span className="standing-streak is-win" title={`Chuỗi thắng ${s.winStreak}`}>
											<FlameIcon size={11} /> {s.winStreak}
										</span>
									) : (s.lossStreak || 0) >= 2 ? (
										<span className="standing-streak is-loss" title={`Chuỗi thua ${s.lossStreak}`}>
											<DropIcon size={11} /> {s.lossStreak}
										</span>
									) : null}
									{s.scoutingMe ? (
										<span className="scouting-me-tag" title="Người này đang xem sân của bạn">
											<EyeIcon size={11} /> đang soi bạn
										</span>
									) : s.scouterCount > 0 ? (
										<span className="scouting-other-tag" title="Số người đang xem sân này">
											<EyeIcon size={11} /> {s.scouterCount}
										</span>
									) : null}
								</span>
								{augIds.length > 0 ? (
									<div className="standing-augs">
										{augIds.map((aid, idx) => {
											const aug = byAugment[aid];
											const tier = aug?.tier || 'SILVER';
											const label = aug?.name || aid;
											return (
												<span
													key={`${aid}_${idx}`}
													className={`standing-aug-chip ${tier}`}
													title={aug ? `${aug.name} (${AUG_TIER_LABELS[tier] || tier}): ${aug.description}` : aid}
													onMouseEnter={() => setInspectedAug({ id: aid, ownerName: s.name })}
													onMouseLeave={() => setInspectedAug(null)}
													onClick={(e) => {
														e.stopPropagation();
														onScout(s.seatIndex);
														setInspectedAug({ id: aid, ownerName: s.name });
													}}
												>
													{label}
												</span>
											);
										})}
									</div>
								) : null}
							</div>
							<span className="standing-hp" title={s.eliminated && s.eliminationHp != null ? `Bị loại ở Vòng ${s.eliminationRound || '?'} với ${s.eliminationHp} HP (trước đó ${s.eliminationPreviousHp ?? '?'} HP)` : undefined}>
								<HeartIcon size={12} /> {s.eliminated && s.eliminationHp != null ? `${s.eliminationHp} (V${s.eliminationRound || '?'})` : s.hp}
							</span>
						</div>
					);
				})}
			</div>

			<div className="panel-header">THÔNG TIN &amp; SOI CHI TIẾT</div>
			<div id="inspectorBox" className="inspector-box">
				{renderInspectorBody()}
			</div>

			<div className="panel-header meter-header">
				<span>THỐNG KÊ GIAO TRANH</span>
				<div className="meter-side-toggle">
					<button
						type="button"
						className={`meter-tab${meterSide === 'home' ? ' active' : ''}`}
						onClick={() => setMeterSide('home')}
					>
						Ta
					</button>
					<button
						type="button"
						className={`meter-tab${meterSide === 'away' ? ' active' : ''}`}
						onClick={() => setMeterSide('away')}
					>
						Địch
					</button>
				</div>
			</div>
			<div className="meter-metric-tabs">
				{[
					{ key: 'damageDealt', label: 'Sát thương', cls: 'dmg' },
					{ key: 'damageTaken', label: 'Chống chịu', cls: 'tank' },
					{ key: 'healingDone', label: 'Hồi máu', cls: 'heal' },
				].map((m) => (
					<button
						key={m.key}
						type="button"
						className={`meter-metric-btn ${m.cls}${meterMetric === m.key ? ' active' : ''}`}
						onClick={() => setMeterMetric(m.key)}
					>
						{m.label}
					</button>
				))}
			</div>
			<div id="damageMeter" className="damage-meter">
				{!combat ? (
					<div className="muted">Chưa vào giao tranh</div>
				) : (
					meterUnits.map((u) => {
						const src = manifest.mobs?.[u.champId];
						const val = Math.round(u[meterMetric] || 0);
						const fillCls =
							meterMetric === 'damageTaken'
								? 'dmg-bar-fill is-tank'
								: meterMetric === 'healingDone'
									? 'dmg-bar-fill is-heal'
									: 'dmg-bar-fill';
						return (
							<div key={u.id} className="dmg-row">
								<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
									<span className="dmg-label">
										{src ? <img className="pixel-art dmg-icon" src={src} alt="" /> : null}
										{u.name} {'★'.repeat(u.star || 1)}
									</span>
									<span>{val}</span>
								</div>
								<div className="dmg-bar-bg">
									<div className={fillCls} style={{ width: `${(val / maxMeterVal) * 100}%` }} />
								</div>
							</div>
						);
					})
				)}
			</div>
		</aside>
	);
}
