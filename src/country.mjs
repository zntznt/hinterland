// Hinterland: open country. PREVIEW-ONLY drawing, pure (no DOM). Display coordinates.
// What covers the ground close up where there is no tree, crop, town, rock, sand or water.

import { rlSmooth, rlHash } from './relief.mjs';

    // ---- Country body -------------------------------------------------------
    // What lies open at each cell of R, worked out once: how far it is desert, moor and marsh,
    // how far it is open at all, how steep it is, and three slow noises: lie of the grass,
    // water in the marsh, dry streams in the desert.
    const CN_N = 8;
    function cnOpen(R, F) {
      const { W, H, cell, noise } = R, O = F.open = new Float32Array(W * H * CN_N), k = F.cw / W;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const c = y * W + x, u = Math.max(0, Math.min(F.cw - 1.001, (x + 0.5) * k - 0.5)), v = Math.max(0, Math.min(F.ch - 1.001, (y + 0.5) * k - 0.5)), i = (v | 0) * F.cw + (u | 0), a = u % 1, b = v % 1, o = c * CN_N, X = (x + 0.5) * cell, Y = (y + 0.5) * cell;
        const of = (f) => (f[i] * (1 - a) + f[i + 1] * a) * (1 - b) + (f[i + F.cw] * (1 - a) + f[i + F.cw + 1] * a) * b;
        const moor = of(F.kind[1]), marsh = of(F.kind[2]), wood = of(F.bio[3]), steep = Math.hypot(F.gx[c], F.gy[c]);
        O[o] = of(F.kind[0]) * (1 - marsh) * (1 - moor) * (1 - wood); O[o + 1] = moor * (1 - marsh); O[o + 2] = marsh;
        O[o + 3] = (1 - rlSmooth(0.24, 0.46, R.h[c])) * (1 - 0.55 * wood) * (1 - 0.6 * rlSmooth(0.5, 1, steep)); O[o + 4] = steep;
        O[o + 5] = noise(X * 0.06 + 31, Y * 0.06); O[o + 6] = noise(X * 0.05, Y * 0.05 + 90); O[o + 7] = noise(X * 0.022, Y * 0.022 + 130);
      }
      // noise is dear and this is asked of every pixel: a sheet of it that repeats every 64, and
      // the light on the same sheet, from the north-west
      const n = 512, wave = F.wave = new Float32Array(n * n), lump = F.lump = new Float32Array(n * n);
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = i / 8, y = j / 8, a = rlSmooth(56, 64, x), b = rlSmooth(56, 64, y), row = (y) => noise(x, y) * (1 - a) + (a && noise(x - 64, y) * a); wave[j * n + i] = row(y) * (1 - b) + (b && row(y - 64) * b); }
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) lump[j * n + i] = wave[j * n + i] - wave[j * n + (i + 2 & 511)];
      F.rare = Array.from({ length: Math.ceil(W * cell / CN_D) * Math.ceil(H * cell / CN_D) }, (_, k) => { const w = Math.ceil(W * cell / CN_D); return cnRare(R, F, k % w, k / w | 0); });
      return O;
    }
    const cnFrac = (v) => v - Math.floor(v); // much quicker than % 1
    const cnSwell = (v) => { v = 2 * cnFrac(v * 0.15915) - 1; return 4 * v * (1 - Math.abs(v)); }; // near enough a sine
    const cnWave = (T, x, y) => {
      x *= 8; y *= 8; const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, u = i & 511, v = i + 1 & 511, p = (j & 511) << 9, q = (j + 1 & 511) << 9;
      return (T[p + u] * (1 - a) + T[p + v] * a) * (1 - b) + (T[q + u] * (1 - a) + T[q + v] * a) * b;
    };
    // Something that stands here and there on the open ground, at most one to a square of 40:
    // a flock at grass, a dry-stone fold, or a peat cutting on the moor.
    const CN_D = 40;
    function cnRare(R, F, i, j) {
      const x = (i + 0.35 + 0.3 * rlHash(i, j, 141)) * CN_D, y = (j + 0.35 + 0.3 * rlHash(i, j, 142)) * CN_D, X = x / R.cell | 0, Y = y / R.cell | 0, c = Y * R.W + X, h = rlHash(i, j, 143); let q = null;
      if (X < R.W && Y < R.H && !R.water[c] && F.road[c] > 9 && F.bank[c] > 9 && F.eff[c] > 40) {
        const farm = F.farm[Math.min(F.ch - 1, y * F.cw / (R.W * R.cell) | 0) * F.cw + (x * F.cw / (R.W * R.cell) | 0)], o = c * CN_N, O = F.open;
        const kind = O[o + 3] < 0.5 || O[o + 4] > 0.6 || O[o + 2] > 0.3 ? null : O[o + 1] > 0.6 ? h < 0.3 && O[o + 4] < 0.3 && "peat" : O[o] > 0.5 ? null : farm > 0.03 && (h < 0.4 ? "flock" : h < 0.6 && "fold");
        const a = Math.atan2(F.gx[c], -F.gy[c]); if (kind) q = { kind, x, y, ca: Math.cos(a), sa: Math.sin(a) };
      }
      return q;
    }
    // The ground at a point, `px` world units to a pixel: [red, green, blue to add, light to add],
    // or null. `c0` is its cell in R and the fine fields of F, `e` its height, 0 to 1.
    // The answer is one array, written over by the next call.
    // A row is painted from left to right, so what a cell gives along it is kept to the cell's end.
    const _marks = [0, 1].map(() => ({ col: 0.5, row: 0, h: 0.5, h2: 0.5, rad: 0.5, x: 0.5, y: 0.5 })), _cn = new Float64Array(CN_N), _by = new Float64Array(CN_N), _at = new Float64Array(5).fill(-1), _out = new Float64Array(4); // _at: row, cell, px and how far in the two finer sizes are
    let _open = null;
    function cnGround(R, F, sites, x, y, px, c0, e) {
      const O = F.open || cnOpen(R, F), W = R.W, n = F.wave, u = Math.max(0, Math.min(W - 1.001, x / R.cell - 0.5)), i = u | 0, a = u - i, V = _cn, D = _by, M = _at;
      if (i !== M[1] || y !== M[0] || O !== _open) {
        const v = Math.max(0, Math.min(R.H - 1.001, y / R.cell - 0.5)), j = v | 0, b = v - j, p = (j * W + i) * CN_N, q = p + W * CN_N; M[1] = i; M[0] = y; _open = O;
        for (let k = 0; k < CN_N; k++) { V[k] = O[p + k] * (1 - b) + O[q + k] * b; D[k] = O[p + CN_N + k] * (1 - b) + O[q + CN_N + k] * b - V[k]; }
      }
      const open = V[3] + a * D[3]; if (open < 0.03) return null;
      if (px !== M[2]) { M[2] = px; M[3] = 1 - rlSmooth(0.2, 0.42, px); M[4] = 1 - rlSmooth(0.08, 0.17, px); }
      const big = V[5] + a * D[5], mid = cnWave(n, x * 0.31, y * 0.31 + 17), rag = 0.2 * mid + 0.12 * big, steep = V[4] + a * D[4], ax = R.wind[0], ay = R.wind[1], along = x * ax + y * ay, over = y * ax - x * ay, near = M[3], close = M[4];
      const m0 = V[2] + a * D[2] + rag, d0 = V[0] + a * D[0] + rag, h0 = V[1] + a * D[1] + rag, marsh = m0 < 0.4 ? 0 : rlSmooth(0.4, 0.6, m0), dry = d0 < 0.4 ? 0 : rlSmooth(0.4, 0.6, d0) * (1 - marsh), moor = h0 < 0.4 ? 0 : rlSmooth(0.4, 0.6, h0) * (1 - marsh) * (1 - dry), grass = 1 - marsh - dry - moor;
      let r = 0, g = 0, l = 0, thick = 0.2, wet = 0; // red and green apart, and all three together
      // cushions of growth and the unevenness of short turf, lit from the north-west; long grass and sand have none
      const long = grass > 0.001 ? rlSmooth(-0.07, 0.13, big + 0.45 * mid) : 0, lump = near && 1 - dry - grass * long > 0.01 ? near * cnWave(F.lump, x * 0.96 + y * 0.67, y * 0.96 - x * 0.67) : 0; // turned, or the noise shows its grid
      if (grass > 0.001) { // grazed short, or left long and combed by the wind
        const comb = near && long ? near * cnWave(n, along * 0.2, over * 0.95 + 0.6 * mid) + close * cnWave(n, along * 0.55, over * 3 + 2 * mid) : 0;
        l += grass * (3.2 - 6.8 * long + 7.5 * long * comb + 9 * (1 - long) * lump); r += grass * (2.6 * long - 1.3); thick = 0.2 + 0.55 * long;
        const gap = 0.35 / Math.max(steep, 0.05), tread = steep < 0.17 || steep > 0.7 || mid < 0.6 * big + 0.1 ? 0 : near * rlSmooth(0.17, 0.28, steep) * (1 - rlSmooth(0.45, 0.7, steep)) * rlSmooth(0.1, 0.4, mid - 0.6 * big) * (1 - rlSmooth(0.14, 0.3, px / gap));
        if (tread) { const t = cnFrac(e / 0.0028); l += grass * tread * (t < 0.2 ? 6 : t < 0.45 ? -6 : 0.5); } // sheep tracks, level along the slope
      }
      if (moor > 0) { // heather in cushions with bleached grass between
        const h = cnWave(n, x * 0.42 + 60, y * 0.42) + 0.6 * big + 0.5 * mid, on = rlSmooth(-0.22, 0.32, h);
        l += moor * (3.5 - 7.5 * on + (4 + 22 * on) * lump); r += moor * (3.5 * on - 1.2); g -= moor * (4 * on - 1.8); thick = thick * (1 - moor) + moor * (0.12 + 0.6 * on);
      }
      if (marsh > 0) { // standing water in winding channels and pools, reeds along it
        const s = (V[6] + a * D[6]) + 0.07 * mid, d = Math.min(Math.abs(s) - 0.035, 0.44 - s), t = px * 0.05; wet = marsh * rlSmooth(0.012 + t, -0.012 - t, d);
        const reed = marsh * (1 - wet) * rlSmooth(0.13, 0.03, d + 0.05 * mid);
        l += marsh * 3 - 11 * reed + 5 * wet * mid; r += 4 * reed; if (reed > 0.05 && near) l += 9 * near * reed * cnWave(n, x * 2.8, y * 0.8); // reeds stand upright on the page
        thick = thick * (1 - marsh) + 0.25 * marsh + 0.75 * reed;
        l += marsh * (1 - wet) * 13 * lump;
      }
      if (dry > 0) { // sand in ripples across the wind, gravel flats, and the beds of streams that seldom run
        const s = (V[7] + a * D[7]) + 0.012 * mid, bed = rlSmooth(0.05, 0.03, Math.abs(s)), lip = rlSmooth(0.1, 0.05, Math.abs(s)) - bed, sand = rlSmooth(-0.2, 0.1, big + 0.25 * mid) * (1 - bed) * (1 - rlSmooth(0.3, 0.7, steep));
        const w = cnSwell(along * 2.3 + 5 * big + 1.6 * mid), f = close && sand ? close * cnSwell(along * 10 + 9 * big + 4 * mid + 1.5 * w) : 0;
        l += dry * (4 * bed - 6 * lip + sand * ((1 - rlSmooth(0.4, 0.65, px)) * 4 * (w - 0.4 * w * w + 0.2) + 2.2 * f) - 1.5 * (1 - sand) * (1 - bed)); thick = thick * (1 - dry) + dry * (0.45 * (1 - sand) + 0.03);
      }
      // tussocks, tufts, stones and reeds, at two sizes: each lit from the north-west, with its shadow
      for (let k = 0; k < 2; k++) {
        const seen = k ? close : near; if (!seen || thick < 0.02) break;
        const S = k ? 1.3 : 0.8, G = k ? 0.95 : 3.1, col = Math.floor((x * S + y * 0.6) / G), row = Math.floor((y * S - x * 0.6) / G), Q = _marks[k]; // a turned grid, or the rows would show
        if (Q.col !== col || Q.row !== row) { // where this square's one mark stands, clear of the square's sides
          const N = S * S + 0.36, h = rlHash(col, row, 151 + k), h2 = cnFrac(h * 9973), z = 0.12 + 0.12 * h2 * h2, m = 1.7 * z, U = (col + m + (1 - 2 * m) * cnFrac(h * 5531)) * G, V = (row + m + (1 - 2 * m) * cnFrac(h * 7919)) * G;
          Q.col = col; Q.row = row; Q.h = h; Q.h2 = h2; Q.rad = z * G / Math.sqrt(N); Q.x = (U * S - V * 0.6) / N; Q.y = (V * S + U * 0.6) / N;
        }
        const X = x - Q.x, Y = y - Q.y, rad = Q.rad, h2 = Q.h2, dd = X * X + Y * Y; if (dd > 3 * rad * rad || Q.h >= (k ? 1 : 0.5) * thick * rlSmooth(-0.45, 0.35, mid + 0.6 * big)) continue;
        const d = Math.sqrt(dd), blade = 0.3 - 0.18 * dry, edge = d > 1.2 * rad ? rad : rad * (1 - blade + blade * Math.cos((7 - 3 * dry) * Math.atan2(Y, X) + 40 * h2)), body = Math.max(0, Math.min(1, 0.5 + (edge - d) / Math.max(px, 0.2 * rad))) * seen * (1 - wet), cast = Math.max(0, Math.min(1, 0.5 + (0.85 * rad - Math.sqrt((X - 0.6 * rad) ** 2 + (Y - 0.6 * rad) ** 2)) / Math.max(px, 0.3 * rad))) * seen * (1 - wet) - body, lit = -(X + Y) / rad;
        l += body * (dry * 3 - 6 * (1 - dry) + 10 * lit); r += body * 3 * moor; g -= body * 3 * moor; if (cast > 0) l -= 11 * cast;
        if (moor > 0.5 && h2 > 0.75) { r += 12 * body; g += 12 * body; } // gorse in flower
      }
      const rare = near ? F.rare[(y / CN_D | 0) * Math.ceil(W * R.cell / CN_D) + (x / CN_D | 0)] : null;
      if (rare) {
        const X = x - rare.x, Y = y - rare.y, U = X * rare.ca + Y * rare.sa, V = Y * rare.ca - X * rare.sa;
        if (rare.kind === "flock") { // pale backs, all much of a size, loosely together
          const G = 1.05, m = Math.floor(U / G), k = Math.floor(V / G), h = rlHash(m, k, 161);
          if (h < 0.75 - Math.hypot(m / 6, k / 3.5)) { const A = (U / G - m - 0.3 - 0.4 * (h * 9931 % 1)) * G, B = (V / G - k - 0.3 - 0.4 * (h * 5779 % 1)) * G, soft = Math.max(px, 0.07), of = (w) => Math.max(0, Math.min(1, 0.5 + (0.2 - w) / soft)), body = of(Math.hypot(A, 1.5 * B)); l += near * (22 * body - 16 * (1 - body) * of(Math.hypot(U - (m + 0.3 + 0.4 * (h * 9931 % 1)) * G - 0.13 * (rare.ca + rare.sa), 1.5 * (B - 0.13 * (rare.ca - rare.sa))))); }
        } else if (rare.kind === "fold") { // a wall along the slope, and the pen built against it
          const w = V + 0.7 * big + 0.25 * mid, wall = (o) => { const a = Math.abs(w + o) , b = Math.abs(U - 2) < 1.9 ? Math.abs(w + o - 2.8) : 9, c = w + o > 0 && w + o < 2.8 ? Math.abs(Math.abs(U - 2 + o) - 1.9) : 9; return Math.max(0, Math.min(1, 0.5 + (0.13 - Math.min(Math.abs(U) < 13 ? a : 9, Math.abs(U - 2) < 0.5 ? 9 : b, c)) / Math.max(px, 0.08))); };
          const on = wall(0); r -= 5 * near * on; g -= 3 * near * on; l += near * (17 * on - 13 * (1 - on) * wall(-0.2 * Math.sign(rare.ca - rare.sa)));
        } else { // peat cut in trenches, the turves laid out to dry beside them
          const w = V + 0.35 * mid + 0.6 * lump, t = (w / 1.5 % 1 + 1) % 1, on = near * rlSmooth(0, 0.6, 5 - 1.5 * rlHash(Math.floor(w / 1.5), 3, 162) + mid - Math.abs(U)) * (Math.abs(w) < 3 ? 1 : 0);
          l += on * (t < 0.4 ? -13 + 4 * lump : t < 0.5 ? 8 : t < 0.8 && (U * 1.6 % 1 + 1) % 1 < 0.6 ? -4 : 2); r += on * (t < 0.4 ? 4 : 0);
        }
      }
      const out = _out; out[0] = open * (l + r - 10 * wet); out[1] = open * (l + g + wet); out[2] = open * (0.8 * l + 15 * wet - 1.5 * marsh); return out;
    }

// ---- Country API -----------------------------------------------------------
export { cnGround };
