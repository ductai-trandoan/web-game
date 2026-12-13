export const CANVAS_W = 860;
export const CANVAS_H = 620;

export const HEX_W = 90;
export const TILE_W = HEX_W;
export const HEX_RX = HEX_W / 2;
export const HEX_RY = 38;
export const HEX_ROW_H = 57;

export const BOARD_X = (CANVAS_W - 7.5 * HEX_W) / 2; // 92.5
export const BOARD_Y = 16;

export const BENCH_Y = BOARD_Y + 7 * HEX_ROW_H + 2 * HEX_RY + 26; // 517
export const BENCH_W = 78;
export const BENCH_H = 62;
export const BENCH_X = (CANVAS_W - 9 * BENCH_W) / 2;

export const COST_COLORS = {
	0: '#e879f9',
	1: '#8a9199',
	2: '#3fb86a',
	3: '#3a8fe0',
	4: '#b050d8',
	5: '#e8b030',
	6: '#f43f5e',
	7: '#a855f7',
};

export function hexCenter(vr, c) {
	const offset = vr % 2 === 1 ? HEX_W * 0.5 : 0;
	return {
		x: BOARD_X + offset + (c + 0.5) * HEX_W,
		y: BOARD_Y + HEX_RY + vr * HEX_ROW_H,
	};
}

export function pointInHex(px, py, cx, cy, rx = HEX_RX, ry = HEX_RY) {
	const dx = Math.abs(px - cx);
	const dy = Math.abs(py - cy);
	if (dx > rx || dy > ry) return false;
	return dy / ry + 0.5 * (dx / rx) <= 1.001;
}

export function toScreen(tileX, tileZ) {
	const vrFloat = 7.5 - tileZ;
	const stagger = 0.25 * (1 - Math.cos(Math.PI * vrFloat));
	return {
		x: BOARD_X + (tileX + stagger) * HEX_W,
		y: BOARD_Y + HEX_RY + vrFloat * HEX_ROW_H,
	};
}

export function getCanvasCoords(canvas, clientX, clientY) {
	const rect = canvas.getBoundingClientRect();
	const scaleX = canvas.width / Math.max(1, rect.width);
	const scaleY = canvas.height / Math.max(1, rect.height);
	return {
		cx: (clientX - rect.left) * scaleX,
		cy: (clientY - rect.top) * scaleY,
	};
}

export function hitTestBoardOrBench(canvas, clientX, clientY) {
	const { cx, cy } = getCanvasCoords(canvas, clientX, clientY);
	for (let vr = 0; vr < 8; vr++) {
		for (let c = 0; c < 7; c++) {
			const hc = hexCenter(vr, c);
			if (pointInHex(cx, cy, hc.x, hc.y, HEX_RX, HEX_RY)) {
				return { area: 'board', visualRow: vr, row: 7 - vr, col: c };
			}
		}
	}
	if (cx >= BENCH_X && cx < BENCH_X + 9 * BENCH_W && cy >= BENCH_Y && cy < BENCH_Y + BENCH_H) {
		const slot = Math.floor((cx - BENCH_X) / BENCH_W);
		return { area: 'bench', slot };
	}
	return null;
}

export function hitTestDropTile(cx, cy) {
	let best = null;
	let bestDist = 1.08;
	for (let vr = 4; vr < 8; vr++) {
		for (let c = 0; c < 7; c++) {
			const hc = hexCenter(vr, c);
			if (pointInHex(cx, cy, hc.x, hc.y, HEX_RX, HEX_RY)) {
				return { area: 'board', row: 7 - vr, col: c };
			}
			const d = Math.hypot((cx - hc.x) / HEX_RX, (cy - hc.y) / HEX_RY);
			if (d <= bestDist) {
				bestDist = d;
				best = { area: 'board', row: 7 - vr, col: c };
			}
		}
	}
	if (best) return best;
	if (cy >= BENCH_Y - 12 && cy <= BENCH_Y + BENCH_H + 12) {
		const slot = Math.floor((cx - BENCH_X) / BENCH_W);
		if (slot >= 0 && slot < 9) {
			return { area: 'bench', slot };
		}
	}
	return null;
}

export function sameLoc(a, b) {
	if (!a || !b || a.area !== b.area) return false;
	if (a.area === 'board') return a.row === b.row && a.col === b.col;
	return a.slot === b.slot;
}
