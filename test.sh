#!/bin/sh
# Checks the export is whole: the catalogue parses and no model source is empty.
set -e
cd "$(dirname "$0")"
python3 - <<'PY'
import json, pathlib, sys
rows = json.load(open("catalogue/rows.json"))
rows = rows["rows"] if isinstance(rows, dict) and "rows" in rows else rows
assert len(rows) > 0, "catalogue is empty"
empty = [str(p) for p in pathlib.Path("shelves").rglob("*") if p.is_file() and p.stat().st_size == 0]
assert not empty, f"empty files: {empty[:5]}"
models = [p for p in pathlib.Path("shelves").glob("*/models/*") if p.is_dir()]
assert models, "no models"
print(f"ok: {len(rows)} catalogue rows, {len(models)} model folders")
PY
