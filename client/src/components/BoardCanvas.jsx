import React, { useEffect, useRef, useState } from 'react';
import { EyeIcon } from './Icons.jsx';
import {
	CANVAS_H,
	CANVAS_W,
	getCanvasCoords,
	hitTestBoardOrBench,
	hitTestDropTile,
	sameLoc,
} from '../constants/hexGrid.js';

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

function getOwnedUnitAtLoc(state, hit) {
	if (!hit || !state || !state.self || state.self.scoutSeat !== state.self.seatIndex) return null;
	if (hit.area === 'board' && hit.row >= 0 && hit.row < 4) {
		return state.self.board?.[hit.row]?.[hit.col] || state.viewArena?.board?.[hit.row]?.[hit.col] || null;
	}
	if (hit.area === 'bench' && hit.slot >= 0 && hit.slot < 9) {
		return state.self.bench?.[hit.slot] || null;
	}
	return null;
}

export function BoardCanvas({
	canvasRef,
	renderer,
	state,
	byChamp,
	byItem,
	manifest,
	selectedLoc,
	setSelectedLoc,
	selectedItemIdx,
	setSelectedItemIdx,
	itemDragRef,
	isItemDragging,
	sellZoneRefs,
	onOverSellChange,
	onInspectUnit,
	removerMode,
	onUseRemover,
	send,
	showToast,
	announceSr,
}) {
	const [isDraggingUnit, setIsDraggingUnit] = useState(false);
	const unitDragRef = useRef(null);
	const tapCandidateRef = useRef(null);
	const hoveredCarouselIdxRef = useRef(null);

	const latestRef = useRef({});
	latestRef.current = {
		state,
		byChamp,
		byItem,
		manifest,
		selectedLoc,
		selectedItemIdx,
	};

	useEffect(() => {
		let rafId = 0;
		const tick = (now) => {
			const cv = canvasRef.current;
			if (cv) {
				const ctx = cv.getContext('2d');
				const cur = latestRef.current;
				if (cur.state?.phase !== 'CAROUSEL') {
					hoveredCarouselIdxRef.current = null;
				}
				renderer.renderFrame(ctx, cv, now, {
					state: cur.state,
					byChamp: cur.byChamp,
					byItem: cur.byItem,
					manifest: cur.manifest,
					selectedLoc: cur.selectedLoc,
					unitDrag: unitDragRef.current,
					itemDrag: itemDragRef.current,
					hoveredCarouselIdx: hoveredCarouselIdxRef.current,
				});
			}
			rafId = requestAnimationFrame(tick);
		};
		rafId = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(rafId);
	}, [canvasRef, renderer, itemDragRef]);

	function checkOverSellZone(clientX, clientY) {
		for (const ref of sellZoneRefs) {
			const el = ref?.current;
			if (el && isPointInsideRect(clientX, clientY, el.getBoundingClientRect())) {
				return true;
			}
		}
		return false;
	}

	function handleTapAt(clientX, clientY) {
		const cv = canvasRef.current;
		const cur = latestRef.current;
		const st = cur.state;
		if (!cv || !st) return;

		const { cx, cy } = getCanvasCoords(cv, clientX, clientY);
		if (st.phase === 'CAROUSEL' && st.carousel) {
			const hitEntry = renderer.hitTestCarouselEntry(st, cx, cy);
			if (!hitEntry) {
				onInspectUnit(null);
				return;
			}
			onInspectUnit({
				id: `carousel_${hitEntry.index}`,
				carouselIndex: hitEntry.index,
				champId: hitEntry.champId,
				star: 1,
				itemIds: hitEntry.itemId ? [hitEntry.itemId] : [],
			});
			if (hitEntry.claimedBySeat !== null && hitEntry.claimedBySeat !== undefined && hitEntry.claimedBySeat >= 0) {
				showToast(`${hitEntry.claimedByName || 'Người chơi khác'} đã lấy tướng này rồi.`);
				return;
			}
			if (st.carousel.myClaimed) {
				showToast('Bạn đã chọn tướng ở vòng đi chợ này rồi.');
				return;
			}
			if (!st.carousel.myUnlocked) {
				showToast(`Chưa tới lượt mở khóa — chờ ${(st.carousel.myWaitSec ?? 0).toFixed(1)}s!`);
				return;
			}
			send({ type: 'pick_carousel', index: hitEntry.index });
			return;
		}
		if (st.phase === 'COMBAT' && st.combat) {
			const u = renderer.findCombatUnitAt(st, cx, cy, false);
			if (u) {
				onInspectUnit({ ...u, isCombat: true });
			} else {
				onInspectUnit(null);
			}
			return;
		}

		if (!st.self || st.self.eliminated) return;
		if (st.self.scoutSeat !== st.self.seatIndex) {
			const hit = hitTestBoardOrBench(cv, clientX, clientY);
			const scoutUnit = hit?.area === 'board' ? st.viewArena?.board?.[hit.row]?.[hit.col] : null;
			if (scoutUnit) onInspectUnit(scoutUnit);
			else {
				onInspectUnit(null);
				showToast('Đang do thám nhà khác — bấm Về sân nhà để thao tác.');
			}
			return;
		}
		const hit = hitTestBoardOrBench(cv, clientX, clientY);
		if (!hit) {
			setSelectedLoc(null);
			onInspectUnit(null);
			return;
		}
		if (hit.area === 'board' && (hit.row < 0 || hit.row >= 4)) {
			const enemyUnit = st.viewArena?.board?.[hit.row]?.[hit.col] || null;
			onInspectUnit(enemyUnit);
			return;
		}

		const clickedUnit =
			hit.area === 'board' ? st.self.board?.[hit.row]?.[hit.col] : st.self.bench?.[hit.slot];

		if (removerMode && clickedUnit && st.phase === 'PLANNING') {
			if ((clickedUnit.itemIds || []).length > 0 && onUseRemover) {
				onUseRemover(clickedUnit.uid);
			} else {
				showToast('Tướng này chưa mang trang bị nào để tháo.');
			}
			return;
		}

		if (cur.selectedItemIdx >= 0 && clickedUnit) {
			send({ type: 'equip_item', itemIdx: cur.selectedItemIdx, unitId: clickedUnit.uid });
			setSelectedItemIdx(-1);
			return;
		}

		if (clickedUnit && st.phase === 'PLANNING') {
			onInspectUnit(clickedUnit);
		} else if (!clickedUnit && !cur.selectedLoc) {
			onInspectUnit(null);
		}

		if (!cur.selectedLoc) {
			if (clickedUnit) {
				setSelectedLoc({ area: hit.area, row: hit.row, col: hit.col, slot: hit.slot, uid: clickedUnit.uid });
			}
			return;
		}

		if (
			cur.selectedLoc.area === hit.area &&
			cur.selectedLoc.row === hit.row &&
			cur.selectedLoc.col === hit.col &&
			cur.selectedLoc.slot === hit.slot
		) {
			setSelectedLoc(null);
			return;
		}

		send({
			type: 'move_unit',
			from: {
				area: cur.selectedLoc.area,
				row: cur.selectedLoc.row,
				col: cur.selectedLoc.col,
				slot: cur.selectedLoc.slot,
			},
			to: { area: hit.area, row: hit.row, col: hit.col, slot: hit.slot },
		});
		setSelectedLoc(null);
	}

	function finishUnitDrag(e, isCancel) {
		const drag = unitDragRef.current;
		if (!drag || (e && e.pointerId !== drag.pointerId)) return;
		unitDragRef.current = null;
		setIsDraggingUnit(false);
		onOverSellChange(false);

		const cv = canvasRef.current;
		if (cv && e) {
			try {
				if (cv.hasPointerCapture(e.pointerId)) cv.releasePointerCapture(e.pointerId);
			} catch (_) {}
		}
		if (isCancel) return;

		if (drag.active && e) {
			const cv2 = canvasRef.current;
			const finalOverSell = checkOverSellZone(e.clientX, e.clientY) || drag.overSell;
			const finalDrop = cv2 ? hitTestDropTile(...Object.values(getCanvasCoords(cv2, e.clientX, e.clientY))) : drag.hoverLoc;
			const champName = latestRef.current.byChamp[drag.unit?.champId]?.displayName || 'tướng';
			if (finalOverSell) {
				send({ type: 'sell_unit', loc: drag.fromLoc });
				setSelectedLoc(null);
				onInspectUnit(null);
				announceSr(`Đã bán ${champName}`);
			} else if (finalDrop && !sameLoc(drag.fromLoc, finalDrop)) {
				send({ type: 'move_unit', from: drag.fromLoc, to: finalDrop });
				setSelectedLoc(null);
				announceSr(`Đã di chuyển ${champName}`);
			}
		} else if (e) {
			handleTapAt(e.clientX, e.clientY);
		}
	}

	useEffect(() => {
		const onDocPointerMove = (e) => {
			const drag = unitDragRef.current;
			const cv = canvasRef.current;
			if (!drag || !cv || e.pointerId !== drag.pointerId) return;
			const { cx, cy } = getCanvasCoords(cv, e.clientX, e.clientY);
			drag.cx = cx;
			drag.cy = cy;
			if (!drag.active && Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) > 7) {
				drag.active = true;
				setIsDraggingUnit(true);
				onInspectUnit(drag.unit);
			}
			if (drag.active) {
				drag.hoverLoc = hitTestDropTile(cx, cy);
				const overSell = checkOverSellZone(e.clientX, e.clientY);
				if (overSell !== drag.overSell) {
					drag.overSell = overSell;
					onOverSellChange(overSell);
				}
			}
		};

		const onDocPointerUp = (e) => {
			if (unitDragRef.current && e.pointerId === unitDragRef.current.pointerId) {
				finishUnitDrag(e, false);
			}
		};

		const onDocPointerCancel = (e) => {
			if (tapCandidateRef.current?.pointerId === e.pointerId) tapCandidateRef.current = null;
			if (unitDragRef.current && e.pointerId === unitDragRef.current.pointerId) {
				finishUnitDrag(e, true);
			}
		};

		const onKey = (e) => {
			if (e.key === 'Escape' && unitDragRef.current) {
				finishUnitDrag({ pointerId: unitDragRef.current.pointerId }, true);
			}
		};

		document.addEventListener('pointermove', onDocPointerMove);
		document.addEventListener('pointerup', onDocPointerUp);
		document.addEventListener('pointercancel', onDocPointerCancel);
		window.addEventListener('keydown', onKey);
		return () => {
			document.removeEventListener('pointermove', onDocPointerMove);
			document.removeEventListener('pointerup', onDocPointerUp);
			document.removeEventListener('pointercancel', onDocPointerCancel);
			window.removeEventListener('keydown', onKey);
		};
	}, []);

	function handlePointerDown(e) {
		if (e.button !== 0 || unitDragRef.current || itemDragRef.current) return;
		const cv = canvasRef.current;
		const st = latestRef.current.state;
		if (!cv) return;

		const { cx, cy } = getCanvasCoords(cv, e.clientX, e.clientY);
		const isOwnView = Boolean(st && st.self && st.self.scoutSeat === st.self.seatIndex);
		const canManageBench = Boolean(isOwnView && (st.phase === 'PLANNING' || st.phase === 'COMBAT'));
		const hit = canManageBench ? hitTestBoardOrBench(cv, e.clientX, e.clientY) : null;
		const hitUnit = getOwnedUnitAtLoc(st, hit);

		if (canManageBench && hit && hitUnit && (st.phase === 'PLANNING' || hit.area === 'bench')) {
			const fromLoc =
				hit.area === 'board'
					? { area: 'board', row: hit.row, col: hit.col }
					: { area: 'bench', slot: hit.slot };
			unitDragRef.current = {
				pointerId: e.pointerId,
				startX: e.clientX,
				startY: e.clientY,
				cx,
				cy,
				fromLoc,
				unit: hitUnit,
				active: false,
				hoverLoc: null,
				overSell: false,
			};
		} else {
			tapCandidateRef.current = { pointerId: e.pointerId, startX: e.clientX, startY: e.clientY };
		}
	}

	function handlePointerMove(e) {
		const cv = canvasRef.current;
		if (!cv) return;
		const drag = unitDragRef.current;
		if (drag) return;

		if (!itemDragRef.current && e.pointerType === 'mouse') {
			const st = latestRef.current.state;
			if (!st) return;
			const { cx, cy } = getCanvasCoords(cv, e.clientX, e.clientY);
			let found = null;
			if (st.phase === 'CAROUSEL' && st.carousel) {
				const hitEntry = renderer.hitTestCarouselEntry(st, cx, cy);
				hoveredCarouselIdxRef.current = hitEntry ? hitEntry.index : null;
				if (hitEntry) {
					found = {
						id: `carousel_${hitEntry.index}`,
						carouselIndex: hitEntry.index,
						champId: hitEntry.champId,
						star: 1,
						itemIds: hitEntry.itemId ? [hitEntry.itemId] : [],
					};
				}
			} else if (st.phase === 'COMBAT' && st.combat) {
				const u = renderer.findCombatUnitAt(st, cx, cy, false);
				if (u) found = { ...u, isCombat: true };
			} else {
				const hit = hitTestBoardOrBench(cv, e.clientX, e.clientY);
				if (hit?.area === 'board' && hit.row >= 0 && hit.row < 4) {
					found = st.viewArena?.board?.[hit.row]?.[hit.col] || null;
				} else if (hit?.area === 'bench' && st.self && st.self.scoutSeat === st.self.seatIndex) {
					found = st.self.bench?.[hit.slot] || null;
				}
			}
			onInspectUnit(found, { fromHover: true });
		}
	}

	function handlePointerLeave(e) {
		hoveredCarouselIdxRef.current = null;
		if (e.pointerType === 'mouse' && !unitDragRef.current) {
			onInspectUnit(null, { fromHover: true });
		}
	}

	function handlePointerUp(e) {
		if (unitDragRef.current) return;
		const tc = tapCandidateRef.current;
		if (tc && e.pointerId === tc.pointerId) {
			tapCandidateRef.current = null;
			if (Math.hypot(e.clientX - tc.startX, e.clientY - tc.startY) <= 10) {
				handleTapAt(e.clientX, e.clientY);
			}
		}
	}

	return (
		<div className={`canvas-wrap${isItemDragging ? ' is-item-dragging' : ''}`}>
			{state?.viewArena?.scouters?.length > 0 ? (
				<div id="arenaWatcherBadge" className="arena-watcher-badge" aria-live="polite">
					<EyeIcon size={13} />
					<span>
						{state.self?.scoutSeat === state.self?.seatIndex
							? `Đang xem nhà bạn: ${state.viewArena.scouters.map((v) => v.name).join(', ')}`
							: `Người xem: ${state.viewArena.scouters.map((v) => v.name).join(', ')}`}
					</span>
				</div>
			) : null}
			<canvas
				id="boardCanvas"
				ref={canvasRef}
				width={CANVAS_W}
				height={CANVAS_H}
				className={isDraggingUnit ? 'dragging-unit' : ''}
				onPointerDown={handlePointerDown}
				onPointerMove={handlePointerMove}
				onPointerUp={handlePointerUp}
				onPointerLeave={handlePointerLeave}
			/>
		</div>
	);
}
