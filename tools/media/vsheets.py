"""Frame strips for every video under a folder.
usage: python vsheets.py <works_root> <out_dir>
Writes out/vframes/<id>_<k>.jpg, out/vsheet_<n>.jpg and out/videos.json
Run with PYTHONIOENCODING=utf-8 (Arabic file names).
"""
import sys, json
from pathlib import Path
import cv2
from PIL import Image, ImageDraw, ImageFont

root, out = Path(sys.argv[1]), Path(sys.argv[2])
(out / 'vframes').mkdir(parents=True, exist_ok=True)
EXT = {'.mp4', '.mov', '.m4v'}
FRACS = [0.06, 0.2, 0.36, 0.52, 0.68, 0.84]
ROW_H = 230
font = ImageFont.load_default(size=22)

vids = [p for p in sorted(root.rglob('*')) if p.is_file() and p.suffix.lower() in EXT]
meta, rows = [], []
for i, p in enumerate(vids):
    vid = f'v{i:03d}'
    cap = cv2.VideoCapture(str(p))
    fps = cap.get(cv2.CAP_PROP_FPS) or 0
    n = int(cap.get(cv2.CAP_PROP_FRAME_COUNT) or 0)
    w, h = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH)), int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    frames, stats = [], []
    for k, f in enumerate(FRACS):
        cap.set(cv2.CAP_PROP_POS_FRAMES, max(0, int(n * f)))
        ok, fr = cap.read()
        if not ok:
            continue
        gray = cv2.cvtColor(fr, cv2.COLOR_BGR2GRAY)
        small = cv2.resize(gray, (0, 0), fx=0.25, fy=0.25)
        stats.append({'k': k, 't': round(n * f / fps, 2) if fps else 0,
                      'sharp': round(float(cv2.Laplacian(small, cv2.CV_64F).var()), 1),
                      'bright': round(float(small.mean()), 1)})
        im = Image.fromarray(cv2.cvtColor(fr, cv2.COLOR_BGR2RGB))
        im.thumbnail((900, 900))
        im.save(out / 'vframes' / f'{vid}_{k}.jpg', quality=84)
        frames.append(im)
    cap.release()
    if frames:
        fw, fh = frames[0].size
        w, h = (w, h) if (w >= h) == (fw >= fh) else (h, w)
    dur = round(n / fps, 1) if fps else 0
    meta.append({'id': vid, 'group': p.parent.relative_to(root).as_posix(), 'file': p.name, 'path': str(p),
                 'w': w, 'h': h, 'fps': round(fps, 2), 'dur': dur, 'mb': round(p.stat().st_size / 1e6, 1), 'frames': stats})
    if frames:
        strip = [f.copy() for f in frames]
        for f in strip:
            f.thumbnail((10000, ROW_H))
        width = sum(f.width for f in strip) + 6 * len(strip) + 170
        row = Image.new('RGB', (width, ROW_H + 8), (24, 22, 22))
        d = ImageDraw.Draw(row)
        d.rectangle([0, 0, 164, ROW_H + 8], fill=(229, 69, 47))
        d.text((10, 10), vid, font=font, fill='white')
        d.text((10, 44), f'{int(dur // 60)}:{int(dur % 60):02d}', font=font, fill='white')
        d.text((10, 78), f'{w}x{h}', font=font, fill='white')
        d.text((10, 112), f'{meta[-1]["mb"]}MB', font=font, fill='white')
        x = 170
        for f in strip:
            row.paste(f, (x, 4))
            x += f.width + 6
        rows.append(row)
    print(vid, p.parent.name, p.name, w, h, dur, flush=True)

per = 6
for s in range(0, len(rows), per):
    chunk = rows[s:s + per]
    W = max(r.width for r in chunk)
    sheet = Image.new('RGB', (W, sum(r.height for r in chunk) + 4 * len(chunk)), (12, 11, 11))
    y = 0
    for r in chunk:
        sheet.paste(r, (0, y))
        y += r.height + 4
    sheet.thumbnail((2400, 2400))
    sheet.save(out / f'vsheet_{s // per:02d}.jpg', quality=80)

(out / 'videos.json').write_text(json.dumps(meta, ensure_ascii=False, indent=1), encoding='utf-8')
print('done', len(meta))
