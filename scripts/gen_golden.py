"""Regenerate fixtures/golden/*.model.json from the Python implementation.

Both the Python and the Node adapters must reproduce these files exactly.
Run from the repo root: python/.venv/bin/python scripts/gen_golden.py
"""
import json
from pathlib import Path

from veneer import detect_resources, load_spec

fx = Path(__file__).resolve().parents[1] / "fixtures"
for src in sorted(fx.glob("*.json")):
    spec = load_spec(src)
    model = detect_resources(spec).to_dict(title=spec.get("info", {}).get("title", ""))
    out = fx / "golden" / f"{src.stem}.model.json"
    out.write_text(json.dumps(model, indent=1, sort_keys=True) + "\n")
    print("wrote", out.relative_to(fx.parent))
