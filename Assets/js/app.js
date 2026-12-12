/*
 * Ultra Formatter — application.
 * No framework, no build step: DOM, a textarea and the parser.
 */
(function () {
  'use strict';

  // ---------------------------------------------------------------- helpers

  const $ = (selector, root) => (root || document).querySelector(selector);
  const $$ = (selector, root) => Array.from((root || document).querySelectorAll(selector));

  const TRANSPARENT = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
  const FRONT_MATTER_LINE = 22.36;
  const MOBILE_QUERY = window.matchMedia('(max-width: 960px)');

  function isMobile() {
    return MOBILE_QUERY.matches;
  }

  function uid(prefix) {
    return (prefix || 'd') + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function debounce(fn, wait) {
    let timer = null;
    return function () {
      const args = arguments;
      const context = this;
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(context, args), wait);
    };
  }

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

  function relativeTime(timestamp) {
    if (!timestamp) return 'now';
    const diff = Date.now() - timestamp;
    if (diff < 60000) return 'just now';
    if (diff < 3600000) return Math.floor(diff / 60000) + ' min ago';
    if (diff < 86400000) return Math.floor(diff / 3600000) + ' h ago';
    const days = Math.floor(diff / 86400000);
    if (days === 1) return 'yesterday';
    if (days < 7) return days + ' days ago';
    return new Date(timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  }

  function dirname(path) {
    if (!path) return '';
    const index = Math.max(path.lastIndexOf('\\'), path.lastIndexOf('/'));
    return index > 0 ? path.slice(0, index) : '';
  }

  function applyPatch(meta, patch, remove) {
    const next = Object.assign({}, meta);
    if (patch) {
      for (const key of Object.keys(patch)) {
        const value = patch[key];
        if (value == null || value === '') delete next[key];
        else next[key] = value;
      }
    }
    (remove || []).forEach((key) => delete next[key]);
    return next;
  }

  function serializeMetaLine(key, value) {
    const text = String(value).replace(/\r?\n/g, ' ').trim();
    let encoded;
    if (typeof value === 'boolean') {
      encoded = value ? 'true' : 'false';
    } else if (/^-?\d+(?:\.\d+)?$/.test(text)) {
      encoded = text;
    } else if (/^[A-Za-z0-9\u00C0-\uFFFF]/.test(text) && !/[:#\[\]{}|>&*!%@`"\n]/.test(text)) {
      encoded = text;
    } else if (!text.includes('"')) {
      encoded = '"' + text + '"';
    } else if (!text.includes("'")) {
      encoded = "'" + text + "'";
    } else {
      encoded = text;
    }
    return key + ': ' + encoded;
  }

  function serializeMeta(meta) {
    const keys = Object.keys(meta).filter((key) => {
      const value = meta[key];
      return value != null && String(value).trim() !== '';
    });

    if (!keys.length) return '';

    const lines = keys.map((key) => serializeMetaLine(key, meta[key]));
    return '---\n' + lines.join('\n') + '\n---\n\n';
  }

  // Patch the front matter in place so comments, blank lines and key order
  // survive design changes. Only keys named in patch/remove are rewritten.
  function writeFrontMatter(source, patch, remove) {
    const text = String(source == null ? '' : source);
    const match = /^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(text);
    const parsed = UltraParser.parseFrontMatter(text);
    const meta = applyPatch(parsed.meta || {}, patch, remove);
    const keys = Object.keys(meta).filter((key) => {
      const value = meta[key];
      return value != null && String(value).trim() !== '';
    });

    let inner = '';
    if (keys.length) {
      const wanted = new Set(keys);
      const seen = new Set();
      const lines = [];
      if (match) {
        for (const line of match[1].split(/\r?\n/)) {
          if (!line.trim() || /^\s*#/.test(line)) {
            lines.push(line);
            continue;
          }
          const kv = /^([A-Za-z0-9_-]+)\s*:\s*(.*)$/.exec(line);
          if (!kv) {
            lines.push(line);
            continue;
          }
          const key = kv[1].toLowerCase().replace(/-/g, '_');
          if (!wanted.has(key)) continue;
          lines.push(serializeMetaLine(key, meta[key]));
          seen.add(key);
        }
      }
      for (const key of keys) {
        if (!seen.has(key)) lines.push(serializeMetaLine(key, meta[key]));
      }
      while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
      inner = lines.join('\n');
    }

    const body = String(match ? text.slice(match[0].length) : text).replace(/^\n+/, '');
    const front = inner ? '---\n' + inner + '\n---\n\n' : '';
    return front + body;
  }

  function metaFromSource(source) {
    return UltraParser.parseFrontMatter(source).meta || {};
  }

  function frontMatterOffset(source) {
    const text = String(source || '');
    if (!/^---[ \t]*\r?\n/.test(text)) return 0;
    const lines = text.split('\n');
    for (let i = 1; i < lines.length; i++) {
      if (/^---[ \t]*$/.test(lines[i])) return i + 1;
    }
    return 0;
  }

  function sourceWithoutFrontMatter(source) {
    return UltraParser.parseFrontMatter(source).body || '';
  }

  // ---------------------------------------------------------------- bridge

  const Native = (() => {
    const webview = window.chrome && window.chrome.webview;
    const demo = !webview;
    const pending = new Map();
    let sequence = 0;

    if (webview) {
      webview.addEventListener('message', (event) => {
        const message = event.data;
        if (!message || typeof message !== 'object') return;

        if (message.type === 'reply') {
          const entry = pending.get(message.rid);
          if (!entry) return;
          pending.delete(message.rid);
          clearTimeout(entry.timer);
          if (message.error) entry.reject(new Error(message.error));
          else entry.resolve(message);
          return;
        }

        if (message.type === 'prepare-close') {
          Promise.resolve()
            .then(() => Save.flush())
            .catch(() => {})
            .then(() => {
              try {
                webview.postMessage({ type: 'close-ready' });
              } catch (error) {
                // The host closes on its own timeout.
              }
            });
        }
      });
    }

    function demoRequest(type, payload) {
      return new Promise((resolve) => {
        switch (type) {
          case 'load-state':
            resolve({ state: localStorage.getItem('ultra-state') });
            break;
          case 'save-state':
            localStorage.setItem('ultra-state', payload.state || '{}');
            resolve({ saved: true });
            break;
          case 'app-info':
            resolve({ version: '1.0.0', dataDir: 'Browser preview', webViewVersion: navigator.userAgent, dev: true });
            break;
          case 'copy-text':
            if (navigator.clipboard && navigator.clipboard.writeText) {
              navigator.clipboard.writeText(payload.text || '').catch(() => {});
            }
            resolve({ copied: true });
            break;
          case 'open-external':
            window.open(payload.url, '_blank', 'noopener');
            resolve({ opened: true });
            break;
          case 'open-source': {
            const input = document.createElement('input');
            input.type = 'file';
            input.accept = '.md,.txt,.markdown';
            input.onchange = () => {
              const file = input.files && input.files[0];
              if (!file) return resolve({ canceled: true });
              const reader = new FileReader();
              reader.onload = () => resolve({ path: file.name, name: file.name, content: String(reader.result) });
              reader.readAsText(file);
            };
            input.click();
            break;
          }
          case 'save-source': {
            const blob = new Blob([payload.content || ''], { type: 'text/markdown' });
            const link = document.createElement('a');
            link.href = URL.createObjectURL(blob);
            link.download = (payload.suggestedName || 'Report') + '.md';
            link.click();
            setTimeout(() => URL.revokeObjectURL(link.href), 4000);
            resolve({ path: link.download, name: link.download });
            break;
          }
          case 'save-html': {
            const blob = new Blob([payload.html || ''], { type: 'text/html' });
            const link = document.createElement('a');
            link.href = URL.createObjectURL(blob);
            link.download = (payload.suggestedName || 'Report') + '.html';
            link.click();
            setTimeout(() => URL.revokeObjectURL(link.href), 4000);
            resolve({ path: link.download, name: link.download });
            break;
          }
          case 'save-pdf': {
            const blob = new Blob([payload.html || ''], { type: 'text/html' });
            const url = URL.createObjectURL(blob);
            window.open(url, '_blank', 'noopener');
            resolve({ path: 'demo-print.html', name: 'demo-print.html' });
            break;
          }
          case 'import-image': {
            const input = document.createElement('input');
            input.type = 'file';
            input.accept = 'image/*';
            input.onchange = () => {
              const file = input.files && input.files[0];
              if (!file) return resolve({ canceled: true });
              const reader = new FileReader();
              reader.onload = () => {
                const image = new Image();
                image.onload = () => resolve({
                  id: 'demo' + Date.now().toString(16),
                  dataUrl: String(reader.result),
                  name: file.name.replace(/\.[^.]+$/, ''),
                  width: image.naturalWidth,
                  height: image.naturalHeight,
                  size: file.size
                });
                image.onerror = () => resolve({ canceled: true });
                image.src = String(reader.result);
              };
              reader.readAsDataURL(file);
            };
            input.click();
            break;
          }
          case 'load-attachments':
            resolve({ attachments: {} });
            break;
          case 'prune-attachments':
            resolve({ pruned: true });
            break;
          case 'set-title':
            document.title = (payload.title || 'Ultra Formatter') + ' — Ultra Formatter';
            resolve({ ok: true });
            break;
          case 'quit':
            resolve({ ok: true });
            break;
          default:
            resolve({});
            break;
        }
      });
    }

    function request(type, payload, timeout) {
      if (demo) return demoRequest(type, payload || {});
      const rid = ++sequence;
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          pending.delete(rid);
          reject(new Error('The app did not respond in time.'));
        }, timeout || 30000);
        pending.set(rid, { resolve, reject, timer });
        try {
          webview.postMessage(Object.assign({ type, rid }, payload || {}));
        } catch (error) {
          clearTimeout(timer);
          pending.delete(rid);
          reject(error);
        }
      });
    }

    return { request, demo };
  })();

  // ---------------------------------------------------------------- state

  const state = {
    version: 1,
    docs: [],
    activeId: '',
    ui: {
      view: 'split',
      desktopView: 'split',
      sidebarTab: 'docs',
      inspector: false,
      zoom: 1,
      split: 40
    }
  };

  let editor;
  let previewDoc;
  let paper;
  let previewScroll;
  let gutter;
  let workspace;
  let inspector;
  let findBar;

  let lastRender = { html: '', meta: {}, headings: [], words: 0, toc: '' };
  let docCssSignature = '';
  let attachments = new Map();
  let loadingAttachments = new Set();
  let dirty = false;
  let renderTimer = null;
  let saveTimer = null;
  let titleTimer = null;
  let previewZoom = 1;
  let pendingConfirm = null;
  let currentView = 'split';

  const docStyle = document.createElement('style');
  docStyle.id = 'docStyle';
  document.head.appendChild(docStyle);

  // ---------------------------------------------------------------- documents

  const Docs = {
    active() {
      return state.docs.find((doc) => doc.id === state.activeId) || state.docs[0];
    },

    create(source, options) {
      options = options || {};
      const doc = {
        id: uid(),
        content: source || '',
        path: options.path || '',
        saved: options.path ? (source || '') : '',
        created: Date.now(),
        updated: Date.now()
      };
      state.docs.unshift(doc);
      state.activeId = doc.id;
      return doc;
    },

    touch() {
      const doc = this.active();
      if (doc) doc.updated = Date.now();
    },

    title(doc) {
      doc = doc || this.active();
      if (!doc) return 'Untitled';
      const meta = metaFromSource(doc.content);
      if (meta.title && String(meta.title).trim()) return String(meta.title).trim();
      const body = sourceWithoutFrontMatter(doc.content);
      const markdownHeading = /^ {0,3}#{1,6}[ \t]+(.+)$/m.exec(body);
      const simpleHeading = /^ {0,3}(?:h[1-6]|chapter|section|subsection)[ \t]*:[ \t]+(.+)$/m.exec(body);
      let match = null;
      if (markdownHeading && (!simpleHeading || markdownHeading.index <= simpleHeading.index)) {
        match = markdownHeading[1].replace(/\s+#+\s*$/, '');
      } else if (simpleHeading) {
        match = simpleHeading[1];
      }
      if (match != null) return UltraParser.stripInline(match).slice(0, 100) || 'Untitled';
      return doc.path ? doc.path.split(/[\\/]/).pop().replace(/\.(md|txt)$/i, '') : 'Untitled';
    },

    remove(id) {
      const index = state.docs.findIndex((doc) => doc.id === id);
      if (index < 0) return;
      const wasActive = state.activeId === id;
      state.docs.splice(index, 1);
      if (!state.docs.length) {
        const doc = this.create('');
        state.activeId = doc.id;
      } else if (wasActive) {
        state.activeId = state.docs[Math.min(index, state.docs.length - 1)].id;
      }
      UI.renderDocs();
      Editor.loadActive();
      Save.schedule();
    },

    duplicate(id) {
      const doc = state.docs.find((entry) => entry.id === id);
      if (!doc) return;
      const copy = this.create(doc.content);
      copy.path = '';
      copy.saved = '';
      UI.renderDocs();
      Editor.loadActive();
      Save.schedule();
      UI.toast('Duplicated “' + this.title(doc) + '”');
    }
  };

  // ---------------------------------------------------------------- save

  const Save = {
    schedule() {
      clearTimeout(saveTimer);
      saveTimer = setTimeout(() => this.flush(), 650);
    },

    flush() {
      clearTimeout(saveTimer);
      return Native.request('save-state', { state: JSON.stringify(state) }, 15000).catch(() => {});
    }
  };

  // ---------------------------------------------------------------- UI

  const UI = {
    toast(message, kind) {
      const host = $('#toasts');
      if (!host) return;
      const node = document.createElement('div');
      node.className = 'toast ' + (kind || '');
      node.innerHTML = '<span class="t-dot"></span><span>' + escapeHtml(message) + '</span>';
      host.appendChild(node);
      setTimeout(() => {
        node.classList.add('out');
        setTimeout(() => node.remove(), 220);
      }, 2800);
    },

    status(message, flash) {
      const el = $('#stMessage');
      if (!el) return;
      el.textContent = message;
      el.classList.toggle('flash', !!flash);
      if (flash) setTimeout(() => el.classList.remove('flash'), 1800);
    },

    renderDocs(filter) {
      const list = $('#docList');
      if (!list) return;
      if (filter === undefined) {
        const search = $('#docSearch');
        filter = search ? search.value : '';
      }
      const query = String(filter || '').toLowerCase().trim();
      const docs = state.docs.filter((doc) => !query || Docs.title(doc).toLowerCase().includes(query));
      list.innerHTML = '';

      if (!docs.length) {
        list.innerHTML = '<div class="side-empty">No documents match that search.</div>';
        $('#docCount').textContent = state.docs.length + (state.docs.length === 1 ? ' document' : ' documents');
        return;
      }

      for (const doc of docs) {
        const item = document.createElement('div');
        item.className = 'doc-item' + (doc.id === state.activeId ? ' active' : '');
        item.dataset.id = doc.id;
        const subtitle = doc.path ? doc.path.split(/[\\/]/).pop() : 'Local document';
        item.innerHTML =
          '<svg><use href="#i-doc"/></svg>' +
          '<div class="doc-item-main">' +
            '<div class="doc-item-title">' + escapeHtml(Docs.title(doc)) + '</div>' +
            '<div class="doc-item-meta">' + escapeHtml(relativeTime(doc.updated)) + ' · ' + escapeHtml(subtitle) + '</div>' +
          '</div>' +
          '<div class="doc-item-actions">' +
            '<button data-act="dup" title="Duplicate"><svg><use href="#i-copy"/></svg></button>' +
            '<button data-act="del" class="del" title="Delete"><svg><use href="#i-trash"/></svg></button>' +
          '</div>';
        list.appendChild(item);
      }

      $('#docCount').textContent = state.docs.length + (state.docs.length === 1 ? ' document' : ' documents');
    },

    renderThemes() {
      const grid = $('#themeGrid');
      if (!grid) return;
      grid.innerHTML = '';
      for (const theme of UltraDocStyle.list()) {
        const palette = UltraDocStyle.palette({ theme: theme.id });
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'theme-card';
        card.dataset.theme = theme.id;
        card.innerHTML =
          '<div class="theme-prev" style="background:' + palette.bg + ';color:' + palette.fg + '">' +
            '<i style="background:' + theme.accent + '"></i><i></i><i></i>' +
          '</div><b>' + escapeHtml(theme.label) + '</b>';
        card.addEventListener('click', () => Design.setTheme(theme.id));
        grid.appendChild(card);
      }
    },

    renderSwatches() {
      const host = $('#accentSwatches');
      if (!host) return;
      const colors = ['#6d4aff', '#2563eb', '#0e7490', '#059669', '#d97706', '#e11d48', '#7c3aed', '#475569'];
      host.innerHTML = '';
      for (const color of colors) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'swatch';
        button.dataset.color = color;
        button.style.background = color;
        button.title = color;
        button.addEventListener('click', () => Design.setAccent(color));
        host.appendChild(button);
      }
    },

    renderSnippets(filter) {
      const host = $('#snippetGroups');
      if (!host) return;
      const query = String(filter || '').toLowerCase().trim();
      host.innerHTML = '';

      for (const group of UltraContent.SNIPPETS) {
        const items = group.items.filter((item) =>
          !query || item.label.toLowerCase().includes(query) || group.group.toLowerCase().includes(query));
        if (!items.length) continue;

        const section = document.createElement('div');
        section.className = 'snippet-group';
        section.innerHTML = '<h4>' + escapeHtml(group.group) + '</h4>';
        const grid = document.createElement('div');
        grid.className = 'snippet-grid';

        for (const item of items) {
          const chip = document.createElement('button');
          chip.type = 'button';
          chip.className = 'snippet-chip';
          chip.textContent = item.label;
          chip.addEventListener('click', () => {
            Editor.insertSnippet(item);
            if (isMobile()) {
              UI.setSidebar(false);
              UI.setView('editor');
            }
          });
          grid.appendChild(chip);
        }

        section.appendChild(grid);
        host.appendChild(section);
      }

      if (!host.children.length) {
        host.innerHTML = '<div class="side-empty">Nothing matches that search.</div>';
      }
    },

    renderHelp() {
      const host = $('#helpBody');
      if (!host) return;
      host.innerHTML = '';
      for (const group of UltraContent.HELP) {
        const section = document.createElement('section');
        section.className = 'help-group';
        section.innerHTML = '<h3>' + escapeHtml(group.title) + '</h3>';
        const rows = document.createElement('div');
        rows.className = 'help-rows';
        for (const [syntax, description] of group.rows) {
          const row = document.createElement('div');
          row.className = 'help-row';
          row.innerHTML = '<code>' + escapeHtml(syntax.replace(/\\n/g, ' ↵ ')) + '</code><span>' + escapeHtml(description) + '</span>';
          rows.appendChild(row);
        }
        section.appendChild(rows);
        host.appendChild(section);
      }
    },

    renderTemplates() {
      const host = $('#templateGrid');
      if (!host) return;
      host.innerHTML = '';

      const writing = new Set(['meeting', 'letter', 'article', 'chapter', 'resume']);
      const order = ['Work', 'Writing', 'Everyday', 'Reference'];
      const buckets = new Map();
      for (const template of UltraContent.TEMPLATES) {
        const category = template.category || (writing.has(template.id) ? 'Writing' : 'Work');
        if (!buckets.has(category)) buckets.set(category, []);
        buckets.get(category).push(template);
      }

      const categories = order.filter((category) => buckets.has(category))
        .concat(Array.from(buckets.keys()).filter((category) => !order.includes(category)));

      for (const category of categories) {
        const section = document.createElement('section');
        section.className = 'template-group';
        section.innerHTML = '<h4>' + escapeHtml(category) + '</h4>';
        const grid = document.createElement('div');
        grid.className = 'template-grid';

        for (const template of buckets.get(category)) {
          const card = document.createElement('button');
          card.type = 'button';
          card.className = 'template-card';
          card.innerHTML =
            '<svg class="t-ico"><use href="#' + template.icon + '"/></svg>' +
            '<b>' + escapeHtml(template.name) + '</b>' +
            '<small>' + escapeHtml(template.description) + '</small>';
          card.addEventListener('click', () => {
            const doc = Docs.create(template.source);
            state.activeId = doc.id;
            UI.closeModals();
            UI.renderDocs();
            Editor.loadActive();
            Save.schedule();
            if (isMobile()) {
              UI.setSidebar(false);
              UI.setView('editor');
            }
            UI.toast('Created “' + template.name + '”');
          });
          grid.appendChild(card);
        }

        section.appendChild(grid);
        host.appendChild(section);
      }
    },

    renderOutline(headings) {
      const host = $('#outlineList');
      if (!host) return;
      const items = (headings || []).filter((heading) => !heading.noToc);
      if (!items.length) {
        host.innerHTML = '<div class="side-empty">Add headings with # or section: to build an outline.</div>';
        return;
      }
      host.innerHTML = '';
      items.forEach((heading) => {
        const row = document.createElement('button');
        row.type = 'button';
        row.className = 'outline-item l' + heading.level;
        row.innerHTML = (heading.number ? '<span class="num">' + escapeHtml(heading.number) + '.</span>' : '') +
          '<span>' + escapeHtml(heading.text || heading.label) + '</span>';
        row.addEventListener('click', () => {
          if (isMobile()) {
            UI.setSidebar(false);
            UI.setView('editor');
          }
          Editor.jumpToHeading(heading);
        });
        host.appendChild(row);
      });
    },

    openModal(id) {
      const modal = $('#' + id);
      if (!modal) return;
      modal.hidden = false;
    },

    closeModals() {
      $$('.modal').forEach((modal) => { modal.hidden = true; });
      pendingConfirm = null;
    },

    confirm(title, text, action) {
      $('#confirmTitle').textContent = title;
      $('#confirmText').textContent = text;
      pendingConfirm = action;
      this.openModal('confirmModal');
    },

    setView(view) {
      if (isMobile() && view === 'split') view = 'editor';
      currentView = view;
      workspace.classList.remove('view-editor', 'view-split', 'view-preview');
      workspace.classList.add('view-' + view);
      document.body.classList.remove('view-editor', 'view-split', 'view-preview');
      document.body.classList.add('view-' + view);
      $$('#viewSwitch button').forEach((button) => button.classList.toggle('on', button.dataset.view === view));
      state.ui.view = view;
      // Keep the desktop choice separate so a mobile session never overwrites
      // the split/editor/preview preference used by the Windows app.
      if (!isMobile()) state.ui.desktopView = view;
      this.updateMobileNav();
      Save.schedule();
    },

    setSidebar(open, tab) {
      if (isMobile() && open) {
        this.setInspector(false);
        closeMenus();
      }
      if (tab) {
        $$('.side-tabs button').forEach((button) => button.classList.toggle('on', button.dataset.tab === tab));
        $$('.side-panel').forEach((panel) => { panel.hidden = panel.dataset.panel !== tab; });
        state.ui.sidebarTab = tab;
      }
      $('#sidebar').classList.toggle('collapsed', !open);
      state.ui.sidebar = open;
      const backdrop = $('#drawerBackdrop');
      if (backdrop) backdrop.hidden = !(isMobile() && open);
      this.updateMobileNav();
      Save.schedule();
    },

    setSidebarTab(tab) {
      this.setSidebar(true, tab);
    },

    setInspector(open) {
      if (isMobile() && open) {
        this.setSidebar(false);
        closeMenus();
      }
      inspector.hidden = !open;
      $('#btnDesign').classList.toggle('active', open);
      state.ui.inspector = open;
      if (open) Design.sync();
      this.updateMobileNav();
      Save.schedule();
    },

    updateMobileNav() {
      $$('#mobileNav [data-mobile-nav]').forEach((button) => {
        const key = button.dataset.mobileNav;
        const on = (key === 'editor' && currentView === 'editor') ||
          (key === 'preview' && currentView === 'preview') ||
          (key === 'docs' && !!state.ui.sidebar) ||
          (key === 'design' && !!state.ui.inspector);
        button.classList.toggle('on', on);
      });
    },

    // Used by the Android hardware/gesture back button. Returns true when the
    // app consumed the press, false when Android should leave the app.
    handleBack() {
      if ($$('.modal:not([hidden])').length) {
        this.closeModals();
        return true;
      }
      if (Find.isOpen()) {
        Find.close();
        return true;
      }
      if ($('.menu.open')) {
        closeMenus();
        return true;
      }
      if (state.ui.inspector) {
        this.setInspector(false);
        return true;
      }
      if (state.ui.sidebar) {
        this.setSidebar(false);
        return true;
      }
      if (currentView !== 'editor') {
        this.setView('editor');
        return true;
      }
      return false;
    },

    setZoom(value) {
      previewZoom = Math.max(0.7, Math.min(1.6, Math.round(value * 20) / 20));
      applyPaperScale();
      $('#stZoom').textContent = Math.round(previewZoom * 100) + '%';
      state.ui.zoom = previewZoom;
      Save.schedule();
    }
  };

  // ---------------------------------------------------------------- editor

  const Editor = {
    get value() { return editor.value; },
    set value(next) { editor.value = next; },

    selection() {
      return { start: editor.selectionStart, end: editor.selectionEnd };
    },

    replace(start, end, text, selectStart, selectEnd) {
      editor.focus();
      editor.setRangeText(text, start, end, 'end');
      if (typeof selectStart === 'number') {
        editor.setSelectionRange(selectStart, typeof selectEnd === 'number' ? selectEnd : selectStart);
      }
      this.changed();
    },

    changed() {
      const doc = Docs.active();
      if (doc) doc.content = editor.value;
      Mark.dirty();
      Render.schedule();
      Stats.schedule();
      Save.schedule();
      Gutter.sync();
    },

    wrap(prefix, suffix, sample) {
      const { start, end } = this.selection();
      const selected = editor.value.slice(start, end);
      if (selected) {
        this.replace(start, end, prefix + selected + suffix, start + prefix.length, end + prefix.length);
      } else {
        const text = sample || 'text';
        this.replace(start, end, prefix + text + suffix, start + prefix.length, start + prefix.length + text.length);
      }
    },

    prefixLines(prefix, options) {
      options = options || {};
      const value = editor.value;
      let start = value.lastIndexOf('\n', editor.selectionStart - 1) + 1;
      let end = value.indexOf('\n', editor.selectionEnd);
      if (end < 0) end = value.length;

      const block = value.slice(start, end);
      const lines = block.split('\n');
      const cleaned = lines.map((line) => line
        .replace(/^ {0,3}(?:#{1,6}[ \t]+|[-*+][ \t]+\[[ xX]\][ \t]+|[-*+][ \t]+|\d+[.)][ \t]+|>[ \t]?)/, ''));

      const allHave = lines.every((line, index) => {
        if (options.ordered) return /^\s*\d+[.)]\s+/.test(line);
        if (options.task) return /^\s*[-*+]\s+\[[ xX]\]\s+/.test(line);
        return line.trim() !== '' && line.indexOf(prefix) === 0;
      });

      let next;
      if (options.toggle !== false && allHave && !options.force) {
        next = cleaned;
      } else {
        let counter = options.start || 1;
        next = cleaned.map((line, index) => {
          if (!line.trim() && lines.length > 1) return line;
          if (options.ordered) {
            const formatted = (counter++) + '. ';
            return formatted + line;
          }
          if (options.task) return '- [ ] ' + line;
          return prefix + line;
        });
      }

      const replacement = next.join('\n');
      this.replace(start, end, replacement, start, start + replacement.length);
    },

    insertText(text, caretOverride) {
      const { start, end } = this.selection();
      const caret = typeof caretOverride === 'number' ? start + caretOverride : start + text.length;
      this.replace(start, end, text, caret, caret);
    },

    insertSnippet(item) {
      if (item.wrap) {
        const { start, end } = this.selection();
        const selected = editor.value.slice(start, end);
        if (selected) {
          this.wrap(item.wrap[0], item.wrap[1]);
        } else {
          this.wrap(item.wrap[0], item.wrap[1], item.sample || 'text');
        }
        return;
      }

      let text = item.insert || '';
      let caret = item.caret;
      // A pipe marks the caret only when the snippet did not provide an
      // explicit offset. Table snippets use pipes as content, so stripping
      // the first one would corrupt them.
      if (typeof caret !== 'number') {
        const caretToken = text.indexOf('|');
        if (caretToken >= 0) {
          text = text.slice(0, caretToken) + text.slice(caretToken + 1);
          caret = caretToken;
        }
      }
      this.insertText(text, caret);
    },

    jumpToHeading(heading) {
      const source = editor.value;
      const offset = frontMatterOffset(source);
      const line = Math.max(0, (heading.line || 0) + offset);
      const lines = source.split('\n');
      let index = 0;
      for (let i = 0; i < Math.min(line, lines.length); i++) index += lines[i].length + 1;
      editor.focus();
      editor.setSelectionRange(index, index);
      editor.scrollTop = Math.max(0, (line - 2) * FRONT_MATTER_LINE);
      Gutter.sync();

      const element = previewTarget(heading.id);
      if (element) scrollPreviewTo(element);
    },

    loadActive() {
      const doc = Docs.active();
      editor.value = doc ? doc.content : '';
      dirty = doc ? (!!doc.path && doc.saved !== doc.content) : false;
      editor.scrollTop = 0;
      editor.setSelectionRange(0, 0);
      Gutter.sync();
      Stats.update();
      Render.now();
      Design.sync();
      UI.renderOutline(lastRender.headings);
      Save.schedule();
    }
  };

  // ---------------------------------------------------------------- gutter & stats

  const Gutter = {
    count: 0,
    sync() {
      const lines = editor.value.split('\n').length;
      if (lines !== this.count) {
        this.count = lines;
        let text = '';
        for (let i = 1; i <= lines; i++) text += i + '\n';
        gutter.textContent = text;
      }
      gutter.scrollTop = editor.scrollTop;
    }
  };

  const Stats = {
    timer: null,
    schedule() {
      clearTimeout(this.timer);
      this.timer = setTimeout(() => {
        this.update();
        this.updateCursor();
      }, 140);
    },
    update() {
      const source = editor.value;
      const words = lastRender.words || 0;
      $('#stWords').textContent = words + (words === 1 ? ' word' : ' words');
      $('#stChars').textContent = source.length.toLocaleString() + ' characters';
      const minutes = Math.max(1, Math.ceil(words / 220));
      $('#stRead').textContent = (words ? minutes : 0) + ' min read';
    },
    updateCursor() {
      const index = editor.selectionStart;
      const before = editor.value.slice(0, index);
      const line = before.split('\n').length;
      const column = index - before.lastIndexOf('\n');
      $('#stCursor').textContent = 'Ln ' + line + ', Col ' + column;
    }
  };

  // ---------------------------------------------------------------- mark & title

  const Mark = {
    timer: null,
    dirty() {
      const doc = Docs.active();
      if (!doc) return;
      if (!dirty) {
        dirty = true;
        this.syncTitle();
      }
      clearTimeout(this.timer);
      this.timer = setTimeout(() => {
        doc.updated = Date.now();
        UI.renderDocs($('#docSearch').value);
      }, 900);
    },
    syncTitle() {
      clearTimeout(titleTimer);
      titleTimer = setTimeout(() => {
        const doc = Docs.active();
        if (!doc) return;
        const title = Docs.title(doc);
        $('#docTitleLabel').textContent = title;
        $('#editorMeta').textContent = doc.path ? doc.path.split(/[\\/]/).pop() : 'Markdown';
        Native.request('set-title', { title, dirty }, 8000).catch(() => {});
      }, 120);
    }
  };

  // ---------------------------------------------------------------- render

  const Render = {
    schedule() {
      clearTimeout(renderTimer);
      renderTimer = setTimeout(() => this.now(), 90);
    },

    now() {
      if (!editor) return;
      const source = editor.value;
      const doc = Docs.active();

      let result;
      try {
        result = UltraParser.render(source, {
          resolveImage: (src) => Images.resolve(src)
        });
      } catch (error) {
        console.error(error);
        UI.status('Render error: ' + error.message);
        return;
      }

      lastRender = result;
      const meta = result.meta || {};
      const theme = UltraDocStyle.getTheme(meta.theme) || UltraDocStyle.getTheme('report');
      const palette = UltraDocStyle.palette(meta);

      const signature = JSON.stringify({
        theme: theme.id,
        accent: meta.accent || '',
        font: meta.font || '',
        headingFont: meta.heading_font || '',
        codeFont: meta.code_font || '',
        size: meta.font_size || '',
        line: meta.line_height || '',
        margin: meta.page_margin || '',
        page: meta.page_size || '',
        orientation: UltraDocStyle.pageMeta(meta).orientation,
        align: meta.align || ''
      });

      if (signature !== docCssSignature) {
        docCssSignature = signature;
        docStyle.textContent = UltraDocStyle.build(meta);
      }

      const alignClass = ['left', 'center', 'right', 'justify'].includes(String(meta.align || '').toLowerCase())
        ? ' doc-align-' + String(meta.align).toLowerCase()
        : '';
      previewDoc.className = 'ultra-doc theme-' + theme.id + alignClass;
      previewDoc.innerHTML = result.html;

      const page = UltraDocStyle.pageMeta(meta);
      paper.style.background = palette.dark ? palette.bg : '#ffffff';
      applyPaperScale(page);

      $('#previewThemeLabel').textContent = theme.label;
      $('#docTitleLabel').textContent = Docs.title(doc);
      Mark.syncTitle();
      Stats.update();
      UI.renderOutline(result.headings);

      if (inspector && !inspector.contains(document.activeElement)) Design.sync(meta);
      Images.collect(source);

      if (doc) {
        doc.meta = meta;
      }
    }
  };

  // ---------------------------------------------------------------- images

  const Images = {
    resolve(src) {
      const match = /^attachment:([a-f0-9]{8,64})$/i.exec(String(src || '').trim());
      if (!match) return src;
      const id = match[1].toLowerCase();
      return attachments.get(id) || TRANSPARENT;
    },

    collect(source) {
      const ids = new Set();
      const regex = /attachment:([a-f0-9]{8,64})/gi;
      let match;
      while ((match = regex.exec(source))) ids.add(match[1].toLowerCase());
      const missing = Array.from(ids).filter((id) => !attachments.has(id) && !loadingAttachments.has(id));
      if (!missing.length) return;
      this.load(missing);
    },

    async load(ids) {
      ids.forEach((id) => loadingAttachments.add(id));
      try {
        const response = await Native.request('load-attachments', { ids }, 20000);
        const map = response.attachments || {};
        let loaded = false;
        for (const id of Object.keys(map)) {
          if (map[id]) {
            attachments.set(id.toLowerCase(), map[id]);
            loaded = true;
          }
        }
        if (loaded) Render.now();
      } catch (error) {
        // Missing attachments render as empty frames.
      } finally {
        ids.forEach((id) => loadingAttachments.delete(id));
      }
    },

    async pick() {
      const doc = Docs.active();
      try {
        const response = await Native.request('import-image', {
          initialDir: doc && doc.path ? dirname(doc.path) : ''
        }, 70000);
        if (!response || response.canceled) return;
        attachments.set(String(response.id).toLowerCase(), response.dataUrl);
        const name = response.name || 'Image';
        Editor.insertText('\n\n![' + name + '](attachment:' + response.id + ')\n\n');
        UI.toast('Image added');
      } catch (error) {
        UI.toast(error.message || 'Could not add that image', 'error');
      }
    },

    async fromFile(file) {
      if (!file || !/^image\//.test(file.type)) return;
      if (file.size > 48 * 1024 * 1024) {
        UI.toast('That image is larger than 48 MB', 'error');
        return;
      }
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      try {
        const response = await Native.request('import-image', {
          dataUrl,
          name: file.name || 'image.png'
        }, 70000);
        if (!response || response.canceled) return;
        attachments.set(String(response.id).toLowerCase(), response.dataUrl);
        Editor.insertText('\n\n![' + (response.name || 'Image') + '](attachment:' + response.id + ')\n\n');
        UI.toast('Image added');
      } catch (error) {
        UI.toast(error.message || 'Could not add that image', 'error');
      }
    },

    prune() {
      const keep = [];
      const regex = /attachment:([a-f0-9]{8,64})/gi;
      for (const doc of state.docs) {
        let match;
        while ((match = regex.exec(doc.content))) keep.push(match[1].toLowerCase());
      }
      Native.request('prune-attachments', { keep: Array.from(new Set(keep)) }, 12000).catch(() => {});
    }
  };

  // ---------------------------------------------------------------- paper scale

  // Scroll the preview pane to a rendered element without touching the app
  // shell. scrollIntoView() also scrolls the window when the page overflows the
  // viewport, which shifts the whole UI and leaves a dead band below the status
  // bar that cannot be dismissed.
  function scrollPreviewTo(element) {
    if (!element || !previewScroll || !previewDoc || !previewDoc.contains(element)) return;
    const host = previewScroll.getBoundingClientRect();
    const rect = element.getBoundingClientRect();
    previewScroll.scrollTo({
      top: Math.max(0, previewScroll.scrollTop + rect.top - host.top - 12),
      behavior: 'smooth'
    });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }

  // Ids exist on the page and in the app shell. Scope lookups to the rendered
  // document so a heading called "editor" cannot resolve to the textarea.
  function previewTarget(id) {
    if (!id || !previewDoc) return null;
    const target = document.getElementById(id);
    if (target && previewDoc.contains(target)) return target;
    const all = previewDoc.querySelectorAll('[id]');
    for (let i = 0; i < all.length; i++) {
      if (all[i].id === id) return all[i];
    }
    return null;
  }

  // The preview shows a real page: A4/Letter sized, scaled down to fit the
  // pane instead of being reflowed into a narrow column. User zoom multiplies
  // that fit scale, so 100% always means "the whole page is visible".
  function applyPaperScale(pageMeta) {
    if (!paper || !previewScroll) return;
    if (isMobile()) {
      paper.style.width = '100%';
      paper.style.maxWidth = '100%';
      paper.style.zoom = '1';
      return;
    }
    const page = pageMeta || UltraDocStyle.pageMeta((lastRender && lastRender.meta) || {});
    const pageWidth = page.widthPx || 794;
    const available = Math.max(0, previewScroll.clientWidth - 64);
    const fit = available > 0 ? Math.min(1, available / pageWidth) : 1;
    const scale = Math.max(0.3, Math.min(1.8, fit * previewZoom));
    paper.style.width = pageWidth + 'px';
    paper.style.maxWidth = 'none';
    paper.style.zoom = String(Number(scale.toFixed(4)));
  }

  // ---------------------------------------------------------------- design

  const Design = {
    meta() {
      return metaFromSource(editor.value);
    },

    themeDefaults(meta) {
      const theme = UltraDocStyle.getTheme((meta || {}).theme) || UltraDocStyle.getTheme('report');
      return { theme, baseSize: theme.baseSize || 16 };
    },

    populateFonts() {
      const options = UltraDocStyle.fontOptions || {};
      const fill = (selector, list) => {
        const select = $(selector);
        if (!select || !list) return;
        const current = select.value;
        select.innerHTML = list.map((item) =>
          '<option value="' + escapeHtml(item.value) + '">' + escapeHtml(item.label) + '</option>'
        ).join('');
        if (current) select.value = current;
      };
      fill('#bodyFontSelect', options.body);
      fill('#headingFontSelect', options.heading);
      fill('#codeFontSelect', options.code);
    },

    sync(meta) {
      if (!inspector) return;
      meta = meta || this.meta();
      const { theme, baseSize } = this.themeDefaults(meta);
      const accent = meta.accent || theme.accent;

      $$('.theme-card').forEach((card) => card.classList.toggle('on', card.dataset.theme === theme.id));
      $$('#accentSwatches .swatch').forEach((swatch) => swatch.classList.toggle('on', swatch.dataset.color.toLowerCase() === String(accent).toLowerCase()));
      const picker = $('#accentPick');
      if (picker && /^#[0-9a-f]{6}$/i.test(accent)) picker.value = accent;

      const setValue = (selector, value) => {
        const input = $(selector);
        if (input && document.activeElement !== input) input.value = value == null ? '' : value;
      };

      setValue('#metaTitle', meta.title || '');
      setValue('#metaSubtitle', meta.subtitle || '');
      setValue('#metaAuthor', meta.author || '');
      setValue('#metaDate', meta.date || '');
      setValue('#metaHeader', meta.header || '');
      setValue('#metaFooter', meta.footer || '');
      setValue('#bodyFontSelect', meta.font || 'theme');
      setValue('#headingFontSelect', meta.heading_font || 'theme');
      setValue('#codeFontSelect', meta.code_font || 'theme');

      const fontSize = Math.max(10, Math.min(32, Math.round(parseFloat(meta.font_size) || baseSize)));
      const lineHeight = Math.max(1.3, Math.min(2.1, parseFloat(meta.line_height) || 1.7));
      const margin = Math.max(28, Math.min(110, Math.round(parseFloat(meta.page_margin) || 64)));

      const fontInput = $('#fontSize');
      if (fontInput && document.activeElement !== fontInput) fontInput.value = fontSize;
      const lineInput = $('#lineHeight');
      if (lineInput && document.activeElement !== lineInput) lineInput.value = lineHeight;
      const marginInput = $('#pageMargin');
      if (marginInput && document.activeElement !== marginInput) marginInput.value = margin;

      $('#fontSizeVal').textContent = fontSize;
      $('#lineHeightVal').textContent = lineHeight.toFixed(2);
      $('#pageMarginVal').textContent = margin;

      const pageSize = UltraDocStyle.pageMeta(meta).key;
      const pageSelect = $('#pageSizeSelect');
      if (pageSelect && document.activeElement !== pageSelect) pageSelect.value = pageSize;
      const orientation = UltraDocStyle.pageMeta(meta).landscape ? 'landscape' : 'portrait';
      $$('#orientationRow button').forEach((button) => button.classList.toggle('on', button.dataset.orient === orientation));

      const align = ['left', 'center', 'right', 'justify'].includes(String(meta.align || '').toLowerCase())
        ? String(meta.align).toLowerCase()
        : 'left';
      $$('#bodyAlignRow button').forEach((button) => button.classList.toggle('on', button.dataset.align === align));

      $('#optTitleBlock').checked = truthy(meta.title_block, true);
      $('#optCover').checked = truthy(meta.cover, false);
      $('#optToc').checked = truthy(meta.toc, false);
      $('#optNumbering').checked = truthy(meta.numbering, false);
      $('#optBreaks').checked = truthy(meta.breaks, true);
      $('#optPageNumbers').checked = truthy(meta.page_numbers, true);
    },

    write(patch, remove) {
      const next = writeFrontMatter(editor.value, patch, remove);
      if (next === editor.value) return;

      const scroll = editor.scrollTop;
      const selection = editor.selectionStart;
      editor.value = next;
      editor.scrollTop = scroll;
      const end = Math.min(selection, next.length);
      editor.setSelectionRange(end, end);
      Editor.changed();
      UI.renderDocs($('#docSearch').value);
    },

    setTheme(id) {
      this.write({ theme: id });
      this.sync();
      UI.status('Theme: ' + (UltraDocStyle.getTheme(id) || {}).label, true);
    },

    setAccent(color) {
      if (!/^#[0-9a-f]{6}$/i.test(color)) return;
      this.write({ accent: color });
      this.sync();
    },

    setFontSize(value) {
      const meta = this.meta();
      const { baseSize } = this.themeDefaults(meta);
      let next;
      if (value === 'reset' || value == null) next = baseSize;
      else next = Math.max(10, Math.min(32, Math.round(Number(value) || baseSize)));
      this.write({ font_size: next });
      this.sync();
      UI.status('Body size: ' + next + 'px', true);
    },

    adjustFontSize(delta) {
      const meta = this.meta();
      const { baseSize } = this.themeDefaults(meta);
      const current = Math.round(parseFloat(meta.font_size) || baseSize);
      this.setFontSize(current + delta);
    },

    reset() {
      this.write(null, [
        'theme', 'accent', 'font', 'heading_font', 'code_font',
        'font_size', 'line_height', 'page_margin',
        'page_size', 'orientation', 'landscape', 'align', 'page_numbers',
        'header', 'footer', 'cover', 'toc', 'numbering', 'breaks',
        'title_block', 'toc_depth', 'toc_title'
      ]);
      this.sync();
      UI.toast('Design reset to defaults');
    },

    applyToAll() {
      const meta = this.meta();
      const patch = {};
      if (meta.theme) patch.theme = meta.theme;
      if (meta.accent) patch.accent = meta.accent;
      if (meta.font) patch.font = meta.font;
      if (meta.heading_font) patch.heading_font = meta.heading_font;
      if (meta.code_font) patch.code_font = meta.code_font;
      if (meta.font_size) patch.font_size = meta.font_size;
      if (meta.line_height) patch.line_height = meta.line_height;
      if (meta.page_margin) patch.page_margin = meta.page_margin;
      if (meta.page_size) patch.page_size = meta.page_size;
      if (meta.orientation) patch.orientation = meta.orientation;
      if (meta.align) patch.align = meta.align;
      if (!Object.keys(patch).length) {
        UI.toast('Nothing to apply');
        return;
      }

      const active = Docs.active();
      for (const doc of state.docs) {
        if (doc === active) continue;
        doc.content = writeFrontMatter(doc.content, patch);
      }
      Save.schedule();
      UI.toast('Design applied to ' + (state.docs.length - 1) + ' other document' + (state.docs.length === 2 ? '' : 's'));
    }
  };

  // ---------------------------------------------------------------- export

  const Exporter = {
    async build() {
      Render.now();

      const source = editor.value;
      const ids = new Set();
      const regex = /attachment:([a-f0-9]{8,64})/gi;
      let match;
      while ((match = regex.exec(source))) {
        if (!attachments.has(match[1].toLowerCase())) ids.add(match[1].toLowerCase());
      }
      if (ids.size) {
        await Images.load(Array.from(ids));
        Render.now();
      }

      const meta = lastRender.meta || {};
      const doc = Docs.active();
      const title = Docs.title(doc);
      const html = await UltraExport.build({
        meta,
        html: lastRender.html,
        hasMath: lastRender.hasMath,
        title
      });

      return { html, meta, title, suggestedName: UltraExport.sanitizeFilename(title) };
    },

    initialDir() {
      const doc = Docs.active();
      return doc && doc.path ? dirname(doc.path) : '';
    },

    async saveHtml() {
      try {
        UI.status('Building HTML report…', true);
        const report = await this.build();
        const response = await Native.request('save-html', {
          html: report.html,
          suggestedName: report.suggestedName,
          initialDir: this.initialDir()
        }, 45000);
        if (response.canceled) {
          UI.status('Export canceled');
          return;
        }
        UI.toast('HTML report saved');
        UI.status('Saved ' + (response.name || 'report.html') + ' · reveal in Explorer from the file dialog', true);
        Native.request('reveal', { path: response.path }, 8000).catch(() => {});
      } catch (error) {
        UI.toast(error.message || 'Export failed', 'error');
        UI.status('Export failed');
      }
    },

    async savePdf() {
      try {
        UI.status('Preparing PDF…', true);
        const report = await this.build();
        const page = UltraDocStyle.pageMeta(report.meta || {});
        const response = await Native.request('save-pdf', {
          html: report.html,
          suggestedName: report.suggestedName,
          initialDir: this.initialDir(),
          pageSize: page.key,
          pageWidthIn: page.width / 25.4,
          pageHeightIn: page.height / 25.4
        }, 90000);
        if (response.canceled) {
          UI.status('Export canceled');
          return;
        }
        UI.toast('PDF saved');
        UI.status('Saved ' + (response.name || 'report.pdf'), true);
        Native.request('reveal', { path: response.path }, 8000).catch(() => {});
      } catch (error) {
        UI.toast(error.message || 'PDF export failed', 'error');
        UI.status('PDF export failed');
      }
    },

    async copyHtml() {
      try {
        const report = await this.build();
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(report.html);
        } else {
          await Native.request('copy-text', { text: report.html }, 15000);
        }
        UI.toast('Standalone HTML copied to the clipboard');
        UI.status('HTML copied', true);
      } catch (error) {
        UI.toast('Could not copy HTML', 'error');
      }
    },

    async copyMarkdown() {
      const text = editor.value;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(text);
        } else {
          await Native.request('copy-text', { text }, 15000);
        }
        UI.toast('Markdown copied to the clipboard');
        UI.status('Markdown copied', true);
      } catch (error) {
        UI.toast('Could not copy Markdown', 'error');
      }
    },

    async saveSource(saveAs) {
      const doc = Docs.active();
      if (!doc) return;
      try {
        const response = await Native.request('save-source', {
          currentPath: doc.path,
          saveAs: !!saveAs || !doc.path,
          content: editor.value,
          suggestedName: UltraExport.sanitizeFilename(Docs.title(doc)),
          initialDir: this.initialDir()
        }, 30000);
        if (response.canceled) {
          UI.status('Save canceled');
          return;
        }
        doc.path = response.path || doc.path;
        doc.saved = editor.value;
        dirty = false;
        Mark.syncTitle();
        UI.renderDocs($('#docSearch').value);
        Save.schedule();
        UI.toast('Document saved');
        UI.status('Saved ' + (response.name || 'document.md'), true);
      } catch (error) {
        UI.toast(error.message || 'Could not save the document', 'error');
      }
    }
  };

  // ---------------------------------------------------------------- commands

  const Commands = {
    block(text, caret) {
      const start = editor.selectionStart;
      const before = editor.value.slice(0, start);
      const lead = start === 0 || /\n\n$/.test(before) ? '' : (/\n$/.test(before) ? '\n' : '\n\n');
      Editor.insertText(lead + text, lead.length + (typeof caret === 'number' ? caret : text.length));
    },

    align(alignment) {
      const alignments = ['left', 'center', 'right', 'justify'];
      if (!alignments.includes(alignment)) return;

      const value = editor.value;
      const selectionStart = editor.selectionStart;
      const selectionEnd = editor.selectionEnd;
      const { lines, offsets, entries, fences } = scanDirectives(value);

      const lineAt = (position) => {
        let low = 0;
        let high = offsets.length - 1;
        while (low < high) {
          const mid = Math.ceil((low + high) / 2);
          if (offsets[mid] <= position) low = mid;
          else high = mid - 1;
        }
        return low;
      };

      const fenceAt = (line) => fences.find((entry) =>
        entry.openLine <= line && (entry.closeLine < 0 || line <= entry.closeLine));

      let startLine = lineAt(selectionStart);
      let endLine = lineAt(selectionEnd > selectionStart && value[selectionEnd - 1] === '\n'
        ? selectionEnd - 1
        : selectionEnd);

      // A caret or selection inside a fenced code/diff block means the whole
      // block should move. text-align cannot move a <pre>, so the wrapper has to
      // contain the untouched fence and the CSS moves the atomic box instead.
      const startFence = fenceAt(startLine);
      if (startFence) startLine = startFence.openLine;
      const endFence = fenceAt(endLine);
      if (endFence) endLine = endFence.closeLine < 0 ? lines.length - 1 : endFence.closeLine;

      let enclosing = null;
      for (const entry of entries) {
        if (!alignments.includes(entry.name)) continue;
        if (entry.openLine <= startLine && (entry.closeLine < 0 || startLine <= entry.closeLine)) {
          enclosing = entry;
        }
      }

      if (enclosing) {
        if (enclosing.name === alignment) {
          // Toggling the active alignment removes the wrapper.
          const lineStart = offsets[enclosing.openLine];
          const lineEnd = lineStart + lines[enclosing.openLine].length;
          if (enclosing.closeLine > enclosing.openLine) {
            const blockEnd = offsets[enclosing.closeLine] + lines[enclosing.closeLine].length;
            const innerStart = lineEnd + 1;
            const innerEnd = offsets[enclosing.closeLine];
            // Drop the structural newline that sits before the closing ::: so
            // toggling an alignment off leaves exactly the original content.
            const inner = value.slice(innerStart, innerEnd).replace(/\n$/, '');
            const trailing = value[blockEnd] === '\n' ? 1 : 0;
            const caret = lineStart + inner.length;
            Editor.replace(lineStart, blockEnd + trailing, inner, lineStart, caret);
          } else {
            const trailing = value[lineEnd] === '\n' ? 1 : 0;
            Editor.replace(lineStart, lineEnd + trailing, '', lineStart, lineStart);
          }
          UI.status('Alignment cleared', true);
          return;
        }

        const oldLine = lines[enclosing.openLine];
        const newLine = oldLine.replace(
          /^(\s{0,3}:::[ \t]*)([A-Za-z][\w-]*)/,
          (match, prefix) => prefix + alignment
        );
        const lineStart = offsets[enclosing.openLine];
        const lineEnd = lineStart + oldLine.length;
        const delta = newLine.length - oldLine.length;
        let nextStart = selectionStart;
        let nextEnd = selectionEnd;
        if (nextStart >= lineEnd) {
          nextStart += delta;
          nextEnd += delta;
        } else if (nextStart > lineStart) {
          nextStart = lineStart + newLine.length;
          nextEnd = nextStart;
        }
        Editor.replace(lineStart, lineEnd, newLine, nextStart, nextEnd);
        UI.status('Alignment: ' + alignment, true);
        return;
      }

      const lineStart = offsets[startLine];
      const lineEnd = offsets[endLine] + lines[endLine].length;
      const block = value.slice(lineStart, lineEnd).replace(/\s+$/, '');
      const currentDirective = entries.find((entry) => entry.openLine === startLine);

      if (!block.trim()) {
        const snippet = '::: ' + alignment + '\nText.\n:::';
        const innerStart = lineStart + alignment.length + 5;
        Editor.replace(lineStart, lineStart, snippet, innerStart, innerStart + 4);
        return;
      }

      let wrapStart = lineStart;
      let wrapEnd = lineEnd;
      if (currentDirective && currentDirective.closeLine > currentDirective.openLine) {
        wrapStart = offsets[currentDirective.openLine];
        wrapEnd = offsets[currentDirective.closeLine] + lines[currentDirective.closeLine].length;
      }

      const wrapped = '::: ' + alignment + '\n' + value.slice(wrapStart, wrapEnd) + '\n:::';
      Editor.replace(wrapStart, wrapEnd, wrapped, wrapStart, wrapStart + wrapped.length);
      UI.status('Alignment: ' + alignment, true);
    },

    run(command) {
      const wrapCommands = {
        bold: ['**', '**', 'bold text'],
        italic: ['*', '*', 'italic text'],
        underline: ['__', '__', 'underlined text'],
        strike: ['~~', '~~', 'struck text'],
        mark: ['==', '==', 'highlighted text'],
        code: ['`', '`', 'code']
      };

      if (wrapCommands[command]) {
        const [prefix, suffix, sample] = wrapCommands[command];
        Editor.wrap(prefix, suffix, sample);
        return;
      }

      switch (command) {
        case 'undo':
          editor.focus();
          document.execCommand('undo');
          Editor.changed();
          break;
        case 'redo':
          editor.focus();
          document.execCommand('redo');
          Editor.changed();
          break;
        case 'h1': Editor.prefixLines('# '); break;
        case 'h2': Editor.prefixLines('## '); break;
        case 'h3': Editor.prefixLines('### '); break;
        case 'ul': Editor.prefixLines('- '); break;
        case 'ol': Editor.prefixLines('', { ordered: true }); break;
        case 'task': Editor.prefixLines('', { task: true }); break;
        case 'quote': Editor.prefixLines('> '); break;

        case 'link': Modals.openLink(); break;
        case 'image': Images.pick(); break;

        case 'table':
          this.block('| Column | Column | Column |\n| :--- | :--- | :--- |\n| Value | Value | Value |\n| Value | Value | Value |\n', 2);
          break;

        case 'codeblock': {
          const { start, end } = Editor.selection();
          const selected = editor.value.slice(start, end);
          if (selected) {
            const text = '```\n' + selected + '\n```';
            Editor.replace(start, end, text, start + 4, start + 4 + selected.length);
          } else {
            this.block('```js\nconst example = true;\n```\n', 6);
          }
          break;
        }

        case 'callout': {
          const { start, end } = Editor.selection();
          const selected = editor.value.slice(start, end);
          if (selected) {
            Editor.replace(start, end, '::: note\n' + selected + '\n:::', start + 9, start + 9 + selected.length);
          } else {
            this.block('::: note\nText.\n:::\n', 9);
          }
          break;
        }

        case 'diff': {
          const { start, end } = Editor.selection();
          const selected = editor.value.slice(start, end);
          if (selected) {
            const lines = selected.split('\n').map((line) => '+ ' + line).join('\n');
            Editor.replace(start, end, '```diff\n' + lines + '\n```', start + 8, start + 8);
          } else {
            this.block('```diff\n@@ -1,2 +1,2 @@\n-old line\n+new line\n```\n', 9);
          }
          break;
        }

        case 'math': {
          const { start, end } = Editor.selection();
          const selected = editor.value.slice(start, end);
          if (selected) {
            Editor.replace(start, end, '$$\n' + selected + '\n$$', start + 3, start + 3 + selected.length);
          } else {
            this.block('$$\nE = mc^2\n$$\n', 11);
            const point = editor.selectionStart;
            editor.setSelectionRange(point - 8, point);
          }
          break;
        }

        case 'pagebreak':
          this.block('::: pagebreak\n:::\n\n');
          break;

        case 'hr':
          this.block('---\n\n');
          break;

        case 'details':
          this.block('::: details More detail\nHidden content.\n:::\n', 13);
          break;

        case 'card':
          this.block('::: card Card title\nContent.\n:::\n', 13);
          break;

        case 'toc':
          this.block('::: toc\n:::\n');
          break;

        case 'changes':
          this.block('::: changes What changed\n+ Added\n- Removed\n:::\n', 15);
          break;

        case 'footnote':
          this.block('Text.[^1]\n\n[^1]: Footnote text.\n', 5);
          break;

        case 'kbd':
          Editor.wrap('[[', ']]', 'Ctrl+S');
          break;

        case 'spoiler':
          Editor.wrap('||', '||', 'hidden text');
          break;

        case 'smallcaps':
          Editor.wrap('[sc]', '[/sc]', 'small caps');
          break;

        case 'center':
          this.block('::: center\nCentered text.\n:::\n', 12);
          break;

        case 'align-left':
          this.align('left');
          break;
        case 'align-center':
          this.align('center');
          break;
        case 'align-right':
          this.align('right');
          break;
        case 'align-justify':
          this.align('justify');
          break;

        case 'definition':
          this.block('Term\n: Definition here.\n', 0);
          break;

        case 'quote-pull':
          this.block('::: quote Source\nQuoted text.\n:::\n', 12);
          break;

        case 'find':
          Find.open();
          break;

        case 'save':
          Exporter.saveSource(false);
          break;

        case 'save-as':
          Exporter.saveSource(true);
          break;

        default:
          break;
      }
    }
  };

  // ---------------------------------------------------------------- find

  const Find = {
    matches: [],
    index: -1,

    isOpen() {
      return findBar && !findBar.hidden;
    },

    open() {
      if (!findBar) return;
      findBar.hidden = false;
      const { start, end } = Editor.selection();
      const selected = editor.value.slice(start, end);
      if (selected && !selected.includes('\n') && selected.length < 120) {
        $('#findInput').value = selected;
      }
      this.compute();
      $('#findInput').focus();
      $('#findInput').select();
    },

    close() {
      if (!findBar) return;
      findBar.hidden = true;
      editor.focus();
    },

    compute() {
      const query = $('#findInput').value;
      this.matches = [];
      this.index = -1;
      const text = editor.value;
      if (query) {
        const needle = query.toLowerCase();
        const haystack = text.toLowerCase();
        let position = 0;
        while (this.matches.length < 5000) {
          const found = haystack.indexOf(needle, position);
          if (found < 0) break;
          this.matches.push({ start: found, end: found + query.length });
          position = found + Math.max(1, query.length);
        }
      }
      if (this.matches.length) {
        const selection = Editor.selection().start;
        let nearest = 0;
        for (let i = 0; i < this.matches.length; i++) {
          if (this.matches[i].start >= selection) { nearest = i; break; }
          nearest = i;
        }
        this.index = nearest;
      }
      // Update after the active match is chosen so opening Find from a
      // selection shows "1 / n" instead of a stale "0 / n".
      this.updateCount();
    },

    updateCount() {
      $('#findCount').textContent = (this.matches.length ? (this.index + 1) : 0) + ' / ' + this.matches.length;
    },

    select(index) {
      if (!this.matches.length) return;
      this.index = (index + this.matches.length) % this.matches.length;
      const match = this.matches[this.index];
      editor.focus();
      editor.setSelectionRange(match.start, match.end);
      const line = editor.value.slice(0, match.start).split('\n').length;
      const target = Math.max(0, (line - 6) * FRONT_MATTER_LINE);
      editor.scrollTop = target;
      Gutter.sync();
      this.updateCount();
    },

    next() { this.select(this.index + 1); },
    prev() { this.select(this.index - 1); },

    replaceOne() {
      if (!this.matches.length) return;
      const match = this.matches[Math.max(0, this.index)];
      const replacement = $('#replaceInput').value;
      editor.setRangeText(replacement, match.start, match.end, 'end');
      Editor.changed();
      this.compute();
      if (this.matches.length) this.select(Math.min(this.index, this.matches.length - 1));
    },

    replaceAll() {
      const query = $('#findInput').value;
      if (!query) return;
      const regex = new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
      const replacement = $('#replaceInput').value;
      const count = (editor.value.match(regex) || []).length;
      if (!count) return;
      editor.value = editor.value.replace(regex, () => replacement);
      Editor.changed();
      this.compute();
      UI.toast('Replaced ' + count + ' occurrence' + (count === 1 ? '' : 's'));
    }
  };

  // ---------------------------------------------------------------- modals

  const Modals = {
    linkRange: null,

    openLink() {
      const { start, end } = Editor.selection();
      const selected = editor.value.slice(start, end);
      this.linkRange = { start, end };
      $('#linkUrl').value = '';
      $('#linkText').value = selected && !selected.includes('\n') ? selected : '';
      UI.openModal('linkModal');
      setTimeout(() => $('#linkUrl').focus(), 30);
    },

    applyLink() {
      let url = $('#linkUrl').value.trim();
      const text = $('#linkText').value.trim();
      if (!url) {
        $('#linkUrl').focus();
        return;
      }
      if (!/^[a-z][a-z0-9+.-]*:/i.test(url) && !url.startsWith('#') && !url.startsWith('/') && !url.startsWith('.')) {
        url = 'https://' + url;
      }
      const label = (text || url).replace(/\\/g, '\\\\').replace(/([\[\]])/g, '\\$1');
      // The inline-link destination parser does not allow raw whitespace or
      // parentheses, so percent-encode them to keep the whole URL inside the link.
      url = url.replace(/\s/g, '%20')
        .replace(/</g, '%3C')
        .replace(/>/g, '%3E')
        .replace(/\(/g, '%28')
        .replace(/\)/g, '%29');
      const { start, end } = this.linkRange || Editor.selection();
      const snippet = '[' + label + '](' + url + ')';
      Editor.replace(start, end, snippet, start + snippet.length, start + snippet.length);
      UI.closeModals();
    }
  };

  // ---------------------------------------------------------------- init

  function cacheElements() {
    editor = $('#editor');
    previewDoc = $('#previewDoc');
    paper = $('#paper');
    previewScroll = $('#previewScroll');
    gutter = $('#gutter');
    workspace = $('#workspace');
    inspector = $('#inspector');
    findBar = $('#findBar');
  }

  const MORE_ITEMS = [
    { cmd: 'hr', label: 'Horizontal rule', icon: 'i-rule' },
    { cmd: 'table', label: 'Table', icon: 'i-table' },
    { cmd: 'details', label: 'Collapsible section', icon: 'i-details' },
    { cmd: 'card', label: 'Card', icon: 'i-grid' },
    { cmd: 'toc', label: 'Table of contents', icon: 'i-list' },
    { cmd: 'footnote', label: 'Footnote', icon: 'i-scroll' },
    { cmd: 'kbd', label: 'Keyboard key', icon: 'i-code' },
    { cmd: 'spoiler', label: 'Spoiler', icon: 'i-eye' },
    { cmd: 'smallcaps', label: 'Small caps', icon: 'i-word' },
    { cmd: 'align-left', label: 'Align left', icon: 'i-align-left' },
    { cmd: 'align-center', label: 'Align center', icon: 'i-align-center' },
    { cmd: 'align-right', label: 'Align right', icon: 'i-align-right' },
    { cmd: 'align-justify', label: 'Justify both edges', icon: 'i-align-justify' },
    { cmd: 'quote-pull', label: 'Pull quote', icon: 'i-quote' },
    { cmd: 'definition', label: 'Definition list', icon: 'i-book' },
    { cmd: 'changes', label: 'Change log', icon: 'i-diff' },
    { cmd: 'pagebreak', label: 'Page break', icon: 'i-page' }
  ];

  function buildMoreMenu() {
    const menu = $('#moreMenu');
    if (!menu) return;
    menu.innerHTML = '<div class="menu-hint">More insertions</div>';
    for (const item of MORE_ITEMS) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.cmd = item.cmd;
      button.innerHTML = '<svg><use href="#' + (item.icon || 'i-grid') + '"/></svg><span><b>' + escapeHtml(item.label) + '</b></span>';
      menu.appendChild(button);
    }
  }

  function closeMenus() {
    $$('.menu.open').forEach((menu) => menu.classList.remove('open'));
  }

  function inFence(value, position) {
    const before = value.slice(0, position);
    const fences = before.match(/^ {0,3}(?:```|~~~)/gm);
    return fences ? fences.length % 2 === 1 : false;
  }

  // Scan block directives so the editor can tell which wrapper surrounds the
  // caret. Code fences are skipped so example markup never affects the state.
  function scanDirectives(value) {
    const lines = value.split('\n');
    const offsets = [];
    const entries = [];
    const fences = [];
    const stack = [];
    let cursor = 0;
    let fence = '';
    let fenceLength = 0;
    let fenceEntry = null;

    for (const line of lines) {
      offsets.push(cursor);
      cursor += line.length + 1;
    }

    for (let index = 0; index < lines.length; index++) {
      const fenceMatch = /^ {0,3}(`{3,}|~{3,})/.exec(lines[index]);
      if (fenceMatch) {
        const token = fenceMatch[1];
        if (!fence) {
          fence = token[0];
          fenceLength = token.length;
          fenceEntry = { openLine: index, closeLine: -1 };
          fences.push(fenceEntry);
          continue;
        }
        if (token[0] === fence && token.length >= fenceLength) {
          if (fenceEntry) fenceEntry.closeLine = index;
          fence = '';
          fenceLength = 0;
          fenceEntry = null;
          continue;
        }
      }
      if (fence) continue;

      const match = /^ {0,3}:::[ \t]*([A-Za-z][\w-]*)?(?:[ \t]+.*)?$/.exec(lines[index]);
      if (!match) continue;
      if (!match[1]) {
        const entry = stack.pop();
        if (entry) entry.closeLine = index;
        continue;
      }
      const entry = { name: match[1], openLine: index, closeLine: -1 };
      stack.push(entry);
      entries.push(entry);
    }

    return { lines, offsets, entries, fences, stack };
  }

  function alignmentAt(value, position) {
    const { entries } = scanDirectives(value);
    const line = value.slice(0, position).split('\n').length - 1;
    let active = '';
    for (const entry of entries) {
      if (!['left', 'center', 'right', 'justify'].includes(entry.name)) continue;
      if (entry.openLine <= line && (entry.closeLine < 0 || line <= entry.closeLine)) {
        active = entry.name;
      }
    }
    return active;
  }

  function continueList(event) {
    if (event.key !== 'Enter' || event.shiftKey) return false;
    if (editor.selectionStart !== editor.selectionEnd) return false;
    const position = editor.selectionStart;
    const value = editor.value;
    if (inFence(value, position)) return false;

    const lineStart = value.lastIndexOf('\n', position - 1) + 1;
    const line = value.slice(lineStart, position);

    const task = /^(\s*)([-*+])\s+\[([ xX])\]\s*(.*)$/.exec(line);
    const bullet = /^(\s*)([-*+])\s+(.*)$/.exec(line);
    const ordered = /^(\s*)(\d+)([.)])\s+(.*)$/.exec(line);
    const quote = /^(\s*)>\s?(.*)$/.exec(line);

    let marker = null;
    let indent = '';
    let empty = false;

    if (task) {
      indent = task[1];
      empty = !task[4].trim();
      marker = task[2] + ' [ ] ';
    } else if (bullet) {
      indent = bullet[1];
      empty = !bullet[3].trim();
      marker = bullet[2] + ' ';
    } else if (ordered) {
      indent = ordered[1];
      empty = !ordered[4].trim();
      marker = (parseInt(ordered[2], 10) + 1) + ordered[3] + ' ';
    } else if (quote) {
      indent = quote[1];
      empty = !quote[2].trim();
      marker = '> ';
    } else {
      return false;
    }

    event.preventDefault();

    if (empty) {
      editor.setRangeText(indent, lineStart, position, 'end');
      const caret = lineStart + indent.length;
      editor.setSelectionRange(caret, caret);
    } else {
      const insertion = '\n' + indent + marker;
      editor.setRangeText(insertion, position, position, 'end');
    }

    Editor.changed();
    return true;
  }

  function applyShortcut(event) {
    const mod = event.ctrlKey || event.metaKey;
    const key = event.key.toLowerCase();
    const target = event.target;
    const inField = target && target.matches && target.matches('input, textarea') && target !== editor;

    if (key === 'escape') {
      if ($$('.modal:not([hidden])').length) {
        UI.closeModals();
      } else if (Find.isOpen()) {
        Find.close();
      } else {
        closeMenus();
      }
      return;
    }

    if (!mod) return;

    if (key === 's') {
      event.preventDefault();
      Exporter.saveSource(event.shiftKey);
      return;
    }

    if (event.altKey) {
      if (event.code === 'Period' || key === '.' || event.code === 'NumpadAdd') {
        event.preventDefault();
        Design.adjustFontSize(1);
      } else if (event.code === 'Comma' || key === ',' || event.code === 'NumpadSubtract') {
        event.preventDefault();
        Design.adjustFontSize(-1);
      } else if (event.code === 'Digit0' || event.code === 'Numpad0' || key === '0') {
        event.preventDefault();
        Design.setFontSize('reset');
      }
      return;
    }

    if (inField && !['f', 'o', 'n', 'e'].includes(key)) return;

    if (event.shiftKey) {
      if (key === 'p') {
        event.preventDefault();
        UI.setInspector(!state.ui.inspector);
      } else if (key === 'e') {
        event.preventDefault();
        UI.setView('editor');
      } else if (key === 'v') {
        event.preventDefault();
        UI.setView('preview');
      } else if (key === 's') {
        event.preventDefault();
        Exporter.saveSource(true);
      } else if (key === 'l') {
        event.preventDefault();
        Commands.run('align-left');
      } else if (key === 'c') {
        event.preventDefault();
        Commands.run('align-center');
      } else if (key === 'r') {
        event.preventDefault();
        Commands.run('align-right');
      } else if (key === 'j') {
        event.preventDefault();
        Commands.run('align-justify');
      } else if (event.code === 'Digit7') {
        event.preventDefault();
        Commands.run('ol');
      } else if (event.code === 'Digit8') {
        event.preventDefault();
        Commands.run('ul');
      }
      return;
    }

    if (event.altKey) return;

    switch (key) {
      case 'n':
        event.preventDefault();
        newDocument();
        break;
      case 'o':
        event.preventDefault();
        openSource();
        break;
      case 'e':
        event.preventDefault();
        Exporter.saveHtml();
        break;
      case 'f':
        event.preventDefault();
        Find.open();
        break;
      case 'k':
        event.preventDefault();
        Modals.openLink();
        break;
      case 'b':
        event.preventDefault();
        Commands.run('bold');
        break;
      case 'i':
        event.preventDefault();
        Commands.run('italic');
        break;
      case 'u':
        event.preventDefault();
        Commands.run('underline');
        break;
      case '1':
        event.preventDefault();
        Commands.run('h1');
        break;
      case '2':
        event.preventDefault();
        Commands.run('h2');
        break;
      case '3':
        event.preventDefault();
        Commands.run('h3');
        break;
      case '`':
        event.preventDefault();
        Commands.run('code');
        break;
      case 'p':
        event.preventDefault();
        UI.setView('preview');
        break;
      default:
        break;
    }
  }

  function updateFormatState() {
    if (document.activeElement !== editor) return;
    const value = editor.value;
    const start = editor.selectionStart;
    const end = editor.selectionEnd;
    const before = value.slice(Math.max(0, start - 3), start);
    const after = value.slice(end, end + 3);

    const set = (cmd, active) => {
      const button = $('[data-cmd="' + cmd + '"]');
      if (button) button.classList.toggle('active', !!active);
    };

    set('bold', before.endsWith('**') && after.startsWith('**'));
    set('italic', before.endsWith('*') && after.startsWith('*') && !before.endsWith('**'));
    set('underline', before.endsWith('__') && after.startsWith('__'));
    set('strike', before.endsWith('~~') && after.startsWith('~~'));
    set('mark', before.endsWith('==') && after.startsWith('=='));
    set('code', before.endsWith('`') && after.startsWith('`'));

    const lineStart = value.lastIndexOf('\n', Math.max(0, start - 1)) + 1;
    const line = value.slice(lineStart, start + 20);
    set('h1', /^ {0,3}# /.test(line));
    set('h2', /^ {0,3}## /.test(line));
    set('h3', /^ {0,3}### /.test(line));
    set('ul', /^ {0,3}[-*+] [^[]/.test(line));
    set('ol', /^ {0,3}\d+[.)] /.test(line));
    set('task', /^ {0,3}[-*+] \[[ xX]\] /.test(line));
    set('quote', /^ {0,3}> /.test(line));

    const blockAlign = alignmentAt(value, end);
    for (const alignment of ['left', 'center', 'right', 'justify']) {
      set('align-' + alignment, blockAlign === alignment);
    }
  }

  async function newDocument() {
    Docs.create('');
    UI.renderDocs();
    Editor.loadActive();
    Save.schedule();
    if (isMobile()) {
      UI.setSidebar(false);
      UI.setView('editor');
    }
    UI.status('New document', true);
  }

  function isTextDrop(file) {
    return !!file && (
      /\.(md|markdown|mdx|txt|text|bbcode|rst|adoc|org)$/i.test(file.name || '') ||
      /^text\//i.test(file.type || '')
    );
  }

  function openDroppedText(file) {
    const reader = new FileReader();
    reader.onload = () => {
      const doc = Docs.create(String(reader.result || ''));
      doc.path = '';
      state.activeId = doc.id;
      UI.renderDocs();
      Editor.loadActive();
      Save.schedule();
      if (isMobile()) UI.setView('editor');
      UI.toast('Opened ' + file.name);
      UI.status('Opened ' + file.name, true);
    };
    reader.onerror = () => UI.toast('Could not read ' + file.name, 'error');
    reader.readAsText(file);
  }

  async function openSource() {
    const doc = Docs.active();
    try {
      const response = await Native.request('open-source', {
        initialDir: doc && doc.path ? dirname(doc.path) : ''
      }, 45000);
      if (!response || response.canceled) return;

      let existing = state.docs.find((entry) => entry.path && entry.path.toLowerCase() === String(response.path).toLowerCase());
      if (existing) {
        state.activeId = existing.id;
        existing.content = response.content || '';
        existing.saved = existing.content;
      } else {
        existing = Docs.create(response.content || '', { path: response.path });
      }

      dirty = false;
      UI.renderDocs();
      Editor.loadActive();
      Save.schedule();
      if (isMobile()) UI.setView('editor');
      UI.toast('Opened ' + (response.name || 'document.md'));
      UI.status('Opened ' + (response.name || 'document.md'), true);
    } catch (error) {
      UI.toast(error.message || 'Could not open that file', 'error');
    }
  }

  function bindEvents() {
    // Toolbar commands
    $$('#formatBar [data-cmd], #moreMenu [data-cmd]').forEach((button) => {
      button.addEventListener('mousedown', (event) => event.preventDefault());
      button.addEventListener('click', () => {
        closeMenus();
        Commands.run(button.dataset.cmd);
      });
    });

    $('#btnMore').addEventListener('click', (event) => {
      event.stopPropagation();
      const menu = $('#moreMenu');
      const open = menu.classList.contains('open');
      closeMenus();
      if (!open) menu.classList.add('open');
    });

    // Documents
    $('#btnNew').addEventListener('click', newDocument);
    $('#btnNewDoc').addEventListener('click', newDocument);
    $('#btnOpen').addEventListener('click', openSource);
    $('#btnSave').addEventListener('click', () => Exporter.saveSource(false));
    $('#btnDocSwitch').addEventListener('click', () => {
      UI.setSidebar(!state.ui.sidebar, 'docs');
    });
    $('#btnTemplates').addEventListener('click', () => UI.openModal('templateModal'));
    $('#docSearch').addEventListener('input', (event) => UI.renderDocs(event.target.value));
    $('#snippetSearch').addEventListener('input', (event) => UI.renderSnippets(event.target.value));

    $('#docList').addEventListener('click', (event) => {
      const item = event.target.closest('.doc-item');
      if (!item) return;
      const id = item.dataset.id;
      const action = event.target.closest('[data-act]');
      if (action) {
        event.stopPropagation();
        if (action.dataset.act === 'del') {
          const doc = state.docs.find((entry) => entry.id === id);
          UI.confirm('Delete document?', '“' + Docs.title(doc) + '” will be removed from your local library. This cannot be undone.', () => {
            Docs.remove(id);
            Images.prune();
            UI.toast('Document deleted');
          });
        } else if (action.dataset.act === 'dup') {
          Docs.duplicate(id);
        }
        return;
      }
      if (isMobile()) {
        UI.setSidebar(false);
        UI.setView('editor');
      }
      if (id === state.activeId) return;
      state.activeId = id;
      UI.renderDocs($('#docSearch').value);
      Editor.loadActive();
      Save.schedule();
    });

    // Sidebar
    $$('.side-tabs button').forEach((button) => {
      button.addEventListener('click', () => UI.setSidebarTab(button.dataset.tab));
    });
    $('#btnLibraryHelp').addEventListener('click', async () => {
      try {
        const info = await Native.request('app-info', {}, 8000);
        UI.toast('Documents are stored locally in ' + (info.dataDir || 'your app data folder'));
      } catch (error) {
        UI.toast('Everything is stored on this computer');
      }
    });

    // Views
    $$('#viewSwitch button').forEach((button) => {
      button.addEventListener('click', () => UI.setView(button.dataset.view));
    });

    // Mobile navigation
    $$('#mobileNav [data-mobile-nav]').forEach((button) => {
      button.addEventListener('click', () => {
        const action = button.dataset.mobileNav;
        if (action === 'docs') {
          UI.setSidebar(!state.ui.sidebar, 'docs');
        } else if (action === 'editor') {
          UI.setSidebar(false);
          UI.setInspector(false);
          UI.setView('editor');
        } else if (action === 'preview') {
          UI.setSidebar(false);
          UI.setInspector(false);
          UI.setView('preview');
        } else if (action === 'design') {
          UI.setSidebar(false);
          UI.setInspector(!state.ui.inspector);
        } else if (action === 'help') {
          UI.setSidebar(false);
          UI.setInspector(false);
          UI.openModal('helpModal');
        }
      });
    });
    const drawerBackdrop = $('#drawerBackdrop');
    if (drawerBackdrop) {
      drawerBackdrop.addEventListener('click', () => {
        UI.setSidebar(false);
        closeMenus();
      });
    }

    $('#btnDesign').addEventListener('click', () => UI.setInspector(!state.ui.inspector));
    $('#btnInspClose').addEventListener('click', () => UI.setInspector(false));
    $('#btnHelp').addEventListener('click', () => UI.openModal('helpModal'));
    $('#btnFind').addEventListener('click', () => (Find.isOpen() ? Find.close() : Find.open()));
    $('#btnPreviewRefresh').addEventListener('click', () => {
      Render.now();
      UI.status('Preview refreshed', true);
    });

    // Export
    $('#btnExport').addEventListener('click', (event) => {
      event.stopPropagation();
      const menu = $('#exportMenu');
      const open = menu.classList.contains('open');
      closeMenus();
      if (!open) menu.classList.add('open');
    });
    $$('#exportMenu [data-export]').forEach((button) => {
      button.addEventListener('click', () => {
        closeMenus();
        const action = button.dataset.export;
        if (action === 'html') Exporter.saveHtml();
        else if (action === 'pdf') Exporter.savePdf();
        else if (action === 'copyhtml') Exporter.copyHtml();
        else if (action === 'copymd') Exporter.copyMarkdown();
        else if (action === 'source') Exporter.saveSource(true);
      });
    });

    // Menus close on outside click
    document.addEventListener('click', (event) => {
      if (!event.target.closest('.export-wrap') && !event.target.closest('#tbOverflow')) closeMenus();
    });

    // Editor
    editor.addEventListener('input', () => {
      Editor.changed();
      if (Find.isOpen()) Find.compute();
    });
    editor.addEventListener('scroll', () => {
      gutter.scrollTop = editor.scrollTop;
    });
    editor.addEventListener('keydown', (event) => {
      if (continueList(event)) return;
      if (event.key === 'Tab') {
        event.preventDefault();
        const { start, end } = Editor.selection();
        const value = editor.value;
        if (event.shiftKey) {
          const lineStart = value.lastIndexOf('\n', start - 1) + 1;
          let lineEnd = value.indexOf('\n', end);
          if (lineEnd < 0) lineEnd = value.length;
          const block = value.slice(lineStart, lineEnd);
          const next = block.split('\n').map((line) => line.replace(/^(?: {1,2}|\t)/, '')).join('\n');
          if (next !== block) {
            const removed = block.length - next.length;
            const caretStart = Math.max(lineStart, start - 2);
            const caretEnd = Math.max(caretStart, end - removed);
            Editor.replace(lineStart, lineEnd, next, caretStart, caretEnd);
          }
          return;
        }
        const text = value.slice(start, end);
        if (text.includes('\n')) {
          const lines = text.split('\n');
          const block = lines.map((line) => '  ' + line).join('\n');
          Editor.replace(start, end, block, start + 2, end + 2 * lines.length);
        } else {
          Editor.replace(start, end, '  ', start + 2, start + 2);
        }
      }
    });
    document.addEventListener('selectionchange', () => {
      if (document.activeElement === editor) {
        Stats.updateCursor();
        updateFormatState();
      }
    });
    editor.addEventListener('click', () => {
      Stats.updateCursor();
      updateFormatState();
    });
    editor.addEventListener('keyup', () => {
      Stats.updateCursor();
      updateFormatState();
    });

    editor.addEventListener('paste', (event) => {
      const items = event.clipboardData && event.clipboardData.items;
      if (items) {
        for (const item of items) {
          if (item.type && item.type.startsWith('image/')) {
            const file = item.getAsFile();
            if (file) {
              event.preventDefault();
              Images.fromFile(file);
              return;
            }
          }
        }
      }

      // Pasting a URL over selected text creates a Markdown link instead of
      // throwing the selection away.
      const clipboard = event.clipboardData && event.clipboardData.getData('text/plain');
      const url = String(clipboard || '').trim();
      const { start, end } = Editor.selection();
      if (start === end || !/^(?:https?:\/\/|www\.)[^\s]+$/i.test(url)) return;

      event.preventDefault();
      const href = /^www\./i.test(url) ? 'https://' + url : url;
      const label = editor.value.slice(start, end)
        .replace(/\\/g, '\\\\')
        .replace(/([\[\]])/g, '\\$1');
      const snippet = '[' + label + '](' + href + ')';
      Editor.replace(start, end, snippet, start + snippet.length, start + snippet.length);
      UI.status('Link pasted', true);
    });

    editor.addEventListener('dragover', (event) => {
      if (event.dataTransfer && event.dataTransfer.types.includes('Files')) event.preventDefault();
    });
    editor.addEventListener('drop', (event) => {
      const files = event.dataTransfer && event.dataTransfer.files;
      if (!files || !files.length) return;
      const file = files[0];
      event.preventDefault();
      event.stopPropagation();
      if (/^image\//.test(file.type)) {
        Images.fromFile(file);
        return;
      }
      if (isTextDrop(file)) openDroppedText(file);
    });

    // Dropping a Markdown/text file anywhere outside the editor opens it as a
    // document. Dropping an image imports it into the current document.
    window.addEventListener('dragover', (event) => {
      if (!event.dataTransfer || !event.dataTransfer.types.includes('Files')) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = 'copy';
    });
    window.addEventListener('drop', (event) => {
      const files = event.dataTransfer && event.dataTransfer.files;
      if (!files || !files.length) return;
      if (event.target instanceof Element && event.target.closest('#editor')) return;
      event.preventDefault();
      const file = files[0];
      if (/^image\//.test(file.type)) {
        Images.fromFile(file);
      } else if (isTextDrop(file)) {
        openDroppedText(file);
      } else {
        UI.toast('Drop a Markdown, text or image file', 'error');
      }
    });

    // Find
    $('#findInput').addEventListener('input', () => {
      Find.compute();
      Find.select(Find.index >= 0 ? Find.index : 0);
    });
    $('#findInput').addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        if (event.shiftKey) Find.prev();
        else Find.next();
      }
    });
    $('#replaceInput').addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        Find.replaceOne();
      }
    });
    $('#findNext').addEventListener('click', () => Find.next());
    $('#findPrev').addEventListener('click', () => Find.prev());
    $('#replaceOne').addEventListener('click', () => Find.replaceOne());
    $('#replaceAll').addEventListener('click', () => Find.replaceAll());
    $('#findClose').addEventListener('click', () => Find.close());

    // Design
    $('#accentPick').addEventListener('input', (event) => Design.setAccent(event.target.value));
    const pageSelect = $('#pageSizeSelect');
    if (pageSelect) {
      pageSelect.addEventListener('change', () => {
        Design.write({ page_size: pageSelect.value });
        Design.sync();
        Render.now();
      });
    }
    $$('#orientationRow button').forEach((button) => {
      button.addEventListener('click', () => {
        Design.write({ orientation: button.dataset.orient, landscape: null });
        Design.sync();
        Render.now();
      });
    });
    $$('#bodyAlignRow button').forEach((button) => {
      button.addEventListener('click', () => {
        Design.write({ align: button.dataset.align });
        Design.sync();
        Render.now();
      });
    });

    const fields = [
      ['#metaTitle', 'title'],
      ['#metaSubtitle', 'subtitle'],
      ['#metaAuthor', 'author'],
      ['#metaDate', 'date'],
      ['#metaHeader', 'header'],
      ['#metaFooter', 'footer']
    ];
    for (const [selector, key] of fields) {
      const input = $(selector);
      if (!input) continue;
      const commit = debounce(() => Design.write({ [key]: input.value.trim() }), 350);
      input.addEventListener('input', commit);
    }

    const fontSelects = [
      ['#bodyFontSelect', 'font'],
      ['#headingFontSelect', 'heading_font'],
      ['#codeFontSelect', 'code_font']
    ];
    for (const [selector, key] of fontSelects) {
      const select = $(selector);
      if (!select) continue;
      select.addEventListener('change', () => {
        Design.write({ [key]: select.value === 'theme' ? null : select.value });
        Design.sync();
        Render.now();
      });
    }

    const fontInput = $('#fontSize');
    fontInput.addEventListener('input', () => {
      $('#fontSizeVal').textContent = fontInput.value;
      Design.write({ font_size: fontInput.value });
    });
    const lineInput = $('#lineHeight');
    lineInput.addEventListener('input', () => {
      $('#lineHeightVal').textContent = parseFloat(lineInput.value).toFixed(2);
      Design.write({ line_height: parseFloat(lineInput.value).toFixed(2) });
    });
    const marginInput = $('#pageMargin');
    marginInput.addEventListener('input', () => {
      $('#pageMarginVal').textContent = marginInput.value;
      Design.write({ page_margin: marginInput.value });
    });

    const toggles = [
      ['#optTitleBlock', 'title_block', true],
      ['#optCover', 'cover', false],
      ['#optToc', 'toc', false],
      ['#optNumbering', 'numbering', false],
      ['#optBreaks', 'breaks', true],
      ['#optPageNumbers', 'page_numbers', true]
    ];
    for (const [selector, key, fallback] of toggles) {
      const input = $(selector);
      input.addEventListener('change', () => {
        Design.write({ [key]: input.checked ? 'true' : 'false' });
        if (key === 'toc' || key === 'cover' || key === 'numbering') Render.now();
      });
    }

    $('#btnResetDesign').addEventListener('click', () => Design.reset());
    $('#btnApplyThemeAll').addEventListener('click', () => Design.applyToAll());

    // Confirm + link modals
    $('#confirmOk').addEventListener('click', () => {
      const action = pendingConfirm;
      pendingConfirm = null;
      UI.closeModals();
      if (action) action();
    });
    $('#linkOk').addEventListener('click', () => Modals.applyLink());
    $('#linkUrl').addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        Modals.applyLink();
      }
    });
    $('#linkText').addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        Modals.applyLink();
      }
    });

    $$('[data-close]').forEach((node) => node.addEventListener('click', () => UI.closeModals()));

    // Zoom
    $('#btnZoomIn').addEventListener('click', () => UI.setZoom(previewZoom + 0.05));
    $('#btnZoomOut').addEventListener('click', () => UI.setZoom(previewZoom - 0.05));
    $('#stZoom').title = 'Double-click to reset preview zoom';
    $('#stZoom').addEventListener('dblclick', () => UI.setZoom(1));

    // Divider
    const divider = $('#divider');
    let dragging = false;
    divider.addEventListener('mousedown', (event) => {
      if (currentView !== 'split') return;
      dragging = true;
      event.preventDefault();
      document.body.classList.add('dragging-divider');
    });
    document.addEventListener('mousemove', (event) => {
      if (!dragging) return;
      const rect = workspace.getBoundingClientRect();
      const width = event.clientX - rect.left;
      const percent = Math.max(26, Math.min(76, (width / rect.width) * 100));
      $('#editorPane').style.flexBasis = percent + '%';
      state.ui.split = Math.round(percent);
    });
    document.addEventListener('mouseup', () => {
      if (!dragging) return;
      dragging = false;
      document.body.classList.remove('dragging-divider');
      Save.schedule();
    });
    divider.addEventListener('dblclick', () => {
      $('#editorPane').style.flexBasis = '40%';
      state.ui.split = 40;
      Save.schedule();
    });

    // Preview interactions
    previewDoc.addEventListener('click', async (event) => {
      const copy = event.target.closest('.copy-btn');
      if (copy) {
        const code = copy.dataset.copy ? document.getElementById(copy.dataset.copy) : null;
        if (code) {
          const text = code.textContent || '';
          try {
            if (navigator.clipboard && navigator.clipboard.writeText) await navigator.clipboard.writeText(text);
            else await Native.request('copy-text', { text }, 10000);
            UI.toast('Copied to clipboard');
          } catch (error) {
            UI.toast('Could not copy', 'error');
          }
        }
        return;
      }

      const spoiler = event.target.closest('.spoiler');
      if (spoiler) {
        spoiler.classList.toggle('revealed');
        return;
      }

      const link = event.target.closest('a[href^="#"]');
      if (link) {
        const id = link.getAttribute('href').slice(1);
        const target = previewTarget(id);
        if (target) {
          event.preventDefault();
          scrollPreviewTo(target);
        }
      }
    });

    // Global keys
    document.addEventListener('keydown', (event) => {
      if (event.key === 'F1') {
        event.preventDefault();
        UI.openModal('helpModal');
        return;
      }
      applyShortcut(event);
    });

    // Persist on hide
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') Save.flush();
    });
    window.addEventListener('beforeunload', () => {
      Save.flush();
    });

    window.addEventListener('resize', () => applyPaperScale());
    if (window.ResizeObserver && previewScroll) {
      const observer = new ResizeObserver(() => applyPaperScale());
      observer.observe(previewScroll);
    }

    // Switch layouts when the window crosses the phone breakpoint (rotation,
    // resizable windows, and the Android viewport all use the same query).
    const onMobileChange = () => syncMobileMode();
    if (MOBILE_QUERY.addEventListener) MOBILE_QUERY.addEventListener('change', onMobileChange);
    else if (MOBILE_QUERY.addListener) MOBILE_QUERY.addListener(onMobileChange);
  }

  function applyUiState() {
    const ui = state.ui || {};
    UI.setView(isMobile() ? 'editor' : (ui.desktopView || ui.view || 'split'));
    UI.setZoom(ui.zoom || 1);
    if (isMobile() || ui.sidebar === false) {
      UI.setSidebar(false, ui.sidebarTab || 'docs');
    } else {
      UI.setSidebar(true, ui.sidebarTab || 'docs');
    }
    if (!isMobile() && ui.inspector) UI.setInspector(true);
    const split = ui.split || 46;
    $('#editorPane').style.flexBasis = split + '%';
    $('#stZoom').textContent = Math.round((ui.zoom || 1) * 100) + '%';
  }

  let lastMobileMode = null;

  function syncMobileMode() {
    const mobile = isMobile();
    if (editor) {
      editor.wrap = mobile ? 'soft' : 'off';
      editor.setAttribute('wrap', mobile ? 'soft' : 'off');
    }
    if (mobile) {
      if (currentView === 'split') UI.setView('editor');
      UI.setSidebar(false);
      UI.setInspector(false);
    } else if (lastMobileMode === true) {
      // Coming back to a desktop-sized window: restore the two-column shell.
      UI.setSidebar(true, state.ui.sidebarTab || 'docs');
      UI.setView(state.ui.desktopView || 'split');
    }
    lastMobileMode = mobile;
    const backdrop = $('#drawerBackdrop');
    if (backdrop) backdrop.hidden = true;
    applyPaperScale();
    UI.updateMobileNav();
  }

  async function boot() {
    cacheElements();
    Design.populateFonts();
    buildMoreMenu();
    UI.renderThemes();
    UI.renderSwatches();
    UI.renderSnippets();
    UI.renderHelp();
    UI.renderTemplates();
    bindEvents();

    let raw = null;
    try {
      const response = await Native.request('load-state', {}, 15000);
      raw = response.state;
    } catch (error) {
      raw = null;
    }

    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.docs)) {
          state.version = parsed.version || 1;
          state.docs = parsed.docs.filter((doc) => doc && typeof doc.content === 'string').map((doc) => ({
            id: doc.id || uid(),
            content: doc.content,
            path: doc.path || '',
            saved: typeof doc.saved === 'string' ? doc.saved : (doc.path ? doc.content : ''),
            created: doc.created || Date.now(),
            updated: doc.updated || Date.now()
          }));
          state.activeId = parsed.activeId || '';
          state.ui = Object.assign({}, state.ui, parsed.ui || {});
          // Migrate older saved state that predates the separate desktop view.
          if (parsed.ui && parsed.ui.view && !parsed.ui.desktopView) {
            state.ui.desktopView = parsed.ui.view;
          }
        }
      } catch (error) {
        state.docs = [];
      }
    }

    if (!state.docs.length) {
      Docs.create(UltraContent.WELCOME);
    }

    if (!state.docs.some((doc) => doc.id === state.activeId)) {
      state.activeId = state.docs[0].id;
    }

    applyUiState();
    syncMobileMode();
    UI.renderDocs();
    Editor.loadActive();
    Design.sync();
    Save.schedule();

    try {
      const info = await Native.request('app-info', {}, 8000);
      $('#stSync').textContent = 'v' + (info.version || '1.0.0') + ' · Local';
    } catch (error) {
      $('#stSync').textContent = 'Local';
    }

    UI.status('Ready · everything saves locally', true);
    Images.prune();

    setTimeout(() => {
      editor.focus();
      editor.setSelectionRange(0, 0);
    }, 60);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  window.UltraApp = {
    state,
    render: () => Render.now(),
    exportHtml: () => Exporter.saveHtml(),
    exportPdf: () => Exporter.savePdf(),
    handleBack: () => (UI.handleBack() ? 'handled' : 'exit')
  };
})();

