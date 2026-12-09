"""Build web assets for the curated works.
usage: python process.py <review2_dir> <heic_dir> <works_root> <public_media_out> <media_json_out>
Reads photos.json from <review2_dir> and videos.json from the sibling folder 'review'
(produced by sheets.py / vsheets.py). Run with PYTHONIOENCODING=utf-8.
"""
import sys, json
from pathlib import Path
import cv2
from PIL import Image, ImageOps

review, heic, root, out, media_out = (Path(a) for a in sys.argv[1:6])
out.mkdir(parents=True, exist_ok=True)
photos = {p['id']: p for p in json.loads((review / 'photos.json').read_text(encoding='utf-8'))}
videos = {v['id']: v for v in json.loads((Path(str(review).replace('review2', 'review')) / 'videos.json').read_text(encoding='utf-8'))}
FRACS = [0.06, 0.2, 0.36, 0.52, 0.68, 0.84]

# slug: (source id, extra)   extra: crop=(l,t,r,b) fractions for photos, k=poster frame index for videos
# Source ids: gN_iii = photo i of group N (0 تصوير بالجوال/صور, 1 خلفية بيضاء, 2 صور بالتكوين, 3 عقارات/صور),
# vNNN = video in sorted order over the whole Works folder.
PICKS = {
    # food & drink
    'food-doka-splash': ('g2_007', {}), 'food-milk-splash': ('g2_013', {}), 'food-carmel-drip': ('g2_002', {}),
    'food-flour': ('g2_011', {}), 'food-flying-bread': ('g2_029', {}), 'food-chemex': ('g2_031', {}),
    'food-pink-cake': ('g2_021', {}), 'food-summer-cake': ('g2_019', {}), 'food-crepe': ('g2_037', {}),
    'food-carmel-flatlay': ('g2_000', {}), 'food-rustic-bread': ('g2_010', {}), 'food-mini-tarts': ('g1_048', {}),
    'food-choc-xo': ('g1_041', {}), 'food-petit-arc': ('g1_047', {}), 'food-dessert-tower': ('g1_026', {}),
    'food-mint-tea': ('g0_014', {}), 'food-pour-over': ('g0_070', {}),
    'food-ras-opening': ('v003', {'k': 1}), 'food-cafe-morning': ('v020', {'k': 0}),
    'food-bogota': ('v014', {'k': 2}), 'food-keeta': ('v037', {'k': 3}),
    # perfume & products
    'prod-ladun-box': ('g1_007', {}), 'prod-tejan-oud': ('g1_042', {}), 'prod-casray-watch': ('g1_001', {}),
    'prod-kamstka': ('g1_011', {}), 'prod-mandala': ('g1_020', {}), 'prod-candy-sugar': ('g1_023', {}),
    'prod-bazil': ('g1_045', {}),
    'prod-ibraq-fire': ('v031', {'k': 3}), 'prod-ibraq-moon': ('v052', {'k': 2}), 'prod-oud-reel': ('v043', {'k': 3}),
    'prod-ladun-film': ('v059', {'k': 3}), 'prod-lafeminite': ('v071', {'k': 0}),
    'prod-lafeminite-lab': ('v028', {'k': 2}),
    # real estate
    'estate-bluehour': ('g3_007', {}), 'estate-night-facade': ('g3_021', {}), 'estate-aerial': ('g3_012', {}),
    'estate-stairs': ('g3_026', {}), 'estate-marble-majlis': ('g3_031', {}), 'estate-day-facade': ('g3_028', {}),
    'estate-sales-center': ('g3_030', {}), 'estate-pool': ('g3_015', {}),
    'estate-tower-model': ('v093', {'k': 1}), 'estate-villa-model': ('v099', {'k': 3}), 'estate-compound': ('v096', {'k': 5}),
    'estate-resort': ('v089', {'k': 4}), 'estate-amenities': ('v062', {'k': 1}),
    # events & organisations
    'ev-blackhat': ('v007', {'k': 1}), 'ev-investment': ('v005', {'k': 2}), 'ev-biban-nal': ('v001', {'k': 3}),
    'ev-nemran': ('v000', {'k': 0}), 'ev-dazn': ('v008', {'k': 0}), 'ev-natural-life': ('v006', {'k': 0}),
    'ev-outlet': ('v002', {'k': 0}), 'ev-customs-club': ('v088', {'k': 0}),
    # people & places
    'ppl-desert-jump': ('g0_002', {'crop': (0, 0, 1, 0.91)}),  # crop removes a profile icon in the corner
    'ppl-burqa': ('g0_045', {}), 'ppl-ithra': ('g0_053', {}),
    'ppl-rugs': ('g0_052', {}), 'ppl-red-tea': ('g0_024', {}), 'ppl-haram-lantern': ('g0_034', {}),
    'ppl-green-dome': ('g0_058', {}), 'ppl-stone-door': ('g0_078', {}), 'ppl-towers': ('g0_021', {}),
    'ppl-embrace': ('g0_074', {}), 'ppl-bisht': ('g0_046', {}),
    'ppl-desert-night': ('v011', {'k': 5}),
}


