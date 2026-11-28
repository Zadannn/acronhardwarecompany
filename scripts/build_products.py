#!/usr/bin/env python3
"""Build /data/products/*.json + /public/products/<slug>/* from Acron's raw catalogs.

Deterministic: same PDFs in -> same JSON out. Re-run after catalog changes:
    python3 -I scripts/build_products.py            # parse + write
    python3 -I scripts/build_products.py --dry-run  # parse + print summary only

Sources (reference_assets/AHC present catalogues/):
  * Acron Catalog 2022 (2).pdf            -> glass-hardware (+ spigots -> railing-accessories)
  * RAILING-ACRON.pdf                     -> railing-profiles (vector text + SVG drawings)
  * ACRON_SLIM_PROFILE_CATALOGUE_...pdf   -> slim-profiles (OCR of scanned pages)
Human corrections live in scripts/data/overrides.json (applied last, never overwritten).
Products hand-added later (file has "manual": true) are never touched by this script.
"""
import difflib, io, json, re, sys
from pathlib import Path

import pymupdf
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "reference_assets" / "AHC present catalogues"
CACHE = ROOT / "extracted" / "_ocr_cache"
OUT_DATA = ROOT / "data" / "products"
OUT_IMG = ROOT / "public" / "products"
OVR = json.loads((ROOT / "scripts/data/overrides.json").read_text())
DRY = "--dry-run" in sys.argv

PDF_2022 = SRC / "Acron Catalog 2022 (2).pdf"
PDF_RAIL = SRC / "RAILING-ACRON.pdf"
PDF_SLIM = SRC / "ACRON_SLIM_PROFILE_CATALOGUE_REVISED_2026.pdf"


# ----------------------------------------------------------------------------- helpers
def slugify(s):
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")


def ocr_words(pdf: Path, pno: int, dpi=300):
    """OCR words for a page, cached as JSON (x0,y0,x1,y1,text,block,line,word)."""
    CACHE.mkdir(parents=True, exist_ok=True)
    f = CACHE / f"{slugify(pdf.stem)}_p{pno + 1:02d}.json"
    if f.exists():
        return json.loads(f.read_text())
    page = pymupdf.open(pdf)[pno]
    tp = page.get_textpage_ocr(dpi=dpi, full=True, language="eng")
    words = [list(w) for w in page.get_text("words", textpage=tp)]
    f.write_text(json.dumps(words))
    return words


def ocr_region(pdf: Path, pno: int, frac, scale=3):
    """Tesseract on an upscaled crop (fractions of page) - better on small scanned labels."""
    import subprocess, tempfile
    CACHE.mkdir(parents=True, exist_ok=True)
    f = CACHE / f"{slugify(pdf.stem)}_p{pno + 1:02d}_{'_'.join(str(int(v * 100)) for v in frac)}.txt"
    if f.exists():
        return f.read_text()
    page = pymupdf.open(pdf)[pno]
    r = page.rect
    img = render_clip(page, pymupdf.Rect(r.width * frac[0], r.height * frac[1], r.width * frac[2], r.height * frac[3]), dpi=150)
    img = img.convert("L").resize((img.width * scale, img.height * scale), Image.LANCZOS)
    with tempfile.NamedTemporaryFile(suffix=".png") as t:
        img.save(t.name)
        txt = subprocess.run(["tesseract", t.name, "-", "--psm", "6"], capture_output=True, text=True).stdout
    f.write_text(txt)
    return txt


def lines_of(words):
    """Group words into visual lines -> [(y0, x0, text)] sorted top-down."""
    groups = {}
    for w in words:
        groups.setdefault((w[5], w[6]), []).append(w)
    out = []
    for ws in groups.values():
        ws.sort(key=lambda w: w[0])
        out.append((min(w[1] for w in ws), ws[0][0], " ".join(w[4] for w in ws)))
    return sorted(out)


JUNK = re.compile(r"^[\s+“”\"*¢%<>=~@#&‘’'«»|_;:,.\-—–•●©®°!?(){}\[\]]+")
LOGO = re.compile(r"(a|e|o|s|g)?(c|C)(r|f|T)\s?(o|O|a)?\s?(r|n|ri|rn|ori)|acro|ecro|ocr|cror|scron|auton|aceon", re.I)


def clean(line):
    line = JUNK.sub("", line).strip()
    line = re.sub(r"\s+", " ", line)
    line = line.replace("S.S", "SS").replace("§.S", "SS").replace("5S 304", "SS 304").replace("$s 304", "SS 304")
    line = line.replace("SSS 304", "SS 304").replace("Spice Plate", "Splice Plate").replace("Connter Sunk", "Countersunk")
    line = line.replace("Blot", "Bolt").replace("Proxy Coated", "Epoxy Coated").replace("Suppor ", "Support ")
    line = re.sub(r"\s*[—–-]{1,3}\s*(?=\d)", "–", line) if re.search(r"\d\s*[—–-]{1,3}\s*\d", line) else line  # "700 —- 900" -> "700–900"
    return re.sub(r"(\d)\s*0\b(?=\s*Hinge|$)", r"\1°", line) if False else line


def is_noise(line):
    alpha = re.sub(r"[^A-Za-z]", "", line)
    if len(alpha) < 3:
        return True
    if LOGO.search(line) and len(line.split()) <= 3 and not re.search(r"(Glass|Lock|Door|Hinge|Patch)", line):
        return True
    return False


def save_webp(img: Image.Image, path: Path, max_w=1400):
    if DRY:
        return
    path.parent.mkdir(parents=True, exist_ok=True)
    if img.width > max_w:
        img = img.resize((max_w, int(img.height * max_w / img.width)), Image.LANCZOS)
    img.convert("RGB").save(path, "WEBP", quality=86, method=6)


def render_clip(page, rect, dpi=220):
    pix = page.get_pixmap(dpi=dpi, clip=rect)
    return Image.open(io.BytesIO(pix.tobytes("png")))


