# assets/app/render.png から、アプリのアイコン・起動画面・ストア用の画像を作る： python3 tools/make-app-icons.py
from PIL import Image, ImageDraw
import os
res = 'android/app/src/main/res/'; src = Image.open('assets/app/render.png').convert('RGB'); W = src.width / 1000
def crop(cx, cy, size): return src.crop([round(v * W) for v in (cx - size / 2, cy - size / 2, cx + size / 2, cy + size / 2)])
full = crop(500, 500, 990)            # アダプティブアイコン用。まわり3分の1は端末が切り抜く
near = crop(500, 480, 670)            # ストア用と古い端末用
full.resize((1024, 1024), Image.LANCZOS).save('assets/app/icon-background.png'); near.resize((1024, 1024), Image.LANCZOS).save('assets/app/icon-only.png')
def mask(n, round_):
    m = Image.new('L', (n * 4, n * 4)); d = ImageDraw.Draw(m); d.ellipse((0, 0, n * 4 - 1, n * 4 - 1), 255) if round_ else d.rounded_rectangle((0, 0, n * 4 - 1, n * 4 - 1), n * .8, 255); return m.resize((n, n), Image.LANCZOS)
for d, k in dict(ldpi=.75, mdpi=1, hdpi=1.5, xhdpi=2, xxhdpi=3, xxxhdpi=4).items():
    p = f'{res}mipmap-{d}/'; a, n = round(108 * k), round(48 * k)
    full.resize((a, a), Image.LANCZOS).save(p + 'ic_launcher_background.png'); Image.new('RGBA', (a, a)).save(p + 'ic_launcher_foreground.png')
    for name, r in (('ic_launcher', False), ('ic_launcher_round', True)):
        im = near.resize((n, n), Image.LANCZOS).convert('RGBA'); im.putalpha(mask(n, r)); im.save(p + name + '.png')
def splash(w, h):
    im = Image.new('RGB', (w, h), '#0d8f8b'); n = round(min(w, h) * .42); im.paste(near.resize((n, n), Image.LANCZOS), ((w - n) // 2, (h - n) // 2), mask(n, False)); return im
for d, s in dict(ldpi=(240, 320), mdpi=(320, 480), hdpi=(480, 800), xhdpi=(720, 1280), xxhdpi=(960, 1600), xxxhdpi=(1280, 1920)).items():
    os.makedirs(f'{res}drawable-port-{d}', exist_ok=True); splash(*s).save(f'{res}drawable-port-{d}/splash.png')
splash(480, 800).save(res + 'drawable/splash.png')
os.makedirs('docs/store/play', exist_ok=True); near.resize((512, 512), Image.LANCZOS).save('docs/store/play/icon-512.png')
g = src.crop([round(v * W) for v in (0, 125, 1000, 125 + 1000 * 500 / 1024)]).resize((1024, 500), Image.LANCZOS); g.save('docs/store/play/feature-graphic.png')
