# -*- coding: utf-8 -*-
"""One-off cleaner: PWD-2026.csv (cp1252) -> rates.json
Stitches continuation rows, normalizes 4 regional rates, flags costable items."""
import csv, json, re, io

SRC = r"D:\EXPERIUS\pwd-estimator\data\source\PWD-2026.csv"
OUT = r"D:\EXPERIUS\pwd-estimator\data\rates.json"

REGIONS = ["dhaka", "chattogram", "khulna", "rajshahi"]  # cols 4..7

ITEM_RE = re.compile(r"^\d+(\.\d+)*$")  # 1.1, 01.1.1, 02.10.1 ...

def norm_rate(s):
    if s is None: return None
    s = s.strip().replace('"', '').replace("Tk.", "").replace("Tk", "").replace(",", "").strip()
    if s == "" or s == "-": return None
    try:
        return round(float(s), 2)
    except ValueError:
        return None

def is_item_no(s):
    s = (s or "").strip()
    return bool(ITEM_RE.match(s))

raw = open(SRC, "rb").read().decode("cp1252")
rows = list(csv.reader(io.StringIO(raw)))

items = []
cur = None
for i, r in enumerate(rows):
    if i < 2:  # two header rows
        continue
    r = (r + [""] * 8)[:8]
    sl, item_no, desc, unit = r[0].strip(), r[1].strip(), r[2].strip(), r[3].strip()
    rates = [norm_rate(x) for x in r[4:8]]
    if is_item_no(item_no):
        cur = {
            "item_no": item_no,
            "desc": re.sub(r"\s+", " ", desc).strip(),
            "unit": unit,
            "rates": {REGIONS[k]: rates[k] for k in range(4)},
        }
        items.append(cur)
    elif desc and cur is not None:
        # continuation of previous item's description
        cur["desc"] = re.sub(r"\s+", " ", (cur["desc"] + " " + desc)).strip()
        # occasionally unit/rate land on continuation row
        if not cur["unit"] and unit:
            cur["unit"] = unit
        if all(v is None for v in cur["rates"].values()) and any(v is not None for v in rates):
            cur["rates"] = {REGIONS[k]: rates[k] for k in range(4)}

# costable = has unit AND at least one rate
for it in items:
    it["costable"] = bool(it["unit"]) and any(v is not None for v in it["rates"].values())

costable = [it for it in items if it["costable"]]

json.dump({"source": "PWD Schedule of Rates 2026", "regions": REGIONS,
           "items": items}, open(OUT, "w", encoding="utf-8"),
          ensure_ascii=False, indent=1)

# ---- validation report ----
print(f"rows parsed        : {len(rows)}")
print(f"total items        : {len(items)}")
print(f"costable items     : {len(costable)}")
print(f"header/non-costable: {len(items) - len(costable)}")
print(f"written            : {OUT}")
print("\n--- cross-check known rates (Dhaka) vs 1.pdf ---")
expect = {"01.1.1": 51706, "02.1.2": 173, "02.10.1": 1118, "08.1.1": 113, "01.1.2": 82603}
by = {it["item_no"]: it for it in items}
for k, v in expect.items():
    got = by.get(k, {}).get("rates", {}).get("dhaka")
    ok = "OK" if got == v else "MISMATCH"
    print(f"  {k:9} expect {v:>9} got {str(got):>9}  [{ok}]  unit={by.get(k,{}).get('unit')}")
print("\n--- first 3 costable items ---")
for it in costable[:3]:
    print(f"  {it['item_no']} [{it['unit']}] {it['rates']}  :: {it['desc'][:60]}...")