def web_path(p: Path):
    return "/" + p.relative_to(ROOT / "public").as_posix()


def num(s):
    try:
        return float(s.replace(",", ""))
    except ValueError:
        return None


# ----------------------------------------------------------------------------- spec mining
def mine_specs(text):
    t = " ".join(text) if isinstance(text, list) else text
    spec = {}
    if re.search(r"\b304\b", t):
        spec["material_grade"] = "SS 304"
    elif re.search(r"brass", t, re.I):
        spec["material_grade"] = "Brass"
    elif re.search(r"alumin", t, re.I):
        spec["material_grade"] = "Aluminium"
    elif re.search(r"mild\s*steel", t, re.I):
        spec["material_grade"] = "Mild Steel"
    m = re.search(r"(\d{1,2})\s*(?:mm)?\s*(?:to|&|~|-)\s*(\d{1,2})\s*mm\s*glass|glass thickness\s*(\d{1,2})\s*(?:to|-)\s*(\d{1,2})|glass thickness\s*(\d{1,2})\s*mm|for\s*(\d{1,2})\s*mm\s*&\s*(\d{1,2})", t, re.I)
    if m:
        g = [int(x) for x in m.groups() if x]
        spec["glass_thickness_mm"] = {"min": min(g), "max": max(g)}
    m = re.findall(r"(\d{2,3})\s*(?:to\s*(\d{2,3}))?\s*kgs?\b", t, re.I)
    if m:
        spec["load_capacity_kg"] = max(int(b or a) for a, b in m)
    m = re.search(r"(\d{2,4})\s*[x×]\s*(\d{2,4})\s*[x×]\s*(\d{2,4})", t)
    if m:
        spec["dimensions_mm"] = " × ".join(m.groups())
    return spec


FIN_MAP = [
    (r"rose\s*gold", "rose-gold"), (r"\bgold\b", "gold"), (r"\bblack\b", "black-matt"),
    (r"mirror", "mirror-brass"), (r"epoxy", "epoxy-coated"),
]


# ============================================================================= 2022 glass hardware
PAGES_2022 = {
    2: ("floor-springs", "Floor Spring Combo"), 3: ("floor-springs", "Floor Spring Combo"),
    4: ("floor-springs", "Floor Spring"), 5: ("shower-hinges", "Shower Hinge"),
    6: ("patch-fittings", "Patch Fitting"), 7: ("sliding-systems", "Sliding Door Roller"),
    8: ("sliding-systems", "Sliding System"), 9: ("glass-door-locks", "Glass Door Lock"),
    10: ("glass-connectors", "Glass Connector (3 mm)"), 11: ("glass-connectors", "Glass Connector (4 mm)"),
    12: ("shower-accessories", "Shower Accessory"), 13: ("door-handles", "Glass Door Handle"),
    14: ("spider-fittings", "Spider Fitting"), 15: ("spider-fittings", "Spider Fitting"),
    16: ("spider-fittings", "Spider Fitting"), 17: ("sliding-tracks", "Sliding Track"),
}
IRREGULAR = {7, 8}
PAGE_MATERIAL = {7: "SS 304", 8: "SS 304", 10: "SS 304", 11: "SS 304", 14: "SS 304", 15: "SS 304", 16: "SS 304", 17: "Aluminium"}
CODE_LINE = re.compile(r"^\s*(A[Rr][A-Za-z]{0,4}[\s\-]*[A-Za-z]{0,3}[\s\-]*[0-9OoSIl]{1,5}[A-Za-z0-9]?(?:[\s\-]+\d{1,2}\b)?)")
NAME_CONT_STOP = re.compile(r"^(Hinge|Material|Glass Thickness|With SS|Secure|Weight|Door|Teflon|Installed|High|Finish|Stainless|Capsule|Flat|Suitable|Two point|Three point|Bar Dia|Metal|Mirror|SS|Polish|Satin|Proxy|Epoxy|Single Spring|Double Spring|German|\d|Fix Bolt|Countersunk|Articulated|Used|Central|Transparent|Ensures|No need|Easy|Firm)", re.I)
FEATURE_STARTERS = NAME_CONT_STOP


def norm_code(raw):
    s = re.sub(r"\s+", "", raw.upper())
    s = re.sub(r"-+", "-", s).rstrip("-")
    if s in OVR["code_fixes"]:
        return OVR["code_fixes"][s]
    m = re.match(r"^(AR[A-Z]*)-?(.+)$", s)
    if not m:
        return None
    pre, rest = m.groups()
    if not re.search(r"\d", rest):
        return OVR["code_fixes"].get(s)
    rest = re.sub(r"(?<=\d)O|O(?=\d)", "0", rest)
    if re.fullmatch(r"ST\d+", rest):
        rest = "ST" + rest[2:]
    fixed = f"{pre}-{rest}"
    return OVR["code_fixes"].get(fixed.replace("-", ""), fixed)


def table_rules(page):
    ys = set()
    for dr in page.get_drawings():
        for it in dr["items"]:
            if it[0] == "l" and abs(it[1].y - it[2].y) < 1 and abs(it[1].x - it[2].x) > 250:
                ys.add(round(it[1].y))
            if it[0] == "re" and it[1].height < 2 and it[1].width > 250:
                ys.add(round(it[1].y0))
    return sorted(ys)


