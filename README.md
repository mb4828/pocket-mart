# Pocket Mart

[Play Pocket Mart](https://mb4828.github.io/pocket-mart/)

Tap groceries and coupons or drag them onto the scanner. Tap the customer’s card or drag it onto the reader. For cash payments, count change in US dollars. Each shift has five customers. The question-mark button explains scoring.

Progress and sound preferences are stored locally when the browser allows storage.

Open Pocket Mart online once so your browser can cache the game. After that, you can reopen it offline or install it using your browser’s install or Add to Home Screen option.

## Development

Use Node.js 22.12+ and npm. Run `npm ci` and `npm run dev` to start Vite. Run `npm run build` to produce the static website in `dist/`. Serve the website at the root of a domain.

Run `npm test` to check gameplay. The Playwright tests use installed Google Chrome and cover five viewport widths, full shifts, repeated payments, incorrect change, saved progress and mobile touch input.

## GitHub Pages

Pushes to `main` automatically build and deploy the site using GitHub Actions. Run `npm run build:pages` to build for the `/pocket-mart/` path locally, then `npx vite preview --base=/pocket-mart/` to preview it.
