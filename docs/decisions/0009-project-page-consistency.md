# 0009. Project page: one style, numbered citations, pinned chapter titles

- Status: accepted
- Date: 2026-12-20
- Supersedes parts of [0008](0008-project-page-sections.md): the folder-tab chapter headers, the
  per-text citation numbers and the unnumbered reference list.

## Context

After ADR 0008 the owner found the page inconsistent: only Medicine used numbered citations and a
subtitle, the reference list was unnumbered, chapter 2 repeated its own title, Physics was too long
to be read and Mathematics too thin, and the tab-shaped chapter headers did not fit.

## Decision

| Topic           | Choice                                                                                                                                                   |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Style standard  | The Medicine chapter: Title Case headings, continuous academic prose, no bullets, tables, bold or Draft banners; one heading per article, no subsections |
| Subtitles       | None (the Medicine subtitle was removed)                                                                                                                 |
| Citations       | `[@key]` everywhere, numbered by first use over the whole page, shown as linked [n]                                                                      |
| References      | Numbered, cited entries only, in the team text's Vancouver style (`referenceStyle.js`), titles and journal abbreviations as in the team's list           |
| Chapter headers | Plain title with a rule, pinned at the top on large screens, level with the sidebar, while its chapter is read; the page stays continuous                |
| Chapter 2       | Four articles: Getting Started, Parameters and Presets, Views, The Simulation Window                                                                     |
| Physics / Math  | Physics keeps the concepts in prose (5 short articles); all equations and the numerical method moved to Mathematics (6 articles)                         |

## Consequences

- The team text's citation numbers change with their position on the page (Medicine now starts at
  [1]); the wording is unchanged.
- Uncited sources (eskandari2020effect, miller2002mechanical, kruse2008magnetic) stay in
  references.bib but are not listed on the site.
- Draft status of the assistant-written articles (chapter 2, Physics 4.2–4.5, Mathematics 5.2–5.6)
  is tracked here until the team has reviewed them.
