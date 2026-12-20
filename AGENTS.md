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
- **Project articles:** Markdown + **KaTeX** (react-markdown, remark-gfm, remark-math,
  rehype-katex). `katex` is pinned for sub-dependencies via `overrides` in package.json.
- **ESLint + Prettier**, **Vitest**, **EditorConfig**.
- Deploy: **GitHub Actions** builds and publishes on every push to `main`.

## Commands

| Command              | Purpose                                              |
| -------------------- | ---------------------------------------------------- |
| `npm install`        | Install dependencies                                 |
| `npm run dev`        | Dev server at http://localhost:5173                  |
| `npm run build`      | Production build into `dist/`                        |
| `npm run preview`    | Serve the production build locally                   |
| `npm run lint`       | ESLint                                               |
| `npm run format`     | Prettier (write)                                     |
| `npm test`           | Vitest (single run)                                  |
| `npm run check`      | Lint + format check + tests + build (run before PRs) |
| `npm run refs:sync`  | Sync `references/references.bib` with local PDFs     |
| `npm run refs:check` | Same, dry run                                        |

## Repository layout

```
.github/workflows/   ci.yml (PR checks), deploy.yml (build + deploy main to Pages)
docs/                project docs; docs/decisions/ = decision log (ADRs)
prototypes/          archived original HTML prototypes. Reference only, NOT deployed, do not edit
references/
  references.bib     bibliography (committed)
  notes/<key>.md     per-paper reading notes (committed)
  papers/            local PDFs, GITIGNORED; never commit PDFs
scripts/             Node tooling (sync-references.mjs, lib/)
public/              static files served as-is (meshes, textures, icons); public/models/README.md
                     lists the source and license of every 3D model (keep it up to date)
src/
  pages/             route-level components: Simulation (/), Project (/project), Team (/team)
  components/        shared UI components
    simulation/      simulation-page UI (Viewport, Scene3D, Hud, TransportBar, ParameterPanel, ...)
    project/         Project page (section tabs, Markdown renderer, numbering, content loader)
  content/project/<lang>/NN-section/NN-name.md   Project articles (English defines the list)
  i18n/              i18next setup, languages, number formatting, locales/<lang>.json
  simulations/
    shared/          data + helpers shared by all simulations (parameters, presets, modes, colormap)
    <name>/          one folder per simulation engine (engine.js + worker.js), e.g. springNetwork/
  physics/           pure, framework-free math/solvers. No React, no DOM. Unit tested
  styles/            global CSS
  assets/            images etc. imported from code
```

## Conventions

- **Physics code is pure.** Solvers and models in `src/physics/` take plain inputs and return plain
  outputs. They must not import React or touch the DOM, so they can be tested and reused.
- **Units:** use SI units internally (m, kg, s, Pa). Convert only at the UI boundary. Document the
  units of every physical parameter in JSDoc, e.g. `@param {number} G Shear modulus [Pa]`.
- **Math in code:** physics code must show its math. Use short ASCII names that match the
  textbook symbols (`k`, `m`, `zeta`, `w0`) and write the formula above the code in Unicode
  (`ω₀ = √(k / m)`). Explain what each symbol means once, at the top of the module.
- **Time integration:** write the physics as a first-order system `dy/dt = f(t, y)` and step it
  with `rk4Step` / `integrate` from `src/physics/integrators.js` (ADR 0004).
- **Physics tests** compare against exact results: textbook values, the governing equation, or a
  known analytic solution (e.g. `exactDisplacement` in `oscillator.js`).
- **Cite sources.** When a model or parameter comes from the literature, reference the citation key
  from `references/references.bib` in a comment, e.g. `// G0 from bilston2001linear, Table 2`.
- **Tests:** colocate as `*.test.js` next to the module. Every physics function gets tests.
- **Static asset paths:** files in `public/` must be referenced with `import.meta.env.BASE_URL`
  (the site is served from `/brain-shockwave-simulation/`), or imported from `src/assets/`.
- **Components:** function components, one per file, PascalCase filenames (`ImpactControls.jsx`).
- **Styling (Tailwind):** use only the semantic theme colors (`bg-bg`, `bg-surface`, `bg-surface-2`,
  `border-line`, `text-fg`, `text-muted`, `text-accent`, `bg-accent`, `text-accent-fg`,
  `bg-accent-soft`). Never use raw colors (`bg-slate-900`, `#hex`) or `dark:` overrides for colors.
  Tokens live only in `src/styles/global.css`; light and dark are inverses with the same sky-blue
  accent hue. Visual design changes need the owner's approval.
- **Heatmaps:** always use `src/simulations/shared/colormap.js`. Its test guarantees ≥ 3:1
  contrast against every theme background; if you change the palette, the test must still pass.
- **Parameters:** add or change simulation parameters in `src/simulations/shared/parameters.js`
  (the panel is generated from it). UI values are display units; convert with `toSI()`. Every
  parameter needs `params.<id>.label` and `.description` in **all** locale files.
- **Choice parameters:** a parameter with `type: 'choice'` and `options` renders as a segmented
  toggle; each option needs `params.<id>.options.<option>` in every locale. `toSI()` skips them.
- **Methods:** the viewport's Method dropdown lists `METHODS` from `modes.js`; only those in
  `READY_METHODS` run an engine. An engine runs in its own Web Worker and posts frames; the UI
  never blocks on physics (ADR 0005). `MODELS` / `DISPLAYS` work the same way with
  `SIMULATED_MODELS` / `READY_DISPLAYS`: unfinished entries are listed as "coming soon".
- **Third-party assets:** only use models/images whose license allows redistribution on a
  public site, and record source, license and required credit in `public/models/README.md`.
- **Coordinates:** head frame x = front, y = left, z = up; spherical angles use the physics/ISO
  convention (θ polar from +z, φ azimuth from +x). See `src/physics/geometry.js` and the
  "Spherical coordinates" article. The 3D scene uses the same frame (z up).
- **Translations:** never hard-code user-visible text; use `t('key')` from `useTranslation()`.
  Add new keys to `en.json` **and** every other locale (the i18n test enforces identical keys and
  `{{placeholders}}`). Drafted translations stay marked `"_meta": { "status": "draft - needs
native review" }` until a native speaker approves them. Format numbers with
  `formatNumber()` (decimal comma in es/pt-BR/el/sr). Language default is always English; the
  visitor's choice is remembered (no browser detection).
- **Project articles:** the page has numbered sections (one folder each, e.g. `03-medicine/`,
  titled by `project.sections.<id>` in every locale) shown as tabs; References is always last.
  One Markdown file per article (`## Heading`), `###` for subsections. Never write numbers in
  headings: they are generated from file order (3, 3.1, 3.1.2). Heading texts must be unique across
  the page (the content test checks). Math with `$…$` / `$$…$$`. Cite with a link to the
  bibliography: `[Author et al., 2005](#ref-<key>)`, or `[[n]](#ref-<key>)` in team texts that use
  numbered citations. Mark unsourced claims `_[citation needed]_` until a reference is added to
  `references.bib`. Text supplied by the team is kept word for word; ask before changing it.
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
