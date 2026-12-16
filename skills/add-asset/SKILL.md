---
name: add-asset
description: Add an image or other static asset to a frontend project, using the project's own image pipeline when it has one and otherwise optimizing for 2x the rendered size. Use when Eli Manrique pastes, drops or shares an image, logo, icon, illustration, photo or SVG and wants it in the site or app ("add this image", "use this logo", "put this photo on the page", "agrega esta imagen", "usa este logo"). Finds the rendered width in code, adds the asset, and reports dimensions, weight and a screenshot.
---

# Add asset

## 1. Find the project's image strategy

Read `AGENTS.md`, then look at how existing images get into the project and onto the page. Any of these is a strategy, and it wins:

- a written rule about formats, sizes or optimization;
- an existing script or task that prepares assets;
- a framework or service that optimizes at build or request time (`next/image` without `unoptimized`, Astro `astro:assets`, an image CDN, a Vite image plugin);
- a consistent pattern in the existing assets and the code that renders them.

With a strategy, follow it: its directory, naming, format, component and command. Skip to step 3, do not add sharp, a script or a second pipeline, and skip the defaults in step 4.

## 2. No strategy: the default script

Look for an `asset:add` script in `package.json` (the app's or the root's). If there is none, offer to add it, and on yes:

- `sharp@latest` as a dev dependency (and `svgo@latest` if the repo has SVGs), installed with the project's package manager. Read sharp's current resize/WebP docs first.
- `scripts/optimize-asset.mjs` (or the repo's scripts dir) plus `"asset:add": "node scripts/optimize-asset.mjs"`, meeting these requirements:
  - **Input**: source file path, `--width <rendered px>` (largest display width), `--kind photo|flat` (photo = photographic; flat = illustration, screenshot, text, logo, flat art), `--name <kebab-name>`, `--out <dir>`, `--force`.
  - **Raster**: resize to `2 × width` with `kernel: 'lanczos3'`, never enlarge past the source; output WebP, lossless for `flat`, `quality: 90` lossy for `photo`; strip metadata.
  - **SVG**: keep SVG; optimize with svgo if installed; no rasterizing.
  - **Safety**: stop if the output exists unless `--force`; name files in lowercase after what they show.
  - **Output**: print source and output dimensions and file size (KB) before and after, and the output path.

## 3. Find the rendered size

Read the code that will render the asset (component, page, CSS, utility classes) and find its **largest display width across breakpoints** (e.g. `w-full` inside `max-w-3xl` → 768 px; a 48 px icon → 48). If it is not rendered yet, ask where it goes or agree the size first. Pasted images arrive as files in the session's attachments folder; use that path.

## 4. Add and render it

With the default script:

- Decide `--kind` by content: photos → `photo`; illustrations, text, screenshots, logos, flat art → `flat`. Vectors stay SVG.
- Name after what it shows, lowercase kebab-case (`team-offsite`, `logo-dark`), in the repo's image dir (`AGENTS.md`, else `public/images/`).
- Run it through the project's package manager (npm: `npm run asset:add -- <file> --width <px> --kind <kind> --name <name>`). If it reports the file exists, ask before rerunning with `--force`.
- Render it without a second encode (e.g. `next/image` with `unoptimized`).

With either path: real `width`/`height` or aspect ratio so the layout does not shift, meaningful `alt` (or `alt=""` if decorative), lazy-load below the fold, eager-load an above-the-fold hero.

## 5. Check and report

- Look at the result at the rendered size next to the original: no blur, banding or lost detail.
- An image on a page is a visual change: follow the `verify` skill, including its mandatory screenshots, with the project's tools and viewports.
- Report: name, path, how it was prepared (project pipeline or default script), rendered width, output dimensions, size before → after, screenshot paths.
- Leave committing to the request: commit only if it asked for that.
