/*
 * Ultra Formatter — starter content.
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
2. Use the **Insert** tab or the toolbar above.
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

^ Table 1 — A few shortcuts worth memorising.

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

A short abstract of the question, method, result and conclusion. Aim for 120–180 words and avoid citations here.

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

^ Table 1 — Reading time and comprehension by condition.

# Discussion

Interpret the result, acknowledge limitations and connect it to practice.

# References

[^1]: Author, A. (2025). *A relevant paper*. Journal of Examples, 12(3), 45–67.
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

**Date:** —  
**Attendees:** —  
**Facilitator:** —

# Decisions

1. Decision one, with the reasoning in one line.
2. Decision two.

# Actions

- [ ] Owner — action — due date
- [ ] Owner — action — due date
- [x] Owner — completed action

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
    },
    {
      id: 'article',
      name: 'Article / blog post',
      icon: 'i-scroll',
      description: 'Editorial layout with standfirst, byline and pull quote.',
      source: `---
title: A title that earns the click
subtitle: A standfirst that tells the reader exactly what they will get.
author: By Your Name
date: December 2026
kicker: Essay
theme: newspaper
toc: false
align: left
---

The opening paragraph should carry the reader forward. State the idea, the tension and why it matters now, in two or three sentences.

## The argument

Build the case in short sections. One idea per paragraph, and a concrete example wherever an abstraction appears.

::: quote A pull quote
A single sentence worth isolating. Use it once, not in every section.
:::

## What changes

Close with the consequence for the reader. Avoid a summary that repeats what you have already said.

*Published in Example Magazine.*
`
    },
    {
      id: 'chapter',
      name: 'Book chapter',
      icon: 'i-book',
      description: 'Chapter opener, drop cap, scene break and endnotes.',
      source: `---
title: Chapter One
subtitle: The long way round
author: Your Name
date: ''
kicker: Part I
theme: academic
toc: true
numbering: true
page_size: B5
align: justify
---

::: dropcap
The first paragraph of a chapter often opens with a drop cap. Keep it to a few lines and let the rest of the page breathe.
:::

The second paragraph continues the scene. Long-form text reads best with generous margins and a comfortable measure.

## A section inside the chapter

Sections keep a long chapter navigable without breaking the flow.

::: center
⁂
:::

A scene break can be as simple as a centred ornament.

[^1]: Endnotes live at the end of the chapter or the book.
`
    },
    {
      id: 'resume',
      name: 'Résumé / CV',
      icon: 'i-doc',
      description: 'Compact one-page CV with experience and skills.',
      source: `---
title: Your Name
subtitle: Product designer · your@email.com · +1 555 0100
author: ''
date: ''
theme: minimal
title_block: true
toc: false
page_size: A4
page_margin: 48
align: left
---

## Experience

**Senior Product Designer** — Example Company  
*2022 – present*

- Led the redesign of the core workflow, cutting task time by 34%.
- Built the design system used by four product teams.
- Mentored two junior designers.

**Product Designer** — Another Company  
*2019 – 2022*

- Shipped the mobile onboarding flow from research to launch.
- Ran quarterly usability studies with 12–20 participants.

## Education

**BFA, Design** — Example University, 2019

## Skills

Product strategy · Interaction design · Prototyping · Design systems · HTML/CSS · Research

## Selected work

::: card Case study
A two-line summary of a project, the problem it solved and the measurable result.
:::
`
    },
    {
      id: 'invoice',
      name: 'Invoice',
      icon: 'i-chart',
      description: 'Bill-to details, line items, totals and payment terms.',
      source: `---
title: Invoice
subtitle: 'INV-2026-014'
author: Your Company
date: December 1, 2026
theme: minimal
title_block: true
toc: false
page_size: A4
page_margin: 56
---

**Bill to**

Client Name  
Client address line  
client@example.com

**From**

Your Company  
1 Example Street  
billing@example.com

| Description | Qty | Rate | Amount |
| :--- | ---: | ---: | ---: |
| Design discovery workshop | 1 | $1,200 | $1,200 |
| Interface design | 24 | $120 | $2,880 |
| Development handoff | 6 | $120 | $720 |
| **Total** |  |  | **$4,800** |

::: note Payment terms
Due within 14 days. Bank details supplied separately. Late payments may incur a 2% monthly charge.
:::

Thank you for your business.
`
    },
    {
      id: 'slides',
      name: 'Slide deck',
      icon: 'i-grid',
      description: 'Landscape slides separated by page breaks.',
      source: `---
title: Presentation title
subtitle: One line that frames the talk
author: Your Name
date: December 2026
theme: modern
title_block: false
toc: false
page_size: A4
orientation: landscape
page_margin: 72
align: left
---

::: center
# A big opening statement

One sentence of supporting text.
:::

::: pagebreak
:::

## The problem

- What is broken today
- Who feels it most
- What it costs

::: pagebreak
:::

## The proposal

1. The change we make
2. How we measure it
3. When it ships

::: pagebreak
:::

::: center
# Thank you

Questions and discussion.
:::
`
    },
    {
      id: 'contract',
      name: 'Contract',
      icon: 'i-scroll',
      description: 'Numbered clauses, definitions and signature block.',
      source: `---
title: Services Agreement
subtitle: ''
author: ''
date: December 1, 2026
theme: letter
title_block: true
toc: true
numbering: true
align: justify
---

# Parties

This agreement is made between **Your Company** (“Provider”) and **Client Name** (“Client”) on December 1, 2026.

# Definitions

**Services** means the work described in Schedule A.  
**Deliverables** means the materials delivered to the Client.

# Scope

The Provider will perform the Services with reasonable skill and care and in accordance with the agreed timetable.

# Fees and payment

The Client will pay the fees stated in Schedule A within 14 days of each invoice.

# Confidentiality

Each party will keep the other’s confidential information private and use it only for the purposes of this agreement.

# Term and termination

This agreement begins on the date above and continues until the Services are complete, unless terminated earlier by 30 days’ written notice.

# Signatures

**Provider:** ______________________  Date: __________

**Client:** ______________________  Date: __________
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
        { label: 'Right aligned', insert: '::: right\nRight-aligned text.\n:::\n', caret: 11 },
        { label: 'Justified', insert: '::: justify\nJustified text.\n:::\n', caret: 13 },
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
        ['# Heading', 'Levels 1–6'],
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
        ['::: center', 'Centered block (text, code, tables)'],
        ['::: right', 'Right-aligned block'],
        ['::: justify', 'Justified block'],
        ['::: font-serif', 'Serif block (sans, serif, mono, display, …)'],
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
        ['```diff … ```', 'Green / red diff block'],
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
        ['$$ … $$', 'Display math'],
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
        ['theme', 'report, academic, modern, github, …'],
        ['accent', 'Accent colour, e.g. #0e7490'],
        ['cover: true', 'Full cover page'],
        ['toc: true', 'Generate contents'],
        ['numbering: true', 'Number headings'],
        ['page_size', 'A3, A4, A5, B5, Letter, Legal, Tabloid, Executive'],
        ['orientation', 'portrait or landscape'],
        ['align', 'left, center, right or justify'],
        ['font', 'Body font: theme, sans, serif, humanist, geometric, rounded, mono'],
        ['heading_font', 'Heading font: theme, sans, display, serif, rounded, humanist, mono'],
        ['code_font', 'Code/diff font: theme, cascadia, consolas, courier, ui, fira'],
        ['font_size, line_height', 'Body typography (10–32px body size)'],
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
        ['Ctrl+1 … Ctrl+3', 'Heading levels'],
        ['Ctrl+Shift+7 / +8', 'Numbered / bulleted list'],
        ['Ctrl+Shift+L / C / R / J', 'Align left / center / right / justify'],
        ['Ctrl+Alt+. / , / 0', 'Larger / smaller / reset body text'],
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