def parse_2022():
    doc = pymupdf.open(PDF_2022)
    products = {}
    for pno, (sub, noun) in PAGES_2022.items():
        page = doc[pno - 1]
        W = ocr_words(PDF_2022, pno - 1)
        hdr = {}
        for w in sorted(W, key=lambda w: w[1]):  # first (top-most) header wins
            if w[4] in ("PRODUCT", "DESCRIPTION", "PER", "Price"):
                hdr.setdefault(w[4], w)
        if "PRODUCT" not in hdr:
            continue
        prod_x1 = hdr["PRODUCT"][2]
        desc_x0 = prod_x1 + 40
        per_x0 = hdr.get("PER", [411])[0] - 12
        price_x0 = hdr.get("Price", [458])[0] - 14
        top_hdr = hdr["PRODUCT"][3]
        dual = any(w[4].startswith("Polish") for w in W)
        rules = table_rules(page)

        prod_words = [w for w in W if w[0] < desc_x0 - 5 and w[1] > top_hdr]
        anchors = []
        for y0, x0, txt in lines_of(prod_words):
            m = CODE_LINE.match(txt)
            if not m:
                continue
            code = norm_code(m.group(1))
            if code and not re.match(r"^A-\d", code):
                anchors.append((y0, code))
        if pno in IRREGULAR:  # codes printed beside part labels, inside the description column
            for y0, x0, txt in lines_of([w for w in W if w[0] < per_x0 and w[1] > top_hdr]):
                m = re.search(r"\bAR(?:SR)?-\s?\d{3}\b", txt)
                if m and not any(abs(a[0] - y0) < 8 for a in anchors):
                    anchors.append((y0, norm_code(m.group(0))))
            anchors.sort()
        # de-dup anchors that are the same row (two lines of one code)
        rows = []
        for y0, code in anchors:
            if rows and abs(rows[-1][0] - y0) < 8:
                continue
            rows.append((y0, code))
        bands = []
        for i, (y0, code) in enumerate(rows):
            prev_y = rows[i - 1][0] if i else top_hdr
            above = [r for r in rules if prev_y + 4 < r <= y0 + 2 and y0 - r < (160 if pno in IRREGULAR else 95)]
            bands.append([above[-1] if above else y0 - 6, None, code])
        for i, b in enumerate(bands):
            b[1] = bands[i + 1][0] if i + 1 < len(bands) else page.rect.height - 40

        for top, bot, code in bands:
            inb = [w for w in W if top - 2 <= w[1] < bot - 2]
            desc = [clean(t) for _, _, t in lines_of([w for w in inb if desc_x0 <= w[0] < per_x0 - 3])]
            desc = [d for d in desc if not is_noise(d)]
            pw = [w for w in inb if w[0] >= price_x0]
            prices = [num(x) for x in re.findall(r"\d{3,6}(?:\.\d{2})?", " ".join(w[4] for w in sorted(pw, key=lambda w: (w[1], w[0]))))]
            prices = [p for p in prices if p and p >= 100]
            per_ft = bool(re.search(r"per\s*ft", " ".join(w[4] for w in pw), re.I))
            # name = first line (+ continuation)
            name_parts, feats = [], []
            for d in desc:
                if not name_parts:
                    name_parts.append(d)
                elif not feats and len(name_parts) < 3 and re.match(r"^(with|for|right|Doors?$|Wall$|Side|Plate|Lock & Handle|Strict)", d):
                    name_parts.append(d)
                elif not feats and len(name_parts) < 3 and len(d.split()) <= 5 and not NAME_CONT_STOP.match(d) \
                        and (name_parts[-1].endswith((",", "Both", "One Side", "Double", "for", "for the side", "Back", "Mortise")) or len(d.split()) <= 3):
                    name_parts.append(d)
                else:
                    if d.lower() == "duty" and feats:
                        feats[-1] += " Duty"
                    else:
                        feats.append(d)
            name = " ".join(name_parts).replace(" ,", ",").strip(" -")
            name = re.sub(r"\b(\d{2,3})\s*0?\s*(?=Hinge|$|,)", lambda m: m.group(1)[:-1] + "°" if m.group(1).endswith("0") and len(m.group(1)) == 3 and m.group(1) in ("900", "1350", "1800") else m.group(0), name)
            if not re.search(r"Hole|mm", name):
                name = re.sub(r"\b(90|135|180)(?!°)\b", r"\1°", name)
            name = re.sub(r"^[xX]\s+", "", name).strip(" \"'")
            name = " ".join(w.capitalize() if w.isupper() and len(w) > 2 and not re.search(r"\d", w) else w for w in name.split())
            full = desc + [code]
            spec = mine_specs(full)
            if not spec.get("material_grade") and pno in PAGE_MATERIAL:
                spec["material_grade"] = PAGE_MATERIAL[pno]
            finishes = sorted({fid for pat, fid in FIN_MAP if re.search(pat, " ".join(desc), re.I)})
            if dual or re.search(r"satin", " ".join(desc), re.I):
                finishes = sorted(set(finishes) | {"ss-satin"})
            variants = []
            if dual and len(prices) >= 2:
                variants = [{"label": "Satin", "finish": "ss-satin", "price_inr": prices[0]},
                            {"label": "Polish", "finish": "ss-polish", "price_inr": prices[1]}]
                finishes = sorted(set(finishes) | {"ss-satin", "ss-polish"})
            sku = code
            if pno in (2, 3):
                sku = code + "-CP"
                name = f"Floor Spring Combo Pack {code}" if not name or "COMBO" in name.upper() else name
            p = {
                "sku_code": sku, "name": name or f"{noun} {code}", "category": "glass-hardware",
                "sub_category": sub, "finishes": finishes, "material_grade": spec.get("material_grade"),
                "glass_thickness_mm": spec.get("glass_thickness_mm"), "load_capacity_kg": spec.get("load_capacity_kg"),
                "dimensions_mm": spec.get("dimensions_mm"), "features": feats[:8],
                "variants": variants, "price_inr": prices[0] if prices else None,
                "price_unit": "ft" if per_ft else "pc", "source_ref": f"acron-catalog-2022#p{pno}",
                "_crop": (pno - 1, top, bot, desc_x0) if pno in IRREGULAR else
                         (pno - 1, top, bot, desc_x0, "std"),
            }
            if pno == 3 and code == "AR-8000":  # finish variants of the AR 8000 combo
                fin = next((f for f in ("rose-gold", "gold", "black-matt") if f in finishes), None)
                base = products.setdefault(sku, p)
                if fin:
                    base.setdefault("variants", [])
                    base["variants"].append({"label": dict(gold="Gold", **{"rose-gold": "Rose Gold", "black-matt": "Black"})[fin],
                                             "finish": fin, "price_inr": p["price_inr"]})
                    base["finishes"] = sorted(set(base["finishes"]) | {fin})
                continue
            if sku in products:  # same code repeated on a page -> keep first, note
                continue
            if "Pivot" in name:
                p["sub_category"] = "floor-springs"
            if sku.startswith("ARDL") or "Lock" in name and sub == "sliding-systems":
                p["sub_category"] = "glass-door-locks"
            products[sku] = p

    # floor-spring combos: normalise names
    for sku, p in products.items():
        if sku.endswith("-CP"):
            base = sku[:-3]
            p["name"] = f"Floor Spring Combo Pack {base}" if not base.startswith("ARHP") else "SS 304 Hydraulic Patch Combo Pack"
            if p.get("variants"):
                p["variants"].insert(0, {"label": "Epoxy Coated", "finish": "epoxy-coated", "price_inr": p["price_inr"]})
                p["finishes"] = sorted(set(p["finishes"]) | {"epoxy-coated"})
        elif sku in ("AR-75", "AR-8000", "AR-9000"):
            p["name"] = f"Floor Spring {sku} (Spring Only)"
        elif sku == "ARHP-1000":
            p["name"] = "SS 304 Hydraulic Patch (Machine Only)"
    products.update(parse_automatic_door(doc))
    products.update(parse_spigots(doc))
    return products, doc


