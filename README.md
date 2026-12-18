# Pocket Town

[Open Pocket Town](https://mb4828.github.io/pocket-mart/)

Choose a storefront to start a five-customer shift. Use the house button to return to town. Each location saves its own progress on this device and shares the sound setting.

- **Pocket Mart** — Tap or drag groceries and coupons onto the scanner. Take cards at the reader or count out exact change in US dollars.
- **Pocket Eats** — Match the customer's burrito bowl. Tap or drag meat to one of four grills, flip it once, then tap or drag the cooked portion to the bowl. Cook ahead for later customers in the same shift. Tap or drag other ingredients to the bowl and tap a selected bin to remove it. Each bowl earns 100 points minus 20 per incorrect serve, with a minimum of 20. Orders grow from three to six ingredients over successive shifts.

Open the site online once and let it finish loading to play both games offline. Use your browser’s install or Add to Home Screen option for a standalone app.

## Development

Use Node.js 22.12+ and npm. Run `npm ci` and `npm run dev`. Run `npm test` with Google Chrome installed to check shifts, touch input, progress and offline navigation. Run `npm run build` to produce a root-hosted static site in `dist/`.

The town starts in `index.html` and `town/`. Each location in `games/` owns its HTML, styles, game logic and save key. Import `shared/app.js` for fonts, sound, storage and service worker registration. Customer sprites live in `public/art/residents/`.

To add a location, link its directory from town, add its HTML entry to `vite.config.js` and add a Playwright spec under `tests/`. The service worker precaches the entire build.

## GitHub Pages

Pushes to `main` deploy one site through GitHub Actions. The Pages build uses the GitHub repository name for its base path. Locally, `npm run build:pages` defaults to `/pocket-mart/`. Preview it with `npx vite preview --mode pages`.
