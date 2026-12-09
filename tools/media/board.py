"""usage: python board.py <thumbs_dir> <out.jpg> id1 id2 ...  -> labeled board, 4 per row"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

src, out, ids = Path(sys.argv[1]), sys.argv[2], sys.argv[3:]
font = ImageFont.load_default(size=24)
H, cols = 420, 4
ims = []
for i in ids:
    im = Image.open(src / f'{i}.jpg')
    im.thumbnail((620, H))
    ims.append((i, im))
rows = [ims[k:k + cols] for k in range(0, len(ims), cols)]
W = max(sum(im.width for _, im in r) + 8 * (len(r) + 1) for r in rows)
board = Image.new('RGB', (W, len(rows) * (H + 8) + 8), (20, 18, 18))
d = ImageDraw.Draw(board)
y = 8
for r in rows:
    x = 8
    for i, im in r:
        board.paste(im, (x, y))
        d.rectangle([x, y, x + 120, y + 32], fill=(229, 69, 47))
        d.text((x + 6, y + 3), i, font=font, fill='white')
        x += im.width + 8
    y += H + 8
board.thumbnail((2400, 2400))
board.save(out, quality=84)
print(out, board.size)
