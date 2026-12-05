/*
 * Ultra Formatter — standalone HTML export.
 * Produces a single file with the document, theme CSS, embedded KaTeX and a
 * small paginator that turns the flow into numbered print-ready pages.
 */
(function (global) {
  'use strict';

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function truthy(value, fallback) {
    if (value == null || value === '') return fallback;
    if (typeof value === 'boolean') return value;
    const text = String(value).trim().toLowerCase();
    if (['true', 'yes', 'on', '1'].includes(text)) return true;
    if (['false', 'no', 'off', '0'].includes(text)) return false;
    return fallback;
  }

  function mmFromPx(px) {
    return Math.max(10, Number(px) * 25.4 / 96);
  }

  // ------------------------------------------------------------------ katex

  let katexPromise = null;

  function toBase64(buffer) {
    const bytes = new Uint8Array(buffer);
    const chunk = 0x8000;
    let binary = '';
    for (let i = 0; i < bytes.length; i += chunk) {
      binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(binary);
  }

  function loadKatexCss() {
    if (katexPromise) return katexPromise;

    katexPromise = (async () => {
      const base = new URL('vendor/katex/', document.baseURI);
      const response = await fetch(new URL('katex.min.css', base));
      if (!response.ok) throw new Error('KaTeX stylesheet unavailable');
      const css = await response.text();
      const blocks = css.match(/@font-face\{[^}]*\}/g) || [];
      const fontCache = new Map();

      const embedded = await Promise.all(blocks.map(async (block) => {
        const match = /url\((['"]?)fonts\/([^)'"]+\.woff2)\1\)/.exec(block);
        if (!match) return block;
        const file = match[2];
        try {
          if (!fontCache.has(file)) {
            fontCache.set(file, fetch(new URL('fonts/' + file, base))
              .then((result) => {
                if (!result.ok) throw new Error('font missing');
                return result.arrayBuffer();
              })
              .then(toBase64));
          }
          const data = await fontCache.get(file);
          return block.replace(/src:[^;}]+/, 'src:url(data:font/woff2;base64,' + data + ') format("woff2")');
        } catch (error) {
          return block;
        }
      }));

      // Keep the whole KaTeX stylesheet (layout, spacing, mathml hiding) and
      // only swap the font URLs for embedded copies. Returning just the
      // @font-face blocks made exported math render its MathML fallback on top
      // of the visual HTML.
      let output = css;
      for (let index = 0; index < blocks.length; index++) {
        output = output.replace(blocks[index], embedded[index]);
      }
      return output;
    })().catch(() => '');

    return katexPromise;
  }

  // ------------------------------------------------------------------ shell css

  function shellCss(meta, page, palette) {
    const width = page.width;
    const height = page.height - 0.12;
    const margin = mmFromPx(meta.page_margin || 64);
    const chrome = palette.dark ? '#8f9bb3' : '#7a8290';
    const chromeLine = palette.dark ? 'rgba(255,255,255,.12)' : 'rgba(15,23,42,.14)';
    const pageBg = palette.bg;
    const pageFg = palette.fg;

    return `
:root { --ui: "Segoe UI Variable Text", "Segoe UI", system-ui, -apple-system, sans-serif; }
html { background: #e8ebf0; }
body {
  margin: 0;
  background: #e8ebf0;
  color: ${pageFg};
  font-family: var(--ui);
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
.export-bar {
  position: fixed;
  top: 14px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 50;
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 7px 8px 7px 14px;
  background: rgba(15, 18, 26, .92);
  color: #e8ecf3;
  border: 1px solid rgba(255,255,255,.09);
  border-radius: 12px;
  box-shadow: 0 12px 34px rgba(0,0,0,.28);
  backdrop-filter: blur(10px);
  font-size: 12px;
}
.export-brand { display: flex; align-items: center; gap: 8px; font-weight: 600; letter-spacing: .01em; }
.export-brand .mark {
  width: 18px; height: 18px; border-radius: 5px;
  background: linear-gradient(135deg, #8b5cf6, #22d3ee);
  display: inline-flex; align-items: center; justify-content: center;
  color: #fff; font-size: 10px; font-weight: 800;
}
.export-brand small { color: #8e98a9; font-weight: 400; font-size: 11px; }
.export-actions { display: flex; gap: 6px; }
.export-actions button {
  appearance: none; border: 0; cursor: pointer; height: 28px; padding: 0 12px;
  border-radius: 7px; font: inherit; font-size: 12px; font-weight: 600;
  background: #262c38; color: #dfe5ee;
}
.export-actions button:hover { background: #333b4a; }
.export-actions button.primary { background: linear-gradient(180deg, #9468ff, #7c4cf0); color: #fff; }
.export-actions button.primary:hover { filter: brightness(1.08); }

.pages { display: flex; flex-direction: column; align-items: center; gap: 26px; padding: 72px 20px 64px; }
.page {
  position: relative;
  box-sizing: border-box;
  width: ${width}mm;
  height: ${height}mm;
  min-height: ${height}mm;
  padding: ${margin}mm;
  background: ${pageBg};
  color: ${pageFg};
  box-shadow: 0 2px 3px rgba(16, 24, 40, .14), 0 18px 50px rgba(16, 24, 40, .18);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.page-body { flex: 1; min-height: 0; overflow: hidden; }
.page-body.ultra-doc { padding: 0 !important; background: transparent !important; min-height: 0 !important; }
.page-head, .page-foot {
  flex: none;
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 16px;
  font-family: var(--ui);
  font-size: 8.5pt;
  letter-spacing: .02em;
  color: ${chrome};
}
.page-head { padding-bottom: 4mm; }
.page-foot { padding-top: 4mm; border-top: 0.4pt solid ${chromeLine}; margin-top: 4mm; }
.page-head .ph-title, .page-foot .pf-text { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.page-num { flex: none; font-variant-numeric: tabular-nums; opacity: .9; }
.page.cover-page { padding: 0; }
.page.cover-page .page-body.ultra-doc { padding: 0 !important; }
.page.cover-page .cover {
  height: 100%;
  min-height: 100%;
  margin: 0;
  border-radius: 0;
  border: 0;
  padding: calc(${margin}mm + 14mm) ${margin}mm;
}
.page.cover-page .page-head, .page.cover-page .page-foot { display: none; }
.page-tall { height: auto !important; min-height: ${height}mm; }
.page-tall .page-body { overflow: visible; }
.measure { position: fixed; left: -30000px; top: 0; width: ${width}mm; visibility: hidden; pointer-events: none; }

.export-note {
  position: fixed; right: 16px; bottom: 12px; z-index: 40;
  font-size: 10.5px; color: #7a8496;
  background: rgba(255,255,255,.7); border: 1px solid rgba(15,23,42,.08);
  padding: 4px 9px; border-radius: 999px; backdrop-filter: blur(6px);
}
@media screen and (max-width: 900px) {
  .pages { padding: 16px 8px 32px; align-items: flex-start; overflow-x: auto; }
  .export-bar { max-width: calc(100vw - 24px); }
}
@media print {
  html, body { background: #fff !important; }
  .export-bar, .export-note { display: none !important; }
  .pages { display: block; padding: 0; gap: 0; }
  .page {
    box-shadow: none !important;
    margin: 0 !important;
    break-after: page;
    page-break-after: always;
    width: ${width}mm;
    height: ${height}mm;
  }
  .page:last-child { break-after: auto; page-break-after: auto; }
  .page-tall { height: auto !important; }
  .page.cover-page { padding: 0; }
}
`;
  }

  // ------------------------------------------------------------------ runtime

  function runtimeScript(page, meta) {
    const height = page.height - 0.12;

    return `
(function () {
  'use strict';
  var HEIGHT = ${height};
  var source = document.getElementById('ultra-source');
  var pagesEl = document.getElementById('ultra-pages');
  var align = ${JSON.stringify(String(meta.align || '').toLowerCase())};
  var docClass = ${JSON.stringify('ultra-doc theme-' + (meta.theme || 'report'))} +
    (align === 'left' || align === 'center' || align === 'right' || align === 'justify' ? ' doc-align-' + align : '');

  function revealSpoilers(root) {
    root.querySelectorAll('.spoiler').forEach(function (node) {
      if (node.dataset.bound) return;
      node.dataset.bound = '1';
      node.addEventListener('click', function () { node.classList.toggle('revealed'); });
      node.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          node.classList.toggle('revealed');
        }
      });
    });
  }

  function bindCopy(root) {
    root.addEventListener('click', function (event) {
      var button = event.target.closest('.copy-btn');
      if (!button) return;
      var id = button.getAttribute('data-copy');
      var code = id ? document.getElementById(id) : null;
      if (!code) return;
      var text = code.textContent || '';
      var done = function () {
        var old = button.textContent;
        button.textContent = 'Copied';
        setTimeout(function () { button.textContent = old; }, 1400);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, done);
      } else {
        var area = document.createElement('textarea');
        area.value = text;
        document.body.appendChild(area);
        area.select();
        try { document.execCommand('copy'); } catch (error) {}
        document.body.removeChild(area);
        done();
      }
    });
  }

  function paginate() {
    if (!source || !pagesEl) return;
    var measure = document.createElement('div');
    measure.className = 'measure';
    document.body.appendChild(measure);
    pagesEl.innerHTML = '';

    var pages = [];
    var current = null;
    var body = null;

    function newPage() {
      var pageEl = document.createElement('section');
      pageEl.className = 'page';
      pageEl.innerHTML = ${JSON.stringify(meta.__chrome || '')} +
        '<div class="page-body ' + docClass + '"></div>' +
        ${JSON.stringify(meta.__footer || '')};
      measure.appendChild(pageEl);
      current = pageEl;
      body = pageEl.querySelector('.page-body');
      pages.push(pageEl);
    }

    function finish(force) {
      if (!current) return;
      if (!force && body && body.childNodes.length === 0) {
        current.remove();
        pages.pop();
      }
      current = null;
      body = null;
    }

    function isCover(node) {
      return node.nodeType === 1 && node.classList && node.classList.contains('cover');
    }

    function isBreak(node) {
      return node.nodeType === 1 && node.classList && node.classList.contains('pagebreak');
    }

    var nodes = source.content
      ? Array.prototype.slice.call(source.content.childNodes)
      : Array.prototype.slice.call(source.children);

    newPage();

    for (var i = 0; i < nodes.length; i++) {
      var node = nodes[i];
      if (node.nodeType === 3 && !node.nodeValue.trim()) continue;
      if (node.nodeType === 8) continue;

      if (isBreak(node)) {
        finish(false);
        newPage();
        continue;
      }

      if (isCover(node)) {
        if (body.childNodes.length > 0) {
          finish(false);
          newPage();
        }
        body.appendChild(node.cloneNode(true));
        current.classList.add('cover-page');
        finish(true);
        newPage();
        continue;
      }

      var clone = node.cloneNode(true);
      body.appendChild(clone);

      if (body.scrollHeight > body.clientHeight + 1) {
        if (body.childNodes.length > 1) {
          body.removeChild(clone);
          finish(false);
          newPage();
          body.appendChild(clone);
        }
        if (body.scrollHeight > body.clientHeight + 1) {
          current.classList.add('page-tall');
        }
      }
    }

    finish(false);

    if (!pages.length) {
      newPage();
      finish(true);
    }

    var total = pages.length;
    pages.forEach(function (pageEl, index) {
      var number = pageEl.querySelector('.page-num');
      if (number) number.textContent = (index + 1) + ' / ' + total;
      revealSpoilers(pageEl);
    });

    pages.forEach(function (pageEl) { pagesEl.appendChild(pageEl); });
    measure.remove();
  }

  function boot() {
    try {
      paginate();
    } catch (error) {
      window.__ultraExportError = String(error && error.message || error);
    }
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () {
        try { paginate(); } catch (error) {}
        window.__ultraPagesReady = true;
      });
    } else {
      window.__ultraPagesReady = true;
    }
  }

  bindCopy(document);
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
  setTimeout(function () { window.__ultraPagesReady = true; }, 2500);

  var printButton = document.getElementById('ultra-print');
  if (printButton) printButton.addEventListener('click', function () { window.print(); });
})();
`;
  }

  // ------------------------------------------------------------------ build

  async function build(options) {
    options = options || {};
    const meta = options.meta || {};
    const html = String(options.html || '');
    const hasMath = !!options.hasMath;
    const theme = UltraDocStyle.getTheme(meta.theme) || UltraDocStyle.getTheme('report');
    const page = UltraDocStyle.pageMeta(meta);
    const palette = UltraDocStyle.palette(meta);
    const docCss = UltraDocStyle.build(meta);
    const shell = shellCss(meta, page, palette);

    const title = String(meta.title || options.title || 'Report').trim() || 'Report';
    const description = String(meta.description || meta.subtitle || '').trim();
    const author = String(meta.author || '').trim();
    const pageNumbers = truthy(meta.page_numbers, true);
    const headerText = String(meta.header || '').trim();
    const footerText = String(meta.footer || '').trim();

    // Show the page number exactly once per page. When a running header is
    // present it carries the number; otherwise the footer does.
    const headNumber = pageNumbers && !!headerText;
    const footNumber = pageNumbers && !headerText;

    const headChrome = headerText
      ? '<header class="page-head"><span class="ph-title">' + escapeHtml(headerText) + '</span>' +
        (headNumber ? '<span class="page-num"></span>' : '') + '</header>'
      : '';

    const footChrome = (footerText || footNumber)
      ? '<footer class="page-foot"><span class="pf-text">' + escapeHtml(footerText) + '</span>' +
        (footNumber ? '<span class="page-num"></span>' : '') + '</footer>'
      : '';

    const katexCss = hasMath ? await loadKatexCss() : '';

    const metaTags = [
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width, initial-scale=1">',
      '<meta name="generator" content="Ultra Formatter">',
      '<meta name="color-scheme" content="' + (palette.dark ? 'dark' : 'light') + '">',
      description ? '<meta name="description" content="' + escapeHtml(description) + '">' : '',
      author ? '<meta name="author" content="' + escapeHtml(author) + '">' : '',
      '<title>' + escapeHtml(title) + '</title>'
    ].filter(Boolean).join('\n  ');

    return `<!doctype html>
<html lang="en">
<head>
  ${metaTags}
  <style>
${katexCss}
  </style>
  <style>
${docCss}
  </style>
  <style>
${shell}
  </style>
  <style>
/* print defaults: keep the authored page size */
@page { size: ${page.width}mm ${page.height}mm; margin: 0; }
  </style>
</head>
<body>
  <div class="export-bar">
    <div class="export-brand">
      <span class="mark">U</span>
      <span>Ultra Formatter <small>· ${escapeHtml(theme.label)}</small></span>
    </div>
    <div class="export-actions">
      <button type="button" id="ultra-print" class="primary">Print / Save PDF</button>
    </div>
  </div>

  <main class="pages" id="ultra-pages"></main>

  <template id="ultra-source">
${html}
  </template>

  <div class="export-note">Made with Ultra Formatter</div>

  <script>
${runtimeScript(page, { theme: theme.id, align: meta.align, __chrome: headChrome, __footer: footChrome })}
  </script>
</body>
</html>
`;
  }

  function sanitizeFilename(name) {
    return String(name || 'Report')
      .replace(/[\\/:*?"<>|]+/g, '-')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 80) || 'Report';
  }

  global.UltraExport = {
    build,
    sanitizeFilename,
    loadKatexCss
  };
})(typeof window !== 'undefined' ? window : globalThis);
