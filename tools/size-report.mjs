#!/usr/bin/env node
/**
 * Reports the size of the files that make up the published site
 * (everything except node_modules, build, .git and dev-only tooling).
 *
 *   node tools/size-report.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKIP = new Set(['node_modules', 'build', '.git', '.playwright', 'test-results', 'tests', 'tools']);
const SKIP_FILES = new Set(['package.json', 'package-lock.json']);

const mb = (n) => (n / 1048576).toFixed(1) + ' MB';
const kb = (n) => (n / 1024).toFixed(1) + ' KB';
const fmt = (n) => (n >= 1048576 ? mb(n) : kb(n));

const exts = new Map();
const top = new Map();
const files = [];
let total = 0;
let count = 0;

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (SKIP.has(entry.name)) continue;
      walk(full);
      continue;
    }
    const rel = path.relative(ROOT, full).split(path.sep).join('/');
    if (SKIP_FILES.has(rel)) continue;
    if (/\.(log|tmp|bak)$/.test(entry.name)) continue;
    const size = fs.statSync(full).size;
    total += size;
    count += 1;
    files.push({ rel, size });
    const bucket = rel.includes('/') ? rel.split('/').slice(0, rel.startsWith('assets/media/') ? 2 : 1).join('/') : '(root)';
    top.set(bucket, (top.get(bucket) || 0) + size);
    const ext = (path.extname(entry.name) || '(none)').toLowerCase();
    const e = exts.get(ext) || { n: 0, bytes: 0 };
    e.n += 1; e.bytes += size;
    exts.set(ext, e);
  }
}
walk(ROOT);

const out = {
  generated: new Date().toISOString(),
  totalBytes: total,
  totalHuman: mb(total),
  fileCount: count,
  byFolder: [...top.entries()].sort((a, b) => b[1] - a[1]).map(([folder, bytes]) => ({ folder, bytes, human: fmt(bytes) })),
  byExtension: [...exts.entries()].sort((a, b) => b[1].bytes - a[1].bytes).map(([ext, v]) => ({ ext, files: v.n, bytes: v.bytes, human: fmt(v.bytes) })),
  largest: files.sort((a, b) => b.size - a.size).slice(0, 25).map((f) => ({ file: f.rel, bytes: f.size, human: fmt(f.size) })),
  html: (() => {
    const h = files.filter((f) => f.rel.endsWith('.html'));
    const seo = h.filter((f) => f.rel.startsWith('module/'));
    const sum = (arr) => arr.reduce((s, f) => s + f.size, 0);
    return {
      pages: h.length, totalBytes: sum(h), modulePages: seo.length, moduleBytes: sum(seo),
      largest: seo.sort((a, b) => b.size - a.size).slice(0, 5).map((f) => ({ file: f.rel, human: fmt(f.size) })),
    };
  })(),
  over50MB: files.filter((f) => f.size >= 50 * 1048576).length,
  over25MB: files.filter((f) => f.size >= 25 * 1048576).length,
  over10MB: files.filter((f) => f.size >= 10 * 1048576).length,
  under100MB: files.every((f) => f.size < 100 * 1048576),
};

fs.mkdirSync(path.join(ROOT, 'build'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'build', 'size-report.json'), JSON.stringify(out, null, 2));

console.log(`Published files: ${count} files, ${mb(total)} (${total.toLocaleString('en-US')} bytes)`);
console.log('\nBy top-level folder:');
for (const r of out.byFolder) console.log(`  ${r.human.padStart(10)}  ${r.folder}`);
console.log('\nBy extension:');
for (const r of out.byExtension) console.log(`  ${r.human.padStart(10)}  ${String(r.files).padStart(6)} files  ${r.ext}`);
console.log('\nHTML:');
console.log(`  ${out.html.pages} pages, ${mb(out.html.totalBytes)} total (${out.html.modulePages} module pages = ${mb(out.html.moduleBytes)})`);
for (const f of out.html.largest) console.log(`    ${f.human.padStart(10)}  ${f.file}`);
console.log('\nLargest 15 files:');
for (const f of out.largest.slice(0, 15)) console.log(`  ${f.human.padStart(10)}  ${f.file}`);
console.log(`\nFiles ≥10 MB: ${out.over10MB} · ≥25 MB: ${out.over25MB} · ≥50 MB: ${out.over50MB} · all <100 MB: ${out.under100MB}`);