AUTO_LABELS = ["Type", "Model", "Loading Capacity", "Power Supply", "Sensor Type", "DC Motor", "Standard rail length",
               "Minimum Clear width", "Maximum Clear width", "Opening width", "Opening speed", "Closing speed",
               "Hold open time", "Force needed for manual", "Ambient Temp"]


def parse_automatic_door(doc):
    W = ocr_words(PDF_2022, 18)
    lines = [clean(t) for _, _, t in lines_of(W)]
    specs, cur = {}, None
    comps = []
    for ln in lines:
        lab = next((l for l in AUTO_LABELS if ln.lower().startswith(l.lower())), None)
        if lab:
            cur = lab
            specs[cur] = []
            continue
        if ln.startswith("INTELLIGENT"):
            cur = None
        if cur and ln and not ln.startswith("opening and closing"):
            specs[cur].append(ln)
        if not cur and not specs and re.match(r"^(Remote|Sensor|Timing Belt|Trolley Pulley|DoorStoper|Up and Down|Hanging|Motor|Tension|Connection|roller)", ln):
            comps.append(ln)
    table = {k: " / ".join(v) for k, v in specs.items() if v and k not in ("Type", "Model")}
    table["Ambient Temp"] = "−20 °C to +50 °C"
    table["Force needed for manual opening"] = table.pop("Force needed for manual", "<40 N / <50 N")
    txt = " ".join(lines)
    feat = re.search(r"PRODUCT FEATURES (.+)", txt)
    feats = [s.strip() + "." for s in (feat.group(1) if feat else "").split(".") if len(s.strip()) > 20][:6]
    price = num((re.search(r"(\d{5,6}\.\d{2})", txt) or [None, "0"])[1])
    return {"AR-150": {
        "sku_code": "AR-150", "name": "Automatic Sliding Door System", "category": "glass-hardware",
        "sub_category": "automatic-doors", "finishes": [], "material_grade": "Aluminium",
        "glass_thickness_mm": None, "load_capacity_kg": 150, "dimensions_mm": "Rail 2000 / 4000",
        "features": feats, "specs": table, "system_components": comps,
        "variants": [{"label": "Single Door (AR 150-S)", "price_inr": price},
                     {"label": "Double Door (AR 150-D)", "price_inr": None}],
        "price_inr": price, "price_unit": "set", "source_ref": "acron-catalog-2022#p19",
        "_crop": (18, 120, 330, 330)}}


SPIGOT_ROWS = [  # printed order on 2022 p18 (codes SG 101..109)
    ("SG-101", "Round Spigot 4\" – Floor to Glass Holder", "4\" (100 mm) round"),
    ("SG-102", "Round Spigot 9\" – Floor to Glass Holder", "9\" (225 mm) round"),
    ("SG-103", "Square Spigot 4\" – Floor to Glass Holder (Flat)", "4\" (100 mm) square"),
    ("SG-104", "Square Spigot 9\" – Floor to Glass Holder", "9\" (225 mm) square"),
    ("SG-105", "Wall to Track Glass Connector", None),
    ("SG-106", "Wall to Handrail Connector", None),
    ("SG-107", "Glass to Handrail Connector", None),
    ("SG-108", "Handrail Stud (Without Plate)", "45 × 45"),
    ("SG-109", "Handrail Stud (With Plate)", "45 × 45"),
]


def parse_spigots(doc):
    """2022 p18: rows anchored on table rules; prices read from the price column per row."""
    page = doc[17]
    W = ocr_words(PDF_2022, 17)
    rules = [r for r in table_rules(page) if r > 120]
    price_x0 = next(w[0] for w in W if w[4] == "Price") - 14
    bounds = [130] + rules + [page.rect.height - 40]
    bands = [(bounds[i], bounds[i + 1]) for i in range(len(bounds) - 1) if bounds[i + 1] - bounds[i] > 30]
    out = {}
    for (code, name, dims), (top, bot) in zip(SPIGOT_ROWS, bands):
        pw = " ".join(w[4] for w in sorted([w for w in W if top <= w[1] < bot and w[0] >= price_x0], key=lambda w: (w[1], w[0])))
        prices = [num(x) for x in re.findall(r"\d{3,5}\.\d{2}", pw)]
        variants = []
        if len(prices) >= 2:
            variants = [{"label": "Satin", "finish": "ss-satin", "price_inr": prices[0]},
                        {"label": "Polish", "finish": "ss-polish", "price_inr": prices[1]}]
        out[code] = {
            "sku_code": code, "name": name, "category": "railing-profiles", "sub_category": "railing-accessories",
            "finishes": ["ss-satin", "ss-polish"] if variants else ["ss-satin"], "material_grade": "SS 304",
            "glass_thickness_mm": {"min": 10, "max": 12} if "Spigot" in name else None, "load_capacity_kg": None,
            "dimensions_mm": dims, "features": [], "variants": variants,
            "price_inr": prices[0] if prices else None, "price_unit": "pc",
            "source_ref": "acron-catalog-2022#p18", "data_status": "partial", "_crop": (17, top, bot, 205, 118)}
    return out


