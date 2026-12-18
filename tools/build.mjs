#!/usr/bin/env node
/**
 * HTB Academy Learning Portal — static site builder.
 *
 * The source archive is never modified. The builder reads the Markdown
 * library, prepares an image-optimisation manifest, and renders a fully
 * static site (HTML + CSS + vanilla JS) suitable for GitHub Pages.
 */
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import MarkdownIt from 'markdown-it';
import hljs from 'highlight.js';
import sanitizeHtml from 'sanitize-html';
import * as cheerio from 'cheerio';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const SOURCE = path.resolve(
  process.env.HTB_SOURCE || path.join(ROOT, '..', 'HTB Academy All Modules'),
);
const LIB = path.join(SOURCE, 'Library');
const DATA = path.join(LIB, 'data');
const BUILD = path.join(ROOT, 'build');
const MEDIA = path.join(ROOT, 'assets', 'media');
const SITE = 'https://example.invalid'; // replaced in README only; links are relative.

const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const limitArg = args.find((a) => a.startsWith('--limit='));
const LIMIT = limitArg ? Number(limitArg.split('=')[1]) : 0;
const SCAN_ONLY = flag('--scan-only');
const RENDER_ONLY = flag('--render-only');
const SKIP_IMAGES = flag('--skip-images');

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const int = new Intl.NumberFormat('id-ID');
const slugify = (text, fallback = 'item') => {
  const slug = String(text)
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, ' and ')
    .replace(/\+/g, ' plus ')
    .replace(/['’]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 90);
  return slug || fallback;
};

const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const readJson = (file, fallback) => {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return fallback;
  }
};

const ensureDir = (dir) => fs.mkdirSync(dir, { recursive: true });
const writeFile = (file, content) => {
  ensureDir(path.dirname(file));
  fs.writeFileSync(file, content);
};
const writeJson = (file, value) => writeFile(file, JSON.stringify(value, null, 2));
const exists = (file) => {
  try {
    return fs.statSync(file).isFile();
  } catch {
    return false;
  }
};

const stripTags = (html) =>
  cheerio.load(`<body>${html}</body>`)('body').text().replace(/\s+/g, ' ').trim();

