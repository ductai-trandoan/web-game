const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { attachWebSocketServer } = require('./net/wsServer');
const { MatchEngine } = require('./engine/matchEngine');

const PUBLIC_DIR = path.join(__dirname, 'public');
const DATA_FILE = path.join(__dirname, 'data', 'gameData.json');

const MIME = {
	'.html': 'text/html; charset=utf-8',
	'.css': 'text/css; charset=utf-8',
	'.js': 'application/javascript; charset=utf-8',
	'.json': 'application/json; charset=utf-8',
	'.svg': 'image/svg+xml',
	'.png': 'image/png',
};

function getLanUrls(port) {
	const ifaces = os.networkInterfaces();
	const radmin = [];
	const lan = [];
	for (const [name, addrs] of Object.entries(ifaces)) {
		for (const addr of addrs || []) {
			if (addr.family !== 'IPv4' || addr.internal) continue;
			const url = `http://${addr.address}:${port}`;
			if (addr.address.startsWith('26.') || name.toLowerCase().includes('radmin')) {
				radmin.push({ name, address: addr.address, url });
			} else {
				lan.push({ name, address: addr.address, url });
			}
		}
	}
	return { radmin, lan };
}

function createGameServer(port = Number(process.env.PORT) || 3000) {
	const match = new MatchEngine(() => {});

	const server = http.createServer((req, res) => {
		const cleanUrl = (req.url || '/').split('?')[0];
		if (cleanUrl === '/api/data') {
			fs.readFile(DATA_FILE, (err, buf) => {
				if (err) {
					res.writeHead(500);
					res.end('Missing gameData.json');
					return;
				}
				res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
				res.end(buf);
			});
			return;
		}

		let rel = cleanUrl === '/' ? 'index.html' : cleanUrl.replace(/^\/+/, '');
		rel = path.normalize(rel).replace(/^(\.\.(\/|\\|$))+/, '');
		const filePath = path.join(PUBLIC_DIR, rel);
		if (!filePath.startsWith(PUBLIC_DIR)) {
			res.writeHead(403);
			res.end('Forbidden');
			return;
		}
		fs.readFile(filePath, (err, content) => {
			if (err) {
				res.writeHead(404);
				res.end('Not found');
				return;
			}
			const ext = path.extname(filePath).toLowerCase();
			res.writeHead(200, {
				'Content-Type': MIME[ext] || 'application/octet-stream',
				'Cache-Control': ext === '.png' ? 'public, max-age=3600' : 'no-store, no-cache, must-revalidate',
			});
			res.end(content);
		});
	});

	const wsHub = attachWebSocketServer(server, {
		onConnect(client) {
			match.registerClient(client, `Player_${client.id.replace('ws_', '')}`);
		},
		onMessage(client, raw) {
			try {
				const msg = JSON.parse(raw);
				const res = match.handleAction(client.id, msg);
				if (res && !res.ok && res.error) {
					client.sendJson({ type: 'toast', kind: 'error', message: res.error });
				}
			} catch (_) {
				client.sendJson({ type: 'toast', kind: 'error', message: 'Gói tin không hợp lệ.' });
			}
		},
		onDisconnect(client) {
			match.unregisterClient(client.id);
		},
	});

	match.onBroadcastState = () => match.broadcast();

	return {
		server,
		match,
		listen(cb) {
			return server.listen(port, '0.0.0.0', () => {
				const actualPort = server.address().port;
				if (cb) cb(actualPort);
			});
		},
		close() {
			match._stopLoop();
			for (const c of wsHub.clients) c.close(1001);
			if (typeof server.closeAllConnections === 'function') server.closeAllConnections();
			return new Promise((resolve) => server.close(() => resolve()));
		},
	};
}

if (require.main === module) {
	const port = Number(process.env.PORT) || 3000;
	const app = createGameServer(port);
	app.listen((actualPort) => {
		const { radmin, lan } = getLanUrls(actualPort);
		console.log('==========================================================');
		console.log('   TEAMFIGHT CRAFTIC 3D - WEB HOST SERVER (LAN / RADMIN)');
		console.log('==========================================================');
		try {
			const appJsPath = path.join(PUBLIC_DIR, 'app.js');
			const appJsSrc = fs.existsSync(appJsPath) ? fs.readFileSync(appJsPath, 'utf8') : '';
			const is3dBundle = appJsSrc.includes('createArena3DRenderer');
			console.log(` Client     : ${is3dBundle ? 'Ban 3D Three.js [OK]' : '[CANH BAO] Ban 2D CU! Hay chay: npm install && npm run build'}`);
		} catch (_) {}
		console.log(` Host local : http://localhost:${actualPort}`);
		if (radmin.length > 0) {
			for (const r of radmin) console.log(` Radmin VPN : ${r.url}  [${r.name}]`);
		}
		if (lan.length > 0) {
			for (const l of lan) console.log(` LAN IP     : ${l.url}  [${l.name}]`);
		}
		if (radmin.length === 0 && lan.length === 0) {
			console.log(` Network    : http://<IP-Radmin-cua-ban>:${actualPort}`);
		}
		console.log('----------------------------------------------------------');
		console.log(' Nguoi choi khac mo trinh duyet va truy cap IP Radmin + Port!');
		console.log(` Neu khong ket noi duoc: mo port TCP ${actualPort} trong Windows Firewall.`);
		console.log('==========================================================');
	});
}

module.exports = { createGameServer };
