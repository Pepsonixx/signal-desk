#!/usr/bin/env python3
"""Fetch TradingView data once and save it as static/data.json.
Used by the GitHub Action that publishes the site to Neocities (static hosts
can't call TradingView themselves, so the page reads this file instead)."""
import json
import os
import sys

import server

out = os.path.join(server.STATIC, "data.json")
payload = server.get_data(force=True)
if len(payload["stocks"]) < 10:
    sys.exit("Only %d stocks returned - not publishing." % len(payload["stocks"]))
with open(out, "w", encoding="utf-8") as f:
    json.dump(payload, f, separators=(",", ":"))
print("Wrote %s: %d stocks, dropped columns: %s" % (out, len(payload["stocks"]), payload["dropped_columns"] or "none"))
