import esbuild from 'esbuild';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.resolve(__dirname, '../public');

await esbuild.build({
  entryPoints: [path.join(__dirname, 'src/main.jsx')],
  bundle: true,
  outfile: path.join(publicDir, 'app.js'),
  format: 'iife',
  jsx: 'automatic',
  target: ['es2020'],
  minify: false,
  sourcemap: false,
  define: {
    'process.env.NODE_ENV': '"production"',
  },
});

const cssSrc = path.join(__dirname, 'src/styles.css');
if (fs.existsSync(cssSrc)) {
  fs.copyFileSync(cssSrc, path.join(publicDir, 'styles.css'));
}

const version = Date.now();
const indexHtml = `<!DOCTYPE html>
<html lang="vi">
<head>
\t<meta charset="UTF-8" />
\t<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
	<title>Teamfight Craftic — Đấu Trường Hextech</title>
	<meta name="description" content="Multiplayer tactical auto-battler with Minecraft mobs, traits, items, augments, and real-time WebSocket combat." />
	<meta property="og:title" content="Teamfight Craftic" />
	<meta property="og:description" content="Multiplayer tactical auto-battler with Minecraft mobs, traits, items, augments, and real-time WebSocket combat." />
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
	<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@500;600;700;800&display=swap" />
	<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' fill='%23050b16'/%3E%3Cpath d='M7 25L21 11M21 11L25 7M16 12L20 16M25 25L11 11M11 11L7 7M12 16L16 12' stroke='%23c8aa6e' stroke-width='2.4' stroke-linecap='square' fill='none'/%3E%3C/svg%3E" />
\t<link rel="stylesheet" href="/styles.css?v=${version}" />
</head>
<body>
\t<div id="root"></div>
\t<script src="/app.js?v=${version}"></script>
</body>
</html>
`;
fs.writeFileSync(path.join(publicDir, 'index.html'), indexHtml, 'utf8');
console.log(`[Build] React client bundled to ${publicDir} (v=${version})`);
