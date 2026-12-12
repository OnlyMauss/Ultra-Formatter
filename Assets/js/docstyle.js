/*
 * Ultra Formatter — document themes.
 * One stylesheet powers the preview, the exported HTML and the printed PDF,
 * so what you see is what you publish.
 */
(function (global) {
  'use strict';

  const SANS = '"Segoe UI Variable Text", "Segoe UI", system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif';
  const DISPLAY = '"Segoe UI Variable Display", "Segoe UI", system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif';
  const SERIF = 'Cambria, Georgia, "Times New Roman", Times, serif';
  const MONO = '"Cascadia Code", "Cascadia Mono", Consolas, "SF Mono", ui-monospace, monospace';
  const HUMANIST = '"Segoe UI Variable Text", "Segoe UI", Tahoma, Verdana, sans-serif';
  const GEOMETRIC = '"Century Gothic", "Avenir Next", Avenir, "Segoe UI", Futura, sans-serif';
  const ROUNDED = '"Segoe UI Variable Display", "Segoe UI", "Trebuchet MS", "Nunito", "Varela Round", sans-serif';
  const CONSOLAS = 'Consolas, "Courier New", monospace';
  const COURIER = '"Courier New", Courier, "Lucida Console", monospace';
  const UI_MONO = 'ui-monospace, "SF Mono", Menlo, Monaco, Consolas, monospace';
  const FIRA = '"Fira Code", "JetBrains Mono", "Cascadia Code", Consolas, monospace';

  const BODY_FONTS = {
    theme: null,
    sans: SANS,
    serif: SERIF,
    humanist: HUMANIST,
    geometric: GEOMETRIC,
    rounded: ROUNDED,
    mono: MONO
  };

  const HEADING_FONTS = {
    theme: null,
    sans: SANS,
    display: DISPLAY,
    serif: SERIF,
    rounded: ROUNDED,
    humanist: HUMANIST,
    mono: MONO
  };

  const CODE_FONTS = {
    theme: null,
    cascadia: MONO,
    consolas: CONSOLAS,
    courier: COURIER,
    ui: UI_MONO,
    fira: FIRA
  };

  const FONT_OPTIONS = {
    body: [
      { value: 'theme', label: 'Theme default' },
      { value: 'sans', label: 'Sans — Segoe UI' },
      { value: 'serif', label: 'Serif — Cambria / Georgia' },
      { value: 'humanist', label: 'Humanist — Segoe / Verdana' },
      { value: 'geometric', label: 'Geometric — Century Gothic' },
      { value: 'rounded', label: 'Rounded — Trebuchet' },
      { value: 'mono', label: 'Monospace' }
    ],
    heading: [
      { value: 'theme', label: 'Theme default' },
      { value: 'sans', label: 'Sans — Segoe UI' },
      { value: 'display', label: 'Display — Segoe Display' },
      { value: 'serif', label: 'Serif — Cambria / Georgia' },
      { value: 'rounded', label: 'Rounded — Trebuchet' },
      { value: 'humanist', label: 'Humanist — Segoe / Verdana' },
      { value: 'mono', label: 'Monospace' }
    ],
    code: [
      { value: 'theme', label: 'Theme default' },
      { value: 'cascadia', label: 'Cascadia Code / Mono' },
      { value: 'consolas', label: 'Consolas' },
      { value: 'courier', label: 'Courier New' },
      { value: 'ui', label: 'System UI mono' },
      { value: 'fira', label: 'Fira / JetBrains Code' }
    ]
  };

  const PAGE_SIZES = {
    A3: { width: 297, height: 420, label: 'A3' },
    A4: { width: 210, height: 297, label: 'A4' },
    A5: { width: 148, height: 210, label: 'A5' },
    B5: { width: 176, height: 250, label: 'B5' },
    Letter: { width: 215.9, height: 279.4, label: 'Letter' },
    Legal: { width: 215.9, height: 355.6, label: 'Legal' },
    Tabloid: { width: 279.4, height: 431.8, label: 'Tabloid' },
    Executive: { width: 184.15, height: 266.7, label: 'Executive' }
  };

  function hexToRgb(hex) {
    let value = String(hex || '').trim().replace('#', '');
    if (value.length === 3) {
      value = value.split('').map((c) => c + c).join('');
    }
    if (!/^[0-9a-f]{6}$/i.test(value)) return null;
    return {
      r: parseInt(value.slice(0, 2), 16),
      g: parseInt(value.slice(2, 4), 16),
      b: parseInt(value.slice(4, 6), 16)
    };
  }

  function rgba(hex, alpha) {
    const rgb = hexToRgb(hex);
    if (!rgb) return 'rgba(109, 74, 255, ' + alpha + ')';
    return 'rgba(' + rgb.r + ', ' + rgb.g + ', ' + rgb.b + ', ' + alpha + ')';
  }

  function shade(hex, amount) {
    const rgb = hexToRgb(hex);
    if (!rgb) return hex;
    const mix = amount < 0 ? 0 : 255;
    const ratio = Math.abs(amount);
    const channel = (value) => Math.round(value + (mix - value) * ratio);
    return '#' + [channel(rgb.r), channel(rgb.g), channel(rgb.b)]
      .map((value) => value.toString(16).padStart(2, '0')).join('');
  }

  function isHex(value) {
    return /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(String(value || '').trim());
  }

  // ------------------------------------------------------------------ themes

  const THEMES = {
    report: {
      label: 'Report',
      accent: '#6d4aff',
      baseSize: 16,
      dark: false,
      vars: {
        fg: '#1b2330', muted: '#5b6678', faint: '#8a94a6',
        border: '#e3e7ef', strong: '#cdd4e0',
        surface: '#f5f7fb', surface2: '#eceff6', quote: '#f7f8fd',
        link: '#5b3df5', font: SANS, head: SANS,
        tokKw: '#7c3aed', tokStr: '#0f7b4f', tokNum: '#b45309', tokCom: '#8b95a5',
        tokFn: '#1d64d8', tokType: '#0e7490', tokAttr: '#9a3412', tokTag: '#b91c1c',
        tokMeta: '#7c3aed', tokPunc: '#64748b', tokVar: '#0f766e'
      },
      extra: `
.ultra-doc h1 { padding-bottom: .3em; border-bottom: 2px solid var(--doc-accent); }
.ultra-doc h2 { padding-left: .55em; border-left: 4px solid var(--doc-accent); }
.ultra-doc .doc-title { background: linear-gradient(120deg, var(--doc-fg) 20%, var(--doc-accent) 130%); -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent; }
.ultra-doc .callout { border-left-width: 4px; }
`
    },

    academic: {
      label: 'Academic',
      accent: '#7a2e2e',
      baseSize: 16,
      dark: false,
      vars: {
        fg: '#1e1e1c', muted: '#575752', faint: '#85857d',
        border: '#dcdcd4', strong: '#bdbdb2',
        surface: '#f6f6f1', surface2: '#eeeeE6', quote: '#f8f8f3',
        link: '#24506e', font: SERIF, head: SERIF,
        tokKw: '#6b21a8', tokStr: '#3f6212', tokNum: '#9a3412', tokCom: '#8a8a80',
        tokFn: '#1e4e79', tokType: '#0f5e5e', tokAttr: '#92400e', tokTag: '#9f1239',
        tokMeta: '#6b21a8', tokPunc: '#6b6b63', tokVar: '#115e59'
      },
      extra: `
.ultra-doc { text-align: justify; hyphens: auto; }
.ultra-doc h1, .ultra-doc h2, .ultra-doc h3, .ultra-doc .doc-title, .ultra-doc .doc-subtitle, .ultra-doc .doc-byline, .ultra-doc .cover { text-align: center; }
.ultra-doc h1 { font-weight: 600; font-size: 1.75em; letter-spacing: .02em; }
.ultra-doc h2 { font-weight: 600; font-style: italic; font-size: 1.32em; }
.ultra-doc h3 { font-weight: 600; font-size: 1.12em; }
.ultra-doc .doc-head { text-align: center; border-bottom: 1px solid var(--doc-border); }
.ultra-doc .doc-title { font-weight: 600; letter-spacing: .01em; font-size: 2.1em; }
.ultra-doc .doc-kicker { letter-spacing: .22em; }
.ultra-doc p { text-indent: 1.4em; }
.ultra-doc p:first-of-type, .ultra-doc li p, .ultra-doc blockquote p, .ultra-doc td p, .ultra-doc .callout p, .ultra-doc figcaption, .ultra-doc .doc-subtitle, .ultra-doc .toc p { text-indent: 0; }
.ultra-doc table { font-size: .92em; }
.ultra-doc th { border-top: 2px solid var(--doc-fg); border-bottom: 1px solid var(--doc-fg); }
.ultra-doc td { border-bottom: 0; }
.ultra-doc tbody tr:last-child td { border-bottom: 1px solid var(--doc-strong); }
.ultra-doc thead th { background: transparent; }
.ultra-doc .code-block, .ultra-doc .callout, .ultra-doc .toc, .ultra-doc .footnotes { text-align: left; }
.ultra-doc blockquote { border-left: 1px solid var(--doc-strong); font-style: italic; }
`
    },

    modern: {
      label: 'Modern',
      accent: '#f43f5e',
      baseSize: 16,
      dark: false,
      vars: {
        fg: '#14161c', muted: '#5c6472', faint: '#9098a8',
        border: '#e8eaf0', strong: '#d2d7e2',
        surface: '#f7f8fb', surface2: '#eff1f7', quote: '#faf9fb',
        link: '#e11d48', font: SANS, head: DISPLAY,
        tokKw: '#be123c', tokStr: '#047857', tokNum: '#b45309', tokCom: '#94a3b8',
        tokFn: '#4338ca', tokType: '#0e7490', tokAttr: '#9a3412', tokTag: '#be123c',
        tokMeta: '#7c3aed', tokPunc: '#64748b', tokVar: '#0f766e'
      },
      extra: `
.ultra-doc h1, .ultra-doc h2, .ultra-doc h3 { font-weight: 800; letter-spacing: -.025em; }
.ultra-doc h1 { font-size: 2.4em; line-height: 1.05; }
.ultra-doc h2 { font-size: 1.55em; }
.ultra-doc h2::before { content: ""; display: block; width: 2.2em; height: 3px; border-radius: 3px; background: linear-gradient(90deg, var(--doc-accent), color-mix(in srgb, var(--doc-accent) 20%, transparent)); margin-bottom: .5em; }
.ultra-doc .doc-title { font-size: 3em; font-weight: 800; letter-spacing: -.035em; line-height: 1.02; }
.ultra-doc .doc-kicker { color: var(--doc-accent); font-weight: 700; letter-spacing: .16em; }
.ultra-doc .doc-head { border-bottom: 0; padding-bottom: 0; }
.ultra-doc .callout { border-radius: 12px; border-left: 0; border-top: 2px solid var(--doc-accent); }
.ultra-doc .code-block { border-radius: 12px; }
.ultra-doc .toc { border-radius: 12px; border-left: 3px solid var(--doc-accent); }
.ultra-doc .cover { background: linear-gradient(160deg, color-mix(in srgb, var(--doc-accent) 9%, var(--doc-bg)), var(--doc-bg) 58%); }
`
    },

    github: {
      label: 'GitHub',
      accent: '#0969da',
      baseSize: 16,
      dark: false,
      vars: {
        fg: '#1f2328', muted: '#59636e', faint: '#818b98',
        border: '#d1d9e0', strong: '#b7c0ca',
        surface: '#f6f8fa', surface2: '#eff2f5', quote: '#f6f8fa',
        link: '#0969da', font: SANS, head: SANS,
        tokKw: '#cf222e', tokStr: '#0a3069', tokNum: '#0550ae', tokCom: '#6e7781',
        tokFn: '#8250df', tokType: '#953800', tokAttr: '#0550ae', tokTag: '#116329',
        tokMeta: '#8250df', tokPunc: '#6e7781', tokVar: '#953800'
      },
      extra: `
.ultra-doc h1 { font-size: 2em; font-weight: 600; padding-bottom: .3em; border-bottom: 1px solid var(--doc-border); }
.ultra-doc h2 { font-size: 1.5em; font-weight: 600; padding-bottom: .3em; border-bottom: 1px solid var(--doc-border); }
.ultra-doc h3 { font-size: 1.25em; font-weight: 600; }
.ultra-doc h4, .ultra-doc h5, .ultra-doc h6 { font-weight: 600; }
.ultra-doc .doc-title { font-size: 2.1em; font-weight: 600; letter-spacing: -.01em; }
.ultra-doc .doc-head { border-bottom: 0; }
.ultra-doc .callout { border-radius: 6px; }
.ultra-doc .callout-title { font-weight: 600; }
.ultra-doc table tr:nth-child(2n) td { background: var(--doc-surface); }
.ultra-doc code.inline-code { font-size: 85%; }
.ultra-doc .code-block { border-radius: 6px; }
.ultra-doc .doc-byline { color: var(--doc-muted); }
`
    },

    newspaper: {
      label: 'Newspaper',
      accent: '#9a1c1c',
      baseSize: 16,
      dark: false,
      vars: {
        fg: '#151412', muted: '#54514a', faint: '#8b877e',
        border: '#ddd8ce', strong: '#b5afa3',
        surface: '#f7f5ef', surface2: '#efece4', quote: '#faf8f2',
        link: '#8a1c1c', font: SERIF, head: SERIF,
        tokKw: '#7c2d12', tokStr: '#365314', tokNum: '#9a3412', tokCom: '#8b877e',
        tokFn: '#1e4e79', tokType: '#115e59', tokAttr: '#7c2d12', tokTag: '#991b1b',
        tokMeta: '#6b21a8', tokPunc: '#57534e', tokVar: '#134e4a'
      },
      extra: `
.ultra-doc { text-align: justify; hyphens: auto; }
.ultra-doc h1, .ultra-doc h2, .ultra-doc h3, .ultra-doc h4 { text-align: left; }
.ultra-doc h1 { font-size: 1.9em; letter-spacing: .01em; font-weight: 700; }
.ultra-doc h2 { font-size: 1.02em; text-transform: uppercase; letter-spacing: .12em; font-weight: 700; padding-bottom: .25em; border-bottom: 1px solid var(--doc-strong); }
.ultra-doc h3 { font-size: 1.15em; font-style: italic; font-weight: 600; }
.ultra-doc .doc-head { text-align: center; border-bottom: 3px double var(--doc-fg); padding-bottom: 1.3em; }
.ultra-doc .doc-title { font-size: 3.15em; line-height: 1.02; font-weight: 700; letter-spacing: -.01em; }
.ultra-doc .doc-kicker { display: inline-block; padding: .25em .8em; border-top: 2px solid var(--doc-accent); border-bottom: 1px solid var(--doc-accent); color: var(--doc-accent); font-weight: 700; }
.ultra-doc .doc-byline { text-transform: uppercase; letter-spacing: .12em; font-size: .68em; justify-content: center; }
.ultra-doc p { text-indent: 1.4em; }
.ultra-doc p:first-of-type, .ultra-doc li p, .ultra-doc blockquote p, .ultra-doc td p, .ultra-doc .callout p, .ultra-doc .doc-subtitle, .ultra-doc figcaption { text-indent: 0; }
.ultra-doc .block-lead::first-letter, .ultra-doc .block-dropcap::first-letter { float: left; font-size: 3.2em; line-height: .84; padding: .06em .1em 0 0; color: var(--doc-accent); font-weight: 700; }
.ultra-doc blockquote { border-left: 0; border-top: 1px solid var(--doc-strong); border-bottom: 1px solid var(--doc-strong); text-align: center; font-style: italic; color: var(--doc-fg); padding: .9em 1.5em; }
.ultra-doc .table-wrap, .ultra-doc .code-block, .ultra-doc .callout, .ultra-doc .toc, .ultra-doc .footnotes { text-align: left; }
.ultra-doc th { background: transparent; border-top: 2px solid var(--doc-fg); border-bottom: 1px solid var(--doc-fg); text-transform: uppercase; letter-spacing: .06em; font-size: .82em; }
.ultra-doc td { border-bottom: 1px dotted var(--doc-border); }
`
    },

    letter: {
      label: 'Letter',
      accent: '#33546e',
      baseSize: 16,
      dark: false,
      vars: {
        fg: '#22252a', muted: '#5a6068', faint: '#8b9199',
        border: '#e1e4e8', strong: '#c6cbd2',
        surface: '#f6f7f9', surface2: '#eef0f3', quote: '#f8f9fa',
        link: '#2b5876', font: SERIF, head: SERIF,
        tokKw: '#6b21a8', tokStr: '#3f6212', tokNum: '#9a3412', tokCom: '#8b9199',
        tokFn: '#1e4e79', tokType: '#0f5e5e', tokAttr: '#92400e', tokTag: '#9f1239',
        tokMeta: '#6b21a8', tokPunc: '#6b6b63', tokVar: '#115e59'
      },
      extra: `
.ultra-doc { letter-spacing: .002em; }
.ultra-doc .doc-head { border-bottom: 1px solid var(--doc-strong); padding-bottom: 1.1em; }
.ultra-doc .doc-title { font-size: 1.95em; font-weight: 600; letter-spacing: .01em; }
.ultra-doc .doc-subtitle { font-style: italic; }
.ultra-doc .doc-kicker { letter-spacing: .24em; color: var(--doc-muted); }
.ultra-doc h1 { font-size: 1.55em; font-weight: 600; }
.ultra-doc h2 { font-size: 1.2em; font-weight: 600; font-style: italic; }
.ultra-doc h3 { font-size: 1.05em; font-weight: 600; }
.ultra-doc p { margin-bottom: 1em; }
.ultra-doc blockquote { border-left: 2px solid var(--doc-strong); font-style: italic; }
.ultra-doc .callout { border-radius: 2px; }
.ultra-doc .code-block { border-radius: 2px; }
`
    },

    minimal: {
      label: 'Minimal',
      accent: '#2563eb',
      baseSize: 16,
      dark: false,
      vars: {
        fg: '#2b2f36', muted: '#6a707a', faint: '#9aa0a9',
        border: '#eceef1', strong: '#dcdfe4',
        surface: '#f7f8f9', surface2: '#f0f1f3', quote: '#fafafa',
        link: '#2563eb', font: SANS, head: SANS,
        tokKw: '#7c3aed', tokStr: '#15803d', tokNum: '#b45309', tokCom: '#a1a1aa',
        tokFn: '#2563eb', tokType: '#0e7490', tokAttr: '#9a3412', tokTag: '#b91c1c',
        tokMeta: '#7c3aed', tokPunc: '#71717a', tokVar: '#0f766e'
      },
      extra: `
.ultra-doc h1 { font-size: 2em; font-weight: 650; letter-spacing: -.02em; }
.ultra-doc h2 { font-size: 1.18em; font-weight: 650; letter-spacing: -.01em; }
.ultra-doc h3 { font-size: 1.02em; font-weight: 650; }
.ultra-doc h4, .ultra-doc h5, .ultra-doc h6 { font-weight: 650; }
.ultra-doc .doc-head { border-bottom: 0; }
.ultra-doc .doc-title { font-size: 2.5em; font-weight: 650; letter-spacing: -.035em; }
.ultra-doc .doc-kicker { color: var(--doc-faint); font-weight: 600; }
.ultra-doc .doc-byline { font-size: .8em; }
.ultra-doc .code-block, .ultra-doc .callout, .ultra-doc .toc, .ultra-doc table { border: 0; background: var(--doc-surface); }
.ultra-doc th { background: transparent; border-bottom: 1px solid var(--doc-border); }
.ultra-doc td { border-bottom: 1px solid var(--doc-border); }
.ultra-doc .callout { border-left: 3px solid var(--doc-accent); }
.ultra-doc blockquote { border-left: 2px solid var(--doc-strong); background: transparent; }
`
    },

    notion: {
      label: 'Notion',
      accent: '#2383e2',
      baseSize: 16,
      dark: false,
      vars: {
        fg: '#37352f', muted: '#73726e', faint: '#9b9a97',
        border: '#e9e9e7', strong: '#d3d1cb',
        surface: '#f7f7f5', surface2: '#f1f1ef', quote: '#f7f7f5',
        link: '#2383e2', font: SANS, head: SANS,
        tokKw: '#ad1a72', tokStr: '#0f7b6c', tokNum: '#b45309', tokCom: '#9b9a97',
        tokFn: '#1d64d8', tokType: '#0f7b6c', tokAttr: '#9a3412', tokTag: '#b91c1c',
        tokMeta: '#7c3aed', tokPunc: '#73726e', tokVar: '#0f766e'
      },
      extra: `
.ultra-doc h1 { font-size: 2.1em; font-weight: 700; letter-spacing: -.02em; margin-top: 1.2em; }
.ultra-doc h2 { font-size: 1.5em; font-weight: 650; margin-top: 1.4em; }
.ultra-doc h3 { font-size: 1.2em; font-weight: 650; }
.ultra-doc h4 { font-size: 1.05em; font-weight: 650; }
.ultra-doc .doc-head { border-bottom: 0; }
.ultra-doc .doc-title { font-size: 2.6em; font-weight: 700; letter-spacing: -.025em; }
.ultra-doc .doc-kicker { color: var(--doc-muted); font-weight: 600; }
.ultra-doc .code-block { border: 0; background: var(--doc-surface); }
.ultra-doc .code-head { border-bottom: 0; }
.ultra-doc .callout { border-left: 3px solid var(--doc-accent); border-radius: 4px; }
.ultra-doc th { background: transparent; border-bottom: 1px solid var(--doc-border); }
.ultra-doc td { border-bottom: 1px solid var(--doc-border); }
.ultra-doc table tr:nth-child(2n) td { background: transparent; }
.ultra-doc blockquote { border-left: 3px solid var(--doc-fg); background: transparent; }
`
    },

    midnight: {
      label: 'Midnight',
      accent: '#8b5cf6',
      baseSize: 16,
      dark: true,
      vars: {
        fg: '#d8deec', muted: '#9aa6bf', faint: '#6b7890',
        border: '#263044', strong: '#364259',
        surface: '#151c2b', surface2: '#1b2334', quote: '#141a28',
        link: '#a78bfa', font: SANS, head: DISPLAY,
        tokKw: '#c4b5fd', tokStr: '#86efac', tokNum: '#fbbf24', tokCom: '#64748b',
        tokFn: '#7dd3fc', tokType: '#5eead4', tokAttr: '#fdba74', tokTag: '#fca5a5',
        tokMeta: '#d8b4fe', tokPunc: '#94a3b8', tokVar: '#5eead4'
      },
      extra: `
.ultra-doc { background: radial-gradient(1200px 500px at 100% 0%, rgba(139,92,246,.12), transparent 60%), var(--doc-bg); }
.ultra-doc h1 { font-size: 2.3em; font-weight: 750; letter-spacing: -.02em; }
.ultra-doc h2 { font-size: 1.5em; font-weight: 700; }
.ultra-doc h3 { font-size: 1.2em; font-weight: 650; }
.ultra-doc .doc-head { border-bottom: 1px solid var(--doc-border); }
.ultra-doc .doc-title { background: linear-gradient(120deg, #fff, var(--doc-accent)); -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent; }
.ultra-doc .doc-kicker { color: var(--doc-accent); font-weight: 700; letter-spacing: .2em; }
.ultra-doc .code-block { background: #0d1320; }
.ultra-doc .callout { border-color: rgba(255,255,255,.07); background: rgba(255,255,255,.035); }
.ultra-doc .toc { background: rgba(255,255,255,.03); }
.ultra-doc th { background: rgba(255,255,255,.045); }
.ultra-doc td { border-bottom-color: var(--doc-border); }
.ultra-doc .cover { background: radial-gradient(900px 600px at 20% 0%, rgba(139,92,246,.22), transparent 65%), linear-gradient(180deg, #0e1422, #0a0f19); }
`
    },

    terminal: {
      label: 'Terminal',
      accent: '#4ade80',
      baseSize: 15,
      dark: true,
      vars: {
        fg: '#d3e4d6', muted: '#8fa895', faint: '#647a6b',
        border: '#223026', strong: '#33473a',
        surface: '#0e1511', surface2: '#121a15', quote: '#0d1410',
        link: '#86efac', font: MONO, head: MONO,
        tokKw: '#86efac', tokStr: '#fde68a', tokNum: '#fca5a5', tokCom: '#5c7264',
        tokFn: '#7dd3fc', tokType: '#5eead4', tokAttr: '#fdba74', tokTag: '#fca5a5',
        tokMeta: '#c4b5fd', tokPunc: '#94a3b8', tokVar: '#5eead4'
      },
      extra: `
.ultra-doc { background: linear-gradient(180deg, rgba(74,222,128,.045), transparent 240px), var(--doc-bg); }
.ultra-doc h1::before { content: "# "; color: var(--doc-accent); }
.ultra-doc h2::before { content: "## "; color: var(--doc-accent); }
.ultra-doc h3::before { content: "### "; color: var(--doc-accent); }
.ultra-doc h1, .ultra-doc h2, .ultra-doc h3, .ultra-doc h4 { font-weight: 600; letter-spacing: -.01em; }
.ultra-doc .doc-title { font-size: 2.2em; letter-spacing: -.02em; }
.ultra-doc .doc-kicker { color: var(--doc-accent); }
.ultra-doc .doc-head { border-bottom: 1px dashed var(--doc-border); }
.ultra-doc .code-block, .ultra-doc .callout, .ultra-doc .toc, .ultra-doc table, .ultra-doc .code-block .code-head { border-radius: 0; }
.ultra-doc .code-head { background: #0a100c; border-bottom-style: dashed; }
.ultra-doc .callout { border-style: dashed; }
.ultra-doc blockquote { border-left: 2px solid var(--doc-accent); font-style: normal; color: var(--doc-muted); }
.ultra-doc th { background: rgba(74,222,128,.07); border-bottom: 1px solid var(--doc-accent); }
.ultra-doc td { border-bottom: 1px dashed var(--doc-border); }
.ultra-doc .doc-head, .ultra-doc .code-block, .ultra-doc .callout, .ultra-doc .toc, .ultra-doc .footnotes, .ultra-doc table { background: transparent; }
.ultra-doc .cover { background: radial-gradient(900px 500px at 50% 0%, rgba(74,222,128,.12), transparent 60%), #0a0f0c; }
`
    },

    slate: {
      label: 'Slate',
      accent: '#0e7490',
      baseSize: 16,
      dark: false,
      vars: {
        fg: '#1e293b', muted: '#5b6b7f', faint: '#8a99ab',
        border: '#e0e6ed', strong: '#c8d2dd',
        surface: '#f3f6f9', surface2: '#eaeff5', quote: '#f6f9fb',
        link: '#0e7490', font: SANS, head: SANS,
        tokKw: '#9d174d', tokStr: '#166534', tokNum: '#b45309', tokCom: '#8a99ab',
        tokFn: '#1d4ed8', tokType: '#0e7490', tokAttr: '#9a3412', tokTag: '#b91c1c',
        tokMeta: '#7c3aed', tokPunc: '#64748b', tokVar: '#0f766e'
      },
      extra: `
.ultra-doc h1 { font-size: 2.15em; font-weight: 700; letter-spacing: -.02em; padding-bottom: .3em; border-bottom: 1px solid var(--doc-strong); }
.ultra-doc h2 { font-size: 1.42em; font-weight: 650; }
.ultra-doc h3 { font-size: 1.16em; font-weight: 650; }
.ultra-doc .doc-head { border-bottom: 1px solid var(--doc-border); }
.ultra-doc .doc-title { font-size: 2.45em; font-weight: 750; letter-spacing: -.03em; }
.ultra-doc .doc-kicker { color: var(--doc-accent); font-weight: 650; letter-spacing: .18em; }
.ultra-doc .callout { border-radius: 8px; border-left: 3px solid var(--doc-accent); background: var(--doc-surface); }
.ultra-doc table { font-size: .94em; }
.ultra-doc th { text-transform: uppercase; font-size: .78em; letter-spacing: .06em; color: var(--doc-muted); }
.ultra-doc .cover { background: linear-gradient(150deg, #0f2430, #0e7490 160%); color: #e6f3f7; }
.ultra-doc .cover .cover-title, .ultra-doc .cover .cover-author { color: #fff; }
.ultra-doc .cover .cover-subtitle, .ultra-doc .cover .cover-description, .ultra-doc .cover .cover-date, .ultra-doc .cover .cover-kicker { color: rgba(255,255,255,.78); }
`
    },

    wiki: {
      label: 'Wiki',
      accent: '#3366cc',
      baseSize: 16,
      dark: false,
      vars: {
        fg: '#202122', muted: '#54595d', faint: '#72777d',
        border: '#a2a9b1', strong: '#c8ccd1',
        surface: '#f8f9fa', surface2: '#eaecf0', quote: '#f8f9fa',
        link: '#3366cc', font: SANS, head: SERIF,
        tokKw: '#6f42c1', tokStr: '#1b7a3d', tokNum: '#b45309', tokCom: '#72777d',
        tokFn: '#1d64d8', tokType: '#0e7490', tokAttr: '#9a3412', tokTag: '#b91c1c',
        tokMeta: '#6f42c1', tokPunc: '#54595d', tokVar: '#0f766e'
      },
      extra: `
.ultra-doc { line-height: 1.65; }
.ultra-doc .doc-head { border-bottom: 1px solid var(--doc-border); padding-bottom: .65em; }
.ultra-doc .doc-title { font-family: var(--doc-font-serif); font-size: 2.55em; font-weight: 400; line-height: 1.2; letter-spacing: -.01em; }
.ultra-doc .doc-subtitle { font-size: 1.02em; color: var(--doc-muted); }
.ultra-doc .doc-kicker { color: var(--doc-muted); font-weight: 600; letter-spacing: .14em; text-transform: uppercase; }
.ultra-doc h1 { font-family: var(--doc-font-serif); font-size: 1.85em; font-weight: 400; padding-bottom: .22em; border-bottom: 1px solid var(--doc-border); }
.ultra-doc h2 { font-family: var(--doc-font-serif); font-size: 1.45em; font-weight: 400; padding-bottom: .18em; border-bottom: 1px solid var(--doc-border); }
.ultra-doc h3 { font-size: 1.15em; font-weight: 600; }
.ultra-doc h4, .ultra-doc h5, .ultra-doc h6 { font-weight: 600; }
.ultra-doc .toc { display: table; min-width: 17em; padding: 1em 1.35em; background: var(--doc-surface); border: 1px solid var(--doc-border); }
.ultra-doc .toc-title { text-align: center; font-weight: 600; }
.ultra-doc .toc-list { margin: .55em 0 0; }
.ultra-doc table { border-collapse: collapse; }
.ultra-doc th, .ultra-doc td { border: 1px solid var(--doc-border); padding: .4em .65em; }
.ultra-doc th { background: var(--doc-surface-2); text-align: left; }
.ultra-doc thead th { background: var(--doc-surface-2); }
.ultra-doc table tr:nth-child(2n) td { background: var(--doc-surface); }
.ultra-doc .card, .ultra-doc .panel, .ultra-doc .column { background: var(--doc-surface); border-color: var(--doc-border); border-radius: 2px; }
.ultra-doc .card-title, .ultra-doc .column-title { background: var(--doc-surface-2); color: var(--doc-fg); }
.ultra-doc .callout { background: var(--doc-surface); border-radius: 2px; }
.ultra-doc .code-block { border-radius: 2px; }
.ultra-doc blockquote { background: var(--doc-surface); border-left: 3px solid var(--doc-border); }
.ultra-doc .pull-quote { border-left: 3px solid var(--doc-accent); }
.ultra-doc .details { border-color: var(--doc-border); border-radius: 2px; }
.ultra-doc .wiki-figure { margin: 1.4em 0; text-align: center; }
.ultra-doc .wiki-figure svg { max-width: 100%; height: auto; }
.ultra-doc .wiki-figure figcaption { margin-top: .5em; font-size: .86em; color: var(--doc-muted); }
`
    }
  };

  const THEME_ORDER = ['report', 'academic', 'modern', 'github', 'newspaper', 'letter', 'minimal', 'notion', 'wiki', 'midnight', 'terminal', 'slate'];

  // ------------------------------------------------------------------ base css

  function baseCss() {
    return `
.ultra-doc {
  --doc-bg: #ffffff;
  --doc-fg: #1b2330;
  --doc-muted: #5b6678;
  --doc-faint: #8a94a6;
  --doc-accent: #6d4aff;
  --doc-accent-soft: rgba(109, 74, 255, .1);
  --doc-border: #e3e7ef;
  --doc-strong: #cdd4e0;
  --doc-surface: #f5f7fb;
  --doc-surface-2: #eceff6;
  --doc-quote: #f7f8fd;
  --doc-link: #5b3df5;
  --doc-font: ${SANS};
  --doc-head-font: ${SANS};
  --doc-mono: ${MONO};
  --doc-font-sans: ${SANS};
  --doc-font-serif: ${SERIF};
  --doc-font-display: ${DISPLAY};
  --doc-font-humanist: ${HUMANIST};
  --doc-font-geometric: ${GEOMETRIC};
  --doc-font-rounded: ${ROUNDED};
  --doc-size: 16px;
  --doc-line: 1.7;
  --doc-radius: 8px;
  --doc-pad: 64px;
  --doc-space: 1em;
  --doc-h1: 2.05em;
  --doc-h2: 1.45em;
  --doc-h3: 1.18em;
  --tok-kw: #7c3aed;
  --tok-str: #0f7b4f;
  --tok-num: #b45309;
  --tok-com: #8b95a5;
  --tok-fn: #1d64d8;
  --tok-type: #0e7490;
  --tok-attr: #9a3412;
  --tok-tag: #b91c1c;
  --tok-meta: #7c3aed;
  --tok-punc: #64748b;
  --tok-var: #0f766e;
  box-sizing: border-box;
  background: var(--doc-bg);
  color: var(--doc-fg);
  font-family: var(--doc-font);
  font-size: var(--doc-size);
  line-height: var(--doc-line);
  text-align: left;
  word-wrap: break-word;
  overflow-wrap: break-word;
  -webkit-font-smoothing: antialiased;
  print-color-adjust: exact;
  -webkit-print-color-adjust: exact;
  padding: var(--doc-pad);
  min-height: var(--doc-page-height, 100%);
}
.ultra-doc *, .ultra-doc *::before, .ultra-doc *::after { box-sizing: border-box; }
.ultra-doc > *:first-child { margin-top: 0; }
.ultra-doc > *:last-child { margin-bottom: 0; }

.ultra-doc p { margin: 0 0 1em; }
.ultra-doc strong, .ultra-doc b { font-weight: 700; }
.ultra-doc em, .ultra-doc i { font-style: italic; }
.ultra-doc u { text-decoration: underline; text-underline-offset: .16em; }
.ultra-doc s, .ultra-doc del { text-decoration: line-through; text-decoration-thickness: .08em; }
.ultra-doc mark { background: #fef08a; color: inherit; padding: .04em .18em; border-radius: 3px; }
.ultra-doc small { font-size: .85em; }
.ultra-doc sup, .ultra-doc sub { font-size: .72em; line-height: 0; }
.ultra-doc abbr { text-decoration: underline dotted; cursor: help; }
.ultra-doc a { color: var(--doc-link); text-decoration: underline; text-decoration-color: color-mix(in srgb, var(--doc-link) 35%, transparent); text-underline-offset: .16em; text-decoration-thickness: .06em; }
.ultra-doc a:hover { text-decoration-color: currentColor; }
.ultra-doc hr { border: 0; border-top: 1px solid var(--doc-border); margin: 2em 0; }
.ultra-doc hr.inline-rule { margin: 1.2em 0; }
.ultra-doc img { max-width: 100%; height: auto; }
.ultra-doc .inline-image { display: inline-block; vertical-align: middle; max-height: 1.4em; border-radius: 3px; }
.ultra-doc kbd {
  display: inline-block;
  padding: .1em .4em;
  font-family: var(--doc-mono);
  font-size: .8em;
  line-height: 1.5;
  color: var(--doc-fg);
  background: var(--doc-surface);
  border: 1px solid var(--doc-border);
  border-bottom-width: 2px;
  border-radius: 4px;
  white-space: nowrap;
}
.ultra-doc code {
  font-family: var(--doc-mono);
  font-size: .87em;
  font-feature-settings: "liga" 0;
}
.ultra-doc code.inline-code {
  padding: .13em .38em;
  background: var(--doc-surface);
  border: 1px solid var(--doc-border);
  border-radius: 5px;
  white-space: break-spaces;
}
.ultra-doc .smallcaps { font-variant: small-caps; letter-spacing: .04em; }
.ultra-doc .spoiler {
  background: var(--doc-fg);
  color: transparent;
  border-radius: 3px;
  padding: 0 .12em;
  cursor: pointer;
  transition: background .15s ease, color .15s ease;
  text-shadow: none;
}
.ultra-doc .spoiler.revealed, .ultra-doc .spoiler:focus { background: var(--doc-surface); color: var(--doc-fg); }
.ultra-doc .mention { color: var(--doc-link); font-weight: 600; background: var(--doc-accent-soft); border-radius: 4px; padding: .04em .3em; }
.ultra-doc .issue-ref { color: var(--doc-link); font-weight: 600; }
.ultra-doc .inline-align { display: inline-block; }
.ultra-doc .inline-center { display: block; text-align: center; }
.ultra-doc .inline-right { display: block; text-align: right; }
.ultra-doc .inline-justify { display: block; text-align: justify; }

/* headings */
.ultra-doc h1, .ultra-doc h2, .ultra-doc h3, .ultra-doc h4, .ultra-doc h5, .ultra-doc h6 {
  font-family: var(--doc-head-font);
  color: var(--doc-fg);
  line-height: 1.24;
  letter-spacing: -.012em;
  margin: 1.6em 0 .55em;
  position: relative;
  scroll-margin-top: 1em;
}
.ultra-doc h1 { font-size: var(--doc-h1); font-weight: 750; }
.ultra-doc h2 { font-size: var(--doc-h2); font-weight: 700; }
.ultra-doc h3 { font-size: var(--doc-h3); font-weight: 650; }
.ultra-doc h4 { font-size: 1.04em; font-weight: 650; }
.ultra-doc h5 { font-size: .95em; font-weight: 650; text-transform: uppercase; letter-spacing: .07em; color: var(--doc-muted); }
.ultra-doc h6 { font-size: .86em; font-weight: 650; text-transform: uppercase; letter-spacing: .09em; color: var(--doc-faint); }
.ultra-doc .hnum { color: var(--doc-accent); font-weight: 700; margin-right: .45em; font-variant-numeric: tabular-nums; font-size: .82em; }
.ultra-doc .heading-anchor {
  margin-left: .35em;
  color: var(--doc-faint);
  text-decoration: none;
  opacity: 0;
  font-weight: 400;
  transition: opacity .15s ease;
}
.ultra-doc h1:hover .heading-anchor,
.ultra-doc h2:hover .heading-anchor,
.ultra-doc h3:hover .heading-anchor,
.ultra-doc h4:hover .heading-anchor { opacity: .45; }
.ultra-doc .heading-anchor:hover { opacity: .9 !important; color: var(--doc-accent); }

/* lists */
.ultra-doc ul, .ultra-doc ol { margin: 0 0 1.05em; padding-left: 1.55em; }
.ultra-doc li { margin: .28em 0; }
.ultra-doc li > .li-content > *:first-child { margin-top: 0; }
.ultra-doc li > .li-content > *:last-child { margin-bottom: 0; }
.ultra-doc li > .li-content > p { margin-bottom: .35em; }
.ultra-doc ul ul, .ultra-doc ol ol, .ultra-doc ul ol, .ultra-doc ol ul { margin: .3em 0 .2em; }
.ultra-doc ul { list-style: disc; }
.ultra-doc ul ul { list-style: circle; }
.ultra-doc ul ul ul { list-style: square; }
.ultra-doc li::marker { color: var(--doc-accent); font-size: .9em; }
.ultra-doc .list-loose > li { margin: .55em 0; }
.ultra-doc .task-list { list-style: none; padding-left: .2em; }
.ultra-doc .task-item { display: flex; align-items: flex-start; gap: .6em; margin: .32em 0; }
.ultra-doc .task-box { flex: none; padding-top: .18em; }
.ultra-doc .task-box input {
  appearance: none;
  -webkit-appearance: none;
  width: 1em;
  height: 1em;
  margin: 0;
  border: 1.5px solid var(--doc-strong);
  border-radius: 4px;
  background: var(--doc-bg);
  display: block;
  position: relative;
}
.ultra-doc .task-box input:checked { background: var(--doc-accent); border-color: var(--doc-accent); }
.ultra-doc .task-box input:checked::after {
  content: "";
  position: absolute;
  left: .22em; top: .08em;
  width: .32em; height: .55em;
  border: solid #fff;
  border-width: 0 .14em .14em 0;
  transform: rotate(42deg);
}
.ultra-doc .task-item .li-content { flex: 1; min-width: 0; }
.ultra-doc .task-done .li-content { color: var(--doc-muted); }
.ultra-doc .task-done .li-content > p:first-child { text-decoration: line-through; text-decoration-color: color-mix(in srgb, var(--doc-muted) 50%, transparent); }

.ultra-doc dl.definition-list { margin: 1.2em 0; }
.ultra-doc dl.definition-list dt { font-weight: 650; margin-top: .7em; }
.ultra-doc dl.definition-list dd { margin: .2em 0 .5em 1.4em; color: var(--doc-muted); }

/* tables */
.ultra-doc .table-wrap { margin: 1.35em 0; overflow-x: auto; }
.ultra-doc table {
  width: 100%;
  border-collapse: collapse;
  font-size: .94em;
  line-height: 1.55;
  font-variant-numeric: tabular-nums;
}
.ultra-doc caption {
  caption-side: bottom;
  padding: .6em .2em 0;
  font-size: .8em;
  color: var(--doc-muted);
  text-align: left;
  font-style: italic;
}
.ultra-doc th, .ultra-doc td {
  padding: .58em .75em;
  border-bottom: 1px solid var(--doc-border);
  text-align: left;
  vertical-align: top;
}
.ultra-doc th {
  background: var(--doc-surface);
  font-weight: 650;
  color: var(--doc-fg);
  border-bottom: 1.5px solid var(--doc-strong);
  white-space: nowrap;
}
.ultra-doc td p, .ultra-doc th p { margin: 0; }
.ultra-doc .align-center { text-align: center; }
.ultra-doc .align-right { text-align: right; }
.ultra-doc .align-left { text-align: left; }

/* quotes */
.ultra-doc blockquote {
  margin: 1.35em 0;
  padding: .55em 1.15em;
  border-left: 3px solid var(--doc-accent);
  background: var(--doc-quote);
  color: var(--doc-muted);
  border-radius: 0 var(--doc-radius) var(--doc-radius) 0;
}
.ultra-doc blockquote p:last-child { margin-bottom: 0; }
.ultra-doc blockquote cite {
  display: block;
  margin-top: .5em;
  font-size: .84em;
  font-style: normal;
  color: var(--doc-faint);
}
.ultra-doc blockquote cite::before { content: "— "; }
.ultra-doc blockquote.pull-quote {
  border-left: 0;
  background: transparent;
  text-align: center;
  font-size: 1.28em;
  line-height: 1.5;
  color: var(--doc-fg);
  padding: 1.1em 1.4em;
  border-top: 1px solid var(--doc-border);
  border-bottom: 1px solid var(--doc-border);
  border-radius: 0;
  font-style: italic;
}

/* code */
.ultra-doc .code-block {
  margin: 1.35em 0;
  border: 1px solid var(--doc-border);
  border-radius: var(--doc-radius);
  overflow: hidden;
  background: var(--doc-surface);
}
.ultra-doc .code-head {
  display: flex;
  align-items: center;
  gap: .7em;
  padding: .42em .8em .42em .9em;
  background: var(--doc-surface-2);
  border-bottom: 1px solid var(--doc-border);
  font-family: var(--doc-mono);
  font-size: .68em;
  letter-spacing: .09em;
  text-transform: uppercase;
  color: var(--doc-faint);
  min-height: 2.1em;
}
.ultra-doc .code-lang { color: var(--doc-muted); font-weight: 600; }
.ultra-doc .code-title { text-transform: none; letter-spacing: 0; font-size: 1.05em; color: var(--doc-faint); flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.ultra-doc .copy-btn {
  appearance: none;
  border: 1px solid var(--doc-border);
  background: var(--doc-bg);
  color: var(--doc-faint);
  font-family: var(--doc-font);
  font-size: .92em;
  letter-spacing: .02em;
  text-transform: none;
  padding: .3em .65em;
  border-radius: 4px;
  cursor: pointer;
  opacity: 0;
  transition: opacity .15s ease, color .15s ease;
  margin-left: auto;
  line-height: 1.3;
}
.ultra-doc .code-block:hover .copy-btn { opacity: 1; }
.ultra-doc .copy-btn:hover { color: var(--doc-fg); }
.ultra-doc .code-body { display: flex; align-items: flex-start; }
.ultra-doc .code-gutter {
  flex: none;
  padding: .95em .7em .95em .85em;
  text-align: right;
  font-family: var(--doc-mono);
  font-size: .82em;
  line-height: 1.65;
  color: var(--doc-faint);
  opacity: .65;
  border-right: 1px solid var(--doc-border);
  user-select: none;
  white-space: pre;
  font-variant-numeric: tabular-nums;
  background: color-mix(in srgb, var(--doc-surface-2) 55%, transparent);
}
.ultra-doc pre.code {
  flex: 1;
  min-width: 0;
  margin: 0;
  padding: .95em 1.05em 1em;
  overflow-x: auto;
  font-family: var(--doc-mono);
  font-size: .82em;
  line-height: 1.65;
  color: var(--doc-fg);
  tab-size: 2;
  white-space: pre;
}
.ultra-doc pre.code.code-wrap { white-space: pre-wrap; }
.ultra-doc pre.code code { font-size: 1em; background: none; border: 0; padding: 0; color: inherit; }
.ultra-doc .tok-kw { color: var(--tok-kw); }
.ultra-doc .tok-str { color: var(--tok-str); }
.ultra-doc .tok-num { color: var(--tok-num); }
.ultra-doc .tok-com { color: var(--tok-com); font-style: italic; }
.ultra-doc .tok-fn { color: var(--tok-fn); }
.ultra-doc .tok-type { color: var(--tok-type); }
.ultra-doc .tok-attr { color: var(--tok-attr); }
.ultra-doc .tok-tag { color: var(--tok-tag); }
.ultra-doc .tok-meta { color: var(--tok-meta); }
.ultra-doc .tok-punc { color: var(--tok-punc); }
.ultra-doc .tok-var { color: var(--tok-var); }

/* diffs */
.ultra-doc pre.code.diff { padding-left: 0; padding-right: 0; }
.ultra-doc .diff-line {
  display: block;
  padding: 0 1.05em;
  min-height: 1.65em;
  border-left: 3px solid transparent;
}
.ultra-doc .diff-add { background: rgba(46, 160, 67, .14); color: #1a7f37; border-left-color: #2da44e; }
.ultra-doc .diff-del { background: rgba(248, 81, 73, .13); color: #cf222e; border-left-color: #f85149; }
.ultra-doc .diff-hunk { background: rgba(84, 174, 255, .1); color: #4f6d8c; border-left-color: #54aeff; }
.ultra-doc .diff-file { color: var(--doc-muted); font-weight: 600; }
.ultra-doc .diff-note { color: var(--doc-muted); font-style: italic; }
.ultra-doc .diff-context { color: var(--doc-muted); }
.ultra-doc.is-diff .code-lang { color: var(--doc-fg); }

/* critic markup */
.ultra-doc ins.critic-add { background: rgba(46, 160, 67, .16); color: #17662c; text-decoration: none; border-radius: 2px; padding: 0 .12em; }
.ultra-doc del.critic-del { background: rgba(248, 81, 73, .15); color: #a40e26; border-radius: 2px; padding: 0 .12em; }
.ultra-doc mark.critic-mark { background: #fff3b0; color: inherit; }
.ultra-doc .critic-sub del { color: #a40e26; background: rgba(248, 81, 73, .14); }
.ultra-doc .critic-sub ins { color: #17662c; background: rgba(46, 160, 67, .16); text-decoration: none; }
.ultra-doc .critic-comment {
  border-bottom: 1px dashed var(--doc-faint);
  cursor: help;
  position: relative;
}
.ultra-doc .critic-comment::after { content: " ✎"; font-size: .8em; color: var(--doc-faint); }

/* callouts */
.ultra-doc .callout {
  --callout: #3b82f6;
  margin: 1.35em 0;
  padding: .85em 1.05em .9em;
  border: 1px solid color-mix(in srgb, var(--callout) 30%, transparent);
  border-left: 3px solid var(--callout);
  border-radius: var(--doc-radius);
  background: color-mix(in srgb, var(--callout) 7%, var(--doc-bg));
  color: var(--doc-fg);
}
.ultra-doc .callout-note { --callout: #3b82f6; }
.ultra-doc .callout-info { --callout: #0ea5e9; }
.ultra-doc .callout-tip { --callout: #10b981; }
.ultra-doc .callout-success, .ultra-doc .callout-check { --callout: #22c55e; }
.ultra-doc .callout-important { --callout: #8b5cf6; }
.ultra-doc .callout-warning, .ultra-doc .callout-caution { --callout: #f59e0b; }
.ultra-doc .callout-danger, .ultra-doc .callout-error { --callout: #ef4444; }
.ultra-doc .callout-question { --callout: #a855f7; }
.ultra-doc .callout-example { --callout: #64748b; }
.ultra-doc .callout-quote { --callout: #64748b; }
.ultra-doc .callout-abstract { --callout: #14b8a6; }
.ultra-doc .callout-todo { --callout: #0ea5e9; }
.ultra-doc .callout-bug { --callout: #dc2626; }
.ultra-doc .callout-idea { --callout: #eab308; }
.ultra-doc .callout-head {
  display: flex;
  align-items: center;
  gap: .55em;
  font-weight: 650;
  color: var(--callout);
  margin-bottom: .35em;
  list-style: none;
}
.ultra-doc summary.callout-head { cursor: pointer; margin-bottom: 0; }
.ultra-doc details[open] > summary.callout-head { margin-bottom: .45em; }
.ultra-doc summary.callout-head::-webkit-details-marker { display: none; }
.ultra-doc .callout-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1.35em;
  height: 1.35em;
  flex: none;
  border-radius: 50%;
  background: color-mix(in srgb, var(--callout) 16%, transparent);
  font-size: .72em;
  font-weight: 700;
  font-style: normal;
  line-height: 1;
}
.ultra-doc .callout-icon[data-icon]::before { content: attr(data-icon); }
.ultra-doc .callout-title { font-size: .95em; letter-spacing: .005em; }
.ultra-doc .callout-body > *:first-child { margin-top: 0; }
.ultra-doc .callout-body > *:last-child { margin-bottom: 0; }
.ultra-doc .callout-body p { color: var(--doc-fg); }

/* details, cards, panels */
.ultra-doc details.details, .ultra-doc .card, .ultra-doc .panel {
  margin: 1.35em 0;
  border: 1px solid var(--doc-border);
  border-radius: var(--doc-radius);
  background: var(--doc-surface);
  padding: .1em 1.05em;
}
.ultra-doc details.details > summary {
  cursor: pointer;
  padding: .65em 0;
  font-weight: 650;
  color: var(--doc-fg);
  list-style: none;
  display: flex;
  align-items: center;
  gap: .5em;
}
.ultra-doc details.details > summary::-webkit-details-marker { display: none; }
.ultra-doc details.details > summary::before {
  content: "";
  width: .42em;
  height: .42em;
  border-right: 1.6px solid var(--doc-accent);
  border-bottom: 1.6px solid var(--doc-accent);
  transform: rotate(-45deg);
  transition: transform .18s ease;
  flex: none;
  margin-left: .15em;
}
.ultra-doc details.details[open] > summary::before { transform: rotate(45deg); }
.ultra-doc .details-body { padding: .2em 0 .9em 1.6em; }
.ultra-doc .details-body > *:last-child { margin-bottom: 0; }
.ultra-doc .card { padding: 0; }
.ultra-doc .card-title {
  padding: .7em 1.05em;
  font-weight: 650;
  border-bottom: 1px solid var(--doc-border);
  background: var(--doc-surface-2);
  border-radius: var(--doc-radius) var(--doc-radius) 0 0;
}
.ultra-doc .card-body { padding: .9em 1.05em; }
.ultra-doc .card-body > *:last-child { margin-bottom: 0; }
.ultra-doc .panel { padding: .85em 1.05em; }
.ultra-doc .panel-title { font-weight: 650; margin-bottom: .35em; color: var(--doc-accent); }
.ultra-doc .panel > *:last-child { margin-bottom: 0; }
.ultra-doc .columns {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
  gap: 1em;
  margin: 1.25em 0;
  align-items: start;
}
.ultra-doc .column {
  min-width: 0;
  padding: .9em 1.05em;
  border: 1px solid var(--doc-border);
  border-radius: var(--doc-radius);
  background: var(--doc-surface);
}
.ultra-doc .column-title {
  font-weight: 650;
  color: var(--doc-accent);
  margin-bottom: .35em;
}
.ultra-doc .column > *:last-child { margin-bottom: 0; }
@media (max-width: 560px) {
  .ultra-doc .columns { grid-template-columns: 1fr; }
}

/* align / block modifiers */
.ultra-doc .align-center { text-align: center; }
.ultra-doc .align-right { text-align: right; }
.ultra-doc .align-justify { text-align: justify; }
.ultra-doc .align-left { text-align: left; }
.ultra-doc .align-center p, .ultra-doc .align-right p,
.ultra-doc .align-justify p, .ultra-doc .align-left p { text-indent: 0; }
.ultra-doc .align-center > *:last-child, .ultra-doc .align-right > *:last-child { margin-bottom: 0; }
.ultra-doc .block-small { font-size: .85em; color: var(--doc-muted); }
.ultra-doc .block-large { font-size: 1.16em; }
.ultra-doc .block-muted { color: var(--doc-muted); }
.ultra-doc .block-font-sans { font-family: var(--doc-font-sans); }
.ultra-doc .block-font-serif { font-family: var(--doc-font-serif); }
.ultra-doc .block-font-display { font-family: var(--doc-font-display); }
.ultra-doc .block-font-humanist { font-family: var(--doc-font-humanist); }
.ultra-doc .block-font-geometric { font-family: var(--doc-font-geometric); }
.ultra-doc .block-font-rounded { font-family: var(--doc-font-rounded); }
.ultra-doc .block-font-mono { font-family: var(--doc-mono); }
.ultra-doc .block-lead { font-size: 1.12em; color: var(--doc-muted); line-height: 1.6; }
.ultra-doc .block-dropcap > p:first-of-type::first-letter {
  float: left;
  font-size: 3.1em;
  line-height: .82;
  padding: .08em .12em 0 0;
  color: var(--doc-accent);
  font-weight: 700;
}
.ultra-doc .block-smallcaps { font-variant: small-caps; letter-spacing: .05em; }
.ultra-doc .block-indent { padding-left: 1.6em; border-left: 2px solid var(--doc-border); }
.ultra-doc .verse { font-style: italic; line-height: 1.8; }

/* figures & media */
.ultra-doc figure { margin: 1.5em 0; text-align: center; }
.ultra-doc figure.code-block { text-align: left; }
.ultra-doc figure img { display: block; margin: 0 auto; border-radius: calc(var(--doc-radius) - 2px); }
.ultra-doc figcaption {
  margin-top: .6em;
  font-size: .8em;
  color: var(--doc-muted);
  line-height: 1.5;
  text-align: center;
}
.ultra-doc figure.no-caption figcaption { display: none; }
.ultra-doc figure.media video, .ultra-doc figure.media audio { max-width: 100%; border-radius: var(--doc-radius); }
.ultra-doc .figure-missing, .ultra-doc p.figure-missing {
  padding: .7em 1em;
  border: 1px dashed var(--doc-strong);
  border-radius: var(--doc-radius);
  color: var(--doc-faint);
  font-size: .9em;
  text-align: center;
}
.ultra-doc .media-missing { color: var(--doc-faint); }

/* math */
.ultra-doc .math-block { margin: 1.35em 0; overflow-x: auto; overflow-y: hidden; padding: .2em 0; text-align: center; }
.ultra-doc .katex { font-size: 1.06em; color: var(--doc-fg); }
.ultra-doc .katex-display { margin: .4em 0; }
.ultra-doc .math-fallback { font-family: var(--doc-mono); font-size: .9em; background: var(--doc-surface); padding: .1em .35em; border-radius: 4px; }
.ultra-doc .math-fallback.math-display { display: block; padding: .8em 1em; text-align: center; }

/* footnotes */
.ultra-doc .footnotes {
  margin-top: 2.4em;
  padding-top: 1em;
  border-top: 1px solid var(--doc-border);
  font-size: .84em;
  color: var(--doc-muted);
}
.ultra-doc .footnotes-title {
  font-size: .78em;
  font-weight: 700;
  letter-spacing: .12em;
  text-transform: uppercase;
  color: var(--doc-faint);
  margin-bottom: .6em;
}
.ultra-doc .footnotes ol { margin: 0; padding-left: 1.4em; }
.ultra-doc .footnotes li { margin: .4em 0; }
.ultra-doc .footnotes li p { margin: 0; }
.ultra-doc .fn-ref a { text-decoration: none; color: var(--doc-accent); font-weight: 650; padding: 0 .1em; }
.ultra-doc .fn-back { margin-left: .35em; text-decoration: none; color: var(--doc-faint); }

/* toc */
.ultra-doc .toc {
  margin: 1.5em 0 1.8em;
  padding: 1em 1.2em 1.1em;
  background: var(--doc-surface);
  border: 1px solid var(--doc-border);
  border-radius: var(--doc-radius);
  font-size: .92em;
}
.ultra-doc .toc-title { font-size: .76em; font-weight: 700; letter-spacing: .13em; text-transform: uppercase; color: var(--doc-faint); margin-bottom: .6em; }
.ultra-doc .toc-list { list-style: none; margin: 0; padding: 0; }
.ultra-doc .toc-list li { margin: .18em 0; }
.ultra-doc .toc-list a { color: var(--doc-fg); text-decoration: none; }
.ultra-doc .toc-list a:hover { color: var(--doc-accent); }
.ultra-doc .toc-level-2 { padding-left: 1.1em; }
.ultra-doc .toc-level-3 { padding-left: 2.2em; font-size: .94em; }
.ultra-doc .toc-level-4 { padding-left: 3.3em; font-size: .9em; }
.ultra-doc .toc-level-5, .ultra-doc .toc-level-6 { padding-left: 4.2em; font-size: .88em; }
.ultra-doc .toc-slot { margin: 0; }

/* document chrome */
.ultra-doc .doc-head {
  margin: 0 0 2.2em;
  padding-bottom: 1.4em;
  border-bottom: 1px solid var(--doc-border);
}
.ultra-doc .doc-kicker {
  font-size: .72em;
  font-weight: 700;
  letter-spacing: .18em;
  text-transform: uppercase;
  color: var(--doc-accent);
  margin-bottom: .8em;
}
.ultra-doc .doc-title {
  font-family: var(--doc-head-font);
  font-size: 2.7em;
  line-height: 1.08;
  letter-spacing: -.03em;
  font-weight: 750;
  margin: 0 0 .3em;
  color: var(--doc-fg);
}
.ultra-doc .doc-subtitle { font-size: 1.18em; color: var(--doc-muted); margin: 0 0 1em; line-height: 1.5; font-weight: 400; }
.ultra-doc .doc-byline { display: flex; flex-wrap: wrap; gap: .5em 1.4em; font-size: .82em; color: var(--doc-muted); margin-top: 1em; align-items: baseline; }
.ultra-doc .doc-author { font-weight: 650; color: var(--doc-fg); }
.ultra-doc .doc-date { color: var(--doc-faint); }
.ultra-doc .cover {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-height: 68vh;
  margin: 0 0 2.4em;
  padding: 2.6em 2.2em;
  border-radius: var(--doc-radius);
  background: linear-gradient(160deg, color-mix(in srgb, var(--doc-accent) 8%, var(--doc-bg)), var(--doc-bg) 60%);
  border: 1px solid var(--doc-border);
  position: relative;
  overflow: hidden;
}
.ultra-doc .cover-top { display: flex; justify-content: space-between; }
.ultra-doc .cover-kicker { font-size: .72em; font-weight: 700; letter-spacing: .2em; text-transform: uppercase; color: var(--doc-accent); }
.ultra-doc .cover-main { padding: 3em 0; }
.ultra-doc .cover-rule { width: 3.2em; height: 4px; border-radius: 4px; background: var(--doc-accent); margin-bottom: 1.8em; }
.ultra-doc .cover-title { font-family: var(--doc-head-font); font-size: 3.2em; line-height: 1.02; letter-spacing: -.035em; font-weight: 800; margin: 0 0 .35em; color: var(--doc-fg); }
.ultra-doc .cover-subtitle { font-size: 1.22em; color: var(--doc-muted); line-height: 1.45; margin: 0 0 1em; max-width: 32em; }
.ultra-doc .cover-description { font-size: .95em; color: var(--doc-faint); line-height: 1.6; max-width: 34em; margin: 0; }
.ultra-doc .cover-bottom { display: flex; justify-content: space-between; align-items: flex-end; gap: 1em; font-size: .85em; }
.ultra-doc .cover-author { font-weight: 650; color: var(--doc-fg); }
.ultra-doc .cover-date { color: var(--doc-faint); }

/* page breaks */
.ultra-doc .pagebreak {
  height: 0;
  margin: 2.4em 0;
  border-top: 1px dashed var(--doc-strong);
  position: relative;
}
.ultra-doc .pagebreak::after {
  content: "Page break";
  position: absolute;
  right: 0;
  top: -.75em;
  padding: 0 .5em;
  font-size: .62em;
  letter-spacing: .1em;
  text-transform: uppercase;
  color: var(--doc-faint);
  background: var(--doc-bg);
}

@media print {
  .ultra-doc { padding: 0 !important; background: #fff !important; }
  .ultra-doc .heading-anchor, .ultra-doc .copy-btn { display: none !important; }
  .ultra-doc .pagebreak { visibility: hidden; height: 0; margin: 0; border: 0; }
  .ultra-doc .pagebreak::after { display: none; }
  .ultra-doc .spoiler { background: var(--doc-fg) !important; color: transparent !important; }
  .ultra-doc a { text-decoration: none; }
}
`;
  }

  // ------------------------------------------------------------------ assembly

  function readNumber(value, fallback, min, max) {
    const number = parseFloat(value);
    if (!Number.isFinite(number)) return fallback;
    return Math.max(min, Math.min(max, number));
  }

  function truthy(value, fallback) {
    if (value == null || value === '') return fallback;
    if (typeof value === 'boolean') return value;
    const text = String(value).trim().toLowerCase();
    if (['true', 'yes', 'on', '1'].includes(text)) return true;
    if (['false', 'no', 'off', '0'].includes(text)) return false;
    return fallback;
  }

  function pickFont(map, value) {
    const key = String(value || '').trim().toLowerCase();
    if (!key || key === 'theme') return null;
    return Object.prototype.hasOwnProperty.call(map, key) ? map[key] : null;
  }

  function themeVars(theme, meta, accent) {
    const vars = theme.vars;
    const dark = theme.dark;
    const radius = theme.id === 'terminal' ? '0px'
      : (theme.id === 'newspaper' || theme.id === 'letter' || theme.id === 'academic' || theme.id === 'wiki') ? '3px'
      : '8px';

    const accentSoft = dark ? rgba(accent, .18) : rgba(accent, .09);
    const link = isHex(meta.accent) && accent !== theme.accent
      ? (dark ? shade(accent, .25) : shade(accent, -.18))
      : vars.link;

    const bodyFont = pickFont(BODY_FONTS, meta.font) || vars.font;
    const headFont = pickFont(HEADING_FONTS, meta.heading_font) || vars.head;
    const monoFont = pickFont(CODE_FONTS, meta.code_font) || MONO;

    const lines = [
      '--doc-fg: ' + vars.fg,
      '--doc-muted: ' + vars.muted,
      '--doc-faint: ' + vars.faint,
      '--doc-accent: ' + accent,
      '--doc-accent-soft: ' + accentSoft,
      '--doc-border: ' + vars.border,
      '--doc-strong: ' + vars.strong,
      '--doc-surface: ' + vars.surface,
      '--doc-surface-2: ' + vars.surface2,
      '--doc-quote: ' + vars.quote,
      '--doc-link: ' + link,
      '--doc-font: ' + bodyFont,
      '--doc-head-font: ' + headFont,
      '--doc-mono: ' + monoFont,
      '--doc-radius: ' + radius,
      '--tok-kw: ' + vars.tokKw,
      '--tok-str: ' + vars.tokStr,
      '--tok-num: ' + vars.tokNum,
      '--tok-com: ' + vars.tokCom,
      '--tok-fn: ' + vars.tokFn,
      '--tok-type: ' + vars.tokType,
      '--tok-attr: ' + vars.tokAttr,
      '--tok-tag: ' + vars.tokTag,
      '--tok-meta: ' + vars.tokMeta,
      '--tok-punc: ' + vars.tokPunc,
      '--tok-var: ' + vars.tokVar
    ];

    if (dark) {
      lines.push('--doc-bg: ' + (theme.id === 'terminal' ? '#0a0f0c' : '#0f1420'));
    } else {
      lines.push('--doc-bg: #ffffff');
    }

    return lines.join(';\n  ') + ';';
  }

  function printOverride(theme) {
    if (!theme.dark) {
      return `
@media print {
  .ultra-doc { --doc-bg: #ffffff; }
}`;
    }

    return `
@media print {
  .ultra-doc {
    --doc-bg: #ffffff;
    --doc-fg: #171a20;
    --doc-muted: #555d6b;
    --doc-faint: #8a92a0;
    --doc-accent: #5b3df5;
    --doc-accent-soft: rgba(91, 61, 245, .08);
    --doc-border: #e2e6ee;
    --doc-strong: #cbd2de;
    --doc-surface: #f6f7fb;
    --doc-surface-2: #edf0f6;
    --doc-quote: #f8f9fc;
    --doc-link: #4c2fd8;
    --tok-kw: #7c3aed;
    --tok-str: #0f7b4f;
    --tok-num: #b45309;
    --tok-com: #8b95a5;
    --tok-fn: #1d64d8;
    --tok-type: #0e7490;
    --tok-attr: #9a3412;
    --tok-tag: #b91c1c;
    --tok-meta: #7c3aed;
    --tok-punc: #64748b;
    --tok-var: #0f766e;
    background: #fff !important;
  }
  .ultra-doc .diff-add { background: #e6f6ea; color: #17662c; }
  .ultra-doc .diff-del { background: #fdeceb; color: #a40e26; }
  .ultra-doc .diff-hunk { background: #eaf3fd; color: #31567a; }
  .ultra-doc .callout { background: #f8f9fc; }
  .ultra-doc .cover { background: #fff !important; color: #171a20 !important; border-color: #dfe3ea; }
  .ultra-doc .cover .cover-title, .ultra-doc .cover .cover-author { color: #171a20 !important; }
  .ultra-doc .cover .cover-subtitle, .ultra-doc .cover .cover-description,
  .ultra-doc .cover .cover-date, .ultra-doc .cover .cover-kicker { color: #555d6b !important; }
}`;
  }

  function formatPageSize(value) {
    const key = String(value || '').trim().toLowerCase();
    const match = Object.keys(PAGE_SIZES).find((name) => name.toLowerCase() === key);
    return PAGE_SIZES[match || 'A4'];
  }

  function isLandscape(meta) {
    const source = meta || {};
    const orientation = String(source.orientation || '').trim().toLowerCase();
    if (orientation === 'landscape' || orientation === 'wide') return true;
    if (orientation === 'portrait') return false;
    return truthy(source.landscape, false);
  }

  function pageDims(meta) {
    const source = meta || {};
    const base = formatPageSize(source.page_size);
    const key = Object.keys(PAGE_SIZES).find(
      (name) => name.toLowerCase() === String(source.page_size || 'A4').trim().toLowerCase()) || 'A4';
    const landscape = isLandscape(source);
    return {
      key,
      label: base.label,
      landscape,
      orientation: landscape ? 'landscape' : 'portrait',
      width: landscape ? base.height : base.width,
      height: landscape ? base.width : base.height
    };
  }

  // Alignment has to do more than set text-align. Code blocks, diffs, tables,
  // math and callouts are atomic boxes, so center/right must move the box
  // itself while keeping code and tabular text readable inside it.
  function alignmentCss() {
    const atomic = [
      'figure',
      '.table-wrap',
      '.math-block',
      '.code-block',
      '.callout',
      '.toc',
      '.card',
      '.panel',
      'details',
      'blockquote',
      'pre',
      '.embed'
    ];
    const selector = (kind, suffix) =>
      atomic.map((item) => `.ultra-doc .align-${kind} > ${item}${suffix || ''}`).join(',\n');
    const rootSelector = (kind, suffix) =>
      atomic.map((item) => `.ultra-doc.doc-align-${kind} > ${item}${suffix || ''}`).join(',\n');

    return `
/* ---- block alignment ---- */
.ultra-doc .align-center, .ultra-doc .align-center p,
.ultra-doc .align-center li, .ultra-doc .align-center h1,
.ultra-doc .align-center h2, .ultra-doc .align-center h3,
.ultra-doc .align-center h4, .ultra-doc .align-center h5,
.ultra-doc .align-center h6 { text-align: center; }
.ultra-doc .align-right, .ultra-doc .align-right p,
.ultra-doc .align-right li, .ultra-doc .align-right h1,
.ultra-doc .align-right h2, .ultra-doc .align-right h3,
.ultra-doc .align-right h4, .ultra-doc .align-right h5,
.ultra-doc .align-right h6 { text-align: right; }
.ultra-doc .align-left, .ultra-doc .align-left p,
.ultra-doc .align-left li, .ultra-doc .align-left h1,
.ultra-doc .align-left h2, .ultra-doc .align-left h3,
.ultra-doc .align-left h4, .ultra-doc .align-left h5,
.ultra-doc .align-left h6 { text-align: left; }
.ultra-doc .align-justify, .ultra-doc .align-justify p,
.ultra-doc .align-justify li, .ultra-doc .align-justify td { text-align: justify; }
.ultra-doc .align-center p, .ultra-doc .align-right p,
.ultra-doc .align-justify p, .ultra-doc .align-left p { text-indent: 0; }

${selector('center')} {
  width: fit-content;
  max-width: 100%;
  margin-left: auto;
  margin-right: auto;
}
${selector('right')} {
  width: fit-content;
  max-width: 100%;
  margin-left: auto;
  margin-right: 0;
}
${selector('left')} {
  width: auto;
  max-width: 100%;
  margin-left: 0;
  margin-right: auto;
}
${selector('justify')} {
  width: auto;
  max-width: 100%;
  margin-left: 0;
  margin-right: 0;
}

/* The whole-document alignment uses the same box movement. */
${rootSelector('center')} {
  width: fit-content;
  max-width: 100%;
  margin-left: auto;
  margin-right: auto;
}
${rootSelector('right')} {
  width: fit-content;
  max-width: 100%;
  margin-left: auto;
  margin-right: 0;
}
${rootSelector('left')} {
  width: auto;
  max-width: 100%;
  margin-left: 0;
  margin-right: auto;
}
${rootSelector('justify')} {
  width: auto;
  max-width: 100%;
  margin-left: 0;
  margin-right: 0;
}

/* Code and diffs stay left-to-right even when the block is centered/right. */
.ultra-doc .align-center > figure.code-block,
.ultra-doc .align-right > figure.code-block,
.ultra-doc .align-left > figure.code-block,
.ultra-doc .align-justify > figure.code-block,
.ultra-doc .align-center > pre,
.ultra-doc .align-right > pre,
.ultra-doc .align-left > pre,
.ultra-doc .align-justify > pre { text-align: left; }
.ultra-doc.doc-align-center > figure.code-block,
.ultra-doc.doc-align-right > figure.code-block,
.ultra-doc.doc-align-left > figure.code-block,
.ultra-doc.doc-align-justify > figure.code-block,
.ultra-doc.doc-align-center > pre,
.ultra-doc.doc-align-right > pre,
.ultra-doc.doc-align-left > pre,
.ultra-doc.doc-align-justify > pre { text-align: left; }
.ultra-doc .align-center .table-wrap,
.ultra-doc .align-right .table-wrap,
.ultra-doc .align-left .table-wrap,
.ultra-doc .align-justify .table-wrap { text-align: inherit; }
.ultra-doc .align-center .table-wrap th, .ultra-doc .align-center .table-wrap td,
.ultra-doc .align-right .table-wrap th, .ultra-doc .align-right .table-wrap td,
.ultra-doc .align-left .table-wrap th, .ultra-doc .align-left .table-wrap td,
.ultra-doc .align-center .table-wrap caption, .ultra-doc .align-right .table-wrap caption,
.ultra-doc .align-left .table-wrap caption { text-align: inherit; }
.ultra-doc .align-justify .table-wrap th, .ultra-doc .align-justify .table-wrap td { text-align: left; }
.ultra-doc .align-center .callout, .ultra-doc .align-right .callout,
.ultra-doc .align-left .callout, .ultra-doc .align-justify .callout,
.ultra-doc .align-center .toc, .ultra-doc .align-right .toc,
.ultra-doc .align-left .toc, .ultra-doc .align-justify .toc { text-align: inherit; }
.ultra-doc .align-center .math-block { text-align: center; }
.ultra-doc .align-right .math-block { text-align: right; }
.ultra-doc .align-left .math-block { text-align: left; }
.ultra-doc .align-justify .math-block { text-align: left; }
.ultra-doc .align-center > *:last-child,
.ultra-doc .align-right > *:last-child,
.ultra-doc .align-left > *:last-child,
.ultra-doc .align-justify > *:last-child { margin-bottom: 0; }
`;
  }

  function build(meta, options) {
    meta = meta || {};
    options = options || {};

    let themeId = String(meta.theme || '').trim().toLowerCase();
    if (!THEMES[themeId]) themeId = 'report';
    const theme = Object.assign({ id: themeId }, THEMES[themeId]);
    const accent = isHex(meta.accent) ? String(meta.accent).trim() : theme.accent;
    const size = readNumber(meta.font_size, theme.baseSize, 10, 32);
    const line = readNumber(meta.line_height, 1.7, 1.15, 2.4);
    const pad = readNumber(meta.page_margin, 64, 16, 160);
    const page = pageDims(meta);
    const pageWidth = Math.round(page.width * 96 / 25.4);
    const pageHeight = Math.round(page.height * 96 / 25.4);
    const align = ['left', 'center', 'right', 'justify'].includes(String(meta.align || '').toLowerCase())
      ? String(meta.align).toLowerCase()
      : '';

    const css = `
${baseCss()}
/* ---- theme: ${theme.label} ---- */
.ultra-doc {
  ${themeVars(theme, meta, accent)}
  --doc-size: ${size}px;
  --doc-line: ${line};
  --doc-pad: ${pad}px;
  --doc-page-width: ${pageWidth}px;
  --doc-page-height: ${pageHeight}px;
}
${theme.extra || ''}
${alignmentCss()}
${align ? `.ultra-doc { text-align: ${align}; }` : ''}
${printOverride(theme)}
@page { size: ${page.width}mm ${page.height}mm; margin: 0; }
`;

    return css;
  }

  function list() {
    return THEME_ORDER.map((id) => ({
      id,
      label: THEMES[id].label,
      accent: THEMES[id].accent,
      dark: THEMES[id].dark
    }));
  }

  function getTheme(id) {
    const key = String(id || '').trim().toLowerCase();
    const theme = THEMES[key];
    if (!theme) return null;
    return { id: key, label: theme.label, accent: theme.accent, dark: theme.dark, baseSize: theme.baseSize };
  }

  function pageMeta(meta) {
    const page = pageDims(meta);
    return {
      key: page.key,
      label: page.label,
      landscape: page.landscape,
      orientation: page.orientation,
      width: page.width,
      height: page.height,
      widthPx: Math.round(page.width * 96 / 25.4),
      heightPx: Math.round(page.height * 96 / 25.4)
    };
  }

  function palette(meta) {
    let themeId = String((meta || {}).theme || '').trim().toLowerCase();
    if (!THEMES[themeId]) themeId = 'report';
    const theme = THEMES[themeId];
    const dark = !!theme.dark;
    return {
      id: themeId,
      dark,
      bg: dark ? (themeId === 'terminal' ? '#0a0f0c' : '#0f1420') : '#ffffff',
      fg: theme.vars.fg,
      muted: theme.vars.muted,
      faint: theme.vars.faint,
      border: theme.vars.border,
      accent: isHex((meta || {}).accent) ? String(meta.accent).trim() : theme.accent
    };
  }

  global.UltraDocStyle = {
    build,
    list,
    getTheme,
    pageMeta,
    palette,
    PAGE_SIZES,
    fontOptions: FONT_OPTIONS,
    themes: THEMES
  };
})(typeof window !== 'undefined' ? window : globalThis);
