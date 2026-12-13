const fs = require('fs');
const path = require('path');
const { spawn, execFileSync } = require('child_process');
const { createGameServer } = require('../server');

function findCloudflared() {
	const candidates = [
		'C:\\Program Files (x86)\\cloudflared\\cloudflared.exe',
		'C:\\Program Files\\cloudflared\\cloudflared.exe',
		path.join(process.env.LOCALAPPDATA || '', 'Microsoft', 'WinGet', 'Links', 'cloudflared.exe'),
	];
	for (const p of candidates) {
		if (p && fs.existsSync(p)) return p;
	}
	try {
		const out = execFileSync('where.exe', ['cloudflared'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
		const first = out.split(/\r?\n/).map((s) => s.trim()).find(Boolean);
		if (first) return first;
	} catch (_) {}
	return null;
}

const port = Number(process.env.PORT) || 3000;
const app = createGameServer(port);

app.server.on('error', (err) => {
	if (err.code === 'EADDRINUSE') {
		console.error(`[Loi] Cong ${port} dang bi chiem boi mot tien trinh server cu! Hay tat cua so Public Host / Server cu roi mo lai.`);
	} else {
		console.error(`[Loi] Khong the mo cong ${port}: ${err.message}`);
	}
	process.exit(1);
});

app.listen((actualPort) => {
	console.log('==========================================================');
	console.log('   TEAMFIGHT CRAFTIC 3D - PUBLIC TUNNEL HOST');
	console.log('==========================================================');
	try {
		const appJsPath = path.join(__dirname, '..', 'public', 'app.js');
		const appJsSrc = fs.existsSync(appJsPath) ? fs.readFileSync(appJsPath, 'utf8') : '';
		const is3dBundle = appJsSrc.includes('createArena3DRenderer');
		console.log(` Client    : ${is3dBundle ? 'Ban 3D Three.js [OK]' : '[CANH BAO] Ban 2D CU! Hay chay: npm install && npm run build'}`);
	} catch (_) {}
	console.log(` Local URL : http://localhost:${actualPort}`);

	const cfBin = findCloudflared();
	let activeChild = null;
	let shuttingDown = false;

	function printPublicLink(url, provider) {
		console.log('');
		console.log('**********************************************************');
		console.log(`   LINK CONG KHAI (${provider}):`);
		console.log(`   ${url}`);
		console.log('   Ho tro ca may tinh & dien thoai (4G/5G/WiFi khac mang)');
		console.log('**********************************************************');
		console.log('');
	}

	function startSshFallback() {
		console.log('[Tunnel] Dang thu kenh du phong SSH Tunnel (localhost.run)...');
		const sshArgs = [
			'-T',
			'-o',
			'StrictHostKeyChecking=no',
			'-o',
			'UserKnownHostsFile=NUL',
			'-o',
			'ServerAliveInterval=30',
			'-o',
			'ConnectTimeout=10',
			'-R',
			`80:127.0.0.1:${actualPort}`,
			'nokey@localhost.run',
		];
		const ssh = spawn('ssh', sshArgs, { stdio: ['ignore', 'pipe', 'pipe'] });
		activeChild = ssh;
		let printed = false;

		const onData = (chunk) => {
			const txt = chunk.toString('utf8');
			const match = txt.match(/https:\/\/[a-z0-9-]+\.(lhr\.life|localhost\.run)/i);
			if (match && !printed) {
				printed = true;
				printPublicLink(match[0], 'localhost.run');
			}
		};
		ssh.stdout.on('data', onData);
		ssh.stderr.on('data', onData);
		ssh.on('error', (err) => {
			console.log(`[Tunnel] Khong the chay ssh.exe (${err.message}).`);
		});
		ssh.on('close', (code) => {
			if (!shuttingDown && !printed) {
				console.log(`[Tunnel] localhost.run da dong (code ${code}).`);
			}
		});
	}

	const cfToken = process.env.CLOUDFLARE_TUNNEL_TOKEN;
	if (!cfBin) {
		console.log('----------------------------------------------------------');
		console.log(' [!] Chua tim thay cloudflared.exe — dung SSH Tunnel...');
		console.log('==========================================================');
		startSshFallback();
	} else {
		console.log(` Tunnel    : Dang mo Cloudflare Tunnel (${cfBin})...`);
		console.log('==========================================================');

		const cfArgs = cfToken
			? ['tunnel', '--no-autoupdate', 'run', '--token', cfToken]
			: ['tunnel', '--no-autoupdate', '--url', `http://127.0.0.1:${actualPort}`];
		const cf = spawn(cfBin, cfArgs, { stdio: ['ignore', 'pipe', 'pipe'] });
		activeChild = cf;

		let printedUrl = false;
		let rateLimited = false;
		const handleLine = (chunk) => {
			const txt = chunk.toString('utf8');
			const match = txt.match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com/i);
			if (match && !printedUrl) {
				printedUrl = true;
				printPublicLink(match[0], 'Cloudflare Quick Tunnel');
			}
			if (/status 429|Tunnelstore request failed/i.test(txt)) {
				rateLimited = true;
			}
			if (txt.includes('ERR') || txt.includes('failed')) {
				process.stderr.write(txt);
			}
		};

		cf.stdout.on('data', handleLine);
		cf.stderr.on('data', handleLine);

		cf.on('close', (code) => {
			if (shuttingDown || printedUrl) return;
			if (rateLimited) {
				console.log('[Tunnel] Cloudflare Quick Tunnel dang bi gioi han 429 (qua tai tam thoi).');
			} else {
				console.log(`[Tunnel] cloudflared da thoat (code ${code}).`);
			}
			startSshFallback();
		});
	}

	const shutdown = async () => {
		shuttingDown = true;
		try {
			if (activeChild) activeChild.kill();
		} catch (_) {}
		try { await app.close(); } catch (_) {}
		process.exit(0);
	};
	process.on('SIGINT', shutdown);
	process.on('SIGTERM', shutdown);
});
