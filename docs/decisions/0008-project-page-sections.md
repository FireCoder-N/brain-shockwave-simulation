# 0008. Project page in numbered sections, shown as tabs

- Status: accepted (partly superseded by [0009](0009-project-page-consistency.md))
- Date: 2026-12-20

## Context

The team wrote a "Clinical aspects" text (4 sections, 20 references). The Project page was one long
list of articles, and the owner wanted it divided into sections that feel like pages of their own,
with the new medical text part of the whole document.

## Decision

| Topic      | Choice                                                                                                                                                                                       |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Sections   | 1 Overview, 2 Using the simulator, 3 Medicine, 4 Physics, 5 Mathematics, 6 References                                                                                                        |
| Layout     | One continuous page. Sections are tabs: vertical on desktop (the active tab's headings unfold beneath it), a swipeable strip on phones. The highlight follows the scroll; clicks glide there |
| No hijack  | Scrolling never switches tabs by itself (no scroll-jacking; Ctrl+F finds text in every section). Animations stop under "reduce motion"                                                       |
| Links      | `/#/project/<section>` opens a section; the address bar follows the section being read                                                                                                       |
| Numbering  | Automatic from file order: sections 1–6, articles 3.1, subsections 3.1.2. The team text's own 1.1–1.4 numbering is dropped                                                                   |
| Team text  | Kept word for word. 1.1 is split: its biomechanics passage opens Physics ("described below" → "described in the Medicine section", approved); the rest opens Medicine                        |
| Citations  | All 20 references in `references.bib`; the text's [n] markers link to the shared References list                                                                                             |
| New drafts | Using the simulator (rewritten), and Physics: The punch, Two ways a punch loads the brain, Injury threshold; marked as drafts for team review                                                |

## Consequences

- Content lives in `src/content/project/<lang>/NN-section/NN-article.md`; `content.test.js` checks
  links, references, section titles and unique headings.
- The reference list is alphabetical, so [n] numbers don't match list positions; each marker links
  to the right entry.
