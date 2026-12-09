---
name: chakra-v2-rtl-logical-props
description: "In the Zain frontend, Chakra v2 logical props (ps/pe/ms/me/insetInlineStart) resolve as LTR even inside dir=\"rtl\""
metadata:
  node_type: memory
  type: project
  originSessionId: 550ba06c-a905-4b71-97f7-da108cd44a0b
  modified: 2026-11-23T06:12:45.816Z
---

The Zain frontend uses Chakra UI v2 with the default theme (direction 'ltr'), while pages set dir="rtl" on a Box. Chakra v2 converts logical props such as `ps`, `pe`, `ms`, `me`, `insetInlineStart` into physical left/right based on the theme direction, so in these RTL pages they land on the wrong side. Also: framer-motion was upgraded to 14.x (Nov 2026); old files still use deprecated `motion(Box)`, which works with a console warning.

**Why:** A badge meant for the start (right) side rendered on the left in Home_Astra.
**How to apply:** In RTL screens use explicit `left`/`right`/`pl`/`pr`, or `sx` with real CSS logical properties. Related: [[design-workflow-rules]].
