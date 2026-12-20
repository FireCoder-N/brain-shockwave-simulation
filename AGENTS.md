# AGENTS.md

Instructions for AI coding assistants (Claude Code, Copilot, Codex, etc.) working in this repository.
Human contributors should read [README.md](README.md) and [CONTRIBUTING.md](CONTRIBUTING.md).

## Project

A React website, hosted on GitHub Pages, that simulates and visualizes **shockwave propagation
through the brain** (e.g. head impacts, blast loading). Simulations run entirely in the browser.

- Live site: https://firecoder-n.github.io/brain-shockwave-simulation/
- Repo: https://github.com/FireCoder-N/brain-shockwave-simulation

## Working agreement (most important)

- The project owner is the **senior project manager and site designer**. The assistant is a helper.
- **Ask before deciding.** Do not make assumptions or decisions about architecture, dependencies,
  design (colors, typography, layout), physics models, or folder structure without explicit
  approval. Present options with a recommendation, then wait.
- Record approved non-trivial decisions in `docs/decisions/` (see the README there).
- Do not push to GitHub unless asked; the owner usually pushes.

## Stack

- **Vite 8 + React 19**, **JavaScript (JSX)** with type checking via JSDoc + `jsconfig.json`
  (`checkJs`). Do not convert files to TypeScript without approval.
- **React Router (HashRouter)**: URLs look like `/#/simulations`. Required because GitHub Pages
  has no server rewrites. Do not switch to BrowserRouter.
- **Node 24 / npm** (see `.nvmrc`). Use `npm`, not pnpm or yarn.
- **Tailwind CSS v4** (via `@tailwindcss/vite`); fonts Inter (body) + Space Grotesk (headings),
  self-hosted via `@fontsource-variable`.
- **3D:** three.js via **React Three Fiber** + **drei** (OrbitControls, GizmoHelper/GizmoViewport).
  Loaded lazily (`Scene3D.jsx` is its own chunk).
- **i18n:** **react-i18next**. Languages: en (default), es, pt-BR, el, sr (Cyrillic).
- **Project articles:** the page has numbered chapters (one folder each, e.g. `03-medicine/`,
  titled by `project.sections.<id>` in every locale); References is always last. One Markdown file
  per article with a single `## Heading` and no subsections. **The Medicine chapter (the team's
  text) is the style standard for all chapters:** Title Case headings, continuous academic prose
  (no bullets, tables, bold or "Draft" banners), no chapter subtitles. Never write numbers in
  headings: they are generated from file order (3, 3.1). Heading texts must be unique across the
  page. Physics is concepts in prose; all equations go in Mathematics. Math with `$…$` / `$$…$$`.
  Cite with the references.bib key: `[@key]` or `[@key1; @key2]`; citations are numbered by first
  use over the whole page and the References list shows only cited entries, in the team text's
  (Vancouver) style; give entries a `shortjournal` abbreviation. Mark unsourced claims
  `_[citation needed]_`. Text supplied by the team is kept word for word; ask before changing it.
  Translations go in `src/content/project/<lang>/` with the same paths; missing ones fall back
  to English.
- **In-page links:** HashRouter owns the URL hash, so `#anchor` links must scroll with
  `scrollIntoView` instead of changing the hash (see `MarkdownArticle.jsx`).

## References workflow

- PDFs go in `references/papers/` (local only, copyrighted, never committed).
- **After PDFs are added or changed, run `npm run refs:sync`.** It extracts DOIs, fetches BibTeX
  from doi.org, appends entries to `references.bib`, and creates `references/notes/<key>.md`.
  At the start of a session, if `references/papers/` contains PDFs, run `npm run refs:check`
  and offer to sync if anything is missing.
- Entries marked `TODO` in `references.bib` are stubs where no DOI was found. Fill them in by hand.

## Git workflow

- **GitHub Flow:** `main` is always deployable. Work on short-lived branches (`feat/...`, `fix/...`,
  `docs/...`, `chore/...`) and merge via pull request.
- **Conventional Commits:** `type(scope): summary`. Types: `feat`, `fix`, `docs`, `style`,
  `refactor`, `perf`, `test`, `build`, `ci`, `chore`. Example: `feat(physics): add Kelvin-Voigt solver`.
- Run `npm run check` before opening a PR.
