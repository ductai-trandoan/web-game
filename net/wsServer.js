const crypto = require('crypto');

const WS_GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';

function encodeFrame(opcode, payloadBuf) {
	const len = payloadBuf.length;
	let header;
	if (len < 126) {
		header = Buffer.allocUnsafe(2);
		header[0] = 0x80 | opcode;
		header[1] = len;
	} else if (len < 65536) {
		header = Buffer.allocUnsafe(4);
		header[0] = 0x80 | opcode;
		header[1] = 126;
		header.writeUInt16BE(len, 2);
	} else {
		header = Buffer.allocUnsafe(10);
		header[0] = 0x80 | opcode;
		header[1] = 127;
		header.writeBigUInt64BE(BigInt(len), 2);
	}
	return Buffer.concat([header, payloadBuf]);
}

class WsClient {
	constructor(socket, id) {
		this.socket = socket;
		this.id = id;
		this.closed = false;
		this.buffer = Buffer.alloc(0);
		this.fragChunks = [];
		this.fragOpcode = 0;
		this.onMessage = null;
		this.onClose = null;

		socket.setNoDelay(true);
		socket.on('data', (chunk) => this._onData(chunk));
		socket.on('close', () => this._handleClose());
		socket.on('error', () => this._handleClose());
	}

	_handleClose() {
		if (this.closed) return;
		this.closed = true;
		if (this.onClose) this.onClose(this);
	}

	sendText(str) {
		if (this.closed || this.socket.destroyed) return;
		try {
			this.socket.write(encodeFrame(0x1, Buffer.from(str, 'utf8')));
		} catch (_) {
			this._handleClose();
		}
	}

	sendJson(obj) {
		this.sendText(JSON.stringify(obj));
	}

	ping() {
		if (this.closed || this.socket.destroyed) return;
		try {
			this.socket.write(encodeFrame(0x9, Buffer.alloc(0)));
		} catch (_) {
			this._handleClose();
		}
	}

	close(code = 1000) {
		if (this.closed) return;
		try {
			const buf = Buffer.allocUnsafe(2);
			buf.writeUInt16BE(code, 0);
			this.socket.write(encodeFrame(0x8, buf));
			this.socket.end();
		} catch (_) {}
		this._handleClose();
	}

	_onData(chunk) {
		this.buffer = Buffer.concat([this.buffer, chunk]);
		while (this.buffer.length >= 2) {
			const b0 = this.buffer[0];
			const b1 = this.buffer[1];
			const fin = (b0 & 0x80) !== 0;
			const opcode = b0 & 0x0f;
			const masked = (b1 & 0x80) !== 0;
			let payloadLen = b1 & 0x7f;
			let offset = 2;

			if (payloadLen === 126) {
				if (this.buffer.length < offset + 2) return;
				payloadLen = this.buffer.readUInt16BE(offset);
				offset += 2;
			} else if (payloadLen === 127) {
				if (this.buffer.length < offset + 8) return;
				const bigLen = this.buffer.readBigUInt64BE(offset);
				if (bigLen > 8_000_000n) {
					this.close(1009);
					return;
				}
				payloadLen = Number(bigLen);
				offset += 8;
			}

			const maskLen = masked ? 4 : 0;
			if (this.buffer.length < offset + maskLen + payloadLen) return;

			let maskKey = null;
			if (masked) {
				maskKey = this.buffer.subarray(offset, offset + 4);
				offset += 4;
			}

			const payload = Buffer.from(this.buffer.subarray(offset, offset + payloadLen));
			this.buffer = this.buffer.subarray(offset + payloadLen);

			if (masked && maskKey) {
				for (let i = 0; i < payload.length; i++) {
					payload[i] ^= maskKey[i & 3];
				}
			}

			if (opcode === 0x8) {
				this.close(1000);
				return;
			}
			if (opcode === 0x9) {
				if (!this.closed && !this.socket.destroyed) {
					this.socket.write(encodeFrame(0xA, payload));
				}
				continue;
			}
			if (opcode === 0xA) continue;

			if (opcode === 0x1 || opcode === 0x2) {
				if (fin) {
					if (this.onMessage) this.onMessage(payload.toString('utf8'));
				} else {
					this.fragOpcode = opcode;
					this.fragChunks = [payload];
				}
			} else if (opcode === 0x0) {
				this.fragChunks.push(payload);
				if (fin) {
					const full = Buffer.concat(this.fragChunks);
					this.fragChunks = [];
					this.fragOpcode = 0;
					if (this.onMessage) this.onMessage(full.toString('utf8'));
				}
			}
		}
	}
}

function attachWebSocketServer(httpServer, { onConnect, onMessage, onDisconnect }) {
	let nextId = 1;
	const clients = new Set();

	httpServer.on('upgrade', (req, socket) => {
		const upgrade = (req.headers['upgrade'] || '').toLowerCase();
		const key = req.headers['sec-websocket-key'];
		if (upgrade !== 'websocket' || !key) {
			socket.destroy();
			return;
		}
		const accept = crypto.createHash('sha1').update(key + WS_GUID).digest('base64');
		const headers = [
			'HTTP/1.1 101 Switching Protocols',
			'Upgrade: websocket',
			'Connection: Upgrade',
			`Sec-WebSocket-Accept: ${accept}`,
			'',
			'',
		].join('\r\n');
		socket.write(headers);

		const client = new WsClient(socket, `ws_${nextId++}`);
		clients.add(client);

		client.onMessage = (raw) => {
			if (onMessage) onMessage(client, raw);
		};
		client.onClose = () => {
			clients.delete(client);
			if (onDisconnect) onDisconnect(client);
		};

		if (onConnect) onConnect(client);
	});

	// Keep WebSocket alive through Cloudflare/reverse-proxy idle timeouts
	const heartbeatTimer = setInterval(() => {
		for (const c of clients) c.ping();
	}, 25000);
	if (typeof heartbeatTimer.unref === 'function') heartbeatTimer.unref();
	httpServer.on('close', () => clearInterval(heartbeatTimer));

	return {
		clients,
		broadcastJson(obj) {
			const txt = JSON.stringify(obj);
			for (const c of clients) c.sendText(txt);
		},
	};
}

module.exports = { attachWebSocketServer };
