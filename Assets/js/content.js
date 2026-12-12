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

Ultra Formatter turns plain text into a finished document — a note, article, spec, letter or report. Type on the left, watch the page on the right, then export a **standalone HTML file** or a **PDF**.

::: tip Three ways to write
1. Plain Markdown still works.
2. Try Python-style blocks: \`note: text\`, \`section: title\`, or \`card "Title":\` with an indented body.
3. Use the **Insert** tab or the toolbar above for ready-made blocks.
:::

## The basics

Everything you already know from Markdown works, and the new blocks are optional.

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

## Simple blocks

Write structure the way you think it:

\`\`\`text
section: Plan
note: Keep the first draft small.

card "Decision":
  Write the choice and the reason in the same place.
\`\`\`

Indent the body by two spaces. Blocks nest, so \`columns:\` can contain \`column:\` blocks, and Markdown works inside each one. See **Help → Simple blocks** for the full list, or open **Reference → Wiki: every feature** in Templates for a complete live tour of the app.

## Beyond Markdown

This editor deliberately accepts more than Markdown, because real documents often need more.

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

Use the **Export** button for a standalone HTML page or a PDF. Both keep your theme, tables, code colours and math.

\\[
\\text{quality} = \\frac{\\text{clarity} + \\text{structure}}{2}
\\]

::: center
**That is the whole idea.** Write simply, publish beautifully.
:::

Footnotes work too.[^why]

[^why]: Because documents are read by people, not parsers.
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
    },
    {
      id: 'notes',
      name: 'Quick notes',
      icon: 'i-mark',
      category: 'Everyday',
      description: 'A light page for ideas, decisions and reminders.',
      source: `---
title: Quick notes
subtitle: Ideas, decisions and things to remember
author: ''
date: ''
kicker: Notes
theme: notion
toc: false
---

h1: Today

note: Capture the thought before it disappears.

section: What I know

- The core idea in one line.
- The supporting detail.
- The open question.

section: Decisions

card "Decision":
  What we chose, and why.

section: Next

- [ ] One small next step
- [ ] Another next step
`
    },
    {
      id: 'journal',
      name: 'Daily journal',
      icon: 'i-clock',
      category: 'Everyday',
      description: 'Highlights, friction and a gentle plan for tomorrow.',
      source: `---
title: Daily journal
subtitle: A few lines to close the day
author: ''
date: Today
kicker: Journal
theme: minimal
toc: false
---

h1: Today

quote: The day in one sentence.

section: Highlights

- Something that went well.
- Something I learned.
- Someone I appreciated.

section: What was hard

note: Name the friction, then let it go.

section: Tomorrow

- [ ] One thing that matters most.

divider:
`
    },
    {
      id: 'todo',
      name: 'To-do list',
      icon: 'i-check',
      category: 'Everyday',
      description: 'A calm, prioritised checklist with room to breathe.',
      source: `---
title: To-do
subtitle: Focus on the next useful action
author: ''
date: ''
kicker: Checklist
theme: notion
toc: false
---

h1: Today

warning: Pick three. Everything else is a bonus.

section: Must do

- [ ] The one thing that matters most
- [ ] A short follow-up
- [ ] A five-minute win

section: Later

- [ ] Something to do this week
- [ ] Something to do someday

details "Done":
  - [x] Something already finished
`
    },
    {
      id: 'recipe',
      name: 'Recipe',
      icon: 'i-list',
      category: 'Everyday',
      description: 'Ingredients in columns, clear steps and practical notes.',
      source: `---
title: Recipe name
subtitle: Serves 4 · 30 minutes
author: ''
date: ''
kicker: Recipe
theme: minimal
toc: false
---

h1: Ingredients

columns:
  column "Main":
    - Ingredient one
    - Ingredient two
  column "Pantry":
    - Salt
    - Olive oil

h1: Method

1. Prepare the ingredients.
2. Cook until ready.
3. Taste and adjust.

tip: Taste before serving and adjust the seasoning.

section: Notes

card "Swap":
  A simple substitution that still works.
`
    },
    {
      id: 'trip',
      name: 'Trip plan',
      icon: 'i-scroll',
      category: 'Everyday',
      description: 'Itinerary, packing and the details worth keeping.',
      source: `---
