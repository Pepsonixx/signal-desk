# Signal Desk — stock picker powered by TradingView data

## Run it (2 minutes, free, no API key)
1. Install Python 3.8+ if you don't have it (python.org). Nothing else is needed.
2. Unzip this folder, open a terminal in it and run:
   - Mac/Linux: `python3 server.py`
   - Windows:  `python server.py`
3. Your browser opens http://localhost:8000. Data refreshes every 5 minutes (or press Refresh).

Test the TradingView connection only: `python3 server.py --check`

## What you get
- **Horizons:** 1 day, 1 week, 1 month (default), 6 months, 1 year.
- **Risk level:** Conservative / Balanced / Aggressive. This changes which stocks qualify, how they're ranked and how money is split between them.
- **Portfolio summary:** expected profit in $ for the amount you enter, chance of profit vs. loss, and bad/good cases (1-in-20 outcomes), with an outcome curve.
- **Picks:** each with a short company description, links to TradingView and the company website, TradingView group (sector › industry), how much to put in, and why it was picked.
- **Segments:** Defense, Space, AI platforms, Chips, Pharma, Biotech, Research & MedTech, Cybersecurity, Power for AI, Quantum.
- **Screener:** all ~80 stocks, sortable and searchable, filterable by segment or TradingView group.
- **Details panel:** live TradingView chart and technical gauge, ratings on every timeframe, analyst targets, fundamentals and what drives the signal.

## Customize
- Add or remove stocks/segments in `universe.json` (format: `"tv": "NASDAQ:TICKER"`).
- Model weights per horizon: `HZ` in `static/index.html`. Risk limits: `RISK`.

## Put it on Neocities (free)
Neocities free sites can't call TradingView from the page, so a free GitHub Action fetches the data
every 30 minutes on US trading days and uploads `index.html` + `data.json` into a **`stocks/` folder**
of your Neocities site (your existing homepage is not touched).

1. Create a new GitHub repo and upload everything in this folder, including the hidden `.github` folder.
2. Neocities → Settings → your site → **API** → generate an API key and copy it.
3. GitHub repo → Settings → Secrets and variables → Actions → **New repository secret**:
   name `NEOCITIES_API_KEY`, value = the key.
   (Optional: add a *variable* `NEOCITIES_DIR` to use a folder name other than `stocks`.)
4. GitHub repo → Actions → "Update stock data on Neocities" → **Run workflow**.
5. Open `https://YOURSITE.neocities.org/stocks/`.

Notes: GitHub may start scheduled runs a few minutes late, and pauses schedules in repos with no
activity for 60 days (re-enable in the Actions tab). The page shows when the data was last updated.

## Other hosting
Any host that runs Python (Render, Railway, Fly.io, a VPS) can run the live version:
`python3 server.py --host 0.0.0.0 --no-browser` (port from the PORT environment variable).

## Notes
- Data comes from TradingView's public screener endpoint (the one tradingview.com/screener uses). It's unofficial and may be delayed or changed by TradingView. If a field disappears, the server drops it and the page tells you which.
- Not financial advice. Predictions are statistical estimates, not guarantees.
