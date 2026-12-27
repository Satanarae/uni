# Uni Hub

All course revision sites in one place, in one style. Open `index.html` in a browser; no server or install needed.

## Folders

```
index.html                  hub home: one card per course
assets/                     shared by every page
  css/base.css              colours, fonts, typography (design tokens)
  css/layout.css            top bar, sidebar, page column, pager
  css/components.css        cards, formula cards, exercises, solutions, tables, buttons
  css/hub.css               hub home only
  js/courses.js             THE list of courses and pages (builds menus and pager)
  js/shell.js               draws top bar, sidebar, pager; "Show all solutions"
  js/math.js                renders \( inline \) and \[ display \] maths with KaTeX
  vendor/katex/             KaTeX maths renderer (local copy, works offline)
courses/
  analysis-2/               Mathematical Analysis II (Lists 1–7): one page per topic incl. series,
                            solving recipes on each topic + recipes.html, css/ (analysis, recipes)
  math-for-electronics/     Math for Electronics (Lists 0–5): topic pages, formula sheet, css/, js/plots.js
  scientific-programming/   SciEng: Lab 2 guide, command reference, Lecture 1 cheat sheet + syntax pages, css/, js/
  electronic-components/    interactive workbook: topic pages, css/, js/ (lib, schematics,
                            exercises/<topic>.js, topic-page.js, typical.js)
  electronic-technology/    midterm tools: one page per tool, css/, data/ (questions, quiz,
                            glossary, tables), js/ (one file per page + common.js)
  electronics-2/            (schematics: build/schematic.py + e2_schematics.py, inline SVG)
                            formula pages from the syllabus: complex numbers, Laplace, Fourier,
                            periodic excitation, two-ports, logic, formula sheet; css/,
                            js/graphs.js (plotter + graphs) and one js/*-tool.js per interactive tool;
                            lecture-*.html (theory from the lectures) and exam-*.html (checklist,
                            theory questions, quiz, recipes & problems; js/exam.js, js/quiz-data.js)
```

## Every page looks like this

```html
<body data-root="../../" data-course="analysis-2" data-page="laplace">
  <div class="app">
    <aside class="sidebar" id="sidebar"></aside>   <!-- filled by shell.js -->
    <main class="content"><article class="page"> ...content... </article></main>
  </div>
```

## Adding a page

1. Copy a page in the course folder, e.g. `courses/analysis-2/laplace.html` to `new-topic.html`.
2. Change `data-page="new-topic"` and the content.
3. Add `{ "id": "new-topic", "title": "New topic" }` to that course in `assets/js/courses.js`.

Sidebar, top bar and previous/next links update themselves. Progress in the quiz, flashcards and lab guide is stored in the browser only.

## Solving recipes
assets/css/recipes.css styles the numbered "How to solve" recipes used by Analysis II and the
Electronics 2 exam prep. Their content lives in the build (content/analysis-2/recipes.py,
content/electronics-2/exam.py).

## Flags
Every page loads assets/js/flags.js and assets/css/flags.css. Hover over an exercise, formula,
table, graph, command, cheat-sheet line, exam question or flashcard and click the flag in its
corner; a flagged item gets a note line. The dock at the bottom jumps between flags on the page
and can hide everything else ("Only flagged"). flagged.html (assets/js/flagged.js) lists all flags.
Flags live in this browser's localStorage under "unihub-flags-v1"; Export/Import moves them.
To make more kinds of elements flaggable, add a rule to RULES in flags.js.

