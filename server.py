#!/usr/bin/env python3
"""
Signal Desk - local server for the stock-picker website.

Run:   python3 server.py            (then open http://localhost:8000)
       python3 server.py --port 9000
       python3 server.py --check    (test the TradingView connection and exit)

Needs only Python 3.8+ (no pip installs, no API key). It pulls free screener
data from TradingView's public scanner endpoint (the same one tradingview.com/screener
uses), merges it with universe.json and serves it to the web page at /api/data.
"""
import argparse
import json
import os
import re
import sys
import threading
import time
import urllib.error
import urllib.request
import webbrowser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

HERE = os.path.dirname(os.path.abspath(__file__))
STATIC = os.path.join(HERE, "static")
UNIVERSE = os.path.join(HERE, "universe.json")
TV_URL = os.environ.get("TV_SCAN_URL", "https://scanner.tradingview.com/america/scan")
CACHE_SECONDS = 120

# Columns requested from TradingView. Any column TradingView rejects is dropped
# automatically and reported back to the page, so the site keeps working.
COLUMNS = [
    "name", "description", "logoid", "exchange", "type", "sector", "industry",
    "close", "change", "currency", "volume", "average_volume_30d_calc", "market_cap_basic",
    # TradingView technical ratings (-1 strong sell .. +1 strong buy) on several timeframes
    "Recommend.All", "Recommend.MA", "Recommend.Other",
    "Recommend.All|60", "Recommend.All|240", "Recommend.All|1W", "Recommend.All|1M",
    "Recommend.MA|1W", "Recommend.Other|1W",
    # indicators
    "RSI", "RSI|1W", "ADX", "MACD.macd", "MACD.signal", "SMA20", "SMA50", "SMA200", "EMA20",
    "price_52_week_high", "price_52_week_low",
    # performance
    "Perf.W", "Perf.1M", "Perf.3M", "Perf.6M", "Perf.YTD", "Perf.Y",
    # risk
    "Volatility.D", "Volatility.W", "Volatility.M", "beta_1_year",
    # fundamentals / value
    "price_earnings_ttm", "price_sales_ratio", "price_book_fq", "enterprise_value_ebitda_ttm",
    "earnings_per_share_diluted_ttm", "earnings_per_share_diluted_yoy_growth_ttm",
    "total_revenue_yoy_growth_ttm", "gross_margin", "net_margin", "return_on_equity",
    "debt_to_equity", "dividend_yield_recent", "earnings_release_next_date",
    # analyst consensus (1 = strong buy .. 5 = strong sell) and price target
    "recommendation_mark", "price_target_average", "price_target_high", "price_target_low",
]

_cache = {"t": 0, "payload": None}
_lock = threading.Lock()


def load_universe():
    with open(UNIVERSE, "r", encoding="utf-8") as f:
        return json.load(f)


