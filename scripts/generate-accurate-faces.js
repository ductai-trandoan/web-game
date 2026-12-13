// Generates crisp 64x64 HD Minecraft pixel-art faces (8x8 or 16x16 grid upscaled nearest-neighbor)
// for every mob whose extracted UV crop was broken, transparent, or non-face body texture.
// Preserves already-accurate vanilla 8x8 humanoid/villager/creeper/cow/pig/spider/golem/dragon/wither faces.

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const OUT_DIR = path.join(__dirname, '..', 'public', 'assets', 'mobs');

// --- Minimal zero-dependency RGBA PNG encoder ---
const CRC_TABLE = (() => {
	const t = new Uint32Array(256);
	for (let n = 0; n < 256; n++) {
		let c = n;
		for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
		t[n] = c >>> 0;
	}
	return t;
})();

function crc32(buf) {
	let c = 0xffffffff;
	for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
	return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
	const len = Buffer.alloc(4);
	len.writeUInt32BE(data.length, 0);
	const t = Buffer.from(type, 'ascii');
	const crc = Buffer.alloc(4);
	crc.writeUInt32BE(crc32(Buffer.concat([t, data])), 0);
	return Buffer.concat([len, t, data, crc]);
}

function encodePngRGBA(width, height, rgba) {
	const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
	const ihdr = Buffer.alloc(13);
	ihdr.writeUInt32BE(width, 0);
	ihdr.writeUInt32BE(height, 4);
	ihdr[8] = 8; // bit depth
	ihdr[9] = 6; // RGBA
	ihdr[10] = 0;
	ihdr[11] = 0;
	ihdr[12] = 0;

	const stride = width * 4 + 1;
	const raw = Buffer.alloc(stride * height);
	for (let y = 0; y < height; y++) {
		raw[y * stride] = 0; // filter None
		rgba.copy(raw, y * stride + 1, y * width * 4, (y + 1) * width * 4);
	}
	const idat = zlib.deflateSync(raw, { level: 9 });
	return Buffer.concat([sig, pngChunk('IHDR', ihdr), pngChunk('IDAT', idat), pngChunk('IEND', Buffer.alloc(0))]);
}

function hexToRgba(hex) {
	const h = hex.replace('#', '');
	return [
		parseInt(h.slice(0, 2), 16),
		parseInt(h.slice(2, 4), 16),
		parseInt(h.slice(4, 6), 16),
		h.length === 8 ? parseInt(h.slice(6, 8), 16) : 255,
	];
}

class PixelCanvas {
	constructor(gridSize = 16) {
		this.size = gridSize;
		this.buf = Buffer.alloc(gridSize * gridSize * 4);
	}
	fill(hex) {
		const [r, g, b, a] = hexToRgba(hex);
		for (let i = 0; i < this.size * this.size; i++) {
			this.buf[i * 4] = r;
			this.buf[i * 4 + 1] = g;
			this.buf[i * 4 + 2] = b;
			this.buf[i * 4 + 3] = a;
		}
		return this;
	}
	px(x, y, hex) {
		const ix = Math.floor(x);
		const iy = Math.floor(y);
		if (ix < 0 || iy < 0 || ix >= this.size || iy >= this.size) return this;
		const [r, g, b, a] = hexToRgba(hex);
		const i = (iy * this.size + ix) * 4;
		this.buf[i] = r;
		this.buf[i + 1] = g;
		this.buf[i + 2] = b;
		this.buf[i + 3] = a;
		return this;
	}
	rect(x, y, w, h, hex) {
		for (let dy = 0; dy < h; dy++) {
			for (let dx = 0; dx < w; dx++) this.px(x + dx, y + dy, hex);
		}
		return this;
	}
	noise(colors, seed = 1, x0 = 0, y0 = 0, w = this.size, h = this.size) {
		for (let y = y0; y < y0 + h; y++) {
			for (let x = x0; x < x0 + w; x++) {
				const n = Math.abs(Math.sin((x + 1) * 12.9898 + (y + 1) * 78.233 + seed * 37.719) * 43758.5453);
				const idx = Math.floor((n - Math.floor(n)) * colors.length);
				this.px(x, y, colors[idx]);
			}
		}
		return this;
	}
	// Draw symmetric pair across vertical center
	sym(x, y, w, h, hex) {
		this.rect(x, y, w, h, hex);
		this.rect(this.size - x - w, y, w, h, hex);
		return this;
	}
	save(name, outSize = 64) {
		const scale = outSize / this.size;
		const out = Buffer.alloc(outSize * outSize * 4);
		for (let y = 0; y < outSize; y++) {
			const sy = Math.floor(y / scale);
			for (let x = 0; x < outSize; x++) {
				const sx = Math.floor(x / scale);
				const si = (sy * this.size + sx) * 4;
				const di = (y * outSize + x) * 4;
				out[di] = this.buf[si];
				out[di + 1] = this.buf[si + 1];
				out[di + 2] = this.buf[si + 2];
				out[di + 3] = this.buf[si + 3];
			}
		}
		const png = encodePngRGBA(outSize, outSize, out);
		fs.writeFileSync(path.join(OUT_DIR, `${name}.png`), png);
	}
}

// =========================================================================
// AUTHENTIC MINECRAFT PIXEL-ART FACE RECIPES (16x16 HD VOXEL GRID -> 64x64)
// =========================================================================

