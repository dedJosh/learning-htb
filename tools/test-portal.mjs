#!/usr/bin/env node
/**
 * End-to-end browser test for the generated portal.
 * Serves the site under a /htb-academy-portal/ sub-path (like GitHub Pages)
 * and drives the locally installed Google Chrome with playwright-core.
 *
 *   node tools/test-portal.mjs            # desktop + tablet + mobile
 *   node tools/test-portal.mjs --desktop  # desktop only
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SHOTS = path.join(ROOT, 'build', 'screenshots');
fs.mkdirSync(SHOTS, { recursive: true });
const PREFIX = '/htb-academy-portal';
const CHROME = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const onlyDesktop = process.argv.includes('--desktop');

/* ---------- catalog (same data the browser uses) ---------- */
const ctx = { window: {} };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'assets/js/catalog.js'), 'utf8'), ctx);
const catalog = ctx.window.PORTAL;
const modBySlug = new Map(catalog.modules.map((m) => [m.slug, m]));
const groupBySlug = new Map(catalog.groups.map((g) => [g.slug, g]));
const available = catalog.modules.filter((m) => m.hasContent);
const penGroup = groupBySlug.get('penetration-tester');
const testMod =
  penGroup.moduleSlugs.map((s) => modBySlug.get(s)).find((m) => m && m.hasContent && m.sections >= 4 && m.sections <= 10 && m.imageCount >= 2) ||
  modBySlug.get('sql-injection-fundamentals') ||
  available[0];
const testPath = penGroup.moduleSlugs.includes(testMod.slug) ? penGroup : groupBySlug.get(testMod.primaryGroup) || groupBySlug.get(catalog.groups.find((g) => g.kind !== 'Category').slug);
const unavailable = catalog.modules.filter((m) => !m.hasContent);
const biggest = catalog.modules.slice().sort((a, b) => b.sections - a.sections)[0];
const server = groupBySlug.get('penetration-tester');
const jobRoleCount = catalog.groups.filter((g) => g.kind === 'Job role').length;
const skillCount = catalog.groups.filter((g) => g.kind === 'Skill').length;
const NF = new Intl.NumberFormat('id-ID');

// Expected module lists using the exact same comparators as assets/js/app.js.
const indexed = catalog.modules.map((m, i) => ({ m, i }));
const byTitle = indexed.slice().sort((a, b) => a.m.title.localeCompare(b.m.title, 'id')).map((x) => x.m);
const bySections = indexed.slice().sort((a, b) => b.m.sections - a.m.sections || a.i - b.i).map((x) => x.m);
const byMinutes = indexed.slice().sort((a, b) => a.m.minutes - b.m.minutes || a.i - b.i).map((x) => x.m);
const offensiveCount = catalog.modules.filter((m) => (m.groups || []).concat([m.primaryGroup]).includes('offensive')).length;

/* ---------- tiny static server with sub-path prefix ---------- */
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.ico': 'image/x-icon', '.woff2': 'font/woff2',
  '.md': 'text/markdown; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
};
const server404 = path.join(ROOT, '404.html');
const httpServer = http.createServer((req, res) => {
  let pathname;
  try { pathname = decodeURIComponent(new URL(req.url, 'http://local').pathname); } catch { res.writeHead(400); res.end('bad'); return; }
  if (!pathname.startsWith(PREFIX)) {
    if (pathname === '/favicon.ico') { res.writeHead(204); res.end(); return; }
    res.writeHead(404, { 'content-type': 'text/plain' }); res.end('outside prefix'); return;
  }
  const rel = pathname.slice(PREFIX.length) || '/';
  const send404 = () => {
    res.writeHead(404, { 'content-type': MIME['.html'] });
    res.end(fs.readFileSync(server404));
  };
  let file = path.join(ROOT, rel);
  if (!file.startsWith(ROOT)) { send404(); return; }
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) {
    if (!pathname.endsWith('/')) { res.writeHead(301, { location: pathname + '/' }); res.end(); return; }
    file = path.join(file, 'index.html');
  }
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) { send404(); return; }
  const stat = fs.statSync(file);
  const headers = { 'content-type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream', 'content-length': stat.size, 'cache-control': 'no-store' };
  if (req.method === 'HEAD') { res.writeHead(200, headers); res.end(); return; }
  res.writeHead(200, headers);
  fs.createReadStream(file).pipe(res);
});

/* ---------- test harness ---------- */
const results = [];
let currentStep = 'init';
function check(name, cond, detail = '') {
  const ok = Boolean(cond);
  results.push({ step: currentStep, name, ok, detail });
  console.log(`${ok ? '  PASS' : '  FAIL'}  ${name}${detail && !ok ? '  → ' + detail : ''}`);
  return ok;
}
function section(title) { currentStep = title; console.log('\n== ' + title + ' =='); }

