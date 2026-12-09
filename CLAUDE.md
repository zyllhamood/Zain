# Zain Alabdin — photographer & filmmaker site

Read `docs/HANDOFF.md` before doing anything: it holds the full story of the redesign
(the reasoning behind every section, libraries and why, content curation, open
decisions and gotchas). This file is the short version.

## The user
- Writes in Saudi Arabic. Always reply in Arabic.
- Design work is done section by section: purpose and current problems, 2–3 genuinely
  different ideas, research and compare libraries (latest versions), pick the strongest,
  then end with a short per-section summary (ideas, choice and why, libraries).
- React + Chakra UI v2 only for components and styling. Extra libraries only for what
  Chakra lacks (motion, scroll, 3D, sliders, charts). No second component library, no
  Tailwind. Rebuild effects from other kits in Chakra.
- All sections must read as one identity (shared colours, type, spacing, motion).

## Where things are
- `frontend/` is a Create React App (react-scripts 5, React 19). `npm start` there
  (or the `frontend-opus` config in `.claude/launch.json`, port 3001).
- Routes (`frontend/src/App.js`): `/opus` and `/astra` both render
  `screens/Home_Astra.jsx` (the new home); `/works` renders `screens/Works_Astra.jsx`;
  `/` redirects to `/astra` (the user's choice, leave it); `/all-photos` and
  `/all-videos` redirect to `/works`.
- Shared design system: `frontend/src/astra/`
  - `tokens.js` colours `C`, fonts `F`, easing, `HOME = '/opus'`, motion-wrapped Chakra
    components (`MBox`, `MImg`, `MHeader`, `MLi`), keyframes, grain.
  - `LensMark.jsx` the logo as 6 SVG pieces + GSAP intro, footer wordmark paths.
  - `kit.jsx` header, mobile menu, footer, viewer (lightbox), cursor, `WorkMedia`
    (hover flip-book for videos), `AstraPage` shell (Lenis, MotionConfig, scroll/hash).
  - `works.js` portfolio content (categories, 67 works, Drive ids, home highlights,
    hero frames, services). `media.json` generated media facts.
  - `fonts.css` + `fonts/` Thmanyah Sans (body) and Thmanyah Serif Display (headings).
- Images: `frontend/public/media/<slug>-1600.webp`, `-720.webp`,
  `<slug>-fN-1080.webp` (video preview frames). Not `public/works` (route collision).
- Originals: `/Works` (8.9 GB, git-ignored, not on GitHub). Asset scripts: `tools/media/`.
- The site is static. The backend (`/backend`) and old screens (Login, Control,
  Create*, EditVideo, AllPhotos, AllVideos, Home.jsx, components/Navbar) are no longer
  routed but still on disk, waiting for the user's decision.

## Gotchas
- Chakra v2 logical props (`ps`, `pe`, `ms`, `me`, `insetInlineStart`) resolve as LTR
  even in `dir="rtl"` pages. Use `left`/`right`/`pl`/`pr`.
- Never put `as=` on a `chakra(motion.x)` component: it replaces the motion element.
- An element with `clip-path` reads as not visible to IntersectionObserver: put
  `useInView` on its parent.
- Stop Lenis (`lenis.stop()`) while a modal or the mobile menu is open.
- Browser-pane screenshots are often stale: confirm state through the DOM.
