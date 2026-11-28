# thesis
PhD Dissertation of Sejin Kim

**Reproducible Deep Learning for Head and Neck Radiotherapy**, Department of Medical Biophysics, University of Toronto (2026).

## Website

`docs/` holds the thesis as a single scrolling web page (`docs/index.html` plus WebP figures in `docs/figures/`).
It can be served as-is with GitHub Pages (Settings → Pages → deploy from branch, folder `/docs`).

To preview locally:

```bash
python3 -m http.server -d docs 8000
```

## Deploying to Cloudflare Workers

Live at <https://thesis.sejin.kim> (<https://dr.sejin.kim> redirects there), served by a Worker named `thesis` (`wrangler.jsonc`).
The page and figures are bundled into the Worker script itself (`tools/worker/`): `npm run deploy`
regenerates `build/worker/manifest.js` from `docs/` and uploads one script. This avoids Wrangler's
static-assets upload, which authenticates with a temporary upload token that some proxies overwrite.
The free plan caps a script at 3 MB compressed; the current bundle is about 2.9 MB, so lower
`MAX_FIG_WIDTH` or `WEBP_QUALITY` in `tools/build_site.py` if figures are added.

With `CLOUDFLARE_API_TOKEN` (the "Edit Cloudflare Workers" template: Workers Scripts and Workers
Routes edit on the `sejin.kim` zone) and `CLOUDFLARE_ACCOUNT_ID` set:

```bash
npm install
npm run deploy
```

## Rebuilding from the manuscript

The page is generated from the dissertation `.docx`. Requires `pandoc` and Python with `beautifulsoup4` and `Pillow`.

```bash
python3 tools/build_site.py path/to/thesis.docx
```

- `tools/build_site.py` converts the manuscript, groups figures and tables with their captions, links in-text
  citations to the reference list and figure/table/section mentions to their targets, and assembles the page.
- `tools/src/` holds the page template, stylesheet, script, and the interactive figures (cohort dot grid,
  negative-control explorer, SCARF slope chart, iENE forest plot, threshold explorer, Dosarex pipeline).
- Chapter openers (kicker, hypothesis, headline numbers) are written in the `CHAPTERS` table at the top of
  `tools/build_site.py`; every figure there is quoted from the thesis text.
