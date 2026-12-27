// Hinterland: the railways. PREVIEW-ONLY drawing, pure (no DOM). Display coordinates.
// The model has none: they are drawn along its busiest roads (`ways`, see roads.mjs) and
// feed nothing back to it or to the exports.

import { ctD, ctSmooth } from './carto.mjs';
import { rlAt, rlBins, rlEdge, rlHash, rlPlant, rlAerie, rlMine, rlSmooth, rlTown } from './relief.mjs';

    // ---- Rails body ---------------------------------------------------------
    const RA_TURN = 13, RA_BED = 0.75, RA_UP = 0.0052; // the tightest curve aimed for; half the bed's width; one unit of building height in terrain height
    const raCell = (R, x, y) => Math.max(0, Math.min(R.H - 1, y / R.cell | 0)) * R.W + Math.max(0, Math.min(R.W - 1, x / R.cell | 0));

    // The easiest way over open ground from any of `from` ([cell, cost so far]) to every cell it
    // can reach inside `box` (cells): `cost(c)`, Infinity if it cannot, and `prev(c)`, the cell
    // before. `price(c)` is 0 where no track may lie.
    function raReach(R, [x0, y0, x1, y1], from, price) {
      const W = R.W, w = x1 - x0 + 1, h = y1 - y0 + 1, best = new Float32Array(w * h).fill(Infinity), back = new Int32Array(w * h).fill(-1), toll = new Float32Array(w * h).fill(-1), heap = [];
      const at = (c) => { const x = c % W - x0, y = (c / W | 0) - y0; return x < 0 || y < 0 || x >= w || y >= h ? -1 : y * w + x; }, cell = (i) => ((i / w | 0) + y0) * W + i % w + x0, ask = (i) => toll[i] < 0 ? toll[i] = price(cell(i)) : toll[i];
      const add = (i, v, p) => { if (v >= best[i] - 1e-4) return; best[i] = v; back[i] = p; const k = v * 2 | 0; (heap[k] = heap[k] || []).push(i); };
      for (const [c, v] of from) if (at(c) >= 0 && ask(at(c))) add(at(c), v, -1);
      for (let k = 0; k < heap.length; k++) if (heap[k]) for (const i of heap[k]) {
        const v = best[i], x = i % w, y = i / w | 0, e = R.h[cell(i)]; if (v * 2 < k) continue;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          if (!dx && !dy || x + dx < 0 || x + dx >= w || y + dy < 0 || y + dy >= h) continue;
          const q = i + dy * w + dx, p = ask(q); if (p) add(q, v + (p + 220 * Math.abs(R.h[cell(q)] - e)) * (dx && dy ? 1.414 : 1), i);
        }
      }
      return { cost: (c) => at(c) < 0 ? Infinity : best[at(c)], prev: (c) => { const p = back[at(c)]; return p < 0 ? -1 : cell(p); } };
    }
    const raTurn = (P, i, n) => { // the radius of the curve through three points n apart
      const a = P[Math.max(0, i - n)], b = P[i], c = P[Math.min(P.length - 1, i + n)], ax = b[0] - a[0], ay = b[1] - a[1], bx = c[0] - b[0], by = c[1] - b[1], cr = Math.abs(ax * by - ay * bx);
      return cr < 1e-9 ? 1e9 : Math.hypot(ax, ay) * Math.hypot(bx, by) * Math.hypot(c[0] - a[0], c[1] - a[1]) / (2 * cr);
    };
    const raEven = (P) => { // points two units apart
      const out = [P[0]], e = P[P.length - 1]; let left = 2;
      for (let i = 1; i < P.length; i++) { let [x, y] = P[i - 1], l = Math.hypot(P[i][0] - x, P[i][1] - y); while (l >= left) { x += (P[i][0] - x) * left / l; y += (P[i][1] - y) * left / l; out.push([x, y]); l -= left; left = 2; } left -= l; }
      if (Math.hypot(e[0] - out[out.length - 1][0], e[1] - out[out.length - 1][1]) < 1 && out.length > 1) out.pop(); out.push(e); return out;
    };
    // A path of cells eased into wide curves between `head` and `tail`, which are other lines'
    // tracks and stay as they are. By turns it is pulled straight and bent evenly, so a curve
    // held at its inside swings wide; `room(x, y)` is how clear the ground is. Null if it cannot be.
    function raEase(head, Q, tail, room, turn = RA_TURN) {
      if (head.length) Q = [head[head.length - 1], ...Q]; if (tail.length) Q = [...Q, tail[0]];
      for (let r = 0; r <= 120; r++) {
        Q = raEven(Q); const h0 = Math.max(0, head.length - 1), A = [...head.slice(0, -1), ...Q, ...tail.slice(1)], near = new Uint8Array(A.length), at = []; let tight = 0;
        for (let i = 1; i < A.length - 1; i++) if (raTurn(A, i, 2) < turn - r / 130) { tight++; at.push(i); for (let k = -9; k <= 9; k++) near[Math.max(0, Math.min(A.length - 1, i + k))] = 1; }
        if (r > 5 && !tight && A.every(p => room(...p) > 3)) return { pts: A, own: h0, end: h0 + Q.length - 1 };
        for (let i = 1; i < A.length - 1; i++) if (room(...A[i]) <= 3) for (let k = -6; k <= 6; k++) near[Math.max(0, Math.min(A.length - 1, i + k))] = 1;
        // an end that has nothing to join may as well be a little shorter
        if (r > 60 && r % 10 === 0 && tight) { if (!head.length && at[0] < 12) Q = Q.slice(at[0] + 2); if (!tail.length && at[at.length - 1] > A.length - 12) Q = Q.slice(0, at[at.length - 1] - A.length - 2); if (Q.length < 12) return null; continue; }
        for (let k = 0; k < 8; k++) for (let i = h0 + 1; i < h0 + Q.length - 1; i++) {
          if (r > 5 && !near[i]) continue; const a = A[i - 1], b = A[i + 1], c = A[i - 2], d = A[i + 2], even = r > 5 && k % 4 && c && d, m = (n) => even ? (4 * (a[n] + b[n]) - c[n] - d[n]) / 6 : (a[n] + b[n]) / 2, x = m(0), y = m(1), g = room(x, y);
          const push = g < 5.5 ? 0.35 * Math.min(1, 5.5 - g) : 0, gx = push && room(x + 1.5, y) - room(x - 1.5, y), gy = push && room(x, y + 1.5) - room(x, y - 1.5), l = Math.hypot(gx, gy) || 1;
          A[i] = [x + push * gx / l, y + push * gy / l]; // and off ground it may not have
        }
        Q = A.slice(h0, h0 + Q.length);
      }
      return null;
    }

    // The lines, worked out once per terrain: [{ a, b: the towns it joins, pts: [x, y]; what lies
    // before `own` and after `end` are other lines' tracks, which it shares }]. The busiest roads
    // that join towns no railway joins yet are run together into long lines, and each is laid
    // beside its road on the easier side, past the edge of every town on it.
    function raLines(R) {
      const T = R.sites, F = R.fields; if (!T || !F || !R.ways || T.some(S => !(S.peak >= 0))) return [];
      let key = 0; for (const S of T) key = key * 31 + S.peak | 0; // a longer history can raise a town's peak, and its edge moves out
      if (R.rails && R.railsKey === key) return R.rails;
      R.railsKey = key; R.rails = []; R.stops = new Map(); R.halts = []; R.track = null;
      const grown = T.map(S => ({ ...S, town: S.peak })), W = R.W, stop = R.stops, spot = (c) => [(c % W + 0.5) * R.cell, ((c / W | 0) + 0.5) * R.cell];
      // how much room there is: past everything a town has ever covered, and none at big works, on water or at the frame
      const clear = Float32Array.from(F.eff, (v, c) => { const S = T[F.who[c]], x = c % W, y = c / W | 0; return Math.min(20, R.toWater[c] * R.cell - 3, 2 * Math.min(x, y, W - 1 - x, R.H - 1 - y) - 5, S && S.peak ? v - S.peak : 20); });
      for (const S of T) if (S.peak) for (const [P, r] of [[rlPlant(R, S), 13], [S.aerie && rlAerie(R, S), 9], [rlMine(R, S), 12]]) if (P) for (let y = P.y - r - 8; y <= P.y + r + 8; y += R.cell) for (let x = P.x - r - 8; x <= P.x + r + 8; x += R.cell) { const c = raCell(R, x, y); clear[c] = Math.min(clear[c], Math.hypot((c % W + 0.5) * R.cell - P.x, ((c / W | 0) + 0.5) * R.cell - P.y) - r); }
      const room = R.railRoom = (x, y) => rlAt(R, clear, x, y);

      const laid = new Uint8Array(R.h.length); // near a railway already there
      const root = T.map((_, i) => i), find = (i) => root[i] === i ? i : root[i] = find(root[i]), at = T.map(() => []);
      for (const w of R.ways.filter(w => w.cls === "highway").sort((p, q) => q.traffic - p.traffic || p.a - q.a || p.b - q.b)) if (T[w.a].peak && T[w.b].peak && find(w.a) !== find(w.b)) { root[find(w.a)] = find(w.b); at[w.a].push(w); at[w.b].push(w); }
      // at each town the two roads that best carry on into one another are one line
      const mate = new Map(), other = (w, j) => w.a === j ? w.b : w.a, toward = (w, j) => { const S = T[j], o = T[other(w, j)], p = (w.a === j ? w.pts : w.pts.slice().reverse()).find(p => Math.hypot(p[0] - S.x, p[1] - S.y) > S.peak + 12) || [o.x, o.y]; return Math.atan2(p[1] - S.y, p[0] - S.x); };
      at.forEach((ws, j) => { let best = 1.4, pair = null; ws.forEach((v, i) => ws.slice(i + 1).forEach(w => { const d = Math.PI - Math.abs(Math.abs(toward(v, j) - toward(w, j)) - Math.PI); if (d > best) { best = d; pair = [v, w]; } })); if (pair) { mate.set(pair[0], { ...mate.get(pair[0]), [j]: pair[1] }); mate.set(pair[1], { ...mate.get(pair[1]), [j]: pair[0] }); } });
      const on = (w, j) => (mate.get(w) || {})[j], used = new Set(), chains = [];
      for (const w0 of at.flat()) for (const j0 of [w0.a, w0.b]) {
        if (used.has(w0) || on(w0, j0)) continue; const q = { towns: [j0], ways: [] };
        for (let w = w0, j = j0; w; w = on(w, j)) { used.add(w); j = other(w, j); q.towns.push(j); q.ways.push(w); }
        chains.push(q);
      }
      chains.sort((p, q) => q.ways.length - p.ways.length);

      const lay = (from, w, a, b) => { // from these cells by town a to every cell round town b
        const own = rlBins([w.pts], 26), A = T[a], B = T[b], xs = w.pts.map(p => p[0]), ys = w.pts.map(p => p[1]), m = 24 + 1.7 * Math.max(A.peak, B.peak), clip = (v, n) => Math.max(0, Math.min(n - 1, v / R.cell | 0));
        return raReach(R, [clip(Math.min(...xs) - m, W), clip(Math.min(...ys) - m, R.H), clip(Math.max(...xs) + m, W), clip(Math.max(...ys) + m, R.H)], from, (c) => { if (clear[c] <= 5) return 0; const [x, y] = spot(c); let d = 26;
          for (const [p, q] of own.get(Math.floor(y / 8) * 4096 + Math.floor(x / 8)) || []) { const dx = q[0] - p[0], dy = q[1] - p[1], t = Math.max(0, Math.min(1, ((x - p[0]) * dx + (y - p[1]) * dy) / (dx * dx + dy * dy || 1))); d = Math.min(d, Math.hypot(x - p[0] - t * dx, y - p[1] - t * dy)); }
          if (d >= 24 && Math.min(Math.hypot(A.x - x, A.y - y) - 1.7 * A.peak, Math.hypot(B.x - x, B.y - y) - 1.7 * B.peak) >= 24) return 0;
          return 1 + (d < 5 ? 0.16 * (5 - d) ** 2 : Math.min(2.2, 0.16 * (d - 5))) + (F.bank[c] < 2 ? 5 : F.bank[c] < 5 ? 0.8 : 0) + 4 * laid[c]; });
      };
      // where a station can stand: open ground at the edge of the town
      const rims = new Map(), rim = (j) => { if (rims.has(j)) return rims.get(j).map(([c, v]) => [c, v + 40 * laid[c]]); const S = T[j], out = [], c0 = raCell(R, S.x, S.y), r = Math.ceil((1.7 * S.peak + 16) / R.cell); for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const c = c0 + y * W + x; if (x * x + y * y < r * r && F.who[c] === j && clear[c] > 7 && clear[c] < 13 && F.bank[c] > 4) out.push([c, (F.road[c] < 3 ? 4 : 0)]); } rims.set(j, out); return out.map(([c, v]) => [c, v + 40 * laid[c]]); };
      // where a line can turn out of the tracks that already leave a town: cell -> those tracks
      const turnouts = (j) => { const out = new Map(); for (const P of stop.has(j) ? stop.get(j).ways : []) for (let k = Math.min(5, P.length - 1); k < Math.min(P.length, 70); k++) { const p = P[k], b = P[k - 2], l = Math.hypot(p[0] - b[0], p[1] - b[1]), ux = (p[0] - b[0]) / l, uy = (p[1] - b[1]) / l; for (const z of [1, -1]) { const X = p[0] + 10 * ux - 4 * z * uy, Y = p[1] + 10 * uy + 4 * z * ux, c = raCell(R, X, Y); if (room(X, Y) > 4 && !out.has(c)) out.set(c, P.slice(0, k + 1)); } } return out; };
      while (chains.length) { // a line that ends at a town waits until the line through that town is laid
        const q = chains.splice(Math.max(0, chains.findIndex(q => ![q.towns[0], q.towns[q.towns.length - 1]].some(j => chains.some(o => o !== q && o.towns.slice(1, -1).includes(j))))), 1)[0], N = q.ways.length;
        const again = (k) => { for (const [x, y] of [[0, k], [k, N]]) if (y > x) chains.push({ towns: q.towns.slice(x, y + 1), ways: q.ways.slice(x, y) }); }; // in two parts, then
        const out0 = q.alone ? new Map() : turnouts(q.towns[0]), out1 = q.alone ? new Map() : turnouts(q.towns[N]), legs = []; let from = out0.size ? [...out0].map(([c, P]) => [c, 0.35 * P.length]) : rim(q.towns[0]);
        for (let k = 0; k < N && from.length; k++) { const best = lay(from, q.ways[k], q.towns[k], q.towns[k + 1]), ends = k === N - 1 && out1.size ? [...out1].map(([c, P]) => [c, 0.35 * P.length]) : rim(q.towns[k + 1]); from = ends.map(([c, v]) => [c, v + best.cost(c)]).filter(q => q[1] < Infinity); if (from.length) legs.push([best, from]); }
        if (legs.length < N) { if (N > 1) again(Math.max(1, legs.length)); else if (!q.alone && out0.size + out1.size) chains.push({ ...q, alone: true }); continue; }
        let c = legs[N - 1][1].reduce((p, q) => q[1] < p[1] ? q : p)[0]; const last = c, cells = [spot(c)], calls = [spot(c)];
        for (let k = N - 1; k >= 0; k--) { for (let p; (p = legs[k][0].prev(c)) >= 0; c = p) cells.push(spot(p)); calls.push(spot(c)); }
        calls.reverse(); const head = out0.get(c) || [], tail = (out1.get(last) || []).slice().reverse(); let L = raEase(head, cells.reverse(), tail, room);
        for (let k = 0; k < 4 && L; k++) { // a house can stand a little past the edge of its town: where one is in the way it is gone round
          const hit = L.pts.filter((p, i) => i >= L.own && i <= L.end && room(...p) < 12 && [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([u, v]) => rlTown(R, F, grown, p[0] + u, p[1] + v))); if (!hit.length) break;
          for (const [x, y] of hit) for (let v = -6; v <= 6; v += R.cell) for (let u = -6; u <= 6; u += R.cell) { const q = raCell(R, x + u, y + v); if (rlTown(R, F, grown, ...spot(q))) for (const o of [0, 1, -1, W, -W]) clear[q + o] = Math.min(clear[q + o], o ? 0 : -3); }
          const M = raEase(head, L.pts.slice(L.own + (head.length ? 1 : 0), L.end + (tail.length ? 0 : 1)), tail, room); if (!M) break; L = M; // the corner of a yard gives way before a whole line does
        }
        if (!L || L.end - L.own < (out0.size || out1.size ? 10 : 22)) { if (N > 1) again(N >> 1); else if (!q.alone && out0.size + out1.size) chains.push({ ...q, alone: true }); continue; }
        for (const [x, y] of L.pts) for (let v = -6; v <= 6; v += R.cell) for (let u = -6; u <= 6; u += R.cell) laid[raCell(R, x + u, y + v)] = 1;
        R.rails.push(Object.assign(L, { a: q.towns[0], b: q.towns[N] }));
        q.towns.forEach((j, n) => { // a station at every town on the way, and at an end that joins no other line
          if (n === 0 && L.own || n === N && L.end < L.pts.length - 1) return; let k = 0; const P = L.pts, d = (p) => Math.hypot(p[0] - calls[n][0], p[1] - calls[n][1]); P.forEach((p, i) => { if (d(p) < d(P[k])) k = i; }); k = Math.max(3, Math.min(P.length - 4, k));
          if (!R.halts.some(o => Math.hypot(o.x - P[k][0], o.y - P[k][1]) < 10)) R.halts.push({ j, x: P[k][0], y: P[k][1], line: L, k }); if (!stop.has(j)) stop.set(j, { ways: [P.slice(k), P.slice(0, k + 1).reverse()].filter(P => P.length > 2) }); });
      }
      // a siding from a town's railway to its aetherworks, up to the gate in the ring wall; or null
      const sidings = new Map(); R.siding = (j) => { if (sidings.has(j)) return sidings.get(j);
        const S = T[j], P = rlPlant(R, S), out = turnouts(j), far = P && Math.hypot(P.x - S.x, P.y - S.y); let L = null;
        if (P && out.size) {
          const best = lay([...out].map(([c, Q]) => [c, 0.35 * Q.length]), { pts: [[S.x, S.y], [P.x, P.y]] }, j, j), c0 = raCell(R, P.x, P.y), ends = [];
          for (let y = -11; y <= 11; y++) for (let x = -11; x <= 11; x++) { const c = c0 + y * W + x, d = Math.hypot(x, y) * R.cell; if (d > 18 && d < 21 && best.cost(c) < far + 90) ends.push([c, best.cost(c)]); }
          // the cheapest is often too sharp a turn, so a few ways in are tried, from all round the works
          const ways = new Map(); for (const [c, v] of ends.sort((p, q) => p[1] - q[1])) { const [x, y] = spot(c), k = Math.floor(4 * Math.atan2(y - P.y, x - P.x)); if (!ways.has(k) && v > 12) ways.set(k, c); }
          for (let c of [...ways.values()]) { if (L) break; const [x, y] = spot(c), l = Math.hypot(x - P.x, y - P.y), cells = [[x, y]]; for (let p; (p = best.prev(c)) >= 0; c = p) cells.push(spot(p));
            L = raEase(out.get(c), cells.reverse().slice(0, -1), [13.5, 11.5, 10].map(d => [P.x + (x - P.x) * d / l, P.y + (y - P.y) * d / l]), (x, y) => Math.max(room(x, y), 24 - Math.hypot(x - P.x, y - P.y)), 7);
            if (L) L.end = L.pts.length - 1; }
        }
        sidings.set(j, L); return L; };
      return R.rails;
    }

    // On the page: a dark thread with ticks across it. Close up it is painted, and only its
    // path is kept.
    function raDraw(R, o) {
      const { u, inTown } = o, L = raLines(R), d = L.map(l => ctD(l.pts.slice(l.own, l.end + 1))).join(""), line = (C, w, more) => `<path d="${d}" fill="none" stroke="${C}" stroke-width="${(w * u).toFixed(2)}" stroke-linejoin="round"${more || ""}/>`;
      if (!L.length) return "";
      return inTown ? line("none", 1, ' class="rail"') : line("#f4ecd8", 2.6, ' opacity="0.55"') + line("#4b4442", 1, ' class="rail"') + line("#4b4442", 4.2, ` stroke-dasharray="${(0.9 * u).toFixed(2)} ${(4.6 * u).toFixed(2)}"`);
    }

    // A line made ready to build: its points as [x, y, how far along, height of the rails], the
    // spans where it is carried on arches, the roads that cross it, and squares to find it by.
    function raGrade(R, l, single) {
      let s = 0; const P = ctSmooth(l.pts.slice(l.own, l.end + 1), 1, false).map((p, i, A) => [p[0], p[1], s += i ? Math.hypot(p[0] - A[i - 1][0], p[1] - A[i - 1][1]) : 0, rlAt(R, R.h, p[0], p[1])]), low = P.map(p => p[3]), spans = [], roads = [];
      P.forEach((p, i) => { let a = 0, w = 0; for (let k = -36; k <= 36; k++) if (P[i + k]) { const g = Math.exp(-k * k / 260); a += g * low[i + k]; w += g; } p[3] = a / w; }); // no hill is climbed as it lies
      const ways = R.wayBins = R.wayBins || rlBins((R.ways || []).filter(w => w.cls !== "track").map(w => w.pts), 1);
      for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], L = b[2] - a[2], n = Math.ceil(L / 0.25);
        for (let q = 0; q < n; q++) { const x = a[0] + (b[0] - a[0]) * q / n, y = a[1] + (b[1] - a[1]) * q / n, at = a[2] + L * q / n, wet = rlEdge(R, x, y) < 0.35, high = a[3] - rlAt(R, R.h, x, y) > 2.6 * RA_UP; if (!wet && !high) continue; const z = spans[spans.length - 1]; if (z && at - 1.3 < z[1]) z[1] = at + 1.3; else spans.push([at - 1.3, at + 1.3]); }
        for (const [c, d] of ways.get(Math.floor(a[1] / 8) * 4096 + Math.floor(a[0] / 8)) || []) { const ux = b[0] - a[0], uy = b[1] - a[1], vx = d[0] - c[0], vy = d[1] - c[1], k = ux * vy - uy * vx; if (!k) continue; const t = ((c[0] - a[0]) * vy - (c[1] - a[1]) * vx) / k, g = ((c[0] - a[0]) * uy - (c[1] - a[1]) * ux) / k; if (t >= 0 && t < 1 && g >= 0 && g < 1) roads.push([a[2] + t * L, 0.75 / Math.max(0.35, Math.abs(k) / (L * Math.hypot(vx, vy)))]); }
      }
      for (const z of spans) P.forEach((p, i) => { p[3] = Math.max(p[3], low[i] + 1.15 * RA_UP * rlSmooth(12, 1, Math.max(z[0] - p[2], p[2] - z[1]))); }); // and it rises to its bridges
      const trains = [], long = s < 170 ? s : s / Math.floor(s / 170); // one to a long stretch
      if (!single && s > 80) for (let k = 0; k * long < s - 1; k++) { const h = (n) => rlHash(Math.round(P[0][0]) + k, Math.round(P[0][1]), n), at = (k + 0.25 + 0.5 * h(131)) * long, i = P.findIndex(p => p[2] >= at); trains.push({ at, way: h(132) < 0.5 ? 1 : -1, cars: 4 + (4 * h(133) | 0), x: P[i][0], y: P[i][1], ux: P[i + 1][0] - P[i][0], uy: P[i + 1][1] - P[i][1] }); }
      P.forEach((p, i) => { p.wide = (single ? 0.42 : RA_BED) + (spans.some(z => p[2] > z[0] - 2 && p[2] < z[1] + 2) ? 0.65 : 0.2); for (let k = -2; k <= 2; k++) if (P[i + k]) p.wide = Math.max(p.wide, Math.min(4.4, RA_BED + 0.2 + 1.1 * Math.abs(p[3] - low[i + k]) / RA_UP)); p.span = spans.find(z => p[2] > z[0] - 5 && p[2] < z[1] + 5); p.road = roads.find(z => Math.abs(z[0] - p[2]) < z[1] + 1.5); p.train = trains.find(z => Math.abs(z.at - p[2]) < 22); });
      return { P, bins: rlBins([P], 4.5), spans, roads, trains, single, long: s };
    }
    const raTrack = (R) => { const L = raLines(R); return R.track = R.track || L.map(l => raGrade(R, l)); };
    // where a point stands beside these points: [distance, how far along, height, the point before], d with a sign
    function raBy(segs, x, y) {
      let e = 1e9, A, B, T = 0; for (const q of segs) { const a = q[0], b = q[1], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))), ex = x - a[0] - t * dx, ey = y - a[1] - t * dy, d = ex * ex + ey * ey; if (d < e) { e = d; A = a; B = b; T = t; } }
      const side = (B[0] - A[0]) * (y - A[1]) - (B[1] - A[1]) * (x - A[0]) < 0 ? -1 : 1; return [Math.sqrt(e) * side, A[2] + T * (B[2] - A[2]), A[3] + T * (B[3] - A[3]), A];
    }
    // f(pixel, x, y, distance, how far along, height, the point before) for every pixel of the
    // square (X0, Y0) to (X1, Y1) within `reach` of these points. Whole patches of ground are
    // passed over first, and each keeps only the stretches that can be nearest in it.
    function raOver(B, segs, X0, Y0, X1, Y1, reach, f) {
      const { px, x0, y0, PW, PH } = B, far = ([a, b], x, y) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy); };
      for (let j = Math.floor(Math.max(Y0, y0)); j < Math.min(Y1, y0 + PH * px); j++) for (let i = Math.floor(Math.max(X0, x0)); i < Math.min(X1, x0 + PW * px); i++) {
        const ds = segs.map(q => far(q, i + 0.5, j + 0.5)), m = Math.min(...ds); if (m > reach + 0.72) continue; const near = segs.filter((_, n) => ds[n] < m + 1.45);
        for (let Y = Math.max(0, Math.ceil((Math.max(j, Y0) - y0) / px - 1e-6)); Y < PH && y0 + Y * px < Math.min(j + 1, Y1); Y++) for (let X = Math.max(0, Math.ceil((Math.max(i, X0) - x0) / px - 1e-6)); X < PW && x0 + X * px < Math.min(i + 1, X1); X++) { const x = x0 + X * px, y = y0 + Y * px, q = raBy(near, x, y); if (Math.abs(q[0]) < reach) f(Y * PW + X, x, y, q[0], q[1], q[2], q[3]); }
      }
    }
    // the sidings of this year's aetherworks
    function raSidings(R) {
      if (!R.halts) return []; let key = 1; for (const h of R.halts) key = (key * 2 + (R.sites[h.j].works && R.sites[h.j].town ? 1 : 0)) % 1e9; if (R.halts.key === key) return R.halts.now;
      R.halts.key = key; return R.halts.now = R.sites.flatMap((S, j) => { const l = S.works && S.town && R.siding(j); return l ? [l.built = l.built || raGrade(R, l, true)] : []; });
    }

    // What stands at each stop: the side of the line its house is on, and where its goods yard
    // lies, both on ground no house, road or water ever takes. 0 where there is no such ground.
    function raHalts(R) {
      raLines(R); const F = R.fields; if (!R.halts || R.halts.sited) return R.halts || []; R.halts.sited = true;
      const grown = R.sites.map(S => ({ ...S, town: S.peak }));
      for (const h of R.halts) {
        const P = h.line.pts, p = P[h.k], n = P[h.k + 1], S = R.sites[h.j], l = Math.hypot(n[0] - p[0], n[1] - p[1]); 
        const near = P.slice(Math.max(0, h.k - 14), h.k + 15); let s = 0; const Q = near.map((q, i) => [q[0], q[1], s += i ? Math.hypot(q[0] - near[i - 1][0], q[1] - near[i - 1][1]) : 0, 0]), s0 = Q[Math.min(h.k, 14)][2]; Q.forEach(q => { q[2] -= s0; }); h.segs = Q.slice(1).map((q, i) => [Q[i], q]); h.size = Math.max(0.8, Math.min(1.25, 0.7 + 0.014 * S.peak));
        const spot = (u, v) => { const i = Q.findIndex((q, i) => i && q[2] >= u); if (i < 0 || u < Q[0][2]) return null; const a = Q[i - 1], b = Q[i], L = b[2] - a[2], t = (u - a[2]) / L; return [a[0] + (b[0] - a[0]) * t - (b[1] - a[1]) / L * v, a[1] + (b[1] - a[1]) * t + (b[0] - a[0]) / L * v]; };
        const open = (u0, u1, v0, v1, z) => { for (let u = u0; u <= u1; u += 1) for (let v = v0; v <= v1; v += 0.7) { const q = spot(u, v * z); if (!q || R.toWater[raCell(R, ...q)] < 1.5 || rlEdge(R, ...q) < 0.7 || rlAt(R, F.road, ...q) < 1.7 || rlTown(R, F, grown, ...q)) return false; } return true; };
        const town = (n[0] - p[0]) * (S.y - p[1]) - (n[1] - p[1]) * (S.x - p[0]) > 0 ? 1 : -1; h.side = [town, -town].find(z => open(-3 * h.size, 3 * h.size, 1.6, 3.6, z)) || 0;
        h.yard = null; for (const z of [-town, town]) for (const w of [1, -1]) if (!h.yard && !R.halts.some(o => o !== h && spot(12 * w, 3 * z) && (Math.hypot(o.x - spot(12 * w, 3 * z)[0], o.y - spot(12 * w, 3 * z)[1]) < 14 || o.yard && Math.hypot(o.yard.x - spot(12 * w, 3 * z)[0], o.yard.y - spot(12 * w, 3 * z)[1]) < 18)) && open(w > 0 ? 6.5 : -18, w > 0 ? 18 : -6.5, 1.4, 5, z)) { const m = spot(12 * w, 3 * z); h.yard = { side: z, way: w, x: m[0], y: m[1] }; }
      }
      return R.halts;
    }

    // Close up: a bed of ballast with two tracks on it, sleepers and rails when there is room
    // for them, and one dark line with a pale edge when there is not. It cuts through rises and
    // is banked over hollows, and takes deep ones, and all water, on arches.
    function* raPaint(B, R, F, sites) {
      if (!R.ways || !raLines(R).length) return; const { px, x0, y0, PW, PH, put, box, rgb, cover } = B, { noise } = R, x1 = x0 + PW * px, y1 = y0 + PH * px, fine = 1 - rlSmooth(0.07, 0.12, px), line = rlSmooth(0.24, 0.42, px), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
      const DARK = [74, 68, 70], STONE = [216, 204, 178], tint = (k, C, a) => { if (cover[k] > 0.5) for (let c = 0; c < 3; c++) rgb[k * 3 + c] += (C[c] - rgb[k * 3 + c]) * a; else put(k, C, a, B.up[k]); };
      const rail = (d, s, C) => { // one track, `d` off its middle: the colour there, or the ground's own
        d = Math.abs(d); if (fine > 0 && d < 0.23) { const steel = Math.abs(d - 0.135) < Math.max(0.024, 0.5 * px); C = mix(C, steel ? [92, 94, 102] : (s / 0.3 % 1 + 1) % 1 < 0.5 ? [120, 98, 82] : C, fine); }
        return fine < 1 && d < 0.16 ? mix(C, [108, 98, 96], 1 - fine) : C;
      };
      const halts = raHalts(R), all = [...raTrack(R), ...raSidings(R)];
      // goods yards lie under the tracks
      for (const h of halts) { const S = sites[h.j], Y = h.yard; if (!Y || !S || !S.town || !(S.works || S.port) || Y.x + 11 < x0 || Y.x - 11 > x1 || Y.y + 11 < y0 || Y.y - 11 > y1) continue; yield;
        raOver(B, h.segs, Y.x - 10, Y.y - 10, Y.x + 10, Y.y + 10, 5.3, (k, x, y, d, s) => { const u = s * Y.way, v = d * Y.side; if (u < 5.6 || u > 18 || v < -0.2 || v > 5.2) return;
          const rag = 0.35 * noise(x * 0.9, y * 0.9); if (v + rag > 5 || u + rag > 17.7 || v > 0.6 + 5.2 * rlSmooth(5.6, 9, u)) return;
          let C = [168, 154, 132].map(q => q + 7 * noise(x * 2.4, y * 2.4)), up = 0, c = 0.86;
          for (let n = 0; n < 3; n++) { const mid = 0.33 + (1.15 + 0.68 * n) * rlSmooth(5.6, 8.6 + 0.9 * n, u), w = v - mid, on = Math.floor(u / 1.2), g = u - on * 1.2; if (Math.abs(w) > 0.34 || u > 16.9) continue;
            C = rail(w, s, C); if (u > 16.7) C = DARK; const q = rlHash(on + 40 * n, h.j, 134); if (u > 9.8 + 0.9 * n && q < 0.62 && Math.abs(w) < 0.21 && g > 0.08 && g < 1.12 && px < 0.3) { C = [[136, 84, 70], [112, 104, 98], [186, 158, 112], [92, 112, 116]][q * 6.4 | 0]; if (Math.abs(w) < 0.12 && q > 0.2) C = C.map(v => v * 0.8); up = 0.5; c = 1; } }
          for (const [a, b, r] of [[8.7, 12.1, 0], [13, 16.4, 1]]) if (u > a && u < b && v > 3.35 && v < 4.7) { C = Math.abs(v - 4.02) < 0.07 ? [214, 176, 142] : r ? [150, 104, 88] : [134, 142, 152]; up = 1.35 - 0.75 * Math.abs(v - 4.02); c = 1; }
          put(k, C, c, up); });
      }
      for (const t of all.reverse()) { const bed = t.single ? 0.42 : RA_BED, mid = t.single ? 0 : 0.33; yield;
        for (let j = Math.floor(y0 / 8); j <= y1 / 8; j++) for (let i = Math.floor(x0 / 8); i <= x1 / 8; i++) { const segs = t.bins.get(j * 4096 + i); if (!segs) continue;
          raOver(B, segs, i * 8, j * 8, i * 8 + 8, j * 8 + 8, segs.reduce((m, [a]) => Math.max(m, a.wide), 1.7 * px), (k, x, y, v, s, z, p) => {
            const d = Math.abs(v), D = Math.max(-3, Math.min(4, (z - rlAt(R, R.h, x, y)) / RA_UP)), span = p.span && s > p.span[0] && s < p.span[1] && p.span, road = p.road && Math.abs(s - p.road[0]) < p.road[1];
            const high = span ? Math.max(D, 0.95) : 0;
            if (span) { const n = Math.max(1, Math.round((span[1] - span[0]) / 1.7)), f = (s - span[0]) / (span[1] - span[0]) * n, pier = Math.abs(f - Math.round(f)) * (span[1] - span[0]) / n; // arches, on piers that breast the stream
              if (d > bed && d < bed + 0.17) return put(k, STONE, 1, high + 0.25);
              if (d > bed) { if (pier < 0.3 && d < bed + 0.6 - pier) put(k, [194, 182, 156], 1, 0.6 * high); return; } }
            const up = span ? high : Math.abs(D) < 0.12 ? 0 : D, edge = Math.max(bed, 1.7 * px) - d + (span ? 0 : 0.05 * noise(x * 3, y * 3));
            if (edge > -0.5 * px) { let C = mix([178, 168, 150], [214, 204, 180], line); const g = 9 * fine * noise(x * 7, y * 7); C = C.map(q => q + g);
              if (road) C = [198, 178, 142]; C = rail(d - mid, road ? 0.2 : s, C); if (line) C = mix(C, d < Math.max(0.3, 0.8 * px) ? DARK : C, line); put(k, C, Math.min(1, edge / px + 0.5), up); }
            else if (!road && !span && Math.abs(D) > 0.25) { // grass grows on the banks; they round off where the arches begin
              const g = 0.25 * noise(x * 0.8, y * 0.8), end = p.span ? rlSmooth(0, 3.2, Math.max(p.span[0] - s, s - p.span[1]) + 0.4 - 0.25 * (d - bed)) : 1, b = Math.abs(D) * end - (d - bed + g) / 0.95;
              if (b > 0.03) put(k, D > 0 ? [168, 172, 128] : [186, 174, 138], Math.min(0.42, 0.7 * b), D > 0 ? b : -b); }
            const T = p.train; if (T && px < 0.3) { const u = (T.at - s) * T.way, w = v * T.way - 0.33, car = Math.floor((u - 2.35) / 1.95), g = u - 2.35 - car * 1.95, q = Math.abs(w); if (u < 0 || q > 0.2 || car >= T.cars) return; // an engine, its tender, and the carriages behind
              const h = Math.max(0, up); if (u < 1.55) { if (u < 0.12 ? q < 0.12 : q < (u > 1.05 ? 0.2 : 0.15)) put(k, u > 1.05 ? [150, 78, 66] : Math.abs(u - 0.3) < 0.09 && q < 0.09 ? [44, 40, 44] : Math.abs(u - 0.72) < 0.1 && q < 0.1 ? [206, 168, 88] : [70, 84, 84], 1, h + (u > 1.05 ? 0.85 : 0.8 - q)); }
              else if (u > 1.62 && u < 2.28) put(k, q < 0.13 ? [58, 52, 54] : [150, 78, 66], 1, h + 0.55);
              else if (car >= 0 && g > 0.05 && g < 1.88) put(k, q > 0.15 ? [128, 66, 58] : q < 0.05 ? [240, 230, 206] : [222, 208, 180], 1, h + 0.85 - q); }
          }); }
        for (const T of t.trains) if (px < 0.3 && T.x + 9 > x0 && T.x - 9 < x1 && T.y + 9 > y0 && T.y - 9 < y1) { // steam, blown back and down the wind
          const l = Math.hypot(T.ux, T.uy), ux = T.ux / l * T.way, uy = T.uy / l * T.way, X = T.x - 0.3 * ux - 0.33 * uy, Y = T.y - 0.3 * uy + 0.33 * ux; let wx = 0.6 * R.wind[0] - ux, wy = 0.6 * R.wind[1] - uy; const m = Math.hypot(wx, wy) || 1; wx /= m; wy /= m;
          box(X, Y, 6, (k, x, y) => { const s = (x - X) * wx + (y - Y) * wy, d = (y - Y) * wx - (x - X) * wy + 0.07 * s * s + 0.15 * s * noise(s * 0.5, T.at), w = 0.17 + 0.17 * s; if (s < 0 || s > 5.5 || Math.abs(d) > 2 * w) return; const a = 0.95 * Math.exp(-d * d / (w * w)) * (1 - s / 5.5) * Math.max(0, Math.min(1, 0.75 + 0.7 * noise(x * 1.5, y * 1.5))); if (a > 0.05) tint(k, [244, 243, 236], a); }); }
      }
      // stations: two platforms under a roof of iron and glass, and the house on the town's side
      for (const h of halts) { const S = sites[h.j], q = h.size; if (!S || !S.town || h.x + 9 < x0 || h.x - 9 > x1 || h.y + 9 < y0 || h.y - 9 > y1) continue; yield;
        raOver(B, h.segs, h.x - 7.5, h.y - 7.5, h.x + 7.5, h.y + 7.5, 5, (k, x, y, d, s) => { const u = Math.abs(s) / q, v = d * (h.side || 1), w = Math.abs(d); if (u > 5.8) return;
          if (u < 3 && w < 1.5) { const rib = (Math.abs(s) / 0.55 + 0.11) % 1 < 0.2 && px < 0.2; return put(k, u > 2.86 || w > 1.42 ? [128, 108, 92] : w < 0.13 ? [206, 196, 172] : rib ? [118, 126, 128] : [170, 200, 200], 1, 0.35 + 1.5 * Math.sqrt(1 - (w / 1.56) ** 2)); }
          if (S.works && (s <= h.segs[0][0][2] || s >= h.segs[h.segs.length - 1][1][2])) return; // the siding goes on from here
          if (u < 5.6 && w > RA_BED && w < 1.4) return put(k, w < RA_BED + 0.1 ? [246, 238, 220] : [220, 206, 178], 1, 0.3);
          if (!h.side || v < 1.4) return; const a = Math.abs(v - 2.45);
          if (u < 2.7 && a < (u > 1.95 ? 0.85 : 0.65)) return put(k, u > 1.95 ? a < 0.12 || Math.abs(u - 2.32) < 0.05 ? [150, 190, 180] : [92, 160, 152] : a < 0.06 ? [176, 180, 186] : [134, 142, 152], 1, u > 1.95 ? 1.9 - Math.max(a, 2 * Math.abs(u - 2.32)) : 1.45 - 0.7 * a);
          if (u < 3 && v < 4.4 - 0.12 * u * u && cover[k] < 0.9) put(k, [232, 220, 194], 0.92); });
        if (h.side) { const [a, b] = h.segs.find(q => q[1][2] > 0), l = Math.hypot(b[0] - a[0], b[1] - a[1]), X = h.x - (b[1] - a[1]) / l * h.side * 2.5, Y = h.y + (b[0] - a[0]) / l * h.side * 2.5; B.disc(X, Y, 0.62, (k) => put(k, [236, 226, 200], 1, 2)); B.dome(X, Y, 0.42, [206, 168, 88], 2.2); }
      }
    }
    // how far a point is outside the ground kept clear of trees; below 0 is on it
    function raClear(R, x, y) {
      if (!R.ways || !raLines(R).length) return 9; const c = raCell(R, x, y);
      if (!R.railNear || R.railNear.of !== R.rails) { const N = R.railNear = new Uint8Array(R.h.length), mark = (X, Y, r) => { for (let v = -r; v <= r; v += R.cell) for (let u = -r; u <= r; u += R.cell) N[raCell(R, X + u, Y + v)] = 1; }; N.of = R.rails; raHalts(R); for (const t of raTrack(R)) t.P.forEach(p => mark(p[0], p[1], 4)); for (const h of R.halts) { mark(h.x, h.y, 8); if (h.yard) mark(h.yard.x, h.yard.y, 10); } }
      const rows = raSidings(R); if (!R.railNear[c] && !rows.length) return 9;
      let e = 9; const at = Math.floor(y / 8) * 4096 + Math.floor(x / 8), near = (t, m) => { const q = t.bins.get(at); if (q) e = Math.min(e, Math.abs(raBy(q, x, y)[0]) - m); }; for (const t of rows) near(t, 1.4); if (!R.railNear[c]) return e; // most trees are nowhere near
      for (const t of raTrack(R)) near(t, 1.9);
      for (const h of R.halts) if (Math.abs(h.x - x) < 20 && Math.abs(h.y - y) < 20) { const S = R.sites[h.j]; if (S.town) { e = Math.min(e, Math.hypot(h.x - x, h.y - y) - 6); if (h.yard && (S.works || S.port)) e = Math.min(e, Math.hypot(h.yard.x - x, h.yard.y - y) - 7.5); } }
      return e;
    }

// ---- Rails API -------------------------------------------------------------
export { raLines, raDraw, raPaint, raClear, raTrack };