const wordsIn = (text) => (text.match(/[A-Za-z0-9_][A-Za-z0-9_'’./:-]*/g) || []).length;

/* ------------------------------------------------------------------ */
/* 1. Load the archive catalog                                         */
/* ------------------------------------------------------------------ */

function loadCatalog() {
  const catalogFile = path.join(DATA, 'catalog.js');
  const code = fs.readFileSync(catalogFile, 'utf8');
  const context = { window: {} };
  vm.createContext(context);
  vm.runInContext(code, context, { filename: catalogFile });
  const catalog = context.window.studyLibrary;
  if (!catalog || !Array.isArray(catalog.groups)) {
    throw new Error('catalog.js does not contain window.studyLibrary.groups');
  }
  return catalog;
}

function loadChunk(hash) {
  const file = path.join(DATA, `${hash}.js`);
  if (!exists(file)) return null;
  const raw = fs.readFileSync(file, 'utf8');
  const match = raw.match(/window\.studyMarkdownChunk\(\.\.\.(\[[\s\S]*\])\);?\s*$/);
  if (!match) return null;
  try {
    const payload = JSON.parse(match[1]);
    return typeof payload[1] === 'string' ? payload[1] : null;
  } catch {
    return null;
  }
}

function readMarkdown(entry) {
  const file = path.join(SOURCE, ...entry.directory, entry.document);
  if (!exists(file)) return null;
  return fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
}

/* ------------------------------------------------------------------ */
/* 2. Scan modules, resolve images, build image jobs                   */
/* ------------------------------------------------------------------ */

const IMAGE_RE = /<img\b[^>]*\bsrc\s*=\s*["']([^"']+)["'][^>]*>/gi;

function collectImageUrls(markdown) {
  const parser = new MarkdownIt({ html: true, linkify: false });
  const tokens = parser.parse(markdown, {});
  const urls = [];
  const add = (url) => {
    if (url && !urls.includes(url)) urls.push(url);
  };
  for (const token of tokens) {
    if (token.type === 'inline' && Array.isArray(token.children)) {
      for (const child of token.children) {
        if (child.type === 'image') add(child.attrGet('src'));
        if (child.type === 'html_inline') {
          for (const match of child.content.matchAll(IMAGE_RE)) add(match[1]);
        }
      }
    }
    if (token.type === 'html_block') {
      for (const match of token.content.matchAll(IMAGE_RE)) add(match[1]);
    }
  }
  return urls;
}

const isRemote = (url) =>
  /^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(url) && !/^\.{0,2}\//i.test(url);

function resolveImage(url, directories) {
  if (!url || isRemote(url)) return null;
  let clean = url.trim().replace(/^<|>$/g, '');
  clean = clean.split('#')[0].split('?')[0];
  try {
    clean = decodeURIComponent(clean);
  } catch {
    /* keep the raw value */
  }
  clean = clean.replace(/\\/g, '/');
  if (clean.startsWith('/')) return null;
  for (const dir of directories) {
    const candidate = path.resolve(dir, clean);
    if (exists(candidate)) return candidate;
  }
  return null;
}

function listGallery(dir) {
  const imagesDir = path.join(dir, 'images');
  if (!fs.existsSync(imagesDir)) return [];
  const files = [];
  const walk = (current) => {
    for (const item of fs.readdirSync(current, { withFileTypes: true })) {
      const full = path.join(current, item.name);
      if (item.isDirectory()) walk(full);
      else if (/\.(png|jpe?g|gif|webp|svg)$/i.test(item.name)) files.push(full);
    }
  };
  walk(imagesDir);
  return files.sort((a, b) => a.localeCompare(b, 'en'));
}

const hashCache = new Map();
function sha1(file) {
  if (!hashCache.has(file)) {
    hashCache.set(file, crypto.createHash('sha1').update(fs.readFileSync(file)).digest('hex'));
  }
  return hashCache.get(file);
}

function scan() {
  ensureDir(BUILD);
  const catalog = loadCatalog();
  const byContent = new Map();
  for (const group of catalog.groups) {
    for (const module of group.modules) {
      if (!byContent.has(module.content)) byContent.set(module.content, []);
      byContent.get(module.content).push({ module, group });
    }
  }

  // Group metadata and stable slugs.
  const groupSlugs = new Map();
  const usedGroupSlugs = new Set();
  const groups = catalog.groups.map((group) => {
    let slug = slugify(group.title, 'group');
    let n = 2;
    while (usedGroupSlugs.has(slug)) slug = `${slugify(group.title, 'group')}-${n++}`;
    usedGroupSlugs.add(slug);
    groupSlugs.set(group.id, slug);
    return {
      id: group.id,
      slug,
      title: group.title,
      kind: group.kind,
      logo: group.logo || null,
      moduleIds: group.modules.map((m) => m.content),
    };
  });
  const groupById = new Map(groups.map((g) => [g.id, g]));

  const usedModuleSlugs = new Set();
  const modules = [];
  const jobs = new Map(); // outBase -> job

  const addJob = (src, outBase, maxWidth, kind = 'content') => {
    if (!jobs.has(outBase)) jobs.set(outBase, { src, outBase, maxWidth, kind });
  };

  let index = 0;
  for (const [contentHash, entries] of byContent) {
    index += 1;
    if (LIMIT && index > LIMIT) break;
    const first = entries[0].module;
    let slug = slugify(first.title, 'module');
    let n = 2;
    while (usedModuleSlugs.has(slug)) slug = `${slugify(first.title, 'module')}-${n++}`;
    usedModuleSlugs.add(slug);

    const dirs = [...new Set(entries.map((e) => path.join(SOURCE, ...e.module.directory)))];
    let markdown = null;
    let sourceType = null;
    let sourceFile = null;
    let sourceDir = dirs[0];
    for (const entry of entries) {
      const md = readMarkdown(entry.module);
      if (md) {
        markdown = md;
        sourceType = 'markdown';
        sourceFile = path.join(SOURCE, ...entry.module.directory, entry.module.document);
        sourceDir = path.join(SOURCE, ...entry.module.directory);
        break;
      }
    }
    if (!markdown) {
      markdown = loadChunk(contentHash);
      if (markdown) {
        sourceType = 'chunk';
        sourceFile = path.join(DATA, `${contentHash}.js`);
        sourceDir = dirs[0];
      }
    }

    const refs = [];
    let baseDir = sourceDir;
    if (markdown) {
      const urls = collectImageUrls(markdown);
      let bestDir = sourceDir;
      let bestScore = -1;
      for (const dir of dirs) {
        const score = urls.reduce((sum, url) => sum + (resolveImage(url, [dir]) ? 1 : 0), 0);
        if (score > bestScore) {
          bestScore = score;
          bestDir = dir;
        }
      }
      baseDir = bestDir;
      for (const url of urls) {
        const src = resolveImage(url, [baseDir, ...dirs.filter((d) => d !== baseDir)]);
        refs.push({ url, src });
        if (src) {
          const hash = sha1(src);
          addJob(src, `assets/media/${hash.slice(0, 2)}/${hash.slice(0, 16)}`, 1600);
        }
      }
    }

    const gallery = [];
    if (!markdown) {
      for (const file of listGallery(baseDir)) {
        const hash = sha1(file);
        const outBase = `assets/media/${hash.slice(0, 2)}/${hash.slice(0, 16)}`;
        addJob(file, outBase, 1600);
        gallery.push({ src: file, name: path.basename(file) });
      }
    }

    const groupIds = [...new Set(entries.map((e) => groupSlugs.get(e.group.id)))];
    const categories = entries
      .map((e) => groupById.get(e.group.id))
      .filter((g) => g.kind === 'Category');
    const primaryGroup = categories[0]?.slug || groupIds[0];
    modules.push({
      content: contentHash,
      slug,
      title: first.title,
      course: first.course,
      groups: groupIds,
      primaryGroup,
      sourceType,
      sourceFile,
      baseDir,
      refs,
      gallery,
      hasContent: Boolean(markdown),
      markdown,
    });
  }

  // Path logos.
  for (const group of groups) {
    if (!group.logo) continue;
    const src = path.join(LIB, 'assets', 'path-logos', group.logo);
    if (exists(src)) addJob(src, `assets/img/paths/${group.slug}`, 640, 'logo');
    else group.logo = null;
  }

  const publicModules = modules.map(({ markdown, ...rest }) => rest);
  const scanData = {
    generated: new Date().toISOString(),
    source: SOURCE,
    groups: groups.map(({ moduleIds, ...g }) => ({
      ...g,
      moduleSlugs: moduleIds
        .map((id) => modules.find((m) => m.content === id)?.slug)
        .filter(Boolean),
    })),
    modules: publicModules,
  };
  writeJson(path.join(BUILD, 'scan.json'), scanData);
  writeJson(path.join(BUILD, 'image-jobs.json'), {
    generated: scanData.generated,
    jobs: [...jobs.values()],
  });

  console.log(
    `scan: ${modules.length} unique modules, ${groups.length} groups, ${jobs.size} image jobs`,
  );
  return { scanData, modules, groups };
}

/* ------------------------------------------------------------------ */
/* 3. Optimise images with Python/Pillow                               */
/* ------------------------------------------------------------------ */

function optimiseImages() {
  if (SKIP_IMAGES) return;
  const jobsFile = path.join(BUILD, 'image-jobs.json');
  if (!exists(jobsFile)) throw new Error('image-jobs.json is missing; run --scan-only first');
  console.log('optimising images (this can take a while on the first run)…');
  execFileSync('python', [path.join(HERE, 'optimize-images.py')], {
    cwd: ROOT,
    stdio: 'inherit',
  });
}

function loadImageResults() {
  const file = path.join(BUILD, 'image-results.jsonl');
  const map = new Map();
  if (!exists(file)) return map;
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    if (!line.trim()) continue;
    try {
      const row = JSON.parse(line);
      if (row && row.outBase) {
        if (row.out) row.out = row.out.replace(/\\/g, '/');
        map.set(row.outBase, row);
      }
    } catch {
      /* ignore a partially written final line */
    }
  }
  return map;
}

/* ------------------------------------------------------------------ */
/* 4. Markdown rendering                                               */
/* ------------------------------------------------------------------ */

const MATH_TAGS = [
  'math', 'maction', 'maligngroup', 'malignmark', 'menclose', 'merror', 'mfenced',
  'mfrac', 'mglyph', 'mi', 'mlabeledtr', 'mlongdiv', 'mmultiscripts', 'mn', 'mo',
  'mover', 'mpadded', 'mphantom', 'mprescripts', 'mroot', 'mrow', 'ms', 'mscarries',
  'mscarry', 'msgroup', 'msline', 'mspace', 'msqrt', 'msrow', 'mstack', 'mstyle',
  'msub', 'msubsup', 'msup', 'mtable', 'mtd', 'mtext', 'mtr', 'munder', 'munderover',
  'none', 'semantics', 'annotation', 'annotation-xml',
];

const ALLOWED_TAGS = [
  ...MATH_TAGS,
  'a', 'abbr', 'b', 'blockquote', 'br', 'caption', 'center', 'code', 'col', 'colgroup',
  'dd', 'del', 'details', 'div', 'dl', 'dt', 'em', 'figcaption', 'figure', 'h1', 'h2',
  'h3', 'h4', 'h5', 'h6', 'hr', 'i', 'iframe', 'img', 'ins', 'kbd', 'li', 'mark', 'ol',
  'p', 'pre', 'q', 's', 'samp', 'section', 'small', 'span', 'strong', 'sub', 'summary',
  'sup', 'table', 'tbody', 'td', 'tfoot', 'th', 'thead', 'tr', 'u', 'ul', 'var', 'wbr',
  'svg', 'path', 'circle', 'rect', 'line', 'polyline', 'polygon', 'g', 'defs', 'use',
  'button',
];

const ALLOWED_ATTR = [
  'href', 'src', 'alt', 'title', 'width', 'height', 'class', 'id', 'colspan', 'rowspan',
  'scope', 'align', 'valign', 'start', 'type', 'open', 'datetime', 'cite', 'lang', 'dir',
  'style', 'loading', 'decoding', 'referrerpolicy', 'target', 'rel', 'frameborder',
  'allowfullscreen', 'allow', 'sandbox', 'aria-label', 'aria-hidden', 'role',
  'display', 'mathvariant', 'stretchy', 'fence', 'separator', 'lspace', 'rspace',
  'xmlns', 'viewbox', 'fill', 'stroke', 'stroke-width', 'd', 'points', 'x', 'y', 'cx',
  'cy', 'r', 'rx', 'ry', 'transform', 'fontsize', 'scriptlevel', 'displaystyle',
  'linethickness', 'notation', 'accent', 'accentunder', 'columnalign', 'rowalign',
  'columnlines', 'rowlines', 'columnspacing', 'rowspacing', 'frame', 'equalrows',
  'equalcolumns', 'side', 'minsize', 'maxsize', 'voffset', 'movablelimits', 'largeop',
  'symmetric', 'form', 'mathcolor', 'mathbackground',
  'data-section', 'data-module', 'data-full', 'data-caption', 'data-copy',
  'data-lightbox-src', 'data-lightbox-caption', 'data-toc-link', 'data-category',
  'data-path', 'data-bookmark',
];

const IFRAME_HOSTS = new Set([
  'app.letsdefend.io',
  'letsdefend.io',
  'www.letsdefend.io',
  'letsdefend.org',
  'www.letsdefend.org',
  'www.youtube.com',
  'youtube.com',
  'www.youtube-nocookie.com',
  'player.vimeo.com',
  'academy.hackthebox.com',
  'app.hackthebox.com',
]);

const highlight = (code, lang) => {
  const language = lang && hljs.getLanguage(lang) ? lang : null;
  let body;
  if (language) {
    body = hljs.highlight(code, { language, ignoreIllegals: true }).value;
  } else if (code.length > 12000) {
    // Auto-detection on very large blocks is slow and rarely useful.
    body = esc(code);
  } else {
    body = hljs.highlightAuto(code).value;
  }
  return { body, language: language || 'text' };
};

function makeRenderer(module, imageResults, basePrefix = '') {
  const md = new MarkdownIt({
    html: true,
    linkify: true,
    typographer: false,
    breaks: false,
  });

  const resolve = (url) => {
    const ref = module.refs.find((r) => r.url === url);
    if (!ref || !ref.src) return null;
    const hash = sha1(ref.src);
    const result = imageResults.get(`assets/media/${hash.slice(0, 2)}/${hash.slice(0, 16)}`);
    return result && result.out ? result : null;
  };

  md.renderer.rules.image = (tokens, idx) => {
    const token = tokens[idx];
    const url = token.attrGet('src');
    const alt = token.content || '';
    const title = token.attrGet('title') || '';
    const local = resolve(url);
    if (local) {
      const width = local.w ? ` width="${local.w}"` : '';
      const height = local.h ? ` height="${local.h}"` : '';
      const out = `${basePrefix}${local.out}`;
      return `<img class="md-image" src="${esc(out)}" alt="${esc(alt)}"${width}${height} loading="lazy" decoding="async" data-full="${esc(out)}" data-caption="${esc(alt)}"${title ? ` title="${esc(title)}"` : ''}>`;
    }
    return `<span class="img-fallback" role="note"><span class="img-fallback-icon">▧</span><span><strong>Gambar tidak dimuat</strong><small>${esc(alt || url)}</small></span></span>`;
  };

  md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
    const href = tokens[idx].attrGet('href') || '';
    if (/^https?:/i.test(href)) {
      tokens[idx].attrSet('target', '_blank');
      tokens[idx].attrSet('rel', 'noopener noreferrer');
    }
    return self.renderToken(tokens, idx, options);
  };

  md.renderer.rules.fence = (tokens, idx) => {
    const token = tokens[idx];
    const info = (token.info || '').trim().split(/\s+/)[0] || '';
    const { body, language } = highlight(token.content, info);
    return `<div class="code-block"><div class="code-head"><span>${esc(language)}</span><button class="copy-code" type="button" data-copy aria-label="Salin kode">Salin</button></div><pre><code class="hljs language-${esc(language)}">${body}</code></pre></div>`;
  };

  md.renderer.rules.table_open = () => '<div class="table-wrap"><table>';
  md.renderer.rules.table_close = () => '</table></div>';

  return md;
}

function headingId(sectionIndex, subIndex = null) {
  return subIndex == null ? `section-${sectionIndex}` : `section-${sectionIndex}-${subIndex}`;
}

function sectionPlan(markdown, md) {
  const tokens = md
    .parse(markdown, {})
    .filter((t) => !(t.type === 'html_block' && /^<!--\s*htb-academy-module:/.test(t.content.trim())));
  const sections = [];
  let current = { titleToken: null, titleInline: null, tokens: [], h2: [], h3: [] };
  for (let i = 0; i < tokens.length; i += 1) {
    const token = tokens[i];
    if (token.type === 'heading_open' && token.tag === 'h1') {
      // Anything before the first h1 is a preamble.
      if (current.titleToken || current.tokens.length) {
        current.preamble = !current.titleToken;
        sections.push(current);
      }
      current = {
        titleToken: token,
        titleInline: tokens[i + 1]?.type === 'inline' ? tokens[i + 1] : null,
        tokens: [],
        h2: [],
        h3: [],
      };
      i += 2; // skip heading_open + inline + heading_close
      continue;
    }
    current.tokens.push(token);
  }
  if (current.titleToken || current.tokens.length) {
    current.preamble = !current.titleToken;
    sections.push(current);
  }
  return sections;
}

function renderModuleContent(module, imageResults, basePrefix = '../../') {
  const md = makeRenderer(module, imageResults, basePrefix);
  const markdown = module.markdown || '';
  const sections = sectionPlan(markdown, md);

  // A module without h1 headings is treated as one section.
  if (sections.length === 1 && sections[0].preamble) {
    sections[0].title = 'Materi';
  }

  const toc = [];
  let sectionNumber = 0;
  const rendered = [];
  for (const section of sections) {
    if (section.preamble && sections.length > 1) {
      const html = md.renderer.render(section.tokens, md.options, {});
      if (html.trim()) rendered.push(`<div class="lesson-preamble">${html}</div>`);
      continue;
    }
    sectionNumber += 1;
    const titleToken = section.titleToken;
    const title = section.titleInline?.content || section.title || 'Materi';

    // Give every h2/h3 a stable anchor inside this section.
    let h2n = 0;
    let h3n = 0;
    for (let i = 0; i < section.tokens.length; i += 1) {
      const token = section.tokens[i];
      if (token.type !== 'heading_open' || !['h2', 'h3'].includes(token.tag)) continue;
      const inline = section.tokens[i + 1];
      const text = inline?.type === 'inline' ? inline.content : '';
      const id = token.tag === 'h2' ? `section-${sectionNumber}-h2-${++h2n}` : `section-${sectionNumber}-h3-${++h3n}`;
      token.attrSet('id', id);
      token.attrSet('class', 'anchored');
      if (token.tag === 'h2') section.h2.push({ text, id });
      else section.h3.push({ text, id });
    }

    const sectionId = headingId(sectionNumber);
    const body = md.renderer.render(section.tokens, md.options, {});
    const headingHtml = section.titleInline
      ? md.renderer.renderInline(section.titleInline.children || [], md.options, {})
      : esc(title);
    const heading = `<header class="lesson-head"><div class="lesson-kicker">Bagian ${String(sectionNumber).padStart(2, '0')}</div><h1>${headingHtml}<a class="anchor" href="#${sectionId}" aria-label="Tautan ke bagian ini">#</a></h1></header>`;
    rendered.push(
      `<section class="lesson" id="${sectionId}" data-section="${sectionNumber}">${heading}<div class="lesson-body">${body}</div></section>`,
    );
    toc.push({
      number: sectionNumber,
      title,
      id: sectionId,
      subs: section.h2.map((h) => ({ title: h.text, id: h.id })),
    });
  }

  // Sanitise the full article (keeps MathML, strips scripts/unknown tags).
  let html = rendered.join('\n');
  html = sanitizeHtml(html, {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: {
      '*': ALLOWED_ATTR,
      iframe: ['src', 'width', 'height', 'style', 'frameborder', 'allowfullscreen', 'allow', 'title', 'loading', 'referrerpolicy', 'sandbox'],
    },
    allowedIframeHostnames: [...IFRAME_HOSTS],
    allowIframeRelativeUrls: false,
    allowedSchemes: ['http', 'https', 'mailto', 'data'],
    allowedSchemesByTag: { img: ['http', 'https', 'data'] },
    transformTags: {
      a: (tagName, attribs) => {
        if (attribs.href && /^https?:/i.test(attribs.href)) {
          attribs.target = '_blank';
          attribs.rel = 'noopener noreferrer';
        }
        return { tagName, attribs };
      },
    },
  });

  // Rewrite raw <img> tags that survived sanitisation.
  const $ = cheerio.load(`<main id="article-root">${html}</main>`, null, false);
  const root = $('#article-root');
  root.find('img').each((_, el) => {
    const $img = $(el);
    if ($img.hasClass('md-image')) return; // already rendered from Markdown
    const src = $img.attr('src') || '';
    const alt = $img.attr('alt') || '';
    const local = (() => {
      const ref = module.refs.find((r) => r.url === src);
      if (!ref || !ref.src) return null;
      const hash = sha1(ref.src);
      return imageResults.get(`assets/media/${hash.slice(0, 2)}/${hash.slice(0, 16)}`) || null;
    })();
    if (local && local.out) {
      $img.attr('src', `${basePrefix}${local.out}`);
      $img.attr('alt', alt);
      if (local.w) $img.attr('width', local.w);
      if (local.h) $img.attr('height', local.h);
      $img.attr('loading', 'lazy');
      $img.attr('decoding', 'async');
      $img.attr('class', 'md-image');
      $img.attr('data-full', `${basePrefix}${local.out}`);
      $img.attr('data-caption', alt);
    } else {
      $img.replaceWith(
        `<span class="img-fallback" role="note"><span class="img-fallback-icon">▧</span><span><strong>Gambar tidak dimuat</strong><small>${esc(alt || src)}</small></span></span>`,
      );
    }
  });
  root.find('iframe').each((_, el) => {
    const $frame = $(el);
    const src = $frame.attr('src') || '';
    let host = '';
    try {
      host = new URL(src).hostname.toLowerCase();
    } catch {
      /* relative iframe */
    }
    if (!IFRAME_HOSTS.has(host)) {
      $frame.replaceWith(
        `<a class="embed-fallback" href="${esc(src || '#')}" target="_blank" rel="noopener noreferrer">Konten interaktif eksternal<span>${esc(src || 'Tidak ada tautan')}</span></a>`,
      );
      return;
    }
    $frame.attr('loading', 'lazy');
    $frame.attr('referrerpolicy', 'no-referrer');
    $frame.attr('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox');
    $frame.attr('title', $frame.attr('title') || 'Konten interaktif eksternal');
    $frame.wrap('<div class="embed-wrap"></div>');
    $frame.after(
      `<div class="embed-note">Konten interaktif dimuat dari sumber eksternal. <a href="${esc(src)}" target="_blank" rel="noopener noreferrer">Buka di tab baru</a></div>`,
    );
  });
  // Normalise links left over from the source archive:
  //  - HTB Academy site-absolute paths (/module/…, /storage/…, /content/…) become
  //    absolute https://academy.hackthebox.com/… links (they cannot work locally).
  //  - Bare www.* targets get an https:// scheme.
  //  - Any other relative link (broken in the original export) is kept as text only,
  //    so the generated site never contains dead local links.
  const idSet = new Set();
  root.find('[id]').each((_, el) => idSet.add($(el).attr('id')));
  root.find('a[href]').each((_, el) => {
    const $a = $(el);
    const rawHref = $a.attr('href') || '';
    // Some exported HTML wraps long URLs across lines ("href="\n   https://…").
    const href = rawHref.replace(/\s+/g, ' ').trim();
    if (href !== rawHref) $a.attr('href', href);
    if (!href) return;
    if (href.startsWith('#')) {
      let target = '';
      try {
        target = decodeURIComponent(href.slice(1));
      } catch {
        target = href.slice(1);
      }
      if (idSet.has(target)) return; // valid in-page anchor
      $a.replaceWith(
        `<span class="link-missing" title="${esc(`Tautan asli tidak tersedia di arsip: ${href}`)}">${$a.html()}</span>`,
      );
      return;
    }
    if (/^(https?:|mailto:|tel:)/i.test(href)) return;
    if (/^\/(?:module|storage|content)\b/i.test(href)) {
      $a.attr('href', 'https://academy.hackthebox.com' + href);
      $a.attr('title', `Tautan asli mengarah ke HTB Academy: ${href}`);
      return;
    }
    if (/^www\./i.test(href)) {
      $a.attr('href', 'https://' + href);
      return;
    }
    $a.replaceWith(
      `<span class="link-missing" title="${esc(`Tautan asli tidak tersedia di arsip: ${href}`)}">${$a.html()}</span>`,
    );
  });
  root.find('a[href^="http"]').each((_, el) => {
    $(el).attr('target', '_blank').attr('rel', 'noopener noreferrer');
  });

  return { html: root.html(), toc, sections: sectionNumber };
}

/* ------------------------------------------------------------------ */
/* 5. Page layout                                                      */
/* ------------------------------------------------------------------ */

const NAV = [
  { key: 'dashboard', label: 'Dashboard', href: '', icon: 'gridView' },
  { key: 'modules', label: 'Modul', href: 'modules/', icon: 'book' },
  { key: 'paths', label: 'Learning Path', href: 'paths/', icon: 'route' },
  { key: 'bookmarks', label: 'Bookmark', href: 'bookmarks/', icon: 'bookmark' },
];

const ICONS = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20"/>',
  route: '<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h5a3 3 0 0 0 3-3V8"/><path d="M6 17V9a4 4 0 0 1 4-4h2"/>',
  bookmark: '<path d="M6 3h12v18l-6-4-6 4z"/>',
  lock: '<rect x="4" y="10" width="16" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  chart: '<path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M22 20H2"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
  menu: '<path d="M4 7h16"/><path d="M4 12h16"/><path d="M4 17h16"/>',
  close: '<path d="M6 6l12 12"/><path d="M18 6 6 18"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M21 12.8A8.5 8.5 0 1 1 11.2 3a6.5 6.5 0 0 0 9.8 9.8z"/>',
  arrow: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
  back: '<path d="M19 12H5"/><path d="m11 18-6-6 6-6"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  download: '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M4 21h16"/>',
  print: '<path d="M6 9V3h12v6"/><rect x="4" y="9" width="16" height="8" rx="2"/><path d="M6 17h12v4H6z"/>',
  external: '<path d="M14 3h7v7"/><path d="M10 14 21 3"/><path d="M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  layers: '<path d="m12 2 9 5-9 5-9-5z"/><path d="m3 12 9 5 9-5"/><path d="m3 17 9 5 9-5"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>',
  filter: '<path d="M3 5h18"/><path d="M7 12h10"/><path d="M10 19h4"/>',
  sort: '<path d="M8 4v16"/><path d="m4 8 4-4 4 4"/><path d="M16 20V4"/><path d="m12 16 4 4 4-4"/>',
  reset: '<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/>',
  trash: '<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="m6 7 1 14h10l1-14"/>',
  shield: '<path d="M12 3 5 6v5c0 4.4 2.9 8.2 7 10 4.1-1.8 7-5.6 7-10V6z"/><path d="m9 12 2 2 4-4"/>',
  terminal: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m7 9 3 3-3 3"/><path d="M13 15h4"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  spark: '<path d="M12 2v4M12 18v4M2 12h4M18 12h4"/><path d="m5 5 2.5 2.5M16.5 16.5 19 19M19 5l-2.5 2.5M7.5 16.5 5 19"/>',
  alert: '<path d="M12 3 2 21h20z"/><path d="M12 9v5"/><path d="M12 18h.01"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 8h.01"/>',
  play: '<path d="m8 5 12 7-12 7z"/>',
  folder: '<path d="M3 6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13"/><path d="M3 6h.01M3 12h.01M3 18h.01"/>',
  gridView: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>',
  eye: '<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  link: '<path d="M10 13a5 5 0 0 0 7 0l2-2a5 5 0 0 0-7-7l-1 1"/><path d="M14 11a5 5 0 0 0-7 0l-2 2a5 5 0 0 0 7 7l1-1"/>',
  github: '<path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.9a3.4 3.4 0 0 0-.9-2.6c3-.3 6.1-1.5 6.1-6.8A5.3 5.3 0 0 0 19.8 4a4.9 4.9 0 0 0-.1-3.6s-1.1-.3-3.6 1.4a12.3 12.3 0 0 0-6.4 0C7.2-.1 6.1.2 6.1.2A4.9 4.9 0 0 0 6 3.8 5.3 5.3 0 0 0 4.7 7.5c0 5.3 3.1 6.5 6.1 6.8a3.4 3.4 0 0 0-.9 2.6V22"/>',
};

