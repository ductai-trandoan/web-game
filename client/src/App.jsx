import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { COST_COLORS, getCanvasCoords, hitTestBoardOrBench } from './constants/hexGrid.js';
import { createBoardRenderer } from './canvas/boardRenderer.js';
import { createArena3DRenderer } from './three/arena3d.js';
import { soundEngine } from './audio/soundEngine.js';
import { TopBar } from './components/TopBar.jsx';
import { TraitsPanel } from './components/TraitsPanel.jsx';
import { BoardCanvas } from './components/BoardCanvas.jsx';
import { ControlsStrip } from './components/ControlsStrip.jsx';
import { RightPanel } from './components/RightPanel.jsx';
import { Modals } from './components/Modals.jsx';
import {
	ChatIcon,
	CheckIcon,
	CloseIcon,
	EyeIcon,
	HexIcon,
	LockIcon,
	SwordsIcon,
	WheelIcon,
} from './components/Icons.jsx';

function isPointInsideRect(clientX, clientY, rect) {
	return (
		rect.width > 0 &&
		rect.height > 0 &&
		clientX >= rect.left &&
		clientX <= rect.right &&
		clientY >= rect.top &&
		clientY <= rect.bottom
	);
}

export function App() {
	const [gameData, setGameData] = useState(null);
	const [manifest, setManifest] = useState({ mobs: {}, mobModels: {}, items: {}, traits: {} });
	const [state, setState] = useState(null);
	const [lobbyForceOpen, setLobbyForceOpen] = useState(false);

	const [selectedLoc, setSelectedLoc] = useState(null);
	const [selectedItemIdx, setSelectedItemIdx] = useState(-1);

	const [hoverUnitTarget, setHoverUnitTarget] = useState(null);
	const [pinnedUnitTarget, setPinnedUnitTarget] = useState(null);
	const [hoveredShopDef, setHoveredShopDef] = useState(null);
	const [hoveredItemId, setHoveredItemId] = useState(null);
	const [hoveredTrait, setHoveredTrait] = useState(null);

	const [mobileTab, setMobileTab] = useState('arena');
	const [toastMsg, setToastMsg] = useState('');
	const [srText, setSrText] = useState('');

	const [overSellZone, setOverSellZone] = useState(false);
	const [dragGhost, setDragGhost] = useState(null); // { imgSrc, label, x, y }
	const [draggingItemIdx, setDraggingItemIdx] = useState(-1);
	const [dropTargetItemIdx, setDropTargetItemIdx] = useState(-1);
	const [previewCombineItemId, setPreviewCombineItemId] = useState(null);
	const [isItemDragging, setIsItemDragging] = useState(false);
	const [removerMode, setRemoverMode] = useState(false);
	const [anvilHidden, setAnvilHidden] = useState(false);
	const lastAnvilIdRef = useRef('');

	const wsRef = useRef(null);
	const canvasRef = useRef(null);
	const sellBtnRef = useRef(null);
	const shopGridRef = useRef(null);
	const itemDragRef = useRef(null);
	const shopDragRef = useRef(null);
	const suppressNextShopClickRef = useRef(false);
	const toastTimerRef = useRef(null);
	const unlockSeenRef = useRef(0);

	const renderer = useMemo(() => createArena3DRenderer(), []);
	const fallbackRenderer = useMemo(() => createBoardRenderer(), []);
	const prevLevelRef = useRef(0);
	const prevStarSumRef = useRef(0);

	const { byChamp, byOrigin, byClass, byItem, byAugment, combineMap } = useMemo(() => {
		const c = {};
		const o = {};
		const cl = {};
		const it = {};
		const aug = {};
		const cm = {};
		if (gameData) {
			for (const x of gameData.champions) c[x.id] = x;
			for (const x of gameData.origins) o[x.key] = x;
			for (const x of gameData.classes) cl[x.key] = x;
			for (const x of gameData.augments || []) aug[x.id] = x;
			for (const x of gameData.items) {
				it[x.id] = x;
				if (Array.isArray(x.recipe) && x.recipe.length === 2) {
					const [a, b] = x.recipe;
					cm[`${a}|${b}`] = x;
					cm[`${b}|${a}`] = x;
				}
			}
		}
		return { byChamp: c, byOrigin: o, byClass: cl, byItem: it, byAugment: aug, combineMap: cm };
	}, [gameData]);

	const combineMapRef = useRef(combineMap);
	combineMapRef.current = combineMap;
	const manifestRef = useRef(manifest);
	manifestRef.current = manifest;

	const stateRef = useRef(state);
	stateRef.current = state;
	const byItemRef = useRef(byItem);
	byItemRef.current = byItem;
	const byChampRef = useRef(byChamp);
	byChampRef.current = byChamp;
	const selectedItemIdxRef = useRef(selectedItemIdx);
	selectedItemIdxRef.current = selectedItemIdx;
	const selectedLocRef = useRef(selectedLoc);
	selectedLocRef.current = selectedLoc;

	const showToast = useCallback((msg) => {
		setToastMsg(msg);
		if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
		toastTimerRef.current = setTimeout(() => setToastMsg(''), 2600);
	}, []);

	useEffect(() => {
		const ids = state?.self?.unlockNotifications || [];
		if (ids.length < unlockSeenRef.current) unlockSeenRef.current = 0;
		const fresh = ids.slice(unlockSeenRef.current);
		unlockSeenRef.current = ids.length;
		if (fresh.length === 0) return;
		const names = fresh.map((id) => byChamp[id]?.displayName || id);
		const shown = names.slice(0, 2).join(' và ');
		showToast(`MỞ KHÓA MOB: ${shown}${names.length > 2 ? ` (+${names.length - 2} mob)` : ''} — sẽ xuất hiện ở lần roll shop kế tiếp.`);
	}, [state?.self?.unlockNotifications, byChamp, showToast]);

	const announceSr = useCallback((text) => {
		setSrText('');
		setTimeout(() => setSrText(text), 30);
	}, []);

	const send = useCallback((obj) => {
		const ws = wsRef.current;
		if (ws && ws.readyState === WebSocket.OPEN) {
			ws.send(JSON.stringify(obj));
		}
	}, []);

	useEffect(() => {
		let cancelled = false;
		async function load() {
			const [dataRes, manRes] = await Promise.all([
				fetch('/api/data'),
				fetch('/assets/manifest.json').catch(() => null),
			]);
			const gd = await dataRes.json();
			if (cancelled) return;
			setGameData(gd);
			if (manRes && manRes.ok) {
				const man = await manRes.json();
				if (!cancelled) {
					setManifest(man);
					renderer.preloadManifest(man);
					fallbackRenderer.preloadManifest(man);
				}
			}
		}
		load();
		return () => {
			cancelled = true;
		};
	}, [renderer, fallbackRenderer]);

	// Unlock Web Audio on first user interaction
	useEffect(() => {
		const unlockAudio = () => soundEngine.unlock();
		window.addEventListener('pointerdown', unlockAudio, { passive: true });
		window.addEventListener('keydown', unlockAudio, { passive: true });
		return () => {
			window.removeEventListener('pointerdown', unlockAudio);
			window.removeEventListener('keydown', unlockAudio);
		};
	}, []);

	useEffect(() => {
		let reconnectTimer = null;
		let disposed = false;
		let prevPhase = null;

		function connect() {
			if (disposed) return;
			const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
			const ws = new WebSocket(`${proto}//${window.location.host}`);
			wsRef.current = ws;
			ws.onmessage = (ev) => {
				const msg = JSON.parse(ev.data);
				if (msg.type === 'toast') {
					showToast(msg.message);
					return;
				}
				if (msg.type === 'state') {
					if (prevPhase !== 'COMBAT' && msg.phase === 'COMBAT') {
						renderer.clearCombatAnims();
						fallbackRenderer.clearCombatAnims();
						soundEngine.playUi('combatStart');
					}
					prevPhase = msg.phase;
					if (msg.combat?.events?.length) {
						const now = performance.now();
						renderer.handleCombatEvents(msg.combat.events, now);
						fallbackRenderer.handleCombatEvents(msg.combat.events, now);
					}
					// Detect level-up and star-up for crisp audio feedback
					if (msg.self) {
						const lv = msg.self.level || 0;
						if (prevLevelRef.current > 0 && lv > prevLevelRef.current) {
							soundEngine.playUi('levelup');
						}
						prevLevelRef.current = lv;

						let starBonus = 0;
						for (const row of msg.self.board || []) {
							for (const u of row || []) if (u && (u.star || 1) >= 2) starBonus += u.star;
						}
						for (const u of msg.self.bench || []) {
							if (u && (u.star || 1) >= 2) starBonus += u.star;
						}
						if (prevStarSumRef.current > 0 && starBonus > prevStarSumRef.current) {
							soundEngine.playUi('starup');
						}
						prevStarSumRef.current = starBonus;
					}
					setState(msg);
					const nextAnvilId = msg.self?.pendingAnvils?.[0]?.id || '';
					if (nextAnvilId !== lastAnvilIdRef.current) {
						lastAnvilIdRef.current = nextAnvilId;
						if (nextAnvilId) setAnvilHidden(false);
					}
					if (msg.phase === 'LOBBY') {
						setHoverUnitTarget(null);
						setPinnedUnitTarget(null);
						setHoveredTrait(null);
						setHoveredItemId(null);
						setHoveredShopDef(null);
						setRemoverMode(false);
					}
					if (msg.phase !== 'LOBBY' && msg.self) {
						setLobbyForceOpen(false);
					}
				}
			};
			ws.onclose = () => {
				if (disposed) return;
				showToast('Mất kết nối server — đang thử kết nối lại...');
				reconnectTimer = setTimeout(connect, 1500);
			};
		}

		connect();
		return () => {
			disposed = true;
			if (reconnectTimer) clearTimeout(reconnectTimer);
			if (wsRef.current) wsRef.current.close();
		};
	}, [renderer, showToast]);

	const sellSelectedUnit = useCallback(() => {
		const loc = selectedLocRef.current;
		if (!loc) {
			showToast('Kéo tướng vào nút Bán / Shop, hoặc chọn tướng rồi bấm [E].');
			return;
		}
		soundEngine.playUi('sell');
		send({ type: 'sell_unit', loc });
		setSelectedLoc(null);
	}, [send, showToast]);

	useEffect(() => {
		const onKeyDown = (e) => {
			const tag = e.target?.tagName;
			if (tag === 'INPUT' || tag === 'TEXTAREA') return;
			if (e.key === 'e' || e.key === 'E') sellSelectedUnit();
			else if (e.key === 'd' || e.key === 'D') {
				soundEngine.playUi('reroll');
				send({ type: 'reroll' });
			} else if (e.key === 'f' || e.key === 'F') {
				soundEngine.playUi('buy');
				send({ type: 'buy_xp' });
			}
		};
		window.addEventListener('keydown', onKeyDown);
		return () => window.removeEventListener('keydown', onKeyDown);
	}, [send, sellSelectedUnit]);

	function clearHoverExcept(kind) {
		if (kind !== 'unit') {
			setHoverUnitTarget(null);
			setPinnedUnitTarget(null);
		}
		if (kind !== 'shop') setHoveredShopDef(null);
		if (kind !== 'item') setHoveredItemId(null);
		if (kind !== 'trait') setHoveredTrait(null);
	}

	const handleInspectUnit = useCallback((unit, opts = {}) => {
		const toTarget = (u) => {
			if (!u) return null;
			const idStr = String(u.id || '');
			const carouselIndex =
				typeof u.carouselIndex === 'number'
					? u.carouselIndex
					: idStr.startsWith('carousel_')
						? Number(idStr.slice(9))
						: null;
			return { id: u.id, uid: u.uid, carouselIndex, fallback: u };
		};
		if (opts.fromHover) {
			setHoverUnitTarget(toTarget(unit));
			return;
		}
		setHoverUnitTarget(null);
		if (!unit) {
			setPinnedUnitTarget(null);
			return;
		}
		setPinnedUnitTarget(toTarget(unit));
		setHoveredShopDef(null);
		setHoveredItemId(null);
		setHoveredTrait(null);
	}, []);

	const handleInspectShopDef = useCallback((def, leaveId) => {
		if (def) {
			setHoveredShopDef(def);
		} else {
			setHoveredShopDef((prev) => (prev && prev.id === leaveId ? null : prev));
		}
	}, []);

	const handleHoverItem = useCallback((id, leaveId) => {
		if (id) {
			setHoveredItemId(id);
		} else {
			setHoveredItemId((prev) => (prev === leaveId ? null : prev));
		}
	}, []);

	const handleHoverTrait = useCallback((entry, leaveKey) => {
		if (entry) {
			setHoveredTrait(entry);
		} else {
			setHoveredTrait((prev) => (prev && prev.key === leaveKey ? null : prev));
		}
	}, []);

	const findOwnedUnitAtClient = useCallback(
		(clientX, clientY) => {
			const cv = canvasRef.current;
			const st = stateRef.current;
			if (!cv || !st) return null;
			const is3D = Boolean(renderer?.is3D && renderer.domElement);
			if (st.phase === 'COMBAT' && st.combat) {
				if (is3D) return renderer.findCombatUnitAtClient(st, clientX, clientY, true);
				const { cx, cy } = getCanvasCoords(cv, clientX, clientY);
				return fallbackRenderer.findCombatUnitAt(st, cx, cy, true);
			}
			if (st.self && st.self.scoutSeat === st.self.seatIndex) {
				const hit = is3D
					? renderer.hitTestBoardOrBenchClient(clientX, clientY)
					: hitTestBoardOrBench(cv, clientX, clientY);
				if (!hit) return null;
				if (hit.area === 'board' && hit.row >= 0 && hit.row < 4) {
					return st.self.board?.[hit.row]?.[hit.col] || st.viewArena?.board?.[hit.row]?.[hit.col] || null;
				}
				if (hit.area === 'bench' && hit.slot >= 0 && hit.slot < 9) {
					return st.self.bench?.[hit.slot] || null;
				}
			}
			return null;
		},
		[renderer, fallbackRenderer]
	);

	// Global window listeners for Item & Shop pointer drags
	useEffect(() => {
		function cleanupItemDrag() {
			setDragGhost(null);
			setDraggingItemIdx(-1);
			setDropTargetItemIdx(-1);
			setPreviewCombineItemId(null);
			setIsItemDragging(false);
		}

		function finishItemDrag(e, isCancel) {
			const drag = itemDragRef.current;
			if (!drag || (e && e.pointerId !== drag.pointerId)) return;
			itemDragRef.current = null;
			cleanupItemDrag();
			if (isCancel) return;

			if (!drag.active) {
				clearHoverExcept('item');
				setHoveredItemId(drag.itemId);
				const prevSel = selectedItemIdxRef.current;
				if (prevSel === -1) {
					setSelectedItemIdx(drag.idx);
				} else if (prevSel === drag.idx) {
					setSelectedItemIdx(-1);
				} else {
					send({ type: 'combine_items', idx1: prevSel, idx2: drag.idx });
					setSelectedItemIdx(-1);
				}
				return;
			}

			const itemName = byItemRef.current[drag.itemId]?.displayName || 'trang bị';
			if (drag.targetIdx >= 0 && drag.targetIdx !== drag.idx) {
				soundEngine.playUi('combine');
				send({ type: 'combine_items', idx1: drag.idx, idx2: drag.targetIdx });
				setSelectedItemIdx(-1);
				announceSr(`Đã ghép ${itemName}`);
			} else if (drag.targetUnit) {
				soundEngine.playUi('equip');
				send({
					type: 'equip_item',
					itemIdx: drag.idx,
					unitId: drag.targetUnit.uid || drag.targetUnit.id,
				});
				setSelectedItemIdx(-1);
				announceSr(`Đã lắp ${itemName}`);
			}
		}

		function finishShopDrag(e, isCancel) {
			const drag = shopDragRef.current;
			if (!drag || (e && e.pointerId !== drag.pointerId)) return;
			shopDragRef.current = null;
			setDragGhost(null);
			if (isCancel || !drag.active || !e) return;

			const cv = canvasRef.current;
			if (cv && isPointInsideRect(e.clientX, e.clientY, cv.getBoundingClientRect())) {
				suppressNextShopClickRef.current = true;
				setTimeout(() => {
					suppressNextShopClickRef.current = false;
				}, 80);
				soundEngine.playUi('buy');
				send({ type: 'buy_shop', slot: drag.slot });
				announceSr(`Đã mua ${byChampRef.current[drag.champId]?.displayName || 'tướng'}`);
			}
		}

		function onPointerMove(e) {
			const idrag = itemDragRef.current;
			if (idrag && e.pointerId === idrag.pointerId) {
				if (!idrag.active && Math.hypot(e.clientX - idrag.startX, e.clientY - idrag.startY) > 6) {
					idrag.active = true;
					setDraggingItemIdx(idrag.idx);
					setIsItemDragging(true);
					clearHoverExcept('item');
					setHoveredItemId(idrag.itemId);
				}
				if (idrag.active) {
					const itName = byItemRef.current[idrag.itemId]?.displayName || idrag.itemId;
					const under = document.elementFromPoint(e.clientX, e.clientY);
					const overSlot = under ? under.closest('.item-slot[data-item-idx]') : null;
					if (overSlot && Number(overSlot.dataset.itemIdx) !== idrag.idx) {
						const tIdx = Number(overSlot.dataset.itemIdx);
						const otherId = overSlot.dataset.itemId;
						const isReforgePair =
							(idrag.itemId === 'reforger' || otherId === 'reforger') &&
							byItemRef.current[idrag.itemId === 'reforger' ? otherId : idrag.itemId]?.category !== 'CONSUMABLE';
						const match = combineMapRef.current[`${idrag.itemId}|${otherId}`] || null;
						idrag.targetIdx = tIdx;
						idrag.targetUnit = null;
						setDropTargetItemIdx(tIdx);
						setPreviewCombineItemId(match ? match.id : null);
						setDragGhost({
							imgSrc: (match && manifestRef.current.items?.[match.id]?.src) || idrag.imgSrc,
							label: isReforgePair
								? 'Rèn đổi cùng bậc'
								: match
									? `Ghép ${match.displayName}`
									: `${itName} (Không ghép được)`,
							x: e.clientX,
							y: e.clientY,
						});
					} else {
						idrag.targetIdx = -1;
						setDropTargetItemIdx(-1);
						const cv = canvasRef.current;
						if (cv && isPointInsideRect(e.clientX, e.clientY, cv.getBoundingClientRect())) {
							const targetU = findOwnedUnitAtClient(e.clientX, e.clientY);
							idrag.targetUnit = targetU;
							let unitMatch = null;
							if (targetU && Array.isArray(targetU.itemIds)) {
								for (const eqId of targetU.itemIds) {
									const m = combineMapRef.current[`${idrag.itemId}|${eqId}`];
									if (m) {
										unitMatch = m;
										break;
									}
								}
							}
							if (unitMatch) {
								setPreviewCombineItemId(unitMatch.id);
								setDragGhost({
									imgSrc: manifestRef.current.items?.[unitMatch.id]?.src || idrag.imgSrc,
									label: `→ Ghép ${unitMatch.displayName}`,
									x: e.clientX,
									y: e.clientY,
								});
							} else if (idrag.itemId === 'alpha_mark' && targetU) {
								const tDef = byChampRef.current?.[targetU.champId];
								const isWild =
									(tDef?.origins || []).includes('WILDLIFE') ||
									(targetU.itemIds || []).some((id) => byItemRef.current?.[id]?.emblemOrigin === 'WILDLIFE');
								setPreviewCombineItemId(null);
								setDragGhost({
									imgSrc: idrag.imgSrc,
									label: isWild
										? `★ Phong Đầu Đàn → ${tDef?.displayName || targetU.champId}`
										: 'Chỉ dùng cho Động Vật Hoang Dã',
									x: e.clientX,
									y: e.clientY,
								});
							} else {
								setPreviewCombineItemId(null);
								setDragGhost({ imgSrc: idrag.imgSrc, label: itName, x: e.clientX, y: e.clientY });
							}
						} else {
							idrag.targetUnit = null;
							setPreviewCombineItemId(null);
							setDragGhost({ imgSrc: idrag.imgSrc, label: itName, x: e.clientX, y: e.clientY });
						}
					}
				}
				return;
			}

			const sdrag = shopDragRef.current;
			if (sdrag && e.pointerId === sdrag.pointerId) {
				const dy = e.clientY - sdrag.startY;
				const dist = Math.hypot(e.clientX - sdrag.startX, dy);
				if (!sdrag.active && dy < -24 && dist > 26) {
					sdrag.active = true;
				}
				if (sdrag.active) {
					const cname = byChampRef.current[sdrag.champId]?.displayName || sdrag.champId;
					setDragGhost({ imgSrc: sdrag.imgSrc, label: cname, x: e.clientX, y: e.clientY });
				}
			}
		}

		function onPointerUp(e) {
			if (itemDragRef.current && e.pointerId === itemDragRef.current.pointerId) {
				finishItemDrag(e, false);
			}
			if (shopDragRef.current && e.pointerId === shopDragRef.current.pointerId) {
				finishShopDrag(e, false);
			}
		}

		function onPointerCancel(e) {
			if (itemDragRef.current && e.pointerId === itemDragRef.current.pointerId) {
				finishItemDrag(e, true);
			}
			if (shopDragRef.current && e.pointerId === shopDragRef.current.pointerId) {
				finishShopDrag(e, true);
			}
		}

		function onKey(e) {
			if (e.key !== 'Escape') return;
			if (itemDragRef.current) finishItemDrag({ pointerId: itemDragRef.current.pointerId }, true);
			if (shopDragRef.current) finishShopDrag({ pointerId: shopDragRef.current.pointerId }, true);
		}

		document.addEventListener('pointermove', onPointerMove);
		document.addEventListener('pointerup', onPointerUp);
		document.addEventListener('pointercancel', onPointerCancel);
		document.addEventListener('keydown', onKey);
		return () => {
			document.removeEventListener('pointermove', onPointerMove);
			document.removeEventListener('pointerup', onPointerUp);
			document.removeEventListener('pointercancel', onPointerCancel);
			document.removeEventListener('keydown', onKey);
		};
	}, [announceSr, findOwnedUnitAtClient, send]);

	function handleItemPointerDown(e, idx, itemId, imgSrc) {
		if (e.button !== 0 || itemDragRef.current || shopDragRef.current) return;
		itemDragRef.current = {
			pointerId: e.pointerId,
			idx,
			itemId,
			imgSrc,
			startX: e.clientX,
			startY: e.clientY,
			active: false,
			targetIdx: -1,
			targetUnit: null,
		};
	}

	function handleShopPointerDown(e, slot, champId, imgSrc) {
		if (e.button !== 0 || itemDragRef.current || shopDragRef.current) return;
		if (e.target.closest('.shop-info-btn')) return;
		shopDragRef.current = {
			pointerId: e.pointerId,
			slot,
			champId,
			imgSrc,
			startX: e.clientX,
			startY: e.clientY,
			active: false,
		};
	}

	function handleItemKeyActivate(idx, itemId) {
		clearHoverExcept('item');
		setHoveredItemId(itemId);
		if (selectedItemIdx === -1) setSelectedItemIdx(idx);
		else if (selectedItemIdx === idx) setSelectedItemIdx(-1);
		else {
			send({ type: 'combine_items', idx1: selectedItemIdx, idx2: idx });
			setSelectedItemIdx(-1);
		}
	}

	const hoveredUnit = useMemo(() => {
		const target = hoverUnitTarget || pinnedUnitTarget;
		if (!target) return null;
		const isPinned = !hoverUnitTarget && Boolean(pinnedUnitTarget);
		const targetKey = target.uid || target.id;

		if (state?.phase === 'CAROUSEL' && state.carousel && typeof target.carouselIndex === 'number') {
			const entry = (state.carousel.entries || []).find((e) => e.index === target.carouselIndex);
			if (entry) {
				return {
					id: `carousel_${entry.index}`,
					carouselIndex: entry.index,
					champId: entry.champId,
					star: 1,
					itemIds: entry.itemId ? [entry.itemId] : [],
					claimedBySeat: entry.claimedBySeat,
					claimedByName: entry.claimedByName,
					isCarousel: true,
					isPinned,
				};
			}
		}

		if (state?.phase === 'COMBAT' && state.combat && targetKey) {
			const combatUnits = [...(state.combat.homeUnits || []), ...(state.combat.awayUnits || [])];
			const cu = combatUnits.find((u) => u.id === targetKey);
			if (cu) return { ...cu, isCombat: true, isPinned };
		}

		if (state && targetKey) {
			if (state.self?.board) {
				for (let r = 0; r < state.self.board.length; r++) {
					const row = state.self.board[r] || [];
					for (let c = 0; c < row.length; c++) {
						const u = row[c];
						if (u && (u.uid === targetKey || u.id === targetKey)) {
							return { ...u, boardRow: r, boardCol: c, area: 'board', isPinned };
						}
					}
				}
			}
			if (state.self?.bench) {
				for (let s = 0; s < state.self.bench.length; s++) {
					const u = state.self.bench[s];
					if (u && (u.uid === targetKey || u.id === targetKey)) {
						return { ...u, area: 'bench', slot: s, isPinned };
					}
				}
			}
			if (state.viewArena?.board) {
				for (let r = 0; r < state.viewArena.board.length; r++) {
					const row = state.viewArena.board[r] || [];
					for (let c = 0; c < row.length; c++) {
						const u = row[c];
						if (u && (u.uid === targetKey || u.id === targetKey)) {
							return { ...u, boardRow: r, boardCol: c, area: 'board', isPinned };
						}
					}
				}
			}
		}

		return target.fallback ? { ...target.fallback, isPinned } : null;
	}, [hoverUnitTarget, pinnedUnitTarget, state]);

	const liveHoveredTrait = useMemo(() => {
		if (!hoveredTrait) return null;
		const traits = state?.viewArena?.traits || state?.self?.traits;
		if (!traits) return hoveredTrait;
		const count = hoveredTrait.isOrigin
			? traits.originCounts?.[hoveredTrait.key] ?? 0
			: traits.classCounts?.[hoveredTrait.key] ?? 0;
		const tier = hoveredTrait.isOrigin
			? traits.originTiers?.[hoveredTrait.key] ?? 0
			: traits.classTiers?.[hoveredTrait.key] ?? 0;
		return { ...hoveredTrait, count, tier };
	}, [hoveredTrait, state]);

	const mobileSummary = useMemo(() => {
		if (hoveredUnit) {
			const def = byChamp[hoveredUnit.champId];
			const name = def ? def.displayName : hoveredUnit.champId;
			const maxHp = Math.round(hoveredUnit.maxHp || def?.hp || 0);
			const hp = Math.round(hoveredUnit.hp ?? maxHp);
			const dmgTag = hoveredUnit.isCombat ? ` · DMG ${hoveredUnit.damageDealt || 0}` : '';
			return `${name} (${hoveredUnit.star || 1}★) · HP ${hp}/${maxHp}${dmgTag}`;
		}
		if (hoveredShopDef) {
			return `${hoveredShopDef.displayName} (${hoveredShopDef.cost}g) · ${hoveredShopDef.skillName || ''}`;
		}
		if (hoveredItemId) {
			const it = byItem[hoveredItemId];
			return `${it ? it.displayName : hoveredItemId}${it?.passive ? `: ${it.passive}` : ''}`;
		}
		if (liveHoveredTrait) {
			return `${liveHoveredTrait.def?.displayName || liveHoveredTrait.key} (${liveHoveredTrait.count})`;
		}
		return '';
	}, [hoveredUnit, hoveredShopDef, hoveredItemId, liveHoveredTrait, byChamp, byItem]);

	const handleUseRemover = useCallback(
		(unitId) => {
			send({ type: 'use_remover', unitId });
			setRemoverMode(false);
		},
		[send]
	);

	const handleRemoverToolClick = useCallback(() => {
		const self = stateRef.current?.self;
		if (!self) return;
		const totalRemovers =
			(self.removers ?? 0) + (self.itemBench || []).filter((id) => id === 'magnetic_remover').length;
		if (totalRemovers <= 0) {
			showToast('Đã hết Kìm Tháo Đồ! (+1 mỗi Stage mới)');
			setRemoverMode(false);
			return;
		}
		if (pinnedUnitTarget?.uid && stateRef.current?.phase === 'PLANNING') {
			const owned = [];
			for (const row of self.board || []) for (const u of row) if (u) owned.push(u);
			for (const u of self.bench || []) if (u) owned.push(u);
			const match = owned.find((u) => u.uid === pinnedUnitTarget.uid);
			if (match && (match.itemIds || []).length > 0 && !removerMode) {
				send({ type: 'use_remover', unitId: match.uid });
				return;
			}
		}
		setRemoverMode((prev) => {
			const next = !prev;
			if (next) showToast('Chọn / chạm vào tướng đang mang trang bị để tháo về Kho Đồ!');
			return next;
		});
	}, [pinnedUnitTarget, removerMode, send, showToast]);

	const scouting = Boolean(state?.phase !== 'LOBBY' && state?.self && state.self.scoutSeat !== state.self.seatIndex);

	return (
		<div className="app-shell">
			<TopBar
				state={state}
				onOpenLobby={() => setLobbyForceOpen(true)}
				onSkip={() => send({ type: 'skip_planning' })}
				onHome={() => send({ type: 'scout', seatIndex: state?.self?.seatIndex })}
				onLeave={() => send({ type: 'leave_match' })}
			/>

			{scouting && state?.viewArena ? (
				<div id="scoutBanner" className="scout-banner">
					Đang xem sân của <strong id="scoutName">{state.viewArena.name}</strong> —{' '}
					<button
						id="btnBannerHome"
						className="btn-mini"
						type="button"
						onClick={() => send({ type: 'scout', seatIndex: state.self.seatIndex })}
					>
						Về sân nhà
					</button>
				</div>
			) : null}

			<nav id="mobileTabs" className="mobile-tabs" aria-label="Khu vực hiển thị">
				{[
					{ id: 'arena', label: 'Sân đấu', Icon: SwordsIcon },
					{ id: 'traits', label: 'Tộc & Hệ', Icon: HexIcon },
					{ id: 'info', label: 'BXH & Soi', Icon: EyeIcon },
					{ id: 'chat', label: `Chat${(state?.chatMessages?.length || 0) > 0 ? ` (${state.chatMessages.length})` : ''}`, Icon: ChatIcon },
				].map((t) => (
					<button
						key={t.id}
						type="button"
						className={`mobile-tab${mobileTab === t.id ? ' active' : ''}`}
						aria-pressed={mobileTab === t.id}
						onClick={() => setMobileTab(t.id)}
					>
						<t.Icon size={13} />
						{t.label}
					</button>
				))}
			</nav>

			<main id="mainLayout" className="layout" data-mobile-tab={mobileTab}>
				<TraitsPanel
					state={state}
					byOrigin={byOrigin}
					byClass={byClass}
					manifest={manifest}
					onHoverTrait={handleHoverTrait}
					onPinTrait={(e) => send({ type: 'pin_trait', [e.isOrigin ? 'originKey' : 'classKey']: e.key })}
					onUnpin={() => send({ type: 'pin_trait' })}
					onSendChat={(text) => send({ type: 'chat', text })}
				/>

				<section className={`arena-center${state?.phase === 'CAROUSEL' ? ' is-carousel' : ''}`}>
					<BoardCanvas
						canvasRef={canvasRef}
						renderer={renderer}
						fallbackRenderer={fallbackRenderer}
						state={state}
						byChamp={byChamp}
						byItem={byItem}
						manifest={manifest}
						selectedLoc={selectedLoc}
						setSelectedLoc={setSelectedLoc}
						selectedItemIdx={selectedItemIdx}
						setSelectedItemIdx={setSelectedItemIdx}
						itemDragRef={itemDragRef}
						isItemDragging={isItemDragging}
						sellZoneRefs={[sellBtnRef, shopGridRef]}
						onOverSellChange={setOverSellZone}
						onInspectUnit={handleInspectUnit}
						removerMode={removerMode}
						onUseRemover={handleUseRemover}
						send={send}
						showToast={showToast}
						announceSr={announceSr}
					/>

					{mobileSummary ? (
						<div id="mobileInspectorStrip" className="mobile-inspector-strip" aria-live="polite">
							<div className="mobile-inspector-main">{mobileSummary}</div>
							<div className="mobile-inspector-actions">
								<button type="button" className="btn btn-secondary" onClick={() => setMobileTab('info')}>
									Chi tiết →
								</button>
								<button
									type="button"
									className="btn btn-secondary"
									aria-label="Đóng xem nhanh"
									onClick={() => clearHoverExcept('none')}
								>
									<CloseIcon size={12} />
								</button>
							</div>
						</div>
					) : null}

					{state?.phase === 'CAROUSEL' && state.carousel ? (
						<div id="carouselStrip" className="carousel-strip">
							<div className="carousel-strip-head">
								<strong>
									<WheelIcon size={14} /> Vòng Đi Chợ #{state.carousel.number} ({state.carousel.label})
								</strong>
								<span
									className={`carousel-status-pill${
										state.carousel.myClaimed
											? ' claimed'
											: state.carousel.myUnlocked
												? ' unlocked'
												: ' locked'
									}`}
								>
									{state.carousel.myClaimed ? (
										<>
											<CheckIcon size={12} /> Đã chọn xong
										</>
									) : state.carousel.myUnlocked ? (
										<>
											<WheelIcon size={12} /> ĐÃ MỞ KHÓA — Bấm tướng để nhận
										</>
									) : (
										<>
											<LockIcon locked size={12} /> Mở khóa sau {(state.carousel.myWaitSec ?? 0).toFixed(1)}s
										</>
									)}
								</span>
							</div>
							{Array.isArray(state.carousel.queue) && state.carousel.queue.length > 0 ? (
								<div className="carousel-queue-bar">
									{state.carousel.queue.map((q) => {
										const unlocked = (state.carousel.elapsedSec ?? 0) >= q.releaseSec;
										const isMe = q.seatIndex === state.self?.seatIndex;
										const waitLeft = Math.max(0, q.releaseSec - (state.carousel.elapsedSec ?? 0));
										return (
											<span
												key={q.seatIndex}
												className={`cq-item${q.claimed ? ' claimed' : unlocked ? ' active' : ''}${isMe ? ' me' : ''}`}
											>
												{q.claimed ? <CheckIcon size={10} /> : unlocked ? 'Mở' : `Đ${q.wave + 1} (${waitLeft.toFixed(0)}s)`}{' '}
												{q.name}
											</span>
										);
									})}
								</div>
							) : null}
							<div className="carousel-chips">
								{(state.carousel.entries || []).map((entry) => {
									const def = byChamp[entry.champId];
									const itemDef = byItem[entry.itemId];
									const mobSrc = manifest.mobs?.[entry.champId] || '';
									const itemSrc = manifest.items?.[entry.itemId]?.src || '';
									const claimed = entry.claimedBySeat !== null && entry.claimedBySeat !== undefined && entry.claimedBySeat >= 0;
									const previewUnit = {
										id: `carousel_${entry.index}`,
										carouselIndex: entry.index,
										champId: entry.champId,
										star: 1,
										itemIds: entry.itemId ? [entry.itemId] : [],
									};
									return (
										<div
											key={entry.index}
											role="button"
											tabIndex={0}
											data-cost={def?.cost ?? 1}
											className={`carousel-chip${claimed ? ' is-claimed' : ''}`}
											data-carousel-index={entry.index}
											onMouseEnter={() => handleInspectUnit(previewUnit, { fromHover: true })}
											onClick={() => {
												handleInspectUnit(previewUnit);
												if (claimed) {
													showToast(`${entry.claimedByName || 'Người chơi khác'} đã lấy tướng này rồi.`);
													return;
												}
												if (state.carousel.myClaimed) {
													showToast('Bạn đã chọn tướng ở vòng đi chợ này rồi.');
													return;
												}
												if (!state.carousel.myUnlocked) {
													showToast(`Chưa tới lượt mở khóa — chờ ${(state.carousel.myWaitSec ?? 0).toFixed(1)}s!`);
													return;
												}
												send({ type: 'pick_carousel', index: entry.index });
											}}
											onKeyDown={(ev) => {
												if (ev.key === 'Enter' || ev.key === ' ') {
													ev.preventDefault();
													ev.currentTarget.click();
												}
											}}
										>
											<button
												type="button"
												className="carousel-info-btn"
												aria-label={`Soi ${def?.displayName || entry.champId}`}
												onClick={(ev) => {
													ev.stopPropagation();
													handleInspectUnit(previewUnit);
												}}
											>
												?
											</button>
											<div className="carousel-chip-icons">
												{mobSrc ? <img className="pixel-art carousel-mob" src={mobSrc} alt={def?.displayName || entry.champId} /> : null}
												{itemSrc ? <img className="pixel-art carousel-item" src={itemSrc} alt={itemDef?.displayName || entry.itemId} /> : null}
											</div>
											<div className="carousel-chip-text">
												<div className="carousel-chip-name">
													{def?.displayName || entry.champId}{' '}
													<span className="gold-tag">{def?.cost ?? 1}g</span>
												</div>
												<div className="carousel-chip-sub">
													{claimed ? `✔ ${entry.claimedByName || 'Đã lấy'}` : itemDef?.displayName || entry.itemId}
												</div>
											</div>
										</div>
									);
								})}
							</div>
						</div>
					) : null}

					{state?.phase !== 'CAROUSEL' ? <ControlsStrip
						state={state}
						byChamp={byChamp}
						byOrigin={byOrigin}
						byClass={byClass}
						byItem={byItem}
						byRole={gameData?.roles || {}}
						manifest={manifest}
						selectedItemIdx={selectedItemIdx}
						draggingItemIdx={draggingItemIdx}
						dropTargetItemIdx={dropTargetItemIdx}
						overSellZone={overSellZone}
						sellBtnRef={sellBtnRef}
						shopGridRef={shopGridRef}
						onBuyXp={() => {
							soundEngine.playUi('buy');
							send({ type: 'buy_xp' });
						}}
						onReroll={() => {
							soundEngine.playUi('reroll');
							send({ type: 'reroll' });
						}}
						onToggleLock={() => send({ type: 'toggle_lock' })}
						onSellSelected={sellSelectedUnit}
						onBuyShop={(slot) => {
							soundEngine.playUi('buy');
							send({ type: 'buy_shop', slot });
						}}
						onInspectShopDef={handleInspectShopDef}
						onHoverItem={handleHoverItem}
						onItemPointerDown={handleItemPointerDown}
						onItemKeyActivate={handleItemKeyActivate}
						onShopPointerDown={handleShopPointerDown}
						suppressNextShopClickRef={suppressNextShopClickRef}
						removerMode={removerMode}
						onRemoverToolClick={handleRemoverToolClick}
						onOpenAnvil={() => setAnvilHidden(false)}
					/> : null}
				</section>

				<RightPanel
					state={state}
					byChamp={byChamp}
					byOrigin={byOrigin}
					byClass={byClass}
					byItem={byItem}
					byAugment={byAugment}
					byRole={gameData?.roles || {}}
					itemsList={gameData?.items || []}
					manifest={manifest}
					costColors={COST_COLORS}
					hoveredTrait={liveHoveredTrait}
					hoveredItemId={
						previewCombineItemId ||
						hoveredItemId ||
						(!hoveredUnit && !hoveredShopDef && !liveHoveredTrait && selectedItemIdx >= 0
							? state?.self?.itemBench?.[selectedItemIdx] || null
							: null)
					}
					hoveredUnit={hoveredUnit}
					hoveredShopDef={hoveredShopDef}
					onClearInspect={() => clearHoverExcept('none')}
					onUseRemover={handleUseRemover}
					onScout={(seatIndex) => send({ type: 'scout', seatIndex })}
				/>
			</main>

			<Modals
				state={state}
				byItem={byItem}
				itemsList={gameData?.items || []}
				manifest={manifest}
				lobbyForceOpen={lobbyForceOpen}
				anvilHidden={anvilHidden}
				onHideAnvil={() => setAnvilHidden(true)}
				onCloseLobby={() => setLobbyForceOpen(false)}
				onSaveName={(name) => send({ type: 'set_name', name })}
				onStartMatch={() => send({ type: 'start_match' })}
				onChooseAugment={(idx) => send({ type: 'choose_augment', idx })}
				onRerollAugment={(idx) => send({ type: 'reroll_augment', idx })}
				onPickAnvil={(anvilIdx, choiceIdx) => send({ type: 'pick_anvil', anvilIdx, choiceIdx })}
				onSendChat={(text) => send({ type: 'chat', text })}
			/>

			{dragGhost ? (
				<div
					id="dragGhost"
					className="drag-ghost"
					aria-hidden="true"
					style={{ left: `${dragGhost.x}px`, top: `${dragGhost.y}px` }}
				>
					{dragGhost.imgSrc ? <img src={dragGhost.imgSrc} alt="" /> : null}
					<span>{dragGhost.label}</span>
				</div>
			) : (
				<div id="dragGhost" className="drag-ghost hidden" aria-hidden="true" />
			)}

			<div id="srAnnounce" className="visually-hidden" aria-live="polite">
				{srText}
			</div>

			<div id="toast" className={`toast${toastMsg ? '' : ' hidden'}`}>
				{toastMsg}
			</div>
		</div>
	);
}