def save_sizes(im, slug, sizes):
    res = {}
    for name, edge, q in sizes:
        c = im.copy()
        c.thumbnail((edge, edge), Image.LANCZOS)
        path = out / f'{slug}-{name}.webp'
        c.save(path, 'WEBP', quality=q, method=6)
        res[name] = path.stat().st_size
    return res


def avg_color(im):
    c = im.copy().convert('RGB').resize((1, 1), Image.BOX).getpixel((0, 0))
    return '#%02x%02x%02x' % c


media, report = {}, []
for slug, (sid, extra) in PICKS.items():
    if sid.startswith('g'):
        p = photos[sid]
        src = Path(p['path'])
        conv = heic / src.relative_to(root).with_suffix('.jpg')
        if src.suffix.lower() == '.heic' and conv.exists():
            src = conv
        im = ImageOps.exif_transpose(Image.open(src)).convert('RGB')
        if 'crop' in extra:
            l, t, r, b = extra['crop']
            im = im.crop((int(im.width * l), int(im.height * t), int(im.width * r), int(im.height * b)))
        sizes = save_sizes(im, slug, [('1600', 1600, 80), ('720', 720, 76)])
        media[slug] = {'kind': 'photo', 'w': im.width, 'h': im.height, 'color': avg_color(im)}
        report.append((slug, im.size, sizes))
    else:
        v = videos[sid]
        cap = cv2.VideoCapture(v['path'])
        n = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
        frames = {}
        for k, f in enumerate(FRACS):
            cap.set(cv2.CAP_PROP_POS_FRAMES, int(n * f))
            ok, fr = cap.read()
            if ok:
                frames[k] = Image.fromarray(cv2.cvtColor(fr, cv2.COLOR_BGR2RGB))
        cap.release()
        poster = frames[extra['k']]
        sizes = save_sizes(poster, slug, [('1600', 1600, 80), ('720', 720, 76)])
        flips = []
        for k, fr in frames.items():
            if k == extra['k'] or len(flips) >= 3:
                continue
            g = list(fr.convert('L').resize((32, 32)).get_flattened_data())
            mean = sum(g) / len(g)
            if 28 < mean < 228:  # skip black / white transition frames
                save_sizes(fr, f'{slug}-f{len(flips) + 1}', [('1080', 1080, 74)])
                flips.append(len(flips) + 1)
        media[slug] = {'kind': 'video', 'w': poster.width, 'h': poster.height, 'color': avg_color(poster),
                       'dur': v['dur'], 'flips': len(flips)}
        report.append((slug, poster.size, sizes))
    print(slug, report[-1][1], report[-1][2], flush=True)

media_out.write_text(json.dumps(media, ensure_ascii=False, indent=1), encoding='utf-8')
total = sum(f.stat().st_size for f in out.glob('*.webp'))
print('done', len(media), 'items', round(total / 1e6, 1), 'MB')
