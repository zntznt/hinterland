// Hinterland: the railways. PREVIEW-ONLY drawing, pure (no DOM). Display coordinates.
// The model has none: they are drawn along its busiest roads (`ways`, see roads.mjs) and
// feed nothing back to it or to the exports.

import { ctD, ctSmooth } from './carto.mjs';
import { rlAt, rlBins, rlDistance, rlEdge, rlHash, rlPlant, rlAerie, rlMine, rlSettle, rlSmooth, rlTown, rlYards } from './relief.mjs';
import { rdJoin, rdNet } from './roads.mjs';

    // ---- Rails body ---------------------------------------------------------
    const RA_INK = "#38302f", RA_TURN = 13, RA_BED = 0.75, RA_UP = 0.0052, RA_STOP = 8, RA_SWING = 2.1; // the tightest curve; half the bed's width; one unit of building height in terrain height; half the straight track at a station; how far a line may turn, from its leftmost heading to its rightmost, within 90 units of one
    const raCell = (R, x, y) => Math.max(0, Math.min(R.H - 1, y / R.cell | 0)) * R.W + Math.max(0, Math.min(R.W - 1, x / R.cell | 0));
    const raTurn = (P, i, n) => { // the radius of the curve through three points n apart
      const a = P[Math.max(0, i - n)], b = P[i], c = P[Math.min(P.length - 1, i + n)], ax = b[0] - a[0], ay = b[1] - a[1], bx = c[0] - b[0], by = c[1] - b[1], cr = Math.abs(ax * by - ay * bx);
      return cr < 1e-9 ? 1e9 : Math.hypot(ax, ay) * Math.hypot(bx, by) * Math.hypot(c[0] - a[0], c[1] - a[1]) / (2 * cr);
    };
    const raLong = (P) => P.reduce((s, p, i) => s + (i ? Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) : 0), 0);
    const raEven = (P) => { // points about two units apart, evenly
      const all = raLong(P), n = Math.max(1, Math.round(all / 2)), out = [P[0]]; let s = 0;
      for (let i = 1; i < P.length; i++) { const [x, y] = P[i - 1], l = Math.hypot(P[i][0] - x, P[i][1] - y); for (let d; out.length < n && (d = out.length * all / n - s) <= l; ) out.push([x + (P[i][0] - x) * d / l, y + (P[i][1] - y) * d / l]); s += l; }
      out.push(P[P.length - 1]); return out;
    };

    // The easiest way for a train: from any of `from` to every one of `goals`, all of them
    // { x, y, h: heading, cost }. It is felt out in short pieces, each straight on or a little to
    // one side and never tighter than `turn`, so it comes out as track, and meets what is there
    // already head on. `price(x, y)` is what the ground costs, or 0 where no track may lie.
    // Near its ends it may not swing about: lo and hi are how far, left and right of its heading,
    // the track already there turns. Answers for each goal { cost, from, pts, lo, hi } or undefined; given `fine(pts)`, it stops once it has the cheapest that is.
    function* raSeek(R, from, goals, price, turn, reach, fine) {
      const bend = Math.PI / 8, step = 1.08 * turn * bend, X = [], Y = [], H = [], C = [], LO = [], HI = [], N = [], back = [], root = [], heap = [], done = new Set(), out = []; let top = Infinity, n = 0; if (!goals.length) return out;
      const g = 0.72 * step, keyOf = (x, y, h) => (Math.floor(y / g) * 4096 + Math.floor(x / g)) * 16 + (Math.round(h / bend) % 16 + 16) % 16;
      const xs = goals.map(q => q.x), ys = goals.map(q => q.y), gx0 = Math.min(...xs) - 2 * turn, gx1 = Math.max(...xs) + 2 * turn, gy0 = Math.min(...ys) - 2 * turn, gy1 = Math.max(...ys) + 2 * turn;
      const way = (q) => { const P = []; for (let i = q.end; i >= 0; i = back[i]) { P.push([X[i], Y[i]]); const b = back[i]; if (b >= 0) for (const t of [0.75, 0.5, 0.25]) { const a = H[b] + (H[i] - H[b]) * t / 2; P.push([X[b] + t * step * Math.cos(a), Y[b] + t * step * Math.sin(a)]); } } return P.reverse().concat(q.pts.slice(1)); };
      const add = (x, y, h, c, b, r, lo, hi, n) => { LO.push(lo); HI.push(hi); N.push(n); const k = c | 0; (heap[k] = heap[k] || []).push(X.length); X.push(x); Y.push(y); H.push(h); C.push(c); back.push(b); root.push(r); };
      from.forEach((q, i) => add(q.x, q.y, q.h, q.cost, -1, i, q.lo || 0, q.hi || 0, 0));
      for (let k = 0; k < heap.length && k < Math.min(top + 90, reach); k++) if (heap[k]) { if (fine && out.some(q => q.cost <= k && (q.fine ??= fine(way(q))))) break; for (const i of heap[k]) { // what is still to come costs more than k
        const x = X[i], y = Y[i], h = H[i], key = keyOf(x, y, h); if (done.has(key)) continue; done.add(key); if (++n % 500 === 0) yield;
        if (x > gx0 && x < gx1 && y > gy0 && y < gy1) goals.forEach((q, j) => { // close by and well aimed, it can run straight in
          const dx = q.x - x, dy = q.y - y; if (Math.abs(dx) > 2 * turn || Math.abs(dy) > 2 * turn) return; const L = Math.hypot(dx, dy); if (L > 2 * turn || L < 0.5 * turn || dx * Math.cos(h) + dy * Math.sin(h) < 0.8 * L || dx * Math.cos(q.h) + dy * Math.sin(q.h) < 0.8 * L || out[j] && out[j].cost <= C[i] + L || q.not && q.not(from[root[i]])) return;
          const pts = Array.from({ length: 11 }, (_, m) => { const t = m / 10, a = t * (1 - t) ** 2 * L, b = t * t * (1 - t) * L, w = t * t * (3 - 2 * t); return [x + dx * w + a * Math.cos(h) - b * Math.cos(q.h), y + dy * w + a * Math.sin(h) - b * Math.sin(q.h)]; }); let c = C[i];
          for (let m = 1; m < 11; m++) { if (m < 10 && raTurn(pts, m, 1) < turn) return; const p = price(...pts[m]); if (!p) return; c += p * Math.hypot(pts[m][0] - pts[m - 1][0], pts[m][1] - pts[m - 1][1]); }
          const turn1 = Math.atan2(Math.sin(q.h - h), Math.cos(q.h - h)); let lo = q.lo || 0, hi = q.hi || 0; for (let k = i, m = 0; k >= 0 && m < 90 / step; k = back[k], m++) { lo = Math.min(lo, H[k] - h - turn1); hi = Math.max(hi, H[k] - h - turn1); if (hi - lo > RA_SWING) return; }
          if (!out[j] || c < out[j].cost) { out[j] = { cost: c, from: root[i], end: i, pts, lo, hi }; top = Math.min(top, c + (q.cost || 0)); } });
        const e = rlAt(R, R.h, x, y);
        for (const t of [0, -1, 1]) { const to = h + t * bend / 2; if (done.has(keyOf(x + step * Math.cos(to), y + step * Math.sin(to), h + t * bend))) continue; let c = C[i], nx, ny, k = 1; for (; k < 5; k++) { const l = k * step / 4, a = h + t * bend * k / 8, p = price(nx = x + l * Math.cos(a), ny = y + l * Math.sin(a)); if (!p) break; c += p * step / 4; } const far = N[i] * step > 90, g = h + t * bend - from[root[i]].h, lo = far ? 0 : Math.min(LO[i], g), hi = far ? 0 : Math.max(HI[i], g); if (k > 4 && hi - lo <= RA_SWING) add(nx, ny, h + t * bend, c + 90 * Math.abs(rlAt(R, R.h, nx, ny) - e) + (t ? 2 : 0), i, root[i], lo, hi, N[i] + 1); }
      } }
      for (const q of out) if (q) q.pts = way(q);
      return out;
    }
    // that way eased into long curves between its two ends, which keep their place and direction
    // (`h0`, `h1`); as it was if it will not be
    function raEase(P, h0, h1, room, turn, rounds = 40) {
      const a = P[0], b = P[P.length - 1], lead = (p, h, o) => o.map(d => [p[0] + d * Math.cos(h), p[1] + d * Math.sin(h)]), good = (A) => A.every((p, i) => i < 2 || i > A.length - 3 || room(...p, 2.1) && raTurn(A, i, 2) >= turn - 0.6);
      let Q = P; for (let r = 0; r < rounds; r++) {
        Q = raEven(Q); const A = [...lead(a, h0, [-4, -2]), ...Q, ...lead(b, h1, [2, 4])]; if (r > 7 && good(A)) return Q;
        for (let k = 0; k < 8; k++) for (let i = 3; i < A.length - 3; i++) { const p = A[i - 1], q = A[i + 1], even = k % 4 || r > 7, m = (c) => even ? (4 * (p[c] + q[c]) - A[i - 2][c] - A[i + 2][c]) / 6 : (p[c] + q[c]) / 2, x = m(0), y = m(1); if (room(x, y)) A[i] = [x, y]; }
        Q = A.slice(2, -2);
      }
      Q = raEven(P); return good([...lead(a, h0, [-4, -2]), ...Q, ...lead(b, h1, [2, 4])]) ? Q : null;
    }

    // The lines, worked out once per terrain: [{ a, b: the towns it joins, pts: [x, y], live: for
    // each end, whether track goes on from it, road: the road it keeps to }]. The busiest roads that join towns no other
    // railway joins yet are run together into long lines, laid first; the rest are branches. A
    // town has one station, at the edge of its houses, and every line that calls there goes
    // through it or turns out of its track. What cannot be laid well is not laid.
    // What they hang on: how large each town gets, its landing ground, and the rank and traffic of the roads. When a
    // setting changes that, app.mjs lays them again in its own time, and until then the old ones stand.
    const raKey = (R) => R.sites.map(S => S.peak + (S.aerie ? "a" : "")).concat(R.ways.map(w => w.cls + w.traffic)).join();
    function raLines(R) {
      if (!R.sites || !R.fields || !R.ways || R.sites.some(S => !(S.peak >= 0))) return [];
      if (!R.rails) { const g = raLay(R); while (!g.next().done); }
      return R.rails;
    }
    function* raLay(R) {
      const key = raKey(R); rdJoin(R, []); // a copy of the ground still has the station roads of the lines before
      const T = R.sites, F = R.fields, W = R.W, N = R.h.length, grown = T.map(S => ({ ...S, town: S.peak })), rails = [], halts = [], stop = new Map(), at = (x, y) => raCell(R, x, y);
      // what track keeps off: water, the frame, everything a town has ever covered, big works
      const taken = new Uint8Array(N); for (let c = 0; c < N; c++) { if (c % 30000 === 0) yield; const x = c % W, y = c / W | 0, S = T[F.who[c]], e = S && S.peak ? F.eff[c] - S.peak : 9; if (R.water[c] || x < 3 || y < 3 || x > W - 4 || y > R.H - 4 || e < 0 || e < 6 && rlTown(R, F, grown, (x + 0.5) * R.cell, (y + 0.5) * R.cell)) taken[c] = 1; }
      yield* rlSettle(R); const solid = taken.slice(); for (const S of T) if (S.peak) for (const [P, r] of [[rlPlant(R, S), 11], [S.aerie && rlAerie(R, S), 9], [rlMine(R, S), 11]]) if (P) for (let y = P.y - r; y <= P.y + r; y += R.cell) for (let x = P.x - r; x <= P.x + r; x += R.cell) if (Math.hypot(x - P.x, y - P.y) <= r) taken[at(x, y)] = 1;
      yield; const clear = rlDistance(taken, W, R.H).d.map(d => d * R.cell); yield;
      // the body of each town: what is left of it when its arms and its hamlets are worn away, as distances from it
      const outside = new Uint8Array(N), core = new Uint8Array(N), wear = T.map(() => 0); for (let c = 0; c < N; c++) { const S = T[F.who[c]]; if (!S || !(F.eff[c] < S.peak)) outside[c] = 1; }
      const deep = rlDistance(outside, W, R.H).d; yield; for (let c = 0; c < N; c++) if (!outside[c]) wear[F.who[c]] = Math.max(wear[F.who[c]], deep[c] * R.cell);
      T.forEach((S, j) => { if (!S.peak) return; wear[j] = Math.min(6, 0.5 * wear[j]); const go = [at(S.x, S.y)]; for (const c of go) for (const n of [c, c + 1, c - 1, c + W, c - W]) if (!core[n] && F.who[n] === j && !outside[n] && (deep[n] * R.cell >= wear[j] || Math.hypot(n % W * R.cell - S.x, (n / W | 0) * R.cell - S.y) < 5)) { core[n] = 1; go.push(n); } });
      const body = rlDistance(core, W, R.H).d; yield;
      const room = (x, y, least = 2.9) => clear[at(x, y)] > least && !kept[at(x, y)], laid = new Uint8Array(N), kept = new Uint8Array(N), shut = []; // kept: the roads from the stations; shut: spots that no road can reach from a station's door

      const root = T.map((_, i) => i), find = (i) => root[i] === i ? i : root[i] = find(root[i]), ends = T.map(() => []);
      for (const w of R.ways.filter(w => w.cls === "highway").sort((p, q) => q.traffic - p.traffic || p.a - q.a || p.b - q.b)) if (T[w.a].peak && T[w.b].peak && find(w.a) !== find(w.b)) { root[find(w.a)] = find(w.b); ends[w.a].push(w); ends[w.b].push(w); }
      // at each town the two busiest that do not double back are one line
      const mate = new Map(), other = (w, j) => w.a === j ? w.b : w.a, away = (w, j) => { const P = w.pts, S = T[j], d = (p) => Math.hypot(p[0] - S.x, p[1] - S.y); return d(P[0]) < d(P[P.length - 1]) ? P : P.slice().reverse(); }, out = (w, j) => { const S = T[j], p = away(w, j).find(p => Math.hypot(p[0] - S.x, p[1] - S.y) > S.peak + 12) || [T[other(w, j)].x, T[other(w, j)].y]; return Math.atan2(p[1] - S.y, p[0] - S.x); };
      ends.forEach((ws, j) => { let best = 0, pair; ws.forEach((v, i) => ws.slice(i + 1).forEach(w => { const d = Math.PI - Math.abs(Math.abs(out(v, j) - out(w, j)) - Math.PI), q = v.traffic + w.traffic + 25 * d; if (d > 1.1 && q > best) { best = q; pair = [v, w]; } })); if (pair) for (const [v, w] of [pair, pair.slice().reverse()]) mate.set(v, { ...mate.get(v), [j]: w }); });
      const on = (w, j) => (mate.get(w) || {})[j], used = new Set(), chains = [];
      for (const w0 of ends.flat()) for (const j0 of [w0.a, w0.b]) {
        if (used.has(w0) || on(w0, j0)) continue; const q = { towns: [j0], ways: [] };
        for (let w = w0, j = j0; w; w = on(w, j)) { used.add(w); j = other(w, j); q.towns.push(j); q.ways.push(w); }
        q.long = q.ways.reduce((s, w) => s + raLong(w.pts), 0); chains.push(q);
      }
      chains.sort((p, q) => q.long - p.long);

      // where a town's station can stand: a straight piece of open, level, dry ground beside its houses, either way along
      const sited = new Map(), sites = (j) => { if (!sited.has(j)) { const S = T[j], got = []; sited.set(j, got);
        for (let n = 0; n < 60; n++) { const a = n * Math.PI / 30, ux = Math.cos(a), uy = Math.sin(a);
          for (let r = 1.7 * S.peak + 14, hit = 0; r > 4 && hit < 2; r -= 1) { const x = S.x + r * ux, y = S.y + r * uy, d = clear[at(x, y)]; if (d > 7.5 || d < 4.6 || body[at(x, y)] * R.cell - wear[j] > 8 || rlAt(R, body, x + 1, y + 1) * R.cell - wear[j] > 9.7) continue; hit++; r -= 3;
            let house = false; for (let q = 0; q < 24 && !house; q++) { const X = x + 9.5 * Math.cos(q * Math.PI / 12), Y = y + 9.5 * Math.sin(q * Math.PI / 12); for (const f of [0.55, 0.8, 1]) { const px = x + (X - x) * f, py = y + (Y - y) * f, b = F.who[at(px, py)] === j && rlTown(R, F, grown, px, py); if (b && b.kind !== "street") house = true; } } if (!house) continue;
            const gx = rlAt(R, clear, x + 3, y) - rlAt(R, clear, x - 3, y), gy = rlAt(R, clear, x, y + 3) - rlAt(R, clear, x, y - 3), along = Math.atan2(gx, -gy);
            for (const tilt of [0, 0.35, -0.35]) { const h = along + tilt, c = Math.cos(h), s = Math.sin(h); let bad = 0, lo = 9, hi = 0; for (let v = -RA_STOP - 2; v <= RA_STOP + 2; v += 2) { const i = at(x + v * c, y + v * s); if (clear[i] < 3.6 || F.bank[i] < 3 || F.road[i] < 2.5) bad = 1; lo = Math.min(lo, R.h[i]); hi = Math.max(hi, R.h[i]); }
              if (!bad) for (const z of [0, Math.PI]) got.push({ j, x, y, h: h + z, cost: 6 + 5 * Math.abs(tilt) + 400 * (hi - lo) + 0.6 * Math.hypot(x - S.x, y - S.y) }); } } } }
        return sited.get(j).filter(q => !halts.some(o => Math.hypot(o.x - q.x, o.y - q.y) < 45 || o.lane.some(p => Math.hypot(p[0] - q.x, p[1] - q.y) < 12)) && !shut.some(o => o.j === j && Math.hypot(o.x - q.x, o.y - q.y) < 5)); };
      const enter = (q) => ({ x: q.x - RA_STOP * Math.cos(q.h), y: q.y - RA_STOP * Math.sin(q.h), h: q.h }), leave = (q) => ({ x: q.x + RA_STOP * Math.cos(q.h), y: q.y + RA_STOP * Math.sin(q.h), h: q.h });
      // the tracks at a town that has its station: every place a line can turn out of them on its way from it, so that no train must back in
      const turnouts = (j) => halts.filter(h => h.j === j).flatMap(h => [1, -1].flatMap(z => { const P = h.line.pts, got = []; let s = 0; for (let i = h.k; P[i]; i += z) { const p = P[i], o = P[i - z]; if (i !== h.k) s += Math.hypot(p[0] - o[0], p[1] - o[1]); if (s > 60) break; if (s < RA_STOP - 0.6 || !P[i + z] && s > RA_STOP + 1) continue; if (halts.some(q => q !== h && Math.hypot(q.x - p[0], q.y - p[1]) < 16)) break; const on = P[i + z] || p, q = { x: p[0], y: p[1], h: Math.atan2(on[1] - o[1], on[0] - o[0]), cost: 0.4 * s, line: h.line, i, stop: h }; got.push(q); } return got; }));
      const flip = (q) => ({ ...q, h: q.h + Math.PI }), near = (bins, x, y) => { let d = 26; for (const [p, q] of bins.get(Math.floor(y / 8) * 4096 + Math.floor(x / 8)) || []) { const dx = q[0] - p[0], dy = q[1] - p[1], t = Math.max(0, Math.min(1, ((x - p[0]) * dx + (y - p[1]) * dy) / (dx * dx + dy * dy || 1))); d = Math.min(d, Math.hypot(x - p[0] - t * dx, y - p[1] - t * dy)); } return d; };
      const high = rlBins(R.ways.filter(w => w.cls === "highway").map(w => w.pts), 26); // a line keeps by the great roads, its own or another
      const ground = (x, y) => { const c = at(x, y); return clear[c] <= 3.4 || kept[c] ? 0 : 1 + (F.bank[c] < 2 ? 3 : 0) + (F.road[c] < 2.5 ? 1.2 : 0) + 3 * laid[c]; };

      const skip = (q, k) => { // the line goes by its town k, or ends before it
        const [v, w] = [q.ways[k - 1], q.ways[k]], j = q.towns.splice(k, 1)[0];
        if (v && w) q.ways.splice(k - 1, 2, { a: q.towns[k - 1], b: q.towns[k], pts: [...away(v, j).slice().reverse(), ...away(w, j)], by: [j, ...(v.by || []), ...(w.by || [])] }); else q.ways.splice(v ? k - 1 : 0, 1);
      };
      for (const q of chains) for (let k = q.towns.length - 1; k >= 0; k--) if (!sites(q.towns[k]).length) skip(q, k); // no room for a station

      const swing = (P, k) => { let lo = 0, hi = 0; for (const z of [1, -1]) { let s = 0, t = 0; for (let i = k + z; P[i] && P[i + z] && s < 90; i += z) { const a = P[i - z], b = P[i], c = P[i + z], q = Math.atan2((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]), (b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1])); t += q; s += Math.hypot(c[0] - b[0], c[1] - b[1]); lo = Math.min(lo, t); hi = Math.max(hi, t); } } return hi - lo; };
      const cuts = (P, Q) => P.some((b, i) => i && Q.some((d, k) => { if (!k) return false; const a = P[i - 1], c = Q[k - 1], w = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return Math.abs(a[0] - c[0]) < 5 && Math.abs(a[1] - c[1]) < 5 && w(a, b, c) * w(a, b, d) < 0 && w(c, d, a) * w(c, d, b) < 0; }));

      // when the long lines lie, what they left apart is tied together: towns with a station whose lines do not meet, or a town
      // with none beside one that has, along any highway between them, also through a town without a station
      const net = T.map((_, i) => i), piece = (i) => net[i] === i ? i : net[i] = piece(net[i]); let tied = false;
      const tie = () => { tied = true; const roads = R.ways.filter(w => w.cls === "highway" && T[w.a].peak && T[w.b].peak).sort((p, q) => q.traffic - p.traffic || p.a - q.a || p.b - q.b);
        for (const w of roads) for (const [a, b] of [[w.a, w.b], [w.b, w.a]]) if (stop.has(a) && (stop.has(b) ? a < b && piece(a) !== piece(b) : T[b].peak >= 0)) chains.push({ towns: [a, b], ways: [w], tie: true });
        T.forEach((_, m) => { if (stop.has(m)) return; const by = roads.filter(w => (w.a === m || w.b === m) && stop.has(other(w, m))); by.forEach((v, i) => by.slice(i + 1).forEach(w => { const a = other(v, m), b = other(w, m); if (piece(a) !== piece(b)) chains.push({ towns: [a, b], ways: [{ a, b, by: [m], pts: [...away(v, m).slice().reverse(), ...away(w, m)] }], tie: true }); })); });
        return chains.length; };
      while (chains.length || !tied && tie()) { // a line that ends at a town waits until the line through that town is laid
        const q = chains.splice(Math.max(0, chains.findIndex(q => ![q.towns[0], q.towns[q.towns.length - 1]].some(j => chains.some(o => o !== q && o.towns.slice(1, -1).includes(j))))), 1)[0], { towns, ways } = q;
        if (!ways.length || q.tie && stop.has(towns[1]) && piece(towns[0]) === piece(towns[1])) continue; const whole = { ...q, towns: towns.slice(), ways: ways.slice() }, old = towns.map(j => stop.has(j)); let seeds = old[0] ? turnouts(towns[0]) : sites(towns[0]).map(p => ({ ...leave(p), cost: p.cost, at: p })); const legs = [];
        let spare = null; for (let k = 0; k < ways.length && seeds.length && !(k && old[k]); k++) {
          const own = rlBins([ways[k].pts], 26), past = [towns[k], towns[k + 1], ...(ways[k].by || [])].map(j => T[j]), long = raLong(ways[k].pts), memo = new Float32Array(N), town = (x, y) => Math.min(...past.map(S => Math.hypot(S.x - x, S.y - y) - 1.45 * S.peak));
          const strays = (P) => { const D = P.filter(p => town(...p) > 28).map(p => near(high, ...p)); return D.some(d => d > 24.5) || D.filter(d => d > 12).length > 0.16 * D.length; };
          let pull; const price = (x, y) => { const c = at(x, y); let v = memo[c]; if (v >= 0) return v; v = ground(x, y); if (v) { const d = near(high, x, y), by = town(x, y); v = d > 22 && by > 28 ? 0 : v + (d < 5 ? 0.05 * (5 - d) ** 2 : Math.min(by > 22 ? 9 : 1.6, pull * (d - 5))); } return memo[c] = v; };
          const goals = old[k + 1] ? turnouts(towns[k + 1]).map(p => ({ ...flip(p), join: p })) : sites(towns[k + 1]).map(p => ({ ...enter(p), cost: p.cost + 0.5 * near(own, p.x, p.y), at: p }));
          for (const g of goals) g.not = (s) => Math.hypot((g.at || g.join.stop).x - (s.at || s.stop).x, (g.at || g.join.stop).y - (s.at || s.stop).y) < 45;
          const next = []; for (pull of [0.2, 0.09]) if (!next.length) { memo.fill(-1); const got = yield* raSeek(R, seeds, goals, price, RA_TURN + 0.5, 1e5); goals.forEach((g, i) => { if (got[i] && !strays(got[i].pts) && raLong(got[i].pts) < Math.min(1.35 * long + 10, 22 + 1.5 * raLong([got[i].pts[0], got[i].pts[got[i].pts.length - 1]]))) next.push({ ...(g.at ? leave(g.at) : g), at: g.at, join: g.join, goal: g, cost: got[i].cost + g.cost, lo: got[i].lo, hi: got[i].hi, back: seeds[got[i].from], way: got[i].pts, strays }); }); } // held close to the road, and if that leads nowhere, more freely
          if (!next.length) {
            if (spare || k + 2 > ways.length || old[k + 1]) { if (spare) { towns.splice(0, towns.length, ...spare[0]); ways.splice(0, ways.length, ...spare[1]); } break; }
            spare = [towns.slice(), ways.slice()]; skip(q, k + 1); old.splice(k + 1, 1); k--; continue; // no good way to this town: the line passes it by
          }
          spare = null; legs.push(next); seeds = next;
        }
        const K = legs.length, less = () => q.tie || chains.push({ towns: whole.towns.slice(1), ways: whole.ways.slice(1) }), rest = (k) => { if (ways.length > k) chains.push({ towns: towns.slice(k), ways: ways.slice(k) }); };
        if (!K) { less(); continue; }
        let s, calls, run, pts, stops, ok = false; const best = legs[K - 1].sort((p, q) => p.cost - q.cost), tries = best.filter((_, i) => i % 3 === 0).slice(0, 12), shuts = shut.length;
        while (!ok && tries.length) {
          s = tries.shift(); for (let p = s; p; p = p.back) if (shut.includes(p.at)) { s = null; break; } if (!s) continue; calls = []; run = []; pts = []; for (; s.back; s = s.back) { if (s.at) calls.unshift(s.at); const ease = (n) => raEase(s.way, s.back.h, s.goal.h, room, RA_TURN, n); let P = ease(40); if (P && s.strays(P)) P = ease(0); run.unshift(P); if (s.join) run.last = s.join; } if (s.at) calls.unshift(s.at);
          const straight = (p) => [-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1].map(t => [p.x + t * RA_STOP * Math.cos(p.h), p.y + t * RA_STOP * Math.sin(p.h)]); ok = run.every(P => P);
          if (ok) { const call = calls.slice(), put = (P) => P.forEach(p => { const e = pts[pts.length - 1]; if (!e || Math.hypot(p[0] - e[0], p[1] - e[1]) > 0.4) pts.push(p); }); if (s.at) put(straight(call.shift())); run.forEach(P => { put(P); if (call.length) put(straight(call.shift())); }); }
          ok = ok && !calls.some(p => swing(pts, pts.reduce((b, o, i) => Math.hypot(o[0] - p.x, o[1] - p.y) < Math.hypot(pts[b][0] - p.x, pts[b][1] - p.y) ? i : b, 0)) > RA_SWING + 0.12) && raLong(pts) >= (s.line || run.last ? 62 : 120) && !calls.some((p, i) => calls.some((o, k) => k < i && Math.hypot(o.x - p.x, o.y - p.y) < 30)) && !rails.some(l => cuts(pts.slice(s.line ? 6 : 0, run.last ? -6 : undefined), l.pts));
          if (!ok) continue; const own = { pts, bins: rlBins([pts], 4.5) }; stops = [];
          for (const p of calls) { yield; let k = 0; pts.forEach((o, i) => { if (Math.hypot(o[0] - p.x, o[1] - p.y) < Math.hypot(pts[k][0] - p.x, pts[k][1] - p.y)) k = i; }); const h = { j: p.j, k, x: pts[k][0], y: pts[k][1] }; h.lane = raLane(R, h, grown, own, rails); if (h.lane) stops.push(h); else { shut.push(p); ok = false; break; } }
        }
        if (!ok && shut.length > shuts) { chains.unshift(whole); continue; } // again, with that station elsewhere
        if (!ok) { if (K > 1) { chains.push({ towns: towns.slice(0, K), ways: ways.slice(0, K - 1) }); rest(K - 1); } else less(); continue; }
        const L = { a: towns[0], b: towns[K], pts, bins: rlBins([pts], 4.5), live: [!!s.line, !!run.last], road: ways.slice(0, K).flatMap((w, k) => away(w, towns[k])) }; rails.push(L); for (const j of [s, run.last]) if (j && j.line) { L.met = j.line.met = true; if (j.i === 0) j.line.live[0] = true; if (j.i === j.line.pts.length - 1) j.line.live[1] = true; }
        for (const h of stops) { h.line = L; halts.push(h); stop.set(h.j, 1); for (const [x, y] of h.lane) for (let v = -2; v <= 2; v += R.cell) for (let u = -2; u <= 2; u += R.cell) kept[at(x + u, y + v)] = 1; }
        for (const [x, y] of pts) for (let v = -5; v <= 5; v += R.cell) for (let u = -5; u <= 5; u += R.cell) laid[at(x + u, y + v)] = 1;
        for (const j of [towns[0], towns[K]]) for (const h of stops) net[piece(h.j)] = piece(j); if (stop.has(towns[0]) && stop.has(towns[K])) net[piece(towns[0])] = piece(towns[K]);
        rest(K); yield;
      }
      const beside = (l) => { const [i, j] = [l.pts[0], l.pts[l.pts.length - 1]].map(e => l.road.reduce((b, p, k) => Math.hypot(p[0] - e[0], p[1] - e[1]) < Math.hypot(l.road[b][0] - e[0], l.road[b][1] - e[1]) ? k : b, 0)); return raLong(l.road.slice(Math.min(i, j), Math.max(i, j) + 1)); };
      const good = rails.filter(l => l.met || raLong(l.pts) <= 1.45 * beside(l)); // a line that meets no other must not go far round
      R.rails = good; R.halts = halts.filter(h => good.includes(h.line)); R.track = R.railNear = null; R.railsKey = key; rdJoin(R, R.halts.map(h => h.lane));
      yield; raTrack(R); yield; raHalts(R); yield;

      // a siding from the nearest track to a town's aetherworks, up to a gate in the ring wall; or null
      const sidings = new Map(), siding = function* (j) {
        const P = rlPlant(R, T[j]), S = R.halts.find(h => h.j === j); if (!P || !S) return null; const from = [];
        for (const l of R.rails) l.pts.forEach((p, i) => { const b = l.pts[i + 1], a = l.pts[i - 1], d = Math.hypot(p[0] - P.x, p[1] - P.y); if (!a || !b || d > 95 || halts.some(h => Math.hypot(h.x - p[0], h.y - p[1]) < RA_STOP + 1)) return; const h = Math.atan2(b[1] - a[1], b[0] - a[0]); from.push({ x: p[0], y: p[1], h, cost: 0 }, { x: p[0], y: p[1], h: h + Math.PI, cost: 0 }); });
        const goals = Array.from({ length: 24 }, (_, i) => { const a = i * Math.PI / 12, x = P.x + 13 * Math.cos(a), y = P.y + 13 * Math.sin(a); return { x, y, h: a + Math.PI, a, cost: 0 }; }), yard = halts.filter(h => h.yard).map(h => h.yard);
        const price = (x, y) => { const c = at(x, y), d = Math.hypot(x - P.x, y - P.y); if (kept[c] || clear[c] <= 4.5 && (d <= 11.5 || d >= 18) || yard.some(q => Math.hypot(q.x - x, q.y - y) < 8)) return 0; if (clear[c] > 4.5) return 1 + (F.bank[c] < 2 ? 2 : 0); return d > 11.5 && d < 18 && ![0, 1, -1, 2, -2, W, -W, 2 * W, -2 * W].some(o => solid[c + o]) ? 1 : 0; };
        const uncut = (P) => !R.rails.some(l => cuts(P.slice(4), l.pts)), got = yield* raSeek(R, from, goals.filter(g => price(g.x, g.y)), price, 8, 150, uncut); const open = goals.filter(g => price(g.x, g.y)); let best = null; got.forEach((q, i) => { if (q && (!best || q.cost < best.cost) && (q.fine ?? uncut(q.pts))) best = { ...q, g: open[i] }; }); if (!best) return null;
        const pts = raEase(best.pts, from[best.from].h, best.g.h, (x, y) => price(x, y) > 0, 7.5); return pts ? { pts: [...pts, [P.x + 10.2 * Math.cos(best.g.a), P.y + 10.2 * Math.sin(best.g.a)]], live: [true, true] } : null;
      };
      // laid for every town with a station, works or none this year, so that what keeps off them does so in every year
      for (const h of R.halts) { const l = yield* siding(h.j); if (l) { sidings.set(h.j, l); l.built = raGrade(R, l, true); yield; } }
      R.siding = (j) => sidings.get(j) || null; R.halts.sidings = [...sidings.values()].map(l => l.built);
      return R.rails;
    }

    // The road from a station's door to the nearest road there is, over open ground or by the
    // streets of the largest town there ever was: [x, y]. Never over water, track or a house.
    // If the house can only be reached from the other side of the line, it moves there.
    function raLane(R, h, grown, own, rails) {
      const F = R.fields, net = rdNet(R), yards = rlYards(R, grown.map(S => ({ ...S, works: S.peak > 0, mine: S.peak > 0 }))), all = [own, ...rails], { segs, size, town, open } = raStand(R, h, own, rails, grown), G = 0.5, N = 192, [a, b] = segs.find(q => q[1][2] > 0), l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l; let spare = null;
      const gap = (a, b, x, y) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy); }, near = (bins, x, y) => bins.get(Math.floor(y / 8) * 4096 + Math.floor(x / 8)) || [];
      for (const side of [town, -town]) { if (!open(-3 * size, 3 * size, 1.6, 3.6, side)) continue; // a proper road if there is one, or else a track
        const at = (v) => [h.x - uy * side * v, h.y + ux * side * v], from = at(4.2);
        const house = (x, y) => { const b = rlTown(R, F, grown, x, y); return b && (b.kind !== "street" || b.e > -0.05); }; // and not so near that it brushes a corner
        const cost = (x, y) => { // 0 where it may not go
          if (x < 5 || y < 5 || x > R.W * R.cell - 5 || y > R.H * R.cell - 5) return 0; const c = raCell(R, x, y), dx = x - h.x, dy = y - h.y, u = Math.abs(dx * ux + dy * uy), v = (dy * ux - dx * uy) * side;
          const e = rlEdge(R, x, y); if (R.toWater[c] < 1.5 || e < -0.3 || u < 3.4 && v < 3.9 && v > -3 || yards.some(([P, r]) => Math.hypot(P.x - x, P.y - y) < r + 0.6)) return 0;
          for (const t of all) for (const [a, b] of near(t.bins, x, y)) if (gap(a, b, x, y) < 1.7) return 0;
          if (e < 0.9) return house(x, y) ? 0 : 5; // over a brook, and straight over; never a river
          const S = R.sites[F.who[c]]; if (!S || F.eff[c] > S.peak + 9) return 1; if (house(x, y)) return 0; return [[0.7, 0], [-0.7, 0], [0, 0.7], [0, -0.7]].some(([p, q]) => house(x + p, y + q)) ? 1.6 : 1;
        };
        const see = (p, q) => { const n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.25); for (let i = 1; i < n; i++) if (!cost(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n)) return false; return true; };
        const road = (x, y, least) => net.by[raCell(R, x, y)] && near(net.bins, x, y).some(([a, b]) => a[3] < least && gap(a, b, x, y) < 0.4);
        const memo = new Float32Array(N * N).fill(-1), best = new Float32Array(N * N).fill(1e9), back = new Int32Array(N * N).fill(-1), spot = (k) => [from[0] + (k % N - N / 2) * G, from[1] + ((k / N | 0) - N / 2) * G], ask = (k) => memo[k] >= 0 ? memo[k] : memo[k] = cost(...spot(k)), s0 = N / 2 * N + N / 2, heap = [[s0]]; let end = -1, less = -1; best[s0] = 0;
        if (ask(s0)) out: for (let q = 0; q < heap.length; q++) for (const k of heap[q] || []) {
          if (best[k] < q * 0.25 - 1e-6) continue; if (road(...spot(k), 2)) { end = k; break out; } if (less < 0 && !spare && road(...spot(k), 3)) less = k; const X = k % N, Y = k / N | 0; if (!X || !Y || X === N - 1 || Y === N - 1) continue;
          for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { const n = k + v * N + u, p = (u || v) && ask(n); if (!p || u && v && !(ask(k + u) && ask(k + v * N))) continue; const c = best[k] + p * G * Math.hypot(u, v); if (c < best[n] - 1e-6 && (p === 1 || see(spot(k), spot(n)))) { best[n] = c; back[n] = k; const m = Math.max(q, Math.floor(c / 0.25)); (heap[m] = heap[m] || []).push(n); } }
        }
        if (end < 0 && less < 0) continue; const P = []; for (let k = end < 0 ? less : end; k >= 0; k = back[k]) P.unshift(spot(k));
        const pull = [P[0]]; for (let i = 0, j; i < P.length - 1; i = j) { for (j = Math.min(P.length - 1, i + 40); j > i + 1 && !see(P[i], P[j]); j--); pull.push(P[j]); }
        const Q = pull.flatMap((p, i) => { const o = pull[i - 1]; if (!o) return [p]; const n = Math.ceil(Math.hypot(p[0] - o[0], p[1] - o[1])); return Array.from({ length: n }, (_, k) => [0, 1].map(c => o[c] + (p[c] - o[c]) * (k + 1) / n)); }); // every corner is kept, so that it cuts none
        for (let r = 0; r < 12; r++) for (let i = 1; i < Q.length - 1; i++) { const m = [0, 1].map(c => (Q[i - 1][c] + Q[i + 1][c]) / 2); if (cost(...m) && see(Q[i - 1], m) && see(m, Q[i + 1])) Q[i] = m; }
        const lane = [at(3.2), ...Q]; if (end >= 0) { h.side = side; return lane; } spare = [side, lane];
      }
      if (spare) h.side = spare[0]; return spare && spare[1];
    }

    // On the page: a dark thread with ticks across it, `d` its path, and a paper bar across it at each of
    // `stops`, [x, y, and the way the line runs]. Close up it is painted, and from u 0.5
    // the painted station is big enough to do without the bar.
    function raInk(d, stops, u) {
      const line = (d, C, w, more) => `<path d="${d}" fill="none" stroke="${C}" stroke-width="${(w * u).toFixed(2)}" stroke-linejoin="round"${more || ""}/>`, bars = (r) => stops.map(([x, y, a]) => `M${(x - r * u * Math.sin(a)).toFixed(2)},${(y + r * u * Math.cos(a)).toFixed(2)}L${(x + r * u * Math.sin(a)).toFixed(2)},${(y - r * u * Math.cos(a)).toFixed(2)}`).join("");
      return line(d, "#f8f1df", 4, ' opacity="0.8"') + line(d, RA_INK, 1.4, ' class="rail"') + line(d, RA_INK, 4.8, ` stroke-dasharray="${(0.9 * u).toFixed(2)} ${(4.6 * u).toFixed(2)}"`) + (stops.length ? `<g opacity="${Math.max(0, Math.min(1, 5 * u - 2.5)).toFixed(2)}">` + line(bars(5.4), RA_INK, 5.4, ' class="station"') + line(bars(4.2), "#f8f1df", 3) + "</g>" : "");
    }
    // drawn whole, or close up only where the painting does not reach yet
    function raDraw(R, o) {
      const { u, inTown } = o, L = raLines(R), stops = (R.halts || []).filter(h => R.sites[h.j].town).map(h => { const P = h.line.pts, a = P[Math.max(0, h.k - 1)], b = P[Math.min(P.length - 1, h.k + 1)]; return [h.x, h.y, Math.atan2(b[1] - a[1], b[0] - a[0])]; });
      return L.length ? (inTown ? '<g clip-path="url(#wetClip)">' : "<g>") + '<g id="inkRails">' + raInk(L.map(l => ctD(l.pts)).join(""), stops, u) + "</g></g>" : "";
    }

    // A line made ready to build: its points as [x, y, how far along, height of the rails], the
    // spans where it is carried on arches, the roads that cross it, and squares to find it by.
    function raGrade(R, l, single) {
      let s = 0; const P = ctSmooth(l.pts, 1, false).map((p, i, A) => [p[0], p[1], s += i ? Math.hypot(p[0] - A[i - 1][0], p[1] - A[i - 1][1]) : 0, rlAt(R, R.h, p[0], p[1])]), low = P.map(p => p[3]), spans = [], roads = [], net = rdNet(R).bins;
      P.forEach((p, i) => { let a = 0, w = 0; for (let k = -36; k <= 36; k++) if (P[i + k]) { const g = Math.exp(-k * k / 260); a += g * low[i + k]; w += g; } p[3] = a / w; }); // no hill is climbed as it lies
      for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], L = b[2] - a[2];
        for (const [c, d] of net.get(Math.floor(a[1] / 8) * 4096 + Math.floor(a[0] / 8)) || []) { const ux = b[0] - a[0], uy = b[1] - a[1], vx = d[0] - c[0], vy = d[1] - c[1], k = ux * vy - uy * vx; if (!k) continue; const t = ((c[0] - a[0]) * vy - (c[1] - a[1]) * vx) / k, g = ((c[0] - a[0]) * uy - (c[1] - a[1]) * ux) / k; if (t >= 0 && t < 1 && g >= 0 && g < 1) roads.push([a[2] + t * L, 1.5 / Math.max(0.2, Math.abs(k) / (L * Math.hypot(vx, vy))), rlAt(R, R.h, a[0] + t * ux, a[1] + t * uy)]); }
      }
      const level = (s) => roads.reduce((m, z) => Math.max(m, rlSmooth(18, 6, Math.abs(s - z[0]))), 0); // it comes down to the ground to be crossed
      if (single) { // a siding leaves the main line at that line's height
        const main = raTrack(R).find(t => t.P.some(p => Math.hypot(p[0] - P[0][0], p[1] - P[0][1]) < 1.5)); if (main) for (const p of P) if (p[2] < 16) { const segs = main.P.slice(1).map((q, i) => [main.P[i], q]).filter(q => Math.hypot(q[0][0] - p[0], q[0][1] - p[1]) < 9); if (segs.length) p[3] += (raBy(segs, p[0], p[1])[2] - p[3]) * rlSmooth(16, 4, p[2]); }
      }
      const lie = (p, i) => { let near = 99, w = 0, h = 0; for (const z of roads) { const d = Math.abs(z[0] - p[2]), g = 1 / (d * d + 0.01); near = Math.min(near, d); w += g; h += g * z[2]; } return w ? low[i] + (h / w - low[i]) * rlSmooth(5, 1.5, near) : low[i]; }; // flat across the road itself, also on a slope, and even between two that lie close
      P.forEach((p, i) => { p[3] += (lie(p, i) - p[3]) * level(p[2]) * (single ? rlSmooth(4, 10, p[2]) : 1); });
      for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], L = b[2] - a[2], n = Math.ceil(L / 0.25);
        for (let q = 0; q < n; q++) { const x = a[0] + (b[0] - a[0]) * q / n, y = a[1] + (b[1] - a[1]) * q / n, at = a[2] + L * q / n, wet = rlEdge(R, x, y) < 0.35, high = a[3] - rlAt(R, R.h, x, y) > 2.6 * RA_UP; if (!wet && !high) continue; const z = spans[spans.length - 1]; if (z && at - 1.3 < z[1]) z[1] = at + 1.3; else spans.push([at - 1.3, at + 1.3]); }
      }
      for (const z of spans) P.forEach((p, i) => { const up = rlSmooth(12, 1, Math.max(z[0] - p[2], p[2] - z[1])) * (1 - roads.reduce((m, r) => Math.max(m, r[0] > z[0] && r[0] < z[1] ? 0 : rlSmooth(6, 3, Math.abs(p[2] - r[0]))), 0)) * (single ? rlSmooth(0.5, 5, p[2]) : 1); if (up) p[3] = Math.max(p[3], low[i] + 1.15 * RA_UP * up); }); // and it rises to its bridges
      const trains = [], long = s < 170 ? s : s / Math.floor(s / 170); // one to a long stretch
      if (!single && s > 80) for (let k = 0; k * long < s - 1; k++) { const h = (n) => rlHash(Math.round(P[0][0]) + k, Math.round(P[0][1]), n), at = (k + 0.25 + 0.5 * h(131)) * long, i = P.findIndex(p => p[2] >= at); trains.push({ at, way: h(132) < 0.5 ? 1 : -1, cars: 4 + (4 * h(133) | 0), x: P[i][0], y: P[i][1], ux: P[i + 1][0] - P[i][0], uy: P[i + 1][1] - P[i][1] }); }
      P.forEach((p, i) => { p.wide = (single ? 0.42 : RA_BED) + (spans.some(z => p[2] > z[0] - 2 && p[2] < z[1] + 2) ? 0.65 : 0.2); for (let k = -2; k <= 2; k++) if (P[i + k]) p.wide = Math.max(p.wide, Math.min(5.8, RA_BED + 0.2 + 1.3 * Math.abs(p[3] - low[i + k]) / RA_UP)); p.span = spans.find(z => p[2] > z[0] - 5 && p[2] < z[1] + 5); p.road = roads.find(z => Math.abs(z[0] - p[2]) < z[1] + 1.5); p.train = trains.find(z => Math.abs(z.at - p[2]) < 22); });
      return { P, live: l.live, bins: rlBins([P], 5.8), spans, roads, trains, single, long: s };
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
      R.halts.key = key; return R.halts.now = R.sites.flatMap((S, j) => { const l = S.works && S.town && R.siding(j); return l ? [l.built] : []; });
    }

    // the ground at a stop, along its track and to each side of it: `open` where no house, road, water, other track or road from a station (`lanes`) takes it
    function raStand(R, h, own, rails, grown, lanes = []) {
      const F = R.fields, P = own.pts, p = P[h.k], n = P[h.k + 1], S = R.sites[h.j], near = P.slice(Math.max(0, h.k - 14), h.k + 15); let s = 0;
      const Q = near.map((q, i) => [q[0], q[1], s += i ? Math.hypot(q[0] - near[i - 1][0], q[1] - near[i - 1][1]) : 0, 0]), s0 = Q[Math.min(h.k, 14)][2]; Q.forEach(q => { q[2] -= s0; });
      const spot = (u, v) => { const i = Q.findIndex((q, i) => i && q[2] >= u); if (i < 0 || u < Q[0][2]) return null; const a = Q[i - 1], b = Q[i], L = b[2] - a[2], t = (u - a[2]) / L; return [a[0] + (b[0] - a[0]) * t - (b[1] - a[1]) / L * v, a[1] + (b[1] - a[1]) * t + (b[0] - a[0]) / L * v]; };
      const beside = rails.filter(l => l !== own).map(l => l.pts).concat(lanes).flatMap(P => P.filter(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 24));
      const open = (u0, u1, v0, v1, z) => { for (let u = u0; u <= u1; u += 1) for (let v = v0; v <= v1; v += 0.7) { const q = spot(u, v * z); if (!q || R.toWater[raCell(R, ...q)] < 1.5 || rlEdge(R, ...q) < 0.7 || rlAt(R, F.road, ...q) < 1.7 || rlTown(R, F, grown, ...q) || beside.some(p => Math.abs(p[0] - q[0]) < 2.2 && Math.abs(p[1] - q[1]) < 2.2)) return false; } return true; };
      return { segs: Q.slice(1).map((q, i) => [Q[i], q]), size: Math.max(0.8, Math.min(1.25, 0.7 + 0.014 * S.peak)), town: (n[0] - p[0]) * (S.y - p[1]) - (n[1] - p[1]) * (S.x - p[0]) > 0 ? 1 : -1, spot, open };
    }
    // What stands at each stop: the side of the line its house is on (settled with its road), and where its goods yard
    // lies, both on ground no house, road or water ever takes. No yard where there is no such ground.
    function raHalts(R) {
      raLines(R); if (!R.halts || R.halts.sited) return R.halts || []; R.halts.sited = true;
      const grown = R.sites.map(S => ({ ...S, town: S.peak })), lanes = R.halts.map(h => h.lane);
      for (const h of R.halts) {
        const { segs, size, town, spot, open } = raStand(R, h, h.line, R.rails, grown, lanes); h.segs = segs; h.size = size; h.live = [h.k > 14 || h.line.live[0], h.k + 15 < h.line.pts.length || h.line.live[1]];
        h.yard = null; for (const z of [-town, town]) for (const w of [1, -1]) if (!h.yard && !R.halts.some(o => o !== h && spot(12 * w, 3 * z) && (Math.hypot(o.x - spot(12 * w, 3 * z)[0], o.y - spot(12 * w, 3 * z)[1]) < 14 || o.yard && Math.hypot(o.yard.x - spot(12 * w, 3 * z)[0], o.yard.y - spot(12 * w, 3 * z)[1]) < 18)) && open(w > 0 ? 6.5 : -18, w > 0 ? 18 : -6.5, 1.4, 5, z)) { const m = spot(12 * w, 3 * z); h.yard = { side: z, way: w, x: m[0], y: m[1] }; }
      }
      return R.halts;
    }

    // Close up: a bed of ballast with two tracks on it, sleepers and rails when there is room
    // for them, and one dark line with a pale edge when there is not. It cuts through rises and
    // is banked over hollows, and takes deep ones, and all water, on arches.
    function* raPaint(B, R, F, sites) {
      if (!R.ways || !raLines(R).length) return; const { px, x0, y0, PW, PH, put, box, rgb, cover } = B, { noise } = R, x1 = x0 + PW * px, y1 = y0 + PH * px, fine = 1 - rlSmooth(0.07, 0.12, px), line = rlSmooth(0.14, 0.2, px), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
      const DARK = [74, 68, 70], STONE = [216, 204, 178], tint = (k, C, a) => { if (cover[k] > 0.5) for (let c = 0; c < 3; c++) rgb[k * 3 + c] += (C[c] - rgb[k * 3 + c]) * a; else put(k, C, a, B.up[k]); };
      const rail = (d, s, C) => { // one track, `d` off its middle: the colour there, or the ground's own
        d = Math.abs(d); if (fine > 0 && d < 0.23) { const steel = Math.abs(d - 0.135) < Math.max(0.024, 0.5 * px); C = mix(C, steel ? [92, 94, 102] : (s / 0.3 % 1 + 1) % 1 < 0.5 ? [120, 98, 82] : C, fine); }
        return fine < 1 && d < 0.16 ? mix(C, [108, 98, 96], 1 - fine) : C;
      };
      const paved = (x, y) => { // the surface of the road that lies here, which a crossing keeps
        for (const [a, b] of rdNet(R).bins.get(Math.floor(y / 8) * 4096 + Math.floor(x / 8)) || []) { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); if (Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy) < [0.62, 0.42, 0.25][a[3]]) return [[228, 219, 198], [212, 199, 168], [172, 146, 108]][a[3]]; }
        return null;
      };
      const halts = raHalts(R), main = (x, y) => raTrack(R).some(t => { const q = t.bins.get(Math.floor(y / 8) * 4096 + Math.floor(x / 8)); return q && Math.abs(raBy(q, x, y)[0]) < Math.max(RA_BED, 2.6 * px * line); });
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
      for (const t of [...raTrack(R)].reverse().concat(raSidings(R))) { const bed = t.single ? 0.42 : RA_BED, mid = t.single ? 0 : 0.33; yield;
        for (let j = Math.floor(y0 / 8); j <= y1 / 8; j++) for (let i = Math.floor(x0 / 8); i <= x1 / 8; i++) { const segs = t.bins.get(j * 4096 + i); if (!segs) continue;
          raOver(B, segs, i * 8, j * 8, i * 8 + 8, j * 8 + 8, segs.reduce((m, [a]) => Math.max(m, a.wide), 3.2 * px), (k, x, y, v, s, z, p) => {
            if (s <= 0 && t.live[0] || s >= t.long && t.live[1]) return; // no buffers where the track goes on
            const d = Math.abs(v); if (d > p.wide + 1.5 && d > 3.2 * px || t.single && s < 24 && main(x, y)) return; const D = Math.max(-3, Math.min(4, (z - rlAt(R, R.h, x, y)) / RA_UP)), span = p.span && s > p.span[0] && s < p.span[1] && p.span, road = p.road && !span && paved(x, y);
            const high = span ? Math.max(D, 0.95) : 0;
            if (span) { const n = Math.max(1, Math.round((span[1] - span[0]) / 1.7)), f = (s - span[0]) / (span[1] - span[0]) * n, pier = Math.abs(f - Math.round(f)) * (span[1] - span[0]) / n; // arches, on piers that breast the stream
              if (d > bed && d < bed + 0.17) return put(k, STONE, 1, high + 0.25);
              if (d > bed) { if (pier < 0.3 && d < bed + 0.6 - pier) put(k, [194, 182, 156], 1, 0.6 * high); return; } }
            const low = p.span ? 0.4 + 0.6 * rlSmooth(5, 0, Math.max(p.span[0] - s, s - p.span[1])) : 0.4, up = span ? high : low * (Math.abs(D) < 0.12 ? 0 : D - 0.12 * Math.sign(D)), // banks are drawn lower than they are, or their shade is a hole in the ground
              rim = Math.max(bed, 2.6 * px * line) - d, edge = span || rim > 0.05 + 0.5 * px || rim < -0.05 - 0.5 * px ? rim : rim + 0.05 * noise(x * 3, y * 3);
            if (edge > -0.5 * px) { const g = fine && 9 * fine * noise(x * 7, y * 7); let C = [178 + 36 * line + g, 168 + 36 * line + g, 150 + 30 * line + g];
              if (road) C = road; C = rail(d - mid, road ? 0.2 : s, C); if (line) { const gap = Math.max(1.4, 7.5 * px); C = mix(C, d < Math.max(0.34, 0.95 * px) || (s % gap) / px < 1.4 ? DARK : C, line); } put(k, C, Math.min(1, edge / px + 0.5), up); }
            else if (!road && !span && Math.abs(D) > 0.25) { // grass grows on the banks; they round off where the arches begin
              const g = 0.25 * noise(x * 0.8, y * 0.8), end = p.span ? rlSmooth(0, 3.2, Math.max(p.span[0] - s, s - p.span[1]) + 0.4 - 0.25 * (d - bed)) : 1, b = Math.abs(D) * end - (d - bed + g) / 1.2;
              if (b > 0.03 && !paved(x, y)) put(k, D > 0 ? [168, 172, 128] : [186, 174, 138], Math.min(0.42, 0.7 * b), D > 0 ? low * b : -low * b); }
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
          if (s <= h.segs[0][0][2] && h.live[0] || s >= h.segs[h.segs.length - 1][1][2] && h.live[1]) return; // another line goes on from here
          if (u < 5.6 && w > RA_BED && w < 1.4) return put(k, w < RA_BED + 0.1 ? [246, 238, 220] : [220, 206, 178], 1, 0.3);
          if (!h.side || v < 1.4) return; const a = Math.abs(v - 2.45);
          if (u < 2.7 && a < (u > 1.95 ? 0.85 : 0.65)) return put(k, u > 1.95 ? a < 0.12 || Math.abs(u - 2.32) < 0.05 ? [150, 190, 180] : [92, 160, 152] : a < 0.06 ? [176, 180, 186] : [134, 142, 152], 1, u > 1.95 ? 1.9 - Math.max(a, 2 * Math.abs(u - 2.32)) : 1.45 - 0.7 * a);
          if (u < 3 && v < 4.4 - 0.12 * u * u && cover[k] < 0.9) put(k, [232, 220, 194], 0.92); });
        if (h.side) { const [a, b] = h.segs.find(q => q[1][2] > 0), l = Math.hypot(b[0] - a[0], b[1] - a[1]), X = h.x - (b[1] - a[1]) / l * h.side * 2.5, Y = h.y + (b[0] - a[0]) / l * h.side * 2.5; B.disc(X, Y, 0.62, (k) => put(k, [236, 226, 200], 1, 2)); B.dome(X, Y, 0.42, [206, 168, 88], 2.2); }
      }
    }
    // how far a point is outside the ground kept clear of trees; below 0 is on it.
    // `ever`: counting every station, yard and siding of any year, not only this one's
    function raClear(R, x, y, ever) {
      if (!R.halts && !raLines(R).length || !R.halts.length) return 9; const c = raCell(R, x, y);
      if (!R.railNear) { const N = R.railNear = new Uint8Array(R.h.length), mark = (X, Y, r) => { for (let v = -r; v <= r; v += R.cell) for (let u = -r; u <= r; u += R.cell) N[raCell(R, X + u, Y + v)] = 1; }; for (const t of raTrack(R)) t.P.forEach(p => mark(p[0], p[1], 4)); for (const h of R.halts) { mark(h.x, h.y, 8); if (h.yard) mark(h.yard.x, h.yard.y, 10); } }
      const rows = ever ? R.halts.sidings || [] : raSidings(R); if (!R.railNear[c] && !rows.length) return 9;
      let e = 9; const at = Math.floor(y / 8) * 4096 + Math.floor(x / 8), near = (t, m) => { const q = t.bins.get(at); if (q) e = Math.min(e, Math.abs(raBy(q, x, y)[0]) - m); }; for (const t of rows) near(t, 1.4); if (!R.railNear[c]) return e; // most trees are nowhere near
      for (const t of raTrack(R)) near(t, 1.9);
      for (const h of R.halts) if (Math.abs(h.x - x) < 20 && Math.abs(h.y - y) < 20) { const S = R.sites[h.j]; if (S.town || ever) { e = Math.min(e, Math.hypot(h.x - x, h.y - y) - 6); if (h.yard && (ever || S.works || S.port)) e = Math.min(e, Math.hypot(h.yard.x - x, h.yard.y - y) - 7.5); } }
      return e;
    }

// ---- Rails API -------------------------------------------------------------
export { raLines, raLay, raKey, raDraw, raInk, raPaint, raClear, raTrack, raSidings };
