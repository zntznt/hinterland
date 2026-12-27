// Hinterland: the roads. PREVIEW-ONLY drawing, pure (no DOM). Display coordinates.
// `ways` are { a, b, cls: "highway" | "road" | "track", traffic: 0..100, pts }; the routes are
// the model's and are exported, so they are drawn here and never moved.

import { ctD, ctFade } from './carto.mjs';
import { raClear, raLines } from './rails.mjs';
import { rlAt, rlBins, rlCore, rlEdge, rlField, rlHash, rlSmooth, rlTown, rlYards } from './relief.mjs';

    // ---- Roads body ---------------------------------------------------------
    // the roads as lines on the map. `o` = { u: world units per pixel, atlas, inTown: close enough for streets }
    const rdInk = (o) => o.atlas ? rdTint([177, 74, 54], ctFade(o.u)) : "#5f6a70", rdTint = (C, f) => "#" + C.map((v, i) => Math.round([122, 86, 54][i] * (1 - f) + v * f).toString(16).padStart(2, "0")).join(""); // near the end of its fade the red is a warm brown, for on a pale road red is pink
    function rdDraw(ways, o) {
      const { u, atlas, inTown } = o, f = atlas ? ctFade(u) : 1, cased = [], drawn = [];
      ways.forEach(e => {
        const d = ctD(e.pts), bed = 1.5 * RD_HALF[RD_CLS.indexOf(e.cls)], w = bed + (((atlas ? 0.75 : 0.5) + (e.traffic || 0) * (atlas ? 0.022 : 0.012)) * u - bed) * f; // as the ink goes, it settles between the kerbs of the painted road
        const dash = e.cls === "track" ? ` stroke-dasharray="${(1.5 * u).toFixed(1)} ${(3 * u).toFixed(1)}"` : e.cls === "road" ? ` stroke-dasharray="${(7 * u).toFixed(1)} ${(1.8 * u).toFixed(1)}"` : "";
        if (atlas && e.cls === "highway") cased.push(`<path d="${d}" fill="none" stroke="${rdTint([255, 255, 255], f)}" stroke-width="${(w + 1.5 * u).toFixed(2)}" opacity="0.7"/>`);
        drawn.push(`<path class="road" d="${d}" fill="none" stroke="${rdInk(o)}" stroke-width="${w.toFixed(2)}" opacity="${atlas ? 0.9 : 0.55}" stroke-linejoin="round" stroke-linecap="${e.cls === "track" ? "butt" : "round"}"${dash}/>`);
      });
      return (inTown ? '<g clip-path="url(#wetClip)">' : "<g>") + '<g id="inkRoads">' + cased.join("") + drawn.join("") + "</g></g>"; // close up they are painted, and drawn only where that picture does not reach yet
    }

    // Close up a road is a surface on the ground. Half its width, and the verge kept clear of
    // trees beside it: highway, road, track.
    const RD_CLS = ["highway", "road", "track"], RD_HALF = [0.62, 0.42, 0.25], RD_VERGE = [1.6, 1.4, 0.9];
    // a stretch of each as the painting shows it about zoom 6, for the key: `d` is its path, `u` 1
    const rdBed = (cls, d) => { const w = 2 * RD_HALF[RD_CLS.indexOf(cls)] / 0.25, L = (c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w.toFixed(1)}"/>`;
      return cls === "track" ? L("#9a805a", 1.6) : L(cls === "highway" ? "#92806a" : "#9c8867", w) + L(cls === "highway" ? "#ede3ca" : "#e3d7b8", w - 1.8); };
    const rdGap = (a, b, x, y) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy); };
    // The roads as they lie on the ground: the great ones first, and where a lesser one runs
    // along one already laid it is let go, and led into it. Lines of [x, y, way along it, class, its number].
    function rdNet(R) {
      if (R.laid) return R.laid;
      const lines = [], laid = new Map(), bin = (x, y) => Math.floor(y / 8) * 4096 + Math.floor(x / 8);
      (R.ways || []).map(w => [RD_CLS.indexOf(w.cls), w]).sort((p, q) => p[0] - q[0] || q[1].traffic - p[1].traffic).forEach(([c, w], n) => {
        const P = [], own = []; let s = 0, run = null;
        w.pts.forEach((b, i) => { const a = w.pts[i - 1] || b, L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.ceil(L)); for (let q = i ? 1 : m; q <= m; q++) P.push([a[0] + (b[0] - a[0]) * q / m, a[1] + (b[1] - a[1]) * q / m, s + L * q / m, c, n]); s += L; });
        for (let t = 0; t < 3; t++) for (let i = 1, was = P[0]; i < P.length - 1; i++) { const p = P[i], q = [...p]; for (const k of [0, 1]) p[k] = (was[k] + 2 * p[k] + P[i + 1][k]) / 4; was = q; } // no corners in a road: this eases it by less than its own width
        const on = (p) => { let d = 0.27, at = null; for (const q of laid.get(bin(p[0], p[1])) || []) { const e = Math.hypot(q[0] - p[0], q[1] - p[1]); if (e < d) { d = e; at = q; } } return at && [at[0], at[1], p[2], c, n]; };
        let last = null;
        for (const p of P) { const q = on(p); if (!q) { if (!run) own.push(run = last ? [last] : []); run.push(p); } else if (run) { run.push(q); run = null; } last = q; }
        for (const l of own) if (l.length > 4 || own.length === 1 && l.length > 1) { // as few points as draw the same line
          const out = [l[0]]; for (let i = 0, j; i < l.length - 1; i = j) { for (j = i + 1; j < l.length - 1 && j - i < 7 && l.slice(i + 1, j + 1).every(p => rdGap(l[i], l[j + 1], p[0], p[1]) < 0.03);) j++; out.push(l[j]); } lines.push(out); }
        for (const l of own) for (let i = 1; i < l.length; i++) for (let q = 0; q < 4; q++) { // for the next to find, wherever it stands in its square
          const p = [0, 1].map(k => l[i - 1][k] + (l[i][k] - l[i - 1][k]) * q / 4);
          for (const k of new Set([-0.5, 0.5].flatMap(v => [-0.5, 0.5].map(h => bin(p[0] + h, p[1] + v))))) laid.has(k) ? laid.get(k).push(p) : laid.set(k, [p]);
        }
      });
      for (const l of R.lanes || []) { let s = 0; const out = l.map((p, i) => [p[0], p[1], s += i ? Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]) : 0, 1, 1e5 + lines.length]); out.lane = true; lines.push(out); }
      lines.bins = rlBins(lines, 4);
      const by = lines.by = new Uint8Array(R.W * R.H); // the cells within 4 of a road, so that most ground is asked nothing more
      for (const l of lines) for (let i = 1; i < l.length; i++) { const a = l[i - 1], b = l[i], C = R.cell; for (let y = Math.max(0, (Math.min(a[1], b[1]) - 4) / C | 0); y <= Math.min(R.H - 1, (Math.max(a[1], b[1]) + 4) / C); y++) by.fill(1, y * R.W + Math.max(0, (Math.min(a[0], b[0]) - 4) / C | 0), y * R.W + Math.min(R.W, ((Math.max(a[0], b[0]) + 4) / C | 0) + 1)); }
      return R.laid = lines;
    }
    // the roads from the stations, once the railways are laid: `lanes` as lists of [x, y]
    function rdJoin(R, lanes) { R.lanes = lanes; R.laid = null; if (lanes.length) { R.fields.lots = []; R.fields.spans = null; } } // a plot may lie in the way of one
    // how far a point is outside the ground the roads keep clear of trees; below 0 is on it
    function rdClear(R, x, y, bare) {
      const net = rdNet(R); let e = 9; if (!net.by[(y / R.cell | 0) * R.W + (x / R.cell | 0)]) return e; for (const [a, b] of net.bins.get(Math.floor(y / 8) * 4096 + Math.floor(x / 8)) || []) e = Math.min(e, rdGap(a, b, x, y) - RD_HALF[a[3]] - (bare ? 0 : RD_VERGE[a[3]]));
      return e;
    }

    // What stands by the road between towns: { kind, x, y, ux, uy: the way the road goes, side, half:
    // half the road }. Settled for the whole run, by the largest each town and its fields ever get.
    function rdInns(R, F, sites) {
      const key = sites.map(S => S.peak || 0).join(); if (F.inns && F.inns.key === key) return F.inns; raLines(R);
      const most = sites.map(S => ({ ...S, till: 1, was: 1, town: S.peak || 0, stood: 0 })), yards = rlYards(R, most.map((S, i) => ({ ...sites[i], works: S.peak > 0, mine: S.peak > 0 }))), out = [];
      const free = (x, y, r) => { const c = (y / R.cell | 0) * R.W + (x / R.cell | 0); return x > 4 && y > 4 && x < R.W * R.cell - 4 && y < R.H * R.cell - 4 && R.toWater[c] * R.cell > 5 && rlEdge(R, x, y) > r + 1 && R.h[c] < 0.45 && Math.hypot(F.gx[c], F.gy[c]) < 0.45 && raClear(R, x, y, true) > r && !out.some(q => Math.hypot(q.x - x, q.y - y) < 24) && !yards.some(([P, m]) => Math.hypot(x - P.x, y - P.y) < m + r)
        && [[0, 0], [r, r], [r, -r], [-r, r], [-r, -r]].every(([p, q]) => !rlTown(R, F, most, x + p, y + q)) && !((rlField(F, most, R.W * R.cell, R.noise, x, y) || { edge: 0 }).edge > 2); };
      for (const l of rdNet(R)) { const c = l[0][3], n = l[0][4], gap = c ? 84 : 56; if (c > 1 || l.lane) continue;
        for (let k = 0; k * gap < l[l.length - 1][2]; k++) {
          const h = (m) => rlHash(n, k, 100 + m); if (h(0) > 0.8) continue;
          for (const o of [0, 5, -5, 10, -10, 15]) {
            const s = (k + 0.3 + 0.4 * h(1)) * gap + o, z = h(2) < 0.5 ? 1 : -1; if (s < l[0][2] + 4 || s > l[l.length - 1][2] - 4) continue;
            const i = l.findIndex(p => p[2] >= s), a = l[i - 1], b = l[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, off = RD_HALF[c] + 1.3, t = (s - a[2]) / (b[2] - a[2]), X = a[0] + t * (b[0] - a[0]), Y = a[1] + t * (b[1] - a[1]);
            const side = [z, -z].find(q => { const x = X - uy * q * off, y = Y + ux * q * off; return free(x, y, 1.5) && rdClear(R, x, y, 1) > 1; }); if (!side) continue;
            out.push({ kind: h(3) < (c ? 0.62 : 0.42) ? "inn" : c || h(3) < 0.72 ? "depot" : "toll", x: X - uy * side * off, y: Y + ux * side * off, ux, uy, side, half: RD_HALF[c], tint: h(4) }); break;
          }
        } }
      out.key = key; return F.inns = out;
    }

    // what stands on and beside the roads close up, painted into growBuilt's picture `B`
    function* rdPaint(B, R, F, sites) {
      raLines(R); const { px, x0, y0, PW, PH, box, put } = B, { noise } = R, net = rdNet(R), N = PW * PH, half = [Math.max(RD_HALF[0], 1.25 * px), Math.max(RD_HALF[1], px), Math.max(RD_HALF[2], 0.62 * px)];
      const segs = []; for (const l of net) for (let i = 1; i < l.length; i++) { const a = l[i - 1], b = l[i], x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2; if (x < x0 - 7 || y < y0 - 7 || x > x0 + PW * px + 7 || y > y0 + PH * px + 7) continue;
        const c = Math.max(0, Math.min(R.H - 1, y / R.cell | 0)) * R.W + Math.max(0, Math.min(R.W - 1, x / R.cell | 0)); // look far aside only where there is a slope or another road
        segs.push([a, b, a[3] > 1 ? 1 : Math.hypot(F.gx[c], F.gy[c]) > 0.18 ? 2.4 : (net.bins.get(Math.floor(y / 8) * 4096 + Math.floor(x / 8)) || []).some(([p, q]) => p[4] !== a[4] && p[3] < 2 && Math.min(rdGap(p, q, ...a), rdGap(p, q, ...b), rdGap(a, b, ...p), rdGap(a, b, ...q)) < 3.4) ? 1.7 : 1]); }
      if (!segs.length) return;
      // for each pixel by a road: 9 less how far outside the nearest it is, and the nearest other one, and which
      // stretches those are, from 1; tracks apart. All begin at 0, so ground without a road costs nothing
      const near = new Float32Array(N), next = new Float32Array(N), who = new Int32Array(N), other = new Int32Array(N), path = new Float32Array(N), whose = new Int32Array(N), beside = [];
      for (let j = 0; j < segs.length; j++) {
        const [a, b, far] = segs[j], c = a[3], n = a[4], hw = half[c], m = far + hw, dx = b[0] - a[0], dy = b[1] - a[1], LL = dx * dx + dy * dy || 1; if (j % 60 === 0) yield;
        for (let v = Math.max(0, Math.ceil((Math.min(a[1], b[1]) - m - y0) / px)), v1 = Math.min(PH - 1, (Math.max(a[1], b[1]) + m - y0) / px); v <= v1; v++) for (let u = Math.max(0, Math.ceil((Math.min(a[0], b[0]) - m - x0) / px)), u1 = Math.min(PW - 1, (Math.max(a[0], b[0]) + m - x0) / px); u <= u1; u++) {
          const X = x0 + u * px - a[0], Y = y0 + v * px - a[1], t = Math.max(0, Math.min(1, (X * dx + Y * dy) / LL)), ex = X - t * dx, ey = Y - t * dy, d = ex * ex + ey * ey; if (d > m * m) continue;
          const k = v * PW + u, e = 9 + hw - Math.sqrt(d), w = who[k]; if (!w && !whose[k]) beside.push(k);
          if (c > 1) { if (e > path[k]) { path[k] = e; whose[k] = j + 1; } continue; }
          const q = w ? segs[w - 1][0] : null;
          if (q && q[4] !== n && (e <= near[k] || q[3] < c && near[k] > 9)) { if (e > next[k]) { next[k] = e; other[k] = j + 1; } }
          else if (e > near[k]) { if (q && q[4] !== n) { next[k] = near[k]; other[k] = w; } near[k] = e; who[k] = j + 1; }
        }
      }
      yield;
      const fine = 1 - rlSmooth(0.07, 0.16, px), ruts = 1 - rlSmooth(0.1, 0.22, px), afar = rlSmooth(0.15, 0.35, px), mix = (C, D, a) => [C[0] + (D[0] - C[0]) * a, C[1] + (D[1] - C[1]) * a, C[2] + (D[2] - C[2]) * a];
      const frame = (j, x, y) => { const [a, b] = segs[j], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, u = (x - a[0]) * ux + (y - a[1]) * uy; return [a[2] + u, (y - a[1]) * ux - (x - a[0]) * uy, ux, uy]; };
      const toward = (j, x, y) => { const [a, b] = segs[j], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))), X = a[0] + t * dx - x, Y = a[1] + t * dy - y, l = Math.hypot(X, Y) || 1; return [X / l, Y / l]; };
      for (let i = 0; i < beside.length; i++) {
        if (i % 2e4 === 0) yield; const k = beside[i], road = 9 - near[k], track = 9 - path[k]; if (road > 0.95 && track > px && segs[(who[k] || whose[k]) - 1][2] < 2) continue;
        const x = x0 + (k % PW) * px, y = y0 + (k / PW | 0) * px, c0 = Math.max(0, Math.min(R.H - 1, y / R.cell | 0)) * R.W + Math.max(0, Math.min(R.W - 1, x / R.cell | 0));
        const open = R.toWater[c0] < 2 && rlAt(R, R.water, x, y) > 0.5, over = open || F.bank[c0] < 7 && rlEdge(R, x, y) < 0.3, T = over ? null : rlTown(R, F, sites, x, y); if (T && T.kind !== "gone" && !T.road) continue; // in a town the streets come up to its paving
        const S = over && sites[F.who[c0]]; if (S && S.town && Math.hypot(x - S.x, y - S.y) < rlCore(S)) continue; // and the old town has bridges of its own
        const g = noise(x * 1.7, y * 1.7), tooth = fine && (road < px || track < px) ? fine * noise(x * 9, y * 9) : 0;
        const span = (e, C, rail) => { // a deck of stone or planks, its parapets, and the points of its piers
          const a = Math.max(0, Math.min(1, 0.5 - (e - 0.1) / px)); if (!a) return false;
          put(k, e > -0.1 ? rail : C, a, e > -0.1 ? 0.95 : 0.6); if (open) B.wet[k] = 1; return true; };
        if (whose[k] && road > 0) {
          const e = track, [s, v] = frame(whose[k] - 1, x, y);
          if (over) span(e, Math.abs(s * 3 % 1) < 0.18 * fine ? [122, 94, 68] : [172, 142, 104], [118, 92, 68]);
          else if (e < px) {
            const rut = 1 - rlSmooth(0.05, 0.1 + 0.4 * px, Math.abs(Math.abs(v + 0.03 * g) - 0.13)), one = Math.max(0, Math.min(1, 0.5 - e / px)), a = (0.75 * rut * ruts + (1 - ruts) * 0.8 * one + 0.18 * ruts * one) * (0.85 + 0.3 * g);
            if (a > 0.02) put(k, [146 + 9 * tooth, 118 + 9 * tooth, 80 + 9 * tooth], Math.min(0.88, a), -0.16 * rut * ruts);
          }
        }
        if (!who[k]) continue;
        const c = segs[who[k] - 1][0][3], [s, v, ux, uy] = frame(who[k] - 1, x, y), q = Math.max(0, 1.8 - Math.abs(next[k] - near[k])) / 1.8; let e = road;
        if (q) { const m = toward(who[k] - 1, x, y), n = toward(other[k] - 1, x, y); e -= 0.45 * q * q * Math.max(0, Math.min(1, 1.2 - 1.2 * (m[0] * n[0] + m[1] * n[1]))); } // one surface where two meet, rounded in the corner between them
        if (over) { if (!span(e, c ? [214, 200, 168] : [228, 219, 198], [156, 140, 116]) && !open && e < 0.42 && Math.abs(((s / 1.1) % 1 + 1) % 1 - 0.5) < 0.2 - 0.4 * (e - 0.1)) put(k, [178, 164, 138], 1, 0.25); continue; }
        if (c) e += 0.05 * g * ruts; // no kerb, so its edge wanders
        const a = Math.max(0, Math.min(1, 0.5 - e / px));
        if (a) {
          const kerb = 1 - rlSmooth(0, Math.max(c ? 0.16 : 0.12, (1.1 - 0.2 * afar) * px), -e), lane = Math.abs(Math.abs(v) - (c ? 0.17 : 0.27)), worn = (1 - rlSmooth(0.04, 0.13, lane)) * (1 - rlSmooth(0.12, 0.3, px)) * (1 - rlSmooth(0, 0.4, q));
          let C = c ? mix([212, 199, 168], [190, 172, 138], 0.7 * worn) : mix([228, 219, 198], [208, 198, 176], 0.7 * worn);
          if (!c && fine) { const row = Math.floor(s / 0.17), joint = Math.min((s / 0.17 - row) * 0.17, Math.abs(((v / 0.24 + row * 0.5) % 1 + 1) % 1 * 0.24)); C = mix(C, [186, 174, 150], 0.55 * fine * (1 - rlSmooth(0.01, 0.02 + 0.5 * px, joint))); } // setts
          if (afar) C = mix(C, [250, 238, 208], 0.8 * afar);
          C = mix(C, mix(c ? [152, 132, 100] : [146, 131, 108], [112, 86, 60], afar), (c ? 0.75 : 0.85) * kerb).map(z => z + 4 * g + (c ? 9 : 4) * tooth);
          put(k, C, a, 0); if (a === 1) continue;
        }
        if (e > 2 || B.cover[k] > 0.5) continue;
        // beside it: a mown verge, and on a slope a cutting above the road, and a low wall and a bank below
        const slope = (rlAt(R, F.gx, x, y) * -uy + rlAt(R, F.gy, x, y) * ux) * Math.sign(v), st = rlSmooth(0.25, 0.8, Math.abs(slope)), rough = e + 0.25 * noise(x * 0.9, y * 0.9);
        const verge = 0.4 * (1 - st) * (1 - rlSmooth(0.25, 0.7, rough)) * (1 - rlSmooth(0.25, 0.5, px)), low = slope < 0 ? 1 - rlSmooth(0.1, 0.12 + 1.6 * px, e) : 0;
        if (st > 0.03) put(k, slope > 0 ? [150 + 12 * g, 134 + 12 * g, 112 + 10 * g] : mix([164, 152, 124], [212, 200, 174], low), Math.max(a, st * Math.max(0.95 * low, 0.8 * (1 - rlSmooth(0.35, 1.3, rough)))), (1 - afar) * (slope > 0 ? 0.7 * st * rlSmooth(0, 0.45, e) * (1 - rlSmooth(0.5, 1.9, rough)) : -0.5 * st * rlSmooth(0.1, 0.5, e) * (1 - rlSmooth(0.5, 1.6, rough))));
        else if (verge > a) put(k, [172, 184, 124], verge, 0);
      }
      yield;
      if (px < 0.13) for (const [a, b] of segs) { // lamps along the highways
        const n = Math.floor(b[2] / 9); if (a[3] || n === Math.floor(a[2] / 9)) continue;
        const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, z = n % 2 ? 0.82 : -0.82, t = (9 * n - a[2]) / (b[2] - a[2]), X = a[0] + t * (b[0] - a[0]) - (b[1] - a[1]) / L * z, Y = a[1] + t * (b[1] - a[1]) + (b[0] - a[0]) / L * z; if (rdClear(R, X, Y, 1) < 0.12 || rlEdge(R, X, Y) < 0.4 || rlAt(R, R.water, X, Y) > 0.2 || rlTown(R, F, sites, X, Y)) continue;
        B.disc(X, Y, 0.34, (k, d) => { if (B.cover[k] < 0.5) put(k, [176, 214, 196], 0.45 * (1 - d), 0); }); B.disc(X, Y, Math.max(0.09, 0.8 * px), (k, d) => put(k, d < 0.55 ? [206, 244, 232] : [84, 90, 88], 1, 0.8));
      }
      for (const q of rdInns(R, F, sites)) {
        if (!B.touches(q, 6)) continue;
        box(q.x, q.y, 3.4, (k, x, y) => {
          const dx = x - q.x, dy = y - q.y, u = dx * q.ux + dy * q.uy, v = (dy * q.ux - dx * q.uy) * q.side;
          // a roof from (u0, v0) to (u1, v1), its ridge along the longer way
          const roof = (u0, u1, v0, v1, C, h, glass) => { if (u < u0 || u > u1 || v < v0 || v > v1) return false; const a = u1 - u0 > v1 - v0, m = a ? (2 * v - v0 - v1) / (v1 - v0) : (2 * u - u0 - u1) / (u1 - u0); put(k, Math.abs(m) < 0.14 ? glass || C.map(z => z * 0.78) : m > 0 ? C : C.map(z => z * 1.08), 1, h * (1.3 - 0.5 * Math.abs(m))); return true; };
          const tile = q.tint < 0.5 ? [192, 126, 94] : [178, 116, 88], slate = [128, 136, 146], pale = [226, 216, 190];
          if (q.kind === "toll" && v < -1.2 && v > -1.3 - 2 * q.half - 0.15 && Math.abs(u) < 0.07) return put(k, Math.abs(v * 3 % 1) < 0.5 ? [232, 224, 204] : [150, 74, 62], 1, 0.5); // the bar
          if (Math.abs(u) > 1.6 || Math.abs(v) > 1.2) return;
          if (q.kind === "inn" ? roof(0.75, 1.45, -1.05, 1.05, tile, 0.9) || roof(-1.45, 1.1, -1.05, -0.35, tile, 1.1) || roof(-1.45, -0.3, 0.6, 1.05, slate, 0.6)
            : q.kind === "depot" ? roof(-1.45, 1.45, 0, 1.05, slate, 1.1, [170, 208, 204]) || roof(0.95, 1.45, -1.05, -0.45, tile, 0.7)
            : roof(-0.2, 1.3, -0.4, 0.4, tile, 0.8)) return;
          if (q.kind === "toll") { const d = Math.hypot(u + 0.55, v + 0.35); if (d < 0.52) return put(k, d > 0.42 ? pale : [98, 142, 140], 1, 1.4 + 0.5 * Math.sqrt(Math.max(0, 1 - d * d * 3))); if (Math.abs(u) > 1.4 || v > 0.7) return; }
          const lot = Math.floor((u + 9) / 0.36), rw = Math.floor((v + 9) / 0.36);
          if (q.kind === "depot" && u < 0.6 && v < -0.15 && v > -0.95 && rlHash(lot, rw, rdNum(q)) < 0.35 && Math.abs((u + 9) / 0.36 - lot - 0.5) < 0.36 && Math.abs((v + 9) / 0.36 - rw - 0.5) < 0.36) return put(k, [[176, 124, 86], [204, 178, 124], [122, 136, 142]][lot % 3], 1, 0.35);
          if (q.kind !== "toll" && (Math.abs(u) > 1.52 || v > 1.12)) return put(k, [186, 172, 142], 1, 0.3); // the yard wall, open to the road
          put(k, [216, 203, 172], 0.92, 0);
        });
      }
    }
    const rdNum = (q) => Math.round(q.x * 8) + Math.round(q.y * 8);

// ---- Roads API -------------------------------------------------------------
export { rdDraw, rdBed, rdInk, rdPaint, rdClear, rdInns, rdNet, rdJoin };