title: Trip plan
subtitle: Where, when and what next
author: ''
date: ''
kicker: Travel
theme: modern
toc: true
---

h1: Overview

| Day | Place | Plan |
| :--- | :--- | :--- |
| 1 | Arrive | Check in and take a walk |
| 2 | Explore | The one thing worth booking |
| 3 | Return | Leave room for delays |

section: Bookings

- [ ] Transport
- [ ] Accommodation
- [ ] Tickets or reservations

columns:
  column "Pack":
    - Travel documents
    - Charger and adapters
    - Comfortable shoes
  column "Leave behind":
    - Unnecessary weight
    - A rigid schedule

tip: Keep one afternoon unscheduled.
`
    },
    {
      id: 'changelog',
      name: 'Changelog',
      icon: 'i-diff',
      description: 'Release notes with added, fixed and changed sections.',
      source: `---
title: Changelog
subtitle: What changed and when
author: ''
date: ''
kicker: Releases
theme: github
toc: false
---

section: 1.2.0 — December 2026

h3: Added

- A new thing people can do.
- A small improvement worth naming.

h3: Fixed

- A bug that used to get in the way.

h3: Changed

- A behaviour that now works differently.

divider:

section: 1.1.0 — November 2026

- Initial public release.
`
    },
    {
      id: 'decision',
      name: 'Decision log',
      icon: 'i-grid',
      description: 'Context, options and the reasoning behind a choice.',
      source: `---
title: Decision log
subtitle: The choices we made and why
author: ''
date: ''
kicker: Decisions
theme: modern
toc: true
---

section: Decision title

**Status:** Accepted · **Date:** Today · **Owner:** Your name

card "Context":
  The situation that forced a choice, in a few honest lines.

section: Options

| Option | Upside | Downside |
| :--- | :--- | :--- |
| Option A | Clear benefit | Real cost |
| Option B | Another benefit | Another cost |

section: Decision

quote: We chose the option we can explain simply and reverse cheaply.

section: Consequences

warning: Name the trade-off now so it does not surprise anyone later.
`
    },
    {
      id: 'bug',
      name: 'Bug report',
      icon: 'i-callout',
      description: 'Steps, expected behaviour, actual behaviour and severity.',
      source: `---
title: Bug report
subtitle: A reproducible problem in one page
author: ''
date: ''
kicker: Issue
theme: github
toc: false
---

h1: Summary

danger: One sentence that describes what goes wrong.

section: Steps to reproduce

1. Start from a clean state.
2. Do the smallest action that triggers it.
3. Notice the result.

section: Expected

What should have happened.

section: Actual

What happened instead. Add a screenshot or log line if it helps.

section: Environment

| Item | Value |
| :--- | :--- |
| App version |  |
| Operating system |  |
| Device |  |

section: Notes

tip: If it only happens sometimes, say so. That is useful information.
`
    },
    {
      id: 'study',
      name: 'Study guide',
      icon: 'i-book',
      category: 'Everyday',
      description: 'Key terms, a big picture and questions to test yourself.',
      source: `---
title: Study guide
subtitle: The short version of a large topic
author: ''
date: ''
kicker: Learning
theme: academic
toc: true
---

h1: Big picture

quote: Explain the topic in one sentence a friend would understand.

section: Key terms

Term
: A definition in plain language.

Another term
: Another definition, kept short.

section: Remember

columns:
  column "Core idea":
    - The one thing to hold on to.
    - A useful example.
  column "Common mistake":
    - The trap to avoid.
    - How to notice it.

section: Test yourself

question: Can you explain it without looking?

- [ ] Answer from memory
- [ ] Check the notes
- [ ] Explain it to someone else
`
    },
    {
      id: 'readme',
      name: 'README',
      icon: 'i-code',
      category: 'Reference',
      description: 'What a project is, how to run it and where to start.',
      source: `---
title: Project name
subtitle: One line that explains it
author: ''
date: ''
kicker: Documentation
theme: github
toc: true
---

h1: What it is

A short paragraph on the problem this project solves and who it is for.

section: Install

code "bash":
  npm install project-name

section: Usage

code "js":
  import { thing } from "project-name";
  thing();

section: Features

- The first useful capability.
- The second useful capability.
- A limitation stated honestly.

section: License