const icon = (name, cls = '') =>
  `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONS[name] || ICONS.info}</svg>`;

const categoryClass = (title) => {
  const t = title.toLowerCase();
  if (t.includes('defensive')) return 'cat-defensive';
  if (t.includes('offensive')) return 'cat-offensive';
  if (t.includes('general')) return 'cat-general';
  if (t.includes('purple')) return 'cat-purple';
  return 'cat-path';
};

const kindLabel = (kind) => {
  if (kind === 'Category') return 'Kategori';
  if (kind === 'Job role') return 'Job role';
  return 'Skill path';
};

function layout({ page, title, description, base = '', body, bodyClass = '', catalogScript = true }) {
  const prefix = base;
  const nav = NAV.map((item) => {
    const href = item.href ? `${prefix}${item.href}` : `${prefix}index.html`;
    const active = page === item.key ? ' aria-current="page" class="active"' : '';
    return `<a href="${href}"${active}>${icon(item.icon)}<span>${item.label}</span></a>`;
  }).join('');

  const categoryLinks = [
    ['Defensive', 'defensive'],
    ['Offensive', 'offensive'],
    ['General', 'general'],
    ['Purple', 'purple'],
  ]
    .map(
      ([label, slug]) =>
        `<a class="side-cat" href="${prefix}modules/?category=${slug}"><span class="cat-dot ${categoryClass(label)}"></span>${label}</a>`,
    )
    .join('');

  return `<!doctype html>
<html lang="id" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="dark light">
<title>${esc(title)} · HTB Academy Library</title>
<meta name="description" content="${esc(description)}">
<link rel="icon" href="${prefix}assets/img/favicon.svg" type="image/svg+xml">
<link rel="preload" href="${prefix}assets/fonts/inter.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${prefix}assets/fonts/space-grotesk.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${prefix}assets/css/main.css">
<link rel="stylesheet" href="${prefix}assets/css/components.css">
<link rel="stylesheet" href="${prefix}assets/css/pages.css">
<link rel="stylesheet" href="${prefix}assets/css/article.css">
<link rel="stylesheet" href="${prefix}assets/css/responsive.css">
<script>
try{var t=localStorage.getItem('htb-portal-theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch(e){}
</script>
</head>
<body class="${bodyClass}" data-base="${prefix}" data-page="${page}">
<a class="skip-link" href="#main">Lewati ke konten</a>
<div class="app">
  <aside class="sidebar" id="sidebar" aria-label="Navigasi utama">
    <div class="sidebar-inner">
      <a class="brand" href="${prefix}index.html" aria-label="HTB Academy Library, dashboard">
        <span class="brand-mark">${icon('shield')}<span class="brand-prompt">&gt;_</span></span>
        <span class="brand-text"><strong>HTB Academy</strong><small>Learning Library</small></span>
      </a>
      <nav class="nav-main">${nav}</nav>
      <div class="side-section">
        <div class="side-label">Kategori</div>
        <div class="side-cats">${categoryLinks}</div>
      </div>
      <div class="side-section side-paths">
        <div class="side-label">Learning path</div>
        <a class="side-link" href="${prefix}paths/">Lihat semua path ${icon('arrow')}</a>
      </div>
      <div class="sidebar-foot">
        <div class="side-actions">
          <button class="icon-btn" type="button" data-theme-toggle aria-label="Ganti tema">${icon('moon', 'theme-moon')}${icon('sun', 'theme-sun')}</button>
          <span class="local-badge"><span class="dot"></span> Bookmark tersimpan lokal</span>
        </div>
      </div>
    </div>
  </aside>
  <div class="app-main">
    <header class="topbar">
      <button class="icon-btn menu-btn" type="button" data-menu-toggle aria-label="Buka navigasi" aria-controls="sidebar" aria-expanded="false">${icon('menu')}</button>
      <div class="topbar-title">${esc(title)}</div>
      <button class="search-trigger" type="button" data-search-open aria-label="Cari modul dan materi">
        ${icon('search')}<span>Cari modul atau materi…</span><kbd>Ctrl K</kbd>
      </button>
      <div class="topbar-right">
        <button class="icon-btn" type="button" data-theme-toggle aria-label="Ganti tema">${icon('moon', 'theme-moon')}${icon('sun', 'theme-sun')}</button>
      </div>
    </header>
    <main id="main" class="main">
${body}
    </main>
    <footer class="site-footer">
      <span>HTB Academy Library · arsip pembelajaran cybersecurity</span>
      <span>${icon('bookmark')} Bookmark disimpan di browser ini</span>
    </footer>
  </div>
</div>

<div class="search-modal" id="search-modal" hidden>
  <div class="search-backdrop" data-search-close></div>
  <div class="search-panel" role="dialog" aria-modal="true" aria-labelledby="search-title">
    <div class="search-head">
      ${icon('search')}
      <input id="search-input" type="search" placeholder="Cari modul, topik, atau isi materi…" autocomplete="off" spellcheck="false" aria-label="Cari modul, topik, atau isi materi">
      <button class="icon-btn" type="button" data-search-close aria-label="Tutup pencarian">${icon('close')}</button>
    </div>
    <div class="search-body" id="search-results">
      <div class="search-hint"><span>Ketik minimal 2 karakter.</span><span><kbd>↑</kbd><kbd>↓</kbd> navigasi <kbd>Enter</kbd> buka</span></div>
    </div>
    <div class="search-foot">Pencarian mencakup seluruh modul dan judul bagian materi.</div>
  </div>
</div>

<div class="lightbox" id="lightbox" hidden>
  <div class="lightbox-backdrop" data-lightbox-close></div>
  <figure class="lightbox-figure">
    <button class="icon-btn lightbox-close" type="button" data-lightbox-close aria-label="Tutup gambar">${icon('close')}</button>
    <img id="lightbox-img" alt="">
    <figcaption><span id="lightbox-caption"></span><a id="lightbox-download" href="#" download>${icon('download')} Unduh gambar</a></figcaption>
  </figure>
</div>

${catalogScript ? `<script src="${prefix}assets/js/catalog.js"></script>` : ''}
<script src="${prefix}assets/js/app.js"></script>
</body>
</html>`;
}

