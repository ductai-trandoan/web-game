import React, { useMemo } from 'react';
import { HexIcon, PinIcon } from './Icons.jsx';
import { ChatPanel } from './ChatPanel.jsx';

export function TraitsPanel({
	state,
	byOrigin,
	byClass,
	manifest,
	onHoverTrait,
	onPinTrait,
	onUnpin,
	onSendChat,
}) {
	const traits = state?.viewArena?.traits || state?.self?.traits;
	const hasPinned = Boolean(state?.self?.pinnedOrigin || state?.self?.pinnedClass);

	const entries = useMemo(() => {
		if (!traits) return [];
		const list = [];
		for (const [k, count] of Object.entries(traits.originCounts || {})) {
			const def = byOrigin[k];
			if (def) {
				list.push({ isOrigin: true, key: k, def, count, tier: traits.originTiers?.[k] || 0 });
			}
		}
		for (const [k, count] of Object.entries(traits.classCounts || {})) {
			const def = byClass[k];
			if (def) {
				list.push({ isOrigin: false, key: k, def, count, tier: traits.classTiers?.[k] || 0 });
			}
		}
		list.sort((a, b) => (b.tier > 0) - (a.tier > 0) || b.tier - a.tier || b.count - a.count);
		return list;
	}, [traits, byOrigin, byClass]);

	return (
		<aside className="panel panel-left">
			<div className="panel-header">
				<span>Tộc &amp; Hệ</span>
				{hasPinned && (
					<button id="btnUnpin" className="btn-mini" type="button" onClick={onUnpin}>
						Bỏ ghim
					</button>
				)}
			</div>
			<div className="hint-line">Click Tộc/Hệ để Ghim · Rê chuột để xem tướng</div>
			<div id="traitsList" className="traits-list">
				{!traits ? (
					<div className="muted">Vào trận để xem Tộc &amp; Hệ</div>
				) : (
					entries.map((e) => {
						const pinned = e.isOrigin
							? state?.self?.pinnedOrigin === e.key
							: state?.self?.pinnedClass === e.key;
						const iconUrl = manifest.traits?.[e.key] || '';
						return (
							<div
								key={`${e.isOrigin ? 'O' : 'C'}_${e.key}`}
								className={`trait-card${e.tier > 0 ? ' active' : ''}${pinned ? ' pinned' : ''}`}
								data-tier={e.tier}
								onMouseEnter={() => onHoverTrait(e)}
								onMouseLeave={() => onHoverTrait(null, e.key)}
								onClick={() => {
									onHoverTrait(e);
									onPinTrait(e);
								}}
							>
								<div className="trait-top">
									<span className="trait-name-wrap">
										<span className="trait-hex-badge" aria-hidden="true">
											{iconUrl ? (
												<img className="pixel-art trait-icon" src={iconUrl} alt="" />
											) : (
												<HexIcon size={13} />
											)}
										</span>
										<span>
											{pinned ? <PinIcon size={12} /> : null} {e.def.displayName}
										</span>
									</span>
									<span className="trait-count">{e.count}</span>
								</div>
								<div className="trait-bps">
									{(e.def.breakpoints || []).map((bp, i) => (
										<React.Fragment key={bp}>
											{i > 0 ? ' / ' : ''}
											<span className={e.count >= bp ? 'trait-bp-hit' : undefined}>{bp}</span>
										</React.Fragment>
									))}
								</div>
							</div>
						);
					})
				)}
			</div>
			<ChatPanel messages={state?.chatMessages || []} onSendChat={onSendChat} idPrefix="side" />
		</aside>
	);
}
