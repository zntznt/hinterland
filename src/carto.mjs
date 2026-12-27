// Hinterland: the cartographer's toolkit. PREVIEW-ONLY geometry, pure (no DOM).
// Organic borders, smooth rivers, the symbol set, label placement.
// Exports keep the engine's exact polygons; only the drawing passes through here.
// Coordinates are DISPLAY space (x right, y DOWN) unless a name says otherwise.

import { rlHypot } from './relief.mjs';

    // ---- Carto body ---------------------------------------------------------
    const ctHash = (a, b, c) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return (s - Math.floor(s)) * 2 - 1; };
    const ctD = (pts, closed) => pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + "," + p[1].toFixed(1)).join("") + (closed ? "Z" : "");

    // How much of the printed ink is left over the painting at `u` world units to the reader's pixel: all of
    // it on the whole map, none among the streets. By the reader's pixel, never the screen's, so all screens show one map
    const ctFade = (u) => { const t = Math.max(0, Math.min(1, (u - 0.28) / 0.42)); return t * (2 - t); };

    // the same lines drawn as curves through the midpoints of their segments: smooth
    // at any zoom for no extra points. Each line keeps its two ends; a ring is its edges.
    const ctCurve = (lines, closed) => lines.map((p, k) => (k && closed ? "L" : "M") + p[0][0].toFixed(1) + "," + p[0][1].toFixed(1) +
      (p.length < 3 ? "L" + p[p.length - 1].map(v => v.toFixed(1)) : p.slice(1, -1).map((c, i) => {
        const n = p[i + 2], e = i === p.length - 3 ? n : [(c[0] + n[0]) / 2, (c[1] + n[1]) / 2];
        return "Q" + c[0].toFixed(1) + "," + c[1].toFixed(1) + " " + e[0].toFixed(1) + "," + e[1].toFixed(1);
      }).join(""))).join("") + (closed ? "Z" : "");

    // Chaikin corner cutting; open lines keep their endpoints
    function ctSmooth(pts, rounds, closed) {
      let P = pts;
      for (let r = 0; r < rounds && P.length > 2; r++) {
        const out = closed ? [] : [P[0]], n = P.length;
        for (let i = 0; i < (closed ? n : n - 1); i++) {
          const a = P[i], b = P[(i + 1) % n];
          out.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
        }
        if (!closed) out.push(P[n - 1]);
        P = out;
      }
      return P;
    }

    // The borders the regions share, each drawn once. Outlines are cut where three
    // regions (or a region and the frame) meet, so both neighbours read the same line.
    function ctBorders(rings, WX, WY) {
      const key = (p) => p[0].toFixed(1) + "," + p[1].toFixed(1), rim = (p) => +(p[0] < 0.6 || p[0] > WX - 0.6) + (p[1] < 0.6 || p[1] > WY - 0.6);
      const loops = rings.map(rg => rg.filter((p, i) => key(p) !== key(rg[(i + 1) % rg.length])));
      const seen = new Set(), deg = new Map(), edges = new Map();
      loops.forEach(rg => rg.forEach((p, i) => {
        const a = key(p), b = key(rg[(i + 1) % rg.length]), k = a < b ? a + "|" + b : b + "|" + a;
        if (seen.has(k)) return; seen.add(k); for (const v of [a, b]) deg.set(v, (deg.get(v) || 0) + 1);
      }));
      const ends = (p) => deg.get(key(p)) !== 2 || rim(p) === 2;
      const walks = loops.map((rg, id) => {
        const at = Math.max(0, rg.findIndex(ends)), walk = [...rg.slice(at), ...rg.slice(0, at), rg[at]], lines = []; // [border, walked backwards]
        for (let i = 0; i + 1 < walk.length;) {
          let j = i + 1; while (j < walk.length - 1 && !ends(walk[j])) j++;
          const pts = walk.slice(i, j + 1), name = (q) => key(q[0]) + "|" + key(q[1]) + "|" + key(q[q.length - 1]), back = pts.slice().reverse(), other = edges.get(name(back));
          if (other) { other.regions.push(id); lines.push([other, true]); } else { const e = { pts, regions: [id], rim: pts.every(rim) }; edges.set(name(pts), e); lines.push([e, false]); }
          i = j;
        }
        return lines;
      });
      return { walks, edges: [...edges.values()] };
    }
    // each region's outline, as the lines of its borders laid end to end
    const ctRings = (walks) => walks.map(w => w.map(([e, back]) => back ? e.pts.slice().reverse() : e.pts));

    // One stream led into another, if it ends within `reach` of it: the last of its course is
    // let go and it bends round to come in slantwise, going the way the other goes.
    function ctJoin(line, into, reach) {
      const e = line[line.length - 1]; let at = -1, bd = reach;
      into.forEach((p, i) => { const d = rlHypot(p[0] - e[0], p[1] - e[1]); if (d < bd) { bd = d; at = i; } });
      if (at < 0) return null;
      let k = line.length - 1, back = 0; const cut = Math.min(0.4 * ctLen(line), Math.max(7, 0.8 * bd)), along = Math.max(3, 0.7 * bd);
      while (k > 1 && back < cut) { back += rlHypot(line[k][0] - line[k - 1][0], line[k][1] - line[k - 1][1]); k--; }
      let j = at, on = 0; while (j < into.length - 1 && on < along) { on += rlHypot(into[j + 1][0] - into[j][0], into[j + 1][1] - into[j][1]); j++; }
      const a = line[k], b = into[j], L = rlHypot(b[0] - a[0], b[1] - a[1]), way = (p, q) => { const l = rlHypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; };
      const u = way(line[Math.max(0, k - 2)], a), v = way(into[Math.max(0, j - 2)], into[Math.min(into.length - 1, j + 1)]), w = way(a, b), n = Math.max(3, Math.ceil(L / 1.5)), out = line.slice(0, k + 1);
      const m = [0.9 * L * u[0], 0.9 * L * u[1]], z = [0.6 * L * (v[0] + w[0]), 0.6 * L * (v[1] + w[1])];
      for (let i = 1; i <= n; i++) { const t = i / n, t2 = t * t, t3 = t2 * t, A = 2 * t3 - 3 * t2 + 1, B = t3 - 2 * t2 + t, C = 3 * t2 - 2 * t3, D = t3 - t2; out.push([A * a[0] + B * m[0] + C * b[0] + D * z[0], A * a[1] + B * m[1] + C * b[1] + D * z[1]]); }
      return out;
    }

    // The exported traces, eased into curves. A tributary ends ON the river it joins.
    function ctRivers(rivers) {
      const ease = (p) => p.map((q, i) => i && i < p.length - 1 ? [(p[i - 1][0] + 2 * q[0] + p[i + 1][0]) / 4, (p[i - 1][1] + 2 * q[1] + p[i + 1][1]) / 4] : q);
      // the engine's courses step cell to cell: ease the steps out, then let the water
      // wander again at a river's own scale (three wavelengths, pinned at both ends)
      const wander = (p, i) => {
        const L = ctLen(p); if (L < 24) return p;
        const n = Math.ceil(L / 4), a = i * 2.4, q = [];
        const full = []; { let k = 1, s0 = 0; for (let j = 0; j <= n; j++) { const s = L * j / n; let d = rlHypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]);
          while (k < p.length - 1 && s0 + d < s) { s0 += d; k++; d = rlHypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]); }
          const t = d ? Math.min(1, (s - s0) / d) : 0; full.push([p[k - 1][0] + (p[k][0] - p[k - 1][0]) * t, p[k - 1][1] + (p[k][1] - p[k - 1][1]) * t]); } }
        for (let j = 0; j <= n; j++) {
          const u0 = full[Math.max(0, j - 1)], u1 = full[Math.min(n, j + 1)], l = rlHypot(u1[0] - u0[0], u1[1] - u0[1]) || 1, s = L * j / n;
          const w = Math.min(1, j / 9, (n - j) / 9) * (2.0 * Math.sin(s / 17 + a + 1.7 * Math.sin(s / 61 + a)) + 1.1 * Math.sin(s / 7.3 + 2 * a + Math.sin(s / 23)) + 0.55 * Math.sin(s / 3.3 + a + 1.3 * Math.sin(s / 11 + a)));
          q.push([full[j][0] - (u1[1] - u0[1]) / l * w, full[j][1] + (u1[0] - u0[0]) / l * w]);
        }
        return q;
      };
      const out = rivers.map((rv, i) => ctSmooth(wander(ease(ease(ctSmooth(ease(rv.pts), 1, false))), i), 1, false));
      rivers.forEach((rv, i) => {
        const P = rv.into !== undefined && rv.into !== null && out[rv.into]; if (!P || rv.into === i) return;
        out[i] = ctJoin(out[i], P, 60) || out[i];
      });
      return out;
    }

    // a stretch of a line, as an evenly spaced polyline that reads left to right
    const ctCum = (pts) => { const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + rlHypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return cum; };
    function ctStretch(pts, from, to, cum = ctCum(pts)) {
      const total = cum[cum.length - 1], at = (s) => {
        let k = 1; while (k < cum.length - 1 && cum[k] < s) k++;
        const t = (s - cum[k - 1]) / ((cum[k] - cum[k - 1]) || 1);
        return [pts[k - 1][0] + (pts[k][0] - pts[k - 1][0]) * t, pts[k - 1][1] + (pts[k][1] - pts[k - 1][1]) * t];
      };
      if (to > total || from < 0) return null;
      const n = 9, out = []; for (let i = 0; i <= n; i++) out.push(at(from + (to - from) * i / n));
      return out[n][0] < out[0][0] ? out.reverse() : out;
    }
    const ctLen = (pts) => { let s = 0; for (let i = 1; i < pts.length; i++) s += rlHypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return s; };

    // Label placement: every mark and every word keeps clear air about it; a name that
    // cannot find clear ground is left off rather than stacked on another.
    // `view` is the part of the map on screen: a name sits wholly inside it or wholly
    // out, never cut by the frame. `within` asks one call for a seat inside only.
    // `u` is a pixel. A mark has an owner (`own`): its own name may stand close by it.
    function ctPlacer(bounds, view, u = 1) {
      const boxes = [], marks = [], tried = new Map(), outside = (b) => b[0] >= view[2] || b[2] <= view[0] || b[1] >= view[3] || b[3] <= view[1];
      const over = (b, F) => b[0] < F[0] || b[1] < F[1] || b[2] > F[2] || b[3] > F[3];
      const cut = (bs) => view && !bs.every(outside) && bs.some(b => over(b, view));
      const near = (b, air) => boxes.some(o => b[0] < o[2] + air && b[2] > o[0] - air && b[1] < o[3] + air && b[3] > o[1] - air);
      const gap = (b, x, y, r) => rlHypot(Math.max(b[0] - x, x - b[2], 0), Math.max(b[1] - y, y - b[3], 0)) - r;
      return {
        reserve: (x0, y0, x1, y1) => boxes.push([x0, y0, x1, y1]),
        held: () => boxes.slice(),
        put: (held) => boxes.splice(0, boxes.length, ...held), // back to what was held then
        mark: (x, y, r, own) => marks.push([x, y, r, own]),
        // a point label takes the first clear seat of `seats` (see ctSeats). `of` is the mark it names,
        // { x, y, r, own }: no other mark may stand as near,
        // but one on the very spot is taken for its own. `air` is the clear pixels about it.
        point: (seats, w, h, of, air, below, within) => {
          for (const [sx, sy, anchor] of seats) {
            const x0 = anchor === "start" ? sx : anchor === "end" ? sx - w : sx - w / 2, b = [x0, sy - h * 0.78, x0 + w, sy + h * 0.22 + (below || 0)];
            if (over(b, within || bounds) || cut([b]) || near(b, Math.min(air, 4) * u)) continue;
            const ink = [x0, b[1] + 0.1 * h, b[2], b[3] - 0.1 * h], far = Math.max(air * u, of ? gap(ink, of.x, of.y, of.r) + air * u / 4 : 0); // the letters do not fill their box
            if (marks.some(m => gap(ink, m[0], m[1], m[2]) < (of && (m[3] === of.own || rlHypot(m[0] - of.x, m[1] - of.y) < of.r) ? u : far))) continue;
            boxes.push(b); return { x: sx, y: sy, anchor };
          }
          return null;
        },
        // a line label: slide out from the middle until the whole run is clear and nearly straight.
        // `avoid` are points of other lines: no more than `most` of them under the name, and as few as can be.
        // One that may cross a line may stand closer to marks and names too
        along: (pts, w, h, straight, within, avoid, on, most) => { // `on`: whether a point is ground this name may stand on
          const L = ctLen(pts); if (L < w * 1.04) return null;
          const step = Math.max(0.0125, 4 * u / L), cum = ctCum(pts), xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), far = 2 * h, X0 = Math.min(...xs) - far, X1 = Math.max(...xs) + far, Y0 = Math.min(...ys) - far, Y1 = Math.max(...ys) + far;
          const shun = (avoid || []).filter(q => q[0] > X0 && q[0] < X1 && q[1] > Y0 && q[1] < Y1); let best = null, least = (most || 0) + 1;
          const seat = (c) => {
            const s = ctStretch(pts, L * c - w / 2, L * c + w / 2, cum); if (!s || within && over([...s[4], ...s[4]], within)) return null;
            const chord = rlHypot(s[9][0] - s[0][0], s[9][1] - s[0][1]); if (chord < w * (straight || 0.95) || on && !s.every(on)) return null;
            // boxes at the points and halfway between, so no mark slips through a gap
            const bs = s.flatMap((p, i) => i ? [[(p[0] + s[i - 1][0]) / 2, (p[1] + s[i - 1][1]) / 2], p] : [p]).map(p => [p[0] - h * 0.5, p[1] - h * 1.1, p[0] + h * 0.5, p[1] + h * 0.3]);
            return cut(bs) || bs.some(b => over(b, within || bounds)) ? null : [s, bs, [0, 1, 2, 3].map(i => (i < 2 ? Math.min : Math.max)(...bs.map(b => b[i])))];
          };
          // a line is often tried again with less to avoid: where it could stand is worked out once
          let seats = tried.get(pts); if (!seats || seats.within !== within || seats.w !== w || seats.h !== h) tried.set(pts, seats = Object.assign([], { within, w, h }));
          for (let k = 0; k * step < 1 - w / L; k++) {
            if (seats[k] === undefined) seats[k] = seat(0.5 + (k & 1 ? -1 : 1) * ((k + 1) >> 1) * step); if (!seats[k]) continue;
            const [, bs, all] = seats[k], air = (most ? 1 : 4) * u, m = h / 2;
            if (bs.some(b => near(b, (most ? 2 : 4) * u)) || marks.some(m => gap(all, m[0], m[1], m[2]) < air && bs.some(b => gap(b, m[0], m[1], m[2]) < air))) continue;
            const n = shun.filter(q => q[0] > all[0] - m && q[0] < all[2] + m && q[1] > all[1] - m && q[1] < all[3] + m && bs.some(b => q[0] > b[0] - m && q[0] < b[2] + m && q[1] > b[1] - m && q[1] < b[3] + m)).length;
            if (n < least) { least = n; best = seats[k]; if (!n) break; }
          }
          if (best) boxes.push(...best[1]); return best && best[0];
        }
      };
    }
    // the seats about a mark in the order a cartographer tries them: upper right first, the
    // right before the left, and all the near ones before a ring a little further out
    // Given the name's width `w`, last of all over or under the mark but slid to one side
    const ctSeats = (x, y, r, h, w) => [0.22, 0.7].flatMap(o => [[0.8, -0.6], [1, 0], [0.8, 0.6], [0, -1], [-0.8, -0.6], [-1, 0], [0, 1], [-0.8, 0.6], [0.5, -0.87], [0.5, 0.87], [-0.5, -0.87], [-0.5, 0.87]]
      .map(([cx, cy]) => [x + cx * (r + o * h), y + cy * (r + o * h) + h * (0.31 + 0.41 * cy), cx > 0 ? "start" : cx ? "end" : "middle"]))
      .concat(!w ? [] : [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([sx, cy]) => [x + 0.2 * w * sx, y + cy * (r + 0.22 * h) + h * (0.31 + 0.41 * cy), "middle"]));

    // The symbol set, drawn at ~11 screen px about the origin. `c` is the ink.
    const ctInk = "#22303a";
    const CT_SYM = {
      port: `<circle cy="-4.4" r="1.5" fill="none"/><path d="M0,-2.9V5M-2.6,-1.1H2.6M-4.6,1.4C-4.2,4 -2,5 0,5C2,5 4.2,4 4.6,1.4" fill="none"/>`,
      refinery: `<path d="M-5,4.6V-0.6L-1.7,1.4V-0.6L1.6,1.4V-5H4.2V4.6Z" stroke="none" fill="currentColor"/>`,
      gar: `<path d="M-1.7,-3.8A1.75,1.75 0 0 1 1.7,-3.8M-2.8,-1.4L-2.2,3.4M2.8,-1.4L2.2,3.4" fill="none"/><path d="M-4.6,-1.2L-1.9,-3.8H1.9L4.6,-1.2ZM-3.6,5V3.2H3.6V5ZM0,-0.7C1.2,0.6 1.5,1.2 1.3,1.9A1.35,1.35 0 0 1 -1.3,1.9C-1.5,1.2 -1.2,0.6 0,-0.7Z" stroke="none" fill="currentColor"/>`,
      tower: `<path d="M-2.4,5.2L-0.6,-1.6H0.6L2.4,5.2M-1.5,1.9H1.5M-3.4,-3H-4.6M3.4,-3H4.6M-2.3,-5.2L-3.1,-6M2.3,-5.2L3.1,-6" fill="none"/><circle cy="-3" r="1.7" stroke="none" fill="currentColor"/>`,
      ruin: `<path d="M0,-3.6a1.35,1.35 0 1 0 .01,0ZM-3.2,1.2a1.35,1.35 0 1 0 .01,0ZM3.2,1.2a1.35,1.35 0 1 0 .01,0Z" stroke="none" fill="currentColor"/>`,
      deadhold: `<path d="M-3,-3L3,3M3,-3L-3,3" fill="none"/>`,
      pass: `<path d="M-4.4,-4.4C-1.4,-2 -1.4,2 -4.4,4.4M4.4,-4.4C1.4,-2 1.4,2 4.4,4.4" fill="none"/>`,
      bridge: `<path d="M-5,-2H5M-5,2H5M-5,-2L-6.4,-3.6M5,-2L6.4,-3.6M-5,2L-6.4,3.6M5,2L6.4,3.6" fill="none"/>`,
      peak: `<path d="M0,-4L3.7,2.8H-3.7Z" stroke="none" fill="currentColor"/>`,
      sanct: `<path d="M0.6,-5.6C1,-3.6 3,-2.6 3,-0.2A3,2.9 0 0 1 -3,-0.2C-3,-1.4 -2.4,-2.2 -1.7,-2.8C-1.5,-2 -1.2,-1.7 -0.7,-1.6C-1,-3.2 -0.4,-4.8 0.6,-5.6Z" stroke="none" fill="currentColor"/><path d="M-4.8,1.8C-3.6,4 -1.8,4.4 0,4.4C1.8,4.4 3.6,4 4.8,1.8M-2,5.2H2" fill="none"/>`,
      skyport: `<path d="M-5.4,1.6L0,-2.6L5.4,1.6M-3.4,4.4L0,1.8L3.4,4.4" fill="none"/>`,
      dominion: `<path d="M-3.4,6V-6" fill="none"/><path d="M-3.4,-6H5L2.6,-3.4L5,-0.8H-3.4Z" stroke="none" fill="currentColor"/>`,
      maelstrom: `<path d="M0.4,0.2C1.6,-0.6 1,-2.2 -0.6,-2.2C-2.8,-2.2 -3.6,0.4 -2.4,2.2C-0.8,4.6 3,4.2 4.4,1.6C6,-1.6 3.8,-5.4 0,-5.8" fill="none"/>`,
      freeport: `<circle r="4.6" fill="none"/><circle r="1.4" stroke="none" fill="currentColor"/>`,
      sanctuary: `<path d="M0,-5.4L1.5,-1.7L5.4,-1.5L2.3,0.9L3.4,4.8L0,2.6L-3.4,4.8L-2.3,0.9L-5.4,-1.5L-1.5,-1.7Z" stroke="none" fill="currentColor"/>`,
      camp: `<path d="M-5,4L0,-4.4L5,4M-1.4,4L0,1L1.4,4" fill="none"/>`,
      still: `<circle r="3.8" fill="none"/><path d="M-4.6,4.6L4.6,-4.6" fill="none"/>`,
      evt: `<path d="M0,-4.6V4.6M-4,-2.3L4,2.3M4,-2.3L-4,2.3" fill="none" stroke-width="1.6"/>`,
      healer: `<path d="M-1.4,-4.4H1.4V-1.4H4.4V1.4H1.4V4.4H-1.4V1.4H-4.4V-1.4H-1.4Z" stroke="none" fill="currentColor"/>`,
      waterworks: `<path d="M0,-5C2.4,-1.8 3.7,-0.2 3.7,1.6A3.7,3.7 0 0 1 -3.7,1.6C-3.7,-0.2 -2.4,-1.8 0,-5Z" stroke="none" fill="currentColor"/>`,
      wardstation: `<path d="M0,-5L4.2,-3.4V0C4.2,2.6 2.4,4.2 0,5.2C-2.4,4.2 -4.2,2.6 -4.2,0V-3.4Z" stroke="none" fill="currentColor"/>`,
      counting_house: `<circle r="4.2" fill="none"/><path d="M0,-2.2V2.2M-1.7,0H1.7" fill="none"/>`,
      temple: `<path d="M-5,-1.6L0,-5L5,-1.6ZM-5,4.6V3.2H5V4.6Z" stroke="none" fill="currentColor"/><path d="M-3.2,-1V3M0,-1V3M3.2,-1V3" fill="none"/>`,
      keep: `<path d="M-5.2,4.8V1.2H5.2V4.8H1.2V3.6A1.2,1.2 0 0 0 -1.2,3.6V4.8ZM-2.7,0.2A2.7,3.2 0 0 1 2.7,0.2ZM-5.4,0.2A1.15,1.5 0 0 1 -3.3,0.2ZM3.3,0.2A1.15,1.5 0 0 1 5.4,0.2ZM-0.9,-3.4V-5H0.9V-3.4Z" stroke="none" fill="currentColor"/>`,
      library: `<path d="M0,-2.8C-1.6,-4 -3.4,-4 -5,-3.6V3.4C-3.4,3 -1.6,3 0,4.2C1.6,3 3.4,3 5,3.4V-3.6C3.4,-4 1.6,-4 0,-2.8ZM0,-2.8V4.2" fill="none"/>`,
      guildhall: `<circle r="2.7" fill="none" stroke-width="2"/><path d="M3,0L4.7,0M2.1,2.1L3.3,3.3M0,3L0,4.7M-2.1,2.1L-3.3,3.3M-3,0L-4.7,0M-2.1,-2.1L-3.3,-3.3M0,-3L0,-4.7M2.1,-2.1L3.3,-3.3" fill="none" stroke-width="1.9" stroke-linecap="butt"/>`,
      market: `<path d="M-4.6,-4H4.6L5.2,-1H-5.2Z" stroke="none" fill="currentColor"/><path d="M-4,-1V4.4H4V-1" fill="none"/>`
    };
    // one mark: a paper keyline under the ink instead of a white halo around a letter
    function ctSymbol(name, cls, x, y, scale, color, rot, extra) {
      const body = CT_SYM[name];
      return `<g class="${cls}" transform="translate(${x.toFixed(1)},${y.toFixed(1)}) scale(${scale.toFixed(3)})${rot ? ` rotate(${rot.toFixed(0)})` : ""}" color="${color}" stroke-linecap="round" stroke-linejoin="round">` +
        `<g class="key" stroke="#fff" stroke-width="3.4" opacity="0.8" color="#fff">${body.replace(/stroke(="none"|-(width|linecap)="[^"]*")/g, "")}</g>` +
        `<g stroke="currentColor" stroke-width="1.2">${body}</g>${extra || ""}</g>`;
    }

// ---- Carto API -------------------------------------------------------------
export { ctFade, ctCurve, ctHash, ctD, ctSmooth, ctBorders, ctRings, ctRivers, ctJoin, ctStretch, ctLen, ctPlacer, ctSeats, ctSymbol, CT_SYM, ctInk };
