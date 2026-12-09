"""Contact sheets for every photo under a folder.
usage: python sheets.py <works_root> <out_dir> <heic_dir>
Writes out/thumbs/<id>.jpg (640px), out/sheet_g<group>_<n>.jpg and out/photos.json
<heic_dir> holds the HEIC files pre-converted to JPEG by heic2jpg.js (same relative paths).
"""
import sys, json
from pathlib import Path
from PIL import Image, ImageOps, ImageDraw, ImageFont

root, out = Path(sys.argv[1]), Path(sys.argv[2])
heic = Path(sys.argv[3])
(out / 'thumbs').mkdir(parents=True, exist_ok=True)
EXT = {'.jpg', '.jpeg', '.png', '.heic', '.webp'}

groups = {}
for p in sorted(root.rglob('*')):
    if p.is_file() and p.suffix.lower() in EXT:
        groups.setdefault(p.parent.relative_to(root).as_posix(), []).append(p)

font = ImageFont.load_default(size=26)
meta = []
for gi, (group, files) in enumerate(groups.items()):
    cells = []
    for i, p in enumerate(files):
        tid = f'g{gi}_{i:03d}'
        try:
            conv = heic / p.relative_to(root).with_suffix('.jpg')
            src = conv if p.suffix.lower() == '.heic' and conv.exists() else p  # some .heic files are really JPEG
            im = Image.open(src)
            exif = im.getexif()
            if im.format == 'JPEG':
                im.draft('RGB', (1400, 1400))
            im = ImageOps.exif_transpose(im)
            im = im.convert('RGB')
            w0, h0 = Image.open(src).size
            im.thumbnail((640, 640))
            im.save(out / 'thumbs' / f'{tid}.jpg', quality=86)
            meta.append({'id': tid, 'group': group, 'file': p.name, 'path': str(p), 'orig': [w0, h0],
                         'ratio': round(im.width / im.height, 3), 'model': str(exif.get(272, '') or ''),
                         'date': str(exif.get(306, '') or ''), 'bytes': p.stat().st_size})
            cells.append((tid, im))
        except Exception as e:  # noqa
            print('ERR', p, e, flush=True)
    cols, rows, cell = 5, 4, 340
    per = cols * rows
    for s in range(0, len(cells), per):
        chunk = cells[s:s + per]
        sheet = Image.new('RGB', (cols * cell, rows * cell), (24, 22, 22))
        d = ImageDraw.Draw(sheet)
        for k, (tid, im) in enumerate(chunk):
            t = im.copy()
            t.thumbnail((cell - 12, cell - 12))
            x, y = (k % cols) * cell, (k // cols) * cell
            sheet.paste(t, (x + (cell - t.width) // 2, y + (cell - t.height) // 2))
            label = tid.split('_')[1]
            d.rectangle([x + 4, y + 4, x + 70, y + 36], fill=(229, 69, 47))
            d.text((x + 10, y + 5), label, font=font, fill=(255, 255, 255))
        sheet.save(out / f'sheet_g{gi}_{s // per}.jpg', quality=82)
    print(gi, group, len(files), flush=True)

(out / 'photos.json').write_text(json.dumps(meta, ensure_ascii=False, indent=1), encoding='utf-8')
print('done', len(meta))
