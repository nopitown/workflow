---
name: add-asset
description: Add an image or other static asset to a frontend project, optimized for 2x its rendered size. Use when Eli Manrique pastes, drops or shares an image, logo, icon, illustration, photo or SVG and wants it in the site or app ("add this image", "use this logo", "put this photo on the page", "agrega esta imagen", "usa este logo"). Finds the rendered width in code, resizes with sharp (lanczos3) to WebP or keeps SVG, renders it without re-encoding, and reports dimensions and weight.
---

# Add asset

Every asset goes through **one script** that applies the same rules every time. Never resize or convert by hand, and never let the framework re-encode the result.

## 1. Make sure the script exists

Look for an `asset:add` script in `package.json` (the app's or the root's). If there is none, offer to add it, and on yes:

- `sharp@latest` as a dev dependency (and `svgo@latest` if the repo has SVGs). Read sharp's current resize/WebP docs first.
- `scripts/optimize-asset.mjs` (or the repo's scripts dir) plus `"asset:add": "node scripts/optimize-asset.mjs"`, meeting these requirements:
  - **Input**: source file path, `--width <rendered px>` (largest display width), `--kind photo|flat` (photo = photographic; flat = illustration, screenshot, text, logo, flat art), `--name <kebab-name>`, `--out <dir>`, `--force`.
  - **Raster**: resize to `2 × width` with `kernel: 'lanczos3'`, never enlarge past the source; output WebP, lossless for `flat`, `quality: 90` lossy for `photo`; strip metadata.
  - **SVG**: keep SVG; optimize with svgo if installed; no rasterizing.
  - **Safety**: stop if the output exists unless `--force`; name files in lowercase after what they show.
  - **Output**: print source and output dimensions and file size (KB) before and after, and the output path.
- Run it once on a sample, commit it with the rest of the change (Conventional Commit, hooks pass).

## 2. Find the rendered size

Read the code that will render the asset (component, page, CSS, Tailwind classes) and find its **largest display width across breakpoints** (e.g. `w-full` inside `max-w-3xl` → 768 px; a 48 px icon → 48). If it is not rendered yet, ask where it goes or agree the size first. Pasted images arrive as files in the session's attachments folder; use that path.

## 3. Optimize

- Decide `--kind` by content: photos → `photo`; illustrations, text, screenshots, logos, flat art → `flat`. Vectors stay SVG.
- Name after what it shows, lowercase kebab-case (`team-offsite`, `logo-dark`), in the repo's image dir (`AGENTS.md`, else `public/images/`).
- Run `npm run asset:add -- <file> --width <px> --kind <kind> --name <name>`. If it reports the file exists, ask before rerunning with `--force`.

## 4. Render without re-encoding

Use the framework's image component with real `width`/`height` (the output's dimensions, displayed at the rendered size), meaningful `alt` (or `alt=""` if decorative), and no second encode: e.g. `next/image` with `unoptimized`. Lazy-load below the fold; above-the-fold hero images get priority/eager loading.

## 5. Check and report

- Look at the result at the rendered size next to the original: no blur, banding or lost detail. If a lossless file is much heavier than expected for a photo-like image, try `photo`; if lossy shows artifacts on text, use `flat`.
- Run the page's e2e spec (both viewports) and capture proof.
- Report: name, path, kind, rendered width, output dimensions, size before → after.