MIT — replace this line with your license.
`
    },
    {
      id: 'message',
      name: 'Message / email',
      icon: 'i-mail',
      category: 'Everyday',
      description: 'A short, warm message with a clear ask.',
      source: `---
title: Message
subtitle: ''
author: ''
date: ''
theme: minimal
toc: false
title_block: false
---

Hi Alex,

A short opening line that says why you are writing.

- The first point worth making.
- The second point worth making.

The one clear ask, in its own paragraph.

Best,
Your name
`
    },
    {
      id: 'wiki',
      name: 'Wiki: every feature',
      icon: 'i-book',
      category: 'Reference',
      description: 'An encyclopedia page and a live tour of every feature in the app.',
      source: `---
title: Ultra Formatter (software)
subtitle: The complete feature wiki — every block, mark, shortcut and export
description: A living reference page that exercises every authoring feature in Ultra Formatter.
author: Ultra Formatter
date: 2026
kicker: Reference
theme: wiki
toc_title: Contents
toc_depth: 2
---

**Ultra Formatter** is a local-first writing app for Windows and Android that turns one plain-text document into a styled page, a standalone HTML file or a print-ready PDF. It reads a forgiving mix of Markdown, BBCode, review marks and a Python-style block syntax.[^local]

This page is a working reference: every block below is live, and the source is written the way the app expects. Edit anything and watch the preview change.

columns:
  column "At a glance":
    **Type** Writing and publishing app  
    **Runs on** Windows · Android  
    **Format** Plain text with front matter  
    **Storage** Local files only  
    **Export** HTML · PDF · source
  column "Try it now":
    - Press [[Ctrl+N]] for a blank document.
    - Press [[Ctrl+K]] to insert a link.
    - Open **Design** for themes and page setup.
    - Use **Export** for HTML or PDF.

toc:

h1: Writing in the editor

The editor and the page sit side by side. The preview is a real page scaled to fit, not a reflowed column, so the page you see is the page the PDF prints.

