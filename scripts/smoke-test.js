const assert = require('assert');
const http = require('http');
const net = require('net');
const crypto = require('crypto');
const { createGameServer } = require('../server');

function encodeClientFrame(str) {
	const payload = Buffer.from(str, 'utf8');
	const len = payload.length;
	const mask = crypto.randomBytes(4);
	let header;
	if (len < 126) {
		header = Buffer.allocUnsafe(2);
		header[0] = 0x81;
		header[1] = 0x80 | len;
	} else {
		header = Buffer.allocUnsafe(4);
		header[0] = 0x81;
		header[1] = 0x80 | 126;
		header.writeUInt16BE(len, 2);
	}
	const masked = Buffer.allocUnsafe(len);
	for (let i = 0; i < len; i++) masked[i] = payload[i] ^ mask[i & 3];
	return Buffer.concat([header, mask, masked]);
}

function connectWsClient(port, name) {
	return new Promise((resolve, reject) => {
		const socket = net.createConnection({ host: '127.0.0.1', port }, () => {
			const key = crypto.randomBytes(16).toString('base64');
			socket.write([
				'GET / HTTP/1.1',
				`Host: 127.0.0.1:${port}`,
				'Upgrade: websocket',
				'Connection: Upgrade',
				`Sec-WebSocket-Key: ${key}`,
				'Sec-WebSocket-Version: 13',
				'',
				'',
			].join('\r\n'));
		});

		let upgraded = false;
		let buf = Buffer.alloc(0);
		const client = {
			lastState: null,
			eventsSeen: [],
			send(obj) {
				socket.write(encodeClientFrame(JSON.stringify(obj)));
			},
			close() {
				socket.end();
			},
		};

		socket.on('data', (chunk) => {
			buf = Buffer.concat([buf, chunk]);
			if (!upgraded) {
				const idx = buf.indexOf('\r\n\r\n');
				if (idx < 0) return;
				const head = buf.subarray(0, idx).toString('utf8');
				assert(head.includes('101 Switching Protocols'), 'Expected 101 handshake');
				upgraded = true;
				buf = buf.subarray(idx + 4);
				client.send({ type: 'set_name', name });
				resolve(client);
			}
			while (buf.length >= 2) {
				let len = buf[1] & 0x7f;
				let off = 2;
				if (len === 126) {
					if (buf.length < 4) return;
					len = buf.readUInt16BE(2);
					off = 4;
				} else if (len === 127) {
					if (buf.length < 10) return;
					len = Number(buf.readBigUInt64BE(2));
					off = 10;
				}
				if (buf.length < off + len) return;
				const payload = buf.subarray(off, off + len).toString('utf8');
				buf = buf.subarray(off + len);
				try {
					const msg = JSON.parse(payload);
					if (msg.type === 'state') {
						client.lastState = msg;
						if (msg.combat?.events?.length) client.eventsSeen.push(...msg.combat.events);
					}
				} catch (_) {}
			}
		});
		socket.on('error', reject);
	});
}

