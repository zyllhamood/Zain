---
name: design-workflow-rules
description: "How the user wants page redesigns done in the Zain photographer site (Chakra-only, per-section ideation, final summary)"
metadata:
  node_type: memory
  type: feedback
  originSessionId: 550ba06c-a905-4b71-97f7-da108cd44a0b
  modified: 2026-11-23T06:12:41.873Z
---

For redesigns of the Zain photographer site (React + Chakra UI v2, Arabic RTL), the user wants:
- Work section by section: purpose and current problems, then 2–3 genuinely different ideas, then research the best library for each idea (check latest versions, compare), then pick and build the strongest.
- All components and styling in Chakra. Extra libraries only for what Chakra lacks (motion, scroll, 3D, sliders, charts). No second component library and no Tailwind; rebuild effects from other kits in Chakra.
- Sections must share one identity (colors, type, spacing, motion language), each with some personality.
- End with a short per-section summary: ideas considered, which was chosen and why, libraries used. The user writes in Saudi Arabic, so reply in Arabic.

**Why:** Stated explicitly in the request to redesign Home_Astra (/opus), Nov 2026.
**How to apply:** Any future page or section redesign in this repo. See [[chakra-v2-rtl-logical-props]].
