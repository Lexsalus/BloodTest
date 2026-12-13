// Testy listy plików do pracy bez internetu (sw.js – FILES): każdy wpis istnieje, a każdy plik strony jest na liście
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

// fileURLToPath – poprawna ścieżka także na Windowsie (C:\…) i przy znakach kodowanych w adresie (np. spacja)
const ROOT = fileURLToPath(new URL('../', import.meta.url));
const FILES = JSON.parse(readFileSync(join(ROOT, 'sw.js'), 'utf8').match(/const FILES = (\[[\s\S]*?\]);/)[1]);
// Pliki, które nie są częścią strony (dokumentacja, testy, konfiguracja repozytorium)
const SKIP_DIRS = new Set(['.git', '.github', 'docs', 'tests', 'node_modules']);
const skipFile = (p) => /\.(md|py)$/.test(p) || ['LICENSE', 'robots.txt', 'sitemap.xml', 'sw.js', 'package.json', 'package-lock.json'].includes(p) || (!p.includes('/') && p.endsWith('.jpg'));

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) { if (!SKIP_DIRS.has(name)) walk(full, out); }
    else out.push(relative(ROOT, full).split(sep).join('/')); // separatory jak w sw.js
  }
  return out;
}

test('każdy wpis listy offline istnieje', () => {
  for (const f of FILES) if (f !== './') assert.ok(existsSync(join(ROOT, f)), f);
});

test('każdy plik strony jest na liście offline (nowy plik → dopisz do FILES w sw.js)', () => {
  const missing = walk(ROOT).filter((p) => !skipFile(p) && !FILES.includes(p));
  assert.deepEqual(missing, []);
});

test('pliki wczytywane przez index.html są na liście offline', () => {
  const html = readFileSync(join(ROOT, 'index.html'), 'utf8');
  const refs = [...html.matchAll(/(?:src|href)="(?!https?:|#|data:|mailto:)([^"]+)"/g)].map((m) => m[1].split(/[?#]/)[0]).filter((r) => r && r !== './');
  for (const r of new Set(refs)) assert.ok(FILES.includes(r), r);
  const map = JSON.parse(html.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]).imports;
  assert.ok(FILES.includes(map.three.replace(/^\.\//, '')), 'three.module.js');
});

test('wersja kopii offline: lokalnie „dev”, przy publikacji podmieniana na skrót commitu', () => {
  assert.match(readFileSync(join(ROOT, 'sw.js'), 'utf8'), /^const VERSION = 'dev';\r?$/m);
  assert.match(readFileSync(join(ROOT, '.github/workflows/static.yml'), 'utf8'), /s\/\^const VERSION = 'dev';\//);
});
