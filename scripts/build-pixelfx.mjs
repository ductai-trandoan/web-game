import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderFrames, spriteSheet, loadEffect, save } from '../client/node_modules/pixelfx/tools/lib/fxlib.mjs';

const outDir = join(import.meta.dirname, '..', 'public', 'assets', 'pixelfx');
mkdirSync(outDir, { recursive: true });

// One official PixelFX effect per gameplay theme. More can be added without
// changing the renderer; the generated manifest is the only contract.
const themes = {
  physical: 'melee/sword-slash',
  blood: 'status/bleeding',
  gold: 'pickups/coin-spin',
  fire: 'fire/fireball',
  explosion: 'explosions/cartoon-pow',
  lightning: 'lightning/zap-hit',
  shield: 'impacts/shield-block',
  heal: 'holy/heal',
  sonic: 'lightning/thunderclap',
  water: 'water/splash',
  frost: 'ice/frost-nova',
  void: 'shadow/dark-explosion',
  poison: 'nature/poison-cloud',
  holy: 'holy/smite',
  sand: 'nature/earth-spike',
  petal: 'nature/healing-bloom',
  milk: 'holy/heal',
  feather: 'holy/feather-burst',
  note: 'ui/combo-counter',
};

const sheets = {};
const atlases = {};
for (const [theme, id] of Object.entries(themes)) {
  const fx = await loadEffect(id);
  const rendered = renderFrames(fx, { bg: 'none', actor: false });
  const name = id.replace('/', '__');
  const sheet = spriteSheet(fx, rendered, name);
  save(join(outDir, `${name}.png`), sheet.png);
  save(join(outDir, `${name}.json`), JSON.stringify(sheet.json, null, 2));
  const meta = sheet.json.meta.pixelfx;
  sheets[id] = `/assets/pixelfx/${name}.png`;
  atlases[theme] = {
    sheet: id,
    size: Math.max(meta.frameSize[0], meta.frameSize[1]),
    frames: meta.frames,
    frameWidth: meta.frameSize[0],
    frameHeight: meta.frameSize[1],
    frameRects: sheet.json.frames.map((f) => f.frame),
  };
}

writeFileSync(join(outDir, 'manifest.json'), JSON.stringify({
  version: 2,
  source: 'github:patch-gg/pixelfx',
  sheets,
  atlases,
}, null, 2));
console.log(`[PixelFX] generated ${Object.keys(themes).length} effects`);