const FACES = {
	// --- AQUATIC & FISH ---
	salmon(c) {
		// Olive green dorsal crown, crimson-coral face cheeks, crisp fish eyes & snout mouth
		c.noise(['#b83a3a', '#c94848', '#a63232'], 1);
		c.noise(['#3f5a36', '#4d6b41', '#344c2d'], 2, 0, 0, 16, 5);
		c.rect(0, 13, 16, 3, '#e2b5b0');
		c.rect(2, 12, 12, 1, '#d89b96');
		// Crisp Minecraft salmon side eyes
		c.sym(1, 5, 4, 4, '#f1f5f9');
		c.sym(2, 6, 2, 2, '#0f172a');
		c.sym(2, 6, 1, 1, '#334155');
		// Pointed fish mouth slit
		c.rect(5, 10, 6, 2, '#7c2222');
		c.rect(6, 11, 4, 1, '#4c1414');
		c.rect(4, 9, 8, 1, '#d66863');
	},
	cod(c) {
		c.noise(['#bda074', '#ccb085', '#ae9064'], 3);
		c.noise(['#876c45', '#785e3a', '#947850'], 4, 0, 0, 16, 5);
		c.rect(0, 13, 16, 3, '#dfd0b4');
		c.sym(2, 5, 3, 3, '#1e1b18');
		c.sym(2, 5, 1, 1, '#f8fafc');
		c.rect(5, 10, 6, 2, '#6b5335');
		c.rect(6, 11, 4, 1, '#42311d');
	},
	tropical_fish(c) {
		c.noise(['#f97316', '#fb923c', '#ea580c'], 5);
		// Classic white & cyan vertical clownfish band
		c.rect(6, 0, 4, 16, '#f8fafc');
		c.rect(5, 0, 1, 16, '#22d3ee');
		c.rect(10, 0, 1, 16, '#22d3ee');
		c.sym(1, 5, 3, 3, '#0f172a');
		c.sym(2, 5, 1, 1, '#ffffff');
		c.rect(6, 11, 4, 2, '#9a3412');
	},
	pufferfish(c) {
		c.noise(['#eab849', '#f5cb62', '#d9a438'], 6);
		c.rect(0, 11, 16, 5, '#f6ecc9');
		c.rect(0, 10, 16, 1, '#e8d7a1');
		// Big bulging round pufferfish eyes
		c.sym(1, 4, 4, 4, '#ffffff');
		c.sym(2, 5, 2, 2, '#0f172a');
		// Cute brown pouty oval mouth
		c.rect(6, 9, 4, 3, '#9a6b2f');
		c.rect(7, 10, 2, 1, '#573a15');
		// Tiny top spikes
		c.sym(3, 0, 2, 2, '#fef08a');
	},
	tadpole(c) {
		c.noise(['#5c4736', '#6b5340', '#4d3a2c'], 7);
		c.rect(0, 12, 16, 4, '#7d6550');
		c.sym(2, 5, 3, 3, '#0f172a');
		c.sym(2, 5, 1, 1, '#94a3b8');
		c.rect(6, 11, 4, 1, '#3b2b1e');
	},
	axolotl(c) {
		// Iconic Lucy pink axolotl face with wide-set dark eyes, rosy cheeks & magenta gill frills
		c.noise(['#f7b2d1', '#f9c2db', '#f19ec4'], 8);
		// Magenta gill frill accents on far left/right edges
		c.sym(0, 1, 2, 3, '#db2777');
		c.sym(0, 6, 2, 3, '#e11d74');
		c.sym(0, 11, 2, 2, '#be185d');
		// Iconic cute dark navy wide-set axolotl eyes
		c.sym(3, 6, 3, 3, '#1e1b4b');
		c.sym(3, 6, 1, 1, '#3b0764');
		// Cute wide happy axolotl smile
		c.rect(5, 11, 6, 2, '#c0266e');
		c.sym(4, 10, 1, 1, '#d9468f');
	},
	turtle(c) {
		c.noise(['#499945', '#54ab4f', '#3d823a'], 9);
		c.rect(0, 11, 16, 5, '#82c46c');
		c.sym(1, 5, 3, 3, '#111827');
		c.sym(1, 5, 1, 1, '#d1fae5');
		c.rect(4, 11, 8, 2, '#2d632a');
	},
	squid(c) {
		c.noise(['#2d425c', '#364f6e', '#23354a'], 10);
		// Iconic Minecraft squid big wide-set eyes
		c.sym(1, 6, 4, 4, '#e2e8f0');
		c.sym(2, 7, 2, 2, '#0f172a');
		c.sym(1, 10, 4, 1, '#1e293b');
		c.rect(6, 12, 4, 2, '#1e293b');
	},
	glow_squid(c) {
		c.noise(['#155466', '#1b667a', '#0f4252'], 11);
		// Glowing bioluminescent cyan speckles
		c.px(3, 2, '#67e8f9'); c.px(12, 3, '#22d3ee'); c.px(7, 4, '#a5f3fc');
		c.px(4, 13, '#22d3ee'); c.px(11, 12, '#67e8f9');
		// Glowing aqua squid eyes
		c.sym(1, 6, 4, 4, '#a5f3fc');
		c.sym(2, 7, 2, 2, '#083344');
		c.sym(2, 7, 1, 1, '#22d3ee');
	},
	dolphin(c) {
		c.noise(['#7194b5', '#7ea1c2', '#6485a6'], 12);
		c.rect(0, 11, 16, 5, '#dce8f5');
		c.sym(1, 6, 3, 3, '#0f172a');
		c.sym(1, 6, 1, 1, '#cbd5e1');
		c.rect(4, 10, 8, 2, '#547391');
		c.rect(5, 12, 6, 1, '#94b1cc');
	},
	guardian(c) {
		// Iconic Minecraft Guardian: turquoise prismarine scales + huge central cyclops eye!
		c.noise(['#498c7d', '#589e8e', '#3c786a'], 13);
		// Brow ridge above central eye
		c.rect(3, 3, 10, 2, '#245449');
		c.rect(3, 11, 10, 1, '#2b6154');
		// Huge central Guardian eye (white sclera, vibrant red/orange iris, vertical dark slit)
		c.rect(4, 5, 8, 6, '#f8fafc');
		c.rect(4, 5, 1, 1, '#e2d4c8'); c.rect(11, 5, 1, 1, '#e2d4c8');
		c.rect(4, 10, 1, 1, '#e2d4c8'); c.rect(11, 10, 1, 1, '#e2d4c8');
		c.rect(6, 5, 4, 6, '#dc2626');
		c.rect(7, 6, 2, 4, '#18181b');
		c.px(6, 6, '#fb923c');
	},
	elder_guardian(c) {
		c.noise(['#c9c7bd', '#d6d4cb', '#b3b0a6'], 14);
		c.rect(3, 3, 10, 2, '#646678');
		c.rect(3, 11, 10, 1, '#787b8f');
		c.rect(4, 5, 8, 6, '#f8fafc');
		c.rect(6, 5, 4, 6, '#38bdf8');
		c.rect(7, 6, 2, 4, '#0f172a');
		c.px(6, 6, '#bae6fd');
	},
	nautilus(c) {
		c.noise(['#e8d5b7', '#dcc6a4', '#f2e4cc'], 15);
		// Terracotta shell hood arch at top
		c.rect(0, 0, 16, 4, '#b5563c');
		c.rect(2, 4, 12, 1, '#8c3d28');
		c.sym(2, 6, 4, 4, '#1e293b');
		c.sym(3, 7, 2, 2, '#38bdf8');
		c.sym(3, 7, 1, 1, '#ffffff');
		c.rect(5, 12, 6, 3, '#c77c63');
	},
	nautilus_zombie(c) {
		c.noise(['#25544d', '#1d443e', '#2f6960'], 16);
		c.rect(0, 0, 16, 4, '#163631');
		c.sym(2, 6, 4, 4, '#090d12');
		c.sym(3, 7, 2, 2, '#4ade80');
		c.rect(5, 12, 6, 3, '#1f4a43');
	},
	ocean_coral(c) {
		c.noise(['#14b8a6', '#0d9488', '#2dd4bf'], 17);
		c.rect(0, 0, 16, 3, '#fb7185');
		c.sym(3, 5, 3, 4, '#ccfbf1');
		c.sym(4, 6, 1, 2, '#0f766e');
		c.rect(5, 11, 6, 2, '#f43f5e');
	},
	barnacle(c) {
		c.noise(['#374151', '#4b5563', '#1f2937'], 18);
		// Glowing yellow deep-sea eyes
		c.sym(2, 3, 3, 2, '#fde047');
		c.sym(3, 3, 1, 2, '#111827');
		// Huge gaping toothed underwater maw
		c.rect(2, 7, 12, 7, '#0f172a');
		for (let x = 2; x <= 12; x += 3) {
			c.rect(x, 7, 2, 2, '#fef3c7');
			c.rect(x + 1, 12, 2, 2, '#fef3c7');
		}
	},
	jellyfish(c) {
		c.noise(['#60a5fa', '#818cf8', '#38bdf8'], 19);
		c.rect(2, 1, 12, 4, '#bae6fd');
		c.rect(4, 2, 8, 2, '#e0f2fe');
		c.sym(3, 7, 3, 3, '#1e1b4b');
		c.sym(3, 7, 1, 1, '#ffffff');
		c.rect(6, 11, 4, 2, '#c084fc');
	},
	great_white_shark(c) {
		// Slate blue top half, snow white lower jaw, cold black eyes, razor triangular white teeth!
		c.noise(['#5c6f82', '#6b7f94', '#4e5f70'], 20, 0, 0, 16, 9);
		c.rect(0, 9, 16, 7, '#f1f5f9');
		c.sym(1, 5, 3, 3, '#090d14');
		c.sym(2, 5, 1, 1, '#94a3b8');
		// Gaping crimson mouth with sharp white teeth
		c.rect(2, 10, 12, 4, '#7f1d1d');
		for (let x = 2; x <= 12; x += 3) {
			c.rect(x, 10, 2, 2, '#ffffff');
			c.rect(x + 1, 13, 2, 1, '#ffffff');
		}
	},
	whale(c) {
		c.noise(['#1e3a5f', '#254875', '#172e4d'], 21, 0, 0, 16, 10);
		c.noise(['#cbd5e1', '#dce4ee', '#b8c5d6'], 22, 0, 10, 16, 6);
		c.sym(1, 6, 3, 3, '#0b1120');
		c.sym(2, 6, 1, 1, '#bae6fd');
		// Baleen grooves on lower jaw
		for (let x = 2; x < 14; x += 3) c.rect(x, 11, 1, 4, '#94a3b8');
		c.rect(2, 10, 12, 1, '#0f172a');
	},

	// --- NETHER, END & BOSSES ---
	enderman(c) {
		// Authentic Minecraft Enderman: pitch-black skin + glowing bright magenta-purple horizontal eyes!
		c.noise(['#141418', '#1a1a20', '#0e0e12'], 23);
		c.sym(0, 7, 6, 2, '#f0abfc');
		c.sym(2, 7, 2, 2, '#c026d3');
	},
	ghast(c) {
		// Authentic Minecraft Ghast: pale off-white cube with iconic sad closed-eye slits & frown
		c.noise(['#f1f5f9', '#e8edf2', '#f8fafc'], 24);
		// Tear streaks beneath eyes
		c.sym(3, 7, 2, 4, '#cbd5e1');
		// Classic closed sad eyes
		c.sym(2, 5, 4, 2, '#334155');
		c.sym(2, 6, 4, 1, '#1e293b');
		// Sad grey mouth
		c.rect(6, 10, 4, 3, '#475569');
		c.rect(7, 11, 2, 1, '#94a3b8');
	},
	happy_ghast(c) {
		// Authentic Happy Ghast: snowy white face, bright cyan aviator goggles on forehead, cute happy smile!
		c.noise(['#f8fafc', '#eef4fa', '#ffffff'], 25);
		// Cyan harness/goggles strap on top
		c.rect(0, 0, 16, 4, '#38bdf8');
		c.sym(2, 1, 4, 3, '#bae6fd');
		c.sym(3, 1, 2, 2, '#e0f2fe');
		// Happy curved eyes
		c.sym(2, 6, 4, 2, '#1e293b');
		c.sym(3, 7, 2, 1, '#f8fafc');
		// Rosy cheeks + cheerful smile
		c.sym(1, 9, 2, 2, '#fda4af');
		c.rect(6, 10, 4, 2, '#334155');
		c.rect(5, 9, 1, 1, '#334155');
		c.rect(10, 9, 1, 1, '#334155');
	},
	strider(c) {
		c.noise(['#b8394c', '#c94558', '#9e2e3f'], 26);
		// Wrinkled forehead creases
		c.rect(2, 2, 12, 1, '#852232');
		// Classic downturned dark grey-black strider eyes
		c.sym(2, 6, 3, 3, '#1f2937');
		c.sym(2, 6, 1, 1, '#4b5563');
		// Wide grumpy mouth
		c.rect(4, 12, 8, 2, '#6b1c2a');
	},
	hoglin(c) {
		c.noise(['#b86748', '#c77556', '#a3573b'], 27);
		// Dark shaggy brow & white-rimmed angry pig eyes
		c.rect(0, 0, 16, 4, '#6e3522');
		c.sym(1, 5, 3, 2, '#f8fafc');
		c.sym(2, 5, 2, 2, '#1c1917');
		// Broad flat snout with dark nostrils
		c.rect(4, 8, 8, 6, '#d98b6c');
		c.sym(5, 10, 2, 2, '#4a1d11');
		// Ivory tusks on sides
		c.sym(0, 9, 2, 5, '#fef3c7');
	},
	zoglin(c) {
		c.noise(['#b5706e', '#759462', '#8f5957'], 28);
		c.rect(0, 0, 16, 4, '#59423e');
		// Blank dead zombie eyes
		c.sym(1, 5, 3, 2, '#e2e8f0');
		c.sym(2, 5, 1, 1, '#475569');
		c.rect(4, 8, 8, 6, '#9eb58a');
		c.sym(5, 10, 2, 2, '#2d3b22');
		c.sym(0, 9, 2, 5, '#e7e5d0');
	},
	warden(c) {
		// Iconic Deep Dark Warden: blind sculk head, bone cheek ridges, huge hollow cyan-rimmed roar mouth!
		c.noise(['#0d2630', '#123340', '#091c24'], 29);
		// Pale bone-ivory upper forehead & cheek armor ribs
		c.rect(0, 0, 16, 3, '#cfcbb8');
		c.sym(0, 3, 3, 13, '#bfbba8');
		c.sym(0, 6, 2, 2, '#14b8a6'); // subtle sculk vein
		// Huge hollow dark gaping mouth (Warden has NO eyes!)
		c.rect(4, 5, 8, 9, '#040c10');
		c.rect(5, 6, 6, 7, '#09242e');
		// Glowing cyan soul-mist inner teeth/glow
		c.rect(6, 8, 4, 3, '#2dd4bf');
		c.rect(7, 9, 2, 1, '#99f6e4');
		// Bone teeth notches top/bottom
		c.sym(4, 5, 2, 2, '#d6d3c4');
		c.sym(4, 12, 2, 2, '#d6d3c4');
	},
	slime(c) {
		// Iconic Minecraft Slime: bright translucent lime-green cube with 2x2 dark eyes + small offset mouth!
		c.noise(['#6ec95b', '#7ed96a', '#5eb84c'], 30);
		c.rect(0, 0, 16, 1, '#8ce677');
		c.rect(0, 15, 16, 1, '#489938');
		c.sym(2, 5, 4, 4, '#1b4714');
		c.sym(3, 6, 2, 2, '#0f290b');
		c.rect(8, 11, 3, 3, '#1b4714');
	},
	magma_cube(c) {
		// Iconic Minecraft Magma Cube: dark basalt slices + fiery bright orange-yellow rectangular eyes!
		c.noise(['#2b1815', '#361e1a', '#21120f'], 31);
		c.rect(0, 11, 16, 2, '#ea580c');
		c.rect(0, 12, 16, 1, '#facc15');
		c.sym(2, 5, 4, 3, '#f97316');
		c.sym(3, 5, 2, 3, '#fef08a');
		c.sym(4, 6, 1, 2, '#991b1b');
	},
	shulker(c) {
		// Purple shulker shell border framing pale cream inner head with tiny dark eyes
		c.noise(['#8b3fa3', '#7a3291', '#9c4db5'], 32);
		c.rect(2, 2, 12, 12, '#efe2bd');
		c.noise(['#efe2bd', '#e5d4a6', '#f5ebd0'], 33, 2, 2, 12, 12);
		c.sym(4, 7, 2, 3, '#292524');
		c.sym(4, 7, 1, 1, '#78716c');
	},
	creaking(c) {
		// Pale Garden Creaking: gnarled dark-oak bark + 3 glowing fiery amber eyes!
		c.noise(['#4d4640', '#5e564f', '#3d3732'], 34);
		for (let x = 2; x < 15; x += 4) c.rect(x, 0, 1, 16, '#2b2623');
		// Iconic 3 glowing orange eyes (left, right, and offset third upper eye!)
		c.rect(2, 6, 3, 3, '#f97316'); c.rect(3, 7, 1, 1, '#fef08a');
		c.rect(11, 7, 3, 3, '#f97316'); c.rect(12, 8, 1, 1, '#fef08a');
		c.rect(7, 3, 2, 3, '#fb923c'); c.rect(7, 4, 2, 1, '#fef08a');
		c.rect(5, 12, 6, 2, '#1c1917');
	},
	blaze_face(c) {
		// Authentic Minecraft Blaze head: golden-amber fiery skin, dark brows, glowing white-yellow eyes
		c.noise(['#e8941c', '#f5a623', '#d47b11'], 35);
		c.rect(0, 0, 16, 3, '#c4640e');
		c.sym(2, 5, 4, 2, '#7c2d12');
		c.sym(2, 7, 4, 3, '#fef9c3');
		c.sym(3, 7, 2, 3, '#1e1b18');
		c.rect(5, 12, 6, 2, '#b45309');
	},
	breeze_face(c) {
		// Authentic Minecraft Breeze head: lavender-periwinkle wind-hood with fierce glowing cyan-rimmed eyes!
		c.noise(['#a6a0c8', '#b8b2db', '#918bb5'], 36);
		// Swirling dark purple-blue wind brow
		c.rect(0, 0, 16, 5, '#645e8f');
		c.rect(3, 4, 10, 2, '#47416e');
		// Fierce glowing cyan/white Breeze eyes
		c.sym(2, 6, 4, 3, '#38bdf8');
		c.sym(3, 6, 2, 3, '#f8fafc');
		c.sym(4, 7, 1, 2, '#0284c7');
		// Wind-swirl chin
		c.rect(4, 12, 8, 2, '#cbd5e1');
	},
	blaze_breeze(c) {
		// Crisp 50/50 split Blaze (left) & Breeze (right) portrait!
		const bz = new PixelCanvas(16);
		FACES.blaze_face(bz);
		const br = new PixelCanvas(16);
		FACES.breeze_face(br);
		for (let y = 0; y < 16; y++) {
			for (let x = 0; x < 16; x++) {
				const src = x < 8 ? bz : br;
				const i = (y * 16 + x) * 4;
				c.buf[i] = src.buf[i];
				c.buf[i + 1] = src.buf[i + 1];
				c.buf[i + 2] = src.buf[i + 2];
				c.buf[i + 3] = 255;
			}
		}
		// Subtle glowing divider line
		c.rect(7, 0, 1, 16, '#fde047');
		c.rect(8, 0, 1, 16, '#67e8f9');
	},
	wildfire(c) {
		// Nether Boss Wildfire: charred obsidian-iron helmet + golden crown + blazing yellow eyes!
		c.noise(['#3b1c14', '#4d2419', '#29120c'], 37);
		// Golden crown top
		c.rect(0, 0, 16, 4, '#f59e0b');
		c.rect(2, 0, 3, 2, '#fde047'); c.rect(11, 0, 3, 2, '#fde047'); c.rect(6, 0, 4, 2, '#fef08a');
		// Blazing eyes
		c.sym(2, 6, 4, 3, '#f97316');
		c.sym(3, 7, 2, 2, '#fef08a');
		// Molten grill mouth
		c.rect(4, 11, 8, 3, '#7c2d12');
		for (let x = 5; x <= 10; x += 2) c.rect(x, 12, 1, 2, '#fbbf24');
	},
	endermite(c) {
		c.noise(['#3f2854', '#4e3369', '#2e1d3d'], 38);
		c.rect(6, 6, 4, 4, '#dc2626');
		c.rect(7, 7, 2, 2, '#f472b6');
		c.sym(2, 8, 2, 2, '#a855f7');
	},
	silverfish(c) {
		c.noise(['#7a828a', '#8f98a1', '#656c73'], 39);
		c.sym(2, 6, 3, 3, '#111827');
		c.sym(2, 6, 1, 1, '#94a3b8');
		c.rect(5, 11, 6, 2, '#334155');
	},

	// --- FLYING & ARTHROPODS ---
	bee(c) {
		// Iconic Minecraft Bee: fuzzy golden yellow face + huge vertical dark compound eyes with blue glint!
		c.noise(['#f5c542', '#ffd55a', '#e3b02d'], 40);
		c.rect(0, 0, 16, 2, '#b8851b');
		// Tall iconic bee compound eyes on sides
		c.sym(0, 4, 4, 7, '#1c1917');
		c.sym(2, 5, 2, 2, '#38bdf8');
		c.sym(2, 5, 1, 1, '#bae6fd');
		// Cute tiny cheeks
		c.rect(5, 11, 6, 2, '#d49a1e');
	},
	bat(c) {
		c.noise(['#4d3c33', '#5c483d', '#3d2f28'], 41);
		c.sym(2, 6, 3, 3, '#09090b');
		c.sym(2, 6, 1, 1, '#a1a1aa');
		c.rect(6, 9, 4, 2, '#d69e9e'); // tiny pink bat nose
		c.sym(5, 12, 1, 2, '#f8fafc'); // tiny fangs
	},
	parrot(c) {
		// Scarlet macaw Minecraft Parrot: bright red head, crisp white eye patches, hooked grey beak!
		c.noise(['#dc2626', '#ef4444', '#b91c1c'], 42);
		c.rect(5, 0, 6, 2, '#3b82f6'); // blue crown crest hint
		c.sym(1, 5, 4, 4, '#f8fafc');
		c.sym(2, 6, 2, 2, '#0f172a');
		// Hooked dark-charcoal/yellow macaw beak
		c.rect(6, 8, 4, 4, '#f59e0b');
		c.rect(6, 11, 4, 3, '#334155');
	},
	phantom(c) {
		c.noise(['#364d78', '#425d8f', '#2a3d61'], 43);
		c.rect(4, 1, 8, 3, '#cbd5e1'); // bone skull ridge
		// Piercing neon green-cyan glowing Phantom eyes!
		c.sym(1, 6, 5, 3, '#22c55e');
		c.sym(2, 7, 3, 2, '#86efac');
		c.rect(5, 12, 6, 2, '#1e293b');
	},
	allay(c) {
		// Iconic Minecraft Allay: glowing luminous aqua-cyan face + tall pure white glowing eyes!
		c.noise(['#38bdf8', '#67e8f9', '#22d3ee'], 44);
		c.rect(0, 0, 16, 3, '#0ea5e9');
		c.sym(3, 5, 3, 6, '#ffffff');
		c.sym(2, 6, 1, 4, '#bae6fd');
		c.rect(6, 13, 4, 1, '#0284c7');
	},
	vex(c) {
		// Iconic Minecraft Vex: pale ghost-slate face + angry furrowed brow + glaring cyan/white eyes
		c.noise(['#8ea4b8', '#a3b8cc', '#788fa3'], 45);
		// Angry diagonal brows
		c.rect(2, 5, 4, 2, '#334155');
		c.rect(10, 5, 4, 2, '#334155');
		c.rect(5, 6, 2, 1, '#1e293b');
		c.rect(9, 6, 2, 1, '#1e293b');
		c.sym(2, 7, 3, 3, '#f8fafc');
		c.sym(3, 8, 2, 2, '#ef4444'); // charging red vex glint
		c.rect(5, 12, 6, 2, '#475569');
	},
	firefly(c) {
		c.noise(['#1e293b', '#273449', '#111827'], 46);
		c.sym(1, 5, 4, 5, '#bef264');
		c.sym(2, 6, 2, 3, '#fde047');
		c.rect(6, 11, 4, 2, '#475569');
	},
	dragonfly(c) {
		c.noise(['#0f766e', '#14b8a6', '#115e59'], 47);
		// Huge iridescent compound eyes covering sides of head
		c.sym(0, 3, 6, 8, '#22d3ee');
		c.sym(1, 4, 4, 6, '#0284c7');
		c.sym(1, 4, 2, 2, '#e0f2fe');
		c.rect(6, 11, 4, 3, '#064e3b');
	},
	vulture(c) {
		// Bald pinkish-tan scavenger head, fierce dark eyes, hooked ivory-yellow beak
		c.noise(['#d49b8e', '#c2877a', '#e0aba0'], 48);
		c.rect(0, 13, 16, 3, '#f1f5f9'); // white neck ruff
		c.sym(2, 5, 3, 3, '#1e1b18');
		c.sym(2, 5, 1, 1, '#fde047');
		c.rect(5, 8, 6, 4, '#eab308');
		c.rect(6, 11, 4, 3, '#a16207');
	},
	duck(c) {
		// Iconic Mallard Duck: glossy emerald-green head, crisp black bead eyes, wide golden-orange duck bill!
		c.noise(['#15803d', '#16a34a', '#166534'], 49);
		c.rect(0, 14, 16, 2, '#f8fafc'); // white mallard neck ring
		c.sym(2, 5, 3, 3, '#0f172a');
		c.sym(2, 5, 1, 1, '#ffffff');
		// Wide flat golden duck bill
		c.rect(3, 9, 10, 4, '#f59e0b');
		c.rect(4, 10, 8, 2, '#fbbf24');
		c.sym(5, 10, 1, 1, '#92400e');
	},
	crab(c) {
		c.noise(['#dc2626', '#ef4444', '#b91c1c'], 50);
		c.rect(0, 12, 16, 4, '#fca5a5');
		// Stalked crab eyes
		c.sym(2, 2, 4, 5, '#ef4444');
		c.sym(2, 2, 4, 3, '#0f172a');
		c.sym(3, 2, 1, 1, '#ffffff');
		c.rect(5, 10, 6, 2, '#7f1d1d');
	},
	ant(c) {
		c.noise(['#451a03', '#5c2406', '#2e1002'], 51);
		c.sym(1, 5, 4, 4, '#09090b');
		c.sym(2, 5, 1, 1, '#f87171');
		// Mandibles
		c.sym(4, 11, 3, 4, '#92400e');
		c.rect(7, 12, 2, 2, '#1c1917');
	},
	desert_scorpion(c) {
		c.noise(['#d99b38', '#e6ad49', '#bd8228'], 52);
		c.sym(2, 5, 2, 2, '#111827');
		c.sym(5, 4, 2, 2, '#111827');
		c.rect(4, 10, 8, 3, '#78350f');
		c.sym(3, 12, 2, 3, '#92400e');
	},

	// --- OVERWORLD ANIMALS, BEASTS & MODDED MOBS ---
	sheep(c) {
		// Iconic Minecraft Sheep: fluffy cream wool border + bare pale-beige face + classic horizontal eyes + pink snout
		c.noise(['#f8fafc', '#e2e8f0', '#f1f5f9'], 53);
		c.noise(['#e8c7ab', '#dfba9b', '#f0d2b8'], 54, 2, 3, 12, 11);
		// Classic wide-set white-and-black Minecraft sheep eyes
		c.sym(2, 6, 4, 2, '#ffffff');
		c.sym(2, 6, 2, 2, '#1e293b');
		// Cute pink nose/mouth
		c.rect(5, 10, 6, 3, '#f4a3b5');
		c.rect(6, 11, 4, 1, '#db7b91');
	},
	chicken(c) {
		// Iconic Minecraft Chicken: crisp white feathers, bead black eyes, golden beak, red wattle!
		c.noise(['#f8fafc', '#f1f5f9', '#e2e8f0'], 55);
		c.sym(2, 5, 2, 3, '#0f172a');
		c.rect(4, 8, 8, 4, '#f59e0b');
		c.rect(5, 9, 6, 2, '#fbbf24');
		c.rect(6, 12, 4, 4, '#dc2626');
	},
	wolf(c) {
		// Iconic Minecraft Wolf: pale grey fur, white cheeks, crisp dark eyes with white scleras, dark muzzle & black nose!
		c.noise(['#cbd5e1', '#d9e0e8', '#b6c2cf'], 56);
		c.rect(0, 0, 16, 3, '#94a3b8');
		c.sym(2, 5, 4, 2, '#f8fafc');
		c.sym(4, 5, 2, 2, '#0f172a');
		// Muzzle
		c.rect(4, 8, 8, 7, '#e2e8f0');
		c.rect(6, 9, 4, 3, '#1e293b'); // black nose
		c.rect(5, 13, 6, 1, '#475569');
	},
	ocelot(c) {
		c.noise(['#eab64d', '#f5c763', '#d9a13b'], 57);
		c.sym(1, 1, 2, 2, '#78350f');
		c.sym(2, 6, 4, 3, '#4ade80');
		c.sym(3, 6, 2, 3, '#14532d');
		c.rect(5, 10, 6, 4, '#fef3c7');
		c.rect(7, 10, 2, 2, '#f472b6');
	},
	rabbit(c) {
		c.noise(['#a68563', '#b89672', '#947454'], 58);
		c.sym(2, 6, 3, 3, '#1c1917');
		c.sym(2, 6, 1, 1, '#ffffff');
		c.rect(6, 9, 4, 3, '#f4a3b5');
		c.rect(7, 12, 2, 2, '#f8fafc');
	},
	armadillo(c) {
		c.noise(['#a87059', '#ba816a', '#945f4a'], 59);
		c.rect(0, 0, 16, 4, '#8c5340');
		c.sym(2, 6, 3, 3, '#1c1917');
		c.rect(5, 10, 6, 4, '#c99781');
		c.sym(6, 11, 1, 1, '#4a2518');
	},
	camel(c) {
		c.noise(['#d9b377', '#e5c188', '#c79f63'], 60);
		// Iconic Minecraft Camel large sleepy eyes with long lashes
		c.sym(1, 5, 4, 3, '#292524');
		c.sym(1, 4, 4, 1, '#785a32');
		c.sym(2, 6, 1, 1, '#f8fafc');
		// Wide camel nostrils
		c.rect(4, 10, 8, 4, '#c79f63');
		c.sym(5, 11, 2, 2, '#4a3519');
	},
	panda(c) {
		// Iconic Minecraft Panda: crisp snow-white head, bold angled black eye patches, cute black nose!
		c.noise(['#f8fafc', '#f1f5f9', '#ffffff'], 61);
		c.sym(0, 0, 4, 3, '#18181b'); // black ear tufts
		c.sym(1, 5, 5, 5, '#18181b'); // iconic black eye patches
		c.sym(3, 6, 2, 2, '#f8fafc');
		c.sym(3, 7, 1, 1, '#09090b');
		c.rect(6, 10, 4, 3, '#18181b'); // nose
		c.rect(5, 13, 6, 1, '#334155');
	},
	sniffer(c) {
		// Iconic Minecraft Sniffer: brick-red shaggy fur, mossy-green cap, gentle eyes, huge flat yellow-ochre snout!
		c.noise(['#9e352d', '#b33e36', '#872b24'], 62);
		c.noise(['#3f8c45', '#50a656', '#2e7033'], 63, 0, 0, 16, 4);
		c.sym(1, 5, 3, 3, '#1c1917');
		c.sym(1, 5, 1, 1, '#fde68a');
		// Huge flat yellow-ochre Sniffer snout!
		c.rect(3, 8, 10, 7, '#eab348');
		c.rect(4, 9, 8, 5, '#f5c763');
		c.sym(5, 10, 2, 2, '#784c14');
	},
	ravager(c) {
		// Iconic Minecraft Ravager: heavy dark-slate armored bull-illager face, thick dark brow, fierce eyes, big illager nose!
		c.noise(['#525b66', '#616b78', '#444c57'], 64);
		c.rect(0, 0, 16, 3, '#334155');
		// Thick angry dark unibrow
		c.rect(1, 4, 14, 2, '#1e293b');
		// Fierce pale glowing eyes
		c.sym(2, 6, 4, 2, '#e2e8f0');
		c.sym(3, 6, 2, 2, '#1e3a8a');
		// Heavy iron nose & snarling jaw
		c.rect(6, 8, 4, 5, '#788494');
		c.rect(2, 13, 12, 3, '#1e293b');
		c.sym(3, 13, 2, 2, '#f8fafc');
	},
	frog(c) {
		// Authentic Temperate Frog: warm burnt-orange wide face, golden-rimmed eyes on top, cheerful wide mouth!
		c.noise(['#d97736', '#e68847', '#c26527'], 65);
		c.rect(0, 11, 16, 5, '#f5dfc0');
		// Prominent bulging frog eyes at upper corners
		c.sym(1, 1, 5, 5, '#fef08a');
		c.sym(2, 2, 3, 3, '#0f172a');
		c.sym(2, 2, 1, 1, '#ffffff');
		// Wide smile line
		c.rect(2, 10, 12, 2, '#7c3914');
	},
	frog_warm(c) {
		c.noise(['#f0e2cc', '#faf0df', '#decbb0'], 66);
		c.rect(0, 11, 16, 5, '#ffffff');
		c.sym(1, 1, 5, 5, '#fb923c');
		c.sym(2, 2, 3, 3, '#0f172a');
		c.sym(2, 2, 1, 1, '#ffffff');
		c.rect(2, 10, 12, 2, '#9a6b48');
	},
	frog_cold(c) {
		c.noise(['#22a86b', '#34c481', '#188a56'], 67);
		c.rect(0, 11, 16, 5, '#bbf7d0');
		c.sym(1, 1, 5, 5, '#67e8f9');
		c.sym(2, 2, 3, 3, '#0f172a');
		c.sym(2, 2, 1, 1, '#ffffff');
		c.rect(2, 10, 12, 2, '#065f46');
	},
	moobloom(c) {
		// Friends & Foes Moobloom: sunny buttercup-yellow & cream cow face + gentle cow eyes!
		c.noise(['#facc15', '#fde047', '#eab308'], 68);
		c.rect(5, 0, 6, 5, '#fef9c3');
		c.sym(1, 5, 4, 3, '#ffffff');
		c.sym(1, 5, 2, 3, '#1e1b18');
		c.rect(3, 10, 10, 6, '#fef3c7');
		c.sym(4, 12, 2, 2, '#b45309');
	},
	glare(c) {
		// Friends & Foes Glare: leafy moss frame surrounding deep dark shadow + luminous grumpy lemon-yellow eyes!
		c.noise(['#4d7c0f', '#65a30d', '#3f6212'], 69);
		// Deep recessed shadow face cavity
		c.rect(2, 4, 12, 9, '#0c1407');
		c.rect(3, 3, 10, 2, '#1a2e05');
		// Big luminous lemon-yellow Glare eyes!
		c.sym(3, 6, 4, 4, '#fde047');
		c.sym(4, 7, 2, 2, '#fef9c3');
		// Grumpy mossy brow overhang
		c.rect(4, 5, 8, 1, '#365314');
	},
	tuff_golem(c) {
		// Friends & Foes Tuff Golem: carved grey-taupe tuff stone + calm square stone eyes + chunky stone brow/nose!
		c.noise(['#6b7069', '#7d827a', '#5a5e58'], 70);
		c.rect(1, 4, 14, 2, '#474a45');
		c.sym(2, 6, 3, 3, '#1f2421');
		c.sym(3, 7, 1, 1, '#a3b1a8');
		c.rect(6, 7, 4, 6, '#888e85'); // chunky tuff golem nose
		c.rect(6, 12, 4, 1, '#474a45');
	},
	copper_golem(c) {
		// Copper Golem: warm copper with oxidized teal patina spots + glowing aqua square eyes + copper nose!
		c.noise(['#c96d43', '#db7e51', '#b35c34'], 71);
		c.rect(0, 0, 5, 4, '#45a894'); // patina patch
		c.rect(12, 11, 4, 5, '#45a894');
		c.rect(1, 4, 14, 2, '#874122');
		c.sym(2, 6, 3, 3, '#2dd4bf');
		c.sym(3, 7, 1, 1, '#ecfeff');
		c.rect(6, 7, 4, 6, '#e08d5e');
	},
	snow_golem(c) {
		// Iconic Minecraft Snow Golem carved orange pumpkin head!
		c.noise(['#d96e1c', '#e87d27', '#c45d12'], 72);
		for (let x = 3; x < 15; x += 4) c.rect(x, 0, 1, 16, '#ad4e0c');
		// Carved dark-amber eyes & jagged pumpkin smile
		c.sym(2, 4, 4, 4, '#3b1704');
		c.sym(3, 5, 2, 2, '#1f0b01');
		c.rect(2, 10, 12, 4, '#3b1704');
		c.rect(4, 10, 2, 2, '#e87d27'); // carved teeth notches
		c.rect(10, 10, 2, 2, '#e87d27');
		c.rect(7, 12, 2, 2, '#e87d27');
	},
	penguin(c) {
		// Iconic tuxedo black crown/cheeks, crisp white face, cute bead eyes, bright orange beak!
		c.noise(['#1e293b', '#0f172a', '#273549'], 73);
		c.rect(2, 5, 12, 11, '#f8fafc');
		c.rect(6, 5, 4, 2, '#1e293b'); // widow's peak
		c.sym(3, 7, 2, 3, '#0f172a');
		c.sym(3, 7, 1, 1, '#ffffff');
		c.rect(5, 10, 6, 4, '#f97316');
		c.rect(6, 11, 4, 2, '#fbbf24');
	},
	rascal(c) {
		// Friends & Foes Rascal: hunched hooded teal-grey cave goblin with big mischievous glowing eyes!
		c.noise(['#3f5661', '#4c6773', '#2e414a'], 74);
		c.rect(2, 4, 12, 10, '#18242b');
		c.sym(3, 6, 4, 3, '#e0f2fe');
		c.sym(4, 7, 2, 2, '#38bdf8');
		// Playful mischievous grin
		c.rect(4, 11, 8, 2, '#fef3c7');
		c.rect(6, 11, 1, 2, '#18242b');
		c.rect(9, 11, 1, 2, '#18242b');
	},
	mauler(c) {
		// Friends & Foes Mauler: fierce savanna-ochre jawed predator with glaring amber eyes & huge fang maw
		c.noise(['#b5874c', '#c7995c', '#9c713c'], 75);
		c.rect(0, 0, 16, 4, '#7d572a');
		c.sym(2, 4, 3, 3, '#fde047');
		c.sym(3, 5, 1, 2, '#7f1d1d');
		c.rect(1, 9, 14, 6, '#3b1714');
		for (let x = 2; x <= 12; x += 3) {
			c.rect(x, 9, 2, 2, '#fef9c3');
			c.rect(x + 1, 13, 2, 2, '#fef9c3');
		}
	},
	capybara(c) {
		// Naturalist Capybara: chill golden-brown boxy face, iconic calm half-closed dark eyes & blunt brown snout!
		c.noise(['#9e6e44', '#ad7b4f', '#8a5d37'], 76);
		c.rect(3, 8, 10, 8, '#7a502e');
		// Iconic calm horizontal half-closed chill eyes!
		c.sym(2, 5, 4, 2, '#1c1917');
		c.sym(2, 4, 4, 1, '#7a502e');
		// Wide blunt nostrils & serene tiny smile
		c.sym(5, 10, 2, 2, '#2e1a0c');
		c.rect(6, 13, 4, 1, '#2e1a0c');
	},
	tiger(c) {
		// Naturalist Tiger: bright fiery orange coat, bold black cheek/forehead stripes, white muzzle, fierce amber eyes!
		c.noise(['#f97316', '#fb923c', '#ea580c'], 77);
		// Bold black tiger forehead & cheek stripes
		c.rect(7, 0, 2, 5, '#18181b');
		c.sym(3, 1, 2, 3, '#18181b');
		c.sym(0, 5, 2, 2, '#18181b');
		c.sym(0, 9, 3, 2, '#18181b');
		// Fierce amber feline eyes
		c.sym(2, 5, 4, 3, '#fde047');
		c.sym(3, 6, 2, 2, '#18181b');
		// White muzzle + pink nose
		c.rect(4, 9, 8, 7, '#f8fafc');
		c.rect(6, 9, 4, 3, '#f472b6');
		c.rect(5, 13, 6, 1, '#18181b');
	},
	lion(c) {
		// Naturalist Lion: thick chestnut-brown mane framing tawny golden face, amber eyes, white muzzle!
		c.noise(['#78350f', '#92400e', '#5c260a'], 78);
		c.noise(['#e8b85a', '#f2c86b', '#d9a448'], 79, 2, 2, 12, 12);
		c.sym(3, 5, 3, 3, '#fef08a');
		c.sym(4, 6, 2, 2, '#1c1917');
		c.rect(5, 9, 6, 5, '#fef3c7');
		c.rect(6, 9, 4, 2, '#451a03');
		c.rect(6, 12, 4, 1, '#451a03');
	},
	boar(c) {
		c.noise(['#5c3d2e', '#6e4a38', '#4a3024'], 80);
		c.rect(0, 0, 16, 3, '#332018');
		c.sym(2, 5, 3, 2, '#f8fafc');
		c.sym(3, 5, 2, 2, '#1c1917');
		// Flat pink-brown boar snout & sharp curved tusks
		c.rect(4, 8, 8, 6, '#d48d88');
		c.sym(5, 10, 2, 2, '#4a201d');
		c.sym(1, 9, 2, 5, '#fef3c7');
	},
	rat(c) {
		c.noise(['#7a7570', '#8c8781', '#66615d'], 81);
		c.sym(0, 0, 4, 4, '#f9a8d4'); // pink ears peeking
		c.sym(2, 6, 3, 3, '#0f172a');
		c.sym(2, 6, 1, 1, '#ffffff');
		c.rect(6, 10, 4, 3, '#f472b6');
		// Subtle whiskers
		c.sym(1, 11, 4, 1, '#d6d3d1');
	},
	komodo_dragon(c) {
		c.noise(['#526b46', '#617d53', '#425738'], 82);
		c.sym(2, 5, 3, 3, '#fde047');
		c.sym(3, 5, 1, 3, '#0f172a');
		c.rect(2, 10, 12, 2, '#273620');
		c.rect(7, 11, 2, 5, '#ef4444'); // red forked tongue
	},
	mammoth(c) {
		c.noise(['#5c3c28', '#6e4931', '#4a2f1f'], 83);
		c.rect(2, 0, 12, 3, '#bae6fd'); // frosty snow crown
		c.sym(2, 5, 3, 3, '#0f172a');
		c.sym(2, 5, 1, 1, '#cbd5e1');
		// Shaggy trunk bridge + ivory tusk bases
		c.rect(6, 7, 4, 9, '#4a2f1f');
		c.sym(1, 10, 3, 6, '#fef3c7');
	},
	null_entity(c) {
		c.fill('#050508');
		c.rect(0, 3, 16, 1, '#1e1033');
		c.rect(2, 11, 12, 1, '#2e1065');
		c.px(4, 7, '#581c87');
		c.px(11, 7, '#581c87');
	},
	entity303(c) {
		// Iconic Entity 303: stark white hooded cowl framing dark void interior & piercing glowing crimson eyes!
		c.noise(['#f8fafc', '#e2e8f0', '#ffffff'], 84);
		c.rect(2, 3, 12, 11, '#09090d');
		c.rect(3, 2, 10, 2, '#09090d');
		c.sym(3, 7, 4, 2, '#ef4444');
		c.sym(4, 7, 2, 2, '#fca5a5');
	},
};

let count = 0;
for (const [id, drawFn] of Object.entries(FACES)) {
	const canvas = new PixelCanvas(16);
	drawFn(canvas);
	canvas.save(id, 64);
	count++;
}
console.log(`[Faces] Generated ${count} authentic HD 64x64 Minecraft mob face PNGs in ${OUT_DIR}`);
