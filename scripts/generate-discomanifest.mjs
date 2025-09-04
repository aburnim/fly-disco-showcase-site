// scripts/generate-discomanifest.mjs
import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = process.cwd();
const base = path.join(ROOT, 'public', 'data', 'disco_data', 'disco_public');

async function list(dir) {
  try {
    const full = path.join(base, dir);
    const items = await fs.readdir(full);
    // Only keep files; ignore directories
    const stats = await Promise.all(items.map(async (f) => ({ f, s: await fs.stat(path.join(full, f)) })));
    return stats.filter(({ s }) => s.isFile()).map(({ f }) => f).sort();
  } catch {
    return [];
  }
}

const [plots, gifs, videos] = await Promise.all([
  list('plots'),
  list('gifs'),
  list('videos'),
]);

// Per-section manifest (makes the app rendering simple)
const assets = { plots, gifs, videos, glossary: 'Fly_Bowl_Glossary.txt' };
await fs.writeFile(path.join(base, 'assets.json'), JSON.stringify(assets, null, 2));

// Top-level dataset manifest (so the loader can enumerate “experiments”)
const index = { experiments: ['disco_public'] };
await fs.writeFile(path.join(ROOT, 'public', 'data', 'disco_data', 'index.json'), JSON.stringify(index, null, 2));

console.log('Wrote assets.json and index.json');
