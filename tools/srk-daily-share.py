#!/usr/bin/env python3
"""SRK DAILY share pages for WhatsApp / LinkedIn / X link previews (owner, 4 Nov 2026: 'I want to send this
out daily on whatsapp ... the source shows up as a thumbnail').

Link previews are read from <meta property="og:..."> in the page's HTML; the crawlers do not run
JavaScript, so /srk-daily/?p=<id> always shows the general SRK Daily card. This writes one small
static page per post, srk-daily/s/<id>/index.html, with that issue's title, deck and picture, which
forwards readers to the story. Share https://agarmainkinghota.com/srk-daily/s/<id>/

  python3 tools/srk-daily-share.py      # (re)writes a page for every post in data/srk-daily.json

WhatsApp shows no preview for a WebP og:image (owner, 30 Nov 2026: 'there is no preview card coming for
whatsapp'). So a post whose picture is a local .webp (or any non-JPEG/PNG) gets a 1200x630 JPEG card,
assets/srk-daily/share/<id>.jpg: the whole picture on a blurred copy of itself, nothing cropped. Needs Pillow
(pip install pillow); without it the page falls back to the general SRK Daily card, never to a WebP.
"""
import json, html, os
try:
    from PIL import Image, ImageFilter
except ImportError:
    Image = None

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = 'https://agarmainkinghota.com'
CARD = SITE + '/assets/srk-daily-share.jpg'


def e(s):
    return html.escape(str(s or ''), quote=True)


def card(p):
    """JPEG 1200x630 share picture for a post, made once from its local picture; returns (url, w, h)."""
    img = p.get('img') or ''
    if not img or img.startswith('http') or img.lower().endswith(('.jpg', '.jpeg', '.png')):
        return None
    out = os.path.join(ROOT, 'assets', 'srk-daily', 'share', p['id'] + '.jpg')
    if not os.path.exists(out):
        src = os.path.join(ROOT, img.lstrip('/').split('?')[0])
        if Image is None or not os.path.exists(src):
            return (CARD, 1200, 630)
        im = Image.open(src).convert('RGB')
        W, H = 1200, 630
        bg = im.copy(); r = max(W / bg.width, H / bg.height)
        bg = bg.resize((round(bg.width * r), round(bg.height * r)))
        bg = bg.crop(((bg.width - W) // 2, (bg.height - H) // 2, (bg.width - W) // 2 + W, (bg.height - H) // 2 + H))
        bg = bg.filter(ImageFilter.GaussianBlur(28)).point(lambda v: int(v * 0.45))
        fg = im.copy(); fg.thumbnail((W, H))
        bg.paste(fg, ((W - fg.width) // 2, (H - fg.height) // 2))
        os.makedirs(os.path.dirname(out), exist_ok=True)
        bg.save(out, 'JPEG', quality=82, optimize=True, progressive=True)
    return (f'{SITE}/assets/srk-daily/share/{p["id"]}.jpg', 1200, 630)


def page(p):
    story = f'{SITE}/srk-daily/?p={p["id"]}'
    share = f'{SITE}/srk-daily/s/{p["id"]}/'
    img = p.get('img') or CARD
    if not img.startswith('http'):
        img = SITE + img
    c = card(p)
    if c:
        img = c[0]
    dims = f'\n<meta property="og:image:type" content="image/jpeg">\n<meta property="og:image:width" content="{c[1]}">\n<meta property="og:image:height" content="{c[2]}">' if c else ''
    title = f'SRK DAILY · {p["title"]}'
    desc = p.get('deck') or 'The news about the King, every day. Real numbers, read by hand.'
    return f'''<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<meta name="robots" content="noindex">
<link rel="canonical" href="{e(story)}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="SRK DAILY · Agar Main King Hota">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{e(share)}">
<meta property="og:image" content="{e(img)}">
<meta property="og:image:secure_url" content="{e(img)}">{dims}
<meta property="og:image:alt" content="{e(p.get('img_alt') or title)}">
<meta property="article:published_time" content="{e(p['date'])}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{e(title)}">
<meta name="twitter:description" content="{e(desc)}">
<meta name="twitter:image" content="{e(img)}">
<link rel="icon" href="/favicon.ico" sizes="any">
<meta http-equiv="refresh" content="0; url={e(story)}">
</head>
<body style="background:#fbf8f1;font:16px Georgia,serif;padding:24px">
<p><a href="{e(story)}">{e(title)} →</a></p>
<script>location.replace({json.dumps(story)});</script>
</body></html>
'''


if __name__ == '__main__':
    D = json.load(open(os.path.join(ROOT, 'data', 'srk-daily.json')))
    for p in D['posts']:
        out = os.path.join(ROOT, 'srk-daily', 's', p['id'], 'index.html')
        os.makedirs(os.path.dirname(out), exist_ok=True)
        open(out, 'w').write(page(p))
        print(f'{SITE}/srk-daily/s/{p["id"]}/')