/* ------------------------------------------------------------------ */
/* 6. Cards and shared fragments                                       */
/* ------------------------------------------------------------------ */

function moduleCard(module, groupsBySlug, base = '') {
  const primary = groupsBySlug.get(module.primaryGroup);
  const cat = primary?.title || 'Modul';
  const catSlug = categoryClass(cat);
  const minutes = module.minutes || 0;
  const sections = module.sections || 0;
  const unavailable = !module.hasContent;
  return `<article class="module-card ${unavailable ? 'is-unavailable' : ''}" data-module="${module.slug}">
  <div class="module-card-top">
    <span class="badge ${catSlug}">${esc(cat)}</span>
    <button class="bookmark-btn" type="button" data-bookmark="${module.slug}" aria-label="Simpan ${esc(module.title)} ke bookmark" aria-pressed="false">${icon('bookmark')}</button>
  </div>
  <a class="module-card-link" href="${base}module/${module.slug}/">
    <h3>${esc(module.title)}</h3>
    <p>${esc(module.summary || (unavailable ? 'Arsip teks untuk modul ini belum tersedia di folder sumber.' : 'Buka modul untuk mulai membaca.'))}</p>
  </a>
  <div class="module-card-foot">
    <span>${icon('layers')}${sections ? `${int.format(sections)} bagian` : 'Tanpa teks'}</span>
    <span>${icon('clock')}${minutes ? `${int.format(minutes)} mnt` : '—'}</span>
  </div>
</article>`;
}