card "Quality-of-life":
  - **Live preview** updates as you type.
  - **Tab / Shift+Tab** indents or outdents a line or selection.
  - **Enter** continues lists, tasks and quotes.
  - **Paste a URL over selected text** turns it into a link.
  - **Find and replace** is [[Ctrl+F]].
  - **Outline** follows headings written with \`#\` or \`h1:\`.
  - **Snippets** insert whole blocks with two clicks.
  - **Templates** start a new document without a blank page.

The command bar switches between **editor only**, **split** and **preview only**. The Design panel is [[Ctrl+Shift+P]]; distracting chrome can be hidden while you write. Documents autosave, and the search box above the document list finds them by title or text.

h1: Simple blocks

Simple blocks are the shortest way to write structure. A lowercase keyword starts a block, an optional quoted title follows, and a colon ends the line. Indent the body by two spaces.

\`\`\`text
section: A heading
note "Optional title":
  The body is ordinary Markdown.
  - It can hold lists.
  - It can hold other blocks.
\`\`\`

note: Blocks nest as deeply as the indentation goes.

h2: Heading aliases

| Keyword | Result |
| :--- | :--- |
| \`h1:\` … \`h6:\` | Heading levels 1–6 |
| \`chapter:\` | Heading 1 |
| \`section:\` | Heading 2 |
| \`subsection:\` | Heading 3 |

h3: Level 3 heading
h4: Level 4 heading
h5: Level 5 heading
h6: Level 6 heading

Heading anchors are generated automatically, so every heading can be linked and appears in the outline.

h2: Cards, quotes and disclosure

card "Card title":
  A card groups related content in a bordered box.

quote "Ada Lovelace":
  That brain of mine is something more than merely mortal; as time will show.

details "Open for detail":
  Hidden content stays in the document and the export; it is only collapsed in the preview.

details "Any Markdown works inside":
  - Lists
  - Tables
  - Callouts
  - Code

h2: Alignment and text treatments

center: This line is centred.

right: This line is right-aligned.

justify: A justified paragraph lines up on both sides. It is useful for long-form prose where a ragged right edge would be distracting, and it moves as a single block when the document alignment changes.

lead: A lead paragraph introduces the page in a slightly larger size.

small: Small, secondary text.

large: Large, emphatic text.

muted: Quieter text for metadata.

indent: An indented aside, marked with a rule.

verse:
  A verse block keeps
  the line breaks you typed
  and sets them apart.

::: dropcap
The first letter of this paragraph drops into the margin.
:::

::: smallcaps
Small caps set a label or an opening line apart.
:::

h1: Text formatting

A single paragraph can hold **bold**, *italic*, ***both***, __underline__, ~~strikethrough~~, ==highlight==, ||spoiler||, \`inline code\`, H^2^O, CO~2~, [sc]small caps[/sc], [color=#3366cc]colour[/color], [bg=#fef3c7]a background[/bg], [[Ctrl+S]] keys and :sparkles: emoji.

Links can be inline ([the project page](https://example.com)), bare (https://example.com), or an address (hello@example.com). Mentions look like @editor and issues like #42. Inline math renders too: $a^2 + b^2 = c^2$.

An abbreviation such as HTML is expanded on hover, and a footnote reference adds a numbered note at the end.[^marks]

h1: Lists, tables and definitions

- A bullet list item
- A second item
  - A nested item
  - Another nested item
- A third item

1. First step
2. Second step
3. Third step

- [x] A finished task
- [ ] An open task
- [ ] A third task

| Feature | Shortcut | State |
| :--- | :---: | ---: |
| Bold | Ctrl+B | Ready |
| Link | Ctrl+K | Ready |
| Export | Ctrl+E | Ready |
^ Table 1 — Column alignment and a caption are part of the table syntax.

HTML
: HyperText Markup Language — the language of the web.

PDF
: Portable Document Format — fixed-layout pages for printing.

h1: Callouts

note: Neutral information that supports the text.

tip: A useful trick or a better way to do something.

success: Something finished, verified or working.

warning: Something that can go wrong.

danger: Something that will lose data or break a build.

question: An open question for the reader or the team.

important: The one line that must not be missed.

info: Background context.

caution: Extra care required.

error: A failure state.

example: A worked example.

abstract: A short summary.

todo: An action still to do.

bug: A known defect.

idea: A suggestion worth exploring.

check: Done and confirmed.

> [!TIP]
> GitHub-style alerts render as callouts too.

h2: Containers

card "Card":
  Cards are bordered boxes with an optional title.

::: panel Panel title
Panels are lighter containers. A \`box\` simple block is an alias for a card.
:::

h2: Quotations

> A block quote sets a longer quotation apart from the body text.
> -- A name worth citing

::: quote A pull quote
A pull quote isolates one sentence and gives it room.
:::

h1: Review and changes

CriticMarkup records editorial work without hiding it: {++an addition++}, {--a deletion--}, {~~an old word~>a better one~~}, {==a highlighted decision==} and a comment in the margin. {>>This note belongs to the reviewer.<<}

\`\`\`diff
--- a/old-name.txt
+++ b/new-name.txt
@@ -1,3 +1,3 @@
 Unchanged line
-Gone from the new version
+Added in the new version
\`\`\`

::: changes Release 1.0
+ A new feature
- A removed feature
:::

h1: Code and math

Code blocks keep the language, add syntax colour and offer a copy button.

\`\`\`js title="greeting.js" lines
const name = "world";
const message = "Hello, " + name;
console.log(message);
\`\`\`

Inline code such as \`npm install\` sits inside a sentence. Display math can be written as a block and stays crisp in print.

math:
  E = mc^2

$$
\\int_0^1 x^2\\,dx = \\frac{1}{3}
$$

h1: Media and raw HTML

Images use ordinary Markdown. The toolbar can embed a local image as an attachment, which survives save and export.

![From plain text to a finished page](data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI1MjAiIGhlaWdodD0iOTYiIHZpZXdCb3g9IjAgMCA1MjAgOTYiPjxyZWN0IHg9IjEiIHk9IjEiIHdpZHRoPSI1MTgiIGhlaWdodD0iOTQiIHJ4PSI2IiBmaWxsPSIjZjhmOWZhIiBzdHJva2U9IiNhMmE5YjEiLz48dGV4dCB4PSIyNjAiIHk9IjQwIiBmb250LWZhbWlseT0iR2VvcmdpYSxzZXJpZiIgZm9udC1zaXplPSIxOSIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZmlsbD0iIzIwMjEyMiI+UGxhaW4gdGV4dCBpbi48L3RleHQ+PHRleHQgeD0iMjYwIiB5PSI2OCIgZm9udC1mYW1pbHk9Ikdlb3JnaWEsc2VyaWYiIGZvbnQtc2l6ZT0iMTkiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZpbGw9IiMzMzY2Y2MiPkZpbmlzaGVkIHBhZ2Ugb3V0LjwvdGV4dD48L3N2Zz4=)

<figure class="wiki-figure">
<svg viewBox="0 0 640 150" role="img" aria-label="Source, preview and export" width="100%">
  <rect x="1" y="1" width="638" height="148" rx="6" fill="#f8f9fa" stroke="#a2a9b1"></rect>
  <rect x="30" y="38" width="150" height="74" rx="4" fill="#ffffff" stroke="#3366cc"></rect>
  <text x="105" y="72" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="15" font-weight="600" fill="#202122">Plain text</text>
  <text x="105" y="92" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="12" fill="#54595d">Markdown + blocks</text>
  <path d="M195 75 H 245" stroke="#a2a9b1" stroke-width="2"></path>
  <path d="M239 69 L 249 75 L 239 81 Z" fill="#a2a9b1"></path>
  <rect x="255" y="38" width="130" height="74" rx="4" fill="#ffffff" stroke="#3366cc"></rect>
  <text x="320" y="72" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="15" font-weight="600" fill="#202122">Preview</text>
  <text x="320" y="92" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="12" fill="#54595d">Live page</text>
  <path d="M400 75 H 450" stroke="#a2a9b1" stroke-width="2"></path>
  <path d="M444 69 L 454 75 L 444 81 Z" fill="#a2a9b1"></path>
  <rect x="460" y="38" width="150" height="74" rx="4" fill="#ffffff" stroke="#3366cc"></rect>
  <text x="535" y="72" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="15" font-weight="600" fill="#202122">HTML / PDF</text>
  <text x="535" y="92" text-anchor="middle" font-family="Segoe UI, sans-serif" font-size="12" fill="#54595d">Finished file</text>
</svg>
<figcaption>Raw HTML and inline SVG render after sanitising.</figcaption>
</figure>

Video and audio players accept a URL or a local file: open the **Insert** tab or copy the syntax.

\`\`\`text
::: video https://example.com/clip.mp4
A caption for the video.
:::

::: audio https://example.com/sound.mp3
A caption for the audio.
:::
\`\`\`

h1: Design and page setup

The **Design** panel writes every choice into the front matter, so one document carries its own look. The picker offers Report, Academic, Modern, GitHub, Newspaper, Letter, Minimal, Notion, Wiki, Midnight, Terminal and Slate.

| Control | What it changes |
| :--- | :--- |
| Theme and accent | Palette, heading voice and link colour |
| Fonts | Body, heading and code families |
| Size and line height | Reading rhythm |
| Page margin | Space around the page content |
| Page size | A3, A4, A5, B5, Letter, Legal, Tabloid, Executive |
| Orientation | Portrait or landscape |
| Title block, cover, TOC, numbering | Document furniture |

\`\`\`yaml
---
theme: wiki
accent: "#3366cc"
font: sans
heading_font: serif
font_size: 16
line_height: 1.7
page_margin: 64
page_size: A4
orientation: portrait
toc_title: Contents
toc_depth: 2
numbering: false
breaks: true
---
\`\`\`

h1: Export and files

| Output | What you get |
| :--- | :--- |
| HTML page | One standalone file with styles, fonts, math and images |
| PDF document | Print-ready pages using the chosen paper size |
| Copy HTML | The same standalone markup on the clipboard |
| Copy Markdown | The source, including simple blocks |
| Save source | A \`.md\` file with front matter and attachments referenced by id |

Documents autosave in the app, and **Save source** writes a portable plain-text file. HTML and PDF exports keep the theme, tables, code colours, columns and math.

pagebreak:

h1: Keyboard shortcuts

| Action | Shortcut |
| :--- | :--- |
| New / open document | [[Ctrl+N]] / [[Ctrl+O]] |
| Save source / export | [[Ctrl+S]] / [[Ctrl+E]] |
| Bold / italic / underline | [[Ctrl+B]] / [[Ctrl+I]] / [[Ctrl+U]] |
| Insert link | [[Ctrl+K]] |
| Heading levels | [[Ctrl+1]] … [[Ctrl+3]] |
| Numbered / bulleted list | [[Ctrl+Shift+7]] / [[Ctrl+Shift+8]] |
| Align left / center / right / justify | [[Ctrl+Shift+L]] / [[Ctrl+Shift+C]] / [[Ctrl+Shift+R]] / [[Ctrl+Shift+J]] |
| Larger / smaller / reset body text | [[Ctrl+Alt+.]] / [[Ctrl+Alt+,]] / [[Ctrl+Alt+0]] |
| Inline code | [[Ctrl+\`]] |
| Find and replace | [[Ctrl+F]] |
| Toggle design panel | [[Ctrl+Shift+P]] |
| Editor only / preview only | [[Ctrl+Shift+E]] / [[Ctrl+Shift+V]] |
| Help | [[F1]] |
| Close dialogs and panels | [[Esc]] |

h1: Feature checklist

- [x] Editor, preview, split and focus modes
- [x] Markdown, BBCode, critic marks and simple blocks
- [x] Headings, lists, tables, definitions and footnotes
- [x] Callouts, cards, panels, details and columns
- [x] Code, diff, math, media and raw HTML
- [x] Themes, fonts, page sizes, numbering and contents
- [x] HTML, PDF, Markdown and source export
- [x] Local files, autosave and attachments

divider:

small: This page is the reference template. Edit it, copy it, or use it as a test document for every feature.

*[HTML]: HyperText Markup Language
*[PDF]: Portable Document Format

[^local]: Documents are stored as plain text on the machine; no account or server is involved.
[^marks]: Formatting and block syntaxes can be mixed freely. There is no mode switch.`
    },
  ];

  const SNIPPETS = [
    {
      group: 'Simple blocks',
      items: [
        { label: 'Note', insert: 'note: Text.\n', caret: 6 },
        { label: 'Titled note', insert: 'note "Title":\n  Text.\n', caret: 6 },
        { label: 'Card', insert: 'card "Title":\n  Content.\n', caret: 6 },
        { label: 'Collapsible', insert: 'details "More":\n  Hidden content.\n', caret: 9 },
        { label: 'Warning', insert: 'warning: Text.\n', caret: 9 },
        { label: 'Columns', insert: 'columns:\n  column "Left":\n    Left text.\n  column "Right":\n    Right text.\n', caret: 19 },
        { label: 'Code block', insert: 'code "js":\n  const example = true;\n', caret: 6 },
        { label: 'Quote', insert: 'quote "Author":\n  Quoted text.\n', caret: 7 },
        { label: 'Simple heading', insert: 'h2: Heading\n', caret: 4 },
        { label: 'Section', insert: 'section: Heading\n', caret: 9 },
        { label: 'Contents', insert: 'toc:\n' },
        { label: 'Page break', insert: 'pagebreak:\n' },
        { label: 'Divider', insert: 'divider:\n' }
      ]
    },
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
      title: 'Simple blocks (Python-style)',
      rows: [
        ['h1: Title … h6: Title', 'Heading shorthand'],
        ['chapter: / section: / subsection:', 'Heading levels 1 / 2 / 3'],
        ['note: Text', 'Callout with inline text'],
        ['note "Title":', 'Callout with a title and indented body'],
        ['tip / warning / danger / success / question', 'Other callout kinds'],
        ['card "Title":', 'Boxed card with an indented body'],
        ['details "Title":', 'Collapsible section'],
        ['columns: + column "Left":', 'Side-by-side columns'],
        ['code "js":', 'Code block; indent the code by two spaces'],
        ['math:', 'Display math; indent the expression'],
        ['quote "Author":', 'Pull quote with attribution'],
        ['center: / right: / justify:', 'Align an indented block'],
        ['verse: / lead: / small: / muted:', 'Text treatments'],
        ['toc: / pagebreak: / divider:', 'Contents, page break, horizontal rule'],
        ['Indent with 2 spaces', 'Blocks nest; Markdown works inside them']
      ]
    },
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
        ['theme', 'report, academic, modern, github, newspaper, letter, minimal, notion, wiki, midnight, terminal, slate'],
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
        ['Ctrl+Shift+E / V', 'Editor / preview only'],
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
