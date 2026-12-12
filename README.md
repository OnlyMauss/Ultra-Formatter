# Ultra Formatter

A fast, local-first writing app for Windows and Android. Write in a forgiving mix of Markdown, GitHub-flavoured Markdown, BBCode, review markup and a Python-style block syntax, preview the finished page, then export a standalone styled HTML file or a print-ready PDF. Use it for notes, journals, recipes, READMEs, messages, specs, articles and reports alike.

The app is a native WPF shell around a bundled web renderer. There is no server, no account and no cloud dependency. Documents, images and settings stay on your machine.

## Highlights

- **Simple block syntax** — write Python-style blocks such as `note: text`, `section: title`, `card "Title":` and `columns:`. Indent the body by two spaces, nest anything, and mix it freely with ordinary Markdown.
- **Live page preview** — a real A4/Letter-sized page scaled to fit the pane, not a narrow reflowed column.
- **Document types beyond reports** — notes, journals, to-do lists, recipes, trip plans, messages, articles, book chapters, résumés, invoices, slide decks, contracts, specs, research papers, technical docs and more.
- **Page formats** — A3, A4, A5, B5, Letter, Legal, Tabloid and Executive, in portrait or landscape.
- **Text alignment** — align a block left, centre, right or justified, or set the alignment for the whole document. Code, diffs, tables, math and callouts move as complete boxes.
- **Typography controls** — body, heading and code font families, body size, line height and page margin, applied to text and atomic blocks alike.
- **Rich formatting** — headings, tables, task lists, footnotes, callouts, cards, collapsibles, captions, definition lists, columns, page breaks, math and syntax-highlighted code.
- **Review markup** — GitHub diffs, CriticMarkup insertions/deletions/comments and change-log blocks.
- **12 themes** — report, academic, modern, GitHub, newspaper, letter, minimal, Notion, **Wiki**, midnight, terminal and slate.
- **Standalone exports** — styled HTML with embedded assets, PDF with the correct paper size and orientation, copied HTML, copied Markdown, or the source file.
- **Editing quality of life** — Tab/Shift+Tab indentation, automatic list continuation, paste-a-URL-over-selection links, find and replace, a live outline, searchable snippets and grouped templates.
- **Local image attachments** — paste or drop images; they are copied into the app data folder and embedded on export. Dropping a Markdown or text file opens it as a document.
- **Windows installer or portable build** — update an existing copy at a chosen folder or do a clean reinstall, optionally install WebView2 and create a desktop shortcut. The install folder gets its own `uninstall.exe`.
- **Phone-ready Android app** — the same renderer with a real mobile layout: single-pane writing and preview, bottom navigation, a scrollable formatting strip, and the document library and design controls as touch-friendly drawers.
- **Autosave and crash-safe state** — documents and window position are restored on launch.

## Requirements

### Windows build

