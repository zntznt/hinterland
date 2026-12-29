// Running water on rising rock. Units: metres, years, cubic metres a year.
//
//   dh/dt = U - K (Q^theta S)^n + G (sediment arriving) / area
//
// Q is discharge (runoff summed over the land upstream), S the slope, U the rise of the rock.
// The two-sweep solver follows Hergarten 2020: erosion and deposition are linear in height once
// the steep-slope part, (Q^theta S)^(n-1), is taken from the step before. See research/22-relief.md.
export const STAND = Math.tan(32 * Math.PI / 180); // steepest ground that stands, about 32 degrees however fast it rises (Clarke and Burbank 2010; idea from Burbank and others 1996)
export const THETA = 0.45; // m/n, measured over the world's rivers (Ruetenik 2023)
const DX = [1, -1, 0, 0, 1, 1, -1, -1], DY = [0, 0, 1, -1, 1, -1, 1, -1];

// Points sit a little off the centres of their cells, so nothing runs straight along the grid.
export function scatter(nx, ny, dx) {
  const N = nx * ny, px = new Float64Array(N), py = new Float64Array(N), far = new Float32Array(N * 8);
  const r = (i, k) => { let t = Math.imul(i + 1, 374761393) + k * 668265263 | 0; t = Math.imul(t ^ t >>> 13, 1274126177); t ^= t >>> 16; t = Math.imul(t, 2246822519); return ((t ^ t >>> 13) >>> 0) / 4294967296 - .5; };
  for (let i = 0; i < N; i++) { px[i] = (i % nx + .5 + .76 * r(i, 1)) * dx; py[i] = ((i / nx | 0) + .5 + .76 * r(i, 2)) * dx; }
  for (let i = 0; i < N; i++) for (let k = 0; k < 8; k++) { const x = i % nx + DX[k], y = (i / nx | 0) + DY[k]; if (x < 0 || y < 0 || x >= nx || y >= ny) continue; const j = y * nx + x; far[i * 8 + k] = Math.hypot(px[i] - px[j], py[i] - py[j]); }
  return { px, py, far };
}

// Lets ground even out between neighbours, a row and then a column at a time, each solved exactly, so nothing is made or lost.
// tie(i, j): how strongly two neighbours pull level, 0 for not at all.
export function makeEven(nx, ny) {
  const A = new Float64Array(Math.max(nx, ny)), B = new Float64Array(Math.max(nx, ny));
  return (h, tie) => { for (const [n, m, a, b] of [[nx, ny, 1, nx], [ny, nx, nx, 1]]) for (let q = 0; q < m; q++) {
    let was = 0, any = false;
    for (let p = 0, i = q * b; p < n; p++, i += a) { const next = p + 1 < n ? tie(i, i + a) : 0, d = 1 + was + next + (p ? was * A[p - 1] : 0); A[p] = -next / d; B[p] = (h[i] + (p ? was * B[p - 1] : 0)) / d; was = next; if (next) any = true; }
    if (!any) continue; for (let p = n - 2; p >= 0; p--) B[p] -= A[p] * B[p + 1];
    for (let p = 0, i = q * b; p < n; p++, i += a) h[i] = B[p];
  } };
}

