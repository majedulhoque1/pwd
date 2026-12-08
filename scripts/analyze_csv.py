import sys, io

path = r"D:\EXPERIUS\pwd-estimator\data\source\PWD-2026.csv"
raw = open(path, "rb").read()

# byte histogram of non-ASCII
hi = {}
for b in raw:
    if b >= 0x80:
        hi[b] = hi.get(b, 0) + 1
print("non-ASCII byte counts:", {hex(k): v for k, v in sorted(hi.items())})

# try decodings
for enc in ("utf-8", "cp1252", "latin-1"):
    try:
        txt = raw.decode(enc)
        bad = txt.count("\ufffd")
        print(f"decode {enc:8} OK  replacement_chars={bad}")
    except UnicodeDecodeError as e:
        print(f"decode {enc:8} FAIL {e}")

# show context of first few non-ascii bytes using cp1252
txt = raw.decode("cp1252")
import re
for m in list(re.finditer(r"[^\x00-\x7f]", txt))[:6]:
    s = max(0, m.start()-15); e = min(len(txt), m.start()+15)
    print(repr(txt[s:e]), "-> char:", repr(m.group()))
