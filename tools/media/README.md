# Media pipeline

Scripts that turned the originals in `/Works` (git-ignored, copy it by hand) into
`frontend/public/media` and `frontend/src/astra/media.json`. Background: `docs/HANDOFF.md`, section 7.

Setup (Windows):

    python -m venv venv
    venv/Scripts/python -m pip install pillow opencv-python-headless numpy
    npm i heic-convert@2        (in any folder; pass that folder as the 3rd argument of heic2jpg.js)

Order (set PYTHONIOENCODING=utf-8, the file names are Arabic):

    node heic2jpg.js <Works> <heic_out> <folder_with_node_modules>
    python sheets.py <Works> <tmp>/review2 <heic_out>     # photo contact sheets + photos.json
    python vsheets.py <Works> <tmp>/review                # video frame strips + videos.json
    python board.py <tmp>/review2/thumbs out.jpg g2_007 g1_048   # compare candidates
    python process.py <tmp>/review2 <heic_out> <Works> frontend/public/media frontend/src/astra/media.json

`process.py` reads photos.json from `review2` and videos.json from the sibling `review`.
`PICKS` maps each slug to a review id and, for videos, the cover frame index `k`.
The ids only match while the Works folder is unchanged. To add a work: add it to `PICKS`,
run process.py, then add a line to `LIST` in `frontend/src/astra/works.js`.
