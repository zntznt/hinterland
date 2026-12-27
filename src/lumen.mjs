// Hinterland: the lumen lines. PREVIEW-ONLY drawing, pure (no DOM). Display coordinates.
// `wires` are { a, b, cls: "trunk" | ..., pts: one point to a pylon }; where they run is the
// model's and is exported, so they are drawn here and never moved.

import { ctD } from './carto.mjs';
import { rlAt, rlBins, rlEdge, rlPlant, rlTown, rlYards } from './relief.mjs';

    // ---- Lumen body ---------------------------------------------------------
    // The grid is its own line, never a mark on a road: on the atlas one fine line, ticked where
    // pylons stand, and where the grid is the subject a dark pipe with the light in it. `spurs`
    // are short lines from an aetherworks to its town. Close up all of it is painted (luPaint),
    // and drawn only where that picture does not reach yet.
    function luDraw(wires, spurs, o) {
      const { u, atlas, inTown } = o, all = wires.concat(spurs.map(pts => ({ cls: "trunk", pts })));
      const line = (d, C, w, more = "") => `<path${more} d="${d}" fill="none" stroke="${C}" stroke-width="${(w * u).toFixed(2)}" stroke-linejoin="round" stroke-linecap="round"/>`, conduit = ' class="conduit"';
      if (!atlas) return all.map(e => { const w = e.cls === "trunk" ? 1.3 : 1, d = ctD(e.pts); return line(d, "#0e4f4b", 1.7 * w, conduit) + line(d, "#7ff0e0", 0.7 * w); }).join("");
      const ticks = (e) => { const r = (e.cls === "trunk" ? 1.5 : 1.3) * u, step = Math.max(1, Math.round(13 * u / 17)); return e.pts.map(([x, y], i) => {
        if (!i || i === e.pts.length - 1 || i % step) return ""; const a = e.pts[i - 1], b = e.pts[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, X = r * (a[1] - b[1]) / l, Y = r * (b[0] - a[0]) / l;
        return `M${(x - X).toFixed(1)},${(y - Y).toFixed(1)}L${(x + X).toFixed(1)},${(y + Y).toFixed(1)}`; }).join(""); };
      return `<g opacity="0.8"${inTown ? ' clip-path="url(#wetClip)"' : ""}>` + all.map(e => line(ctD(e.pts), "#2f7874", e.cls === "trunk" ? 0.7 : 0.56, conduit)).join("") + line(all.map(ticks).join(""), "#2f7874", 0.5) + `</g>`;
    }

    // What stands along a line this year: { x, y, ux, uy: the way it runs, big, kind }, in order.
    // It ends where the houses do, at a receiving tower, and has a pylon at each of its own
    // points between; one in the water stands on a pier.
    function luStand(R, F, sites, e) {
      const P = e.pts, big = e.cls === "trunk", run = [0]; for (let i = 1; i < P.length; i++) run.push(run[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
      const L = run[run.length - 1], yards = e.from ? [] : rlYards(R, sites), at = (s) => { let i = 1; while (i < P.length - 1 && run[i] < s) i++; const t = (s - run[i - 1]) / (run[i] - run[i - 1] || 1); return [P[i - 1][0] + t * (P[i][0] - P[i - 1][0]), P[i - 1][1] + t * (P[i][1] - P[i - 1][1])]; };
      const wet = ([x, y], m) => rlAt(R, R.water, x, y) > 0.2 || rlEdge(R, x, y) < m;
      const edge = (way) => { // along the line from its end, to the last of the town and a little on
        let last = 0; for (let s = 0; s < last + 8 && s < L; s += 0.5) if (rlTown(R, F, sites, ...at(way(s)))) last = s;
        for (let k = 0; k < 60; k++) { const s = last + 2.2 + (k < 16 ? k : 15 - k) * 0.5, q = at(way(s)); if (s >= 0 && s <= L && !wet(q, 2) && !yards.some(([Y, r]) => Math.hypot(q[0] - Y.x, q[1] - Y.y) < r)) return way(s); }
        return way(0);
      };
      const s0 = e.from || edge(s => s), s1 = edge(s => L - s); if (s1 - s0 < 1) return [];
      const stops = [s0, ...run.filter(s => s > s0 + 5 && s < s1 - 5), s1], pts = stops.map(at);
      return pts.map((p, i) => {
        const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        return { x: p[0], y: p[1], ux: (b[0] - a[0]) / l, uy: (b[1] - a[1]) / l, big, kind: !i && e.from ? "works" : !i || i === pts.length - 1 ? "tower" : wet(p, 1) ? "pier" : "pylon" };
      });
    }
    const luHigh = (q) => (q.big ? 4.2 : 3.1); // where the cable hangs, which is how far off its shadow falls

    // the lines close up, painted into growBuilt's picture `B`: cables that sag from one pylon
    // to the next with the light in them, and their shadows on the ground below
    function* luPaint(B, R, F, sites) {
      const { px, box } = B, W = R.wires || []; if (!W.length || px > 0.78) return;
      const over = (k, x, y, C, a) => { // ink over whatever is there; a town painted out past the coast is not there
        if (a <= 0) return; const c = B.wet[k] || rlAt(R, R.water, x, y) < 0.5 ? B.cover[k] : 0, n = c + a - c * a; if (!c) B.up[k] = 0;
        for (let i = 0; i < 3; i++) B.rgb[k * 3 + i] = (B.rgb[k * 3 + i] * c * (1 - a) + C[i] * a) / n; B.cover[k] = n; B.wet[k] = 1;
      };
      const ink = (d, w) => Math.max(0, Math.min(1, (w - d) / px + 0.5)), SHADE = [58, 62, 88], IRON = [70, 84, 86];
      const spurs = sites.flatMap(S => { const P = S.works && S.town && rlPlant(R, S); if (!P) return []; const n = Math.max(1, Math.round(Math.hypot(S.x - P.x, S.y - P.y) / 9)); return [{ cls: "trunk", from: 9.9, pts: Array.from({ length: n + 1 }, (_, i) => [P.x + (S.x - P.x) * i / n, P.y + (S.y - P.y) * i / n]) }]; });
      const lines = W.concat(spurs).map(e => luStand(R, F, sites, e)), all = lines.flat().filter(q => B.touches(q, 10)); yield;
      for (const q of all) { // what stands on the ground, and the shade of a mast: its lattice laid out long
        const s = q.big ? 1.3 : 1, H = luHigh(q);
        if (q.kind === "tower") {
          box(q.x, q.y, 2.2 * s, (k, x, y) => { // a walled yard, and a round stone house under a ribbed copper roof
            const dx = x - q.x, dy = y - q.y, u = Math.abs(dx * q.ux + dy * q.uy), v = Math.abs(dy * q.ux - dx * q.uy), m = Math.max(u, v) / s, d = Math.hypot(dx, dy) / s; if (m > 1.5) return;
            if (d > 1) return B.put(k, m > 1.34 ? [184, 164, 130] : [226, 215, 190], 1, m > 1.34 ? 0.5 : 0);
            const rib = Math.abs((Math.atan2(dy, dx) / Math.PI * 4 + 8) % 1 - 0.5) > 0.5 - 0.07 / Math.max(d, 0.1);
            B.put(k, d > 0.86 ? [204, 190, 158] : rib ? [120, 178, 166] : [92, 150, 142], 1, H - 1.2 + (d > 0.86 ? 0 : 0.9 * (1 - d)));
          });
          continue;
        }
        if (q.kind === "works") continue;
        if (q.kind === "pier") {
          B.disc(q.x, q.y, 2 * s, (k, d, x, y) => over(k, x, y, [238, 246, 247], 0.6 * (1 - Math.abs(d - 0.78) / 0.2) * (0.6 + R.noise(x * 2, y * 2))));
          B.disc(q.x, q.y, 1.35 * s, (k, d) => { B.put(k, d > 0.82 ? [140, 126, 104] : [212, 200, 174], 1, 0.6); B.wet[k] = 1; });
        }
        const g = H / 1.414, base = 0.55 * s;
        box(q.x + g / 2, q.y + g / 2, g / 2 + 1.6 * s, (k, x, y) => {
          const dx = x - q.x, dy = y - q.y, a = (dx + dy) / 1.414, b = (dx - dy) / 1.414, w = base * (1 - a / H) + 0.05, tri = Math.abs((a / (1.5 * s) % 1 + 1) % 1 * 2 - 1);
          const mast = a < 0 || a > H ? 0 : px > 0.12 ? 0.6 * ink(Math.abs(b), w) : Math.max(ink(Math.abs(Math.abs(b) - w), 0.06), ink(Math.abs(Math.abs(b) - w * tri), 0.045));
          const ex = dx - g, ey = dy - g, arm = Math.abs(ey * q.ux - ex * q.uy) < 1.3 * s ? ink(Math.abs(ex * q.ux + ey * q.uy), 0.1) : 0;
          over(k, x, y, SHADE, 0.42 * Math.max(mast, arm));
        });
      }
      yield;
      for (const pts of lines) for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i], L = Math.hypot(b.x - a.x, b.y - a.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, H = luHigh(a); if (!B.touches({ x: mx, y: my }, L / 2 + H)) continue;
        const ux = (b.x - a.x) / L, uy = (b.y - a.y) / L, down = ux > 0 ? 1 : -1, dip = 0.035 * L, two = a.big ? 0.62 * Math.max(0, Math.min(1, (0.16 - px) / 0.06)) : 0; // a trunk line is a pair, once there is room to see it; from further off the light in it is lost and it looks less like a brook
        const lit = 0.9 * Math.min(1, 0.25 + 0.09 / px), core = Math.max(0.06, 0.2 * px), pipe = core + Math.max(0.05, 0.42 * px), g = (t) => H * (1 - 0.8 * t * (1 - t)) / 1.414;
        box(mx + H / 3, my + H / 3, L / 2 + H / 2, (k, x, y) => {
          const dx = x - a.x, dy = y - a.y, u = dx * ux + dy * uy, v = dy * ux - dx * uy, sag = (t) => 4 * dip * t * (1 - t) * down;
          let t = u / L, d; if (Math.abs(v) > 6) return;
          let q = t; for (let n = 0; n < 2; n++) q = (u - g(q) * (ux + uy)) / L;
          if (q > 0 && q < 1) { d = Math.abs(Math.abs(v - g(q) * (ux - uy) - sag(q)) - two); over(k, x, y, SHADE, 0.3 * Math.min(1, 0.1 / px) * ink(d, pipe)); }
          if (t < 0 || t > 1) return;
          d = Math.abs(Math.abs(v - sag(t)) - two); if (d > 0.8 + pipe) return;
          over(k, x, y, [134, 220, 204], 0.22 * lit * Math.exp(-d * d / 0.12)); over(k, x, y, [30, 98, 92], 0.88 * ink(d, pipe)); over(k, x, y, [172, 230, 216], lit * ink(d, core));
        });
      }
      yield;
      for (const q of all) { // and over the cable, the mast from above: four legs, braces, the arms, and the light on top
        const s = q.big ? 1.3 : 1, thin = Math.max(0.055, 0.3 * px), foot = 0.55 * s;
        if (q.kind === "works") continue;
        box(q.x, q.y, 1.6 * s, (k, x, y) => {
          const dx = x - q.x, dy = y - q.y, u = dx * q.ux + dy * q.uy, v = dy * q.ux - dx * q.uy, au = Math.abs(u), av = Math.abs(v), r = Math.hypot(u, v), m = Math.max(au, av);
          if (q.kind !== "tower") {
            over(k, x, y, [210, 200, 176], ink(Math.max(Math.abs(au - foot), Math.abs(av - foot)), 0.13 * s)); // the footings
            const lit = dx + dy < 0 ? [146, 156, 152] : IRON;
            over(k, x, y, lit, Math.max(ink(Math.abs(m - foot), thin), m < foot ? ink(Math.abs(au - av) / 1.414, thin) : 0, m < foot ? ink(Math.abs(m - 0.3 * s), 0.7 * thin) : 0));
            over(k, x, y, IRON, ink(Math.max(au - 0.1 * s * (1.5 - av / (1.3 * s)), av - 1.3 * s), Math.max(0, 0.3 * px - 0.05)));
          }
          over(k, x, y, [160, 238, 226], 0.5 * Math.exp(-r * r / (0.3 * s))); over(k, x, y, [38, 92, 90], ink(r, 0.34 * s)); over(k, x, y, [214, 252, 245], ink(r, 0.25 * s));
        });
      }
    }
    // how far a point is outside the ride cut through the woods below a line; below 0 is in it
    function luClear(R, x, y) {
      const W = R.wires; if (!W || !W.length) return 9;
      W.rides = W.rides || rlBins(W.map(e => e.pts.map(p => [p[0], p[1], e.cls === "trunk" ? 1.5 : 1.2])), 3);
      let e = 9; for (const [a, b] of W.rides.get(Math.floor(y / 8) * 4096 + Math.floor(x / 8)) || []) {
        const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1)));
        e = Math.min(e, Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy) - a[2]);
      }
      return e + 0.5 * R.noise(x * 0.4, y * 0.4);
    }

// ---- Lumen API -------------------------------------------------------------
export { luDraw, luStand, luPaint, luClear };