function pathCard(group, groupsBySlug, modulesBySlug, base = '') {
  const mods = group.moduleSlugs.map((slug) => modulesBySlug.get(slug)).filter(Boolean);
  const sections = mods.reduce((sum, m) => sum + (m.sections || 0), 0);
  const minutes = mods.reduce((sum, m) => sum + (m.minutes || 0), 0);
  const logo = group.logo && group.logoOut
    ? `<img class="path-logo" src="${base}${group.logoOut}" alt="" loading="lazy" width="72" height="72">`
    : `<span class="path-icon ${categoryClass(group.title)}">${icon(group.kind === 'Job role' ? 'target' : 'route')}</span>`;
  return `<article class="path-card" data-path="${group.slug}">
    <div class="path-card-head">${logo}<span class="badge badge-soft">${kindLabel(group.kind)}</span></div>
    <a href="${base}paths/${group.slug}/"><h3>${esc(group.title)}</h3></a>
    <p>${int.format(mods.length)} modul · ${int.format(sections)} bagian · ±${int.format(Math.round(minutes / 60))} jam</p>
    <a class="path-card-foot" href="${base}paths/${group.slug}/"><span>Lihat kurikulum</span>${icon('arrow')}</a>
  </article>`;
}

/* ------------------------------------------------------------------ */
/* 7. Build catalog, module pages, index pages                         */
/* ------------------------------------------------------------------ */

