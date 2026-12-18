#!/usr/bin/env node
/**
 * Static integrity checker for the generated portal.
 * Run after `npm run render`:  node tools/check-site.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import * as cheerio from 'cheerio';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKIP_DIRS = new Set(['node_modules', 'build', '.git', 'tools', 'tests', '.playwright', 'test-results']);
const errors = [];
const warnings = [];
const info = {};
const err = (msg) => { if (errors.length < 400) errors.push(msg); };
const warn = (msg) => { if (warnings.length < 200) warnings.push(msg); };

const posix = (p) => p.split(path.sep).join('/');
const rel = (p) => posix(path.relative(ROOT, p));

function walk(dir, filter, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, filter, out);
    else if (filter(full)) out.push(full);
  }
  return out;
}

// Quote-aware scan: a literal "</script>" inside an attribute value (e.g. an image alt
// describing an XSS payload) is harmless text, not a stray closing tag.
function hasStrayCloseScript(html) {
  let i = 0;
  let quote = null;
  let inTag = false;
  while (i < html.length) {
    const ch = html[i];
    if (quote) {
      if (ch === quote) quote = null;
      i += 1;
      continue;
    }
    if (inTag && (ch === '"' || ch === "'")) {
      quote = ch;
      i += 1;
      continue;
    }
    if (ch === '>') {
      inTag = false;
      i += 1;
      continue;
    }
    if (ch === '<') {
      const ahead = html.slice(i, i + 14);
      if (/^<\/script[\s>]/i.test(ahead)) return true;
      if (/^<script[\s>]/i.test(ahead)) {
        const end = html.toLowerCase().indexOf('</script>', i);
        i = end === -1 ? html.length : end + 9;
        continue;
      }
      inTag = true;
    }
    i += 1;
  }
  return false;
}

function loadCatalog() {
  const code = fs.readFileSync(path.join(ROOT, 'assets/js/catalog.js'), 'utf8');
  const ctx = { window: {} };
  vm.createContext(ctx);
  vm.runInContext(code, ctx);
  return ctx.window.PORTAL;
}

const catalog = loadCatalog();
const moduleBySlug = new Map(catalog.modules.map((m) => [m.slug, m]));
const groupBySlug = new Map(catalog.groups.map((g) => [g.slug, g]));

const isExternal = (url) => /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(url);
const isLocal = (url) => url && !isExternal(url) && !url.startsWith('#');
const cleanUrl = (url) => {
  let u = url.trim().replace(/^<|>$/g, '');
  u = u.split('#')[0].split('?')[0];
  try { u = decodeURIComponent(u); } catch { /* keep raw */ }
  return u;
};

const htmlFiles = walk(ROOT, (f) => f.toLowerCase().endsWith('.html'));
const cssFiles = walk(ROOT, (f) => f.toLowerCase().endsWith('.css'));
info.htmlFiles = htmlFiles.length;
info.cssFiles = cssFiles.length;

const idCache = new Map();
const idsOf = (file) => {
  if (idCache.has(file)) return idCache.get(file);
  const $ = cheerio.load(fs.readFileSync(file, 'utf8'));
  const ids = new Set();
  $('[id]').each((_, el) => ids.add($(el).attr('id')));
  idCache.set(file, ids);
  return ids;
};

function checkRef(fromFile, rawUrl, kind, context = '') {
  if (!isLocal(rawUrl)) {
    if (rawUrl && rawUrl.startsWith('/') && !rawUrl.startsWith('//')) {
      // Absolute internal path: breaks on GitHub Pages project sub-paths.
      err(`${rel(fromFile)}: absolute internal ${kind} "${rawUrl}" ${context}`);
    }
    return;
  }
  const clean = cleanUrl(rawUrl);
  if (!clean) return;
  let target = clean.startsWith('/') ? path.join(ROOT, clean) : path.resolve(path.dirname(fromFile), clean);
  try { target = fs.realpathSync.native(target); } catch { /* does not exist */ }
  if (!fs.existsSync(target)) {
    err(`${rel(fromFile)}: missing ${kind} "${rawUrl}" ${context}`);
    return;
  }
  const stat = fs.statSync(target);
  if (stat.isDirectory()) {
    if (!fs.existsSync(path.join(target, 'index.html'))) err(`${rel(fromFile)}: directory ${kind} without index.html "${rawUrl}" ${context}`);
    return;
  }
  if (stat.size === 0 && /\.(js|css)$/i.test(target)) warn(`${rel(fromFile)}: empty asset "${rawUrl}"`);
}