def _post(body):
    req = urllib.request.Request(
        TV_URL,
        data=json.dumps(body).encode("utf-8"),
        headers={
            "Content-Type": "application/json",
            "Accept": "application/json",
            "Origin": "https://www.tradingview.com",
            "Referer": "https://www.tradingview.com/",
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
                          "(KHTML, like Gecko) Chrome/130.0 Safari/537.36",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=25) as r:
            return json.loads(r.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        text = e.read().decode("utf-8", "replace")
        try:
            return json.loads(text)
        except ValueError:
            return {"error": "HTTP %s: %s" % (e.code, text[:300])}


def scan(body, columns, dropped):
    """POST to TradingView, removing any column it says is unknown, then retrying."""
    cols = list(columns)
    for _ in range(25):
        body["columns"] = cols
        res = _post(body)
        err = res.get("error") if isinstance(res, dict) else None
        if not err and res.get("data") is not None:
            return res["data"], cols
        m = re.search(r'["“\']([A-Za-z0-9_.|\-]+)["”\']', str(err or ""))
        bad = m.group(1) if m else None
        if bad and bad in cols:
            cols.remove(bad)
            dropped.append(bad)
            continue
        if res.get("data") is None and not err:
            return [], cols
        raise RuntimeError("TradingView error: %s" % err)
    raise RuntimeError("TradingView kept rejecting columns")


def fetch_all():
    uni = load_universe()
    stocks = uni["stocks"]
    dropped = []
    by_symbol = {}

    data, cols = scan({"symbols": {"tickers": [s["tv"] for s in stocks], "query": {"types": []}},
                       "range": [0, 1000]}, COLUMNS, dropped)
    for row in data:
        by_symbol[row["s"]] = dict(zip(cols, row["d"]))

    # Fallback: find stocks whose exchange prefix was wrong by searching on the ticker.
    missing = [s for s in stocks if s["tv"] not in by_symbol]
    resolved = {}
    if missing:
        names = [s["tv"].split(":")[-1] for s in missing]
        try:
            data2, cols2 = scan({
                "markets": ["america"],
                "filter": [{"left": "name", "operation": "in_range", "right": names},
                           {"left": "exchange", "operation": "in_range", "right": ["NASDAQ", "NYSE", "AMEX"]}],
                "range": [0, 500],
            }, cols, dropped)
            for row in data2:
                rec = dict(zip(cols2, row["d"]))
                tick = row["s"].split(":")[-1]
                # keep the most liquid listing per ticker
                prev = resolved.get(tick)
                if prev is None or (rec.get("volume") or 0) > (prev[1].get("volume") or 0):
                    resolved[tick] = (row["s"], rec)
        except Exception as e:  # fallback is best effort
            print("  fallback lookup failed:", e)

    out = []
    for s in stocks:
        sym, rec = s["tv"], by_symbol.get(s["tv"])
        if rec is None:
            hit = resolved.get(s["tv"].split(":")[-1])
            if hit:
                sym, rec = hit
        if rec is None:
            continue
        item = {k: v for k, v in s.items()}
        item["tv"] = sym
        item["d"] = rec
        out.append(item)

    return {
        "source": "TradingView screener (scanner.tradingview.com)",
        "updated": int(time.time() * 1000),
        "segments": uni.get("segments", {}),
        "dropped_columns": sorted(set(dropped)),
        "missing": [s["tv"] for s in stocks if s["tv"].split(":")[-1] not in
                    {x["tv"].split(":")[-1] for x in out}],
        "stocks": out,
    }


def get_data(force=False):
    with _lock:
        if not force and _cache["payload"] and time.time() - _cache["t"] < CACHE_SECONDS:
            return _cache["payload"]
        payload = fetch_all()
        _cache.update(t=time.time(), payload=payload)
        return payload


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=STATIC, **kw)

    def log_message(self, fmt, *args):
        if "/api/" in (args[0] if args else ""):
            sys.stderr.write("  %s\n" % (fmt % args))

    def _json(self, code, obj):
        body = json.dumps(obj).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if self.path.startswith("/api/universe"):
            try:
                self._json(200, load_universe())
            except Exception as e:
                self._json(500, {"error": str(e)})
            return
        if self.path.startswith("/api/data"):
            try:
                self._json(200, get_data(force="refresh=1" in self.path))
            except Exception as e:
                self._json(502, {"error": str(e)})
            return
        return super().do_GET()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--port", type=int, default=int(os.environ.get("PORT", 8000)))
    ap.add_argument("--host", default=os.environ.get("HOST", "127.0.0.1"))
    ap.add_argument("--check", action="store_true", help="test TradingView and exit")
    ap.add_argument("--no-browser", action="store_true")
    a = ap.parse_args()

    if a.check:
        p = get_data(force=True)
        print("OK: %d stocks from TradingView" % len(p["stocks"]))
        if p["dropped_columns"]:
            print("Columns TradingView rejected (ignored):", ", ".join(p["dropped_columns"]))
        if p["missing"]:
            print("Not found:", ", ".join(p["missing"]))
        s = p["stocks"][0] if p["stocks"] else None
        if s:
            print("Sample:", s["tv"], {k: s["d"].get(k) for k in ("close", "Recommend.All", "Perf.1M")})
        return

    srv = ThreadingHTTPServer((a.host, a.port), Handler)
    url = "http://localhost:%d" % a.port
    print("Signal Desk running at %s  (Ctrl+C to stop)" % url)
    if not a.no_browser:
        threading.Timer(0.8, lambda: webbrowser.open(url)).start()
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        print("\nStopped.")


if __name__ == "__main__":
    main()