- Windows 10 or 11 (64-bit)
- [.NET 10 SDK](https://dotnet.microsoft.com/download) to build from source
- [Inno Setup 6](https://jrsoftware.org/isdl.php) to compile the installer (`winget install --id JRSoftware.InnoSetup -e`)
- Microsoft Edge WebView2 Runtime (preinstalled on current Windows 11; the installer can download it on older machines)
- Optional: Visual Studio 2022/2026 or VS Code for editing

The published app and installer are self-contained; end users do not need the .NET runtime.

### Android build (optional)

- JDK 17 or newer
- Android SDK with platform 35, build-tools 35.0.0 and platform-tools
- `ANDROID_HOME` or `ANDROID_SDK_ROOT` pointing at the SDK (defaults to `%LOCALAPPDATA%\Android\Sdk` when present)

The project includes a Gradle wrapper, so a separate Gradle install is not required. If the SDK is present but platform 35, build-tools 35.0.0 or platform-tools are missing, `build.bat apk` tries to install them with `sdkmanager`.

The APK is a WebView wrapper around the same local app. It supports editing, previewing, local state, opening/saving Markdown, saving HTML and printing to PDF through Android's print dialog. On a phone the UI switches to a single-pane layout with bottom navigation, a horizontal formatting strip, and the library and design panels as drawers instead of desktop columns. The Android back button closes open sheets and returns from preview to the editor before leaving the app.

## Quick start

```bat
dotnet run
```

Or build the Windows installer:

```bat
build.bat exe
```

The script publishes a self-contained, single-file executable and compiles `dist\UltraFormatter-Setup.exe` with Inno Setup. The installer opens with an **Installation mode** page: choose **Update** to keep documents and settings while replacing the program files in a folder you select, or **Clean install** to remove old app files and the WebView2 cache first. A clean install can also delete saved documents, settings and logs. The installer optionally downloads the WebView2 Runtime when it is missing, optionally creates a desktop shortcut, and puts `uninstall.exe` in the install folder.

For an unpacked build you can copy anywhere:

```bat
build.bat portable
```

## Build script

```bat
build.bat            :: Windows installer, then APK when the Android SDK is available
build.bat exe        :: Windows installer only
build.bat portable   :: Unpacked portable copy
build.bat apk        :: Android APK only
build.bat help       :: Usage
```

Outputs:

| File | Description |
| :--- | :--- |
| `dist\UltraFormatter-Setup.exe` | Windows installer with update/clean-install modes, directory choice, optional WebView2 and desktop shortcut, and an in-folder uninstaller |
| `dist\portable\UltraFormatter.exe` | Self-contained portable executable; keep `Assets` beside it |
| `dist\UltraFormatter.apk` | Debug APK, when Gradle and the Android SDK are available |
| `build\payload\` | Intermediate publish folder used to build the installer |

The installer is per-user by default and installs to `%LOCALAPPDATA%\Programs\UltraFormatter`; the directory page can change that. On the Installation mode page, **Update** keeps saved documents, settings and logs and replaces the program files in the folder selected on the directory page (pre-filled with the previous install); **Clean install** removes old program files and the WebView2 cache before installing, and its optional checkbox also deletes saved documents, settings and logs in `%APPDATA%\UltraFormatter`. The installer adds Start Menu shortcuts, a desktop shortcut if selected, and `uninstall.exe` (plus `uninstall.dat`) in the install folder; the Start Menu uninstall shortcut and the Windows Apps list both point to it. WebView2 and the desktop shortcut are optional tasks, and WebView2 is downloaded only when the runtime is actually missing. For unattended installs, `/CLEANINSTALL`, `/UPDATE` and `/DELETEDATA` select the same options. Building the installer needs [Inno Setup 6](https://jrsoftware.org/isdl.php); if it is not installed, run `winget install --id JRSoftware.InnoSetup -e`.

The APK step runs the Gradle wrapper (`mobile/android/gradlew.bat`), which syncs `Assets` into the Android project and builds `assembleDebug`; the result is copied to `dist\UltraFormatter.apk`. If the Android SDK or JDK is missing, `build.bat` explains what to install and still leaves a successful EXE build in place. Run `build.bat apk` to make the APK step required. When the SDK is present but platform 35, build-tools 35.0.0 or platform-tools are missing, the script tries to install them with `sdkmanager`.

The build script never runs Git commands.

## Using the app

1. Pick a template from the sparkle button next to **New document**, or start blank. Templates are grouped into **Work**, **Writing**, **Everyday** and **Reference**.
2. Write in the editor. The preview updates as you type.
3. Open **Design** (the palette button) to change theme, accent, paper size, orientation, typography, margins, running header/footer and whole-document alignment.
4. Use the alignment buttons in the toolbar to align the current block.
5. Export with the **Export** menu.

The editor adds a few conveniences that matter every day: **Tab / Shift+Tab** indents or outdents a line or selection, **Enter** continues lists, tasks and quotes, pasting a URL over selected text creates a link, **Ctrl+F** opens find and replace, and the Outline tab follows headings written with either `#` or `h1:`. The document search box finds saved documents by title or text.

### Simple blocks

The editor understands a small Python-style layer alongside Markdown. A lowercase keyword starts a block, an optional quoted title follows, and a colon ends the line. Indent the body by two spaces:

```text
section: Plan

note "Before you start":
  Keep the first draft small.

card "Decision":
  What we chose, and why.

columns:
  column "Now":
    - Ship the smallest useful version.
  column "Later":
    - Add the next improvement.
```

Every block accepts ordinary Markdown inside it, including other simple blocks. These are the main keywords:

| Keyword | Result |
| :--- | :--- |
| `h1:` … `h6:` | Heading levels 1–6 |
| `chapter:`, `section:`, `subsection:` | Headings 1, 2 and 3 |
| `note`, `info`, `tip`, `success`, `check` | Callout kinds |
| `important`, `warning`, `caution`, `danger`, `error` | Callout kinds |
| `question`, `example`, `abstract`, `todo`, `bug`, `idea` | Callout kinds |
| `card "Title":`, `panel`, `box` | Boxed container with a body |
| `details "Title":`, `collapse` | Collapsible section |
| `quote "Author":` | Pull quote with attribution |
| `columns:` + `column "Title":` | Side-by-side columns |
| `code "js":` | Code block; indent the code |
| `math:` | Display math; indent the expression |
| `center:`, `right:`, `left:`, `justify:` | Aligned block |
| `lead:`, `small:`, `large:`, `muted:`, `indent:`, `verse:` | Text treatments |
| `toc:`, `pagebreak:`, `divider:` | Contents, page break, horizontal rule |

The older `::: note` directive syntax, GitHub alert syntax, BBCode, raw HTML and plain Markdown all still work. The **Wiki: every feature** template is a complete, live tour of every block and mark in the app.

### Page setup

Paper size and orientation are stored in the document front matter, so each document can have its own page:

```yaml
---
page_size: A4          # A3, A4, A5, B5, Letter, Legal, Tabloid, Executive
orientation: landscape # portrait or landscape
align: justify         # left, center, right or justify
---
```

The preview and the PDF export both use these values. The HTML export is paginated into numbered page sheets using the same dimensions.

### Block alignment

Wrap a block in a directive:

```markdown
::: center
This paragraph is centred.
:::

::: right
This paragraph is right-aligned.
:::

::: justify
Long paragraphs can be justified so both edges line up.
:::
```

Use `::: left` to return a block to the default. The toolbar buttons and `Ctrl+Shift+L/C/R/J` insert or toggle these wrappers. BBCode-style `[center]…[/center]`, `[right]…[/right]` and `[justify]…[/justify]` are also accepted.

Alignment moves more than text. Code blocks, diffs, tables, math, callouts and cards are atomic boxes, so centre and right alignment move the whole box while keeping code and tabular text readable inside it. Placing the caret anywhere inside a fenced code or diff block selects the entire block, and toggling the same alignment removes the wrapper again.

### Typography

The **Design** panel has body, heading and code font pickers plus body size, line height and page margin sliders. These values are document front matter, so each document can use its own typography:

```yaml
---
font: serif            # theme, sans, serif, humanist, geometric, rounded, mono
heading_font: display  # theme, sans, display, serif, rounded, humanist, mono
code_font: cascadia    # theme, cascadia, consolas, courier, ui, fira
font_size: 16          # 10–32 px
line_height: 1.7
page_margin: 64
---
```

The body size scales text, headings, code, diffs, tables, math and captions together. The body font applies everywhere by default; heading and code fonts only override those specific elements. Use `::: font-serif`, `::: font-mono`, `::: font-display` and similar directives to switch the font for one block, including code or tables inside it.

`Ctrl+Alt+.` and `Ctrl+Alt+,` change the body size by one pixel, and `Ctrl+Alt+0` resets it to the theme default. Double-click the zoom percentage in the status bar to reset preview zoom.

### Templates

Templates are ordinary documents, grouped in the picker:

- **Work** — blank report, project update, research paper, product spec, technical doc, invoice, slide deck, contract, changelog, decision log, bug report.
- **Writing** — meeting notes, formal letter, article / blog post, book chapter, résumé / CV.
- **Everyday** — quick notes, daily journal, to-do list, recipe, trip plan, study guide, message / email.
- **Reference** — README and **Wiki: every feature**, an encyclopedia-style page that demonstrates every block, mark, shortcut and export in the app.

Use one as a starting point, edit anything, or save your own document as a template source.

## Formatting reference

### Text

| Syntax | Result |
| :--- | :--- |
| `**bold**`, `*italic*`, `***both***` | Bold, italic, both |
| `__underline__` | Underline |
| `~~struck~~` | Strikethrough |
| `==highlight==` | Highlight |
| `\`code\`` | Inline code |
| `^sup^`, `~sub~` | Superscript, subscript |
| `[sc]small caps[/sc]` | Small caps |
| `[color=#e11d48]red[/color]` | Text colour |
| `[bg=yellow]marked[/bg]` | Background colour |
| `[[Ctrl+S]]` | Keyboard key |
| `\|\|spoiler\|\|` | Hidden until clicked |

### Structure

| Syntax | Result |
| :--- | :--- |
| `# Heading` | Levels 1–6 |
| `- item`, `1. item` | Bulleted and numbered lists |
| `- [x] done` | Task list |
| `> quote` | Block quote |
| `> -- Author` | Quote attribution |
| `\| a \| b \|` | Table (`:---`, `---:`, `:---:` align columns) |
| `^ Caption` | Table or figure caption on the next line |
| `::: toc` | Table of contents |
| `::: pagebreak` | Forced page break |
| `::: details Title` | Collapsible section |
| `::: card Title` | Boxed card |
| `::: lead` | Larger introductory paragraph |
| `::: dropcap` | Drop-cap first paragraph |
| `::: verse` | Preserved line breaks |
| `h1: Heading`, `section: Heading` | Simple heading aliases (see above) |
| `columns:` + `column "Title":` | Simple side-by-side columns |
| `---` | Horizontal rule |

### Callouts

```markdown
::: note
Neutral note.
:::

::: tip
Helpful tip.
:::

::: warning
Something to watch out for.
:::

::: danger
Destructive or blocking problem.
:::

::: success
Completed work.
:::

::: question
Open question.
:::
```

GitHub alert syntax (`> [!NOTE]`, `> [!WARNING]`, etc.) also works.

### Changes and review

| Syntax | Result |
| :--- | :--- |
| `{++added++}` | Insertion, green |
| `{--removed--}` | Deletion, red |
| `{~~old~>new~~}` | Substitution |
| `{==decision==}` | Highlighted decision |
| `{>>comment<<}` | Margin comment |
| ` ```diff ` | Green/red diff block |
| `::: changes Title` | Change-log block |
| `+++`, `---` | Git diff file markers |

### Media, math and data

| Syntax | Result |
| :--- | :--- |
| `![Alt](url)` | Image with caption |
| `[label](url)` | Link |
| `::: video url` | Video player |
| `::: audio url` | Audio player |
| `$E = mc^2$` | Inline math via KaTeX |
| `$$ … $$` | Display math |
| `[^1]` | Footnote reference |
| `:rocket:` | Emoji shortcode |
| `@name`, `#42` | Mention and issue reference |

### Front matter

```yaml
---
title: Document title
subtitle: Supporting line
author: Your name
date: December 2026
kicker: Category label
description: Cover blurb
theme: modern
accent: '#0e7490'
cover: true
toc: true
toc_title: Contents
toc_depth: 3
numbering: true
page_size: A4
orientation: portrait
align: left
font: theme
heading_font: theme
code_font: theme
font_size: 16
line_height: 1.7
page_margin: 64
header: Running header
footer: Running footer
page_numbers: true
breaks: true
title_block: true
---
```

Set `breaks: false` to join single newlines into paragraphs. Set `title_block: false` to hide the generated title block. `page_numbers`, `header` and `footer` are applied on export.

## Keyboard shortcuts

| Shortcut | Action |
| :--- | :--- |
| `Ctrl+N`, `Ctrl+O`, `Ctrl+S` | New, open, save source |
| `Ctrl+E` | Export HTML |
| `Ctrl+B`, `Ctrl+I`, `Ctrl+U` | Bold, italic, underline |
| `Ctrl+K` | Insert link |
| `Ctrl+1` … `Ctrl+3` | Heading levels |
| `Ctrl+Shift+7`, `Ctrl+Shift+8` | Numbered and bulleted list |
| `Ctrl+Shift+L/C/R/J` | Align left, centre, right, justify |
| `Ctrl+Alt+.`, `Ctrl+Alt+,`, `Ctrl+Alt+0` | Larger, smaller, reset body text |
| `Ctrl+F` | Find and replace |
| `Ctrl+Shift+P` | Toggle the Design panel |
| `Ctrl+Shift+E`, `Ctrl+Shift+V` | Editor-only, preview-only |
| `F1` | Formatting guide |
| `Esc` | Close dialogs and menus |

## Export details

- **HTML page** — one self-contained file with the generated stylesheet, embedded images and KaTeX assets. Pages are numbered sheets; the file opens correctly without the app.
- **PDF document** — rendered by WebView2 using the selected paper size and orientation. The app waits for pagination and KaTeX to finish before printing.
- **Copy HTML** — the same standalone markup on the clipboard.
- **Copy Markdown** — the source, including simple blocks, on the clipboard.
- **Save source** — a Markdown file with front matter and attachment references.

On Android, HTML and Markdown use the system document picker. PDF opens Android's print dialog, where **Save as PDF** produces the file.

## Data and privacy

- Documents and settings: `%APPDATA%\UltraFormatter\state.json`
- Window position: `%APPDATA%\UltraFormatter\window.json`
- Attached images: `%APPDATA%\UltraFormatter\attachments`
- Android state: the app's private `SharedPreferences`; attachments live in the app's private files directory.

Nothing is uploaded. External links open in your default browser.

## Project layout

```text
Assets/
  index.html          App shell and toolbar
  css/app.css         Application chrome
  js/parser.js        Markdown, BBCode, simple blocks and renderer
  js/docstyle.js      Themes (including Wiki), page sizes, generated document CSS
  js/export.js        Standalone HTML export and pagination
  js/content.js       Welcome document, templates (including the wiki tour), snippets, help
  js/app.js           Editor, preview, design panel, host bridge
  js/host-android.js  Android JavaScript-interface shim
  vendor/katex/       Bundled KaTeX
MainWindow.xaml       Native window and title bar
MainWindow.xaml.cs    WebView2 host, file dialogs, PDF rendering, state I/O
mobile/android/       Android WebView wrapper
installer/            Inno Setup installer definition
build.bat             Installer, portable and APK build script
```

## Troubleshooting

**The window opens but the content is blank.**
Make sure `Assets` is next to the executable. Use `build.bat portable` or the installer; do not copy the `.exe` alone.

**Windows warns about an unknown publisher.**
The installer is not code-signed. Choose **More info → Run anyway**, or sign `dist\UltraFormatter-Setup.exe` with your own certificate before distribution.

**A WebView2 error appears at startup.**
Install the Microsoft Edge WebView2 Runtime. Windows 11 normally includes it.

**PDF export fails.**
Close any PDF viewer that has the destination file open, and make sure the target folder is writable. The PDF is rendered by WebView2, so the same runtime requirement applies.

**Styles look stale after an update.**
The app clears its WebView2 disk cache on launch. If you still see old assets, run the installer again and choose **Clean install**; that removes old program files and the WebView2 cache while keeping your documents unless you also check the delete-data box. You can also delete `%APPDATA%\UltraFormatter\state.json` only if you do not need the saved documents.

**The Android build is skipped.**
Set `ANDROID_HOME` (for example `%LOCALAPPDATA%\Android\Sdk`) and install JDK 17 or newer. The APK needs SDK platform 35, build-tools 35.0.0 and platform-tools. If `cmdline-tools\latest\bin\sdkmanager.bat` exists, `build.bat apk` installs missing packages automatically; otherwise install them in Android Studio's SDK Manager. The project includes a Gradle wrapper, so no separate Gradle install is needed.

**Math does not render.**
KaTeX is bundled under `Assets/vendor/katex`. If that folder is missing from a publish output, rebuild with `build.bat portable` or `build.bat exe`.

## Status

The Windows app is the primary target and is fully functional. The Android wrapper builds a debug APK with the standard Android toolchain and has been verified to produce `dist\UltraFormatter.apk`; it has not been tested on a physical device in this repository. An iOS `.ipa` target is planned for a future release.
