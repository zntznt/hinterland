// Hinterland: towns from afar. PREVIEW-ONLY drawing, pure (no DOM). Display coordinates.

import { rlContour, rlArea } from './relief.mjs';
import { ctD, ctSmooth } from './carto.mjs';

    // ---- Cities body --------------------------------------------------------
    // From afar a city is its outline: where it reaches this year. `key` changes with the
    // towns, and `C` (the cart) keeps the shapes until it does.
    function ciDraw(C, key, o) {
      if (!C.shapes || C.shapes.key !== key) {
        const F = C.R.fields, { W, H, cell } = C.R, f = Float32Array.from(F.eff, (v, c) => F.who[c] < 0 || C.R.water[c] ? -1 : Math.max(-1, Math.min(1, C.sites[F.who[c]].town - v)));
        C.shapes = { key, d: rlContour(f, W, H, cell, 0).filter(rg => Math.abs(rlArea(rg)) > 24).map(rg => ctD(ctSmooth(rg, 1, true), true)).join("") };
      }
      return `<path class="cities" d="${C.shapes.d}" fill="#d8b98e" fill-opacity="0.92" fill-rule="evenodd" stroke="#7a573a" stroke-width="${(0.8 * o.u).toFixed(2)}" stroke-linejoin="round"/>`;
    }

// ---- Cities API ------------------------------------------------------------
export { ciDraw };