function httpGet(port, path) {
	return new Promise((resolve, reject) => {
		http.get(`http://127.0.0.1:${port}${path}`, (res) => {
			const chunks = [];
			res.on('data', (c) => chunks.push(c));
			res.on('end', () => {
				const buf = Buffer.concat(chunks);
				resolve({ status: res.statusCode, headers: res.headers, body: buf.toString('utf8'), buf });
			});
		}).on('error', reject);
	});
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
	const timeout = setTimeout(() => { console.error('TIMEOUT!'); process.exit(2); }, 20000);
	const app = createGameServer(0);
	await new Promise((r) => app.listen(r));
	const port = app.server.address().port;
	console.log(`[Smoke] Server listening on 0.0.0.0:${port}`);

	const homeRes = await httpGet(port, '/');
	assert.strictEqual(homeRes.status, 200);
	assert(homeRes.body.includes('Teamfight Craftic'));
	console.log('[Smoke] GET / OK');

	const dataRes = await httpGet(port, '/api/data');
	assert.strictEqual(dataRes.status, 200);
	const parsedData = JSON.parse(dataRes.body);
	assert(parsedData.champions.length >= 109, 'Expected 109+ champions');
	console.log('[Smoke] GET /api/data OK:', parsedData.champions.length);

	const manRes = await httpGet(port, '/assets/manifest.json');
	assert.strictEqual(manRes.status, 200);
	const manifest = JSON.parse(manRes.body);
	assert(Object.keys(manifest.mobs || {}).length >= 116, 'Expected 116 mob assets');
	assert(Object.keys(manifest.mobModels || {}).length >= 116, 'Expected 116 mob models');
	assert(Object.keys(manifest.items || {}).length >= 115, 'Expected 115 item assets');
	assert(Object.keys(manifest.traits || {}).length >= 38, 'Expected 38 trait assets');
	const sampleMob = await httpGet(port, manifest.mobs.wildfire);
	assert.strictEqual(sampleMob.status, 200);
	assert.strictEqual(sampleMob.headers['content-type'], 'image/png');
	assert(sampleMob.buf.length > 80, 'Expected valid mob PNG');
	const sampleItem = await httpGet(port, manifest.items.infinity_edge.src);
	assert.strictEqual(sampleItem.status, 200);
	assert.strictEqual(sampleItem.headers['content-type'], 'image/png');
	assert(sampleItem.buf.length > 80, 'Expected valid item PNG');
	console.log('[Smoke] GET /assets/manifest.json & sample PNGs OK');

	const c1 = await connectWsClient(port, 'HostUser');
	const c2 = await connectWsClient(port, 'RadminGuest');
	await wait(120);
	assert.strictEqual(c1.lastState.lobbyPlayers.length, 2);
	console.log('[Smoke] 2 WS clients connected OK');

	// Start 8-player match (2 humans + 6 bots) -> starts at 1-1 CAROUSEL
	c1.send({ type: 'start_match' });
	await wait(140);
	console.log('[Smoke] phase after start:', c1.lastState?.phase, c1.lastState?.stageLabel);
	assert.strictEqual(c1.lastState.phase, 'CAROUSEL');
	assert.strictEqual(c1.lastState.stageLabel, '1-1');
	assert.strictEqual(c1.lastState.carousel?.entries?.length, 9);
	assert.strictEqual(c1.lastState.standings.length, 8);
	assert.strictEqual(c1.lastState.livingHumans, 2);

	// Wait until Wave 0 unlocks (~2.5s) then c1 & c2 pick entries 0 and 1
	for (let t = 0; t < 40 && !c1.lastState?.carousel?.myUnlocked; t++) {
		await wait(120);
	}
	assert.strictEqual(c1.lastState.carousel.myUnlocked, true, 'Carousel wave 0 should unlock');
	c1.send({ type: 'pick_carousel', index: 0 });
	c2.send({ type: 'pick_carousel', index: 1 });
	for (let t = 0; t < 60 && c1.lastState?.phase === 'CAROUSEL'; t++) {
		await wait(150);
	}
	console.log('[Smoke] phase after carousel:', c1.lastState?.phase, c1.lastState?.stageLabel);
	assert.strictEqual(c1.lastState.phase, 'PLANNING');
	assert.strictEqual(c1.lastState.stageLabel, '1-2');
	assert(c1.lastState.self.bench.some(Boolean), 'Expected carousel champion on bench');
	assert(c1.lastState.self.itemBench.length >= 1, 'Expected carousel item in itemBench');

	// Deploy bench[0] to board[2][3] & pin trait
	c1.send({ type: 'move_unit', from: { area: 'bench', slot: 0 }, to: { area: 'board', row: 2, col: 3 } });
	c1.send({ type: 'pin_trait', originKey: 'MYTHIC' });
	await wait(80);
	assert.strictEqual(c1.lastState.self.board[2][3] !== null, true);
	assert.strictEqual(c1.lastState.self.pinnedOrigin, 'MYTHIC');
	console.log('[Smoke] move & pin OK');

	// Test 2-player Skip Vote: c1 alone MUST wait; c2 joining starts COMBAT
	c1.send({ type: 'skip_planning' });
	await wait(80);
	assert.strictEqual(c1.lastState.phase, 'PLANNING', 'Must wait for 2nd player skip');
	assert.strictEqual(c1.lastState.skipVotes, 1);
	console.log('[Smoke] 1/2 skip vote OK');

	c2.send({ type: 'skip_planning' });
	await wait(120);
	assert.strictEqual(c1.lastState.phase, 'COMBAT', '2/2 skip should start COMBAT');
	console.log('[Smoke] 2/2 skip -> COMBAT OK');

	// Wait for combat ticks
	await wait(900);
	assert(c1.lastState.combat && c1.lastState.combat.elapsedSec > 0, 'Combat should advance');
	assert(c1.eventsSeen.some((e) => e.type === 'attack' || e.type === 'hit'), 'Expected attack/hit VFX events in combat');
	console.log('[Smoke] combat tick OK:', c1.lastState.combat.elapsedSec, '| events captured:', c1.eventsSeen.length);

	// Test individual leave: c2 leaves -> only c2 eliminated, c1 keeps playing
	c2.send({ type: 'leave_match' });
	await wait(120);
	assert.strictEqual(c1.lastState.livingHumans, 1);
	assert.notStrictEqual(c1.lastState.phase, 'LOBBY');
	console.log('[Smoke] c2 leave OK');

	// Test last player leave -> resets cleanly back to LOBBY
	c1.send({ type: 'leave_match' });
	await wait(120);
	assert.strictEqual(c1.lastState.phase, 'LOBBY');
	console.log('[Smoke] c1 leave -> LOBBY OK');

	c1.close();
	c2.close();
	console.log('[Smoke] closing server...');
	await app.close();
	clearTimeout(timeout);
	console.log('[Smoke] ALL ASSERTIONS PASSED!');
	process.exit(0);
})().catch((err) => {
	console.error(err);
	process.exit(1);
});
