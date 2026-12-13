import React, { useEffect, useRef, useState } from 'react';
import { AnvilIcon, EyeIcon, RefreshIcon, SparkIcon, SwordsIcon } from './Icons.jsx';
import { ChatPanel } from './ChatPanel.jsx';

function formatAnvilStats(it) {
	if (!it) return [];
	const parts = [];
	if (it.hp) parts.push(`+${it.hp} HP`);
	if (it.ad) parts.push(`+${it.ad}% AD`);
	if (it.ap) parts.push(`+${it.ap}% AP`);
	if (it.as) parts.push(`+${it.as}% AS`);
	if (it.armor) parts.push(`+${it.armor} Giáp`);
	if (it.mr) parts.push(`+${it.mr} KP`);
	if (it.crit) parts.push(`+${it.crit}% CM`);
	if (it.mana) parts.push(`+${it.mana} NL`);
	return parts;
}

export function Modals({
	state,
	byItem,
	itemsList,
	manifest,
	lobbyForceOpen,
	anvilHidden,
	onHideAnvil,
	onCloseLobby,
	onSaveName,
	onStartMatch,
	onChooseAugment,
	onRerollAugment,
	onPickAnvil,
	onSendChat,
}) {
	const lobbyRef = useRef(null);
	const augmentRef = useRef(null);
	const anvilRef = useRef(null);
	const [nameDraft, setNameDraft] = useState('');

	const shouldShowLobby = Boolean(!state || state.phase === 'LOBBY' || lobbyForceOpen);
	const pendingAugments = state?.self && !state.self.eliminated ? state.self.pendingAugments || [] : [];
	const shouldShowAugments = pendingAugments.length > 0;
	const pendingAnvils = state?.self && !state.self.eliminated ? state.self.pendingAnvils || [] : [];
	const activeAnvil = pendingAnvils[0] || null;
	const shouldShowAnvil = Boolean(!shouldShowLobby && !shouldShowAugments && activeAnvil && !anvilHidden);

	useEffect(() => {
		const dlg = lobbyRef.current;
		if (!dlg) return;
		if (shouldShowLobby) {
			if (!dlg.open) dlg.showModal();
		} else if (dlg.open && state?.self) {
			dlg.close();
		}
	}, [shouldShowLobby, state?.self]);

	useEffect(() => {
		const dlg = augmentRef.current;
		if (!dlg) return;
		if (shouldShowAugments) {
			if (!dlg.open) dlg.showModal();
		} else if (dlg.open) {
			dlg.close();
		}
	}, [shouldShowAugments]);

	useEffect(() => {
		const dlg = anvilRef.current;
		if (!dlg) return;
		if (shouldShowAnvil) {
			if (!dlg.open) dlg.showModal();
		} else if (dlg.open) {
			dlg.close();
		}
	}, [shouldShowAnvil]);

	return (
		<>
			<dialog
				ref={lobbyRef}
				id="lobbyDialog"
				className="modal"
				aria-labelledby="lobbyHeading"
				onCancel={(e) => {
					if (state?.phase === 'LOBBY') e.preventDefault();
					else onCloseLobby();
				}}
			>
				<div className="modal-card">
					<h1 id="lobbyHeading">
						<SwordsIcon size={17} /> Teamfight Craftic — Đấu Trường Hextech
					</h1>
					<p className="muted">Kết nối nhiều người qua LAN / Radmin / Tunnel. Bot AI sẽ tự động điền đủ 8 nhà.</p>
					<div className="form-row">
						<label htmlFor="playerNameInput">Tên người chơi:</label>
						<div className="input-group">
							<input
								id="playerNameInput"
								type="text"
								maxLength={18}
								placeholder="Nhập tên của bạn..."
								value={nameDraft}
								onChange={(e) => setNameDraft(e.target.value)}
							/>
							<button
								id="btnSaveName"
								className="btn btn-secondary"
								type="button"
								onClick={() => {
									const v = nameDraft.trim();
									if (v) onSaveName(v);
								}}
							>
								Đặt tên
							</button>
						</div>
					</div>
					<div className="lobby-players-box">
						<div className="subhead">
							Người chơi trong phòng (<span id="lobbyCount">{state?.lobbyPlayers?.length || 0}</span>/8):
						</div>
						<ul id="lobbyPlayersList">
							{(state?.lobbyPlayers || []).map((lp, idx) => (
								<li key={`${lp.name}_${idx}`}>
									{lp.name}
									{lp.isSelf ? <strong style={{ color: 'var(--teal)' }}> (Bạn)</strong> : null}
								</li>
							))}
						</ul>
					</div>
					<ChatPanel messages={state?.chatMessages || []} onSendChat={onSendChat} idPrefix="lobby" alwaysOpen />
					<div className="modal-actions">
						<button id="btnStartMatch" className="btn btn-primary" type="button" autoFocus onClick={onStartMatch}>
							Bắt Đầu Trận 8 Nhà
						</button>
						<button
							id="btnCloseLobby"
							className="btn btn-secondary"
							type="button"
							onClick={() => {
								if (lobbyRef.current?.open) lobbyRef.current.close();
								onCloseLobby();
							}}
						>
							Đóng
						</button>
					</div>
				</div>
			</dialog>

			<dialog ref={augmentRef} id="augmentDialog" className="modal" aria-labelledby="augmentHeading" onCancel={(e) => e.preventDefault()}>
				<div className="modal-card modal-wide">
					<h1 id="augmentHeading">
						<SparkIcon size={17} /> Chọn Lõi Công Nghệ
					</h1>
					<p className="muted">Mỗi ô có 1 lượt Đổi Lõi miễn phí.</p>
					<div id="augmentGrid" className="augment-grid">
						{pendingAugments.map((aug, idx) => {
							const usedReroll = state?.self?.augmentRerollsUsed?.[idx];
							return (
								<div key={`${aug.id}_${idx}`} className={`aug-card ${aug.tier}`}>
									<div>
										<div className="muted">{aug.tier}</div>
										<h3 style={{ margin: '4px 0', color: 'var(--gold-bright)' }}>{aug.name}</h3>
										<div style={{ fontSize: 12, lineHeight: 1.45 }}>{aug.description}</div>
									</div>
									<div style={{ display: 'flex', gap: 6 }}>
										<button
											className="btn btn-primary"
											type="button"
											style={{ flex: 1 }}
											onClick={() => onChooseAugment(idx)}
										>
											Chọn
										</button>
										<button
											className="btn btn-secondary"
											type="button"
											disabled={Boolean(usedReroll)}
											onClick={() => onRerollAugment(idx)}
										>
											<RefreshIcon size={12} /> Đổi
										</button>
									</div>
								</div>
							);
						})}
					</div>
				</div>
			</dialog>

			<dialog ref={anvilRef} id="anvilDialog" className="modal" aria-labelledby="anvilHeading" onCancel={() => onHideAnvil()}>
				<div className="modal-card modal-wide">
					<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
						<h1 id="anvilHeading" style={{ margin: 0 }}>
							<AnvilIcon size={17} /> {activeAnvil?.title || 'Đe Rèn Trang Bị'}
						</h1>
						<button type="button" className="btn btn-secondary" onClick={onHideAnvil}>
							<EyeIcon size={13} /> Xem sân trước
						</button>
					</div>
					<p className="muted" style={{ margin: '4px 0 10px' }}>
						Chọn 1 trong 4 trang bị dưới đây để rèn vào Kho Đồ (còn {pendingAnvils.length} Đe).
					</p>
					<div id="anvilGrid" className="anvil-grid">
						{(activeAnvil?.choices || []).map((itemId, cIdx) => {
							const it = byItem?.[itemId];
							const meta = manifest?.items?.[itemId];
							const stats = formatAnvilStats(it);
							const benchSet = new Set(state?.self?.itemBench || []);
							const craftableNow =
								it?.category === 'COMPONENT'
									? (itemsList || []).filter(
											(cand) =>
												Array.isArray(cand.recipe) &&
												cand.recipe.includes(itemId) &&
												benchSet.has(cand.recipe[0] === itemId ? cand.recipe[1] : cand.recipe[0])
										)
									: [];
							return (
								<div key={`${itemId}_${cIdx}`} className="anvil-card">
									<div>
										<div className="anvil-card-head">
											{meta?.src ? <img className="pixel-art anvil-icon" src={meta.src} alt="" /> : null}
											<div>
												<strong style={{ color: 'var(--gold-bright)' }}>{it?.displayName || itemId}</strong>
												{stats.length > 0 ? (
													<div className="anvil-stats">{stats.join(' · ')}</div>
												) : null}
											</div>
										</div>
										{it?.passive ? <div className="anvil-passive">{it.passive}</div> : null}
										{craftableNow.length > 0 ? (
											<div className="anvil-craft-hint">
												Ghép ngay: {craftableNow.slice(0, 3).map((x) => x.displayName).join(', ')}
											</div>
										) : null}
									</div>
									<button
										className="btn btn-primary"
										type="button"
										onClick={() => onPickAnvil(0, cIdx)}
									>
										<AnvilIcon size={13} /> Rèn Chọn
									</button>
								</div>
							);
						})}
					</div>
				</div>
			</dialog>
		</>
	);
}