const IFRAME_HOSTS = new Set([
  'app.letsdefend.io', 'letsdefend.io', 'www.letsdefend.io', 'letsdefend.org', 'www.letsdefend.org',
  'www.youtube.com', 'youtube.com', 'www.youtube-nocookie.com', 'player.vimeo.com',
  'academy.hackthebox.com', 'app.hackthebox.com',
]);

const stats = { pages: 0, modulePages: 0, lessons: 0, mdImages: 0, fallbacks: 0, iframes: 0, scriptsInArticle: 0, externalLinks: 0, rawImages: 0, galleryImages: 0 };
const fallbackDetails = [];
const moduleHtmlFiles = [];

for (const file of htmlFiles) {
  const raw = fs.readFileSync(file, 'utf8');
  const $ = cheerio.load(raw);
  stats.pages += 1;
  const pageRel = rel(file);

  if (!$('title').length || !$('title').text().trim()) err(`${pageRel}: missing <title>`);
  if (!$('meta[name="viewport"]').length) err(`${pageRel}: missing viewport meta`);
  if (!$('html').attr('lang')) err(`${pageRel}: missing html[lang]`);

  // Stylesheets / scripts / icons / preloads
  $('link[href]').each((_, el) => checkRef(file, $(el).attr('href'), 'link'));
  $('script[src]').each((_, el) => checkRef(file, $(el).attr('src'), 'script'));

  // All href/src attributes anywhere in the document.
  $('a[href]').each((_, el) => {
    const href = $(el).attr('href');
    if (isExternal(href)) { stats.externalLinks += 1; if (/^http:\/\//i.test(href)) warn(`${pageRel}: insecure external link ${href.slice(0, 90)}`); return; }
    checkRef(file, href, 'href', `<a> "${$(el).text().trim().slice(0, 40)}"`);
    if (href && href.startsWith('#') && href.length > 1) {
      const id = href.slice(1);
      try { if (!idsOf(file).has(decodeURIComponent(id))) err(`${pageRel}: missing anchor target #${id}`); } catch { /* ignore */ }
    }
  });
  $('img[src]').each((_, el) => checkRef(file, $(el).attr('src'), 'img'));
  $('button').each((_, el) => {
    const name = ($(el).attr('aria-label') || $(el).text() || '').trim();
    if (!name) err(`${pageRel}: <button> without accessible name`);
  });
  $('img').each((_, el) => { if (typeof $(el).attr('alt') === 'undefined' && $(el).attr('id') !== 'lightbox-img') err(`${pageRel}: <img> without alt attribute`); });
  $('iframe[src]').each((_, el) => {
    const src = $(el).attr('src') || '';
    stats.iframes += 1;
    let host = '';
    try { host = new URL(src).hostname.toLowerCase(); } catch { /* relative */ }
    if (!IFRAME_HOSTS.has(host)) err(`${pageRel}: iframe from non-whitelisted host "${src.slice(0, 100)}"`);
  });
  $('[srcset]').each((_, el) => {
    for (const part of ($(el).attr('srcset') || '').split(',')) checkRef(file, part.trim().split(/\s+/)[0], 'srcset');
  });

  // Inline style url(...) references
  $('[style]').each((_, el) => {
    const style = $(el).attr('style') || '';
    for (const m of style.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/gi)) checkRef(file, m[1], 'style-url');
  });

  const isModule = pageRel.startsWith('module/') && pageRel.endsWith('/index.html');
  if (isModule) {
    stats.modulePages += 1;
    moduleHtmlFiles.push(file);
    const slug = pageRel.split('/')[1];
    const mod = moduleBySlug.get(slug);
    if (!mod) { err(`${pageRel}: not found in catalog`); continue; }
    const $article = $('.article');
    if (!$article.length) err(`${pageRel}: missing .article`);
    stats.lessons += $('.lesson[data-section]').length;
    if (mod.hasContent) {
      const lessons = $('.lesson[data-section]').length;
      if (lessons !== mod.sections) err(`${pageRel}: lesson count ${lessons} != catalog sections ${mod.sections}`);
      const tocTop = $('#toc-list > li > a[data-toc-link]').length;
      if (tocTop !== mod.sections) err(`${pageRel}: TOC count mismatch (${tocTop} vs ${mod.sections})`);
      if ($('.toc-sub a[data-toc-link]').length && !$('.toc-sub a[data-toc-link]').first().attr('href').startsWith('#section-')) err(`${pageRel}: TOC sub-link without anchor`);
      if ($('.lesson-body').length !== lessons) err(`${pageRel}: lesson-body count mismatch`);
    } else {
      if (!$('.notice-warn').length) err(`${pageRel}: unavailable module missing notice`);
    }
    stats.mdImages += $('.article img.md-image').length;
    stats.galleryImages += $('.gallery-item').length;
    const fallbacks = $('.article .img-fallback').length;
    stats.fallbacks += fallbacks;
    if (fallbacks) {
      $('.article .img-fallback small').each((_, el) => fallbackDetails.push({ slug, text: $(el).text().slice(0, 120) }));
    }
    const scriptsInArticle = $('.article script, .article noscript').length;
    stats.scriptsInArticle += scriptsInArticle;
    if (scriptsInArticle) err(`${pageRel}: <script>/<noscript> inside article content (${scriptsInArticle})`);
    $('.article *').each((_, el) => {
      const attribs = el.attribs || {};
      for (const name of Object.keys(attribs)) {
        if (/^on/i.test(name)) err(`${pageRel}: inline event handler ${name} in article`);
      }
    });
    if (hasStrayCloseScript($('.article').html() || '')) err(`${pageRel}: stray closing script tag in article`);
  }
}

// CSS references
for (const file of cssFiles) {
  const css = fs.readFileSync(file, 'utf8');
  for (const m of css.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/gi)) {
    const url = m[1];
    if (url.startsWith('data:') || isExternal(url)) continue;
    checkRef(file, url, 'css-url');
  }
  if (/@import\s+url\(\s*['"]?https?:/i.test(css)) warn(`${rel(file)}: remote @import`);
}

// Catalog-level checks: every module/path/group has pages and downloads.
for (const mod of catalog.modules) {
  const file = path.join(ROOT, 'module', mod.slug, 'index.html');
  if (!fs.existsSync(file)) err(`catalog: missing module page ${mod.slug}`);
  const dl = path.join(ROOT, 'downloads', `${mod.slug}.md`);
  const dlLink = fs.existsSync(file) && fs.readFileSync(file, 'utf8').includes(`downloads/${mod.slug}.md`);
  if (dlLink && !fs.existsSync(dl)) err(`catalog: missing download ${mod.slug}.md`);
}
for (const group of catalog.groups) {
  if (group.kind === 'Category') continue;
  const file = path.join(ROOT, 'paths', group.slug, 'index.html');
  if (!fs.existsSync(file)) err(`catalog: missing path page ${group.slug}`);
  else {
    const $ = cheerio.load(fs.readFileSync(file, 'utf8'));
    const rows = $('.path-module').length;
    if (rows !== group.count) err(`paths/${group.slug}: ${rows} module rows vs ${group.count} expected`);
  }
  for (const slug of group.moduleSlugs) if (!moduleBySlug.has(slug)) err(`paths/${group.slug}: unknown module ${slug}`);
}
for (const required of ['index.html', '404.html', 'modules/index.html', 'paths/index.html', 'bookmarks/index.html', '.nojekyll', 'assets/js/app.js', 'assets/js/catalog.js', 'assets/js/search-index.js', 'assets/css/main.css', 'assets/img/favicon.svg']) {
  if (!fs.existsSync(path.join(ROOT, required))) err(`required file missing: ${required}`);
}

// Search index integrity: every entry must point at an existing module and section id.
const searchFile = path.join(ROOT, 'assets/js/search-index.js');
if (fs.existsSync(searchFile)) {
  const ctx = { window: {} };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(searchFile, 'utf8'), ctx, { timeout: 15000 });
  const index = ctx.window.PORTAL_SEARCH || [];
  info.searchEntries = index.length;
  const bad = [];
  for (const row of index) {
    const mod = catalog.modules[row[0]];
    if (!mod) { bad.push(`bad module index ${row[0]}`); continue; }
    if (!(row[1] >= 1 && row[1] <= mod.sections)) bad.push(`${mod.slug} section ${row[1]} > ${mod.sections}`);
  }
  if (bad.length) err(`search index: ${bad.length} invalid entries, e.g. ${bad.slice(0, 3).join('; ')}`);
  const withContent = catalog.modules.filter((m) => m.hasContent);
  const expectedSections = withContent.reduce((s, m) => s + m.sections, 0);
  if (index.length !== expectedSections) err(`search index: ${index.length} entries vs ${expectedSections} expected sections`);
}

// Unused / orphaned media check (does any file under assets/media go unreferenced?).
const allText = [];
for (const file of htmlFiles) allText.push(fs.readFileSync(file, 'utf8'));
const catalogJs = fs.readFileSync(path.join(ROOT, 'assets/js/catalog.js'), 'utf8');
allText.push(catalogJs);
const haystack = allText.join('\n');
const mediaFiles = walk(path.join(ROOT, 'assets/media'), () => true);
let orphanMedia = 0, mediaBytes = 0;
for (const file of mediaFiles) {
  mediaBytes += fs.statSync(file).size;
  const web = '/' + posix(path.relative(ROOT, file));
  const base = path.basename(file);
  if (!haystack.includes(web) && !haystack.includes(base)) orphanMedia += 1;
}
info.mediaFiles = mediaFiles.length;
info.mediaBytes = mediaBytes;
info.orphanMedia = orphanMedia;
if (orphanMedia > 5) warn(`${orphanMedia} media files not referenced by any HTML/catalog`);

info.stats = stats;
info.errors = errors.length;
info.warnings = warnings.length;
info.fallbackDetails = fallbackDetails.slice(0, 30);

const groupOf = (msg) => msg
  .replace(/^[^:]+:\s*/, '')
  .replace(/"[^"]*"/g, '"?"')
  .replace(/#\S+/g, '#?')
  .replace(/\d[\d.,]*/g, 'N');
const errorsByType = {};
for (const e of errors) { const k = groupOf(e); errorsByType[k] = (errorsByType[k] || 0) + 1; }
const warningsByType = {};
for (const w of warnings) { const k = groupOf(w); warningsByType[k] = (warningsByType[k] || 0) + 1; }
fs.writeFileSync(path.join(ROOT, 'build', 'check-report.json'), JSON.stringify({ info, errorsByType, warningsByType, errors, warnings, fallbackDetails }, null, 2));
console.log(JSON.stringify({ ...info, fallbackDetails: undefined, errorsByType, warningsByType }, null, 2));
if (errors.length) {
  console.log('\nERRORS (first 40):');
  errors.slice(0, 40).forEach((e) => console.log('  - ' + e));
}
if (warnings.length) {
  console.log('\nWARNINGS (first 12):');
  warnings.slice(0, 12).forEach((w) => console.log('  - ' + w));
}
if (errors.length) {
  console.log(`\nStatic integrity check: ${errors.length} error(s), ${warnings.length} warning(s)`);
  process.exit(1);
}
console.log(`\nStatic integrity check: OK (${warnings.length} warning(s))`);