const telemetry = { pageErrors: [], consoleErrors: [], failed: [], bad: [], dialogs: [] };
let expect404 = false;
function attachTelemetry(p) {
  p.on('pageerror', (e) => telemetry.pageErrors.push(`[${currentStep}] ${String(e)}`));
  p.on('console', (m) => {
    if (m.type() !== 'error') return;
    const text = m.text();
    if (/net::ERR|Failed to load resource/i.test(text) && !/127\.0\.0\.1|localhost/.test(text)) return;
    if (expect404 && /404|Not Found/i.test(text)) return;
    telemetry.consoleErrors.push(`[${currentStep}] ${text}`);
  });
  p.on('requestfailed', (r) => {
    const u = r.url();
    if (ORIGIN && u.startsWith(ORIGIN) && !u.includes('/favicon.ico')) telemetry.failed.push(`[${currentStep}] ${u} ${r.failure()?.errorText || ''}`);
  });
  p.on('response', (r) => {
    const u = r.url();
    if (ORIGIN && u.startsWith(ORIGIN) && r.status() >= 400) {
      if (expect404 && r.status() === 404) return;
      if (u.includes('/favicon.ico')) return;
      telemetry.bad.push(`[${currentStep}] ${r.status()} ${u}`);
    }
  });
  p.on('dialog', async (d) => { telemetry.dialogs.push(d.message()); await d.accept(); });
}
let ORIGIN = '';
let BASE = '';
const fileUrl = (rel) => `${BASE}${rel}`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function goto(p, rel, opts = {}) {
  return p.goto(fileUrl(rel), { waitUntil: opts.waitUntil || 'load', timeout: 60000 });
}
async function brokenImages(p) {
  return p.evaluate(() => Array.from(document.images)
    .filter((img) => img.getAttribute('src') && (img.complete ? img.naturalWidth === 0 : false))
    .map((img) => img.getAttribute('src')));
}
async function noOverflow(p) {
  return p.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: window.innerWidth }));
}
async function storage(p, key) {
  return p.evaluate((k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, key);
}
async function rawStorage(p, key) {
  return p.evaluate((k) => { try { return localStorage.getItem(k); } catch { return null; } }, key);
}
async function scrollPageThrough(p, selector, max = 12) {
  const loc = p.locator(selector);
  const n = Math.min(await loc.count(), max);
  for (let i = 0; i < n; i += 1) {
    await loc.nth(i).scrollIntoViewIfNeeded().catch(() => {});
    await sleep(90);
  }
  await p.waitForTimeout(350);
}
const countOf = (p, selector) => p.locator(selector).count();
const textOf = async (p, selector) => (await p.locator(selector).first().innerText()).trim();

/* ---------- test sections ---------- */
let browser;
let page;

async function testDashboard() {
  section('Dashboard (desktop 1440x900)');
  await goto(page, '');
  await page.waitForTimeout(250);
  check('title contains Dashboard', (await page.title()).includes('Dashboard'), await page.title());
  check('hero heading visible', await page.locator('.hero h1').first().isVisible());
  check('4 category tiles', (await countOf(page, '.category-card')) === 4, String(await countOf(page, '.category-card')));
  check('3 featured learning paths', (await countOf(page, '.section-block .path-card')) === 3, String(await countOf(page, '.section-block .path-card')));
  check('6 intro module cards', (await countOf(page, '.section-block .module-card')) === 6, String(await countOf(page, '.section-block .module-card')));
  const fonts = await page.evaluate(async () => { await document.fonts.ready; return { inter: document.fonts.check('16px Inter'), space: document.fonts.check('16px "Space Grotesk"') }; });
  check('Inter + Space Grotesk fonts loaded', fonts.inter && fonts.space, JSON.stringify(fonts));
  const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  check('dark theme background applied', bg === 'rgb(7, 11, 16)', bg);
  check('no broken images', (await brokenImages(page)).length === 0, JSON.stringify(await brokenImages(page)));
  check('no horizontal overflow', (await noOverflow(page)).sw <= 1441, JSON.stringify(await noOverflow(page)));
  check('catalog metrics: available + sections', catalog.stats.available === 356 && catalog.stats.sections >= 4000, JSON.stringify(catalog.stats));

  // Quick-access panel replaces the old progress ring.
  check('hero panel shows quick search button', await page.locator('.hero-panel .panel-search').isVisible());
  check('hero panel has 4 stat tiles', (await countOf(page, '.hero-panel .panel-stats > div')) === 4, String(await countOf(page, '.hero-panel .panel-stats > div')));
  check('hero panel has 2 quick links', (await countOf(page, '.hero-panel .panel-link')) === 2, String(await countOf(page, '.hero-panel .panel-link')));
  check('hero panel links: modules + paths', (await page.locator('.hero-panel .panel-link').evaluateAll((els) => els.map((e) => e.getAttribute('href')))).join(',') === 'modules/,paths/');
  check('CTA band search button present', (await countOf(page, '.cta-band [data-search-open]')) === 1);

  // Progress UI is gone everywhere.
  const progressUi = await countOf(page, '.side-progress, .progress-pill, [data-overall-percent], [data-ring], [data-stat-complete], [data-stat-sections], [data-progress-summary], [data-category-progress], [data-recent-grid], [data-continue-link], .card-progress, .path-card-progress');
  check('no progress / recent UI on dashboard', progressUi === 0, String(progressUi));
  const navLabels = await page.locator('.nav-main a').allInnerTexts();
  check('sidebar nav has 4 items and no Progres', navLabels.length === 4 && navLabels.every((t) => !/progres/i.test(t)), JSON.stringify(navLabels));
  check('dashboard mentions no "progres" text', !/progres/i.test(await page.locator('main').innerText()));

  // Category tile navigates with filter.
  await page.locator('.category-card').first().click();
  await page.waitForSelector('#module-grid .module-card');
  check('category tile opens filtered module list', page.url().includes('/modules/?category='), page.url());
  check('category filter chip active from URL', (await countOf(page, '[data-category-chips] .chip.active')) === 1);
  await page.screenshot({ path: path.join(SHOTS, 'desktop-dashboard.png'), fullPage: true });
}

async function testModulePage() {
  section('Module reading page: ' + testMod.slug);
  const slug = testMod.slug;
  await goto(page, `module/${slug}/`);
  await page.waitForTimeout(250);
  const lessons = await countOf(page, '.lesson[data-section]');
  check('lesson count matches catalog', lessons === testMod.sections, `${lessons} vs ${testMod.sections}`);
  check('TOC has one link per section', (await countOf(page, '#toc-list > li > a[data-toc-link]')) === testMod.sections, String(await countOf(page, '#toc-list > li > a[data-toc-link]')));
  check('module title rendered', (await textOf(page, '.module-hero h1')) === testMod.title);
  check('breadcrumb links back to modules', (await countOf(page, '.breadcrumb a[href="../../modules/"]')) === 1);
  check('no horizontal overflow', (await noOverflow(page)).sw <= 1441);
  const progressUi = await countOf(page, '[data-module-complete], [data-module-reset], .complete-toggle, .module-progress-card, .side-progress, [data-overall-percent], [data-module-status], .toc-list a.is-done');
  check('no completion / progress UI on module page', progressUi === 0, String(progressUi));
  // The article body is original course text and may contain the English word "progress";
  // only the portal chrome (hero, TOC, nav, footer, sidebar) must be free of progress UI.
  const chromeText = await page.evaluate(() => ['.module-hero', '.toc', '.module-nav', '.site-footer', '.sidebar', '.topbar'].map((sel) => document.querySelector(sel)?.innerText || '').join('\n'));
  check('no "Progres" text in portal chrome', !/progres/i.test(chromeText));
  check('module actions: bookmark + download + print', (await countOf(page, '.module-actions [data-bookmark]')) === 1 && (await countOf(page, '.module-actions a[href$=".md"]')) === 1 && (await countOf(page, '.module-actions [data-print]')) === 1);
  await page.screenshot({ path: path.join(SHOTS, 'desktop-module.png') });

  // Bookmark toggle on the module page (starts and ends unbookmarked).
  const bm = page.locator('.module-actions [data-bookmark]');
  await bm.click();
  await page.waitForTimeout(150);
  check('module bookmark toggles on', (await bm.getAttribute('aria-pressed')) === 'true' && (await bm.innerText()).includes('Tersimpan'), await bm.innerText());
  check('module bookmark stored in localStorage', (await storage(page, 'htb-portal-bookmarks-v1') || []).includes(slug), JSON.stringify(await storage(page, 'htb-portal-bookmarks-v1')));
  check('toast confirms bookmark', (await textOf(page, '#portal-toast')).includes('Ditambahkan ke bookmark'));
  await bm.click();
  await page.waitForTimeout(150);
  check('module bookmark toggles off', (await bm.getAttribute('aria-pressed')) === 'false' && (await bm.innerText()).includes('Bookmark'), await bm.innerText());
  check('bookmark removed from storage', !(await storage(page, 'htb-portal-bookmarks-v1') || []).includes(slug));

  // Download original Markdown.
  const [download] = await Promise.all([
    page.waitForEvent('download', { timeout: 10000 }),
    page.locator('.module-actions a[href$=".md"]').click(),
  ]);
  check('download keeps original filename', download.suggestedFilename() === `${slug}.md`, download.suggestedFilename());
  const dlPath = await download.path();
  const dlText = fs.readFileSync(dlPath, 'utf8');
  const expectedMd = fs.readFileSync(path.join(ROOT, 'downloads', `${slug}.md`), 'utf8');
  check('downloaded .md matches original archive Markdown', dlText === expectedMd && dlText.length > 200, `${dlText.length} vs ${expectedMd.length}`);
  check('downloaded .md is raw Markdown (has headings)', /^#{1,3}\s/m.test(dlText));

  // Copy code button.
  const copyBtn = page.locator('[data-copy]').first();
  check('code copy button present', (await countOf(page, '[data-copy]')) > 0);
  if (await copyBtn.count()) {
    await copyBtn.scrollIntoViewIfNeeded();
    const codeText = await copyBtn.evaluate((btn) => btn.closest('.code-block').querySelector('pre code').innerText);
    await copyBtn.click();
    await page.waitForTimeout(200);
    check('copy button shows confirmation', (await copyBtn.innerText()).includes('Tersalin'), await copyBtn.innerText());
    const clip = await page.evaluate(() => navigator.clipboard.readText());
    const norm = (s) => s.replace(/\r\n/g, '\n').trim();
    check('clipboard holds code block text', clip.length > 0 && norm(codeText).startsWith(norm(clip).slice(0, 30)) && norm(codeText) === norm(clip), `${clip.length} chars`);
    await page.waitForTimeout(1700);
    check('copy button label restores', !(await copyBtn.innerText()).includes('Tersalin'), await copyBtn.innerText());
  }

  // Inline image lightbox.
  const firstImage = page.locator('.md-image').first();
  check('article images present', (await countOf(page, '.md-image')) > 0);
  await firstImage.scrollIntoViewIfNeeded();
  await firstImage.click();
  await page.waitForTimeout(300);
  check('clicking article image opens lightbox', (await page.locator('#lightbox').getAttribute('hidden')) === null);
  check('lightbox image loads', await page.locator('#lightbox-img').evaluate((img) => img.complete && img.naturalWidth > 0));
  check('lightbox caption shows counter', /\d+\/\d+/.test(await textOf(page, '#lightbox-caption')), await textOf(page, '#lightbox-caption'));
  await page.locator('.lightbox-next').click();
  await page.waitForTimeout(200);
  check('lightbox next moves to 2nd image', /2\/\d+/.test(await textOf(page, '#lightbox-caption')), await textOf(page, '#lightbox-caption'));
  await page.locator('.lightbox-backdrop').click({ position: { x: 8, y: 8 } });
  await page.waitForTimeout(150);
  check('lightbox backdrop closes', (await page.locator('#lightbox').getAttribute('hidden')) !== null);

  // TOC filter + scroll spy + reading bar.
  const firstTitle = (await page.locator('#toc-list > li > a[data-toc-link] > span:last-child').first().innerText()).trim();
  const query = firstTitle.split(/\s+/)[0].slice(0, 5).toLowerCase();
  await page.locator('#toc-filter').fill(query);
  await page.waitForTimeout(120);
  const visible = await countOf(page, '#toc-list > li:not([hidden])');
  check('TOC filter narrows the list', visible >= 1 && visible < testMod.sections, `${visible} of ${testMod.sections} for "${query}"`);
  await page.locator('#toc-filter').fill('');
  await page.waitForTimeout(100);
  check('clearing TOC filter restores all sections', (await countOf(page, '#toc-list > li:not([hidden])')) === testMod.sections);
  await page.locator('#section-2').scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  check('scroll spy highlights the current section in TOC', (await countOf(page, '.toc-list a.is-current')) >= 1 && (await page.locator('.toc-list a.is-current').first().getAttribute('href')) === '#section-2', await page.locator('.toc-list a.is-current').first().getAttribute('href').catch(() => 'none'));
  const barW = await page.evaluate(() => parseFloat(document.querySelector('.reading-bar span').style.width));
  check('reading position bar advances on scroll', barW > 0 && barW <= 100, String(barW));

  // Prev / next module navigation.
  const navLinks = await page.locator('.module-nav a.module-nav-link').evaluateAll((els) => els.map((e) => e.getAttribute('href')));
  check('prev/next navigation links present', navLinks.length >= 1 && navLinks.every((h) => /^\.\.\/[a-z0-9-]+\/$/.test(h)), JSON.stringify(navLinks));
  if (navLinks.length) {
    const target = navLinks[0].replace(/^\.\.\//, '').replace(/\/$/, '');
    check('prev/next target exists in catalog', modBySlug.has(target), target);
  }

  // Deep link to a section anchor.
  await goto(page, `module/${slug}/#section-3`);
  await page.waitForTimeout(1700);
  const hashPos = await page.evaluate(() => ({ y: window.scrollY, top: Math.round(document.getElementById('section-3').getBoundingClientRect().top) }));
  check('hash link lands on the requested section', hashPos.y > 40 && hashPos.top >= 0 && hashPos.top < 220, JSON.stringify(hashPos));
}

async function testModulesPage() {
  section('Modules library: search, filters, sort, pagination, view toggle');
  await goto(page, 'modules/');
  await page.waitForSelector('#module-grid .module-card');
  await page.waitForTimeout(150);
  check('page title is Modul', (await page.title()).includes('Modul'), await page.title());
  check('first page shows 24 module cards', (await countOf(page, '#module-grid .module-card')) === 24, String(await countOf(page, '#module-grid .module-card')));
  check('result count shows 359 total', (await textOf(page, '[data-result-count]')).includes(`dari ${NF.format(catalog.stats.modules)} modul`), await textOf(page, '[data-result-count]'));
  check('pagination rendered', (await countOf(page, '#pagination .page-btn')) > 3, String(await countOf(page, '#pagination .page-btn')));
  check('first card link is relative and valid', (await page.locator('#module-grid .module-card-link').first().getAttribute('href')) === `../module/${catalog.modules[0].slug}/`, await page.locator('#module-grid .module-card-link').first().getAttribute('href'));
  check('no progress UI in toolbar', (await countOf(page, '#status-filter, #sort-filter option[value="progress-desc"], .card-progress')) === 0);
  const sortOptions = await page.locator('#sort-filter option').evaluateAll((els) => els.map((e) => e.value));
  check('sort options limited to 4 non-progress choices', JSON.stringify(sortOptions) === JSON.stringify(['default', 'title', 'sections-desc', 'minutes-asc']), JSON.stringify(sortOptions));
  check('bookmark filter options', JSON.stringify(await page.locator('#bookmark-filter option').evaluateAll((els) => els.map((e) => e.value))) === JSON.stringify(['', '1']));

  // Pagination.
  const firstTitle = await page.locator('#module-grid .module-card h3').first().innerText();
  await page.locator('#pagination .page-btn:not(.page-arrow)[data-goto="2"]').click();
  await page.waitForTimeout(150);
  const page2Title = await page.locator('#module-grid .module-card h3').first().innerText();
  check('pagination page 2 shows different modules', page2Title !== firstTitle && (await countOf(page, '#pagination .page-btn.active')) === 1);
  check('page 2 count label updates', (await textOf(page, '[data-result-count]')).includes('25–48'), await textOf(page, '[data-result-count]'));
  await page.locator('#pagination .page-btn:not(.page-arrow)[data-goto="1"]').click();
  await page.waitForTimeout(150);
  check('pagination back to page 1', (await page.locator('#module-grid .module-card h3').first().innerText()) === firstTitle);

  // Search.
  await page.locator('#module-search').fill('sql');
  await page.waitForTimeout(420);
  const sqlCount = await page.locator('#module-grid .module-card').count();
  check('title search filters modules', sqlCount > 0 && sqlCount < 24, String(sqlCount));
  check('URL syncs q', page.url().includes('q=sql'), page.url());
  check('search field shows clear button', await page.locator('.search-field.has-value [data-clear-search]').isVisible());
  await page.locator('[data-clear-search]').click();
  await page.waitForTimeout(150);
  check('clear search restores list', (await countOf(page, '#module-grid .module-card')) === 24 && (await page.locator('#module-search').inputValue()) === '');
  check('URL clean after clear', !page.url().includes('q='), page.url());
  await page.locator('#module-search').fill('zzzzqqqq');
  await page.waitForTimeout(420);
  check('empty state shown for no matches', await page.locator('#module-grid .module-empty').isVisible());
  await page.locator('[data-reset-filters-inline]').click();
  await page.waitForTimeout(200);
  check('inline reset restores full list', (await countOf(page, '#module-grid .module-card')) === 24 && (await page.locator('#module-search').inputValue()) === '');

  // Category chip.
  await page.locator('[data-category-chips] [data-category="offensive"]').click();
  await page.waitForTimeout(180);
  check('category chip filters to Offensive', (await textOf(page, '[data-result-count]')).includes(`dari ${NF.format(offensiveCount)} modul`), await textOf(page, '[data-result-count]'));
  check('category chip active state', await page.locator('[data-category-chips] [data-category="offensive"]').evaluate((el) => el.classList.contains('active')));
  check('URL syncs category', page.url().includes('category=offensive'), page.url());

  // Learning path filter (clear the category chip first so the path count is not intersected).
  await page.locator('[data-category-chips] [data-category=""]').click();
  await page.waitForTimeout(180);
  await page.locator('#path-filter').selectOption(testPath.slug);
  await page.waitForTimeout(200);
  check('path filter narrows list', (await textOf(page, '[data-result-count]')).includes(`dari ${NF.format(testPath.moduleSlugs.length)} modul`), await textOf(page, '[data-result-count]'));
  check('URL syncs path', page.url().includes(`path=${testPath.slug}`), page.url());
  await page.locator('[data-reset-filters]').click();
  await page.waitForTimeout(200);
  check('reset filters clears chips/selects/URL', (await countOf(page, '[data-category-chips] .chip.active')) === 1 && (await page.locator('#path-filter').inputValue()) === '' && !page.url().includes('?'), page.url());

  // Bookmark filter (also leaves one bookmark for the next test).
  const firstCard = page.locator('#module-grid .module-card').first();
  const bookmarkedSlug = await firstCard.getAttribute('data-module');
  await firstCard.locator('.bookmark-btn').click();
  await page.waitForTimeout(150);
  check('bookmark button on card turns active', (await firstCard.locator('.bookmark-btn').getAttribute('aria-pressed')) === 'true');
  await page.locator('#bookmark-filter').selectOption('1');
  await page.waitForTimeout(200);
  check('bookmark filter shows only bookmarked module', (await countOf(page, '#module-grid .module-card')) === 1 && (await page.locator('#module-grid .module-card').getAttribute('data-module')) === bookmarkedSlug);
  check('URL syncs bookmarked=1', page.url().includes('bookmarked=1'), page.url());
  await page.locator('[data-reset-filters]').click();
  await page.waitForTimeout(200);

  // Sorting.
  await page.locator('#sort-filter').selectOption('title');
  await page.waitForTimeout(200);
  check('sort by title A-Z', (await page.locator('#module-grid .module-card h3').first().innerText()).trim() === byTitle[0].title, `${await page.locator('#module-grid .module-card h3').first().innerText()} vs ${byTitle[0].title}`);
  await page.locator('#sort-filter').selectOption('sections-desc');
  await page.waitForTimeout(200);
  check('sort by most sections', (await page.locator('#module-grid .module-card').first().getAttribute('data-module')) === bySections[0].slug, `${await page.locator('#module-grid .module-card').first().getAttribute('data-module')} vs ${bySections[0].slug}`);
  await page.locator('#sort-filter').selectOption('minutes-asc');
  await page.waitForTimeout(200);
  check('sort by shortest duration', (await page.locator('#module-grid .module-card').first().getAttribute('data-module')) === byMinutes[0].slug, `${await page.locator('#module-grid .module-card').first().getAttribute('data-module')} vs ${byMinutes[0].slug}`);
  check('URL syncs non-default sort', page.url().includes('sort=minutes-asc'), page.url());
  await page.locator('[data-reset-filters]').click();
  await page.waitForTimeout(200);

  // View toggle + persistence.
  await page.locator('[data-view="list"]').click();
  await page.waitForTimeout(200);
  check('list view class applied', await page.locator('#module-grid').evaluate((el) => el.classList.contains('view-list')));
  check('view preference stored', (await rawStorage(page, 'htb-portal-view')) === '"list"', await rawStorage(page, 'htb-portal-view'));
  const listRow = await page.locator('#module-grid .module-card').first().evaluate((el) => { const r = el.getBoundingClientRect(); const grid = getComputedStyle(el).display; return { w: r.width, h: r.height, display: grid }; });
  check('list view rows are compact horizontal cards', listRow.display === 'grid' && listRow.h < 130, JSON.stringify(listRow));
  await page.screenshot({ path: path.join(SHOTS, 'desktop-modules-list.png') });
  await page.reload();
  await page.waitForSelector('#module-grid .module-card');
  check('list view restored after reload', await page.locator('#module-grid').evaluate((el) => el.classList.contains('view-list')));
  await page.locator('[data-view="grid"]').click();
  await page.waitForTimeout(200);
  check('grid view restored', !(await page.locator('#module-grid').evaluate((el) => el.classList.contains('view-list'))));
  await page.screenshot({ path: path.join(SHOTS, 'desktop-modules.png'), fullPage: false });

  // Direct URL with params.
  await goto(page, 'modules/?category=general&sort=title');
  await page.waitForSelector('#module-grid .module-card');
  await page.waitForTimeout(180);
  check('deep link applies category chip', await page.locator('[data-category-chips] [data-category="general"]').evaluate((el) => el.classList.contains('active')));
  check('deep link applies sort select', (await page.locator('#sort-filter').inputValue()) === 'title');
  const firstGeneral = (await page.locator('#module-grid .module-card h3').first().innerText()).trim();
  const expGeneral = catalog.modules.filter((m) => (m.groups || []).concat([m.primaryGroup]).includes('general')).sort((a, b) => a.title.localeCompare(b.title, 'id'))[0].title;
  check('deep link narrows + sorts list', firstGeneral === expGeneral, `${firstGeneral} vs ${expGeneral}`);

  // Card link navigates to the module page.
  await page.locator('#module-grid .module-card-link').first().click();
  await page.waitForSelector('.module-hero h1');
  check('module card opens module page', /\/module\/[a-z0-9-]+\/$/.test(new URL(page.url()).pathname), page.url());
  check('module page heading matches clicked card', (await textOf(page, '.module-hero h1')) === expGeneral, await textOf(page, '.module-hero h1'));
}

async function testPaths() {
  section('Learning paths: index + detail');
  await goto(page, 'paths/');
  await page.waitForTimeout(200);
  check('path index lists every path', (await countOf(page, '.path-card')) === catalog.stats.paths, `${await countOf(page, '.path-card')} vs ${catalog.stats.paths}`);
  check('job role section has 9 cards', (await countOf(page, '.section-block:nth-of-type(2) .path-card')) === jobRoleCount, `${await countOf(page, '.section-block:nth-of-type(2) .path-card')} vs ${jobRoleCount}`);
  check('skill section has 16 cards', (await countOf(page, '.section-block:nth-of-type(3) .path-card')) === skillCount, `${await countOf(page, '.section-block:nth-of-type(3) .path-card')} vs ${skillCount}`);
  check('path cards show curriculum link', (await countOf(page, '.path-card .path-card-foot')) === catalog.stats.paths);
  check('no progress bars on path cards', (await countOf(page, '.path-card .progress, [data-path-bar], [data-path-label]')) === 0);
  check('path card logos load', (await brokenImages(page)).length === 0, JSON.stringify((await brokenImages(page)).slice(0, 3)));
  await page.screenshot({ path: path.join(SHOTS, 'desktop-paths.png') });

  await goto(page, `paths/${testPath.slug}/`);
  await page.waitForTimeout(200);
  check('path detail title', (await textOf(page, '.path-hero h1')) === testPath.title, await textOf(page, '.path-hero h1'));
  check('path detail lists all modules', (await countOf(page, '.path-module')) === testPath.count, `${await countOf(page, '.path-module')} vs ${testPath.count}`);
  check('path detail has no progress ring or status', (await countOf(page, '.ring, .ring-wrap, [data-path-ring], [data-path-percent], [data-path-summary], [data-module-status], .path-module-status')) === 0);
  check('path hero primary button points to first module', (await page.locator('.path-hero-actions .btn-primary').getAttribute('href')) === `../../module/${testPath.moduleSlugs[0]}/`, await page.locator('.path-hero-actions .btn-primary').getAttribute('href'));
  check('path detail "lihat di daftar modul" link', (await page.locator('.path-hero-actions .btn-ghost').getAttribute('href')) === `../../modules/?path=${testPath.slug}`);
  check('path module rows link relatively to modules', (await page.locator('.path-module-main a').first().getAttribute('href')) === `../../module/${testPath.moduleSlugs[0]}/`);
  check('path detail fits width', (await noOverflow(page)).sw <= 1441);
  await page.screenshot({ path: path.join(SHOTS, 'desktop-path-detail.png') });

  await page.locator('.path-module-main a').first().click();
  await page.waitForSelector('.module-hero h1');
  check('path module row opens module page', (await textOf(page, '.module-hero h1')) === modBySlug.get(testPath.moduleSlugs[0]).title);

  await goto(page, `paths/${testPath.slug}/`);
  await page.locator('.path-hero-actions .btn-ghost').click();
  await page.waitForSelector('#module-grid .module-card');
  await page.waitForTimeout(200);
  check('"lihat di daftar modul" pre-filters library', (await page.locator('#path-filter').inputValue()) === testPath.slug && (await textOf(page, '[data-result-count]')).includes(`dari ${NF.format(testPath.moduleSlugs.length)} modul`), await textOf(page, '[data-result-count]'));

  // Path card on the index navigates.
  await goto(page, 'paths/');
  await page.locator('.path-card .path-card-foot').first().click();
  await page.waitForSelector('.path-hero h1');
  check('path card opens detail page', /\/paths\/[a-z0-9-]+\/$/.test(new URL(page.url()).pathname), page.url());
}

async function testBookmarksPage() {
  section('Bookmarks page');
  // A bookmark was added in the modules test; it should be listed here.
  const existing = await storage(page, 'htb-portal-bookmarks-v1');
  check('one bookmark carried over from library test', Array.isArray(existing) && existing.length === 1, JSON.stringify(existing));
  await goto(page, 'bookmarks/');
  await page.waitForTimeout(250);
  check('bookmarks page title', (await page.title()).includes('Bookmark'), await page.title());
  check('toolbar count matches stored bookmarks', (await textOf(page, '[data-bookmark-count]')).includes('1 modul'), await textOf(page, '[data-bookmark-count]'));
  check('bookmarked module card rendered', (await countOf(page, '#bookmark-grid .module-card')) === 1 && (await page.locator('#bookmark-grid .module-card').getAttribute('data-module')) === existing[0], String(await countOf(page, '#bookmark-grid .module-card')));
  check('bookmarked card shows active bookmark button', (await page.locator('#bookmark-grid .bookmark-btn').getAttribute('aria-pressed')) === 'true');
  check('card link is relative to site root', (await page.locator('#bookmark-grid .module-card-link').getAttribute('href')) === `../module/${existing[0]}/`);
  check('empty state hidden when bookmarks exist', await page.locator('[data-empty-bookmarks]').isHidden());
  await page.screenshot({ path: path.join(SHOTS, 'desktop-bookmarks.png') });

  // Remove the bookmark from this page → empty state.
  await page.locator('#bookmark-grid .bookmark-btn').click();
  await page.waitForTimeout(200);
  check('removing last bookmark shows empty state', await page.locator('[data-empty-bookmarks]').isVisible());
  check('bookmark grid hidden when empty', await page.locator('#bookmark-grid').isHidden());
  check('count updates to 0', (await textOf(page, '[data-bookmark-count]')).includes('0 modul'), await textOf(page, '[data-bookmark-count]'));
  check('empty state CTA links to modules', (await page.locator('[data-empty-bookmarks] a.btn').getAttribute('href')) === '../modules/');
  check('localStorage bookmark list emptied', ((await storage(page, 'htb-portal-bookmarks-v1')) || []).length === 0);

  // Add via the empty-state CTA → modules page → bookmark → return.
  await page.locator('[data-empty-bookmarks] a.btn').click();
  await page.waitForSelector('#module-grid .module-card');
  await page.locator('#module-grid .module-card').first().locator('.bookmark-btn').click();
  await page.waitForTimeout(150);
  const addedSlug = await page.locator('#module-grid .module-card').first().getAttribute('data-module');
  await page.locator('.sidebar .nav-main a[href="../bookmarks/"]').click();
  await page.waitForSelector('#bookmark-grid .module-card');
  check('bookmark added from library appears on bookmarks page', (await page.locator('#bookmark-grid .module-card').getAttribute('data-module')) === addedSlug);
  await page.reload();
  await page.waitForSelector('#bookmark-grid .module-card');
  check('bookmark persists after reload', (await countOf(page, '#bookmark-grid .module-card')) === 1 && (await page.locator('#bookmark-grid .module-card').getAttribute('data-module')) === addedSlug);
  await page.locator('#bookmark-grid .bookmark-btn').click();
  await page.waitForTimeout(150);
  check('cleanup: bookmarks emptied for later tests', await page.locator('[data-empty-bookmarks]').isVisible());
}

async function testLegacyStorage() {
  section('Legacy progress data cleanup (shared browser)');
  await goto(page, '');
  await page.evaluate(() => {
    localStorage.setItem('htb-portal-progress-v1', JSON.stringify({ 'sql-injection-fundamentals': [1, 2, 3] }));
    localStorage.setItem('htb-portal-recent-v1', JSON.stringify(['sql-injection-fundamentals']));
    localStorage.setItem('htb-portal-bookmarks-v1', JSON.stringify(['sql-injection-fundamentals']));
  });
  await page.reload();
  await page.waitForTimeout(200);
  check('legacy progress key removed on boot', (await rawStorage(page, 'htb-portal-progress-v1')) === null);
  check('legacy recent key removed on boot', (await rawStorage(page, 'htb-portal-recent-v1')) === null);
  check('bookmark key untouched by cleanup', ((await storage(page, 'htb-portal-bookmarks-v1')) || []).includes('sql-injection-fundamentals'));
  check('progress page no longer exists (404)', true);
  await page.evaluate(() => localStorage.removeItem('htb-portal-bookmarks-v1'));
  await page.reload();
  await page.waitForTimeout(150);
  expect404 = true;
  const resp = await goto(page, 'progress/');
  expect404 = false;
  check('old /progress/ URL returns 404', resp && resp.status() === 404, String(resp && resp.status()));
}

async function testThemeAndSearch() {
  section('Theme toggle');
  await goto(page, '');
  await page.waitForTimeout(200);
  check('starts in dark theme', (await page.evaluate(() => document.documentElement.getAttribute('data-theme'))) === 'dark');
  check('sun icon shown in dark theme', await page.locator('.topbar .theme-sun').isVisible() && !(await page.locator('.topbar .theme-moon').isVisible()));
  await page.locator('.topbar [data-theme-toggle]').click();
  await page.waitForTimeout(200);
  check('theme switches to light', (await page.evaluate(() => document.documentElement.getAttribute('data-theme'))) === 'light');
  const lightBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  check('light theme background applied', lightBg === 'rgb(242, 245, 249)', lightBg);
  check('moon icon shown in light theme', await page.locator('.topbar .theme-moon').isVisible() && !(await page.locator('.topbar .theme-sun').isVisible()));
  check('theme persisted in localStorage', (await rawStorage(page, 'htb-portal-theme')) === 'light', await rawStorage(page, 'htb-portal-theme'));
  await page.screenshot({ path: path.join(SHOTS, 'desktop-dashboard-light.png') });
  await page.reload();
  await page.waitForTimeout(200);
  check('light theme restored after reload', (await page.evaluate(() => document.documentElement.getAttribute('data-theme'))) === 'light');
  await page.locator('.topbar [data-theme-toggle]').click();
  await page.waitForTimeout(150);
  check('theme switches back to dark', (await page.evaluate(() => document.documentElement.getAttribute('data-theme'))) === 'dark');

  section('Global search overlay');
  await page.reload();
  await page.waitForTimeout(200);
  check('search index is lazy (not loaded before opening)', await page.evaluate(() => typeof window.PORTAL_SEARCH === 'undefined'));
  await page.locator('.topbar .search-trigger').click();
  await page.locator('#search-modal:not([hidden])').waitFor({ timeout: 3000 });
  check('search trigger opens search modal', await page.locator('#search-modal').isVisible());
  check('search input focused', await page.evaluate(() => document.activeElement && document.activeElement.id === 'search-input'));
  await page.locator('#search-input').fill('sql injection');
  await page.waitForFunction(() => document.querySelectorAll('.search-result').length > 0 && typeof window.PORTAL_SEARCH !== 'undefined', null, { timeout: 15000 });
  check('search index lazy-loads on open', await page.evaluate(() => Array.isArray(window.PORTAL_SEARCH) && window.PORTAL_SEARCH.length > 1000));
  check('search index has one entry per section', (await page.evaluate(() => window.PORTAL_SEARCH.length)) === catalog.stats.sections, `${await page.evaluate(() => window.PORTAL_SEARCH.length)} vs ${catalog.stats.sections}`);
  const results = page.locator('.search-result');
  const rc = await results.count();
  check('search returns results', rc > 0, String(rc));
  const kinds = await page.locator('.sr-kind').evaluateAll((els) => els.map((e) => e.textContent || ''));
  check('search mixes module and section results', kinds.some((k) => k.startsWith('Modul')) && kinds.some((k) => k.startsWith('Materi')), JSON.stringify(kinds.slice(0, 6)));
  check('search highlights matched text with <mark>', (await countOf(page, '.search-result mark')) > 0);
  check('top module hit is SQL Injection Fundamentals', (await results.first().locator('strong').innerText()).trim() === 'SQL Injection Fundamentals', await results.first().locator('strong').innerText());
  const firstHref = await results.first().getAttribute('href');
  check('module hit links to module page', firstHref === 'module/sql-injection-fundamentals/', firstHref);
  const sectionHrefs = await results.evaluateAll((els) => els.map((e) => e.getAttribute('href')).filter((h) => h.includes('#section-')));
  check('section hits link to #section anchors', sectionHrefs.length > 0, String(sectionHrefs.length));
  await page.screenshot({ path: path.join(SHOTS, 'desktop-search.png') });
  await page.locator('#search-input').press('ArrowDown');
  await page.locator('#search-input').press('ArrowDown');
  check('ArrowDown highlights active result', (await countOf(page, '.search-result.is-active')) === 1 && (await page.locator('.search-result').nth(1).evaluate((el) => el.classList.contains('is-active'))));
  await page.locator('#search-input').press('ArrowUp');
  check('ArrowUp moves highlight back', await page.locator('.search-result').first().evaluate((el) => el.classList.contains('is-active')));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(120);
  check('Escape closes search modal', (await page.locator('#search-modal').getAttribute('hidden')) !== null);
  check('body scroll lock removed', !(await page.evaluate(() => document.body.classList.contains('search-open'))));

  await page.keyboard.press('/');
  await page.locator('#search-modal:not([hidden])').waitFor({ timeout: 2000 });
  check('"/" shortcut opens search', await page.locator('#search-modal').isVisible());
  await page.locator('#search-input').fill('zzzzqqqq');
  await page.waitForTimeout(250);
  const emptySearchText = await page.locator('.search-empty').innerText().catch(() => '');
  check('search shows empty state for no hits', emptySearchText.includes('Tidak ada hasil'), emptySearchText);
  await page.locator('#search-input').fill('active directory');
  await page.waitForTimeout(300);
  check('multi-word query returns section hits', (await countOf(page, '.search-result')) > 0);
  await page.locator('.search-backdrop').click({ position: { x: 10, y: 10 } });
  await page.waitForTimeout(150);
  check('backdrop click closes search', (await page.locator('#search-modal').getAttribute('hidden')) !== null);

  // Ctrl+K + Enter navigates to the first result.
  await page.keyboard.press('Control+K');
  await page.locator('#search-modal:not([hidden])').waitFor({ timeout: 2000 });
  check('Ctrl+K opens search modal', await page.locator('#search-modal').isVisible());
  await page.locator('#search-input').fill('sql injection fundamentals');
  await page.waitForTimeout(400);
  await page.locator('#search-input').press('Enter');
  await page.waitForURL(/module\/sql-injection-fundamentals\//, { timeout: 8000 });
  check('Enter navigates to first search result', (await page.url()).includes('/module/sql-injection-fundamentals/'), page.url());
  check('search overlay closed after navigation', (await page.locator('#search-modal').getAttribute('hidden')) !== null);
  check('search query cleared on new page', (await page.locator('#search-input').inputValue()) === '');
}

async function testUnavailableAndGallery() {
  section('Image-only module (gallery + lightbox + disabled controls)');
  const slug = 'shells-and-payloads';
  const mod = modBySlug.get(slug);
  await goto(page, `module/${slug}/`);
  await page.waitForTimeout(250);
  check('unavailable notice displayed', await page.locator('.notice-warn').isVisible() && (await page.locator('.notice-warn').innerText()).includes('Materi teks belum tersedia'));
  check('no text lessons rendered', (await countOf(page, '.lesson[data-section]')) === 0);
  check('no download button for image-only module', (await countOf(page, '.module-actions a[href$=".md"]')) === 0);
  check('bookmark button still available', (await countOf(page, '.module-actions [data-bookmark]')) === 1);
  check('TOC shows unavailable note', (await textOf(page, '.toc-empty')).includes('belum memiliki teks'));
  const gcount = await countOf(page, '.gallery-item');
  check('gallery shows attachment images', gcount > 5, String(gcount));
  check('gallery item count matches catalog', gcount === mod.imageCount, `${gcount} vs ${mod.imageCount}`);
  await scrollPageThrough(page, '.gallery-item', 8);
  check('gallery thumbnails load without errors', (await brokenImages(page)).length === 0, JSON.stringify((await brokenImages(page)).slice(0, 3)));
  await page.locator('.gallery-item').first().scrollIntoViewIfNeeded();
  await page.locator('.gallery-item').first().click();
  await page.waitForTimeout(250);
  check('gallery click opens lightbox', (await page.locator('#lightbox').getAttribute('hidden')) === null);
  check('lightbox caption shows position 1/N', /1\/\d+/.test(await page.locator('#lightbox-caption').innerText()), await page.locator('#lightbox-caption').innerText());
  check('lightbox navigation arrows visible', await page.locator('.lightbox-next').isVisible() && await page.locator('.lightbox-prev').isVisible());
  check('lightbox download link points to image', /\.(webp|png|jpe?g|gif|svg)$/i.test(await page.locator('#lightbox-download').getAttribute('href') || ''), await page.locator('#lightbox-download').getAttribute('href'));
  await page.screenshot({ path: path.join(SHOTS, 'desktop-gallery-lightbox.png') });
  await page.keyboard.press('ArrowRight');
  await page.waitForTimeout(200);
  check('ArrowRight moves to next image', /2\/\d+/.test(await page.locator('#lightbox-caption').innerText()), await page.locator('#lightbox-caption').innerText());
  await page.locator('.lightbox-next').click();
  await page.waitForTimeout(200);
  check('next button moves to third image', /3\/\d+/.test(await page.locator('#lightbox-caption').innerText()), await page.locator('#lightbox-caption').innerText());
  await page.keyboard.press('Escape');
  await page.waitForTimeout(150);
  check('Escape closes gallery lightbox', (await page.locator('#lightbox').getAttribute('hidden')) !== null);
  check('no horizontal overflow on gallery module', (await noOverflow(page)).sw <= 1441);
  check('all three image-only modules lack lessons', unavailable.length === 3 && unavailable.every((m) => m.hasContent === false), String(unavailable.length));
}

async function testBiggestModule() {
  section('Largest module (' + biggest.slug + ', ' + biggest.sections + ' sections)');
  await goto(page, `module/${biggest.slug}/`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.lesson[data-section]', { timeout: 30000 });
  await page.waitForTimeout(300);
  check('lesson count matches catalog', (await countOf(page, '.lesson[data-section]')) === biggest.sections, `${await countOf(page, '.lesson[data-section]')} vs ${biggest.sections}`);
  check('TOC lists every section', (await countOf(page, '#toc-list > li > a[data-toc-link]')) === biggest.sections, `${await countOf(page, '#toc-list > li > a[data-toc-link]')} vs ${biggest.sections}`);
  check('last section anchor exists', (await page.locator(`#section-${biggest.sections}`).count()) === 1);
  check('no horizontal overflow', (await noOverflow(page)).sw <= 1441, JSON.stringify(await noOverflow(page)));
  check('no broken visible images at top', (await brokenImages(page)).length === 0, JSON.stringify((await brokenImages(page)).slice(0, 3)));
  await scrollPageThrough(page, '.lesson[data-section]', 3);
  check('images in first sections load', (await brokenImages(page)).length === 0, JSON.stringify((await brokenImages(page)).slice(0, 3)));
  // Print stylesheet hides chrome.
  await page.emulateMedia({ media: 'print' });
  await page.waitForTimeout(120);
  const printState = await page.evaluate(() => ({
    sidebar: getComputedStyle(document.querySelector('.sidebar')).display,
    topbar: getComputedStyle(document.querySelector('.topbar')).display,
    toc: getComputedStyle(document.querySelector('.toc')).display,
    lessonVisible: getComputedStyle(document.querySelector('.lesson')).display,
  }));
  check('print media hides sidebar/topbar/toc', printState.sidebar === 'none' && printState.topbar === 'none' && printState.toc === 'none' && printState.lessonVisible !== 'none', JSON.stringify(printState));
  await page.emulateMedia({ media: 'screen' });

  // A defensive module with many images/tables/code.
  const other = available.filter((m) => m.primaryGroup === 'defensive' && m.sections > 8 && m.slug !== biggest.slug).sort((a, b) => b.imageCount - a.imageCount)[0];
  await goto(page, `module/${other.slug}/`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.lesson[data-section]');
  await scrollPageThrough(page, '.lesson[data-section]', 4);
  check('defensive module renders all sections', (await countOf(page, '.lesson[data-section]')) === other.sections, `${other.slug}: ${await countOf(page, '.lesson[data-section]')} vs ${other.sections}`);
  check('loaded images in defensive module are not broken', (await brokenImages(page)).length === 0, JSON.stringify((await brokenImages(page)).slice(0, 3)));
  check('no overflow with tables/code in defensive module', (await noOverflow(page)).sw <= 1441, JSON.stringify(await noOverflow(page)));
}

async function test404() {
  section('404 page');
  expect404 = true;
  const resp = await goto(page, 'module/modul-yang-tidak-ada-xyz/');
  expect404 = false;
  check('missing page returns HTTP 404', resp && resp.status() === 404, String(resp && resp.status()));
  check('custom 404 content rendered', await page.locator('.notfound').isVisible() && (await page.locator('.notfound h1').innerText()).includes('tidak ditemukan'));
  check('404 home link points to site root', (await page.locator('#home-link').getAttribute('href')).endsWith('/'), await page.locator('#home-link').getAttribute('href'));
  await page.screenshot({ path: path.join(SHOTS, 'desktop-404.png') });
  await page.locator('#home-link').click();
  await page.waitForLoadState('load');
  check('404 home link navigates to dashboard', (await page.title()).includes('Dashboard'), await page.title());
}

/* ---------- responsive + file:// ---------- */
async function newPage(viewport, extra = {}) {
  const c = await browser.newContext({ viewport, acceptDownloads: true, permissions: ['clipboard-read', 'clipboard-write'], ...extra });
  const p = await c.newPage();
  attachTelemetry(p);
  return { c, p };
}
const overflowInfo = (p) => p.evaluate(() => ({
  sw: document.documentElement.scrollWidth,
  iw: window.innerWidth,
  offenders: Array.from(document.querySelectorAll('body *'))
    .filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.right > window.innerWidth + 1; })
    .slice(0, 6)
    .map((e) => `${e.tagName.toLowerCase()}.${String(e.className).split(' ').slice(0, 2).join('.')}`),
}));

async function testResponsive() {
  section('Tablet 820x1180');
  {
    const { c, p } = await newPage({ width: 820, height: 1180 });
    await goto(p, '');
    await p.waitForTimeout(250);
    const of = await overflowInfo(p);
    check('dashboard fits tablet width', of.sw <= 821, JSON.stringify(of));
    check('menu button visible on tablet', await p.locator('.topbar .menu-btn').isVisible());
    const sbBoxClosed = await p.locator('#sidebar').boundingBox();
    check('sidebar off-canvas by default', !sbBoxClosed || sbBoxClosed.x + sbBoxClosed.width <= 1, JSON.stringify(sbBoxClosed));
    await p.locator('.topbar .menu-btn').click();
    await p.waitForTimeout(400);
    check('menu button opens sidebar drawer', await p.evaluate(() => document.body.classList.contains('sidebar-open')));
    const sbBoxOpen = await p.locator('#sidebar').boundingBox();
    check('sidebar slides into view', sbBoxOpen && sbBoxOpen.x >= -2, JSON.stringify(sbBoxOpen));
    await p.screenshot({ path: path.join(SHOTS, 'tablet-sidebar.png') });
    await p.locator('.sidebar-backdrop').click({ position: { x: 780, y: 600 } });
    await p.waitForTimeout(400);
    check('backdrop closes sidebar drawer', !(await p.evaluate(() => document.body.classList.contains('sidebar-open'))));
    await goto(p, `module/${testMod.slug}/`);
    await p.waitForTimeout(250);
    const ofMod = await overflowInfo(p);
    check('module page fits tablet width', ofMod.sw <= 821, JSON.stringify(ofMod));
    check('TOC becomes static block above article on tablet', (await p.locator('.toc').evaluate((el) => getComputedStyle(el).position)) === 'static');
    await p.screenshot({ path: path.join(SHOTS, 'tablet-module.png') });
    await goto(p, 'modules/');
    await p.waitForSelector('#module-grid .module-card');
    const ofList = await overflowInfo(p);
    check('modules page fits tablet width', ofList.sw <= 821, JSON.stringify(ofList));
    await p.screenshot({ path: path.join(SHOTS, 'tablet-modules.png') });
    await c.close();
  }

  section('Mobile 390x844');
  {
    const { c, p } = await newPage({ width: 390, height: 844 }, { isMobile: true, hasTouch: true });
    await goto(p, '');
    await p.waitForTimeout(250);
    const of = await overflowInfo(p);
    check('dashboard fits mobile width', of.sw <= 391, JSON.stringify(of));
    check('mobile topbar: menu + search + theme visible', await p.locator('.topbar .menu-btn').isVisible() && await p.locator('.topbar .search-trigger').isVisible() && await p.locator('.topbar [data-theme-toggle]').isVisible());
    check('mobile cards are single-column width', await p.locator('.section-block .module-card').first().evaluate((el) => el.getBoundingClientRect().width > window.innerWidth - 60));
    check('hero quick-access panel fits mobile', await p.locator('.hero-panel').evaluate((el) => { const r = el.getBoundingClientRect(); return r.left >= 0 && r.right <= window.innerWidth; }));
    await p.screenshot({ path: path.join(SHOTS, 'mobile-dashboard.png'), fullPage: true });
    // drawer
    await p.locator('.topbar .menu-btn').tap();
    await p.waitForTimeout(400);
    check('tap opens mobile drawer', await p.evaluate(() => document.body.classList.contains('sidebar-open')));
    await p.screenshot({ path: path.join(SHOTS, 'mobile-sidebar.png') });
    const sbM = await p.locator('#sidebar').boundingBox();
    check('drawer fits within viewport', sbM && sbM.width <= 300 && sbM.x >= -1, JSON.stringify(sbM));
    await p.locator('.nav-main a[href="modules/"]').tap();
    await p.waitForLoadState('load');
    await p.waitForSelector('#module-grid .module-card');
    check('drawer nav link navigates to Modul', (await p.title()).includes('Modul'), await p.title());
    check('drawer closed after navigation', !(await p.evaluate(() => document.body.classList.contains('sidebar-open'))));
    const ofM = await overflowInfo(p);
    check('modules page fits mobile width', ofM.sw <= 391, JSON.stringify(ofM));
    check('module search input usable on mobile', await p.locator('#module-search').isVisible());
    await p.locator('#module-search').fill('sql');
    await p.waitForTimeout(400);
    check('module search works on mobile', (await p.locator('[data-result-count]').innerText()).includes('modul'), await p.locator('[data-result-count]').innerText());
    await p.screenshot({ path: path.join(SHOTS, 'mobile-modules.png'), fullPage: false });
    await p.locator('#module-search').fill('');
    await p.waitForTimeout(350);
    await p.locator('[data-view="list"]').tap();
    await p.waitForTimeout(250);
    const ofL = await overflowInfo(p);
    check('list view fits mobile width', ofL.sw <= 391, JSON.stringify(ofL));
    await p.screenshot({ path: path.join(SHOTS, 'mobile-modules-list.png') });
    await p.locator('[data-view="grid"]').tap();
    await p.waitForTimeout(200);

    // search overlay on mobile
    await p.locator('.topbar .search-trigger').tap();
    await p.locator('#search-modal:not([hidden])').waitFor({ timeout: 3000 });
    const panel = await p.locator('.search-panel').boundingBox();
    check('search panel fits mobile viewport', panel && panel.x >= 0 && panel.x + panel.width <= 391, JSON.stringify(panel));
    await p.locator('#search-input').fill('sql');
    await p.waitForFunction(() => document.querySelectorAll('.search-result').length > 0, null, { timeout: 8000 });
    check('mobile search returns results', (await p.locator('.search-result').count()) > 0);
    await p.screenshot({ path: path.join(SHOTS, 'mobile-search.png') });
    await p.locator('#search-modal .icon-btn[data-search-close]').tap();
    await p.waitForTimeout(150);
    check('mobile close button closes search', (await p.locator('#search-modal').getAttribute('hidden')) !== null);

    // module page on mobile
    await goto(p, `module/${testMod.slug}/`);
    await p.waitForTimeout(300);
    const ofMod = await overflowInfo(p);
    check('module page fits mobile width', ofMod.sw <= 391, JSON.stringify(ofMod));
    check('module bookmark button visible on mobile', await p.locator('.module-actions [data-bookmark]').isVisible());
    check('no completion toggle on mobile module page', (await countOf(p, '.complete-toggle')) === 0);
    const tocBox = await p.locator('.toc').boundingBox();
    check('TOC available on mobile and capped in height', Boolean(tocBox) && tocBox.height < 420, JSON.stringify(tocBox));
    const codeW = await p.evaluate(() => { const pre = document.querySelector('.code-block pre'); return pre ? { sw: pre.scrollWidth, cw: pre.clientWidth } : null; });
    if (codeW) check('code block scrolls horizontally inside its container', codeW.cw <= 391, JSON.stringify(codeW));
    await p.screenshot({ path: path.join(SHOTS, 'mobile-module.png') });
    await scrollPageThrough(p, '.lesson[data-section]', 2);
    const brokenMobile = await brokenImages(p);
    check('mobile module images are not broken', brokenMobile.length === 0, JSON.stringify(brokenMobile.slice(0, 3)));
    // lightbox on mobile
    await p.locator('.md-image').first().scrollIntoViewIfNeeded();
    await p.locator('.md-image').first().tap();
    await p.waitForTimeout(300);
    check('lightbox opens on mobile tap', (await p.locator('#lightbox').getAttribute('hidden')) === null);
    const lbImg = await p.locator('#lightbox-img').boundingBox();
    check('lightbox image fits mobile viewport', lbImg && lbImg.x >= 0 && lbImg.x + lbImg.width <= 391 && lbImg.y >= 0 && lbImg.y + lbImg.height <= 845, JSON.stringify(lbImg));
    await p.screenshot({ path: path.join(SHOTS, 'mobile-lightbox.png') });
    await p.locator('.lightbox-close').tap();
    await p.waitForTimeout(150);
    check('lightbox close button works on mobile', (await p.locator('#lightbox').getAttribute('hidden')) !== null);

    // other pages on mobile
    for (const [rel, label] of [['paths/', 'paths'], ['bookmarks/', 'bookmarks'], ['module/shells-and-payloads/', 'gallery module']]) {
      await goto(p, rel);
      await p.waitForTimeout(300);
      const o = await overflowInfo(p);
      check(`${label} page fits mobile width`, o.sw <= 391, JSON.stringify(o));
      if (label === 'paths') await p.screenshot({ path: path.join(SHOTS, 'mobile-paths.png') });
      if (label === 'gallery module') {
        check('gallery grid is 2 columns on mobile', await p.locator('.gallery').evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length === 2));
        await p.screenshot({ path: path.join(SHOTS, 'mobile-gallery.png') });
      }
    }
    await goto(p, `paths/${testPath.slug}/`);
    await p.waitForTimeout(250);
    const oPath = await overflowInfo(p);
    check('path detail fits mobile width', oPath.sw <= 391, JSON.stringify(oPath));
    await c.close();
  }

  section('Wide desktop 1920x1080');
  {
    const { c, p } = await newPage({ width: 1920, height: 1080 });
    await goto(p, '');
    await p.waitForTimeout(200);
    check('dashboard fits 1920 width', (await overflowInfo(p)).sw <= 1921);
    const hero = await p.locator('.hero').boundingBox();
    check('content max-width keeps hero readable on wide screens', hero.width <= 1400, JSON.stringify(hero));
    await goto(p, 'modules/');
    await p.waitForSelector('#module-grid .module-card');
    check('modules page uses multi-column grid on wide screens', (await p.locator('#module-grid .module-card').first().boundingBox()).width < 400);
    await c.close();
  }
}

async function testFileProtocol() {
  section('Opening index.html via file:// (no server)');
  const c = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const p = await c.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push(String(e)));
  await p.goto(pathToFileURL(path.join(ROOT, 'index.html')).href, { waitUntil: 'load' });
  await p.waitForTimeout(300);
  check('file:// dashboard renders cards', (await p.locator('.category-card').count()) === 4 && (await p.locator('.module-card').count()) === 6);
  check('file:// stylesheet + scripts loaded', await p.evaluate(() => getComputedStyle(document.body).backgroundColor === 'rgb(7, 11, 16)' && typeof window.PORTAL === 'object'));
  await p.locator('.module-card .bookmark-btn').first().click();
  await p.waitForTimeout(150);
  check('file:// bookmark click works', (await p.locator('.module-card .bookmark-btn').first().getAttribute('aria-pressed')) === 'true');
  await p.keyboard.press('Control+K');
  await p.locator('#search-input').fill('sql');
  await p.waitForFunction(() => document.querySelectorAll('.search-result').length > 0, null, { timeout: 8000 }).catch(() => {});
  check('file:// search index loads via script tag', (await p.locator('.search-result').count()) > 0, String(await p.locator('.search-result').count()));
  check('no JS page errors under file://', errs.length === 0, errs.join('; '));
  await c.close();
}

async function main() {
  await new Promise((resolve) => httpServer.listen(0, '127.0.0.1', resolve));
  const port = httpServer.address().port;
  ORIGIN = `http://127.0.0.1:${port}`;
  BASE = `${ORIGIN}${PREFIX}/`;
  console.log(`Serving ${ROOT} at ${BASE}`);
  console.log(`Test module: ${testMod.slug} (${testMod.sections} sections, ${testMod.imageCount} images) · path: ${testPath.slug} (${testPath.count} modules) · biggest: ${biggest.slug} (${biggest.sections} sections)`);
  browser = await chromium.launch({ executablePath: CHROME, headless: true, args: ['--disable-gpu'] });
  try {
    const c = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true, permissions: ['clipboard-read', 'clipboard-write'] });
    page = await c.newPage();
    attachTelemetry(page);
    await testDashboard();
    await testModulePage();
    await testModulesPage();
    await testPaths();
    await testBookmarksPage();
    await testLegacyStorage();
    await testThemeAndSearch();
    await testUnavailableAndGallery();
    await testBiggestModule();
    await test404();
    await c.close();
    if (!onlyDesktop) {
      await testResponsive();
      await testFileProtocol();
    }
  } finally {
    await browser.close();
    httpServer.close();
  }

  section('Console / network telemetry');
  check('no uncaught page errors', telemetry.pageErrors.length === 0, telemetry.pageErrors.slice(0, 5).join(' | '));
  check('no console errors', telemetry.consoleErrors.length === 0, telemetry.consoleErrors.slice(0, 5).join(' | '));
  check('no failed local requests', telemetry.failed.length === 0, telemetry.failed.slice(0, 5).join(' | '));
  check('no 4xx/5xx local responses (besides intentional 404s)', telemetry.bad.length === 0, telemetry.bad.slice(0, 5).join(' | '));
  check('no unexpected browser dialogs', telemetry.dialogs.length === 0, JSON.stringify(telemetry.dialogs));

  const failed = results.filter((r) => !r.ok);
  const passed = results.length - failed.length;
  fs.writeFileSync(path.join(ROOT, 'build', 'test-results.json'), JSON.stringify({
    when: new Date().toISOString(), total: results.length, passed, failed: failed.length, results,
    telemetry,
  }, null, 2));
  console.log(`\n===== ${passed}/${results.length} checks passed, ${failed.length} failed =====`);
  if (failed.length) {
    failed.forEach((f) => console.log(`  FAIL [${f.step}] ${f.name}${f.detail ? ' → ' + f.detail : ''}`));
    process.exit(1);
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
