/* HTB Academy Library — client-side interactions (no dependencies). */
(function () {
  'use strict';

  var doc = document;
  var html = doc.documentElement;
  var body = doc.body;
  var BASE = body.getAttribute('data-base') || '';
  var PAGE = body.getAttribute('data-page') || '';
  var DATA = window.PORTAL || { stats: {}, groups: [], modules: [] };
  var modules = DATA.modules || [];
  var groups = DATA.groups || [];
  var modMap = new Map(modules.map(function (m) { return [m.slug, m]; }));
  var groupMap = new Map(groups.map(function (g) { return [g.slug, g]; }));
  var NF = new Intl.NumberFormat('id-ID');

  var KEYS = {
    bookmarks: 'htb-portal-bookmarks-v1',
    view: 'htb-portal-view',
    theme: 'htb-portal-theme'
  };
  // Keys written by earlier versions that tracked per-user learning progress.
  // They are removed on boot so shared browsers do not keep stale personal data.
  var LEGACY_KEYS = ['htb-portal-progress-v1', 'htb-portal-recent-v1'];

  /* ---------------------------------------------------------------- */
  /* Small helpers                                                     */
  /* ---------------------------------------------------------------- */

  function $(sel, root) { return (root || doc).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || doc).querySelectorAll(sel)); }

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function storeGet(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw == null ? fallback : JSON.parse(raw);
    } catch (err) { return fallback; }
  }

  function storeSet(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (err) { /* private mode */ }
  }

  function clamp(value, min, max) { return Math.min(max, Math.max(min, value)); }

  var ICONS = {
    bookmark: '<path d="M6 3h12v18l-6-4-6 4z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    layers: '<path d="m12 2 9 5-9 5-9-5z"/><path d="m3 12 9 5 9-5"/><path d="m3 17 9 5 9-5"/>',
    check: '<path d="m4 12 5 5L20 6"/>',
    arrow: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    reset: '<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 8h.01"/>',
    alert: '<path d="M12 3 2 21h20z"/><path d="M12 9v5"/><path d="M12 18h.01"/>',
    chevronLeft: '<path d="m15 6-6 6 6 6"/>',
    chevronRight: '<path d="m9 6 6 6-6 6"/>'
  };

  function svgIcon(name, cls) {
    return '<svg class="icon ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (ICONS[name] || ICONS.info) + '</svg>';
  }

  function categoryClass(title) {
    var t = String(title || '').toLowerCase();
    if (t.indexOf('defensive') !== -1) return 'cat-defensive';
    if (t.indexOf('offensive') !== -1) return 'cat-offensive';
    if (t.indexOf('general') !== -1) return 'cat-general';
    if (t.indexOf('purple') !== -1) return 'cat-purple';
    return 'cat-path';
  }

  /* ---------------------------------------------------------------- */
  /* State (bookmarks only — stored per browser, no accounts)          */
  /* ---------------------------------------------------------------- */

  function cleanBookmarks(raw) {
    if (!Array.isArray(raw)) return [];
    var seen = {};
    return raw.filter(function (slug) {
      if (typeof slug !== 'string' || !modMap.has(slug) || seen[slug]) return false;
      seen[slug] = true;
      return true;
    });
  }

  var bookmarkList = cleanBookmarks(storeGet(KEYS.bookmarks, []));
  var bookmarks = new Set(bookmarkList);

  function saveBookmarks() { storeSet(KEYS.bookmarks, Array.from(bookmarks)); }

  function purgeLegacyKeys() {
    LEGACY_KEYS.forEach(function (key) {
      try { localStorage.removeItem(key); } catch (err) { /* ignore */ }
    });
  }

  /* ---------------------------------------------------------------- */
  /* Toast                                                             */
  /* ---------------------------------------------------------------- */

  var toastTimer = null;
  function toast(message) {
    var el = $('#portal-toast');
    if (!el) {
      el = doc.createElement('div');
      el.id = 'portal-toast';
      el.className = 'toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      body.appendChild(el);
    }
    el.textContent = message;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('is-visible'); }, 2200);
  }

  /* ---------------------------------------------------------------- */
  /* Rendering: cards                                                  */
  /* ---------------------------------------------------------------- */

  function moduleCardHtml(m, withBase) {
    var base = withBase ? BASE : '';
    var primary = groupMap.get(m.primaryGroup);
    var catTitle = primary ? primary.title : 'Modul';
    var catSlug = categoryClass(catTitle);
    var unavailable = !m.hasContent;
    var pressed = bookmarks.has(m.slug);
    var summary = m.summary || (unavailable ? 'Arsip teks untuk modul ini belum tersedia di folder sumber.' : 'Buka modul untuk mulai membaca.');
    return '<article class="module-card' + (unavailable ? ' is-unavailable' : '') + '" data-module="' + esc(m.slug) + '">' +
      '<div class="module-card-top">' +
        '<span class="badge ' + catSlug + '">' + esc(catTitle) + '</span>' +
        '<button class="bookmark-btn' + (pressed ? ' is-active' : '') + '" type="button" data-bookmark="' + esc(m.slug) + '" aria-label="Simpan ' + esc(m.title) + ' ke bookmark" aria-pressed="' + (pressed ? 'true' : 'false') + '">' + svgIcon('bookmark') + '</button>' +
      '</div>' +
      '<a class="module-card-link" href="' + base + 'module/' + esc(m.slug) + '/">' +
        '<h3>' + esc(m.title) + '</h3>' +
        '<p>' + esc(summary) + '</p>' +
      '</a>' +
      '<div class="module-card-foot">' +
        '<span>' + svgIcon('layers') + (m.sections ? NF.format(m.sections) + ' bagian' : 'Tanpa teks') + '</span>' +
        '<span>' + svgIcon('clock') + (m.minutes ? NF.format(m.minutes) + ' mnt' : '—') + '</span>' +
      '</div>' +
    '</article>';
  }

  /* ---------------------------------------------------------------- */
  /* Global refresh (bookmark buttons and page callbacks)              */
  /* ---------------------------------------------------------------- */

  var changeCallbacks = [];

  function refreshGlobal() {
    $$('[data-bookmark]').forEach(function (btn) {
      var slug = btn.getAttribute('data-bookmark');
      var active = bookmarks.has(slug);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      btn.classList.toggle('is-active', active);
      var label = btn.querySelector('span');
      if (label && btn.classList.contains('btn')) label.textContent = active ? 'Tersimpan' : 'Bookmark';
    });
    changeCallbacks.forEach(function (fn) { try { fn(); } catch (err) { /* keep UI alive */ } });
  }

  function emitChange() {
    refreshGlobal();
    try { doc.dispatchEvent(new CustomEvent('portal:change')); } catch (err) { /* old browsers */ }
  }

  function toggleBookmark(slug) {
    if (!modMap.has(slug)) return;
    var added = !bookmarks.has(slug);
    if (added) bookmarks.add(slug); else bookmarks.delete(slug);
    bookmarkList = Array.from(bookmarks);
    saveBookmarks();
    emitChange();
    var mod = modMap.get(slug);
    toast((added ? 'Ditambahkan ke bookmark: ' : 'Dihapus dari bookmark: ') + (mod ? mod.title : slug));
  }

  /* ---------------------------------------------------------------- */
  /* Theme                                                             */
  /* ---------------------------------------------------------------- */

  function initTheme() {
    function apply(theme) {
      html.setAttribute('data-theme', theme);
      try { localStorage.setItem(KEYS.theme, theme); } catch (err) { /* ignore */ }
      $$('[data-theme-toggle]').forEach(function (btn) {
        btn.setAttribute('aria-label', theme === 'dark' ? 'Ganti ke tema terang' : 'Ganti ke tema gelap');
        btn.setAttribute('aria-pressed', theme === 'light' ? 'true' : 'false');
      });
    }
    apply(html.getAttribute('data-theme') === 'light' ? 'light' : 'dark');
    doc.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('[data-theme-toggle]') : null;
      if (!btn) return;
      apply(html.getAttribute('data-theme') === 'light' ? 'dark' : 'light');
    });
  }

  /* ---------------------------------------------------------------- */
  /* Mobile navigation                                                 */
  /* ---------------------------------------------------------------- */

  function initSidebar() {
    var sidebar = $('#sidebar');
    if (!sidebar) return;
    var backdrop = doc.createElement('div');
    backdrop.className = 'sidebar-backdrop';
    backdrop.setAttribute('data-menu-close', '');
    body.appendChild(backdrop);

    function setOpen(open) {
      body.classList.toggle('sidebar-open', open);
      $$('[data-menu-toggle]').forEach(function (btn) {
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        btn.setAttribute('aria-label', open ? 'Tutup navigasi' : 'Buka navigasi');
      });
    }
    doc.addEventListener('click', function (e) {
      var toggle = e.target.closest ? e.target.closest('[data-menu-toggle]') : null;
      if (toggle) { setOpen(!body.classList.contains('sidebar-open')); return; }
      if (e.target.closest && e.target.closest('[data-menu-close]')) { setOpen(false); return; }
      if (e.target.closest && e.target.closest('.sidebar a') && window.innerWidth <= 1080) setOpen(false);
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && body.classList.contains('sidebar-open')) setOpen(false);
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 1080 && body.classList.contains('sidebar-open')) setOpen(false);
    });
  }

  /* ---------------------------------------------------------------- */
  /* Lightbox                                                          */
  /* ---------------------------------------------------------------- */

  var lightbox = { items: [], index: 0 };

  function ensureLightbox() {
    var box = $('#lightbox');
    if (!box) return null;
    if (!box.querySelector('.lightbox-nav')) {
      var figure = box.querySelector('.lightbox-figure');
      if (figure) {
        var prev = doc.createElement('button');
        prev.type = 'button'; prev.className = 'icon-btn lightbox-nav lightbox-prev';
        prev.setAttribute('aria-label', 'Gambar sebelumnya');
        prev.innerHTML = svgIcon('chevronLeft');
        var next = doc.createElement('button');
        next.type = 'button'; next.className = 'icon-btn lightbox-nav lightbox-next';
        next.setAttribute('aria-label', 'Gambar berikutnya');
        next.innerHTML = svgIcon('chevronRight');
        figure.appendChild(prev);
        figure.appendChild(next);
        prev.addEventListener('click', function () { stepLightbox(-1); });
        next.addEventListener('click', function () { stepLightbox(1); });
      }
    }
    return box;
  }

  function showLightbox(index) {
    var box = ensureLightbox();
    if (!box || !lightbox.items.length) return;
    lightbox.index = (index + lightbox.items.length) % lightbox.items.length;
    var item = lightbox.items[lightbox.index];
    var img = $('#lightbox-img');
    var cap = $('#lightbox-caption');
    var dl = $('#lightbox-download');
    if (img) { img.src = item.src; img.alt = item.caption || ''; }
    if (cap) cap.textContent = (item.caption || 'Gambar') + (lightbox.items.length > 1 ? ' · ' + (lightbox.index + 1) + '/' + lightbox.items.length : '');
    if (dl) {
      dl.setAttribute('href', item.src);
      try {
        var name = String(item.src).split('/').pop().split('?')[0] || 'gambar.webp';
        dl.setAttribute('download', name);
      } catch (err) { /* ignore */ }
    }
    box.hidden = false;
    body.classList.add('lightbox-open');
    var multi = lightbox.items.length > 1;
    $$('.lightbox-nav', box).forEach(function (b) { b.hidden = !multi; });
    var closeBtn = box.querySelector('.lightbox-close');
    if (closeBtn) closeBtn.focus();
  }

  function stepLightbox(delta) { showLightbox(lightbox.index + delta); }

  function closeLightbox() {
    var box = $('#lightbox');
    if (!box) return;
    box.hidden = true;
    body.classList.remove('lightbox-open');
    var img = $('#lightbox-img');
    if (img) img.removeAttribute('src');
  }

  function initLightbox() {
    var box = $('#lightbox');
    if (!box) return;
    doc.addEventListener('click', function (e) {
      var target = e.target;
      if (!target.closest) return;
      if (target.closest('[data-lightbox-close]')) { closeLightbox(); return; }
      var galleryEl = target.closest('.gallery-item');
      if (galleryEl) {
        e.preventDefault();
        lightbox.items = $$('.gallery-item').map(function (el) {
          return { src: el.getAttribute('data-lightbox-src') || '', caption: el.getAttribute('data-lightbox-caption') || '' };
        });
        showLightbox($$('.gallery-item').indexOf(galleryEl));
        return;
      }
      var imgEl = target.closest('.md-image');
      if (imgEl && PAGE === 'module') {
        e.preventDefault();
        lightbox.items = $$('.md-image').map(function (el) {
          return { src: el.getAttribute('data-full') || el.currentSrc || el.src, caption: el.getAttribute('data-caption') || el.alt || '' };
        });
        showLightbox($$('.md-image').indexOf(imgEl));
      }
    });
    doc.addEventListener('keydown', function (e) {
      if (box.hidden) return;
      if (e.key === 'Escape') closeLightbox();
      else if (e.key === 'ArrowLeft') stepLightbox(-1);
      else if (e.key === 'ArrowRight') stepLightbox(1);
    });
  }

  /* ---------------------------------------------------------------- */
  /* Copy buttons                                                      */
  /* ---------------------------------------------------------------- */

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      try {
        var ta = doc.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        body.appendChild(ta);
        ta.select();
        var ok = doc.execCommand('copy');
        body.removeChild(ta);
        if (ok) resolve(); else reject(new Error('copy failed'));
      } catch (err) { reject(err); }
    });
  }

  function initCopy() {
    doc.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('[data-copy]') : null;
      if (!btn) return;
      var block = btn.closest('.code-block');
      var code = block ? block.querySelector('pre code') : null;
      if (!code) return;
      copyText(code.innerText || code.textContent || '').then(function () {
        var old = btn.getAttribute('data-label') || btn.textContent;
        btn.setAttribute('data-label', old);
        btn.textContent = 'Tersalin ✓';
        btn.classList.add('is-copied');
        setTimeout(function () { btn.textContent = old; btn.classList.remove('is-copied'); }, 1600);
      }).catch(function () { toast('Gagal menyalin kode'); });
    });
  }

  /* ---------------------------------------------------------------- */
  /* Search                                                            */
  /* ---------------------------------------------------------------- */

  var searchState = { open: false, active: -1, results: [], indexPromise: null, indexReady: false, timer: null };

  function loadSearchIndex() {
    if (window.PORTAL_SEARCH || searchState.indexReady) { searchState.indexReady = true; return Promise.resolve(); }
    if (searchState.indexPromise) return searchState.indexPromise;
    searchState.indexPromise = new Promise(function (resolve) {
      var script = doc.createElement('script');
      script.src = BASE + 'assets/js/search-index.js';
      script.async = true;
      script.onload = function () { searchState.indexReady = true; resolve(); };
      script.onerror = function () { resolve(); };
      doc.head.appendChild(script);
    });
    return searchState.indexPromise;
  }

  function tokenize(q) {
    return String(q || '').toLowerCase().split(/\s+/).filter(function (t) { return t.length > 0; }).slice(0, 6);
  }

  function escapeRegExp(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

  function highlight(text, tokens) {
    var out = esc(text);
    if (!tokens.length) return out;
    try {
      var re = new RegExp('(' + tokens.map(function (t) { return escapeRegExp(esc(t)); }).join('|') + ')', 'gi');
      return out.replace(re, '<mark>$1</mark>');
    } catch (err) { return out; }
  }

  function snippetAround(text, tokens) {
    text = String(text || '').replace(/\s+/g, ' ').trim();
    if (text.length <= 170) return text;
    var lower = text.toLowerCase();
    var pos = -1;
    tokens.forEach(function (t) { var p = lower.indexOf(t); if (p !== -1 && (pos === -1 || p < pos)) pos = p; });
    var start = pos > 60 ? pos - 60 : 0;
    var piece = text.slice(start, start + 170);
    return (start > 0 ? '…' : '') + piece + (start + 170 < text.length ? '…' : '');
  }

  function computeSearch(query) {
    var q = String(query || '').trim();
    var tokens = tokenize(q);
    if (tokens.length < 2 && q.length < 2) return { modules: [], sections: [], tokens: tokens };
    var lowerQ = q.toLowerCase();
    var moduleHits = [];
    modules.forEach(function (m) {
      var title = m.title.toLowerCase();
      var hay = title + ' ' + (m.summary || '').toLowerCase();
      var ok = tokens.every(function (t) { return hay.indexOf(t) !== -1; });
      if (!ok) return;
      var score = 0;
      if (title === lowerQ) score += 200;
      else if (title.indexOf(lowerQ) === 0) score += 120;
      else if (title.indexOf(lowerQ) !== -1) score += 80;
      tokens.forEach(function (t) {
        if (title.indexOf(t) === 0 || title.indexOf(' ' + t) !== -1) score += 15;
        else if (title.indexOf(t) !== -1) score += 8;
        else score += 1;
      });
      moduleHits.push({ m: m, score: score });
    });
    moduleHits.sort(function (a, b) { return b.score - a.score || a.m.title.localeCompare(b.m.title); });

    var sectionHits = [];
    var index = window.PORTAL_SEARCH;
    if (Array.isArray(index) && index.length) {
      for (var i = 0; i < index.length; i += 1) {
        var row = index[i];
        var m2 = modules[row[0]];
        if (!m2) continue;
        var st = String(row[2] || '');
        var tx = String(row[3] || '');
        var lt = st.toLowerCase();
        var lx = tx.toLowerCase();
        var all = true;
        for (var t = 0; t < tokens.length; t += 1) {
          if (lt.indexOf(tokens[t]) === -1 && lx.indexOf(tokens[t]) === -1) { all = false; break; }
        }
        if (!all) continue;
        var sc = 0;
        if (lt === lowerQ) sc += 150;
        else if (lt.indexOf(lowerQ) !== -1) sc += 90;
        tokens.forEach(function (tok) {
          if (lt.indexOf(tok) !== -1) sc += 20;
          if (lx.indexOf(tok) !== -1) sc += 4;
        });
        sectionHits.push({ m: m2, number: row[1], title: st, text: tx, score: sc });
      }
      sectionHits.sort(function (a, b) { return b.score - a.score; });
    }
    return { modules: moduleHits.slice(0, 8), sections: sectionHits.slice(0, 26), tokens: tokens, indexReady: Array.isArray(index) && index.length > 0 };
  }

  function renderSearch(query) {
    var resultsEl = $('#search-results');
    if (!resultsEl) return;
    var q = String(query || '').trim();
    searchState.active = -1;
    searchState.results = [];

    if (q.length < 2) {
      resultsEl.innerHTML = '<div class="search-hint"><span>Ketik minimal 2 karakter untuk mencari judul modul dan isi materi.</span><span><kbd>↑</kbd><kbd>↓</kbd> navigasi <kbd>Enter</kbd> buka</span></div>';
      return;
    }

    var res = computeSearch(q);
    var html = '';
    res.modules.forEach(function (hit) {
      var m = hit.m;
      var primary = groupMap.get(m.primaryGroup);
      var href = BASE + 'module/' + m.slug + '/';
      searchState.results.push({ href: href });
      var idx = searchState.results.length - 1;
      html += '<a class="search-result" href="' + esc(href) + '" data-index="' + idx + '">' +
        '<span class="sr-top"><span class="sr-kind">Modul · ' + esc(primary ? primary.title : 'Materi') + '</span>' + (!m.hasContent ? '<span class="badge badge-warn">Tanpa teks</span>' : '') + '</span>' +
        '<strong>' + highlight(m.title, res.tokens) + '</strong>' +
        (m.summary ? '<p>' + highlight(snippetAround(m.summary, res.tokens), res.tokens) + '</p>' : '') +
      '</a>';
    });
    res.sections.forEach(function (hit) {
      var href = BASE + 'module/' + hit.m.slug + '/#section-' + hit.number;
      searchState.results.push({ href: href });
      var idx2 = searchState.results.length - 1;
      html += '<a class="search-result" href="' + esc(href) + '" data-index="' + idx2 + '">' +
        '<span class="sr-top"><span class="sr-kind">Materi · ' + esc(hit.m.title) + '</span><span class="sr-num">Bagian ' + hit.number + '</span></span>' +
        '<strong>' + highlight(hit.title, res.tokens) + '</strong>' +
        (hit.text ? '<p>' + highlight(snippetAround(hit.text, res.tokens), res.tokens) + '</p>' : '') +
      '</a>';
    });

    if (!html) {
      html = '<div class="search-empty">' + svgIcon('search') + '<strong>Tidak ada hasil untuk “' + esc(q) + '”</strong><span>Coba kata kunci yang lebih umum, misalnya “sql”, “active directory”, atau “privilege escalation”.</span></div>';
    } else if (!res.indexReady && !window.PORTAL_SEARCH) {
      html += '<div class="search-loading">Memuat indeks isi materi…</div>';
    }
    resultsEl.innerHTML = html;
    resultsEl.scrollTop = 0;
  }

  function setSearchActive(nextIndex) {
    var items = $$('.search-result', $('#search-results'));
    if (!items.length) return;
    searchState.active = (nextIndex + items.length) % items.length;
    items.forEach(function (el, i) { el.classList.toggle('is-active', i === searchState.active); });
    var current = items[searchState.active];
    if (current && current.scrollIntoView) current.scrollIntoView({ block: 'nearest' });
  }

  function openSearch() {
    var modal = $('#search-modal');
    if (!modal) return;
    modal.hidden = false;
    searchState.open = true;
    body.classList.add('search-open');
    var input = $('#search-input');
    if (input) { input.focus(); input.select(); }
    loadSearchIndex().then(function () { if (searchState.open && input && input.value.trim().length >= 2) renderSearch(input.value); });
    if (input) renderSearch(input.value);
  }

  function closeSearch() {
    var modal = $('#search-modal');
    if (!modal) return;
    modal.hidden = true;
    searchState.open = false;
    body.classList.remove('search-open');
    if (doc.activeElement && modal.contains(doc.activeElement) && doc.activeElement.blur) doc.activeElement.blur();
  }

  function initSearch() {
    var modal = $('#search-modal');
    if (!modal) return;
    var input = $('#search-input');
    $$('[data-search-close]', modal).forEach(function (el) { el.addEventListener('click', closeSearch); });
    doc.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('[data-search-open]')) { e.preventDefault(); openSearch(); }
    });
    if (input) {
      input.addEventListener('input', function () {
        clearTimeout(searchState.timer);
        searchState.timer = setTimeout(function () {
          renderSearch(input.value);
          if (input.value.trim().length >= 2 && !searchState.indexReady && !window.PORTAL_SEARCH) {
            loadSearchIndex().then(function () { if (searchState.open) renderSearch(input.value); });
          }
        }, 110);
      });
      input.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown') { e.preventDefault(); setSearchActive(searchState.active + 1); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); setSearchActive(searchState.active - 1); }
        else if (e.key === 'Enter') {
          var items = $$('.search-result', $('#search-results'));
          var target = items[searchState.active >= 0 ? searchState.active : 0];
          if (target) { e.preventDefault(); window.location.href = target.getAttribute('href'); }
        }
      });
    }
    modal.addEventListener('mousemove', function (e) {
      var item = e.target.closest ? e.target.closest('.search-result') : null;
      if (!item) return;
      var idx = Number(item.getAttribute('data-index'));
      if (idx !== searchState.active) {
        $$('.search-result', modal).forEach(function (el) { el.classList.toggle('is-active', Number(el.getAttribute('data-index')) === idx); });
        searchState.active = idx;
      }
    });
    doc.addEventListener('keydown', function (e) {
      var key = e.key ? e.key.toLowerCase() : '';
      if ((e.ctrlKey || e.metaKey) && key === 'k') { e.preventDefault(); if (searchState.open) closeSearch(); else openSearch(); return; }
      if (key === '/' && !searchState.open) {
        var tag = (e.target.tagName || '').toLowerCase();
        if (tag !== 'input' && tag !== 'textarea' && tag !== 'select' && !e.target.isContentEditable) { e.preventDefault(); openSearch(); return; }
      }
      if (key === 'escape' && searchState.open) { e.preventDefault(); closeSearch(); }
    });
  }

  /* ---------------------------------------------------------------- */
  /* Modules library                                                   */
  /* ---------------------------------------------------------------- */

  function initModulesPage() {
    var grid = $('#module-grid');
    if (!grid) return;
    var perPage = 24;
    var params = new URLSearchParams(window.location.search);
    var state = { q: '', cat: '', path: '', bookmarked: '', sort: 'default', page: 1, view: storeGet(KEYS.view, 'grid') === 'list' ? 'list' : 'grid' };

    function validGroup(slug, kind) {
      var g = groupMap.get(slug);
      return g && (kind === 'Category' ? g.kind === 'Category' : g.kind !== 'Category');
    }
    var pCat = params.get('category') || '';
    var pPath = params.get('path') || '';
    if (validGroup(pCat, 'Category')) state.cat = pCat;
    if (validGroup(pPath, 'path')) state.path = pPath;
    if (params.get('q')) state.q = params.get('q');
    var pSort = params.get('sort') || '';
    if (['default', 'title', 'sections-desc', 'minutes-asc'].indexOf(pSort) !== -1) state.sort = pSort;
    if (params.get('bookmarked') === '1') state.bookmarked = '1';

    var searchInput = $('#module-search');
    var pathSelect = $('#path-filter');
    var bookmarkSelect = $('#bookmark-filter');
    var sortSelect = $('#sort-filter');
    var resultCount = $('[data-result-count]');
    var pagination = $('#pagination');
    var chips = $$('[data-category-chips] [data-category]');

    if (searchInput) searchInput.value = state.q;
    if (pathSelect) pathSelect.value = state.path;
    if (bookmarkSelect) bookmarkSelect.value = state.bookmarked;
    if (sortSelect) sortSelect.value = state.sort;

    function syncURL() {
      try {
        var p = new URLSearchParams();
        if (state.cat) p.set('category', state.cat);
        if (state.path) p.set('path', state.path);
        if (state.q) p.set('q', state.q);
        if (state.bookmarked) p.set('bookmarked', state.bookmarked);
        if (state.sort !== 'default') p.set('sort', state.sort);
        var qs = p.toString();
        history.replaceState(null, '', qs ? '?' + qs : window.location.pathname);
      } catch (err) { /* file:// may block history */ }
    }

    function filtered() {
      var tokens = state.q.toLowerCase().split(/\s+/).filter(Boolean);
      var pathGroup = state.path ? groupMap.get(state.path) : null;
      var pathSlugs = null;
      if (pathGroup) { pathSlugs = new Set(pathGroup.moduleSlugs || []); }
      var list = modules.filter(function (m) {
        if (state.cat && !(m.groups || []).concat(m.primaryGroup ? [m.primaryGroup] : []).some(function (s) { return s === state.cat; })) return false;
        if (pathSlugs && !pathSlugs.has(m.slug)) return false;
        if (tokens.length) {
          var hay = (m.title + ' ' + (m.summary || '')).toLowerCase();
          if (!tokens.every(function (t) { return hay.indexOf(t) !== -1; })) return false;
        }
        if (state.bookmarked && !bookmarks.has(m.slug)) return false;
        return true;
      });

      var indexed = list.map(function (m, i) { return { m: m, i: i }; });
      if (state.sort === 'title') indexed.sort(function (a, b) { return a.m.title.localeCompare(b.m.title, 'id'); });
      else if (state.sort === 'sections-desc') indexed.sort(function (a, b) { return b.m.sections - a.m.sections || a.i - b.i; });
      else if (state.sort === 'minutes-asc') indexed.sort(function (a, b) { return a.m.minutes - b.m.minutes || a.i - b.i; });
      return indexed.map(function (x) { return x.m; });
    }

    function render() {
      var list = filtered();
      var totalPages = Math.max(1, Math.ceil(list.length / perPage));
      state.page = clamp(state.page, 1, totalPages);
      var start = (state.page - 1) * perPage;
      var pageItems = list.slice(start, start + perPage);

      chips.forEach(function (chip) {
        var active = (chip.getAttribute('data-category') || '') === state.cat;
        chip.classList.toggle('active', active);
        chip.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      if (pathSelect) pathSelect.value = state.path;
      if (bookmarkSelect) bookmarkSelect.value = state.bookmarked;
      if (sortSelect) sortSelect.value = state.sort;
      $$('[data-view]').forEach(function (btn) {
        var active = btn.getAttribute('data-view') === state.view;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      var searchField = searchInput ? searchInput.closest('.search-field') : null;
      if (searchField) searchField.classList.toggle('has-value', state.q.length > 0);

      grid.classList.toggle('view-list', state.view === 'list');
      if (!pageItems.length) {
        grid.innerHTML = '<div class="empty-state module-empty">' + svgIcon('search') + '<h2>Tidak ada modul yang cocok</h2><p>Coba ubah kata kunci atau longgarkan filter yang aktif.</p><button class="btn btn-primary" type="button" data-reset-filters-inline>' + svgIcon('reset') + ' Reset filter</button></div>';
        grid.classList.add('is-empty');
      } else {
        grid.classList.remove('is-empty');
        grid.innerHTML = pageItems.map(function (m) { return moduleCardHtml(m, true); }).join('');
      }

      if (resultCount) {
        if (!list.length) resultCount.textContent = 'Tidak ada modul yang cocok';
        else resultCount.textContent = 'Menampilkan ' + NF.format(start + 1) + '–' + NF.format(Math.min(start + perPage, list.length)) + ' dari ' + NF.format(list.length) + ' modul';
      }

      if (pagination) {
        if (totalPages <= 1) { pagination.innerHTML = ''; }
        else {
          var pages = [];
          for (var i = 1; i <= totalPages; i += 1) {
            if (i === 1 || i === totalPages || Math.abs(i - state.page) <= 1) pages.push(i);
            else if (pages[pages.length - 1] !== '…') pages.push('…');
          }
          var html = '<button class="page-btn page-arrow" type="button" data-goto="' + (state.page - 1) + '"' + (state.page === 1 ? ' disabled' : '') + ' aria-label="Halaman sebelumnya">' + svgIcon('chevronLeft') + '</button>';
          pages.forEach(function (p) {
            if (p === '…') html += '<span class="page-gap">…</span>';
            else html += '<button class="page-btn' + (p === state.page ? ' active' : '') + '" type="button" data-goto="' + p + '"' + (p === state.page ? ' aria-current="page"' : '') + ' aria-label="Halaman ' + p + '">' + p + '</button>';
          });
          html += '<button class="page-btn page-arrow" type="button" data-goto="' + (state.page + 1) + '"' + (state.page === totalPages ? ' disabled' : '') + ' aria-label="Halaman berikutnya">' + svgIcon('chevronRight') + '</button>';
          pagination.innerHTML = html;
        }
      }
      syncURL();
    }

    function resetAll() {
      state.q = ''; state.cat = ''; state.path = ''; state.bookmarked = ''; state.sort = 'default'; state.page = 1;
      if (searchInput) searchInput.value = '';
      render();
    }

    // Events
    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        state.cat = chip.getAttribute('data-category') || '';
        state.page = 1;
        render();
      });
    });
    var searchTimer = null;
    if (searchInput) {
      searchInput.addEventListener('input', function () {
        clearTimeout(searchTimer);
        searchTimer = setTimeout(function () { state.q = searchInput.value.trim(); state.page = 1; render(); }, 140);
      });
    }
    var clearBtn = $('[data-clear-search]');
    if (clearBtn) clearBtn.addEventListener('click', function () {
      state.q = ''; state.page = 1; if (searchInput) { searchInput.value = ''; searchInput.focus(); } render();
    });
    if (pathSelect) pathSelect.addEventListener('change', function () { state.path = pathSelect.value; state.page = 1; render(); });
    if (bookmarkSelect) bookmarkSelect.addEventListener('change', function () { state.bookmarked = bookmarkSelect.value; state.page = 1; render(); });
    if (sortSelect) sortSelect.addEventListener('change', function () { state.sort = sortSelect.value; state.page = 1; render(); });
    var resetBtns = $$('[data-reset-filters]');
    resetBtns.forEach(function (btn) { btn.addEventListener('click', resetAll); });
    grid.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('[data-reset-filters-inline]')) resetAll();
    });
    $$('[data-view]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.view = btn.getAttribute('data-view') === 'list' ? 'list' : 'grid';
        storeSet(KEYS.view, state.view);
        render();
      });
    });
    if (pagination) pagination.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('[data-goto]') : null;
      if (!btn || btn.disabled) return;
      state.page = Number(btn.getAttribute('data-goto')) || 1;
      render();
      var top = $('.library-toolbar');
      if (top && top.scrollIntoView) top.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    changeCallbacks.push(function () { render(); });
    render();
  }

  /* ---------------------------------------------------------------- */
  /* Bookmarks page                                                    */
  /* ---------------------------------------------------------------- */

  function initBookmarksPage() {
    var grid = $('#bookmark-grid');
    if (!grid) return;
    var empty = $('[data-empty-bookmarks]');
    var count = $('[data-bookmark-count]');
    function render() {
      var items = modules.filter(function (m) { return bookmarks.has(m.slug); });
      if (count) count.textContent = NF.format(items.length) + ' modul disimpan';
      grid.innerHTML = items.map(function (m) { return moduleCardHtml(m, true); }).join('');
      grid.hidden = items.length === 0;
      if (empty) empty.hidden = items.length !== 0;
    }
    changeCallbacks.push(render);
    render();
  }

  /* ---------------------------------------------------------------- */
  /* Module page (print, table of contents, reading position)          */
  /* ---------------------------------------------------------------- */

  function initModulePage() {
    var article = $('#article');
    if (!article) return;

    var printBtn = $('[data-print]');
    if (printBtn) printBtn.addEventListener('click', function () { window.print(); });

    // TOC filter
    var tocFilter = $('#toc-filter');
    if (tocFilter) tocFilter.addEventListener('input', function () {
      var q = tocFilter.value.trim().toLowerCase();
      $$('#toc-list > li').forEach(function (li) {
        var match = !q || li.textContent.toLowerCase().indexOf(q) !== -1;
        li.hidden = !match;
        var subs = li.querySelector('.toc-sub');
        if (subs) subs.hidden = !q;
      });
    });

    // Reading position bar + scroll spy
    var topbar = $('.topbar');
    var readingBar = null;
    if (topbar) {
      readingBar = doc.createElement('div');
      readingBar.className = 'reading-bar';
      readingBar.innerHTML = '<span></span>';
      topbar.appendChild(readingBar);
    }
    var lessons = $$('.lesson', article);
    var tocLinks = $$('.toc-list [data-toc-link]');
    var ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        ticking = false;
        var rect = article.getBoundingClientRect();
        var vh = window.innerHeight || doc.documentElement.clientHeight;
        var span = rect.height - vh * 0.4;
        var ratio = span > 0 ? clamp((-rect.top + vh * 0.25) / span, 0, 1) : 1;
        if (readingBar) {
          var bar = readingBar.firstChild;
          if (bar) bar.style.width = (ratio * 100).toFixed(1) + '%';
        }
        if (lessons.length) {
          var current = lessons[0].getAttribute('data-section');
          for (var i = 0; i < lessons.length; i += 1) {
            if (lessons[i].getBoundingClientRect().top <= 140) current = lessons[i].getAttribute('data-section');
            else break;
          }
          tocLinks.forEach(function (a) {
            var id = a.getAttribute('data-toc-link') || '';
            var on = id === 'section-' + current;
            a.classList.toggle('is-current', on);
            if (on && a.closest('.toc-list') && tocLinks.length > 12) {
              var listBox = a.closest('.toc-list');
              var aRect = a.getBoundingClientRect();
              var lRect = listBox.getBoundingClientRect();
              if (aRect.top < lRect.top + 24 || aRect.bottom > lRect.bottom - 24) {
                listBox.scrollTop += aRect.top - lRect.top - lRect.height / 2;
              }
            }
          });
        }
      });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    onScroll();
    // Images and embeds above an anchor settle after first paint, which shifts the
    // target down. Re-apply the jump on load and on hash changes unless the reader
    // scrolls or types themselves.
    var cancelHashJump = null;
    function jumpToAnchor() {
      if (!window.location.hash) return;
      var target = doc.getElementById(window.location.hash.slice(1));
      if (!target) return;
      if (cancelHashJump) cancelHashJump();
      var cancelled = false;
      var jumpEvents = ['wheel', 'touchstart', 'keydown'];
      var cancelJump = function () { cancelled = true; };
      jumpEvents.forEach(function (evt) { window.addEventListener(evt, cancelJump, { passive: true, once: true }); });
      cancelHashJump = function () {
        cancelled = true;
        jumpEvents.forEach(function (evt) { window.removeEventListener(evt, cancelJump); });
      };
      var hashTries = 0;
      var settleHash = function () {
        if (cancelled || hashTries > 30) return;
        hashTries += 1;
        var margin = parseFloat(window.getComputedStyle(target).scrollMarginTop) || 0;
        var top = target.getBoundingClientRect().top;
        if (Math.abs(top - margin) > 4) target.scrollIntoView({ block: 'start', behavior: 'instant' });
        setTimeout(settleHash, 120);
      };
      settleHash();
    }
    if (window.location.hash) jumpToAnchor();
    window.addEventListener('hashchange', jumpToAnchor);
  }

  /* ---------------------------------------------------------------- */
  /* Global listeners and boot                                         */
  /* ---------------------------------------------------------------- */

  function initBookmarkDelegation() {
    doc.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('[data-bookmark]') : null;
      if (!btn) return;
      e.preventDefault();
      toggleBookmark(btn.getAttribute('data-bookmark'));
    });
  }

  function initStorageSync() {
    window.addEventListener('storage', function (e) {
      if (!e.key) return;
      if (e.key === KEYS.bookmarks) { bookmarkList = cleanBookmarks(storeGet(KEYS.bookmarks, [])); bookmarks = new Set(bookmarkList); }
      else if (e.key === KEYS.theme) {
        var t = e.newValue === 'light' ? 'light' : 'dark';
        html.setAttribute('data-theme', t);
        return;
      } else return;
      emitChange();
    });
  }

  function boot() {
    purgeLegacyKeys();
    initTheme();
    initSidebar();
    initBookmarkDelegation();
    initLightbox();
    initCopy();
    initSearch();
    initStorageSync();
    initModulesPage();
    initBookmarksPage();
    initModulePage();
    refreshGlobal();
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
