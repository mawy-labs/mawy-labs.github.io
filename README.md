# Mawy Labs — mawylabs.com

Source for the Mawy Labs website: an independent, community-driven AI research initiative for Turkmenistan building open Turkmen speech and language foundations.

Static single-page site (HTML/CSS + one canvas script) served by GitHub Pages from `main` at https://mawylabs.com/.

## Structure

- `index.html` — hero, Models, Datasets & Tools, Sesim, Contribute & Collaborate, Research Principles, footer
- `assets/` — Inter font, favicons, Open Graph image, verbatim `sesim-orb.js` canvas animation
- `LICENSE` — Apache-2.0

## Brand & interaction notes

- Mawy Labs palette: Mawy Blue `#16B8F3` (1:1 tile only), Deep Mawy `#0095D9` (labels/links), Paper White `#F5F5F7`, surfaces `#FFFFFF`, Ink Black `#000000`, hairline `#E2E8F0`, muted `#525866`. Inter + mono, 0px corners, flat color only (no shadows or CSS gradients).
- Sesim is strictly isolated in `#sesim`: Ink Black `#000000` + Sesim Mint `#8FE3B0`, verbatim `sesim-icon.svg`, and the real `assets/sesim-orb.js` canvas with Idle / Listening / Thinking / Speaking state buttons. Never use Mint outside `#sesim` or Mawy Blue inside it.
- Site is English-only.
- Theme: light by default, follows `prefers-color-scheme` until manually toggled in the header (persisted in `localStorage` as `mawy-theme`). Dark mode uses an Ink Black canvas (`#0B0C0E`), dark surfaces (`#121418`), hairline `#272C33`, Paper White ink (`#F5F5F7`) and Mawy Blue accents. `#sesim` stays pure `#000000` + Mint in both themes.

## Local preview

```bash
python3 -m http.server 8137
# open http://127.0.0.1:8137/
```

## License

Apache License 2.0 — Copyright 2026 Mawy Labs contributors. See `LICENSE`.
