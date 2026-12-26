"""Crops, resizes and strips metadata from the source photos, then writes
public/photos/*.webp and src/photos.json (the widths and height the Photo
component reads). Sources live in .revamp-assets/, which is not in git because
the repo is public. Run:  python3 scripts/photos.py   (needs Pillow, and a Mac
for the iPhone .heic files)"""
import io, json, subprocess, tempfile
from pathlib import Path
from PIL import Image, ImageCms, ImageOps

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / '.revamp-assets'
OUT = ROOT / 'public' / 'photos'

# name: (source, crop as left, top, right, bottom shares of the photo, widths to export)
PHOTOS = {
    'community':  ('IMG_6341.PNG', (0, 0, 1, 1), [640, 1024, 1600, 2400]),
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

OUT.mkdir(parents=True, exist_ok=True)
manifest = {}
for name, (src, (l, t, r, b), widths) in PHOTOS.items():
    im = load(SRC / src)
    im = im.crop((round(l * im.width), round(t * im.height), round(r * im.width), round(b * im.height)))
    sizes = [w for w in widths if w <= im.width]
    for w in sizes:
        h = round(im.height * w / im.width)
        save(im.resize((w, h), Image.LANCZOS), OUT / f'{name}-{w}.webp', quality=78)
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
