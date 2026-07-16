# Tradewind

A small, fictional **stockbroking** web app — a demo codebase for
[Nowik](https://github.com/ronak-ag19/nowik) to generate Help Center articles,
screenshots, and video from.

Not a real broker. No backend, no real money — all market and account data is
mock and resets on reload.

## Flows a user can do
- **Complete KYC** — a 3-step identity/bank verification form
- **Add funds** — top up the account via UPI / net banking / card
- **Place a buy order** — pick a stock, choose quantity and order type, review, and place it
- **Set a price alert** — get notified when a stock crosses a target price

## Stack
Plain HTML + CSS + vanilla JS, hash-routed, no build step — served directly by
GitHub Pages.

- `index.html` — app shell + screen templates
- `css/styles.css` — styling
- `js/data.js` — mock market/account data
- `js/app.js` — router + flow logic

## Run locally
Open `index.html` in a browser, or serve the folder with any static server.
