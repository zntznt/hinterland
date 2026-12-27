// Hinterland: towns from afar. PREVIEW-ONLY drawing, pure (no DOM). Display coordinates.

import { rlContour, rlArea, rlCore, rlQuarter, rlHash } from './relief.mjs';
import { ctD, ctSmooth } from './carto.mjs';

    // ---- Cities body --------------------------------------------------------
    // From afar a city is its outline, where it reaches this year, and inside it the same
    // old town, avenues and districts that rlTown paints close up, as flat tints. Its
    // villages are a handful of roofs each.
    const CI_TINT = { park: "#aebd8a", villa: "#c6bf94", mill: "#b4a08c", poor: "#c09a7c", grand: "#d3bd98" }, CI_ROW = ["#d3bd98", "#c99d7b", "#c6b094", "#d0ac82"]; // terraces by their roofs
    const ciIn = (p, rg) => { let q = false; for (let i = 0, j = rg.length - 1; i < rg.length; j = i++) if ((rg[i][1] > p[1]) !== (rg[j][1] > p[1]) && p[0] < (rg[j][0] - rg[i][0]) * (p[1] - rg[i][1]) / (rg[j][1] - rg[i][1]) + rg[i][0]) q = !q; return q; };
    // how big a town's mark is, in pixels: smaller among its streets, but never too small to see that it is hollow
    const ciMark = (tier, close) => { const r = { metropolis: 6.4, city: 4.9, "works-town": 3 }[tier] || 2; return close ? 1.4 + 0.5 * r : r; };
    // the mark itself, `r` its radius: a star in a ring, a ringed dot, a dot, a small dot; filled where the grid
    // reaches (`on`), hollow where it does not. The key draws it too
    const ciDot = (tier, on, x, y, r, u) => {
      const k = r / (ciMark(tier) * u), cap = tier === "metropolis", city = tier === "city", w = (cap ? 1.5 : tier === "works-town" ? 1.3 : 1) * k * u;
      const disc = (cls, r, fill) => `<circle class="${cls}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" fill="${fill}" stroke="#22303a" stroke-width="${w.toFixed(2)}"/>`;
      return (city ? disc("ring", 4.9 * k * u, "#fbf5e6") : "") + disc("settle", city ? 2.9 * k * u : r, cap || !on ? "#fff" : "#22303a") +
        (cap ? `<path d="M0,-4.4L1.25,-1.4L4.4,-1.3L1.9,0.7L2.8,3.9L0,2.1L-2.8,3.9L-1.9,0.7L-4.4,-1.3L-1.25,-1.4Z" transform="translate(${x.toFixed(1)},${y.toFixed(1)}) scale(${(k * u).toFixed(3)})" fill="#b14a36"/>` : "");
    };
    // the districts as { type, tint, pts }: the ground nearer one centre of rlTown's lattice than any other.
    // They lie the same in every year, so all that the towns could ever reach are found once: `eff` says when.
    function ciQuarters(R, sites) {
      const F = R.fields, DS = 15, out = [], hub = (p, q) => [(p + 0.2 + 0.6 * rlHash(p, q, 91)) * DS, (q + 0.2 + 0.6 * rlHash(p, q, 92)) * DS];
      for (let q = 0; q * DS < R.H * R.cell; q++) for (let p = 0; p * DS < R.W * R.cell; p++) {
        const [x, y] = hub(p, q), c = Math.min(R.H - 1, y / R.cell | 0) * R.W + Math.min(R.W - 1, x / R.cell | 0), j = F.who[c], S = sites[j], id = p * 4096 + q;
        if (!S || !S.peak || F.eff[c] > S.peak + 25) continue;
        let P = [[x - 25, y - 25], [x + 25, y - 25], [x + 25, y + 25], [x - 25, y + 25]];
        for (let n = -2; n <= 2; n++) for (let m = -2; m <= 2; m++) if (m || n) {
          const [X, Y] = hub(p + m, q + n), side = (a) => (a[0] - (x + X) / 2) * (X - x) + (a[1] - (y + Y) / 2) * (Y - y);
          P = P.flatMap((a, i) => { const b = P[(i + 1) % P.length], s = side(a), t = side(b), cut = [a[0] + (b[0] - a[0]) * s / (s - t), a[1] + (b[1] - a[1]) * s / (s - t)]; return s <= 0 ? (t > 0 ? [a, cut] : [a]) : t < 0 ? [cut] : []; });
        }
        const type = rlQuarter(R, F, S, j, x, y, id); out.push({ S, eff: F.eff[c], type, tint: CI_TINT[type] || CI_ROW[Math.floor(rlHash(id, j, 95) * 4)], d: ctD(P, true) });
      }
      return out;
    }
    function ciShapes(C) {
      const { W, H, cell, water, fields: F } = C.R, f = Float32Array.from(F.eff, (v, c) => F.who[c] < 0 || water[c] ? -1 : Math.max(-1, Math.min(1, C.sites[F.who[c]].town - v)));
      const rings = rlContour(f, W, H, cell, 0).filter(rg => Math.abs(rlArea(rg)) > 24), live = C.sites.map((S, j) => ({ S, j })).filter(q => q.S.town);
      // a ring with a town's square in it is the town, and so are the gaps in it; the rest are villages
      const main = rings.filter(rg => live.some(({ S }) => ciIn([S.x, S.y], rg))), inTown = (rg) => main.includes(rg) || main.some(m => ciIn(rg[0], m));
      const line = (rgs) => rgs.map(rg => ctD(ctSmooth(rg, 1, true), true)).join(""), tints = {}, peaks = C.sites.map(S => S.peak).join();
      if (!C.quarters || C.quarters.peaks !== peaks) C.quarters = { peaks, all: ciQuarters(C.R, C.sites) };
      const quarters = C.quarters.all.filter(q => q.S.town && q.eff <= q.S.town + 25);
      for (const q of quarters) tints[q.tint] = (tints[q.tint] || "") + q.d;
      const ring = (S, r) => `M${(S.x - r).toFixed(1)},${S.y.toFixed(1)}a${r.toFixed(1)},${r.toFixed(1)} 0 1 0 ${(2 * r).toFixed(1)},0a${r.toFixed(1)},${r.toFixed(1)} 0 1 0 ${(-2 * r).toFixed(1)},0Z`, old = live.filter(q => rlCore(q.S));
      const roofs = rings.filter(rg => !inTown(rg)).map(rg => { // rows of houses, turned each its own way
        const X = rg.map(p => p[0]), Y = rg.map(p => p[1]), x = (Math.min(...X) + Math.max(...X)) / 2, y = (Math.min(...Y) + Math.max(...Y)) / 2, a = 3 * rlHash(x | 0, y | 0, 7), ca = Math.cos(a), sa = Math.sin(a); let d = "";
        for (let v = -5; v <= 5; v++) for (let u = -5; u <= 5; u++) {
          const p = (u + 0.4 * rlHash(u + 9, v + 9, x | 0)) * 3, q = v * 2.8, at = [x + p * ca - q * sa, y + p * sa + q * ca];
          if (ciIn(at, rg) && rlHash(u + 9, v + 9, y | 0) < 0.8) d += `M${at[0].toFixed(1)},${at[1].toFixed(1)}l${(1.8 * ca).toFixed(1)},${(1.8 * sa).toFixed(1)}`;
        }
        return d;
      }).join("");
      return { d: line(rings.filter(inTown)), hamlets: line(rings.filter(rg => !inTown(rg))), roofs, tints, quarters: quarters.map(q => q.d).join(""),
        core: old.map(q => ring(q.S, rlCore(q.S))).join(""), wall: old.map(q => ring(q.S, rlCore(q.S) + 0.8)).join(""),
        avenues: old.map(({ S, j }) => Array.from({ length: 8 }, (_, k) => { const a = F.lay[j] + k * Math.PI / 4, r = rlCore(S); return `M${S.x.toFixed(1)},${S.y.toFixed(1)}l${(r * Math.cos(a)).toFixed(1)},${(r * Math.sin(a)).toFixed(1)}`; }).join("")).join("") };
    }
    // `key` changes with the towns, and `C` (the cart) keeps the shapes until it does
    function ciDraw(C, key, o) {
      if (!C.shapes || C.shapes.key !== key) C.shapes = { key, ...ciShapes(C) };
      const s = C.shapes, far = Math.max(0, Math.min(1, (o.u - 0.6) / 0.3)), /* 1 on the whole map, where a village is a speck and its roofs too small to draw */ w = (units, px) => Math.max(units, px * o.u).toFixed(2), street = (d, k, a) => `<path d="${d}" fill="none" stroke="#efe3c8" stroke-width="${k}" stroke-opacity="${a}"/>`;
      return `<clipPath id="ciClip"><path d="${s.d}" clip-rule="evenodd"/></clipPath>` +
        `<path class="village" d="${s.hamlets}" fill="#d9bb8d" fill-opacity="${(0.55 + 0.37 * far).toFixed(2)}" fill-rule="evenodd" stroke="#93694a" stroke-width="${(0.6 * o.u).toFixed(2)}" stroke-opacity="${(0.9 * far).toFixed(2)}"/>` +
        (far < 1 ? `<path d="${s.roofs}" fill="none" stroke="#9c7759" stroke-width="${w(1.1, 1)}" stroke-opacity="${(1 - far).toFixed(2)}"/>` : "") +
        `<path class="cities" d="${s.d}" fill="#d0b28a" fill-rule="evenodd"/><g clip-path="url(#ciClip)">` + Object.entries(s.tints).map(([c, d]) => `<path d="${d}" fill="${c}"/>`).join("") + street(s.quarters, w(0.8, 0.5), 0.6 - 0.3 * far) +
        `<path d="${s.core}" fill="#b0906c"/>` + street(s.avenues, w(0.7, 0.5), 0.8) + street(s.wall, w(1, 0.7), 0.9) + `</g>` +
        `<path d="${s.d}" fill="none" stroke="#694a35" stroke-width="${(0.8 * o.u).toFixed(2)}" stroke-linejoin="round"/>`;
    }

// ---- Cities API ------------------------------------------------------------
export { ciDraw, ciMark, ciDot };
