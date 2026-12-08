from PIL import Image, ImageDraw, ImageFont
import os

TEAL = (15, 118, 110)
TEAL_D = (11, 92, 85)
WHITE = (255, 255, 255)

def font(sz):
    for p in ("C:/Windows/Fonts/arialbd.ttf", "arialbd.ttf", "DejaVuSans-Bold.ttf"):
        try: return ImageFont.truetype(p, sz)
        except Exception: pass
    return ImageFont.load_default()

def make(size, maskable=True):
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    # background (full-bleed teal; safe zone centered for maskable)
    if maskable:
        d.rectangle([0, 0, size, size], fill=TEAL)
    else:
        r = int(size * 0.22)
        d.rounded_rectangle([0, 0, size, size], radius=r, fill=TEAL)
    cx = size / 2
    # ruler bar
    bar_w, bar_h = int(size * 0.56), int(size * 0.17)
    bx0, by0 = int(cx - bar_w / 2), int(size * 0.30)
    d.rounded_rectangle([bx0, by0, bx0 + bar_w, by0 + bar_h], radius=int(bar_h * 0.25), fill=WHITE)
    # ticks
    ticks = 6
    for i in range(1, ticks):
        x = bx0 + int(bar_w * i / ticks)
        h = bar_h * (0.55 if i % 2 == 0 else 0.35)
        d.line([(x, by0), (x, by0 + h)], fill=TEAL, width=max(2, size // 160))
    # PWD monogram
    f = font(int(size * 0.26))
    txt = "PWD"
    tb = d.textbbox((0, 0), txt, font=f)
    tw, th = tb[2] - tb[0], tb[3] - tb[1]
    d.text((cx - tw / 2 - tb[0], size * 0.56 - tb[1]), txt, font=f, fill=WHITE)
    return img

master = make(512, maskable=True)
master.save("public/icons/icon-512.png")
make(512, maskable=False).save("public/icons/icon-512-rounded.png")
master.resize((192, 192), Image.LANCZOS).save("public/icons/icon-192.png")
master.resize((180, 180), Image.LANCZOS).save("public/apple-touch-icon.png")
master.resize((32, 32), Image.LANCZOS).save("public/favicon.png")
print("icons written:", os.listdir("public/icons"), "+ apple-touch-icon.png, favicon.png")
