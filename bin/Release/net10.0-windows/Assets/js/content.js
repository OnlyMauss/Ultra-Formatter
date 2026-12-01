/*
 * Ultra Formatter â€” starter content.
 * Welcome document, templates, insertable snippets and the cheat sheet.
 */
(function (global) {
  'use strict';

  const WELCOME = `---
title: Welcome to Ultra Formatter
subtitle: Write in plain text. Publish something polished.
author: Ultra Formatter
date: Today
kicker: Getting started
theme: report
toc: true
---

# Start here

Ultra Formatter turns one plain-text document into a finished report. Type on the left, watch the page on the right, then export a **standalone HTML file** or a **PDF**.

::: tip Three things to try
1. Press **Ctrl+K** to insert a link.
2. Type \`/table\` â€¦ or just use the toolbar above.
3. Open the **Design** panel to change theme, page size and title block.
:::

## The basics

Everything you already know from Markdown works.

- **Bold**, *italic*, ***both***, ~~struck~~ and ==highlighted== text.
- Lists, tables, quotes, [links](https://example.com) and images.
- Headings from # to ######, horizontal rules, footnotes and code.

| Feature | Shortcut | Notes |
| :--- | :---: | :--- |
| Bold | Ctrl+B | Wraps the selection |
| Link | Ctrl+K | Opens the link dialog |
| Find | Ctrl+F | Search and replace |
| Export | Ctrl+E | HTML, PDF or source |

^ Table 1 â€” A few shortcuts worth memorising.

## Beyond Markdown

This editor deliberately accepts more than Markdown, because reports often need more.

> [!NOTE]
> GitHub alerts render as callouts, with the same syntax you use on GitHub.

::: warning Telegram, Discord and more
You can use __underline__, ||spoilers||, [color=#e11d48]colours[/color], [bg=yellow]backgrounds[/bg] and :rocket: emoji.
:::

Term
: A definition list, for glossaries and API notes.

::: details Click to expand
Collapsible sections keep long appendices out of the way until a reader needs them.
:::

## Diffs and tracked changes

Code fences marked \`diff\` get GitHub-style green and red lines.

\`\`\`diff
@@ -1,4 +1,5 @@
 function publish(report) {
-  return renderLegacy(report);
+  return render(report, { theme: "report" });
+  // offline, fast, styled
 }
\`\`\`

For prose, critic markup records edits: {++this was added++}, {--this was removed--}, {~~old wording~>new wording~~} and {==a highlighted decision==}.

## Publishing

Use the **Export** button for a standalone HTML report or a PDF. Both keep your theme, tables, code colours and math.

\\[
\\text{quality} = \\frac{\\text{clarity} + \\text{structure}}{2}
\\]

::: center
**That is the whole idea.** Write simply, publish beautifully.
:::

Footnotes work too.[^why]

[^why]: Because reports are read by people, not parsers.
`;

  const TEMPLATES = [
    {
      id: 'blank',
      name: 'Blank report',
      icon: 'i-doc',
      description: 'A title block and an empty page.',
      source: `---
title: Untitled report
subtitle: ''
author: ''
date: ''
theme: report
toc: false
---

# Overview

Start writing here.
`
    },
    {
      id: 'status',
      name: 'Project update',
      icon: 'i-chart',
      description: 'Status summary, metrics, risks and next steps.',
      source: `---
title: Project update
subtitle: Weekly status for stakeholders
author: Your name
date: ''
kicker: Status report
theme: report
toc: false
---

# Summary

::: success On track
One short paragraph on where the project stands. Keep it honest and specific.
:::

| Metric | Last week | This week | Trend |
| :--- | ---: | ---: | :---: |
| Shipped items | 12 | 17 | +42% |
| Open issues | 34 | 21 | -38% |
| Uptime | 99.91% | 99.97% | +0.06pp |

# Progress

- [x] Finalise the migration plan
- [x] Move the staging database
- [ ] Run the load test
- [ ] Switch production traffic

# Risks

::: warning Load test window is tight
The test environment is booked for Thursday only. If it slips, the release moves by one week.
:::

# Next steps

1. Complete the load test and publish results.
2. Review the rollback checklist with operations.
3. Announce the release date.
`
    },
    {
      id: 'research',
      name: 'Research paper',
      icon: 'i-book',
      description: 'Abstract, numbered sections, citations and appendix.',
      source: `---
title: The effect of interface density on reading speed
subtitle: A controlled study of report layouts
author: A. Researcher, B. Coauthor
date: December 2026
kicker: Research
theme: academic
toc: true
numbering: true
page_size: A4
---

# Abstract

A short abstract of the question, method, result and conclusion. Aim for 120â€“180 words and avoid citations here.

# Introduction

Introduce the problem and why it matters. Cite prior work with a footnote or an inline reference.[^1]

# Method

## Participants

Describe the sample, recruitment and exclusions.

## Materials

Describe the documents, display conditions and measurement.

# Results

| Condition | Mean reading time (s) | Comprehension |
| :--- | ---: | ---: |
| Dense | 312 | 71% |
| Balanced | 268 | 84% |
| Sparse | 291 | 79% |

^ Table 1 â€” Reading time and comprehension by condition.

# Discussion

Interpret the result, acknowledge limitations and connect it to practice.

# References

[^1]: Author, A. (2025). *A relevant paper*. Journal of Examples, 12(3), 45â€“67.
`
    },
    {
      id: 'meeting',
      name: 'Meeting notes',
      icon: 'i-clock',
      description: 'Attendees, decisions, actions and open questions.',
      source: `---
title: Meeting notes
subtitle: ''
author: ''
date: ''
kicker: Meeting
theme: minimal
toc: false
---

# Meeting notes

**Date:** â€”  
**Attendees:** â€”  
**Facilitator:** â€”

# Decisions

1. Decision one, with the reasoning in one line.
2. Decision two.

# Actions

- [ ] Owner â€” action â€” due date
- [ ] Owner â€” action â€” due date
- [x] Owner â€” completed action

# Open questions

::: question Parking lot
Anything unresolved goes here so it does not get lost.
:::
`
    },
    {
      id: 'spec',
      name: 'Product spec',
      icon: 'i-grid',
      description: 'Problem, scope, requirements and rollout.',
      source: `---
title: Feature specification
subtitle: What we are building and why
author: Product team
date: ''
kicker: Specification
theme: modern
toc: true
---

# Problem

Describe the user problem in concrete terms. Who is affected, how often, and what does it cost them?

# Goals

::: note Non-goals
List what this project explicitly will not do. This section prevents scope creep.
:::

# Requirements

| ID | Requirement | Priority |
| :--- | :--- | :---: |
| R1 | The user can complete the core task in one flow | Must |
| R2 | The result is saved locally and survives restart | Must |
| R3 | Export produces a standalone file | Should |

# Design

Explain the approach, include a diagram or code sample, and note the alternatives you rejected.

# Rollout

- [ ] Internal preview
- [ ] Limited release
- [ ] General availability

# Open questions

::: question Unresolved
- Question one
- Question two
:::
`
    },
    {
      id: 'technical',
      name: 'Technical doc',
      icon: 'i-code',
      description: 'Overview, setup, examples and troubleshooting.',
      source: `---
title: Service documentation
subtitle: Setup, usage and operations
author: Engineering
date: ''
kicker: Documentation
theme: github
toc: true
---

# Overview

One paragraph explaining what the service does and who should use it.

# Quick start

\`\`\`bash title="install.sh" lines
npm install
npm run build
npm start
\`\`\`

# Configuration

| Variable | Default | Description |
| :--- | :--- | :--- |
| \`PORT\` | \`3000\` | HTTP port |
| \`LOG_LEVEL\` | \`info\` | Logging verbosity |

# Example

\`\`\`js
import { createService } from './service.js';

const service = createService({ port: 3000 });
await service.start();
\`\`\`

# Troubleshooting

::: warning Port already in use
Change \`PORT\` or stop the process that owns the port.
:::
`
    },
    {
      id: 'letter',
      name: 'Formal letter',
      icon: 'i-mail',
      description: 'Letterhead, body and sign-off.',
      source: `---
title: Your Organisation
subtitle: 1 Example Street, City
author: ''
date: December 1, 2026
theme: letter
title_block: true
toc: false
---

Dear Reader,

This is a formal letter layout: a restrained serif face, generous spacing and a clear letterhead. Replace the title block with your organisation details.

Use separate paragraphs for each idea. Keep sentences short, and state the purpose in the first paragraph.

::: note Enclosure
Supporting documents can be listed at the end of the letter.
:::

Yours sincerely,

**Your Name**  
Role, Organisation
`
    }
  ];

  const SNIPPETS = [
    {
      group: 'Structure',
      items: [
        { label: 'Heading 1', insert: '# Heading\n', caret: 2 },
        { label: 'Heading 2', insert: '## Heading\n', caret: 3 },
        { label: 'Table', insert: '| Column | Column | Column |\n| :--- | :--- | :--- |\n| Value | Value | Value |\n| Value | Value | Value |\n', caret: 2 },
        { label: 'Contents', insert: '::: toc\n:::\n' },
        { label: 'Page break', insert: '::: pagebreak\n:::\n' },
        { label: 'Collapsible', insert: '::: details More detail\nHidden content.\n:::\n', caret: 12 },
        { label: 'Card', insert: '::: card Card title\nContent.\n:::\n', caret: 13 },
        { label: 'Definition', insert: 'Term\n: Definition here.\n', caret: 0 }
      ]
    },
    {
      group: 'Callouts',
      items: [
        { label: 'Note', insert: '::: note\nText.\n:::\n', caret: 9 },
        { label: 'Tip', insert: '::: tip\nText.\n:::\n', caret: 8 },
        { label: 'Warning', insert: '::: warning\nText.\n:::\n', caret: 12 },
        { label: 'Danger', insert: '::: danger\nText.\n:::\n', caret: 11 },
        { label: 'Success', insert: '::: success\nText.\n:::\n', caret: 12 },
        { label: 'Question', insert: '::: question\nText.\n:::\n', caret: 13 }
      ]
    },
    {
      group: 'Changes',
      items: [
        { label: 'Added', wrap: ['{++', '++}'], sample: 'added text' },
        { label: 'Removed', wrap: ['{--', '--}'], sample: 'removed text' },
        { label: 'Replaced', wrap: ['{~~', '~>new~~}'], sample: 'old text' },
        { label: 'Highlight', wrap: ['{==', '==}'], sample: 'decision' },
        { label: 'Comment', wrap: ['{>>', '<<}'], sample: 'note' },
        { label: 'Diff block', insert: '\`\`\`diff\n+ Added line\n- Removed line\n\`\`\`\n' },
        { label: 'Change log', insert: '::: changes What changed\n+ Added\n- Removed\n:::\n', caret: 15 }
      ]
    },
    {
      group: 'Formatting',
      items: [
        { label: 'Bold', wrap: ['**', '**'], sample: 'bold text' },
        { label: 'Italic', wrap: ['*', '*'], sample: 'italic text' },
        { label: 'Underline', wrap: ['__', '__'], sample: 'underlined text' },
        { label: 'Strike', wrap: ['~~', '~~'], sample: 'struck text' },
        { label: 'Highlight', wrap: ['==', '=='], sample: 'highlighted text' },
        { label: 'Code', wrap: ['`', '`'], sample: 'code' },
        { label: 'Spoiler', wrap: ['||', '||'], sample: 'hidden text' },
        { label: 'Key', insert: '[[Ctrl+S]]' },
        { label: 'Colour', insert: '[color=#e11d48]text[/color]', caret: 12 },
        { label: 'Background', insert: '[bg=yellow]text[/bg]', caret: 10 },
        { label: 'Superscript', wrap: ['^', '^'], sample: '2' },
        { label: 'Subscript', wrap: ['~', '~'], sample: '2' },
        { label: 'Small caps', insert: '[sc]text[/sc]', caret: 4 },
        { label: 'Centered', insert: '::: center\nCentered text.\n:::\n', caret: 12 },
        { label: 'Lead text', insert: '::: lead\nIntroductory paragraph.\n:::\n', caret: 9 }
      ]
    },
    {
      group: 'Media & data',
      items: [
        { label: 'Image', insert: '![Caption](attachment:image-id)\n' },
        { label: 'Link', insert: '[Label](https://example.com)', caret: 1 },
        { label: 'Video', insert: '::: video https://example.com/video.mp4\nCaption.\n:::\n' },
        { label: 'Audio', insert: '::: audio https://example.com/audio.mp3\nCaption.\n:::\n' },
        { label: 'Math block', insert: '$$\nE = mc^2\n$$\n', caret: 3 },
        { label: 'Footnote', insert: 'Text.[^1]\n\n[^1]: Footnote text.\n', caret: 5 },
        { label: 'Quote', insert: '> Quoted text.\n> -- Source\n', caret: 2 },
        { label: 'Emoji', insert: ':rocket: ' },
        { label: 'Horizontal rule', insert: '\n---\n\n' }
      ]
    }
  ];

  const HELP = [
    {
      title: 'Text formatting',
      rows: [
        ['**bold**', 'Bold'],
        ['*italic* or _italic_', 'Italic'],
        ['***both***', 'Bold and italic'],
        ['__underline__', 'Underline'],
        ['~~struck~~', 'Strikethrough'],
        ['==highlight==', 'Highlight'],
        ['||spoiler||', 'Hidden until clicked'],
        ['`code`', 'Inline code'],
        ['^sup^ and ~sub~', 'Superscript / subscript'],
        ['[sc]small caps[/sc]', 'Small caps'],
        ['[color=#e11d48]red[/color]', 'Text colour'],
        ['[bg=yellow]marked[/bg]', 'Background colour'],
        ['[[Ctrl+S]]', 'Keyboard key']
      ]
    },
    {
      title: 'Structure',
      rows: [
        ['# Heading', 'Levels 1â€“6'],
        ['- item / 1. item', 'Bulleted / numbered list'],
        ['- [x] done', 'Task list'],
        ['> quote', 'Block quote'],
        ['> -- Author', 'Quote attribution'],
        ['| a | b |', 'Table (add :--- for alignment)'],
        ['^ Caption', 'Table caption, next line'],
        ['Term\\n: Definition', 'Definition list'],
        ['::: toc', 'Table of contents'],
        ['::: pagebreak', 'Force a page break'],
        ['::: details Title', 'Collapsible section'],
        ['::: card Title', 'Boxed card'],
        ['::: center', 'Centered block'],
        ['::: lead', 'Larger introduction'],
        ['---', 'Horizontal rule']
      ]
    },
    {
      title: 'Callouts',
      rows: [
        ['::: note', 'Neutral note'],
        ['::: tip', 'Helpful tip'],
        ['::: warning', 'Warning'],
        ['::: danger', 'Danger / error'],
        ['::: success', 'Completed / success'],
        ['::: question', 'Open question'],
        ['::: important', 'Important'],
        ['> [!NOTE]', 'GitHub alert syntax']
      ]
    },
    {
      title: 'Changes & review',
      rows: [
        ['{++added++}', 'Insertion (green)'],
        ['{--removed--}', 'Deletion (red)'],
        ['{~~old~>new~~}', 'Substitution'],
        ['{==decision==}', 'Highlighted decision'],
        ['{>>comment<<}', 'Margin comment'],
        ['```diff â€¦ ```', 'Green / red diff block'],
        ['::: changes Title', 'Change log block'],
        ['+++ / ---', 'Git diff file markers']
      ]
    },
    {
      title: 'Media, math & data',
      rows: [
        ['![Alt](url)', 'Image with caption'],
        ['[label](url)', 'Link'],
        ['https://example.com', 'Automatic link'],
        ['::: video url', 'Video player'],
        ['::: audio url', 'Audio player'],
        ['$E = mc^2$', 'Inline math (KaTeX)'],
        ['$$ â€¦ $$', 'Display math'],
        ['[^1]', 'Footnote reference'],
        [':rocket:', 'Emoji shortcode'],
        ['@name and #42', 'Mention / issue reference'],
        ['[kbd]Ctrl+K[/kbd]', 'Keycap (BBCode)']
      ]
    },
    {
      title: 'Front matter keys',
      rows: [
        ['title, subtitle, author, date', 'Title block'],
        ['kicker, description', 'Small label / cover blurb'],
        ['theme', 'report, academic, modern, github, â€¦'],
        ['accent', 'Accent colour, e.g. #0e7490'],
        ['cover: true', 'Full cover page'],
        ['toc: true', 'Generate contents'],
        ['numbering: true', 'Number headings'],
        ['page_size', 'A4, Letter, Legal'],
        ['font_size, line_height', 'Body typography'],
        ['page_margin', 'Page padding in pixels'],
        ['header, footer', 'Running text for export'],
        ['breaks: false', 'Join lines into paragraphs'],
        ['title_block: false', 'Hide the title block']
      ]
    },
    {
      title: 'Keyboard shortcuts',
      rows: [
        ['Ctrl+N / Ctrl+O', 'New / open document'],
        ['Ctrl+S / Ctrl+E', 'Save source / export'],
        ['Ctrl+B / Ctrl+I / Ctrl+U', 'Bold / italic / underline'],
        ['Ctrl+K', 'Insert link'],
        ['Ctrl+1 â€¦ Ctrl+3', 'Heading levels'],
        ['Ctrl+Shift+7 / +8', 'Numbered / bulleted list'],
        ['Ctrl+`', 'Inline code'],
        ['Ctrl+F', 'Find and replace'],
        ['Ctrl+Shift+P', 'Toggle design panel'],
        ['Ctrl+Shift+E / P', 'Editor / preview only'],
        ['F1', 'This guide'],
        ['Esc', 'Close dialogs and panels']
      ]
    }
  ];

  global.UltraContent = {
    WELCOME,
    TEMPLATES,
    SNIPPETS,
    HELP
  };
})(typeof window !== 'undefined' ? window : globalThis);
