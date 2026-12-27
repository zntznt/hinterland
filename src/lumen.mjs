// Hinterland: the lumen lines. PREVIEW-ONLY drawing, pure (no DOM). Display coordinates.
// `wires` are { a, b, cls: "trunk" | ..., pts: one point to a pylon }; where they run is the
// model's and is exported, so they are drawn here and never moved.

import { ctD } from './carto.mjs';

    // ---- Lumen body ---------------------------------------------------------
    // the grid is its own line, never a mark on a road: a dark pipe with the light in it,
    // strung from pylon to pylon. `spurs` are short lines from an aetherworks to its town.
    function luDraw(wires, spurs, o) {
      const { u, inTown } = o, line = (d, C, w) => `<path d="${d}" fill="none" stroke="${C}" stroke-width="${w.toFixed(2)}" stroke-linejoin="round" stroke-linecap="round"/>`;
      const wire = (pts, w) => line(ctD(pts), "#0e4f4b", (inTown ? 2.2 : 1.7) * w).replace("<path", '<path class="conduit"') + line(ctD(pts), "#7ff0e0", (inTown ? 1 : 0.7) * w);
      const post = inTown ? wires.map(e => e.pts.slice(1, -1).map(([x, y]) => `M${x.toFixed(1)},${y.toFixed(1)}h0`).join("")).join("") : "";
      return wires.map(e => wire(e.pts, (e.cls === "trunk" ? 1.3 : 1) * u)).join("") + spurs.map(pts => wire(pts, 1.3 * u)).join("") + (post && line(post, "#0e4f4b", 5 * u) + line(post, "#d6fff8", 2.2 * u));
    }
    function* luPaint(B, R, F, sites) {}
    const luClear = (R, x, y) => 9;

// ---- Lumen API -------------------------------------------------------------
export { luDraw, luPaint, luClear };