def code_y1(W, top, bot, desc_x0):
    """Bottom of the printed code label in a row (photo sits below it)."""
    ys = [w[3] for w in W if top - 2 <= w[1] < top + 30 and w[0] < desc_x0 and re.match(r"^(A[Rr]|SG|\d{3}$)", w[4])]
    return max(ys) + 1 if ys else top + 1


def crop_2022(doc, p, slug_dir):
    c = p.pop("_crop")
    pi, top, bot, x1 = c[:4]
    page = doc[pi]
    rect = pymupdf.Rect(40, top + 3, x1 - 6, bot - 3)
    fr = OVR.get("crop_frac", {}).get(p["sku_code"])  # [x0,y0,x1,y1] fractions of the row crop
    if fr:
        rect = pymupdf.Rect(rect.x0 + rect.width * fr[0], rect.y0 + rect.height * fr[1],
                            rect.x0 + rect.width * fr[2], rect.y0 + rect.height * fr[3])
    img = render_clip(page, rect, dpi=250)
    keep_red = OVR["products"].get(p["sku_code"], {}).get("_keep_red")  # product itself has red parts
    img = trim_white(img if keep_red else strip_red(img))
    if not DRY:  # raw cleaned crop, input for scripts/enhance-images.py (AI upscale + studio cut-out)
        raw = ROOT / "extracted" / "_crops" / f"{slugify(p['sku_code'])}.png"
        raw.parent.mkdir(parents=True, exist_ok=True)
        img.save(raw)
    img = square_on_white(img)
    out = slug_dir / "main.webp"
    save_webp(img, out)
    return [web_path(out)]


import numpy as np


def strip_red(img):
    """Paint Acron-red pixels (logo + printed SKU labels) white so only the product photo remains."""
    import numpy as np
    arr = np.asarray(img.convert("RGB")).astype(int)
    r, g, b = arr[..., 0], arr[..., 1], arr[..., 2]
    from scipy import ndimage
    pale = ((r > 170) & (r - g > 18) & (r - b > 18)) | ((r > 185) & (r - (g + b) / 2 > 6))
    lab, _ = ndimage.label(pale)  # pale pinks / near-white only count when connected to the border (= background)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg_pale = np.isin(lab, list(edge))
    red = ((r > 140) & (r - g > 60) & (r - b > 60)) | bg_pale
    # grow mask by 2px to catch anti-aliased edges
    m = red.copy()
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1), (2, 0), (-2, 0), (0, 2), (0, -2)):
        m |= np.roll(np.roll(red, dy, 0), dx, 1)
    arr[m] = 255
    # erase table rules: rows/cols that are >60% dark across the crop
    dark = arr.mean(axis=2) < 140
    arr[dark.mean(axis=1) > 0.85, :] = 255
    arr[:, dark.mean(axis=0) > 0.85] = 255
    return Image.fromarray(keep_main_object(arr).astype("uint8"))


def keep_main_object(arr):
    """Drop specks: keep connected regions >= 6% of the largest one (product + its parts)."""
    from scipy import ndimage
    ink = arr.min(axis=2) < 235
    lab, n = ndimage.label(ndimage.binary_dilation(ink, iterations=6))
    if n <= 1:
        return arr
    sizes = ndimage.sum(ink, lab, range(1, n + 1))
    keep = {i + 1 for i, s in enumerate(sizes) if s >= sizes.max() * 0.06}
    arr[~np.isin(lab, list(keep))] = 255
    return arr


