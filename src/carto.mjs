// Hinterland: the cartographer's toolkit. PREVIEW-ONLY geometry, pure (no DOM).
// Organic borders, routed roads, smooth rivers, the symbol set, label placement.
// Exports keep the engine's exact polygons; only the drawing passes through here.
// Coordinates are DISPLAY space (x right, y DOWN) unless a name says otherwise.

    // ---- Carto body ---------------------------------------------------------
    const ctHash = (a, b, c) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return (s - Math.floor(s)) * 2 - 1; };
    const ctD = (pts, closed) => pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + "," + p[1].toFixed(1)).join("") + (closed ? "Z" : "");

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
      return { rings: loops.map((rg, id) => {
        const at = Math.max(0, rg.findIndex(ends)), walk = [...rg.slice(at), ...rg.slice(0, at), rg[at]], lines = [];
        for (let i = 0; i + 1 < walk.length;) {
          let j = i + 1; while (j < walk.length - 1 && !ends(walk[j])) j++;
          const pts = walk.slice(i, j + 1), name = (q) => key(q[0]) + "|" + key(q[1]) + "|" + key(q[q.length - 1]), back = pts.slice().reverse(), other = edges.get(name(back));
          if (other) { other.regions.push(id); lines.push(back.reverse()); } else { edges.set(name(pts), { pts, regions: [id], rim: pts.every(rim) }); lines.push(pts); }
          i = j;
        }
        return lines;
      }), edges: [...edges.values()] };
    }

    // Roads take the ground as they find it: least-cost over slope, shy of water,
    // and cheaper along ground another road already broke, so they bundle.
    function ctRouter(R, WX, WY, riverPts) {
      const C = 8, W = Math.round(WX / C), H = Math.round(WY / C), N = W * H, base = new Float32Array(N);
      const hAt = (x, y) => R.h[Math.min(R.H - 1, (y * C / R.cell) | 0) * R.W + Math.min(R.W - 1, (x * C / R.cell) | 0)];
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x, q = Math.min(R.H - 1, ((y + 0.5) * C / R.cell) | 0) * R.W + Math.min(R.W - 1, ((x + 0.5) * C / R.cell) | 0);
        base[i] = 1 + 0.25 * Math.abs(ctHash(x, y, 9)) + (R.water[q] ? 45 : 0) + (R.toWater[q] < 5 ? 1.5 : 0) + 2.5 * R.h[q];
      }
      for (const p of riverPts) { const x = (p[0] / C) | 0, y = (p[1] / C) | 0; if (x >= 0 && y >= 0 && x < W && y < H) base[y * W + x] = Math.max(base[y * W + x], 5); }
      const worn = new Uint8Array(N), g = new Float32Array(N), from = new Int32Array(N);
      return (a, b) => {
        const s = Math.min(H - 1, (a[1] / C) | 0) * W + Math.min(W - 1, (a[0] / C) | 0), t = Math.min(H - 1, (b[1] / C) | 0) * W + Math.min(W - 1, (b[0] / C) | 0);
        if (s === t) return [a, b];
        g.fill(Infinity); from.fill(-1); g[s] = 0;
        const tx = t % W, ty = (t / W) | 0, heap = [[0, s]];
        const push = (n) => { let i = heap.push(n) - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= n[0]) break; heap[i] = heap[p]; i = p; } heap[i] = n; };
        const pop = () => { const top = heap[0], n = heap.pop(); if (heap.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= n[0]) break; heap[i] = heap[c]; i = c; } heap[i] = n; } return top; };
        while (heap.length) {
          const [, i] = pop(); if (i === t) break;
          const x = i % W, y = (i / W) | 0, hi = hAt(x, y);
          for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
            const m = Math.abs(dx) + Math.abs(dy); if (!m || (m === 2 && (!dx || !dy)) || m === 4) continue; // 16 headings
            const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
            const j = ny * W + nx, L = Math.hypot(dx, dy), climb = Math.abs(hAt(nx, ny) - hi) / L;
            const c = g[i] + L * (base[j] + 60 * climb) * (worn[j] ? 0.62 : 1);
            if (c < g[j]) { g[j] = c; from[j] = i; push([c + 0.62 * Math.hypot(nx - tx, ny - ty), j]); }
          }
        }
        const path = [];
        for (let i = t; i >= 0; i = from[i]) { path.push([(i % W + 0.5) * C, (((i / W) | 0) + 0.5) * C]); worn[i] = 1; if (i === s) break; }
        path.reverse(); path[0] = a; path[path.length - 1] = b;
        return ctSmooth(path.filter((_, i) => i % 2 === 0 || i === path.length - 1), 2, false);
      };
    }

    // The exported traces, eased into curves. A tributary ends ON the river it joins.
    function ctRivers(rivers) {
      const ease = (p) => p.map((q, i) => i && i < p.length - 1 ? [(p[i - 1][0] + 2 * q[0] + p[i + 1][0]) / 4, (p[i - 1][1] + 2 * q[1] + p[i + 1][1]) / 4] : q);
      // the engine's courses step cell to cell: ease the steps out, then let the water
      // wander again at a river's own scale (two wavelengths, pinned at both ends)
      const wander = (p, i) => {
        const L = ctLen(p); if (L < 60) return p;
        const n = Math.ceil(L / 9), a = i * 2.4, q = [];
        const full = []; { let k = 1, s0 = 0; for (let j = 0; j <= n; j++) { const s = L * j / n; let d = Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]);
          while (k < p.length - 1 && s0 + d < s) { s0 += d; k++; d = Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]); }
          const t = d ? Math.min(1, (s - s0) / d) : 0; full.push([p[k - 1][0] + (p[k][0] - p[k - 1][0]) * t, p[k - 1][1] + (p[k][1] - p[k - 1][1]) * t]); } }
        for (let j = 0; j <= n; j++) {
          const u0 = full[Math.max(0, j - 1)], u1 = full[Math.min(n, j + 1)], l = Math.hypot(u1[0] - u0[0], u1[1] - u0[1]) || 1, s = L * j / n;
          const w = Math.min(1, j / 6, (n - j) / 6) * (4.6 * Math.sin(s / 17 + a + 1.7 * Math.sin(s / 61 + a)) + 2.2 * Math.sin(s / 7.3 + 2 * a));
          q.push([full[j][0] - (u1[1] - u0[1]) / l * w, full[j][1] + (u1[0] - u0[0]) / l * w]);
        }
        return q;
      };
      const out = rivers.map((rv, i) => ctSmooth(wander(ease(ease(ctSmooth(ease(rv.pts), 1, false))), i), 2, false));
      rivers.forEach((rv, i) => {
        const P = rv.into !== undefined && rv.into !== null && out[rv.into]; if (!P || rv.into === i) return;
        const e = out[i][out[i].length - 1]; let b = null, bd = 60;
        for (const p of P) { const d = Math.hypot(p[0] - e[0], p[1] - e[1]); if (d < bd) { bd = d; b = p; } }
        if (b) out[i].push(b);
      });
      return out;
    }

    // a stretch of a line, as an evenly spaced polyline that reads left to right
    function ctStretch(pts, from, to) {
      const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      const total = cum[cum.length - 1], at = (s) => {
        let k = 1; while (k < cum.length - 1 && cum[k] < s) k++;
        const t = (s - cum[k - 1]) / ((cum[k] - cum[k - 1]) || 1);
        return [pts[k - 1][0] + (pts[k][0] - pts[k - 1][0]) * t, pts[k - 1][1] + (pts[k][1] - pts[k - 1][1]) * t];
      };
      if (to > total || from < 0) return null;
      const n = 9, out = []; for (let i = 0; i <= n; i++) out.push(at(from + (to - from) * i / n));
      return out[n][0] < out[0][0] ? out.reverse() : out;
    }
    const ctLen = (pts) => { let s = 0; for (let i = 1; i < pts.length; i++) s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return s; };

    // Label placement: every mark and every word reserves its box; a name that
    // cannot find clear ground is left off rather than stacked on another.
    // `view` is the part of the map on screen: a name sits wholly inside it or wholly
    // out, never cut by the frame. `within` asks one call for a seat inside only.
    function ctPlacer(bounds, view) {
      const boxes = [], outside = (b) => b[0] >= view[2] || b[2] <= view[0] || b[1] >= view[3] || b[3] <= view[1];
      const cut = (bs) => view && !bs.every(outside) && bs.some(b => b[0] < view[0] || b[1] < view[1] || b[2] > view[2] || b[3] > view[3]);
      const hit = (b, F) => b[0] < F[0] || b[1] < F[1] || b[2] > F[2] || b[3] > F[3] ||
        boxes.some(o => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]);
      return {
        reserve: (x0, y0, x1, y1) => boxes.push([x0, y0, x1, y1]),
        // a point label: right of the mark first, then the other conventional seats
        point: (x, y, r, w, h, below, within) => {
          const g = r + h * 0.22, m = h * 0.32, t = h + (below || 0);
          const seats = [[x + g, y + m, "start"], [x - g, y + m, "end"], [x, y - g - h * 0.1, "middle"], [x, y + g + h * 0.72, "middle"],
            [x + g * 0.8, y - g * 0.6, "start"], [x + g * 0.8, y + g * 0.6 + h * 0.6, "start"], [x - g * 0.8, y - g * 0.6, "end"], [x - g * 0.8, y + g * 0.6 + h * 0.6, "end"]];
          for (const [sx, sy, anchor] of seats) {
            const x0 = anchor === "start" ? sx : anchor === "end" ? sx - w : sx - w / 2;
            const b = [x0, sy - h * 0.78, x0 + w, sy - h * 0.78 + t];
            if (!hit(b, within || bounds) && !cut([b])) { boxes.push(b); return { x: sx, y: sy, anchor }; }
          }
          return null;
        },
        // a line label: slide along until the whole run is clear and nearly straight
        along: (pts, w, h, straight, within) => {
          const L = ctLen(pts); if (L < w * 1.04) return null;
          const tries = [0.5, 0.45, 0.55, 0.4, 0.6, 0.35, 0.65, 0.3, 0.7, 0.25, 0.75, 0.2, 0.8, 0.15, 0.85, 0.1, 0.9];
          // a close view holds a short piece of a long line, so look for it in finer steps
          if (within) for (let c = 0.025; c < 1; c += 0.025) tries.push(c);
          for (const c of tries) {
            const s = ctStretch(pts, L * c - w / 2, L * c + w / 2); if (!s) continue;
            const chord = Math.hypot(s[9][0] - s[0][0], s[9][1] - s[0][1]); if (chord < w * (straight || 0.95)) continue;
            const bs = s.map(p => [p[0] - h * 0.5, p[1] - h * 1.1, p[0] + h * 0.5, p[1] + h * 0.3]);
            if (bs.some(b => hit(b, within || bounds)) || cut(bs)) continue;
            boxes.push(...bs); return s;
          }
          return null;
        }
      };
    }

    // The symbol set, drawn at ~11 screen px about the origin. `c` is the ink.
    const ctInk = "#22303a";
    const CT_SYM = {
      port: `<circle cy="-4.4" r="1.5" fill="none"/><path d="M0,-2.9V5M-2.6,-1.1H2.6M-4.6,1.4C-4.2,4 -2,5 0,5C2,5 4.2,4 4.6,1.4" fill="none"/>`,
      refinery: `<path d="M-5,4.6V-0.6L-1.7,1.4V-0.6L1.6,1.4V-5H4.2V4.6Z" stroke="none" fill="currentColor"/>`,
      gar: `<path d="M-4.2,4.4V-4H-2V-2.4H-1.1V-4H1.1V-2.4H2V-4H4.2V4.4Z" stroke="none" fill="currentColor"/>`,
      tower: `<path d="M-2.6,5L-2,-2H-3V-5.4H-1.4V-4.2H-0.7V-5.4H0.7V-4.2H1.4V-5.4H3V-2H2L2.6,5Z" stroke="none" fill="currentColor"/>`,
      ruin: `<path d="M0,-3.6a1.35,1.35 0 1 0 .01,0ZM-3.2,1.2a1.35,1.35 0 1 0 .01,0ZM3.2,1.2a1.35,1.35 0 1 0 .01,0Z" stroke="none" fill="currentColor"/>`,
      deadhold: `<path d="M-3,-3L3,3M3,-3L-3,3" fill="none"/>`,
      pass: `<path d="M-4.4,-4.4C-1.4,-2 -1.4,2 -4.4,4.4M4.4,-4.4C1.4,-2 1.4,2 4.4,4.4" fill="none"/>`,
      bridge: `<path d="M-5,-2H5M-5,2H5M-5,-2L-6.4,-3.6M5,-2L6.4,-3.6M-5,2L-6.4,3.6M5,2L6.4,3.6" fill="none"/>`,
      peak: `<path d="M0,-4L3.7,2.8H-3.7Z" stroke="none" fill="currentColor"/>`,
      sanct: `<path d="M0,-5V5M-3.4,-1.6H3.4" fill="none" stroke-width="1.8"/>`,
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
      keep: `<path d="M-4.4,4.6V-4.4H-2.4V-2.8H-1V-4.4H1V-2.8H2.4V-4.4H4.4V4.6H1.3V1.6A1.3,1.3 0 0 0 -1.3,1.6V4.6Z" stroke="none" fill="currentColor"/>`,
      library: `<path d="M0,-2.8C-1.6,-4 -3.4,-4 -5,-3.6V3.4C-3.4,3 -1.6,3 0,4.2C1.6,3 3.4,3 5,3.4V-3.6C3.4,-4 1.6,-4 0,-2.8ZM0,-2.8V4.2" fill="none"/>`,
      guildhall: `<path d="M-4.6,-3.6H2.4V-0.8H-4.6ZM-1.9,-0.8V5H-0.3V-0.8Z" stroke="none" fill="currentColor"/>`,
      market: `<path d="M-4.6,-4H4.6L5.2,-1H-5.2Z" stroke="none" fill="currentColor"/><path d="M-4,-1V4.4H4V-1" fill="none"/>`
    };
    // one mark: a paper keyline under the ink instead of a white halo around a letter
    function ctSymbol(name, cls, x, y, scale, color, rot, extra) {
      const body = CT_SYM[name];
      return `<g class="${cls}" transform="translate(${x.toFixed(1)},${y.toFixed(1)}) scale(${scale.toFixed(3)})${rot ? ` rotate(${rot.toFixed(0)})` : ""}" color="${color}" stroke-linecap="round" stroke-linejoin="round">` +
        `<g class="key" stroke="#fff" stroke-width="3.4" opacity="0.8" color="#fff">${body.replace(/stroke="none"/g, "")}</g>` +
        `<g stroke="currentColor" stroke-width="1.2">${body}</g>${extra || ""}</g>`;
    }

// ---- Carto API -------------------------------------------------------------
export { ctCurve, ctHash, ctD, ctSmooth, ctBorders, ctRouter, ctRivers, ctStretch, ctLen, ctPlacer, ctSymbol, CT_SYM, ctInk };
