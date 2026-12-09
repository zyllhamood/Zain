---
name: portfolio-media-pipeline
description: "How the Zain site's portfolio is structured and how its images were produced from the Works/ originals (Nov 2026)"
metadata:
  node_type: memory
  type: project
  originSessionId: 550ba06c-a905-4b71-97f7-da108cd44a0b
  modified: 2026-11-27T15:09:09.768Z
---

As of 2026-11-27 the site is static (backend detached, admin routes removed but files kept on disk). Portfolio = 67 curated works (43 photos, 24 videos) from the 308 files in `/Works` (originals, git-ignored, 8.9 GB).
- Curation, titles, clients, categories and Google Drive ids: `frontend/src/astra/works.js`. Media facts (size, colour, preview-frame count): `frontend/src/astra/media.json`.
- Optimized files: `frontend/public/media/<slug>-1600.webp`, `-720.webp`, and video preview frames `<slug>-f1..3-1080.webp`. Folder is `media`, not `works`, because a `public/works` folder collides with the `/works` route.
- Categories are by client industry (أطعمة ومشروبات، عطور ومنتجات، عقارات، فعاليات وجهات، ناس وأماكن) plus format filter (photo/reel/film) and an iPhone filter. The user's own folders were by technique.
- Videos have no embedded files: poster + flip frames; only 5 have Drive links (from the old backend DB). The rest show a WhatsApp request button until ids are added to `DRIVE`.

**Why:** Re-generating or adding works needs the same pipeline; it was a scratchpad script (Pillow + OpenCV in a venv; HEIC decoded with the `heic-convert` wasm package because Windows App Control blocks the pillow-heif DLL; several `.heic` files in Works are really JPEGs).
**How to apply:** To add works, process the new originals the same way into public/media, then add lines to works.js. Related: [[design-workflow-rules]], [[chakra-v2-rtl-logical-props]].
