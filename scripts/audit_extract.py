#!/usr/bin/env python3
"""Summarise extracted/ into extracted/audit.json: SKU codes, page sections, spec signals, image res.
Usage: python3 -I scripts/audit_extract.py"""
import json, re
from pathlib import Path

ROOT = Path("extracted")
SKU = re.compile(r"\b(AR(?:DL|SR|SE)?[\s-]?\d{2,4}[A-Z]?(?:-[SD])?|A-\d{3}-\d|SEC\.?\s?NO\.?\s?\d{4})\b")
SECTION = re.compile(r"^(?:[A-Z0-9][A-Z0-9 &+/'-]{4,48})$")
SPEC = {
    "material": re.compile(r"(SS[\s.-]?304|SS[\s.-]?316|Stainless Steel \d{3}|Mild Steel|Aluminium|Aluminum|6063)", re.I),
    "glass_mm": re.compile(r"Glass Thickness[^\n]{0,20}?(\d{1,2}(?:\s*(?:to|-|&)\s*\d{1,2})?)\s*mm", re.I),
    "load_kg": re.compile(r"(?:wt\.? upto|Weight Capacity|Loading Capacity|Up to)\s*(\d{2,3}(?:\s*to\s*\d{2,3})?)\s*kg", re.I),
    "finish": re.compile(r"\b(BLACK(?: MATT)?|BRIGHT GOLD|ROSE ?GOLD|CHAMPAGNE|SATIN|POLISH(?:ED)?|GOLD|BRUSH(?:ED)?)\b", re.I),
    "price": re.compile(r"\b\d{3,6}\.00\b"),
}
STOP = {"PREMIUM", "GLASS", "DOOR", "HARDWARE", "SOLUTIONS", "ACRON HARDWARE COMPANY",
        "PRODUCT", "DESCRIPTION", "MATERIAL LIST", "FINISHES", "FEATURES", "HARDWARE COMPANY"}


def norm_sku(s):
    s = re.sub(r"\s+", " ", s.upper()).replace("SEC.NO.", "SEC NO").replace("SEC. NO.", "SEC NO")
    return re.sub(r"^(AR(?:DL|SR|SE)?)[\s-]?(\d)", r"\1-\2", s)


out = {}
for d in sorted(p for p in ROOT.iterdir() if p.is_dir() and not p.name.startswith("_")):
    pages = json.loads((d / "pages.json").read_text())
    doc = {"pages": [], "skus": set(), "img_res": []}
    for pg in pages:
        txt = pg["text"] + "\n" + pg.get("native_text", "")
        skus = sorted({norm_sku(m) for m in SKU.findall(txt)})
        secs = []
        for ln in pg["text"].splitlines():
            ln = ln.strip(" -—|*")
            if SECTION.match(ln) and ln not in STOP and sum(c.isalpha() for c in ln) >= 5:
                secs.append(ln)
        specs = {k: sorted({m if isinstance(m, str) else m[0] for m in r.findall(txt)})[:8]
                 for k, r in SPEC.items()}
        specs["price"] = len(r"{}".format(SPEC["price"].findall(txt)) and SPEC["price"].findall(txt))
        doc["skus"].update(skus)
        doc["img_res"] += [(i["w"], i["h"]) for i in pg["images"]]
        doc["pages"].append({"page": pg["page"], "sections": secs[:6], "skus": skus, **specs})
    doc["skus"] = sorted(doc["skus"])
    res = doc["img_res"]
    doc["img_summary"] = {"count": len(res),
                          "lt_500px": sum(min(w, h) < 500 for w, h in res),
                          "500_1000px": sum(500 <= min(w, h) < 1000 for w, h in res),
                          "ge_1000px": sum(min(w, h) >= 1000 for w, h in res)}
    del doc["img_res"]
    out[d.name] = doc
(ROOT / "audit.json").write_text(json.dumps(out, indent=1))
for k, v in out.items():
    print(f"{k}: {len(v['skus'])} codes, images {v['img_summary']}")