def square_on_white(img, size=900, fill=0.8):
    """Centre on a square white canvas (product occupies `fill` of the frame), upscale small crops."""
    from PIL import ImageFilter
    w, h = img.size
    k = size * fill / max(w, h)
    img = img.resize((max(1, int(w * k)), max(1, int(h * k))), Image.LANCZOS)
    if k > 1.2:
        img = img.filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2))
    canvas = Image.new("RGB", (size, size), "white")
    canvas.paste(img, ((size - img.width) // 2, (size - img.height) // 2))
    return canvas


def trim_white(img, pad=12):
    g = img.convert("L").point(lambda v: 0 if v > 238 else 255)
    bbox = g.getbbox()
    if not bbox:
        return img
    x0, y0, x1, y1 = bbox
    return img.crop((max(0, x0 - pad), max(0, y0 - pad), min(img.width, x1 + pad), min(img.height, y1 + pad)))


# ============================================================================= railing (vector)
def parse_railing():
    doc = pymupdf.open(PDF_RAIL)
    out = {}
    for page in doc:
        lines = []
        for b in page.get_text("dict")["blocks"]:
            for l in b.get("lines", []):
                t = "".join(s["text"] for s in l["spans"]).strip()
                if t:
                    lines.append((pymupdf.Rect(l["bbox"]), t))
        hdr = " ".join(t for _, t in lines)
        sub = "top-rails" if "RAILING TOP" in hdr else "base-shoes"
        labels = [(r, re.search(r"(\d{4})", t).group(1)) for r, t in lines if "SEC" in t and re.search(r"\d{4}", t)]
        wts = [(r, t) for r, t in lines if t.startswith(("WT", "'")) and "KG" in t.upper()]
        dims = [(r, t) for r, t in lines if re.fullmatch(r"[ØR]?\d{1,3}(?:\.\d{1,2})?°?", t)]
        # grid geometry: cluster labels into rows (y tolerance 30); cell edges = midpoints between neighbours
        rows = []
        for r, sec in sorted(labels, key=lambda x: x[0].y0):
            if rows and abs(rows[-1][0][0].y0 - r.y0) < 30:
                rows[-1].append((r, sec))
            else:
                rows.append([(r, sec)])
        cells = {}
        for ri, row in enumerate(rows):
            row.sort(key=lambda x: x[0].x0)
            cxs = [(r.x0 + r.x1) / 2 for r, _ in row]
            ytop = max(r.y1 for r, _ in rows[ri - 1]) + 16 if ri else 62
            for i, (r, sec) in enumerate(row):
                xl = (cxs[i - 1] + cxs[i]) / 2 - 10 if i else 8  # 10pt overlap: dimension text overhangs cell
                xr = (cxs[i] + cxs[i + 1]) / 2 + 10 if i + 1 < len(row) else page.rect.width - 8
                cells[sec] = pymupdf.Rect(xl, ytop, xr, r.y1 + 15)
        for r, sec in labels:
            cx = (r.x0 + r.x1) / 2
            cell = cells[sec]
            colw = cell.width
            wt = next((t for wr, t in sorted(wts, key=lambda x: abs(x[0].y0 - r.y1)) if abs(wr.y0 - r.y1) < 20 and abs((wr.x0 + wr.x1) / 2 - cx) < colw / 2), "")
            wm = re.findall(r"(\d+\.\d+)", wt)
            cell_dims = [t for dr, t in dims if cell.contains(dr) and dr.y1 < r.y0]
            code = f"ACR-RP-{sec}"
            w12 = {"min": float(wm[0]), "max": float(wm[1])} if len(wm) >= 2 else None
            out[code] = {
                "sku_code": code, "name": f"{'Top Rail' if sub == 'top-rails' else 'Base Shoe'} Profile – Sec. {sec}",
                "category": "railing-profiles", "sub_category": sub, "finishes": ["mill-finish"],
                "material_grade": "Aluminium", "glass_thickness_mm": None, "load_capacity_kg": None,
                "dimensions_mm": ", ".join(cell_dims[:6]) or None, "features": [],
                "variants": [], "price_inr": None, "price_unit": "length",
                "weight_kg_per_12ft": w12, "die_section_no": sec,
                "specs": {"Section No.": sec,
                          "Weight / 12 ft": f"{w12['min']:.3f}–{w12['max']:.3f} kg" if w12 else "—",
                          "Weight / m (avg)": f"{(w12['min'] + w12['max']) / 2 / 3.6576:.3f} kg" if w12 else "—",
                          "Standard length": "12 ft (3.66 m)"},
                "source_ref": f"railing-acron#p{page.number + 1}", "data_status": "partial",
                "_cell": (page.number, cell),
            }
    return out, doc


def railing_drawing(doc, p, slug_dir):
    """The railing PDF is a raster scan with vector dimension text. Export:
    drawing.webp (dimensioned drawing) and section.svg (potrace of the green die section, for 3D renders)."""
    import subprocess, tempfile
    import numpy as np
    pno, cell = p.pop("_cell")
    out_png, out_sec = slug_dir / "drawing.webp", slug_dir / "section.svg"
    if DRY:
        return web_path(out_png), web_path(out_sec)
    slug_dir.mkdir(parents=True, exist_ok=True)
    img = render_clip(doc[pno], cell, dpi=400).convert("RGB")
    save_webp(trim_white(img), out_png)
    a = np.asarray(img).astype(int)
    mask = (a[..., 1] - a[..., 0] > 40) & (a[..., 1] - a[..., 2] > 20)
    if mask.sum() < 200:
        return web_path(out_png), None
    m = Image.fromarray(np.where(mask, 0, 255).astype("uint8")).convert("1")
    with tempfile.TemporaryDirectory() as t:
        m.save(f"{t}/m.pbm")
        subprocess.run(["potrace", f"{t}/m.pbm", "-s", "-o", str(out_sec), "-t", "20", "-a", "1.0", "-O", "0.4",
                        "--flat", "--tight", "--fillcolor", "#2a7a4b"], check=True)
    return web_path(out_png), web_path(out_sec)


# ============================================================================= slim profiles (scanned)
SLIM_SYSTEMS = [  # (page, code, name, sub_category) — system titles read off the catalog pages
    (5, "ACR-SP-HNG", "Hinge Door System", "swing-door-systems"),
    (6, "ACR-SP-PIV", "Pivot Door System", "swing-door-systems"),
    (7, "ACR-SP-DBL", "Double Door System", "swing-door-systems"),
    (8, "ACR-SP-SNF", "Slide-N-Fold System", "folding-systems"),
    (10, "ACR-SP-SLD-1S1F", "Sliding System – 1 Slide + 1 Fix", "sliding-systems"),
    (11, "ACR-SP-SLD-2S1F", "Telescopic Sliding System – 2 Slide + 1 Fix", "sliding-systems"),
    (12, "ACR-SP-SLD-3S1F", "Telescopic Sliding System – 3 Slide + 1 Fix", "sliding-systems"),
    (13, "ACR-SP-SLD-4S1F", "Telescopic Sliding System – 4 Slide + 1 Fix", "sliding-systems"),
    (14, "ACR-SP-SLD-2S2F", "Synchro Sliding System – 2 Slide + 2 Fix (Two-Way)", "sliding-systems"),
    (15, "ACR-SP-MW-3", "Moving Wall System 3+0", "sliding-systems"),
    (16, "ACR-SP-MW-4", "Moving Wall System 4+0", "sliding-systems"),
    (18, "ACR-SP-SHW-1H1F", "Hinge Shower Enclosure 1+1 (180°)", "shower-enclosures"),
    (19, "ACR-SP-SHW-2H1F", "Hinge Shower Enclosure 2+1 (180°)", "shower-enclosures"),
]
COMPONENTS = ["25×45 Door Jamb", "25×45 Horizontal with Clip", "25×45 Vertical", "25×45 Vertical Fix", "25×45 Divider",
              "16×45 Vertical", "16×45 Horizontal", "Mortise Lock", "Hinge", "Biometric Lock", "TP/BP Patch",
              "Top Pivot", "Lock Handle", "Floor Spring", "Sliding Track", "Cover", "Roller", "Butterfly Hinge",
              "Sliding Handle", "Sliding Lock", "Connector", "Shower Handle"]
_CKEY = {re.sub(r"[^a-z0-9]", "", c.lower().replace("×", "x")): c for c in COMPONENTS}
SLIM_FIN = [(r"black", "black-matt"), (r"bright\s*gold|brightgold", "bright-gold-brush"),
            (r"rose\s*gold|rosegold", "rose-gold-brush"), (r"champagne", "champagne-brush")]
PROFILE_PARTS = [
    ("ACR-SP-P2545-DJ", "25×45 Door Jamb Profile", "25 × 45"),
    ("ACR-SP-P2545-HC", "25×45 Horizontal Profile with Clip", "25 × 45"),
    ("ACR-SP-P2545-V", "25×45 Vertical Profile", "25 × 45"),
    ("ACR-SP-P2545-D", "25×45 Divider Profile", "25 × 45"),
    ("ACR-SP-P1645-V", "16×45 Vertical Profile", "16 × 45"),
    ("ACR-SP-P1645-H", "16×45 Horizontal Profile", "16 × 45"),
]


def match_component(line):
    k = re.sub(r"[^a-z0-9]", "", line.lower().replace("×", "x"))
    k = k.replace("doorjam", "doorjamb")
    if len(k) < 4:
        return None
    best = difflib.get_close_matches(k, _CKEY.keys(), n=1, cutoff=0.72)
    return _CKEY[best[0]] if best else None


def parse_slim():
    doc = pymupdf.open(PDF_SLIM)
    out = {}
    for pno, code, name, sub in SLIM_SYSTEMS:
        W = ocr_words(PDF_SLIM, pno - 1)
        lines = [clean(t) for _, _, t in lines_of(W)]
        txt = " ".join(lines)
        comps = []
        for ln in lines:
            ln2 = re.sub(r"^[@©®oO0-9eS$]{1,2}\s+", "", ln)
            c = match_component(re.sub(r"\s*(?:FIX|[\[\(].*)$", "", ln2, flags=re.I)) or match_component(ln2)
            if c and c not in comps:
                comps.append(c)
        fins = ["black-matt", "bright-gold-brush", "champagne-brush", "rose-gold-brush"]  # p22: all systems
        txt += " " + ocr_region(PDF_SLIM, pno - 1, (0.0, 0.78, 1.0, 0.96))
        lines += ocr_region(PDF_SLIM, pno - 1, (0.0, 0.78, 1.0, 0.96)).splitlines()
        feats = []
        for ln in lines:
            if ln.isupper() or len(ln) < 8:
                continue
            m = re.search(r"(Push\s*(?:&|or)\s*(?:Pull|Fold)\s*System|Double Soft Close System|Dual Slide Opening|Two Way Opening|Biometric Lock Possible|Door wt\.?\s*upto\s*\d+\s*kg|Glass Thickness\s*\d+\s*mm)", ln, re.I)
            if m:
                f = re.sub(r"\s+", " ", m.group(1)).replace("upto", "up to")
                f = re.sub(r"(\d)\s*kg", r"\1 kg", f)
                if f.lower() not in {x.lower() for x in feats}:
                    feats.append(f)
        spec = mine_specs(txt)
        load = max([int(x) for x in re.findall(r"wt\.?\s*upto\s*(\d+)", txt, re.I)] or [0]) or None
        glass = {"min": 10, "max": 10} if re.search(r"Thickness\s*10", txt) or sub != "ghost-fitting" else None
        page = doc[pno - 1]
        mat = next((w for w in W if w[4].upper().startswith("MATERIAL")), None)
        out[code] = {
            "sku_code": code, "name": name, "category": "slim-profiles", "sub_category": sub,
            "finishes": fins, "material_grade": "Aluminium",
            "glass_thickness_mm": glass, "load_capacity_kg": load or spec.get("load_capacity_kg"),
            "dimensions_mm": "16×45 / 25×45 profile series", "features": feats,
            "system_components": comps, "variants": [], "price_inr": None, "price_unit": "set",
            "source_ref": f"acron-slim-2026#p{pno}", "data_status": "partial",
            "_slim": (pno - 1, mat[0] < page.rect.width / 2 if mat else False),
        }
    out["ACR-SP-GHOST"] = {
        "sku_code": "ACR-SP-GHOST", "name": "Ghost Fitting – Frameless Invisible Door", "category": "slim-profiles",
        "sub_category": "ghost-fitting", "finishes": ["black-matt"], "material_grade": "Aluminium",
        "glass_thickness_mm": None, "load_capacity_kg": None, "dimensions_mm": None,
        "features": ["Floating & frameless look", "Trackless floor design", "Silent soft-close mechanism", "Invisible door look"],
        "variants": [], "price_inr": None, "price_unit": "set", "source_ref": "acron-slim-2026#p3", "data_status": "needs-review"}
    for code, name, dims in PROFILE_PARTS:
        out[code] = {
            "sku_code": code, "name": name, "category": "slim-profiles", "sub_category": "profile-components",
            "finishes": ["black-matt", "bright-gold-brush", "rose-gold-brush", "champagne-brush"],
            "material_grade": "Aluminium", "glass_thickness_mm": {"min": 10, "max": 10}, "load_capacity_kg": None,
            "dimensions_mm": dims, "features": [], "variants": [], "price_inr": None, "price_unit": "length",
            "source_ref": "acron-slim-2026#p5", "data_status": "partial"}
    return out, doc


def slim_images(doc, p, slug_dir):
    pi, mat_left = p.pop("_slim")
    page = doc[pi]
    r = page.rect
    photo = render_clip(page, pymupdf.Rect(0, r.height * 0.145, r.width, r.height * 0.37), dpi=200)
    dx0, dx1 = (r.width * 0.42, r.width * 0.99) if mat_left else (r.width * 0.01, r.width * 0.62)
    draw = trim_white(render_clip(page, pymupdf.Rect(dx0, r.height * 0.50, dx1, r.height * 0.775), dpi=200))
    save_webp(photo, slug_dir / "main.webp")
    save_webp(draw, slug_dir / "drawing.webp")
    return [web_path(slug_dir / "main.webp")], web_path(slug_dir / "drawing.webp")


# ============================================================================= main
def finalize(p):
    p.setdefault("specs", {})
    p.setdefault("system_components", [])
    p.setdefault("weight_kg_per_12ft", None)
    p.setdefault("images", [])
    p.setdefault("technical_drawing", None)
    p.setdefault("show_price", False)
    # provenance of images[0]: catalog-crop | supplier | licensed-stock | ai-render | own-photo
    p.setdefault("image_source", "catalog-crop" if p["images"] else None)
    p["slug"] = slugify(f"{p['sku_code']} {p['name']}")[:80].strip("-")
    # data_status: complete only if the key B2B fields are present
    if "data_status" not in p:
        has = [p["material_grade"], p["images"], p["name"] and len(p["name"]) > 6]
        p["data_status"] = "complete" if all(has) and (p["features"] or p["specs"]) else "partial"
    p.update({k: v for k, v in OVR["products"].get(p["sku_code"], {}).items() if not k.startswith("_")})
    if p["sku_code"] in OVR["products"] and "name" in OVR["products"][p["sku_code"]]:
        p["slug"] = slugify(f"{p['sku_code']} {p['name']}")[:80].strip("-")
    order = ["sku_code", "slug", "name", "category", "sub_category", "finishes", "material_grade",
             "glass_thickness_mm", "load_capacity_kg", "dimensions_mm", "images", "technical_drawing",
             "image_source", "features", "specs", "variants", "system_components", "weight_kg_per_12ft", "die_section_no", "section_outline",
             "price_inr", "price_unit", "show_price", "source_ref", "data_status"]
    return {k: p[k] for k in order if k in p}


def main():
    glass, d22 = parse_2022()
    rail, drail = parse_railing()
    slim, dslim = parse_slim()
    allp = []
    for sku, p in glass.items():
        p["images"] = crop_2022(d22, p, OUT_IMG / slugify(sku))
        allp.append(p)
    for sku, p in rail.items():
        png, sec = railing_drawing(drail, p, OUT_IMG / slugify(sku))
        p["technical_drawing"], p["images"] = png, [png]
        render = OUT_IMG / slugify(sku) / "render.webp"  # made by scripts/render-sections.mjs
        if render.exists():
            p["images"] = [web_path(render), png]
            p["image_source"] = "3d-render"
        if sec:
            p["section_outline"] = sec
        allp.append(p)
    for sku, p in slim.items():
        if "_slim" in p:
            p["images"], p["technical_drawing"] = slim_images(dslim, p, OUT_IMG / slugify(sku))
        else:  # profile parts: Acron-authored nominal sections -> 3D renders (npm run images:render -- acr-sp-p --finish=...)
            sec = ROOT / "scripts/data/slim-sections" / f"{slugify(sku)}.svg"
            d = OUT_IMG / slugify(sku)
            if sec.exists() and not DRY:
                d.mkdir(parents=True, exist_ok=True)
                (d / "section.svg").write_text(sec.read_text())
                p["section_outline"] = web_path(d / "section.svg")
            renders = [d / f"render-{f}.webp" for f in ("black", "gold", "champagne")]
            if any(r.exists() for r in renders):
                p["images"] = [web_path(r) for r in renders if r.exists()]
                p["image_source"] = "3d-render"
                p["specs"] = {"Profile series": p["dimensions_mm"].replace(" ", "") + " mm",
                              "Image": "3D render of the standard section; request the die drawing for exact dimensions"}
        allp.append(p)
    for p in OVR.get("extra_products", []):
        p = dict(p)
        if p.pop("_copy_image_from", None):
            pass
        allp.append(p)
    allp = [finalize(p) for p in allp]

    if not DRY:
        OUT_DATA.mkdir(parents=True, exist_ok=True)
        keep = {f.name for f in OUT_DATA.glob("*.json") if json.loads(f.read_text()).get("manual")}
        for f in OUT_DATA.glob("*.json"):
            if f.name not in keep:
                f.unlink()
        for p in allp:
            f = OUT_DATA / f"{slugify(p['sku_code'])}.json"
            if f.name in keep:
                continue
            f.write_text(json.dumps(p, indent=2, ensure_ascii=False) + "\n")
        for name in ("taxonomy.json", "finishes.json"):
            (ROOT / "data" / name).write_text((ROOT / "scripts/data" / name).read_text())
    from collections import Counter
    c = Counter((p["category"], p["sub_category"]) for p in allp)
    st = Counter(p["data_status"] for p in allp)
    for k, v in sorted(c.items()):
        print(f"  {k[0]:17} {k[1]:22} {v}")
    print(f"TOTAL {len(allp)} products | status {dict(st)}")
    if "--show" in sys.argv:
        for p in allp:
            print(f"{p['sku_code']:18} | {p['name'][:58]:58} | {p['material_grade']} | {p['glass_thickness_mm']} | {p['load_capacity_kg']} | {p['finishes']} | ₹{p['price_inr']} | {len(p['features'])}f {len(p['variants'])}v")


if __name__ == "__main__":
    main()