function build() {
  ensureDir(BUILD);
  let scanData;
  if (RENDER_ONLY) {
    scanData = readJson(path.join(BUILD, 'scan.json'));
    if (!scanData) throw new Error('build/scan.json missing');
  } else {
    const result = scan();
    scanData = result.scanData;
    if (SCAN_ONLY) return;
    optimiseImages();
  }

  const imageResults = loadImageResults();
  const groups = scanData.groups;
  const groupsBySlug = new Map(groups.map((g) => [g.slug, g]));
  const modules = scanData.modules;
  const modulesBySlug = new Map(modules.map((m) => [m.slug, m]));

  // Resolve the optimised learning-path logo filenames.
  for (const group of groups) {
    if (!group.logo) continue;
    const res = imageResults.get(`assets/img/paths/${group.slug}`);
    group.logoOut = res?.out || null;
    if (!group.logoOut) group.logo = null;
  }

  // Read content again and compute stats.
  for (const module of modules) {
    if (!module.hasContent) {
      module.sections = 0;
      module.words = 0;
      module.minutes = 0;
      module.summary = 'Arsip teks untuk modul ini belum tersedia. Gambar lampiran tetap dapat dilihat.';
      module.toc = [];
      module.imageCount = module.gallery?.length || 0;
      continue;
    }
    let markdown = null;
    if (module.sourceType === 'markdown') {
      markdown = fs.readFileSync(module.sourceFile, 'utf8').replace(/^\uFEFF/, '');
    } else {
      markdown = loadChunk(module.content);
    }
    module.markdown = markdown || '';
    const md = makeRenderer(module, imageResults);
    const sections = sectionPlan(module.markdown, md);
    const realSections = sections.filter((s) => !s.preamble || sections.length === 1);
    module.sections = realSections.length;
    const plain = stripTags(md.render(module.markdown));
    module.words = wordsIn(plain);
    module.minutes = Math.max(1, Math.round(module.words / 220));
    module.imageCount = module.refs.filter((r) => r.src).length + (module.gallery?.length || 0);
    const first = module.markdown
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/```[\s\S]*?```/g, ' ')
      .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
      .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
      .replace(/^#{1,6}\s+.*$/gm, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/[|*_`>#-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    module.summary = first.slice(0, 220).replace(/\s+\S*$/, '') + (first.length > 220 ? '…' : '');
    module.toc = sections
      .filter((s) => !s.preamble || sections.length === 1)
      .map((s, i) => ({
        number: i + 1,
        title: s.titleInline?.content || s.title || 'Materi',
        subs: [],
      }));
  }

  // Group stats.
  for (const group of groups) {
    const mods = group.moduleSlugs.map((slug) => modulesBySlug.get(slug)).filter(Boolean);
    group.count = mods.length;
    group.sections = mods.reduce((sum, m) => sum + (m.sections || 0), 0);
    group.minutes = mods.reduce((sum, m) => sum + (m.minutes || 0), 0);
    group.words = mods.reduce((sum, m) => sum + (m.words || 0), 0);
  }

  const categories = groups.filter((g) => g.kind === 'Category');
  const paths = groups.filter((g) => g.kind !== 'Category');
  const totalSections = modules.reduce((sum, m) => sum + (m.sections || 0), 0);
  const totalWords = modules.reduce((sum, m) => sum + (m.words || 0), 0);
  const totalMinutes = modules.reduce((sum, m) => sum + (m.minutes || 0), 0);
  const available = modules.filter((m) => m.hasContent);
  const stats = {
    modules: modules.length,
    available: available.length,
    unavailable: modules.length - available.length,
    categories: categories.length,
    paths: paths.length,
    sections: totalSections,
    words: totalWords,
    minutes: totalMinutes,
    hours: Math.round(totalMinutes / 60),
    images: scanData.modules.reduce((sum, m) => sum + m.refs.filter((r) => r.src).length, 0),
  };

  const publicModules = modules.map((m) => ({
    slug: m.slug,
    title: m.title,
    course: m.course,
    groups: m.groups,
    primaryGroup: m.primaryGroup,
    sections: m.sections,
    words: m.words,
    minutes: m.minutes,
    summary: m.summary,
    hasContent: m.hasContent,
    imageCount: m.refs.filter((r) => r.src).length + (m.gallery?.length || 0),
  }));

  const publicGroups = groups.map((g) => ({
    slug: g.slug,
    title: g.title,
    kind: g.kind,
    logo: Boolean(g.logo && g.logoOut),
    count: g.count,
    sections: g.sections,
    minutes: g.minutes,
    moduleSlugs: g.moduleSlugs,
  }));

  const catalogData = {
    generated: scanData.generated,
    stats,
    groups: publicGroups,
    modules: publicModules,
  };

  writeFile(
    path.join(ROOT, 'assets', 'js', 'catalog.js'),
    `window.PORTAL = ${JSON.stringify(catalogData)};\n`,
  );

  // Search index: one entry per section, compact arrays.
  const searchEntries = [];
  const moduleIndex = new Map(modules.map((m, i) => [m.slug, i]));
  for (const module of modules) {
    if (!module.hasContent) continue;
    const md = makeRenderer(module, imageResults);
    const sections = sectionPlan(module.markdown || '', md);
    let number = 0;
    for (const section of sections) {
      if (section.preamble && sections.length > 1) continue;
      number += 1;
      const title = section.titleInline?.content || section.title || 'Materi';
      const text = stripTags(md.renderer.render(section.tokens, md.options, {})).slice(0, 320);
      searchEntries.push([moduleIndex.get(module.slug), number, title, text]);
    }
  }
  writeFile(
    path.join(ROOT, 'assets', 'js', 'search-index.js'),
    `window.PORTAL_SEARCH=${JSON.stringify(searchEntries)};\n`,
  );

  /* --------------------------- dashboard --------------------------- */
  const featured = ['penetration-tester', 'soc-analyst', 'web-penetration-tester']
    .map((slug) => groupsBySlug.get(slug))
    .filter(Boolean);
  const introModules = available
    .filter((m) => /^(introduction|intro to|getting started|fundamentals|penetration testing|network enumeration)/i.test(m.title))
    .slice(0, 6);
  const biggestCategories = categories
    .slice()
    .sort((a, b) => b.count - a.count)
    .slice(0, 4);

  const categoryCards = biggestCategories
    .map(
      (g) => `<a class="category-card ${categoryClass(g.title)}" href="modules/?category=${g.slug}">
      <span class="category-icon">${icon(g.title.includes('Defensive') ? 'shield' : g.title.includes('Offensive') ? 'terminal' : g.title.includes('Purple') ? 'target' : 'layers')}</span>
      <div><h3>${esc(g.title)}</h3><p>${int.format(g.count)} modul · ${int.format(g.sections)} bagian</p></div>
      <span class="category-arrow">${icon('arrow')}</span>
    </a>`,
    )
    .join('');

  const dashboardBody = `<section class="hero">
  <div class="hero-copy">
    <div class="eyebrow"><span class="pulse"></span> Perpustakaan materi cybersecurity</div>
    <h1>Belajar cybersecurity,<br><span>terstruktur dan fokus.</span></h1>
    <p>${int.format(stats.available)} modul HTB Academy dalam satu portal. Baca materi lengkap, telusuri berdasarkan topik atau learning path, dan simpan bookmark untuk dipelajari kembali.</p>
    <div class="hero-actions">
      <a class="btn btn-primary" href="modules/">Jelajahi modul ${icon('arrow')}</a>
      <a class="btn btn-ghost" href="paths/">Lihat learning path</a>
    </div>
    <dl class="hero-stats">
      <div><dt>${int.format(stats.available)}</dt><dd>modul tersedia</dd></div>
      <div><dt>${int.format(stats.sections)}</dt><dd>bagian materi</dd></div>
      <div><dt>±${int.format(stats.hours)}</dt><dd>jam belajar</dd></div>
    </dl>
  </div>
  <aside class="hero-panel">
    <div class="panel-head"><span>Akses cepat</span><span class="panel-live"><span class="dot"></span> ${int.format(stats.images)} gambar</span></div>
    <button class="panel-search" type="button" data-search-open aria-label="Cari modul dan materi">
      ${icon('search')}<span>Cari modul atau materi…</span><kbd>Ctrl K</kbd>
    </button>
    <div class="panel-stats">
      <div><strong>${int.format(stats.available)}</strong><span>modul</span></div>
      <div><strong>${int.format(stats.sections)}</strong><span>bagian</span></div>
      <div><strong>±${int.format(stats.hours)}</strong><span>jam belajar</span></div>
      <div><strong>${int.format(stats.paths)}</strong><span>learning path</span></div>
    </div>
    <div class="panel-links">
      <a class="panel-link" href="modules/">
        <span class="continue-icon">${icon('book')}</span>
        <span><small>Perpustakaan</small><strong>Jelajahi semua modul</strong></span>
        ${icon('arrow')}
      </a>
      <a class="panel-link" href="paths/">
        <span class="continue-icon alt">${icon('route')}</span>
        <span><small>Terarah</small><strong>Lihat learning path</strong></span>
        ${icon('arrow')}
      </a>
    </div>
  </aside>
</section>

<section class="section-block">
  <div class="section-heading"><div><span class="kicker">Jelajahi</span><h2>Kategori materi</h2></div><a href="modules/">Semua modul ${icon('arrow')}</a></div>
  <div class="category-grid">${categoryCards}</div>
</section>

<section class="section-block">
  <div class="section-heading"><div><span class="kicker">Learning path</span><h2>Rute belajar terarah</h2></div><a href="paths/">Semua path ${icon('arrow')}</a></div>
  <div class="path-grid">${featured.map((g) => pathCard(g, groupsBySlug, modulesBySlug)).join('')}</div>
</section>

<section class="section-block">
  <div class="section-heading"><div><span class="kicker">Mulai dari sini</span><h2>Modul pengantar</h2></div><a href="modules/?sort=title">Telusuri semua ${icon('arrow')}</a></div>
  <div class="module-grid">${introModules.map((m) => moduleCard(m, groupsBySlug)).join('')}</div>
</section>

<section class="section-block">
  <div class="cta-band">
    <div>
      <span class="kicker">Pencarian materi</span>
      <h2>Cari topik di seluruh bagian materi</h2>
      <p>Telusuri judul modul dan isi setiap bagian — dari SQL injection hingga Active Directory, tanpa membuka satu per satu.</p>
    </div>
    <button class="btn btn-primary" type="button" data-search-open>${icon('search')} Mulai mencari</button>
  </div>
</section>`;

  writeFile(
    path.join(ROOT, 'index.html'),
    layout({
      page: 'dashboard',
      title: 'Dashboard',
      description: 'Portal belajar cybersecurity dengan seluruh modul HTB Academy, learning path, bookmark, dan pencarian materi.',
      body: dashboardBody,
      bodyClass: 'page-dashboard',
    }),
  );

  /* --------------------------- modules ----------------------------- */
  const modulesBody = `<section class="page-head">
  <div>
    <div class="eyebrow"><span class="pulse"></span> ${int.format(stats.available)} modul siap dipelajari</div>
    <h1>Perpustakaan modul</h1>
    <p>Telusuri seluruh materi berdasarkan kategori, learning path, bookmark, atau kata kunci.</p>
  </div>
  <div class="head-stats"><span><strong>${int.format(stats.sections)}</strong> bagian</span><span><strong>±${int.format(stats.hours)}</strong> jam</span><span><strong>${int.format(stats.images)}</strong> gambar</span></div>
</section>

<section class="library-toolbar" aria-label="Filter modul">
  <div class="search-field">
    ${icon('search')}
    <input id="module-search" type="search" placeholder="Cari judul modul…" autocomplete="off" aria-label="Cari judul modul">
    <button class="clear-search" type="button" data-clear-search aria-label="Bersihkan pencarian">${icon('close')}</button>
  </div>
  <div class="filter-row">
    <div class="chip-row" data-category-chips>
      <button class="chip active" type="button" data-category="">Semua</button>
      ${categories.map((g) => `<button class="chip" type="button" data-category="${g.slug}">${esc(g.title)} <span>${g.count}</span></button>`).join('')}
    </div>
    <div class="select-row">
      <label class="select-wrap">${icon('route')}<select id="path-filter" aria-label="Filter learning path"><option value="">Semua path</option>${paths.map((g) => `<option value="${g.slug}">${esc(g.title)}</option>`).join('')}</select>${icon('chevron')}</label>
      <label class="select-wrap">${icon('bookmark')}<select id="bookmark-filter" aria-label="Filter bookmark"><option value="">Semua modul</option><option value="1">Hanya bookmark</option></select>${icon('chevron')}</label>
      <label class="select-wrap">${icon('sort')}<select id="sort-filter" aria-label="Urutkan modul"><option value="default">Urutan katalog</option><option value="title">Judul A–Z</option><option value="sections-desc">Paling banyak bagian</option><option value="minutes-asc">Paling singkat</option></select>${icon('chevron')}</label>
      <div class="view-toggle" role="group" aria-label="Tampilan"><button type="button" class="active" data-view="grid" aria-label="Tampilan kartu">${icon('gridView')}</button><button type="button" data-view="list" aria-label="Tampilan daftar">${icon('list')}</button></div>
    </div>
  </div>
  <div class="result-row"><span data-result-count>Memuat…</span><button class="link-btn" type="button" data-reset-filters>${icon('reset')} Reset filter</button></div>
</section>

<section class="module-grid" id="module-grid" aria-live="polite"></section>
<nav class="pagination" id="pagination" aria-label="Navigasi halaman"></nav>
<noscript><p class="notice">Aktifkan JavaScript untuk menggunakan pencarian, filter, dan bookmark.</p></noscript>`;

  writeFile(
    path.join(ROOT, 'modules', 'index.html'),
    layout({
      page: 'modules',
      title: 'Modul',
      description: 'Daftar seluruh modul cybersecurity berdasarkan kategori dan learning path.',
      base: '../',
      body: modulesBody,
      bodyClass: 'page-modules',
    }),
  );

  /* --------------------------- paths ------------------------------- */
  const pathGroups = ['Job role', 'Skill'];
  const pathsBody = `<section class="page-head">
  <div><div class="eyebrow"><span class="pulse"></span> ${int.format(paths.length)} rute belajar</div><h1>Learning path</h1><p>Ikuti urutan modul yang dirancang untuk membangun kemampuan secara bertahap.</p></div>
  <div class="head-stats"><span><strong>${int.format(paths.filter((p) => p.kind === 'Job role').length)}</strong> job role</span><span><strong>${int.format(paths.filter((p) => p.kind === 'Skill').length)}</strong> skill path</span></div>
</section>
${pathGroups
  .map((kind) => {
    const items = paths.filter((p) => p.kind === kind);
    if (!items.length) return '';
    return `<section class="section-block"><div class="section-heading"><div><span class="kicker">${kind === 'Job role' ? 'Berbasis peran' : 'Berbasis keterampilan'}</span><h2>${kind === 'Job role' ? 'Job role paths' : 'Skill paths'}</h2></div></div><div class="path-grid">${items.map((g) => pathCard(g, groupsBySlug, modulesBySlug, '../')).join('')}</div></section>`;
  })
  .join('')}`;
  writeFile(
    path.join(ROOT, 'paths', 'index.html'),
    layout({
      page: 'paths',
      title: 'Learning Path',
      description: 'Learning path dan skill path untuk belajar cybersecurity secara terarah.',
      base: '../',
      body: pathsBody,
      bodyClass: 'page-paths',
    }),
  );

  /* --------------------------- path detail -------------------------- */
  for (const group of groups) {
    const mods = group.moduleSlugs.map((slug) => modulesBySlug.get(slug)).filter(Boolean);
    const body = `<nav class="breadcrumb"><a href="${'../../'}index.html">Dashboard</a>${icon('chevron')}<a href="${'../../'}paths/">Learning path</a>${icon('chevron')}<span>${esc(group.title)}</span></nav>
<section class="path-hero">
  <div class="path-hero-main">
    <span class="badge ${categoryClass(group.title)}">${kindLabel(group.kind)}</span>
    <h1>${esc(group.title)}</h1>
    <p>${int.format(group.count)} modul · ${int.format(group.sections)} bagian · ±${int.format(Math.round(group.minutes / 60))} jam materi</p>
    <div class="path-hero-actions"><a class="btn btn-primary" href="${'../../'}module/${mods[0]?.slug || ''}/">Mulai path ${icon('arrow')}</a><a class="btn btn-ghost" href="${'../../'}modules/?path=${group.slug}">Lihat di daftar modul</a></div>
  </div>
</section>
<section class="section-block">
  <div class="section-heading"><div><span class="kicker">Kurikulum</span><h2>Urutan modul</h2></div><span class="muted">${int.format(mods.length)} modul · ${int.format(group.sections)} bagian</span></div>
  <ol class="path-modules">
    ${mods
      .map(
        (m, i) => `<li class="path-module" data-module="${m.slug}">
      <span class="path-step">${String(i + 1).padStart(2, '0')}</span>
      <div class="path-module-main"><a href="${'../../'}module/${m.slug}/">${esc(m.title)}</a><span>${m.hasContent ? `${int.format(m.sections)} bagian · ${int.format(m.minutes)} mnt` : 'Arsip teks belum tersedia'}</span></div>
      <span class="path-module-go">${icon('arrow')}</span>
    </li>`,
      )
      .join('')}
  </ol>
</section>`;
    writeFile(
      path.join(ROOT, 'paths', group.slug, 'index.html'),
      layout({
        page: 'paths',
        title: group.title,
        description: `Learning path ${group.title}: ${group.count} modul cybersecurity.`,
        base: '../../',
        body,
        bodyClass: 'page-path-detail',
      }),
    );
  }

  /* --------------------------- module pages ------------------------- */
  for (const group of groups) {
    group.moduleSlugs.forEach((slug, i) => {
      const module = modulesBySlug.get(slug);
      if (module) module._group = group;
    });
  }

  for (const module of modules) {
    const group = groupsBySlug.get(module.primaryGroup);
    const siblings = group ? group.moduleSlugs.map((s) => modulesBySlug.get(s)).filter(Boolean) : [];
    const idx = siblings.findIndex((m) => m.slug === module.slug);
    const prev = idx > 0 ? siblings[idx - 1] : null;
    const next = idx >= 0 && idx < siblings.length - 1 ? siblings[idx + 1] : null;
    const moduleGroups = module.groups.map((s) => groupsBySlug.get(s)).filter(Boolean);
    const content = module.hasContent
      ? renderModuleContent(module, imageResults, '../../')
      : null;
    const toc = content?.toc || [];
    const sectionCount = content?.sections || 0;
    const gallery = module.gallery || [];

    const tocHtml = toc.length
      ? `<div class="toc-head"><span>Daftar isi</span><span class="toc-count">${int.format(toc.length)} bagian</span></div>
      <div class="toc-filter">${icon('search')}<input type="search" id="toc-filter" placeholder="Cari bagian…" aria-label="Cari bagian"></div>
      <ol class="toc-list" id="toc-list">${toc
        .map(
          (s) => `<li><a href="#${s.id}" data-toc-link="${s.id}"><span class="toc-num">${String(s.number).padStart(2, '0')}</span><span>${esc(s.title)}</span></a>${
            s.subs.length
              ? `<ol class="toc-sub">${s.subs
                  .slice(0, 8)
                  .map((sub) => `<li><a href="#${sub.id}" data-toc-link="${sub.id}">${esc(sub.title)}</a></li>`)
                  .join('')}</ol>`
              : ''
          }</li>`,
        )
        .join('')}</ol>`
      : `<div class="toc-empty">${icon('info')} Modul ini belum memiliki teks materi.</div>`;

    const article = content
      ? content.html
      : `<section class="lesson unavailable">
          <div class="notice notice-warn">${icon('alert')}<div><strong>Materi teks belum tersedia</strong><p>Folder sumber untuk modul ini hanya berisi gambar. File Markdown atau arsip kontennya tidak ditemukan di <code>HTB Academy All Modules</code>. Tidak ada materi yang dikarang atau ditambahkan.</p></div></div>
          ${
            gallery.length
              ? `<h2>Lampiran gambar</h2><p class="muted">${int.format(gallery.length)} gambar ditemukan di folder modul.</p><div class="gallery">${gallery
                  .map((g, i) => {
                    const hash = sha1(g.src);
                    const res = imageResults.get(`assets/media/${hash.slice(0, 2)}/${hash.slice(0, 16)}`);
                    if (!res?.out) return '';
                    return `<button type="button" class="gallery-item" data-lightbox-src="../../${res.out}" data-lightbox-caption="${esc(module.title)} — gambar ${i + 1}"><img src="../../${res.out}" alt="Lampiran ${i + 1} dari ${esc(module.title)}" loading="lazy" width="${res.w || ''}" height="${res.h || ''}"><span>Gambar ${i + 1}</span></button>`;
                  })
                  .join('')}</div>`
              : ''
          }
        </section>`;

    const body = `<nav class="breadcrumb"><a href="../../index.html">Dashboard</a>${icon('chevron')}<a href="../../modules/">Modul</a>${icon('chevron')}<a href="../../modules/?category=${group?.slug || ''}">${esc(group?.title || 'Modul')}</a>${icon('chevron')}<span>${esc(module.title)}</span></nav>

<header class="module-hero">
  <div class="module-hero-main">
    <div class="module-badges">${moduleGroups
      .slice(0, 3)
      .map((g) => `<a class="badge ${categoryClass(g.title)}" href="../../modules/?${g.kind === 'Category' ? 'category' : 'path'}=${g.slug}">${esc(g.title)}</a>`)
      .join('')}${!module.hasContent ? '<span class="badge badge-warn">Arsip tidak lengkap</span>' : ''}</div>
    <h1>${esc(module.title)}</h1>
    <p class="module-summary">${esc(module.summary)}</p>
    <div class="module-meta">
      <span>${icon('layers')}${int.format(sectionCount)} bagian</span>
      <span>${icon('clock')}±${int.format(module.minutes)} menit</span>
      <span>${icon('image')}${int.format(module.imageCount)} gambar</span>
      <span>${icon('book')}${int.format(module.words)} kata</span>
    </div>
    <div class="module-actions">
      <button class="btn btn-primary" type="button" data-bookmark="${module.slug}" aria-pressed="false">${icon('bookmark')} <span>Bookmark</span></button>
      ${
        module.sourceType === 'markdown'
          ? `<a class="btn btn-ghost" href="../../downloads/${module.slug}.md" download>${icon('download')} Unduh .md</a>`
          : ''
      }
      <button class="btn btn-ghost" type="button" data-print>${icon('print')} Cetak</button>
    </div>
  </div>
</header>

<div class="reading-layout">
  <article class="article" id="article">
    ${article}
  </article>
  <aside class="toc" aria-label="Daftar isi modul">
    ${tocHtml}
    <div class="toc-foot"><span>${icon('info')} Daftar isi mengikuti posisi baca Anda.</span></div>
  </aside>
</div>

<nav class="module-nav" aria-label="Navigasi modul">
  ${
    prev
      ? `<a class="module-nav-link prev" href="../${prev.slug}/"><span>${icon('back')} Sebelumnya</span><strong>${esc(prev.title)}</strong></a>`
      : '<span></span>'
  }
  ${
    next
      ? `<a class="module-nav-link next" href="../${next.slug}/"><span>Berikutnya ${icon('arrow')}</span><strong>${esc(next.title)}</strong></a>`
      : '<span></span>'
  }
</nav>`;

    writeFile(
      path.join(ROOT, 'module', module.slug, 'index.html'),
      layout({
        page: 'module',
        title: module.title,
        description: module.summary,
        base: '../../',
        body,
        bodyClass: 'page-module',
      }),
    );

    // Download the original Markdown, untouched.
    if (module.sourceType === 'markdown') {
      const target = path.join(ROOT, 'downloads', `${module.slug}.md`);
      ensureDir(path.dirname(target));
      fs.copyFileSync(module.sourceFile, target);
    }
  }

  /* --------------------------- bookmarks --------------------------- */
  const bookmarksBody = `<section class="page-head compact">
  <div><div class="eyebrow"><span class="pulse"></span> Koleksi tersimpan</div><h1>Bookmark</h1><p>Materi yang Anda simpan untuk dipelajari kembali.</p></div>
</section>
<div class="list-toolbar"><span data-bookmark-count>0 modul disimpan</span><a class="link-btn" href="../modules/">Tambah dari daftar modul ${icon('arrow')}</a></div>
<section class="module-grid" id="bookmark-grid"></section>
<div class="empty-state" data-empty-bookmarks hidden>${icon('bookmark')}<h2>Belum ada bookmark</h2><p>Tekan ikon bookmark pada kartu modul atau halaman materi untuk menyimpannya di sini.</p><a class="btn btn-primary" href="../modules/">Jelajahi modul ${icon('arrow')}</a></div>`;
  writeFile(
    path.join(ROOT, 'bookmarks', 'index.html'),
    layout({
      page: 'bookmarks',
      title: 'Bookmark',
      description: 'Modul yang disimpan untuk dipelajari kembali.',
      base: '../',
      body: bookmarksBody,
      bodyClass: 'page-bookmarks',
    }),
  );

  /* --------------------------- 404 -------------------------------- */
  writeFile(
    path.join(ROOT, '404.html'),
    `<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark"><title>Tidak ditemukan · HTB Academy Library</title><style>
*{box-sizing:border-box}html,body{height:100%}body{margin:0;display:grid;place-items:center;background:#080c11;color:#e8eef5;font:16px/1.6 system-ui,-apple-system,"Segoe UI",sans-serif;background-image:radial-gradient(60% 50% at 50% 0%,rgba(159,239,0,.08),transparent 70%)}.notfound{max-width:560px;padding:40px 24px;text-align:center}.notfound-code{display:inline-block;font:700 13px/1 ui-monospace,Consolas,monospace;letter-spacing:.2em;color:#9fef00;border:1px solid rgba(159,239,0,.35);background:rgba(159,239,0,.08);border-radius:999px;padding:8px 14px;margin-bottom:22px}h1{font-size:clamp(28px,5vw,40px);line-height:1.15;margin:0 0 12px;letter-spacing:-.02em}p{color:#93a1b1;margin:0 0 26px}a.btn{display:inline-flex;align-items:center;gap:8px;background:#9fef00;color:#0a0f14;text-decoration:none;font-weight:650;padding:12px 20px;border-radius:10px;box-shadow:0 8px 24px rgba(159,239,0,.2)}a.btn:hover{filter:brightness(1.06)}
</style></head><body class="page-404"><main class="notfound"><span class="notfound-code">404 · HTB ACADEMY LIBRARY</span><h1>Halaman tidak ditemukan</h1><p>Materi atau tautan yang Anda buka tidak tersedia di arsip ini. Periksa kembali alamatnya atau kembali ke dashboard.</p><a class="btn" href="./" id="home-link">Kembali ke dashboard</a></main><script>var p=location.pathname,m=p.match(/^(.*?)\\/(?:module|paths)\\/[^/]+\\/?$/);document.getElementById('home-link').href=m?m[1]+'/':p.replace(/[^/]*$/,'')||'/';</script></body></html>`,
  );

  /* --------------------------- manifest --------------------------- */
  const manifest = {
    generated: new Date().toISOString(),
    stats,
    groups: groups.length,
    modules: modules.length,
    searchEntries: searchEntries.length,
    images: scanData.modules.reduce((sum, m) => sum + m.refs.filter((r) => r.src).length, 0),
  };
  writeJson(path.join(BUILD, 'manifest.json'), manifest);
  console.log(
    `built: ${modules.length} modules · ${searchEntries.length} search entries · ${int.format(stats.sections)} sections · ~${int.format(stats.hours)} hours`,
  );
}

build();