export function makeLem({ nx, ny, dx, n = 2.3, G = 1, far = scatter(nx, ny, dx).far, gate, bed, inflow }) {
  // inflow: rivers from beyond the grid, per cell: Q water, A land drained, P rock carried, m3 a year.
  // gate: cells at the edge where the ocean may enter. Low ground it cannot reach is a hollow, not sea.
  const N = nx * ny, s = dx * dx, wet = new Uint8Array(N), stack = new Int32Array(N);
  const F64 = () => new Float64Array(N);
  const fill = F64(), Q = F64(), A = F64(), len = F64(), steep = F64().fill(-1), sedIn = F64();
  const P = F64(), R = F64(), F = F64(), D = F64(), a0 = F64(), X = F64();
  const order = new Int32Array(N), down = new Int32Array(N), par = new Int32Array(N), heap = new Int32Array(N + 1), done = new Uint8Array(N);
  // bed(Q, A): depth of a river's channel. One that has built its bed up by that much leaves it for lower
  // ground (Jerolmack and Mohrig 2007), so a river laying down mud wanders over its plain.
  const built = new Float64Array(N); let hn = 0, count = 0, turn = 0;
  const luck = i => { let t = Math.imul(i + 1, 374761393) + Math.imul(turn, 668265263) | 0; t = Math.imul(t ^ t >>> 13, 1274126177); t ^= t >>> 16; t = Math.imul(t, 2246822519); return ((t ^ t >>> 13) >>> 0) / 4294967296; };
  const push = i => { let c = hn++; while (c) { const p = (c - 1) >> 1; if (fill[heap[p]] <= fill[i]) break; heap[c] = heap[p]; c = p; } heap[c] = i; };
  const pop = () => {
    const t = heap[0], i = heap[--hn]; let c = 0;
    for (;;) { let k = 2 * c + 1; if (k >= hn) break; if (k + 1 < hn && fill[heap[k + 1]] < fill[heap[k]]) k++; if (fill[heap[k]] >= fill[i]) break; heap[c] = heap[k]; c = k; }
    heap[c] = i; return t;
  };

  // Where water goes: fill hollows to their rim, then send each cell to its steepest neighbour.
  function route(h, sea, runoff, open, domain) {
    turn++;
    done.fill(0); hn = 0; count = 0;
    if (gate) {
      wet.fill(0); let a = 0; for (let i = 0; i < N; i++) if (gate[i] && h[i] <= sea) { wet[i] = 1; stack[a++] = i; }
      while (a) { const i = stack[--a], x = i % nx, y = (i / nx) | 0; for (let k = 0; k < 8; k++) { const c = x + DX[k], e = y + DY[k]; if (c < 0 || e < 0 || c >= nx || e >= ny) continue; const j = e * nx + c; if (!wet[j] && h[j] <= sea) { wet[j] = 1; stack[a++] = j; } } }
    } else for (let i = 0; i < N; i++) wet[i] = h[i] <= sea ? 1 : 0;
    for (let i = 0; i < N; i++) if ((!domain || domain[i]) && (wet[i] || (open && open[i]))) { fill[i] = wet[i] ? sea : h[i]; par[i] = i; done[i] = 1; push(i); }
    while (hn) {
      const i = pop(), x = i % nx, y = (i / nx) | 0; order[count++] = i;
      for (let k = 0; k < 8; k++) {
        const a = x + DX[k], b = y + DY[k]; if (a < 0 || b < 0 || a >= nx || b >= ny) continue;
        const j = b * nx + a; if (done[j] || (domain && !domain[j])) continue;
        done[j] = 1; fill[j] = Math.max(h[j], fill[i] - 1e-6 * Math.log(1 - luck(j))); // on dead level ground water has no reason to run straight
        par[j] = i; push(j);
      }
    }
    for (let q = 0; q < count; q++) {
      const i = order[q], x = i % nx, y = (i / nx) | 0; let b = par[i], l = dx;
      if (b !== i) {
        let S = -1;
        for (let k = 0; k < 8; k++) {
          const c = x + DX[k], e = y + DY[k]; if (c < 0 || e < 0 || c >= nx || e >= ny) continue;
          const j = e * nx + c; if (domain && !domain[j]) continue; const L = far[i * 8 + k], v = (fill[i] - fill[j]) / L;
          if (v > S) { S = v; b = j; l = L; }
        }
        if (bed && built[i] > bed(Q[i], A[i])) { // it leaves: any lower neighbour, the steeper the likelier
          let W = 0; built[i] = 0;
          for (let k = 0; k < 8; k++) { const c = x + DX[k], e = y + DY[k]; if (c < 0 || e < 0 || c >= nx || e >= ny) continue; const v = fill[i] - fill[e * nx + c]; if (v > 0) W += v / far[i * 8 + k]; }
          let u = luck(i) * W;
          for (let k = 0; k < 8 && W; k++) { const c = x + DX[k], e = y + DY[k]; if (c < 0 || e < 0 || c >= nx || e >= ny) continue; const j = e * nx + c, v = fill[i] - fill[j]; if (v > 0 && (u -= v / far[i * 8 + k]) <= 0) { b = j; l = far[i * 8 + k]; break; } }
        }
      }
      down[i] = b; len[i] = l;
    }
    for (let i = 0; i < N; i++) { A[i] = s; Q[i] = s * (runoff ? runoff[i] : 1); }
    if (inflow) for (let i = 0; i < N; i++) if (inflow.A[i]) { A[i] += inflow.A[i]; Q[i] += inflow.Q[i]; }
    for (let q = count - 1; q >= 0; q--) { const i = order[q]; if (down[i] !== i) { A[down[i]] += A[i]; Q[down[i]] += Q[i]; } }
  }

  // Lakes: mud spreads through still water and levels the floor from the deepest part up, so a lake that fills
  // becomes a plain. out: the cell its river leaves by. room: cubic metres it can still hold.
  const lake = new Int32Array(N); let lakes = [];
  function findLakes(h) {
    lake.fill(0); lakes = [];
    for (let q = 0; q < count; q++) { // low to high: a flooded cell belongs to the lake its water runs into
      const i = order[q], b = down[i]; if (wet[i] || b === i || fill[i] <= h[i] + 1e-3) continue;
      if (!lake[b]) { lakes.push({ out: i, room: 0, cells: [], got: 0 }); lake[i] = lakes.length; } else lake[i] = lake[b];
      const l = lakes[lake[i] - 1]; l.room += (fill[i] - h[i]) * s; l.cells.push(i);
    }
  }
  function level(h, { cells, got }) {
    cells.sort((p, q) => h[p] - h[q]); let v = got / s, L = h[cells[0]];
    for (let n = 1; n <= cells.length; n++) { const need = n < cells.length ? (h[cells[n]] - L) * n : Infinity; if (v <= need) { L += v / n; break; } v -= need; L = h[cells[n]]; }
    for (const i of cells) if (h[i] < L) h[i] = L; else break;
  }

  // One step of dt years. rise: metres of rock uplift in the step, per cell. rock: K per cell.
  const slid = new Float64Array(N);
  function step(h, dt, { rise, rock, sea = 0, runoff, open, keep = false }) {
    // keep: use the last step's rivers, which move far more slowly than heights do
    if (!keep) route(h, sea, runoff, open);
    else for (let q = 0; q < count; q++) { const i = order[q], b = down[i]; fill[i] = b === i ? (wet[i] ? sea : h[i]) : Math.max(h[i], fill[b] + 1e-6); }
    for (let i = 0; i < N; i++) { P[i] = slid[i] / dt + (inflow ? inflow.P[i] : 0); slid[i] = 0; R[i] = 0; sedIn[i] = 0; }
    findLakes(h);
    let out = 0;
    for (let q = count - 1; q >= 0; q--) {
      const i = order[q], b = down[i], u = rise[i] / dt;
      if (b === i) { D[i] = -1; X[i] = 0; sedIn[i] = P[i] * dt; out += P[i] * dt; continue; }
      let q0, q1;
      if (lake[i]) { // standing water keeps the mud that arrives; a full lake sends the rest out with its river
        const l = lakes[lake[i] - 1]; l.got += P[i] * dt; D[i] = -2; a0[i] = u * dt; q0 = q1 = F[i] = 0;
        if (i === l.out) { l.spill = q0 = Math.max(0, l.got - l.room) / dt; l.got = Math.min(l.got, l.room); }
      } else {
        const Qm = Math.pow(Q[i], THETA), hb = Math.max(h[b], fill[b]), S = Math.max((h[i] - hb) / len[i], 1e-7);
        let ke = rock[i] * Math.pow(Math.max(Qm * S, 1e-3), n - 1);
        if (steep[i] > 0) ke = Math.sqrt(ke * steep[i]); steep[i] = ke;
        const g = G / A[i], base = down[b] === b ? fill[b] : h[b];
        F[i] = ke * Qm / len[i]; D[i] = 1 / dt + F[i] - g * (R[i] - s / dt);
        a0[i] = u - F[i] * (h[i] - base) + g * (P[i] + s * u);
        q0 = P[i] + s * u + (R[i] - s / dt) * a0[i] / D[i]; q1 = (R[i] - s / dt) * F[i] / D[i];
      }
      P[b] += q0; R[b] += q1;
    }
    for (let q = 0; q < count; q++) { const i = order[q], b = down[i]; if (b !== i) X[i] = D[i] === -2 ? a0[i] : (a0[i] + F[i] * (D[b] === -1 ? 0 : X[b])) / D[i]; }
    for (let q = 0; q < count; q++) { const i = order[q]; if (down[i] === i) h[i] += rise[i]; else { h[i] += X[i]; built[i] = Math.max(0, built[i] + X[i] - rise[i]); } }
    for (const l of lakes) if (l.got) level(h, l);
    // slopes too steep to stand come down; the river below carries the fall away from the next step on
    for (let q = 0; q < count; q++) { const i = order[q], b = down[i]; if (b === i || wet[i] || lake[i]) continue; const most = h[b] + STAND * len[i]; if (h[i] > most) { slid[b] += (h[i] - most) * s; h[i] = most; } }
    return out; // cubic metres that reached the sea or left the edge
  }
  // rock a river takes out of cell i, m3 a year, over the step just done
  const sent = (i, rise, dt) => {
    if (wet[i]) return 0;
    if (lake[i]) {
      const l = lakes[lake[i] - 1];
      return l.out === i ? l.spill : 0;
    }
    return Math.max(0, P[i] + R[i] * X[i] + s * (rise[i] - X[i]) / dt);
  };
  return { nx, ny, dx, N, step, route, sent, wet, reached: done, fill, Q, A, down, len, order, sedIn, get count() { return count; },
    // which rivers are about to leave their beds: without it a land read back would not route its water the same way
    get memory() { return { built, turn, Q: Q.slice(), A: A.slice() }; }, set memory(m) { built.set(m.built); Q.set(m.Q); A.set(m.A); turn = m.turn; } };
}

// The climb hidden inside a cell. A grid sees streams only down to one cell of land, but real
// streams begin at about 0.05 km2. Integrating S = ks A^-theta along Hack's length l = c A^0.6
// from that head to the cell gives the height of the ridges above the cell's own stream.
const HEAD = 5e4, HACK = 0.6, HACK_C = 1609.344 * 1.4 * Math.pow(2.589988e6, -0.6);
export function climb(ks, cellArea) {
  const p = HACK - THETA;
  return ks * HACK_C * HACK / p * (Math.pow(cellArea, p) - Math.pow(HEAD, p));
}
