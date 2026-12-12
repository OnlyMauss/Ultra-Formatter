/*
 * Ultra Formatter — document parser.
 *
 * A deliberately generous markup dialect:
 *   Markdown + GitHub + Telegram/Discord conventions + BBCode +
 *   CriticMarkup + Word-style block directives.
 *
 * Raw HTML in a document is passed through, minus active content
 * (scripts, event handlers, dangerous URLs). Everything generated from
 * Markdown is escaped.
 */
(function (global) {
  'use strict';

  // ---------------------------------------------------------------- constants

  const CALLOUTS = {
    note: { title: 'Note', icon: 'i' },
    info: { title: 'Info', icon: 'i' },
    tip: { title: 'Tip', icon: '★' },
    success: { title: 'Success', icon: '✓' },
    check: { title: 'Done', icon: '✓' },
    important: { title: 'Important', icon: '!' },
    warning: { title: 'Warning', icon: '!' },
    caution: { title: 'Caution', icon: '!' },
    danger: { title: 'Danger', icon: '×' },
    error: { title: 'Error', icon: '×' },
    question: { title: 'Question', icon: '?' },
    example: { title: 'Example', icon: '≡' },
    abstract: { title: 'Summary', icon: '¶' },
    todo: { title: 'To do', icon: '☐' },
    bug: { title: 'Bug', icon: '!' },
    idea: { title: 'Idea', icon: '✦' }
  };

  const ALERT_MAP = {
    NOTE: 'note',
    TIP: 'tip',
    IMPORTANT: 'important',
    WARNING: 'warning',
    CAUTION: 'caution'
  };

  // Simple, Python-style block keywords. They coexist with Markdown: a
  // keyword at the start of a line opens an indented block, and everything
  // inside is ordinary Markdown (including nested simple blocks).
  const SIMPLE_BLOCKS = new Set([
    'note', 'info', 'tip', 'success', 'check', 'important', 'warning',
    'caution', 'danger', 'error', 'question', 'example', 'abstract', 'todo',
    'bug', 'idea', 'card', 'panel', 'box', 'details', 'collapse', 'quote',
    'center', 'right', 'left', 'justify', 'lead', 'small', 'large', 'muted',
    'indent', 'verse', 'columns', 'column', 'code', 'math', 'toc',
    'pagebreak', 'page-break', 'divider'
  ]);

  const SIMPLE_HEADINGS = {
    h1: 1, h2: 2, h3: 3, h4: 4, h5: 5, h6: 6,
    chapter: 1, section: 2, subsection: 3
  };

  const EMOJI = {
    smile: '😄', smiley: '😃', grin: '😁', joy: '😂', rofl: '🤣', wink: '😉',
    blush: '😊', heart_eyes: '😍', kissing_heart: '😘', thinking: '🤔',
    neutral_face: '😐', expressionless: '😑', unamused: '😒', roll_eyes: '🙄',
    smirk: '😏', sweat_smile: '😅', sob: '😭', cry: '😢', angry: '😠',
    rage: '😡', scream: '😱', fearful: '😨', cold_sweat: '😰', confused: '😕',
    disappointed: '😞', pensive: '😔', relieved: '😌', sleeping: '😴',
    mask: '😷', nerd_face: '🤓', sunglasses: '😎', star_struck: '🤩',
    party_face: '🥳', shrug: '🤷', facepalm: '🤦', ok_hand: '👌',
    thumbsup: '👍', '+1': '👍', thumbsdown: '👎', '-1': '👎', clap: '👏',
    wave: '👋', pray: '🙏', muscle: '💪', point_right: '👉', raised_hands: '🙌',
    heart: '❤️', broken_heart: '💔', blue_heart: '💙', green_heart: '💚',
    yellow_heart: '💛', purple_heart: '💜', orange_heart: '🧡', white_heart: '🤍',
    fire: '🔥', tada: '🎉', rocket: '🚀', sparkles: '✨', star: '⭐',
    zap: '⚡', boom: '💥', bulb: '💡', brain: '🧠', eyes: '👀',
    warning: '⚠️', check: '✅', heavy_check_mark: '✔️', x: '❌',
    no_entry: '⛔', stop_sign: '🛑', construction: '🚧', bug: '🐛',
    wrench: '🔧', hammer: '🔨', gear: '⚙️', lock: '🔒', unlock: '🔓',
    key: '🔑', shield: '🛡️', link: '🔗', paperclip: '📎', pushpin: '📌',
    memo: '📝', pencil: '✏️', books: '📚', book: '📖', newspaper: '📰',
    scroll: '📜', page: '📄', file_folder: '📁', open_file_folder: '📂',
    clipboard: '📋', calendar: '📅', clock: '🕐', hourglass: '⏳',
    chart: '📊', chart_up: '📈', chart_down: '📉', bar_chart: '📊',
    package: '📦', cart: '🛒', moneybag: '💰', dollar: '💵', card: '💳',
    email: '📧', phone: '📞', computer: '💻', iphone: '📱', camera: '📷',
    video: '📹', music: '🎵', headphones: '🎧', movie: '🎬', game: '🎮',
    coffee: '☕', pizza: '🍕', cake: '🍰', beer: '🍺', gift: '🎁',
    trophy: '🏆', medal: '🏅', crown: '👑', gem: '💎', robot: '🤖',
    alien: '👽', ghost: '👻', skull: '💀', sun: '☀️', cloud: '☁️',
    umbrella: '☂️', snowflake: '❄️', rainbow: '🌈', earth: '🌍',
    moon: '🌙', droplet: '💧', seedling: '🌱', leaf: '🍃', clover: '🍀',
    mountain: '⛰️', ocean: '🌊', beach: '🏖️', dog: '🐶', cat: '🐱',
    house: '🏠', office: '🏢', school: '🏫', hospital: '🏥', bank: '🏦',
    factory: '🏭', truck: '🚚', plane: '✈️', train: '🚆', car: '🚗',
    globe: '🌐', magnifier: '🔍', search: '🔍', bell: '🔔', mail: '✉️',
    folder: '📁', bookmark: '🔖', label: '🏷️', info: 'ℹ️', question: '❓',
    exclamation: '❗', plus: '➕', minus: '➖', divide: '➗', infinity: '♾️',
    arrow_right: '➡️', arrow_left: '⬅️', arrow_up: '⬆️', arrow_down: '⬇️'
  };

  const EMOJI_NAMES = Object.keys(EMOJI).sort();

  const LANG_NAMES = {
    js: 'JavaScript', javascript: 'JavaScript', jsx: 'JSX', ts: 'TypeScript',
    typescript: 'TypeScript', tsx: 'TSX', json: 'JSON', jsonc: 'JSON',
    html: 'HTML', xml: 'XML', svg: 'SVG', css: 'CSS', scss: 'SCSS', less: 'Less',
    py: 'Python', python: 'Python', rb: 'Ruby', ruby: 'Ruby', go: 'Go',
    rust: 'Rust', rs: 'Rust', java: 'Java', c: 'C', h: 'C', cpp: 'C++',
    'c++': 'C++', cs: 'C#', csharp: 'C#', php: 'PHP', swift: 'Swift',
    kotlin: 'Kotlin', kt: 'Kotlin', sql: 'SQL', bash: 'Bash', sh: 'Shell',
    shell: 'Shell', zsh: 'Shell', ps1: 'PowerShell', powershell: 'PowerShell',
    yaml: 'YAML', yml: 'YAML', toml: 'TOML', ini: 'INI', diff: 'Diff',
    patch: 'Diff', md: 'Markdown', markdown: 'Markdown', tex: 'LaTeX',
    latex: 'LaTeX', dockerfile: 'Dockerfile', docker: 'Dockerfile',
    makefile: 'Makefile', graphql: 'GraphQL', gql: 'GraphQL', text: 'Text',
    plaintext: 'Text', txt: 'Text', log: 'Log', csv: 'CSV'
  };

  const LANG_ALIASES = {
    javascript: 'js', jsx: 'js', ts: 'ts', typescript: 'ts', tsx: 'ts',
    py: 'python', python: 'python', rb: 'ruby', java: 'java', c: 'c',
    h: 'c', cpp: 'cpp', 'c++': 'cpp', cs: 'csharp', csharp: 'csharp',
    ps1: 'powershell', powershell: 'powershell', sh: 'bash', shell: 'bash',
    zsh: 'bash', yml: 'yaml', patch: 'diff', md: 'markdown',
    markdown: 'markdown', plaintext: 'text', txt: 'text', gql: 'graphql',
    svg: 'html', xml: 'html', htm: 'html'
  };

  // ---------------------------------------------------------------- utilities

  const ENTITY_RE = /&(?:[a-zA-Z][a-zA-Z0-9]{1,31}|#\d{1,7}|#x[0-9a-fA-F]{1,6});/g;

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function escapeAttr(value) {
    return escapeHtml(value)
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  const DANGEROUS_TAGS = new Set([
    'script', 'style', 'iframe', 'object', 'embed', 'frame', 'frameset',
    'applet', 'base', 'meta', 'link', 'template', 'noscript'
  ]);
  const URL_ATTRIBUTES = new Set([
    'href', 'src', 'xlink:href', 'action', 'formaction', 'poster',
    'background', 'data'
  ]);

  function decodeEntities(value) {
    return String(value == null ? '' : value).replace(
      /&(?:#(\d{1,7})|#x([0-9a-fA-F]{1,6})|([a-zA-Z][a-zA-Z0-9]{1,31}));/g,
      (match, decimal, hex, name) => {
        if (decimal) return String.fromCodePoint(parseInt(decimal, 10));
        if (hex) return String.fromCodePoint(parseInt(hex, 16));
        const named = {
          amp: '&', lt: '<', gt: '>', quot: '"', apos: "'",
          colon: ':', tab: '\t', newline: '\n', sol: '/'
        };
        return Object.prototype.hasOwnProperty.call(named, name) ? named[name] : match;
      }
    );
  }

  function isDangerousUrl(value) {
    const decoded = decodeEntities(value).replace(/[\u0000-\u0020]+/g, '');
    if (!decoded) return false;
    if (/^(?:javascript|vbscript|file):/i.test(decoded)) return true;
    return /^data:/i.test(decoded) && !/^data:image\/(?:png|jpe?g|gif|webp);base64,/i.test(decoded);
  }

  // Rebuild a single HTML tag, dropping active attributes. Raw HTML is a
  // supported authoring feature, so benign markup survives; only vectors
  // that can execute script are removed.
  function sanitizeHtmlTag(tag) {
    if (/^<!--/.test(tag)) return tag;
    const open = /^<\s*(\/?)\s*([a-zA-Z][a-zA-Z0-9:-]*)/.exec(tag);
    if (!open) return tag;
    const name = open[2].toLowerCase();
    if (DANGEROUS_TAGS.has(name)) return '';
    if (open[1]) return '</' + open[2] + '>';

    let rest = tag.slice(open[0].length).replace(/>\s*$/, '');
    let selfClosing = false;
    if (/\s+\/\s*$/.test(rest)) {
      selfClosing = true;
      rest = rest.replace(/\s+\/\s*$/, '');
    }

    const attributes = [];
    let index = 0;
    while (index < rest.length) {
      while (index < rest.length && /\s/.test(rest[index])) index++;
      if (index >= rest.length) break;
      if (rest[index] === '/') {
        selfClosing = true;
        index++;
        continue;
      }

      const nameStart = index;
      while (index < rest.length && !/[\s=/>]/.test(rest[index])) index++;
      const attribute = rest.slice(nameStart, index);
      if (!attribute) {
        index++;
        continue;
      }
      while (index < rest.length && /\s/.test(rest[index])) index++;

      let value = null;
      let raw = attribute;
      if (rest[index] === '=') {
        index++;
        while (index < rest.length && /\s/.test(rest[index])) index++;
        if (rest[index] === '"' || rest[index] === "'") {
          const quote = rest[index++];
          const valueStart = index;
          while (index < rest.length && rest[index] !== quote) index++;
          value = rest.slice(valueStart, index);
          if (index < rest.length) index++;
          raw = attribute + '=' + quote + value + quote;
        } else {
          const valueStart = index;
          while (index < rest.length && !/[\s>]/.test(rest[index])) index++;
          value = rest.slice(valueStart, index);
          raw = attribute + '=' + value;
        }
      }

      const key = attribute.toLowerCase();
      if (/^on[a-z]/.test(key) || key === 'srcdoc') continue;
      if (key === 'style' && value != null &&
          /(?:expression\s*\(|javascript\s*:|vbscript\s*:|-moz-binding|behavior\s*:)/i.test(decodeEntities(value))) {
        continue;
      }
      if (key === 'srcset' && value != null && isDangerousUrl(value)) continue;
      if (URL_ATTRIBUTES.has(key) && value != null && isDangerousUrl(value)) continue;
      attributes.push(raw);
    }

    return '<' + open[2] + (attributes.length ? ' ' + attributes.join(' ') : '') +
      (selfClosing ? ' />' : '>');
  }

  function sanitizeHtml(html) {
    let out = String(html == null ? '' : html);
    out = out.replace(/<(script|style|iframe|object|embed|frame|frameset|applet|template|noscript)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '');
    out = out.replace(/<\/?(?:script|style|iframe|object|embed|frame|frameset|applet|base|meta|link|template|noscript)\b[^>]*>/gi, '');
    return out.replace(/<[^>]*>/g, (tag) => sanitizeHtmlTag(tag));
  }

  function unquote(value) {
    const text = String(value == null ? '' : value).trim();
    if (text.length >= 2 && text[0] === text[text.length - 1] && (text[0] === '"' || text[0] === "'")) {
      return text.slice(1, -1);
    }
    return text;
  }

  function isBlank(line) {
    return /^\s*$/.test(line);
  }

  function leadingSpaces(line) {
    const match = /^[ \t]*/.exec(line);
    return match ? match[0].length : 0;
  }

  function parseBool(value, fallback) {
    if (value == null) return fallback;
    if (typeof value === 'boolean') return value;
    const text = String(value).trim().toLowerCase();
    if (['true', 'yes', 'on', '1'].includes(text)) return true;
    if (['false', 'no', 'off', '0'].includes(text)) return false;
    return fallback;
  }

  function clamp(value, min, max) {
    value = Number(value);
    if (!Number.isFinite(value)) return min;
    return Math.max(min, Math.min(max, value));
  }

  function slugify(value) {
    const text = stripInline(value)
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s-]/gu, '')
      .trim()
      .replace(/[\s-]+/g, '-')
      .replace(/^-+|-+$/g, '');
    return text || 'section';
  }

  function stripInline(value) {
    let text = String(value == null ? '' : value);
    text = text.replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1');
    text = text.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1');
    text = text.replace(/\[([^\]]+)\]\[[^\]]*\]/g, '$1');
    text = text.replace(/\[\^[^\]]+\]/g, '');
    text = text.replace(/\[\[([^\]]+)\]\]/g, '$1');
    text = text.replace(/\[\/?(?:b|i|u|s|del|mark|code|url|img|color|bg|size|font|center|right|justify|quote|spoiler|sub|sup|small|big|kbd|sc|abbr|hr|br)(?:=[^\]]*)?\]/gi, '');
    text = text.replace(/\{(?:\+\+|--|==|~~|>>)[\s\S]*?(?:\+\+|--|==|~~|<<)\}/g, '');
    text = text.replace(/<\/?[^>]+>/g, '');
    text = text.replace(/:[a-z0-9_+-]{2,}:|[*_~`=^|]/g, '');
    return text.replace(/\s+/g, ' ').trim();
  }

  function safeUrl(value, kind) {
    let url = String(value == null ? '' : value).trim();
    url = url.replace(/^<|>$/g, '').trim();
    if (!url) return '';
    if (/^(?:javascript|vbscript|file|data):/i.test(url)) {
      if (kind === 'image' && /^data:image\/(?:png|jpe?g|gif|webp|svg\+xml);base64,/i.test(url)) {
        return url;
      }
      return '';
    }
    return url;
  }

  function safeColor(value) {
    const color = String(value == null ? '' : value).trim();
    if (/^#(?:[0-9a-f]{3,8})$/i.test(color)) return color;
    if (/^(?:rgba?|hsla?)\(\s*[0-9.,%\s/]+\)$/i.test(color)) return color;
    if (/^[a-z]{3,24}$/i.test(color) || /^[a-z]+(?:-[a-z]+)+$/i.test(color)) return color;
    return '';
  }

  function safeFont(value) {
    const font = String(value == null ? '' : value).trim();
    if (font.length <= 80 && /^[a-z0-9\s,'"_-]+$/i.test(font)) return font;
    return '';
  }

  // ---------------------------------------------------------------- front matter

  function parseScalar(raw) {
    let value = String(raw == null ? '' : raw).trim();
    if (value.length >= 2 && value[0] === value[value.length - 1] && (value[0] === '"' || value[0] === "'")) {
      return value.slice(1, -1);
    }
    return value;
  }

  function parseFrontMatter(source) {
    const match = /^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(source);
    if (!match) return { meta: {}, body: source };

    const lines = match[1].split(/\r?\n/);
    if (lines.length > 120) return { meta: {}, body: source };

    const meta = {};
    for (const line of lines) {
      if (!line.trim() || /^\s*#/.test(line)) continue;
      const kv = /^([A-Za-z0-9_-]+)\s*:\s*(.*)$/.exec(line);
      if (!kv) return { meta: {}, body: source };
      meta[kv[1].toLowerCase().replace(/-/g, '_')] = parseScalar(kv[2]);
    }

    return { meta, body: source.slice(match[0].length) };
  }

  function extractReferences(lines) {
    const refs = Object.create(null);
    const out = [];
    for (const line of lines) {
      const match = /^ {0,3}\[([^\]^][^\]]*)\]:\s*(?:<([^>]+)>|(\S+))(?:\s+(?:"([^"]*)"|'([^']*)'|\(([^)]*)\)))?\s*$/.exec(line);
      if (match) {
        const id = match[1].trim().toLowerCase().replace(/\s+/g, ' ');
        refs[id] = {
          url: match[2] || match[3] || '',
          title: match[4] || match[5] || match[6] || ''
        };
      } else {
        out.push(line);
      }
    }
    return { refs, lines: out };
  }

  function extractAbbreviations(lines) {
    const abbreviations = Object.create(null);
    const out = [];
    for (const line of lines) {
      const match = /^\*\[([^\]]+)\]:\s*(.+)$/.exec(line);
      if (match) {
        abbreviations[match[1]] = match[2].trim();
      } else {
        out.push(line);
      }
    }
    return { abbreviations, lines: out };
  }

  function extractFootnotes(lines) {
    const footnotes = Object.create(null);
    const out = [];
    for (let i = 0; i < lines.length; i++) {
      const match = /^ {0,3}\[\^([^\]]+)\]:\s*(.*)$/.exec(lines[i]);
      if (!match) {
        out.push(lines[i]);
        continue;
      }

      const id = match[1].trim();
      const content = [match[2]];
      let j = i + 1;
      while (j < lines.length) {
        const line = lines[j];
        if (/^\s{2,}\S/.test(line)) {
          content.push(line.replace(/^ {1,4}/, ''));
          j++;
          continue;
        }
        if (isBlank(line) && j + 1 < lines.length && /^\s{2,}\S/.test(lines[j + 1])) {
          content.push('');
          j++;
          continue;
        }
        break;
      }

      footnotes[id] = content.join('\n').trim();
      i = j - 1;
    }
    return { footnotes, lines: out };
  }

  function parseFenceInfo(info) {
    const text = String(info || '').trim();
    let language = '';
    let title = '';
    let lineNumbers = false;
    let wrap = false;

    const titleMatch = /\btitle=(?:"([^"]*)"|'([^']*)'|(\S+))/.exec(text);
    if (titleMatch) {
      title = titleMatch[1] || titleMatch[2] || titleMatch[3] || '';
    }

    const stripped = text
      .replace(/\btitle=(?:"[^"]*"|'[^']*'|\S+)/g, '')
      .replace(/\b(?:lines?|linenumbers?|numbered)\b/gi, () => {
        lineNumbers = true;
        return '';
      })
      .replace(/\bwrap\b/gi, () => {
        wrap = true;
        return '';
      })
      .trim();

    const first = stripped.split(/\s+/)[0];
    if (first && /^[a-z0-9+#._-]+$/i.test(first)) {
      language = first.toLowerCase();
    }

    return { language, title, lineNumbers, wrap };
  }

  // ---------------------------------------------------------------- syntax highlighting

  const C_KEYWORDS = 'abstract|as|async|await|break|case|catch|class|const|continue|debugger|default|delete|do|else|enum|export|extends|final|finally|for|from|function|get|if|implements|import|in|instanceof|interface|let|new|of|package|private|protected|public|readonly|return|set|static|super|switch|this|throw|try|typeof|var|void|while|with|yield|using|namespace|record|struct|fn|mut|pub|impl|trait|match|loop|where|use|mod|crate|defer|go|select|chan|map|range|fallthrough|goto|type|unsafe|dyn|ref|move|override|virtual|volatile|extern|sizeof|alignof|operator|template|typename|concept|requires|co_await|co_return|co_yield';
  const C_TYPES = 'any|bool|boolean|byte|char|double|float|int|long|number|object|short|string|unknown|never|symbol|bigint|void|i8|i16|i32|i64|i128|u8|u16|u32|u64|u128|f32|f64|usize|isize|str|String|Map|Set|Array|Promise|Error|Date|Readonly|Partial|Record|NonNullable|HTMLElement|Event|Response|Request';
  const PY_KEYWORDS = 'and|as|assert|async|await|break|class|continue|def|del|elif|else|except|False|finally|for|from|global|if|import|in|is|lambda|None|nonlocal|not|or|pass|raise|return|True|try|while|with|yield|match|case|self|cls|print|len|range|enumerate|zip|open|isinstance|issubclass|super|property|staticmethod|classmethod';
  const SQL_KEYWORDS = 'ADD|ALL|ALTER|AND|ANY|AS|ASC|BACKUP|BETWEEN|BY|CASE|CHECK|COLUMN|CONSTRAINT|CREATE|DATABASE|DEFAULT|DELETE|DESC|DISTINCT|DROP|EXEC|EXISTS|FOREIGN|FROM|FULL|GROUP|HAVING|IN|INDEX|INNER|INSERT|INTO|IS|JOIN|KEY|LEFT|LIKE|LIMIT|NOT|NULL|OFFSET|ON|OR|ORDER|OUTER|PRIMARY|PROCEDURE|REFERENCES|RIGHT|ROWNUM|SELECT|SET|TABLE|TOP|TRUNCATE|UNION|UNIQUE|UPDATE|VALUES|VIEW|WHERE|WITH|CASE|WHEN|THEN|END|CAST|CONVERT|COUNT|SUM|AVG|MIN|MAX|COALESCE|NULLIF';
  const SHELL_KEYWORDS = 'if|then|else|elif|fi|for|while|until|do|done|case|esac|function|in|select|time|break|continue|return|exit|export|local|readonly|declare|typeset|unset|shift|source|alias|echo|printf|cd|pwd|read|set|test|true|false';

  function keywordRegex(words, flags) {
    return new RegExp('\\b(?:' + words + ')\\b', 'g' + (flags || ''));
  }

  const LANG_CONFIG = {
    js: {
      comment: /\/\*[\s\S]*?\*\/|\/\/[^\n]*/g,
      string: /`(?:\\.|[^`\\])*`|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g,
      number: /\b(?:0[xX][0-9a-fA-F]+|0[bB][01]+|\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)\b/g,
      keyword: keywordRegex(C_KEYWORDS + '|true|false|null|undefined|NaN|Infinity'),
      type: keywordRegex(C_TYPES),
      function: /\b[A-Za-z_$][\w$]*(?=\s*\()/g
    },
    ts: {
      comment: /\/\*[\s\S]*?\*\/|\/\/[^\n]*/g,
      string: /`(?:\\.|[^`\\])*`|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g,
      number: /\b(?:0[xX][0-9a-fA-F]+|0[bB][01]+|\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)\b/g,
      keyword: keywordRegex(C_KEYWORDS + '|true|false|null|undefined|NaN|Infinity|type|keyof|infer|declare|module|namespace|satisfies|asserts'),
      type: keywordRegex(C_TYPES),
      function: /\b[A-Za-z_$][\w$]*(?=\s*\()/g
    },
    python: {
      comment: /#[^\n]*/g,
      string: /[rbuf]{0,2}"""[\s\S]*?"""|[rbuf]{0,2}'''[\s\S]*?'''|[rbuf]{0,2}"(?:\\.|[^"\\\n])*"|[rbuf]{0,2}'(?:\\.|[^'\\\n])*'/gi,
      number: /\b(?:0[xX][0-9a-fA-F]+|0[bB][01]+|\d+(?:\.\d+)?(?:[eE][+-]?\d+)?j?)\b/g,
      keyword: keywordRegex(PY_KEYWORDS),
      type: keywordRegex('int|float|complex|bool|str|bytes|list|tuple|dict|set|frozenset|Exception|ValueError|TypeError|KeyError|IndexError|RuntimeError|os|sys|re|json|datetime|Decimal'),
      function: /\b[A-Za-z_]\w*(?=\s*\()/g,
      meta: /^[ \t]*@[\w.]+/gm
    },
    ruby: {
      comment: /#[^\n]*/g,
      string: /"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g,
      number: /\b\d+(?:\.\d+)?\b/g,
      keyword: keywordRegex('alias|and|begin|break|case|class|def|defined|do|else|elsif|end|ensure|false|for|if|in|module|next|nil|not|or|redo|rescue|retry|return|self|super|then|true|undef|unless|until|when|while|yield|attr_accessor|attr_reader|require|include|extend'),
      function: /\b[A-Za-z_]\w*(?=\s*\()/g
    },
    c: {
      comment: /\/\*[\s\S]*?\*\/|\/\/[^\n]*/g,
      string: /"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g,
      number: /\b(?:0[xX][0-9a-fA-F]+|\d+(?:\.\d+)?[fFlLuU]*)\b/g,
      keyword: keywordRegex(C_KEYWORDS),
      type: keywordRegex(C_TYPES + '|size_t|uint8_t|uint16_t|uint32_t|uint64_t|int8_t|int16_t|int32_t|int64_t|ssize_t|FILE|auto'),
      function: /\b[A-Za-z_]\w*(?=\s*\()/g,
      meta: /^[ \t]*#[^\n]*/gm
    },
    cpp: {
      comment: /\/\*[\s\S]*?\*\/|\/\/[^\n]*/g,
      string: /R"\([\s\S]*?\)"|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g,
      number: /\b(?:0[xX][0-9a-fA-F]+|\d+(?:\.\d+)?[fFlLuU]*)\b/g,
      keyword: keywordRegex(C_KEYWORDS),
      type: keywordRegex(C_TYPES + '|size_t|uint8_t|uint16_t|uint32_t|uint64_t|int8_t|int16_t|int32_t|int64_t|string|vector|map|unordered_map|set|unique_ptr|shared_ptr|optional|variant|auto'),
      function: /\b[A-Za-z_]\w*(?=\s*\()/g,
      meta: /^[ \t]*#[^\n]*/gm
    },
    csharp: {
      comment: /\/\*[\s\S]*?\*\/|\/\/[^\n]*/g,
      string: /\$?@?"(?:""|\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g,
      number: /\b(?:0[xX][0-9a-fA-F]+|\d+(?:\.\d+)?[fFdDmM]?)\b/g,
      keyword: keywordRegex('abstract|as|async|await|base|bool|break|byte|case|catch|char|checked|class|const|continue|decimal|default|delegate|do|double|else|enum|event|explicit|extern|false|finally|fixed|float|for|foreach|goto|if|implicit|in|int|interface|internal|is|lock|long|namespace|new|null|object|operator|out|override|params|private|protected|public|readonly|record|ref|return|sbyte|sealed|short|sizeof|stackalloc|static|string|struct|switch|this|throw|true|try|typeof|uint|ulong|unchecked|unsafe|ushort|using|var|virtual|void|volatile|while|yield|get|set|init|required|with|when|nameof'),
      type: keywordRegex('Task|List|Dictionary|IEnumerable|IList|String|Int32|Boolean|DateTime|Guid|Exception|Action|Func|Span|Memory|Stream|File'),
      function: /\b[A-Za-z_]\w*(?=\s*\()/g
    },
    java: {
      comment: /\/\*[\s\S]*?\*\/|\/\/[^\n]*/g,
      string: /"""[\s\S]*?"""|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g,
      number: /\b(?:0[xX][0-9a-fA-F]+|\d+(?:\.\d+)?[fFdDlL]?)\b/g,
      keyword: keywordRegex('abstract|assert|boolean|break|byte|case|catch|char|class|const|continue|default|do|double|else|enum|extends|final|finally|float|for|goto|if|implements|import|instanceof|int|interface|long|native|new|package|private|protected|public|return|short|static|strictfp|super|switch|synchronized|this|throw|throws|transient|try|void|volatile|while|var|record|sealed|permits|yield'),
      type: keywordRegex('String|Integer|Long|Double|Float|Boolean|Object|List|Map|Set|ArrayList|HashMap|Optional|Stream|Exception'),
      function: /\b[A-Za-z_]\w*(?=\s*\()/g
    },
    go: {
      comment: /\/\*[\s\S]*?\*\/|\/\/[^\n]*/g,
      string: /`[^`]*`|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g,
      number: /\b(?:0[xX][0-9a-fA-F]+|\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)\b/g,
      keyword: keywordRegex('break|case|chan|const|continue|default|defer|else|fallthrough|for|func|go|goto|if|import|interface|map|package|range|return|select|struct|switch|type|var|nil|true|false|iota'),
      type: keywordRegex('string|int|int8|int16|int32|int64|uint|uint8|uint16|uint32|uint64|byte|rune|float32|float64|complex64|complex128|bool|error|any'),
      function: /\b[A-Za-z_]\w*(?=\s*\()/g
    },
    rust: {
      comment: /\/\*[\s\S]*?\*\/|\/\/[^\n]*/g,
      string: /r#*"[\s\S]*?"#*|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g,
      number: /\b(?:0[xX][0-9a-fA-F_]+|\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?(?:f32|f64|i8|i16|i32|i64|i128|isize|u8|u16|u32|u64|u128|usize)?)\b/g,
      keyword: keywordRegex('as|async|await|break|const|continue|crate|dyn|else|enum|extern|false|fn|for|if|impl|in|let|loop|match|mod|move|mut|pub|ref|return|self|Self|static|struct|super|trait|true|type|unsafe|use|where|while|yield|union'),
      type: keywordRegex('i8|i16|i32|i64|i128|isize|u8|u16|u32|u64|u128|usize|f32|f64|bool|char|str|String|Vec|Option|Result|Box|Rc|Arc|HashMap|HashSet|Path|PathBuf'),
      function: /\b[A-Za-z_]\w*(?=\s*\()/g,
      meta: /^[ \t]*#!?\[[^\]]*\]/gm
    },
    php: {
      comment: /\/\*[\s\S]*?\*\/|\/\/[^\n]*|#[^\n]*/g,
      string: /"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g,
      number: /\b(?:0[xX][0-9a-fA-F]+|\d+(?:\.\d+)?)\b/g,
      keyword: keywordRegex('abstract|and|array|as|break|callable|case|catch|class|clone|const|continue|declare|default|do|echo|else|elseif|empty|enddeclare|endfor|endforeach|endif|endswitch|endwhile|enum|eval|exit|extends|final|finally|fn|for|foreach|function|global|goto|if|implements|include|include_once|instanceof|insteadof|interface|isset|list|match|namespace|new|or|print|private|protected|public|readonly|require|require_once|return|static|switch|throw|trait|try|unset|use|var|while|xor|yield'),
      function: /\b[A-Za-z_]\w*(?=\s*\()/g
    },
    swift: {
      comment: /\/\*[\s\S]*?\*\/|\/\/[^\n]*/g,
      string: /"""[\s\S]*?"""|"(?:\\.|[^"\\\n])*"/g,
      number: /\b(?:0[xX][0-9a-fA-F]+|\d+(?:\.\d+)?)\b/g,
      keyword: keywordRegex('associatedtype|class|deinit|enum|extension|fileprivate|func|import|init|inout|internal|let|open|operator|private|protocol|public|rethrows|static|struct|subscript|typealias|var|break|case|continue|default|defer|do|else|fallthrough|for|guard|if|in|repeat|return|switch|where|while|as|Any|catch|false|is|nil|super|self|Self|throw|throws|true|try|async|await|actor|some|any'),
      type: keywordRegex('Int|Double|Float|String|Bool|Character|Array|Dictionary|Set|Optional|Result|Error|URL|Date|Data'),
      function: /\b[A-Za-z_]\w*(?=\s*\()/g
    },
    kotlin: {
      comment: /\/\*[\s\S]*?\*\/|\/\/[^\n]*/g,
      string: /"""[\s\S]*?"""|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g,
      number: /\b(?:0[xX][0-9a-fA-F]+|\d+(?:\.\d+)?[fF]?)\b/g,
      keyword: keywordRegex('as|break|class|continue|do|else|false|for|fun|if|in|interface|is|null|object|package|return|super|this|throw|true|try|typealias|typeof|val|var|when|while|by|catch|constructor|delegate|dynamic|field|file|finally|get|import|init|param|property|receiver|set|setparam|where|actual|abstract|annotation|companion|const|crossinline|data|enum|expect|external|final|infix|inline|inner|internal|lateinit|noinline|open|operator|out|override|private|protected|public|reified|sealed|suspend|tailrec|vararg'),
      type: keywordRegex('Int|Long|Double|Float|Boolean|String|Char|Any|Unit|Nothing|List|Map|Set|Array|Sequence|Pair|Result'),
      function: /\b[A-Za-z_]\w*(?=\s*\()/g
    },
    bash: {
      comment: /#[^\n]*/g,
      string: /"(?:\\.|[^"\\])*"|'[^']*'/g,
      number: /\b\d+\b/g,
      keyword: keywordRegex(SHELL_KEYWORDS),
      variable: /\$\{?[A-Za-z_][\w]*\}?/g,
      function: /^[ \t]*[A-Za-z_][\w-]*(?=\s*\(\))/gm
    },
    sql: {
      comment: /--[^\n]*|\/\*[\s\S]*?\*\//g,
      string: /'(?:''|[^'])*'|"(?:[^"]|"")*"/g,
      number: /\b\d+(?:\.\d+)?\b/g,
      keyword: keywordRegex(SQL_KEYWORDS, 'i'),
      type: keywordRegex('INT|INTEGER|BIGINT|SMALLINT|DECIMAL|NUMERIC|FLOAT|REAL|CHAR|VARCHAR|TEXT|DATE|TIME|TIMESTAMP|DATETIME|BOOLEAN|BLOB|JSON|UUID', 'i'),
      function: /\b[A-Za-z_]\w*(?=\s*\()/g
    },
    yaml: {
      comment: /#[^\n]*/g,
      string: /"(?:\\.|[^"\\])*"|'(?:''|[^'])*'/g,
      number: /\b-?\d+(?:\.\d+)?\b/g,
      keyword: /\b(?:true|false|null|yes|no|on|off)\b/gi,
      key: /^[ \t-]*[A-Za-z_][\w.-]*(?=\s*:)/gm
    },
    css: {
      comment: /\/\*[\s\S]*?\*\//g,
      string: /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g,
      color: /#(?:[0-9a-f]{3,8})\b/gi,
      number: /\b-?\d+(?:\.\d+)?(?:px|em|rem|vh|vw|%|s|ms|deg|fr)?\b/g,
      keyword: /\b(?:important|inherit|initial|unset|none|auto|var|calc|min|max|clamp|rgba?|hsla?|linear-gradient|radial-gradient|grid|flex|block|inline|absolute|relative|fixed|sticky|transparent)\b/gi,
      property: /[-\w]+(?=\s*:)/g,
      atrule: /@[-\w]+/g
    },
    diff: null,
    markdown: null,
    text: null
  };

  const TOKEN_CLASSES = {
    comment: 'tok-com',
    string: 'tok-str',
    number: 'tok-num',
    keyword: 'tok-kw',
    type: 'tok-type',
    function: 'tok-fn',
    variable: 'tok-var',
    meta: 'tok-meta',
    key: 'tok-attr',
    color: 'tok-num',
    property: 'tok-attr',
    atrule: 'tok-meta'
  };

  function highlightGeneric(code, config) {
    const patterns = [];
    for (const [kind, regex] of Object.entries(config)) {
      if (!regex) continue;
      patterns.push({ cls: TOKEN_CLASSES[kind] || 'tok-meta', regex });
    }

    let output = '';
    let index = 0;
    let guard = 0;
    while (index < code.length && guard++ < 200000) {
      let best = null;
      for (const pattern of patterns) {
        pattern.regex.lastIndex = index;
        const match = pattern.regex.exec(code);
        if (match && match[0] && (!best || match.index < best.index)) {
          best = {
            index: match.index,
            text: match[0],
            cls: pattern.cls
          };
        }
      }

      if (!best) {
        output += escapeHtml(code.slice(index));
        break;
      }

      output += escapeHtml(code.slice(index, best.index));
      output += '<span class="' + best.cls + '">' + escapeHtml(best.text) + '</span>';
      index = best.index + best.text.length;
      if (best.text.length === 0) index++;
    }
    return output;
  }

  function highlightHtml(code) {
    const tagRe = /<!--[\s\S]*?-->|<!DOCTYPE[^>]*>|<\/?[A-Za-z][^<>]*?>/gi;
    let output = '';
    let last = 0;
    let match;
    while ((match = tagRe.exec(code))) {
      output += escapeHtml(code.slice(last, match.index));
      const tag = match[0];
      if (tag.startsWith('<!--') || /^<!/.test(tag)) {
        output += '<span class="tok-com">' + escapeHtml(tag) + '</span>';
      } else {
        const parts = /^<(\/?)([A-Za-z][\w:-]*)([\s\S]*?)(\/?)>$/.exec(tag);
        if (!parts) {
          output += escapeHtml(tag);
        } else {
          output += '<span class="tok-punc">&lt;' + parts[1] + '</span>';
          output += '<span class="tok-tag">' + escapeHtml(parts[2]) + '</span>';
          output += highlightHtmlAttributes(parts[3]);
          output += '<span class="tok-punc">' + escapeHtml(parts[4]) + '&gt;</span>';
        }
      }
      last = match.index + tag.length;
    }
    output += escapeHtml(code.slice(last));
    return output;
  }

  function highlightHtmlAttributes(attributes) {
    let output = '';
    const re = /([^\s=]+)(\s*=\s*)("[^"]*"|'[^']*'|[^\s>]+)|(\s+)/g;
    let last = 0;
    let match;
    while ((match = re.exec(attributes))) {
      output += escapeHtml(attributes.slice(last, match.index));
      if (match[5]) {
        output += match[5];
      } else {
        output += '<span class="tok-attr">' + escapeHtml(match[1]) + '</span>';
        output += escapeHtml(match[2]);
        output += '<span class="tok-str">' + escapeHtml(match[3]) + '</span>';
      }
      last = match.index + match[0].length;
    }
    output += escapeHtml(attributes.slice(last));
    return output;
  }

  function highlightJson(code) {
    const re = /("(?:\\.|[^"\\])*")(?=\s*:)|("(?:\\.|[^"\\])*")|\b(true|false|null)\b|-?\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?\b/g;
    let output = '';
    let last = 0;
    let match;
    while ((match = re.exec(code))) {
      output += escapeHtml(code.slice(last, match.index));
      if (match[1]) {
        output += '<span class="tok-attr">' + escapeHtml(match[1]) + '</span>';
      } else if (match[2]) {
        output += '<span class="tok-str">' + escapeHtml(match[2]) + '</span>';
      } else if (match[3]) {
        output += '<span class="tok-kw">' + escapeHtml(match[3]) + '</span>';
      } else {
        output += '<span class="tok-num">' + escapeHtml(match[0]) + '</span>';
      }
      last = match.index + match[0].length;
    }
    output += escapeHtml(code.slice(last));
    return output;
  }

  function highlight(code, language) {
    const raw = String(code == null ? '' : code);
    const lang = String(language || '').toLowerCase();
    const key = LANG_ALIASES[lang] || lang;

    try {
      if (!key) return escapeHtml(raw);
      if (key === 'json' || key === 'jsonc') return highlightJson(raw);
      if (key === 'html') return highlightHtml(raw);
      if (key === 'css' || key === 'scss' || key === 'less') return highlightGeneric(raw, LANG_CONFIG.css);
      if (key === 'yaml' || key === 'toml' || key === 'ini') return highlightGeneric(raw, LANG_CONFIG.yaml);
      const config = LANG_CONFIG[key];
      if (!config) return escapeHtml(raw);
      return highlightGeneric(raw, config);
    } catch (error) {
      return escapeHtml(raw);
    }
  }

  // ---------------------------------------------------------------- block parsing

  const HTML_BLOCK_RE = /^ {0,3}<(?:\/?)(?:address|article|aside|base|basefont|blockquote|body|caption|center|col|colgroup|dd|details|dialog|dir|div|dl|dt|fieldset|figcaption|figure|footer|form|frame|frameset|h[1-6]|head|header|hr|html|iframe|legend|li|link|main|menu|menuitem|nav|noframes|ol|optgroup|option|p|param|section|source|summary|table|tbody|td|tfoot|th|thead|title|tr|track|ul|video|audio|picture|svg|canvas|style|script|pre|code)(?:\s|>|\/)/i;

  function uniqueSlug(text, ctx) {
    let base = slugify(text);
    let id = base;
    let index = 2;
    while (ctx.usedIds[id]) {
      id = base + '-' + index;
      index++;
    }
    ctx.usedIds[id] = true;
    return id;
  }

  function nextHeadingNumber(level, ctx) {
    const counters = ctx.headingCounters;
    counters[level - 1]++;
    for (let i = level; i < counters.length; i++) {
      counters[i] = 0;
    }
    const parts = [];
    for (let i = 0; i < level; i++) {
      if (counters[i] > 0) parts.push(counters[i]);
    }
    return parts.join('.');
  }

  function parseHeading(line, ctx, lineNumber) {
    const match = /^ {0,3}(#{1,6})(?:\s+(.*?))?\s*$/.exec(line);
    if (!match) return null;

    let text = (match[2] || '').replace(/\s+#+\s*$/, '').trim();
    let explicitId = '';
    const classes = [];
    const attributeMatch = /\s*\{([^{}]+)\}\s*$/.exec(text);
    if (attributeMatch) {
      const tokens = attributeMatch[1].trim().split(/\s+/);
      let valid = true;
      for (const token of tokens) {
        if (/^#[\w:.+-]+$/.test(token)) {
          explicitId = token.slice(1).replace(/[^\w:.-]/g, '');
        } else if (/^\.[\w-]+$/.test(token)) {
          classes.push(token.slice(1));
        } else {
          valid = false;
        }
      }
      if (valid) {
        text = text.slice(0, attributeMatch.index).trim();
      }
    }

    const label = stripInline(text);
    const id = explicitId && !ctx.usedIds[explicitId] ? (ctx.usedIds[explicitId] = true, explicitId) : uniqueSlug(label, ctx);
    const number = ctx.numbering ? nextHeadingNumber(match[1].length, ctx) : '';
    const noToc = classes.includes('no-toc');
    const labelWithNumber = number ? number + ' ' + label : label;

    ctx.headings.push({
      level: match[1].length,
      id,
      label: labelWithNumber,
      text: label,
      number,
      line: lineNumber,
      noToc
    });

    const classAttribute = classes.length
      ? ' class="' + classes.map((name) => 'doc-' + escapeAttr(name)).join(' ') + '"'
      : '';

    return '<h' + match[1].length + ' id="' + escapeAttr(id) + '"' + classAttribute + ' data-line="' + lineNumber + '">' +
      (number ? '<span class="hnum">' + escapeHtml(number) + '</span>' : '') +
      inline(text, ctx, { noBreaks: true }) +
      '<a class="heading-anchor" href="#' + escapeAttr(id) + '" aria-hidden="true" tabindex="-1">#</a>' +
      '</h' + match[1].length + '>';
  }

  function parseFence(lines, start, ctx, baseLine) {
    const match = /^ {0,3}(`{3,}|~{3,})[ \t]*(.*)$/.exec(lines[start]);
    if (!match) return null;

    const fence = match[1];
    const character = fence[0];
    const minimum = fence.length;
    const info = match[2] || '';
    let end = -1;

    for (let i = start + 1; i < lines.length; i++) {
      const close = /^ {0,3}(`{3,}|~{3,})[ \t]*$/.exec(lines[i]);
      if (close && close[1][0] === character && close[1].length >= minimum) {
        end = i;
        break;
      }
    }

    if (end < 0) {
      return null;
    }

    const content = lines.slice(start + 1, end).join('\n').replace(/\n$/, '');
    return {
      html: renderCodeBlock(content, info, ctx),
      next: end + 1
    };
  }

  function parseIndentedCode(lines, start, ctx) {
    if (!/^(?: {4}|\t)/.test(lines[start])) return null;

    const content = [];
    let i = start;
    while (i < lines.length) {
      const line = lines[i];
      if (isBlank(line)) {
        content.push('');
        i++;
        continue;
      }
      if (!/^(?: {4}|\t)/.test(line)) break;
      content.push(line.replace(/^(?: {4}|\t)/, ''));
      i++;
    }

    while (content.length && content[content.length - 1] === '') {
      content.pop();
    }

    if (!content.length) return null;
    return {
      html: renderCodeBlock(content.join('\n'), '', ctx),
      next: i
    };
  }

  function parseBlockquote(lines, start, ctx, baseLine) {
    if (!/^ {0,3}>/.test(lines[start])) return null;

    const inner = [];
    let i = start;
    while (i < lines.length) {
      const line = lines[i];
      if (/^ {0,3}>/.test(line)) {
        inner.push(line.replace(/^ {0,3}> ?/, ''));
        i++;
        continue;
      }
      break;
    }

    const alert = inner.length ? /^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]([+-]?)\s*(.*)$/i.exec(inner[0].trim()) : null;
    if (alert) {
      const type = ALERT_MAP[alert[1].toUpperCase()] || 'note';
      const collapsible = alert[2] === '-' || alert[2] === '+';
      const open = alert[2] === '+';
      const title = alert[3] || (CALLOUTS[type] ? CALLOUTS[type].title : type);
      inner.shift();
      const content = parseBlocks(inner, ctx, baseLine + start + 1);
      return {
        html: renderCallout(type, title, content, ctx, { collapsible, open }),
        next: i
      };
    }

    let cite = '';
    for (let j = inner.length - 1; j >= 0; j--) {
      if (isBlank(inner[j])) continue;
      const quoteSource = /^\s*--\s+(.+)$/.exec(inner[j]);
      if (quoteSource) {
        cite = quoteSource[1].trim();
        inner.splice(j, 1);
      }
      break;
    }

    const content = parseBlocks(inner, ctx, baseLine + start);
    return {
      html: '<blockquote>' + content + (cite ? '<cite>' + inline(cite, ctx, { noBreaks: true }) + '</cite>' : '') + '</blockquote>',
      next: i
    };
  }

  function findDirectiveEnd(lines, start) {
    let depth = 0;
    for (let i = start + 1; i < lines.length; i++) {
      const fence = /^ {0,3}(`{3,}|~{3,})/.exec(lines[i]);
      if (fence) {
        const character = fence[1][0];
        const minimum = fence[1].length;
        i++;
        while (i < lines.length) {
          const close = /^ {0,3}(`{3,}|~{3,})[ \t]*$/.exec(lines[i]);
          if (close && close[1][0] === character && close[1].length >= minimum) break;
          i++;
        }
        continue;
      }

      if (/^ {0,3}:::[ \t]*[A-Za-z]/.test(lines[i])) {
        depth++;
      } else if (/^ {0,3}:::[ \t]*$/.test(lines[i])) {
        if (depth === 0) return i;
        depth--;
      }
    }
    return -1;
  }

  function parseDirective(lines, start, ctx, baseLine) {
    const match = /^ {0,3}:::[ \t]*([A-Za-z][\w-]*)(?:[ \t]+(.*))?$/.exec(lines[start]);
    if (!match) return null;

    const end = findDirectiveEnd(lines, start);
    if (end < 0) return null;

    const name = match[1].toLowerCase();
    const rest = (match[2] || '').trim();
    const contentLines = lines.slice(start + 1, end);
    const body = () => parseBlocks(contentLines, ctx, baseLine + start + 1);

    if (CALLOUTS[name] || name === 'admonition') {
      const type = CALLOUTS[name] ? name : 'note';
      const title = rest || CALLOUTS[type].title;
      return {
        html: renderCallout(type, title, body(), ctx),
        next: end + 1
      };
    }

    // ::: font-serif and friends switch the font family for a block, including
    // code, tables and other atomic elements inside it.
    const fontAliases = {
      sans: 'sans',
      serif: 'serif',
      mono: 'mono',
      code: 'mono',
      display: 'display',
      heading: 'display',
      humanist: 'humanist',
      geometric: 'geometric',
      rounded: 'rounded'
    };
    const fontMatch = /^font(?:-([a-z]+))?$/.exec(name);
    if (fontMatch) {
      const requested = fontMatch[1] || String(rest || 'sans').toLowerCase();
      const variant = fontAliases[requested] || 'sans';
      return {
        html: '<div class="block-font-' + variant + '">' + body() + '</div>',
        next: end + 1
      };
    }

    switch (name) {
      case 'toc':
        if (rest) ctx.tocTitle = rest;
        ctx.tocSlots++;
        return { html: '<div class="toc-slot" data-toc-slot></div>', next: end + 1 };

      case 'pagebreak':
      case 'newpage':
        return { html: '<div class="pagebreak" role="separator" aria-label="Page break"></div>', next: end + 1 };

      case 'details': {
        let title = rest || 'Details';
        let open = false;
        if (/\{open\}/i.test(title)) {
          open = true;
          title = title.replace(/\{open\}/ig, '').trim();
        }
        if (!title) title = 'Details';
        return {
          html: '<details class="details"' + (open ? ' open' : '') + '><summary>' +
            inline(title, ctx, { noBreaks: true }) + '</summary><div class="details-body">' +
            body() + '</div></details>',
          next: end + 1
        };
      }

      case 'center':
      case 'right':
      case 'justify':
      case 'left':
        return { html: '<div class="align-' + name + '">' + body() + '</div>', next: end + 1 };

      case 'indent':
      case 'small':
      case 'large':
      case 'muted':
      case 'lead':
      case 'dropcap':
      case 'smallcaps':
        return { html: '<div class="block-' + name + '">' + body() + '</div>', next: end + 1 };

      case 'verse':
        return {
          html: '<div class="verse">' + contentLines.map((line) => {
            if (isBlank(line)) return '<br>';
            return inline(line, ctx, { noBreaks: true });
          }).join('<br>') + '</div>',
          next: end + 1
        };

      case 'quote':
        return {
          html: '<blockquote class="pull-quote">' + body() +
            (rest ? '<cite>' + inline(rest, ctx, { noBreaks: true }) + '</cite>' : '') +
            '</blockquote>',
          next: end + 1
        };

      case 'card':
      case 'panel': {
        const title = rest;
        return {
          html: '<div class="card">' +
            (title ? '<div class="card-title">' + inline(title, ctx, { noBreaks: true }) + '</div>' : '') +
            '<div class="card-body">' + body() + '</div></div>',
          next: end + 1
        };
      }

      case 'changes':
      case 'diff':
        return {
          html: renderDiffBlock(contentLines.join('\n'), rest || 'Changes', ctx),
          next: end + 1
        };

      case 'code': {
        const info = rest || '';
        return {
          html: renderCodeBlock(contentLines.join('\n').replace(/\n$/, ''), info, ctx),
          next: end + 1
        };
      }

      case 'math':
        return {
          html: '<div class="math-block">' + renderMath(contentLines.join('\n').trim(), true, ctx) + '</div>',
          next: end + 1
        };

      case 'html':
      case 'raw':
        return { html: sanitizeHtml(contentLines.join('\n')), next: end + 1 };

      case 'video':
      case 'audio': {
        let url = rest;
        const captionLines = contentLines.slice();
        if (!url) {
          url = (captionLines.shift() || '').trim();
        }
        const safe = safeUrl(url, 'media');
        const caption = captionLines.join('\n').trim();
        if (!safe) {
          return { html: '<p class="media-missing">' + escapeHtml(caption || 'Media unavailable') + '</p>', next: end + 1 };
        }
        const media = name === 'video'
          ? '<video controls preload="metadata" src="' + escapeAttr(safe) + '"></video>'
          : '<audio controls preload="metadata" src="' + escapeAttr(safe) + '"></audio>';
        return {
          html: '<figure class="media">' + media +
            (caption ? '<figcaption>' + inline(caption, ctx) + '</figcaption>' : '') +
            '</figure>',
          next: end + 1
        };
      }

      default:
        return {
          html: '<div class="panel" data-type="' + escapeAttr(name) + '">' +
            (rest ? '<div class="panel-title">' + inline(rest, ctx, { noBreaks: true }) + '</div>' : '') +
            body() + '</div>',
          next: end + 1
        };
    }
  }

  function parseMathBlock(lines, start, ctx) {
    const opener = /^ {0,3}(\$\$|\\\[)\s*(.*)$/.exec(lines[start]);
    if (!opener) return null;

    const closer = opener[1] === '$$' ? /\$\$\s*$/ : /\\\]\s*$/;
    const content = [];
    let i = start;
    let first = opener[2];
    let closed = false;

    if (closer.test(first)) {
      content.push(first.replace(closer, ''));
      i = start + 1;
      closed = true;
    } else {
      if (first.trim()) content.push(first);
      i = start + 1;
      while (i < lines.length) {
        if (closer.test(lines[i])) {
          content.push(lines[i].replace(closer, ''));
          closed = true;
          i++;
          break;
        }
        content.push(lines[i]);
        i++;
      }
    }

    if (!closed) return null;
    return {
      html: '<div class="math-block">' + renderMath(content.join('\n').trim(), true, ctx) + '</div>',
      next: i
    };
  }

  function parseHtmlBlock(lines, start) {
    if (!HTML_BLOCK_RE.test(lines[start]) && !/^ {0,3}<!--/.test(lines[start])) {
      return null;
    }

    const content = [lines[start]];
    let i = start + 1;

    if (/^ {0,3}<!--/.test(lines[start])) {
      while (i < lines.length && content.join('\n').indexOf('-->') < 0) {
        content.push(lines[i]);
        i++;
      }
      return { html: sanitizeHtml(content.join('\n')), next: i };
    }

    const lower = lines[start].toLowerCase();
    if (/<(script|style|pre)(?:\s|>)/.test(lower)) {
      const tag = /<(script|style|pre)/.exec(lower)[1];
      const close = '</' + tag + '>';
      while (i < lines.length && content.join('\n').toLowerCase().indexOf(close) < 0) {
        content.push(lines[i]);
        i++;
      }
      return { html: sanitizeHtml(content.join('\n')), next: i };
    }

    while (i < lines.length && !isBlank(lines[i])) {
      content.push(lines[i]);
      i++;
    }
    return { html: sanitizeHtml(content.join('\n')), next: i };
  }

  function simpleHeading(line) {
    const match = /^ {0,3}([a-z][a-z0-9]*)[ \t]*:[ \t]+(.+)$/.exec(line);
    if (!match) return null;
    const level = SIMPLE_HEADINGS[match[1]];
    if (!level) return null;
    return { level, text: match[2].trim() };
  }

  function simpleBlockStart(line) {
    const match = /^ {0,3}([a-z][a-z0-9-]*)(?:[ \t]+("[^"]*"|'[^']*'|[^:]*?))?[ \t]*:[ \t]*(.*)$/.exec(line);
    if (!match || !SIMPLE_BLOCKS.has(match[1])) return null;
    return { name: match[1], rest: (match[2] || '').trim(), inline: (match[3] || '').trim() };
  }

  function simpleBody(lines, start, indent) {
    let probe = start + 1;
    while (probe < lines.length && isBlank(lines[probe])) probe++;
    if (probe >= lines.length) return null;

    const bodyIndent = leadingSpaces(lines[probe]);
    if (bodyIndent <= indent) return null;

    const collected = [];
    let i = probe;
    let last = probe;
    while (i < lines.length) {
      const line = lines[i];
      if (isBlank(line)) {
        collected.push('');
        i++;
        continue;
      }
      if (leadingSpaces(line) < bodyIndent) break;
      collected.push(line.slice(bodyIndent));
      last = i;
      i++;
    }

    while (collected.length && collected[collected.length - 1] === '') collected.pop();
    if (!collected.length) return null;
    return { lines: collected, next: last + 1, offset: probe - start - 1 };
  }

  function parseSimpleBlock(lines, start, ctx, baseLine) {
    const opener = simpleBlockStart(lines[start]);
    if (!opener) return null;

    const name = opener.name;
    const rest = opener.rest;
    const inlineText = opener.inline;
    const indent = leadingSpaces(lines[start]);
    const collected = simpleBody(lines, start, indent);
    const next = collected ? collected.next : start + 1;
    const bodyLines = collected ? collected.lines : [];
    const bodyBase = baseLine + start + 1 + (collected ? collected.offset : 0);
    const body = () => parseBlocks(bodyLines, ctx, bodyBase);
    const inner = collected ? body() : '';
    const quoted = /^(["'])([\s\S]*)\1$/.exec(rest);
    const label = quoted ? quoted[2] : '';
    const plain = quoted ? inlineText : (rest || inlineText);

    if (name === 'toc') {
      ctx.tocSlots++;
      return { html: '<div class="toc-slot" data-toc-slot></div>', next };
    }
    if (name === 'pagebreak' || name === 'page-break') {
      return { html: '<div class="pagebreak" role="separator" aria-label="Page break"></div>', next };
    }
    if (name === 'divider') {
      return { html: '<hr>', next };
    }

    if (CALLOUTS[name]) {
      let content = inner;
      if (plain) content = '<p>' + inline(plain, ctx) + '</p>' + content;
      if (!content && !label) return null;
      return { html: renderCallout(name, label || CALLOUTS[name].title, content, ctx), next };
    }

    switch (name) {
      case 'card':
      case 'panel':
      case 'box': {
        const title = label || plain;
        return {
          html: '<div class="card">' +
            (title ? '<div class="card-title">' + inline(title, ctx, { noBreaks: true }) + '</div>' : '') +
            '<div class="card-body">' + inner + '</div></div>',
          next
        };
      }

      case 'column': {
        const title = label || plain;
        return {
          html: '<div class="column">' +
            (title ? '<div class="column-title">' + inline(title, ctx, { noBreaks: true }) + '</div>' : '') +
            inner + '</div>',
          next
        };
      }

      case 'columns':
        if (!inner) return null;
        return { html: '<div class="columns">' + inner + '</div>', next };

      case 'details':
      case 'collapse': {
        const title = label || plain || 'Details';
        return {
          html: '<details class="details"><summary>' + inline(title, ctx, { noBreaks: true }) +
            '</summary><div class="details-body">' + inner + '</div></details>',
          next
        };
      }

      case 'quote': {
        let content = inner;
        if (plain) content = '<p>' + inline(plain, ctx) + '</p>' + content;
        if (!content) return null;
        return {
          html: '<blockquote class="pull-quote">' + content +
            (label ? '<cite>' + inline(label, ctx, { noBreaks: true }) + '</cite>' : '') +
            '</blockquote>',
          next
        };
      }

      case 'center':
      case 'right':
      case 'left':
      case 'justify': {
        const content = (plain ? '<p>' + inline(plain, ctx) + '</p>' : '') + inner;
        if (!content) return null;
        return { html: '<div class="align-' + name + '">' + content + '</div>', next };
      }

      case 'lead':
      case 'small':
      case 'large':
      case 'muted':
      case 'indent':
        if (!inner) return null;
        return { html: '<div class="block-' + name + '">' + inner + '</div>', next };

      case 'verse': {
        const contentLines = collected ? bodyLines : (plain ? [plain] : []);
        if (!contentLines.length) return null;
        return {
          html: '<div class="verse">' + contentLines.map((line) => {
            if (isBlank(line)) return '<br>';
            return inline(line, ctx, { noBreaks: true });
          }).join('<br>') + '</div>',
          next
        };
      }

      case 'code': {
        const code = collected ? bodyLines.join('\n').replace(/\n$/, '') : plain;
        if (!code) return null;
        const info = collected ? (label || plain || '') : '';
        return { html: renderCodeBlock(code, info, ctx), next };
      }

      case 'math': {
        const content = collected ? bodyLines.join('\n').trim() : plain;
        if (!content) return null;
        return { html: '<div class="math-block">' + renderMath(content, true, ctx) + '</div>', next };
      }

      default:
        return null;
    }
  }

  function parseBlocks(lines, ctx, baseLine) {
    baseLine = baseLine || 0;
    const output = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];

      if (isBlank(line)) {
        i++;
        continue;
      }

      if (/^ {0,3}(?:\\newpage|\\pagebreak)\s*$/i.test(line)) {
        output.push('<div class="pagebreak" role="separator" aria-label="Page break"></div>');
        i++;
        continue;
      }

      if (/^ {0,3}(?:\[\[toc\]\]|\[toc\])\s*$/i.test(line)) {
        ctx.tocSlots++;
        output.push('<div class="toc-slot" data-toc-slot></div>');
        i++;
        continue;
      }

      const fence = parseFence(lines, i, ctx, baseLine);
      if (fence) {
        output.push(fence.html);
        i = fence.next;
        continue;
      }

      const mathBlock = parseMathBlock(lines, i, ctx);
      if (mathBlock) {
        output.push(mathBlock.html);
        i = mathBlock.next;
        continue;
      }

      const indented = parseIndentedCode(lines, i, ctx);
      if (indented) {
        output.push(indented.html);
        i = indented.next;
        continue;
      }

      const headingMatch = /^ {0,3}#{1,6}(?:\s+|$)/.test(line);
      if (headingMatch) {
        const heading = parseHeading(line, ctx, baseLine + i);
        if (heading) {
          output.push(heading);
          i++;
          continue;
        }
      }

      const simpleHeadingMatch = simpleHeading(line);
      if (simpleHeadingMatch) {
        const heading = parseHeading(
          '#'.repeat(simpleHeadingMatch.level) + ' ' + simpleHeadingMatch.text,
          ctx,
          baseLine + i
        );
        if (heading) {
          output.push(heading);
          i++;
          continue;
        }
      }

      if (i + 1 < lines.length && /^ {0,3}(=+|-+)[ \t]*$/.test(lines[i + 1]) &&
          !isBlank(line) && !matchListMarker(line) &&
          !/^ {0,3}(?:[>#:]|:::|<!--|<\/?[A-Za-z])/.test(line)) {
        const marker = /^ {0,3}(=+|-+)[ \t]*$/.exec(lines[i + 1]);
        const level = marker[1][0] === '=' ? 1 : 2;
        const synthetic = '#'.repeat(level) + ' ' + line.trim();
        const heading = parseHeading(synthetic, ctx, baseLine + i);
        if (heading) {
          output.push(heading);
          i += 2;
          continue;
        }
      }

      if (/^ {0,3}([-*_])(?:[ \t]*\1){2,}[ \t]*$/.test(line)) {
        output.push('<hr>');
        i++;
        continue;
      }

      const quote = parseBlockquote(lines, i, ctx, baseLine);
      if (quote) {
        output.push(quote.html);
        i = quote.next;
        continue;
      }

      if (/^ {0,3}:::[ \t]*[A-Za-z]/.test(line)) {
        const directive = parseDirective(lines, i, ctx, baseLine);
        if (directive) {
          output.push(directive.html);
          i = directive.next;
          continue;
        }
      }

      const simpleBlock = parseSimpleBlock(lines, i, ctx, baseLine);
      if (simpleBlock) {
        output.push(simpleBlock.html);
        i = simpleBlock.next;
        continue;
      }

      const table = parseTable(lines, i, ctx);
      if (table) {
        output.push(table.html);
        i = table.next;
        continue;
      }

      const definition = parseDefinitionList(lines, i, ctx);
      if (definition) {
        output.push(definition.html);
        i = definition.next;
        continue;
      }

      const list = parseList(lines, i, ctx, baseLine);
      if (list) {
        output.push(list.html);
        i = list.next;
        continue;
      }

      const htmlBlock = parseHtmlBlock(lines, i);
      if (htmlBlock) {
        output.push(htmlBlock.html);
        i = htmlBlock.next;
        continue;
      }

      const paragraph = parseParagraph(lines, i, ctx, baseLine);
      output.push(paragraph.html);
      i = paragraph.next;
    }

    return output.join('\n');
  }

  // ---------------------------------------------------------------- lists & tables

  function matchListMarker(line) {
    const match = /^(\s{0,3})([-*+]|\d{1,9}[.)])(?:(\s+)(.*))?$/.exec(line);
    if (!match) return null;
    const marker = match[2];
    return {
      indent: match[1].length,
      marker,
      ordered: /^\d/.test(marker),
      number: parseInt(marker, 10),
      spaces: match[3] ? match[3].length : 1,
      text: match[4] == null ? '' : match[4]
    };
  }

  function parseList(lines, start, ctx, baseLine) {
    const first = matchListMarker(lines[start]);
    if (!first) return null;

    const baseIndent = first.indent;
    const ordered = first.ordered;
    const items = [];
    let i = start;
    let loose = false;
    let hasTasks = false;
    let expectedNumber = first.number;

    while (i < lines.length) {
      const marker = matchListMarker(lines[i]);
      if (!marker || marker.indent !== baseIndent || marker.ordered !== ordered) {
        break;
      }

      const contentLines = [marker.text];
      const contentIndent = baseIndent + marker.marker.length + marker.spaces;
      let sawBlank = false;
      let itemNumber = marker.number;
      i++;

      while (i < lines.length) {
        const line = lines[i];

        if (isBlank(line)) {
          let next = i + 1;
          while (next < lines.length && isBlank(lines[next])) next++;
          if (next >= lines.length) break;

          const nextMarker = matchListMarker(lines[next]);
          const nextIndent = leadingSpaces(lines[next]);
          const sameItem = nextIndent > baseIndent;
          const nextItem = nextMarker && nextMarker.indent === baseIndent && nextMarker.ordered === ordered;
          if (sameItem || nextItem) {
            contentLines.push('');
            sawBlank = true;
            i++;
            continue;
          }
          break;
        }

        const indent = leadingSpaces(line);
        if (indent > baseIndent) {
          const strip = Math.min(indent, contentIndent);
          contentLines.push(line.slice(strip));
          i++;
          continue;
        }

        const nextMarker = matchListMarker(line);
        if (nextMarker && nextMarker.indent === baseIndent) {
          break;
        }

        if (!startsBlock(lines, i, ctx)) {
          contentLines.push(line.trim());
          i++;
          continue;
        }

        break;
      }

      while (contentLines.length > 1 && isBlank(contentLines[contentLines.length - 1])) {
        contentLines.pop();
      }

      let task = null;
      const taskMatch = /^\[([ xX])\]\s*(.*)$/.exec(contentLines[0]);
      if (taskMatch) {
        task = taskMatch[1].toLowerCase() === 'x';
        hasTasks = true;
        contentLines[0] = taskMatch[2];
      }

      const inner = parseBlocks(contentLines, ctx, baseLine + i);
      items.push({
        html: inner || '',
        task,
        number: itemNumber,
        loose: sawBlank
      });
      if (sawBlank) loose = true;
      expectedNumber++;
    }

    if (!items.length) return null;

    const tag = ordered ? 'ol' : 'ul';
    const classes = [];
    if (hasTasks) classes.push('task-list');
    classes.push(loose ? 'list-loose' : 'list-tight');

    let html = '<' + tag + (ordered && first.number !== 1 ? ' start="' + first.number + '"' : '') +
      (classes.length ? ' class="' + classes.join(' ') + '"' : '') + '>';

    for (const item of items) {
      const itemClasses = [];
      if (item.task === true) itemClasses.push('task-item', 'task-done');
      if (item.task === false) itemClasses.push('task-item', 'task-open');
      if (item.loose) itemClasses.push('item-loose');

      let checkbox = '';
      if (item.task !== null) {
        checkbox = '<input type="checkbox" disabled' + (item.task ? ' checked' : '') +
          ' aria-label="' + (item.task ? 'Done' : 'Not done') + '">';
      }

      html += '<li' +
        (ordered ? ' value="' + item.number + '"' : '') +
        (itemClasses.length ? ' class="' + itemClasses.join(' ') + '"' : '') + '>' +
        (checkbox ? '<span class="task-box">' + checkbox + '</span>' : '') +
        '<div class="li-content">' + item.html + '</div></li>';
    }

    html += '</' + tag + '>';
    return { html, next: i };
  }

  function splitTableRow(line) {
    let text = String(line).trim();
    if (text.startsWith('|')) text = text.slice(1);
    if (text.endsWith('|') && !text.endsWith('\\|')) text = text.slice(0, -1);

    const cells = [];
    let current = '';
    let inCode = false;
    let ticks = 0;

    for (let i = 0; i < text.length; i++) {
      const character = text[i];

      if (character === '\\' && text[i + 1] === '|') {
        current += '|';
        i++;
        continue;
      }

      if (character === '`') {
        let run = 1;
        while (text[i + run] === '`') run++;
        if (!inCode) {
          inCode = true;
          ticks = run;
        } else if (run === ticks) {
          inCode = false;
        }
        current += text.slice(i, i + run);
        i += run - 1;
        continue;
      }

      if (character === '|' && !inCode) {
        cells.push(current.trim());
        current = '';
        continue;
      }

      current += character;
    }

    cells.push(current.trim());
    return cells;
  }

  function isTableStart(lines, index) {
    if (index + 1 >= lines.length) return false;
    const header = lines[index];
    const separator = lines[index + 1];
    if (!header.includes('|') || !separator.includes('-')) return false;

    const headerCells = splitTableRow(header);
    const separatorCells = splitTableRow(separator);
    if (!separatorCells.length) return false;
    if (headerCells.length > 1 && !separator.includes('|')) return false;
    return separatorCells.every((cell) => /^:?-{1,}:?$/.test(cell.trim()));
  }

  function alignmentClass(alignment) {
    if (alignment === 'center') return 'align-center';
    if (alignment === 'right') return 'align-right';
    if (alignment === 'left') return 'align-left';
    return '';
  }

  function parseTable(lines, start, ctx) {
    if (!isTableStart(lines, start)) return null;

    const headerCells = splitTableRow(lines[start]);
    const separatorCells = splitTableRow(lines[start + 1]);
    const alignments = separatorCells.map((cell) => {
      const trimmed = cell.trim();
      const left = trimmed.startsWith(':');
      const right = trimmed.endsWith(':');
      if (left && right) return 'center';
      if (right) return 'right';
      if (left) return 'left';
      return '';
    });

    const rows = [];
    let i = start + 2;
    while (i < lines.length && !isBlank(lines[i]) && lines[i].includes('|')) {
      rows.push(splitTableRow(lines[i]));
      i++;
    }

    let caption = '';
    if (i < lines.length) {
      const captionMatch = /^\s*\^\s+(.+)$/.exec(lines[i]);
      if (captionMatch) {
        caption = captionMatch[1].trim();
        i++;
      }
    }

    const columnCount = Math.max(headerCells.length, alignments.length);
    let html = '<div class="table-wrap"><table>';
    if (caption) {
      html += '<caption>' + inline(caption, ctx, { noBreaks: true }) + '</caption>';
    }

    html += '<thead><tr>';
    for (let column = 0; column < columnCount; column++) {
      const alignment = alignments[column] || '';
      html += '<th' + (alignment ? ' class="' + alignmentClass(alignment) + '"' : '') + '>' +
        inline(headerCells[column] || '', ctx, { noBreaks: true }) + '</th>';
    }
    html += '</tr></thead><tbody>';

    for (const row of rows) {
      html += '<tr>';
      for (let column = 0; column < columnCount; column++) {
        const alignment = alignments[column] || '';
        html += '<td' + (alignment ? ' class="' + alignmentClass(alignment) + '"' : '') + '>' +
          inline(row[column] || '', ctx, { noBreaks: true }) + '</td>';
      }
      html += '</tr>';
    }

    html += '</tbody></table></div>';
    return { html, next: i };
  }

  function parseDefinitionList(lines, start, ctx) {
    if (start + 1 >= lines.length || !/^ {0,3}:\s+/.test(lines[start + 1])) {
      return null;
    }
    if (isBlank(lines[start])) return null;

    let i = start;
    let count = 0;
    let html = '<dl class="definition-list">';

    while (i < lines.length) {
      const term = lines[i].trim();
      if (!term || /^ {0,3}:\s+/.test(term)) break;

      let j = i + 1;
      if (j >= lines.length || !/^ {0,3}:\s+/.test(lines[j])) break;

      html += '<dt>' + inline(term, ctx) + '</dt>';

      while (j < lines.length && /^ {0,3}:\s+/.test(lines[j])) {
        const definitionLines = [lines[j].replace(/^ {0,3}:\s+/, '')];
        j++;
        while (j < lines.length && !isBlank(lines[j]) && leadingSpaces(lines[j]) >= 2) {
          definitionLines.push(lines[j].trim());
          j++;
        }
        html += '<dd>' + parseBlocks(definitionLines, ctx) + '</dd>';
        count++;
      }

      i = j;
      let next = i;
      while (next < lines.length && isBlank(lines[next])) next++;
      if (next < lines.length && next + 1 < lines.length &&
          !isBlank(lines[next]) && /^ {0,3}:\s+/.test(lines[next + 1])) {
        i = next;
        continue;
      }
      break;
    }

    if (!count) return null;
    html += '</dl>';
    return { html, next: i };
  }

  // ---------------------------------------------------------------- paragraphs

  function startsBlock(lines, index, ctx) {
    const line = lines[index];
    if (isBlank(line)) return true;
    if (/^ {0,3}(`{3,}|~{3,})/.test(line)) return true;
    if (/^ {0,3}#{1,6}(?:\s+|$)/.test(line)) return true;
    if (simpleHeading(line) || simpleBlockStart(line)) return true;
    if (/^ {0,3}>/.test(line)) return true;
    if (/^ {0,3}:::[ \t]*[A-Za-z]/.test(line)) return true;
    if (matchListMarker(line)) return true;
    if (/^ {0,3}([-*_])(?:[ \t]*\1){2,}[ \t]*$/.test(line)) return true;
    if (/^ {0,3}(\$\$|\\\[)/.test(line)) return true;
    if (HTML_BLOCK_RE.test(line) || /^ {0,3}<!--/.test(line)) return true;
    if (/^ {0,3}(?:\[\[toc\]\]|\[toc\])\s*$/i.test(line)) return true;
    if (/^ {0,3}(?:\\newpage|\\pagebreak)\s*$/i.test(line)) return true;
    if (/^ {4}/.test(line)) return true;
    if (index + 1 < lines.length && isTableStart(lines, index)) return true;
    if (index + 1 < lines.length && /^ {0,3}:\s+/.test(lines[index + 1])) return true;
    return false;
  }

  function parseParagraph(lines, start, ctx, baseLine) {
    const buffer = [lines[start]];
    let i = start + 1;

    while (i < lines.length) {
      if (isBlank(lines[i])) break;
      if (startsBlock(lines, i, ctx)) break;
      buffer.push(lines[i]);
      i++;
    }

    if (i < lines.length) {
      const underline = /^ {0,3}(=+|-+)[ \t]*$/.exec(lines[i]);
      if (underline) {
        const level = underline[1][0] === '=' ? 1 : 2;
        const heading = parseHeading(
          '#'.repeat(level) + ' ' + buffer.map((entry) => entry.trim()).join(' '),
          ctx,
          baseLine + start
        );
        if (heading) {
          return { html: heading, next: i + 1 };
        }
      }
    }

    const text = buffer.join('\n');
    const imageOnly = /^\s*!\[([^\]]*)\]\(\s*(<[^>\n]*>|[^)\s]+)(?:\s+["']([^"']*)["'])?\s*\)\s*$/.exec(text);
    if (imageOnly) {
      return {
        html: renderFigure(imageOnly[1], imageOnly[2], imageOnly[3] || '', ctx),
        next: i
      };
    }

    return {
      html: '<p>' + inline(text, ctx, { lineStart: baseLine + start }) + '</p>',
      next: i
    };
  }

  // ---------------------------------------------------------------- renderers

  function renderCallout(type, title, content, ctx, options) {
    options = options || {};
    const config = CALLOUTS[type] || CALLOUTS.note;
    const titleHtml = inline(title || config.title, ctx, { noBreaks: true });
    const icon = '<span class="callout-icon" data-icon="' + escapeAttr(config.icon) + '" aria-hidden="true"></span>';

    if (options.collapsible) {
      return '<details class="callout callout-' + escapeAttr(type) + '"' + (options.open ? ' open' : '') + '>' +
        '<summary class="callout-head">' + icon + '<span class="callout-title">' + titleHtml + '</span></summary>' +
        '<div class="callout-body">' + content + '</div></details>';
    }

    return '<div class="callout callout-' + escapeAttr(type) + '">' +
      '<div class="callout-head">' + icon + '<span class="callout-title">' + titleHtml + '</span></div>' +
      '<div class="callout-body">' + content + '</div></div>';
  }

  function renderFigure(alt, src, title, ctx) {
    const resolved = ctx.resolveImage ? ctx.resolveImage(src) : src;
    const safe = safeUrl(resolved, 'image');
    if (!safe) {
      return '<p class="figure-missing">' + escapeHtml(alt || title || 'Image') + '</p>';
    }

    const caption = title || alt || '';
    const image = '<img src="' + escapeAttr(safe) + '" alt="' + escapeAttr(alt || '') + '"' +
      (title ? ' title="' + escapeAttr(title) + '"' : '') +
      ' loading="lazy" decoding="async">';

    return '<figure class="figure' + (caption ? '' : ' no-caption') + '">' + image +
      (caption ? '<figcaption>' + inline(caption, ctx, { noBreaks: true }) + '</figcaption>' : '') +
      '</figure>';
  }

  function diffLines(code) {
    return String(code).split('\n').map((line) => {
      let kind = 'diff-context';
      if (/^(?:\+\+\+|---)/.test(line)) kind = 'diff-file';
      else if (/^@@/.test(line)) kind = 'diff-hunk';
      else if (line.startsWith('+')) kind = 'diff-add';
      else if (line.startsWith('-')) kind = 'diff-del';
      else if (line.startsWith('!')) kind = 'diff-note';
      return '<span class="diff-line ' + kind + '">' + (escapeHtml(line) || ' ') + '</span>';
    }).join('\n');
  }

  function renderDiffBlock(code, title, ctx) {
    const id = 'code-' + (++ctx.codeCount);
    return '<figure class="code-block is-diff"><div class="code-head">' +
      '<span class="code-lang">Diff</span>' +
      (title ? '<span class="code-title">' + escapeHtml(title) + '</span>' : '') +
      '<button type="button" class="copy-btn" data-copy="' + id + '" title="Copy changes">Copy</button>' +
      '</div><div class="code-body"><pre class="code diff"><code id="' + id + '">' +
      diffLines(code.replace(/\n$/, '')) + '</code></pre></div></figure>';
  }

  function renderCodeBlock(code, info, ctx) {
    const parsed = parseFenceInfo(info);
    const language = parsed.language;
    const display = LANG_NAMES[language] || (language ? language.toUpperCase() : 'Code');
    const id = 'code-' + (++ctx.codeCount);
    const isDiff = language === 'diff' || language === 'patch';
    const safeCode = String(code == null ? '' : code).replace(/\n$/, '');

    if (isDiff) {
      return renderDiffBlock(safeCode, parsed.title, ctx);
    }

    const highlighted = highlight(safeCode, language);
    const lineCount = safeCode === '' ? 1 : safeCode.split('\n').length;
    const gutter = parsed.lineNumbers
      ? '<div class="code-gutter" aria-hidden="true">' +
        Array.from({ length: lineCount }, (_, index) => index + 1).join('\n') +
        '</div>'
      : '';

    return '<figure class="code-block"' + (language ? ' data-lang="' + escapeAttr(language) + '"' : '') + '>' +
      '<div class="code-head">' +
      '<span class="code-lang">' + escapeHtml(display) + '</span>' +
      (parsed.title ? '<span class="code-title">' + escapeHtml(parsed.title) + '</span>' : '') +
      '<button type="button" class="copy-btn" data-copy="' + id + '" title="Copy code">Copy</button>' +
      '</div><div class="code-body">' + gutter +
      '<pre class="code' + (parsed.wrap ? ' code-wrap' : '') + '"><code id="' + id + '">' +
      highlighted + '</code></pre></div></figure>';
  }

  // ---------------------------------------------------------------- inline parsing

  function escapeRegExp(value) {
    return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function makeLink(labelHtml, url, title) {
    const safe = safeUrl(url, 'link');
    if (!safe) return labelHtml;
    const external = /^https?:/i.test(safe);
    return '<a href="' + escapeAttr(safe) + '"' +
      (title ? ' title="' + escapeAttr(title) + '"' : '') +
      (external ? ' target="_blank" rel="noopener noreferrer"' : '') +
      '>' + labelHtml + '</a>';
  }

  function inlineImage(alt, src, title, ctx) {
    const resolved = ctx.resolveImage ? ctx.resolveImage(src) : src;
    const safe = safeUrl(resolved, 'image');
    if (!safe) {
      return '<span class="figure-missing">' + escapeHtml(alt || 'Image') + '</span>';
    }
    return '<img class="inline-image" src="' + escapeAttr(safe) + '" alt="' + escapeAttr(alt || '') + '"' +
      (title ? ' title="' + escapeAttr(title) + '"' : '') +
      ' loading="lazy" decoding="async">';
  }

  let inlineSequence = 0;

  function inline(rawText, ctx, options) {
    options = options || {};
    const depth = options.depth || 0;
    if (depth > 10) {
      return escapeHtml(rawText);
    }

    const callId = ++inlineSequence;
    let text = String(rawText == null ? '' : rawText);
    if (!options.preserveTokens) {
      text = text.replace(/\u0000/g, '');
    }

    const stash = [];
    const tokenPrefix = '\u0000' + callId + ':';
    const save = (html) => tokenPrefix + (stash.push(html) - 1) + '\u0000';
    const recurse = (value, extra) => inline(value, ctx, Object.assign({}, options, extra || {}, {
      depth: depth + 1,
      preserveTokens: true
    }));

    // Backslash escapes first, so escaped markers cannot start formatting.
    text = text.replace(/\\([\\`*_{}\[\]()#+\-.!|~^=:<>$])/g, (match, character) => save(escapeHtml(character)));
    text = text.replace(/\\\n/g, () => save('<br>'));

    // Inline code spans.
    text = text.replace(/(?<!`)(`+)(?!`)([\s\S]*?)(?<!`)\1(?!`)/g, (match, ticks, content) => {
      let code = content.replace(/\n/g, ' ');
      if (code.length > 1 && code.startsWith(' ') && code.endsWith(' ') && code.trim()) {
        code = code.slice(1, -1);
      }
      return save('<code class="inline-code">' + escapeHtml(code) + '</code>');
    });

    // BBCode code blocks are inline-safe and must win over other brackets.
    text = text.replace(/\[code(?:=([^\]]+))?\]([\s\S]*?)\[\/code\]/gi, (match, language, content) => {
      return save('<code class="inline-code">' + escapeHtml(content) + '</code>');
    });

    text = text.replace(/\[hr\]/gi, () => save('<hr class="inline-rule">'));
    text = text.replace(/\[br\]/gi, () => save('<br>'));

    // Math.
    text = text.replace(/\\\(([\s\S]*?)\\\)/g, (match, tex) => save(renderMath(tex, false, ctx)));
    text = text.replace(/(?<!\$)\$(?!\$)(?=\S)([^$\n]*?\S)\$(?!\$)/g, (match, tex) => save(renderMath(tex, false, ctx)));

    // Angle-bracket autolinks.
    text = text.replace(/<((?:https?:\/\/|mailto:)[^<>\s]+)>/gi, (match, url) => {
      return save(makeLink(escapeHtml(url), url, ''));
    });
    text = text.replace(/<([\w.+-]+@[\w-]+\.[\w.-]+)>/g, (match, email) => {
      return save(makeLink(escapeHtml(email), 'mailto:' + email, ''));
    });

    // Raw inline HTML tags/comments survive, minus active attributes.
    text = text.replace(/<(?:\/?[A-Za-z][^<>]*?|!--[\s\S]*?--)>/g, (match) => save(sanitizeHtmlTag(match)));

    // Footnote references.
    text = text.replace(/\[\^([^\]]+)\]/g, (match, id) => {
      if (!(id in ctx.footnotes)) return match;
      let number = ctx.footnoteNumbers[id];
      if (!number) {
        number = ctx.footnoteOrder.length + 1;
        ctx.footnoteNumbers[id] = number;
        ctx.footnoteOrder.push(id);
      }
      return save('<sup class="fn-ref"><a id="fnref-' + number + '" href="#fn-' + number + '">' + number + '</a></sup>');
    });

    // Keyboard keys: [[Ctrl+S]]
    text = text.replace(/\[\[([^\]\n]+)\]\]/g, (match, key) => save('<kbd>' + escapeHtml(key) + '</kbd>'));

    // Images (inline and reference style).
    text = text.replace(/!\[([^\]]*)\]\(\s*(<[^>\n]*>|[^)\s]+)(?:\s+["']([^"']*)["'])?\s*\)/g, (match, alt, src, title) => {
      return save(inlineImage(alt, src.replace(/^<|>$/g, ''), title || '', ctx));
    });

    text = text.replace(/!\[([^\]]*)\]\[([^\]]*)\]/g, (match, alt, id) => {
      const ref = ctx.refs[(id || alt).trim().toLowerCase().replace(/\s+/g, ' ')];
      if (!ref) return match;
      return save(inlineImage(alt, ref.url, ref.title || '', ctx));
    });

    // BBCode image and URL forms.
    text = text.replace(/\[img(?:=([^\]]*))?\]([^\[\]]+)\[\/img\]/gi, (match, alt, src) => {
      return save(inlineImage(alt || 'Image', src.trim(), '', ctx));
    });

    text = text.replace(/\[url=([^\]]+)\]([\s\S]*?)\[\/url\]/gi, (match, url, label) => {
      return save(makeLink(recurse(label), url, ''));
    });

    text = text.replace(/\[url\]([\s\S]*?)\[\/url\]/gi, (match, url) => {
      return save(makeLink(escapeHtml(url), url, ''));
    });

    // Inline links.
    text = text.replace(/\[([^\]\n]+)\]\(\s*(<[^>\n]*>|[^)\s]+)(?:\s+["']([^"']*)["'])?\s*\)/g, (match, label, url, title) => {
      return save(makeLink(recurse(label), url.replace(/^<|>$/g, ''), title || ''));
    });

    text = text.replace(/\[([^\]\n]+)\]\[([^\]]*)\]/g, (match, label, id) => {
      const ref = ctx.refs[(id || label).trim().toLowerCase().replace(/\s+/g, ' ')];
      if (!ref) return match;
      return save(makeLink(recurse(label), ref.url, ref.title || ''));
    });

    text = text.replace(/\[([^\]\n]+)\](?!\()/g, (match, label) => {
      const ref = ctx.refs[label.trim().toLowerCase().replace(/\s+/g, ' ')];
      if (!ref) return match;
      return save(makeLink(recurse(label), ref.url, ref.title || ''));
    });

    // BBCode spans. Repeating the pass handles nesting of the same tag.
    const simpleTags = {
      b: 'strong', i: 'em', u: 'u', s: 's', del: 'del', mark: 'mark',
      sub: 'sub', sup: 'sup', small: 'small', big: 'big', kbd: 'kbd',
      q: 'q', quote: 'q'
    };

    for (let pass = 0; pass < 8; pass++) {
      let changed = false;

      text = text.replace(/\[(b|i|u|s|del|mark|sub|sup|small|big|kbd|q|quote|sc)\]([\s\S]*?)\[\/\1\]/gi, (match, tag, inner) => {
        changed = true;
        const key = tag.toLowerCase();
        if (key === 'sc') {
          return save('<span class="smallcaps">' + recurse(inner) + '</span>');
        }
        return save('<' + simpleTags[key] + '>' + recurse(inner) + '</' + simpleTags[key] + '>');
      });

      text = text.replace(/\[(color|bg|size|font)=([^\]]+)\]([\s\S]*?)\[\/\1\]/gi, (match, kind, value, inner) => {
        changed = true;
        const content = recurse(inner);
        if (kind.toLowerCase() === 'size') {
          const size = parseInt(value, 10);
          if (!Number.isFinite(size)) return content;
          return save('<span style="font-size:' + clamp(size, 8, 96) + 'px">' + content + '</span>');
        }
        if (kind.toLowerCase() === 'font') {
          const font = safeFont(value);
          return font ? save('<span style="font-family:' + escapeAttr(font) + '">' + content + '</span>') : content;
        }
        const color = safeColor(value);
        if (!color) return content;
        const property = kind.toLowerCase() === 'bg' ? 'background-color' : 'color';
        return save('<span style="' + property + ':' + escapeAttr(color) + '">' + content + '</span>');
      });

      text = text.replace(/\[(center|right|justify|left)\]([\s\S]*?)\[\/\1\]/gi, (match, alignment, inner) => {
        changed = true;
        return save('<span class="inline-align inline-' + alignment.toLowerCase() + '">' + recurse(inner) + '</span>');
      });

      text = text.replace(/\[spoiler\]([\s\S]*?)\[\/spoiler\]/gi, (match, inner) => {
        changed = true;
        return save('<span class="spoiler" tabindex="0" role="button" title="Click to reveal">' + recurse(inner) + '</span>');
      });

      text = text.replace(/\[abbr=([^\]]+)\]([\s\S]*?)\[\/abbr\]/gi, (match, title, inner) => {
        changed = true;
        return save('<abbr title="' + escapeAttr(title) + '">' + recurse(inner) + '</abbr>');
      });

      if (!changed) break;
    }

    // CriticMarkup / tracked changes.
    text = text.replace(/\{~~([\s\S]*?)~>([\s\S]*?)~~\}/g, (match, oldText, newText) => {
      return save('<span class="critic-sub"><del>' + recurse(oldText) + '</del><ins>' + recurse(newText) + '</ins></span>');
    });
    text = text.replace(/\{\+\+([\s\S]*?)\+\+\}/g, (match, inner) => {
      return save('<ins class="critic-add">' + recurse(inner) + '</ins>');
    });
    text = text.replace(/\{--([\s\S]*?)--\}/g, (match, inner) => {
      return save('<del class="critic-del">' + recurse(inner) + '</del>');
    });
    text = text.replace(/\{==([\s\S]*?)==\}/g, (match, inner) => {
      return save('<mark class="critic-mark">' + recurse(inner) + '</mark>');
    });
    text = text.replace(/\{>>([\s\S]*?)<<\}/g, (match, inner) => {
      return save('<span class="critic-comment" title="Comment">' + recurse(inner) + '</span>');
    });

    // Emphasis. Bold-italic must run before bold, strike before subscript.
    text = text.replace(/\*\*\*(?=\S)([\s\S]*?\S)\*\*\*/g, (match, inner) => {
      return save('<strong><em>' + recurse(inner) + '</em></strong>');
    });

    text = text.replace(/\*\*(?=\S)([\s\S]*?\S)\*\*/g, (match, inner) => {
      return save('<strong>' + recurse(inner) + '</strong>');
    });

    text = text.replace(/(?<![\w_])__(?=\S)([\s\S]*?\S)__(?![\w_])/g, (match, inner) => {
      return save('<u>' + recurse(inner) + '</u>');
    });

    text = text.replace(/~~(?=\S)([\s\S]*?\S)~~/g, (match, inner) => {
      return save('<del>' + recurse(inner) + '</del>');
    });

    text = text.replace(/(?<![\w*])\*(?=\S)([\s\S]*?\S)\*(?![\w*])/g, (match, inner) => {
      return save('<em>' + recurse(inner) + '</em>');
    });

    text = text.replace(/(?<![\w_])_(?=\S)([\s\S]*?\S)_(?![\w_])/g, (match, inner) => {
      return save('<em>' + recurse(inner) + '</em>');
    });

    text = text.replace(/==(?=\S)([\s\S]*?\S)==/g, (match, inner) => {
      return save('<mark>' + recurse(inner) + '</mark>');
    });

    text = text.replace(/\|\|(?=\S)([\s\S]*?\S)\|\|/g, (match, inner) => {
      return save('<span class="spoiler" tabindex="0" role="button" title="Click to reveal">' + recurse(inner) + '</span>');
    });

    text = text.replace(/(?<!\w)\^(?=\S)([^\s^]+?)\^(?!\w)/g, (match, inner) => {
      return save('<sup>' + recurse(inner) + '</sup>');
    });

    text = text.replace(/(?<!~)~(?=\S)([^~\n]*?\S)~(?!~)/g, (match, inner) => {
      return save('<sub>' + recurse(inner) + '</sub>');
    });

    // Emoji shortcodes.
    text = text.replace(/:([a-z0-9_+-]+):/gi, (match, name) => {
      const emoji = EMOJI[name.toLowerCase()];
      return emoji ? save(emoji) : match;
    });

    // Mentions and issue references.
    text = text.replace(/(?<![\w@./])@([A-Za-z0-9_](?:[A-Za-z0-9_-]{0,29}))/g, (match, name) => {
      return save('<span class="mention">@' + escapeHtml(name) + '</span>');
    });

    text = text.replace(/(?<![\w&/])#(\d{1,7})\b/g, (match, number) => {
      return save('<span class="issue-ref">#' + number + '</span>');
    });

    // Bare URLs and e-mail addresses.
    text = text.replace(/\b(https?:\/\/[^\s<>"']+)/gi, (match, url) => {
      let trailing = '';
      while (/[.,;:!?)\]}]+$/.test(url)) {
        trailing = url.slice(-1) + trailing;
        url = url.slice(0, -1);
      }
      if (!url) return match;
      return save(makeLink(escapeHtml(url), url, '')) + trailing;
    });

    text = text.replace(/\b[\w.+-]+@[\w-]+\.[\w.-]+\b/g, (match) => {
      return save(makeLink(escapeHtml(match), 'mailto:' + match, ''));
    });

    // Markdown Extra abbreviations.
    if (ctx.abbreviations) {
      for (const [abbreviation, title] of Object.entries(ctx.abbreviations)) {
        const pattern = new RegExp('(^|[^\\w])(' + escapeRegExp(abbreviation) + ')(?![\\w])', 'g');
        text = text.replace(pattern, (match, prefix, word) => {
          return prefix + save('<abbr title="' + escapeAttr(title) + '">' + escapeHtml(word) + '</abbr>');
        });
      }
    }

    // Preserve named/numeric entities the author typed.
    text = text.replace(ENTITY_RE, (entity) => save(entity));

    // Escape the remaining plain text, then turn newlines into breaks.
    text = escapeHtml(text);
    if (options.noBreaks) {
      text = text.replace(/[ \t]*\n[ \t]*/g, ' ');
    } else if (ctx.breaks !== false) {
      text = text.replace(/[ \t]*\n[ \t]*/g, '<br>');
    } else {
      text = text.replace(/ {2,}\n/g, '<br>').replace(/\n/g, ' ');
    }

    let html = text;
    const ownToken = new RegExp('\\u0000' + callId + ':(\\d+)\\u0000', 'g');
    for (let pass = 0; pass < 12; pass++) {
      let changed = false;
      html = html.replace(ownToken, (match, index) => {
        changed = true;
        const replacement = stash[Number(index)];
        return replacement == null ? '' : replacement;
      });
      if (!changed) break;
    }
    return html;
  }

  // ---------------------------------------------------------------- math, TOC, document chrome

  function renderMath(tex, display, ctx) {
    if (ctx) ctx.hasMath = true;
    const source = String(tex == null ? '' : tex).trim();
    if (!source) return '';

    try {
      if (global.katex && typeof global.katex.renderToString === 'function') {
        return global.katex.renderToString(source, {
          displayMode: !!display,
          throwOnError: false,
          strict: 'ignore',
          trust: false,
          output: 'htmlAndMathml'
        });
      }
    } catch (error) {
      // Fall through to the readable plain-text rendering.
    }

    const className = 'math-fallback' + (display ? ' math-display' : '');
    if (display) {
      return '<span class="' + className + '">' + escapeHtml(source) + '</span>';
    }
    return '<span class="' + className + '">' + escapeHtml(source) + '</span>';
  }

  function buildToc(ctx, depth, title) {
    const items = ctx.headings.filter((heading) => heading.level <= depth && !heading.noToc);
    if (!items.length) return '';

    const label = title || ctx.tocTitle || 'Contents';
    let html = '<nav class="toc" aria-label="Table of contents">' +
      '<div class="toc-title">' + escapeHtml(label) + '</div><ol class="toc-list">';

    for (const heading of items) {
      html += '<li class="toc-level-' + heading.level + '"><a href="#' + escapeAttr(heading.id) + '">' +
        escapeHtml(heading.label) + '</a></li>';
    }

    return html + '</ol></nav>';
  }

  function buildFootnotes(ctx) {
    if (!ctx.footnoteOrder.length) return '';

    let html = '<section class="footnotes" role="doc-endnotes"><div class="footnotes-title">Footnotes</div><ol>';
    for (const id of ctx.footnoteOrder) {
      const number = ctx.footnoteNumbers[id];
      const content = ctx.footnotes[id] || '';
      const body = parseBlocks(content.split('\n'), ctx);
      html += '<li id="fn-' + number + '">' + body +
        '<a class="fn-back" href="#fnref-' + number + '" aria-label="Back to text">↩</a></li>';
    }
    return html + '</ol></section>';
  }

  function buildTitleChrome(meta, ctx, options) {
    const title = String(meta.title || '').trim();
    if (!title) return '';

    const subtitle = String(meta.subtitle || '').trim();
    const author = String(meta.author || '').trim();
    const date = String(meta.date || '').trim();
    const kicker = String(meta.kicker || meta.category || '').trim();
    const description = String(meta.description || '').trim();

    const showCover = options.cover;
    if (!showCover && !options.showTitle) return '';
    if (showCover) {
      return '<section class="cover" role="doc-cover">' +
        '<div class="cover-top">' +
        (kicker ? '<div class="cover-kicker">' + escapeHtml(kicker) + '</div>' : '') +
        '</div>' +
        '<div class="cover-main">' +
        '<div class="cover-rule" aria-hidden="true"></div>' +
        '<h1 class="cover-title">' + escapeHtml(title) + '</h1>' +
        (subtitle ? '<p class="cover-subtitle">' + escapeHtml(subtitle) + '</p>' : '') +
        (description ? '<p class="cover-description">' + escapeHtml(description) + '</p>' : '') +
        '</div>' +
        '<div class="cover-bottom">' +
        (author ? '<div class="cover-author">' + escapeHtml(author) + '</div>' : '') +
        (date ? '<div class="cover-date">' + escapeHtml(date) + '</div>' : '') +
        '</div></section>';
    }

    return '<header class="doc-head">' +
      (kicker ? '<div class="doc-kicker">' + escapeHtml(kicker) + '</div>' : '') +
      '<h1 class="doc-title">' + escapeHtml(title) + '</h1>' +
      (subtitle ? '<p class="doc-subtitle">' + escapeHtml(subtitle) + '</p>' : '') +
      ((author || date)
        ? '<div class="doc-byline">' +
          (author ? '<span class="doc-author">' + escapeHtml(author) + '</span>' : '') +
          (date ? '<span class="doc-date">' + escapeHtml(date) + '</span>' : '') +
          '</div>'
        : '') +
      '</header>';
  }

  function countWords(html) {
    const plain = String(html)
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&(?:[a-zA-Z][a-zA-Z0-9]{1,31}|#\d{1,7}|#x[0-9a-fA-F]{1,6});/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    return plain ? plain.split(' ').length : 0;
  }

  // ---------------------------------------------------------------- public render

  function render(source, options) {
    options = options || {};

    let text = String(source == null ? '' : source)
      .replace(/\r\n?/g, '\n')
      .replace(/\u0000/g, '')
      .replace(/\t/g, '    ');

    const frontMatter = parseFrontMatter(text);
    const meta = frontMatter.meta;
    text = frontMatter.body;

    let lines = text.split('\n');

    const referenceResult = extractReferences(lines);
    lines = referenceResult.lines;

    const abbreviationResult = extractAbbreviations(lines);
    lines = abbreviationResult.lines;

    const footnoteResult = extractFootnotes(lines);
    lines = footnoteResult.lines;

    const passesThrough = (value) => typeof value === 'function';
    const ctx = {
      meta,
      refs: referenceResult.refs,
      abbreviations: abbreviationResult.abbreviations,
      footnotes: footnoteResult.footnotes,
      headings: [],
      usedIds: Object.create(null),
      headingCounters: [0, 0, 0, 0, 0, 0],
      footnoteNumbers: Object.create(null),
      footnoteOrder: [],
      codeCount: 0,
      tocSlots: 0,
      tocTitle: String(meta.toc_title || '').trim(),
      hasMath: false,
      breaks: typeof options.breaks === 'boolean' ? options.breaks : parseBool(meta.breaks, true),
      numbering: typeof options.numbering === 'boolean' ? options.numbering : parseBool(meta.numbering, false),
      resolveImage: passesThrough(options.resolveImage) ? options.resolveImage : null
    };

    const bodyHtml = parseBlocks(lines, ctx, 0);
    const tocEnabled = parseBool(meta.toc, false) || ctx.tocSlots > 0;
    const tocDepth = clamp(meta.toc_depth != null ? meta.toc_depth : 3, 1, 6);
    const toc = tocEnabled ? buildToc(ctx, tocDepth, meta.toc_title) : '';
    const footnotes = buildFootnotes(ctx);

    const cover = typeof options.cover === 'boolean' ? options.cover : parseBool(meta.cover, false);
    const showTitle = typeof options.titleBlock === 'boolean'
      ? options.titleBlock
      : parseBool(meta.title_block, true);

    const titleChrome = buildTitleChrome(meta, ctx, {
      cover: cover,
      showTitle
    });

    let body = bodyHtml;
    if (body.indexOf('data-toc-slot') >= 0) {
      body = body.replace(/<div class="toc-slot" data-toc-slot><\/div>/g, toc);
    }

    const pieces = [];
    if (titleChrome) pieces.push(titleChrome);
    if (tocEnabled && ctx.tocSlots === 0 && toc) pieces.push(toc);
    pieces.push(body);
    if (footnotes) pieces.push(footnotes);

    const html = pieces.filter(Boolean).join('\n');
    return {
      html,
      meta,
      headings: ctx.headings,
      toc,
      footnotes: ctx.footnoteOrder.length,
      hasMath: ctx.hasMath,
      words: countWords(html),
      title: String(meta.title || '').trim()
    };
  }

  const api = {
    render,
    inline,
    highlight,
    parseFrontMatter,
    stripInline,
    slugify,
    escapeHtml,
    renderMath,
    EMOJI,
    EMOJI_NAMES,
    CALLOUTS,
    LANG_NAMES
  };

  global.UltraParser = api;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
