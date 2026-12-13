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
import { soundEngine } from '../audio/soundEngine.js';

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
	fallbackRenderer,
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
	const [use2DFallback, setUse2DFallback] = useState(false);
	const [camPreset, setCamPreset] = useState('tactical');

	const glMountRef = useRef(null);
	const hudCanvasRef = useRef(null);
	const fallbackCanvasRef = useRef(null);

	const unitDragRef = useRef(null);
	const orbitDragRef = useRef(null);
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
		use2DFallback,
	};

	const is3DActive = Boolean(renderer?.is3D && !use2DFallback);

	// Mount & run 3D renderer (or 2D fallback)
	useEffect(() => {
		let cancelled = false;
		let handle = 0;

		if (renderer?.is3D && !use2DFallback) {
			const glEl = glMountRef.current;
			const hudEl = hudCanvasRef.current;
			if (!glEl || !hudEl) return;
			const ok = renderer.attach(glEl, hudEl);
			if (!ok) {
				setUse2DFallback(true);
				return;
			}

			const onResize = () => renderer.resize();
			window.addEventListener('resize', onResize);
			const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onResize) : null;
			if (ro) ro.observe(glEl);

			const tick = (now) => {
				if (cancelled) return;
				const cur = latestRef.current;
				if (cur.state?.phase !== 'CAROUSEL') {
					hoveredCarouselIdxRef.current = null;
				}
				try {
					renderer.renderFrame(now || performance.now(), {
						state: cur.state,
						byChamp: cur.byChamp,
						byItem: cur.byItem,
						manifest: cur.manifest,
						selectedLoc: cur.selectedLoc,
						unitDrag: unitDragRef.current,
						itemDrag: itemDragRef.current,
						hoveredCarouselIdx: hoveredCarouselIdxRef.current,
					});
				} catch (frameErr) {
					console.error('[BoardCanvas] 3D renderFrame error:', frameErr);
				}
				handle = renderer.afterDraw(tick);
			};
			handle = requestAnimationFrame(tick);

			return () => {
				cancelled = true;
				if (handle > 0) cancelAnimationFrame(handle);
				window.removeEventListener('resize', onResize);
				if (ro) ro.disconnect();
				renderer.dispose();
			};
		}

		// Graceful 2D fallback loop
		const active2D = fallbackRenderer || renderer;
		const tick2D = (now) => {
			if (cancelled) return;
			const cv = fallbackCanvasRef.current;
			if (cv && active2D && !active2D.is3D) {
				const ctx = cv.getContext('2d');
				const cur = latestRef.current;
				if (cur.state?.phase !== 'CAROUSEL') hoveredCarouselIdxRef.current = null;
				active2D.renderFrame(ctx, cv, now, {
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
			handle = requestAnimationFrame(tick2D);
		};
		handle = requestAnimationFrame(tick2D);
		return () => {
			cancelled = true;
			cancelAnimationFrame(handle);
		};
	}, [renderer, fallbackRenderer, use2DFallback, itemDragRef]);

	function checkOverSellZone(clientX, clientY) {
		for (const ref of sellZoneRefs) {
			const el = ref?.current;
			if (el && isPointInsideRect(clientX, clientY, el.getBoundingClientRect())) {
				return true;
			}
		}
		return false;
	}

	function hitBoardOrBench(clientX, clientY) {
		if (is3DActive) {
			return renderer.hitTestBoardOrBenchClient(clientX, clientY);
		}
		const cv = fallbackCanvasRef.current;
		return cv ? hitTestBoardOrBench(cv, clientX, clientY) : null;
	}

	function hitDrop(clientX, clientY) {
		if (is3DActive) {
			return renderer.hitTestDropClient(clientX, clientY);
		}
		const cv = fallbackCanvasRef.current;
		if (!cv) return null;
		const { cx, cy } = getCanvasCoords(cv, clientX, clientY);
		return hitTestDropTile(cx, cy);
	}

	function hitCombatUnit(st, clientX, clientY, ownOnly = false) {
		if (is3DActive) {
			return renderer.findCombatUnitAtClient(st, clientX, clientY, ownOnly);
		}
		const cv = fallbackCanvasRef.current;
		const active2D = fallbackRenderer || renderer;
		if (!cv || !active2D || active2D.is3D) return null;
		const { cx, cy } = getCanvasCoords(cv, clientX, clientY);
		return active2D.findCombatUnitAt(st, cx, cy, ownOnly);
	}

	function hitCarousel(st, clientX, clientY) {
		if (is3DActive) {
			return renderer.hitTestCarouselClient(st, clientX, clientY);
		}
		const cv = fallbackCanvasRef.current;
		const active2D = fallbackRenderer || renderer;
		if (!cv || !active2D || active2D.is3D) return null;
		const { cx, cy } = getCanvasCoords(cv, clientX, clientY);
		return active2D.hitTestCarouselEntry(st, cx, cy);
	}

	function handleTapAt(clientX, clientY) {
		const cur = latestRef.current;
		const st = cur.state;
		if (!st) return;

		if (st.phase === 'CAROUSEL' && st.carousel) {
			const hitEntry = hitCarousel(st, clientX, clientY);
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
			soundEngine.playUi('carousel');
			send({ type: 'pick_carousel', index: hitEntry.index });
			return;
		}

		if (st.phase === 'COMBAT' && st.combat) {
			const u = hitCombatUnit(st, clientX, clientY, false);
			if (u) {
				onInspectUnit({ ...u, isCombat: true });
			} else {
				onInspectUnit(null);
			}
			return;
		}

		if (!st.self || st.self.eliminated) return;
		if (st.self.scoutSeat !== st.self.seatIndex) {
			const hit = hitBoardOrBench(clientX, clientY);
			const scoutUnit = hit?.area === 'board' ? st.viewArena?.board?.[hit.row]?.[hit.col] : null;
			if (scoutUnit) onInspectUnit(scoutUnit);
			else {
				onInspectUnit(null);
				showToast('Đang do thám nhà khác — bấm Về sân nhà để thao tác.');
			}
			return;
		}

		const hit = hitBoardOrBench(clientX, clientY);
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
			soundEngine.playUi('equip');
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
				soundEngine.playUi('pickup');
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

		soundEngine.playUi('drop');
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

		const el = canvasRef.current;
		if (el && e) {
			try {
				if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
			} catch (_) {}
		}
		if (isCancel) return;

		if (drag.active && e) {
			const finalOverSell = checkOverSellZone(e.clientX, e.clientY) || drag.overSell;
			const finalDrop = hitDrop(e.clientX, e.clientY) || drag.hoverLoc;
			const champName = latestRef.current.byChamp[drag.unit?.champId]?.displayName || 'tướng';
			if (finalOverSell) {
				soundEngine.playUi('sell');
				send({ type: 'sell_unit', loc: drag.fromLoc });
				setSelectedLoc(null);
				onInspectUnit(null);
				announceSr(`Đã bán ${champName}`);
			} else if (finalDrop && !sameLoc(drag.fromLoc, finalDrop)) {
				soundEngine.playUi('drop');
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
			if (orbitDragRef.current && e.pointerId === orbitDragRef.current.pointerId) {
				const dx = e.clientX - orbitDragRef.current.lastX;
				const dy = e.clientY - orbitDragRef.current.lastY;
				orbitDragRef.current.lastX = e.clientX;
				orbitDragRef.current.lastY = e.clientY;
				if (renderer?.is3D && !latestRef.current.use2DFallback) {
					renderer.orbitCamera(dx, dy);
				}
				return;
			}

			const drag = unitDragRef.current;
			if (!drag || e.pointerId !== drag.pointerId) return;

			if (!latestRef.current.use2DFallback && renderer?.is3D) {
				drag.worldPos = renderer.projectDragClient(e.clientX, e.clientY);
			} else if (fallbackCanvasRef.current) {
				const { cx, cy } = getCanvasCoords(fallbackCanvasRef.current, e.clientX, e.clientY);
				drag.cx = cx;
				drag.cy = cy;
			}

			if (!drag.active && Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) > 7) {
				drag.active = true;
				setIsDraggingUnit(true);
				soundEngine.playUi('pickup');
				onInspectUnit(drag.unit);
			}
			if (drag.active) {
				drag.hoverLoc = hitDrop(e.clientX, e.clientY);
				const overSell = checkOverSellZone(e.clientX, e.clientY);
				if (overSell !== drag.overSell) {
					drag.overSell = overSell;
					onOverSellChange(overSell);
				}
			}
		};

		const onDocPointerUp = (e) => {
			if (orbitDragRef.current && e.pointerId === orbitDragRef.current.pointerId) {
				orbitDragRef.current = null;
				return;
			}
			if (unitDragRef.current && e.pointerId === unitDragRef.current.pointerId) {
				finishUnitDrag(e, false);
			}
		};

		const onDocPointerCancel = (e) => {
			if (orbitDragRef.current?.pointerId === e.pointerId) orbitDragRef.current = null;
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
	}, [renderer]);

	function handlePointerDown(e) {
		soundEngine.unlock();
		// Right-click or middle-click drags orbit the 3D camera
		if ((e.button === 2 || e.button === 1) && is3DActive) {
			orbitDragRef.current = { pointerId: e.pointerId, lastX: e.clientX, lastY: e.clientY };
			return;
		}
		if (e.button !== 0 || unitDragRef.current || itemDragRef.current) return;
		const st = latestRef.current.state;

		const isOwnView = Boolean(st && st.self && st.self.scoutSeat === st.self.seatIndex);
		const canManageBench = Boolean(isOwnView && (st.phase === 'PLANNING' || st.phase === 'COMBAT'));
		const hit = canManageBench ? hitBoardOrBench(e.clientX, e.clientY) : null;
		const hitUnit = getOwnedUnitAtLoc(st, hit);

		if (canManageBench && hit && hitUnit && (st.phase === 'PLANNING' || hit.area === 'bench')) {
			const fromLoc =
				hit.area === 'board'
					? { area: 'board', row: hit.row, col: hit.col }
					: { area: 'bench', slot: hit.slot };
			const worldPos = is3DActive ? renderer.projectDragClient(e.clientX, e.clientY) : null;
			const coords2d =
				!is3DActive && fallbackCanvasRef.current
					? getCanvasCoords(fallbackCanvasRef.current, e.clientX, e.clientY)
					: { cx: 0, cy: 0 };

			unitDragRef.current = {
				pointerId: e.pointerId,
				startX: e.clientX,
				startY: e.clientY,
				cx: coords2d.cx,
				cy: coords2d.cy,
				worldPos,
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
		if (unitDragRef.current || orbitDragRef.current) return;

		if (!itemDragRef.current && e.pointerType === 'mouse') {
			const st = latestRef.current.state;
			if (!st) return;
			let found = null;
			if (st.phase === 'CAROUSEL' && st.carousel) {
				const hitEntry = hitCarousel(st, e.clientX, e.clientY);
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
				const u = hitCombatUnit(st, e.clientX, e.clientY, false);
				if (u) found = { ...u, isCombat: true };
			} else {
				const hit = hitBoardOrBench(e.clientX, e.clientY);
				if (hit?.area === 'board' && hit.row >= 0 && hit.row < 4) {
					found = st.viewArena?.board?.[hit.row]?.[hit.col] || null;
				} else if (hit?.area === 'board' && hit.row >= 4 && hit.row < 8) {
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
		if (unitDragRef.current || orbitDragRef.current) return;
		const tc = tapCandidateRef.current;
		if (tc && e.pointerId === tc.pointerId) {
			tapCandidateRef.current = null;
			if (Math.hypot(e.clientX - tc.startX, e.clientY - tc.startY) <= 10) {
				handleTapAt(e.clientX, e.clientY);
			}
		}
	}

	function handleWheel(e) {
		if (!is3DActive) return;
		renderer.zoomCamera(e.deltaY);
	}

	function applyCamPreset(preset) {
		setCamPreset(preset);
		if (is3DActive) renderer.setCameraPreset(preset);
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

			{is3DActive ? (
				<div className="cam-toolbar" role="toolbar" aria-label="Góc nhìn 3D">
					{[
						{ id: 'tactical', label: '3D Chiến thuật' },
						{ id: 'closeup', label: 'Cận cảnh' },
						{ id: 'topdown', label: 'Trên cao' },
					].map((p) => (
						<button
							key={p.id}
							type="button"
							className={`cam-btn${camPreset === p.id ? ' active' : ''}`}
							onClick={() => applyCamPreset(p.id)}
							title="Chuột phải để xoay góc nhìn · Cuộn chuột để thu phóng"
						>
							{p.label}
						</button>
					))}
				</div>
			) : use2DFallback ? (
				<div className="cam-toolbar" role="status" aria-live="polite">
					<span className="cam-btn" style={{ cursor: 'default', opacity: 0.92 }}>
						2D dự phòng (WebGL tắt/lỗi{renderer?.getInitError?.() ? `: ${renderer.getInitError()}` : ''})
					</span>
					<button
						type="button"
						className="cam-btn active"
						onClick={() => setUse2DFallback(false)}
					>
						Thử lại 3D
					</button>
				</div>
			) : null}

			{is3DActive ? (
				<div
					id="boardCanvas"
					ref={canvasRef}
					className={`arena-stage-3d${isDraggingUnit ? ' dragging-unit' : ''}`}
					onPointerDown={handlePointerDown}
					onPointerMove={handlePointerMove}
					onPointerUp={handlePointerUp}
					onPointerLeave={handlePointerLeave}
					onWheel={handleWheel}
					onContextMenu={(e) => e.preventDefault()}
				>
					<div ref={glMountRef} className="arena-gl-layer" />
					<canvas ref={hudCanvasRef} className="arena-hud-layer" />
				</div>
			) : (
				<canvas
					id="boardCanvas"
					ref={(el) => {
						fallbackCanvasRef.current = el;
						if (canvasRef) canvasRef.current = el;
					}}
					width={CANVAS_W}
					height={CANVAS_H}
					className={isDraggingUnit ? 'dragging-unit' : ''}
					onPointerDown={handlePointerDown}
					onPointerMove={handlePointerMove}
					onPointerUp={handlePointerUp}
					onPointerLeave={handlePointerLeave}
				/>
			)}
		</div>
	);
}
