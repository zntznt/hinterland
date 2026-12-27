// Hinterland: the roads. PREVIEW-ONLY drawing, pure (no DOM). Display coordinates.
// `ways` are { a, b, cls: "highway" | "road" | "track", traffic: 0..100, pts }; the routes are
// the model's and are exported, so they are drawn here and never moved.

import { ctD } from './carto.mjs';

    // ---- Roads body ---------------------------------------------------------
    // the roads as lines on the map. `o` = { u: world units per pixel, atlas, inTown: close enough for streets }
    const rdInk = (o) => o.inTown ? "#f3e8cc" : o.atlas ? "#b14a36" : "#5f6a70";
    function rdDraw(ways, o) {
      const { u, atlas, inTown } = o, cased = [], drawn = [];
      ways.forEach(e => {
        const d = ctD(e.pts), w = ((atlas ? 0.75 : 0.5) + (e.traffic || 0) * (atlas ? 0.022 : 0.012)) * u;
        const dash = e.cls === "track" ? ` stroke-dasharray="${(1.5 * u).toFixed(1)} ${(3 * u).toFixed(1)}"` : e.cls === "road" ? ` stroke-dasharray="${(7 * u).toFixed(1)} ${(1.8 * u).toFixed(1)}"` : "";
        if (inTown) cased.push(`<path d="${d}" fill="none" stroke="#8a7050" stroke-width="${(w * 1.5 + 1.6 * u).toFixed(2)}" opacity="0.85"${e.cls === "track" ? dash : ""}/>`);
        else if (atlas && e.cls === "highway") cased.push(`<path d="${d}" fill="none" stroke="#fff" stroke-width="${(w + 2 * u).toFixed(2)}" opacity="0.7"/>`);
        drawn.push(`<path class="road" d="${d}" fill="none" stroke="${rdInk(o)}" stroke-width="${(inTown ? 1.5 * w : w).toFixed(2)}" opacity="${atlas ? 0.9 : 0.55}" stroke-linejoin="round" stroke-linecap="${e.cls === "track" ? "butt" : "round"}"${dash}/>`);
      });
      return cased.join("") + drawn.join("");
    }
    // what stands on and beside the roads close up, painted into growBuilt's picture `B`
    function* rdPaint(B, R, F, sites) {}
    // how far a point is outside the ground the roads keep clear of trees; below 0 is on it
    const rdClear = (R, x, y) => 9;

// ---- Roads API -------------------------------------------------------------
export { rdDraw, rdInk, rdPaint, rdClear };
