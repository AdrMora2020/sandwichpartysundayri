"""Crops, resizes and strips metadata from the source photos, then writes
public/photos/*.webp and src/photos.json (the widths and height the Photo
component reads). Sources live in .revamp-assets/, which is not in git because
the repo is public. Run:  python3 scripts/photos.py   (needs Pillow, and a Mac
for the iPhone .heic files)"""
import io, json, subprocess, tempfile
from pathlib import Path
from PIL import Image, ImageChops, ImageCms, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / '.revamp-assets'
OUT = ROOT / 'public' / 'photos'

# name: (source, crop as left, top, right, bottom shares of the photo, widths to export)
PHOTOS = {
    'community':  ('IMG_6341.PNG', (0, 0, 1, 1), [1080, 1680, 2560, 3200]),
    'shirt':      ('IMG_4180.heic', (0, 0, 1, 0.87), [480, 800, 1200]),
    'friends':    ('IMG_3915.heic', (0.075, 0.112, 1, 0.592), [480, 800, 1200]),
    'grant':      ('IMG_0667.HEIC', (0.16, 0.2, 0.86, 0.725), [480, 900]),
    'navigant':   ('originals/navigant-photo.jpg', (0, 0, 1, 1), [480, 900]),
    'peace':      ('peace-signs-lunch-bags.png', (0.035, 0.101, 0.812, 0.933), [400, 670]),
    'assembly':   ('originals/sunday-2.jpg', (0, 0, 1, 1), [480, 800, 1050]),
    'street':     ('originals/sunday-1.jpg', (0, 0, 1, 1), [480, 800, 933]),
    'crew':       ('originals/sunday-4.jpg', (0, 0.4, 1, 0.9286), [480, 800, 1050]),
    'lucas':      ('originals/lucas-johnson.png', (0.0114, 0.0111, 0.9886, 0.9889), [320, 516]),
    'table':      ('table.png', (0, 0, 1, 1), [480, 720]),   # first frame of the video, see scripts/video.sh
}
# The hero photo fills the screen, larger than it was taken. It is made a little brighter, sharpened,
# and enlarged here with care instead of by the browser. The whole photo gets the same treatment.
HERO = {'community'}
SRGB = ImageCms.createProfile('sRGB')

def load(path):
    """Opens a photo upright and in normal web color, whatever device it came from."""
    if path.suffix.lower() == '.heic':
        with tempfile.TemporaryDirectory() as tmp:
            png = Path(tmp) / 'x.png'
            subprocess.run(['sips', '-s', 'format', 'png', str(path), '--out', str(png)], check=True, capture_output=True)
            im = Image.open(png); im.load()
    else:
        im = Image.open(path)
    im = ImageOps.exif_transpose(im)
    profile, im = im.info.get('icc_profile'), im.convert('RGB')
    if profile: im = ImageCms.profileToProfile(im, ImageCms.ImageCmsProfile(io.BytesIO(profile)), SRGB)
    return im

def save(im, path, **kw):
    clean = Image.new(im.mode, im.size)      # fresh image = no EXIF, GPS or profile
    clean.paste(im)
    clean.save(path, 'WEBP', method=6, **kw)

def brighten(im):
    """Lifts the middle tones. Black stays black and white stays white."""
    def tone(v):
        y = (v / 255) ** 0.86
        return round(255 * min(1, max(0, y + 0.2 * y * (1 - y) * (y - 0.35))))
    return im.point([tone(v) for v in range(256)] * 3)

def sharpen(im):
    """Makes edges stronger and leaves camera grain in the flat parts alone."""
    soft = im.filter(ImageFilter.GaussianBlur(1.1))
    def boost(v):
        t = min(1, max(0, (abs(v - 128) - 2) / 7))
        return round(128 + max(-127, min(127, (v - 128) * (0.3 + 1.45 * t * t * (3 - 2 * t)))))
    edges = ImageChops.subtract(im, soft, 1, 128).point([boost(v) for v in range(256)] * 3)
    return ImageChops.add(soft, edges, 1, -128)

OUT.mkdir(parents=True, exist_ok=True)
manifest = {}
for name, (src, (l, t, r, b), widths) in PHOTOS.items():
    im = load(SRC / src)
    im = im.crop((round(l * im.width), round(t * im.height), round(r * im.width), round(b * im.height)))
    hero = name in HERO
    if hero: im = sharpen(brighten(im))
    sizes = [w for w in widths if hero or w <= im.width]
    for w in sizes:
        h = round(im.height * w / im.width)
        out = im.resize((w, h), Image.LANCZOS)
        if hero: out = out.filter(ImageFilter.UnsharpMask(1.4 if w > im.width else 0.7, 35, 3))
        save(out, OUT / f'{name}-{w}.webp', quality=80 if hero else 78)
    manifest[name] = {'widths': sizes, 'ratio': round(im.height / im.width, 5)}
(ROOT / 'src' / 'photos.json').write_text(json.dumps(manifest, indent=2) + '\n')

# Logo: crisp webp for the page, small pngs for browser icons
logo = Image.open(SRC / 'originals/heart-full.png').convert('RGBA')
for w in (96, 560, 800, 1080):
    save(logo.resize((w, round(logo.height * w / logo.width)), Image.LANCZOS), ROOT / f'public/logo/heart-{w}.webp', quality=76 if w > 96 else 86, alpha_quality=80 if w > 96 else 100)
sq = Image.new('RGBA', (1080, 1080), (0, 0, 0, 0)); sq.paste(logo, (0, (1080 - logo.height) // 2))
sq.resize((64, 64), Image.LANCZOS).save(ROOT / 'public/logo/icon-64.png', optimize=True)
touch = Image.new('RGB', (1080, 1080), '#F6F0D4'); s = sq.resize((900, 900), Image.LANCZOS); touch.paste(s, (90, 90), s)
touch.resize((180, 180), Image.LANCZOS).save(ROOT / 'public/logo/apple-touch-icon.png', optimize=True)

for f in (SRC / 'originals/sponsors').glob('*.png'):
    im = Image.open(f).convert('RGBA')
    if f.stem == 'digital-document-solutions': im = im.crop((2, 2, im.width - 3, im.height - 2))  # stray line at the edge
    im.thumbnail((480, 300), Image.LANCZOS)
    save(im, ROOT / f'public/sponsors/{f.stem}.webp', quality=88)
