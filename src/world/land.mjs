import {seasons} from './seasons.mjs';
import {allowance} from './shortening.mjs';
// The land: crust, time, water and weather. Nothing here says where a mountain or a valley goes.
// A setting raises rock at measured speeds; rivers fed by the drawn sky cut it; the crust bends
// under what is left. Metres, years. Row 0 is the north edge.
import { makeLem, makeEven, scatter, climb, THETA } from './lem.mjs';
import { makeFft, waves } from './fft.mjs';
import { makeRain, yearly, thirst, seaLevelTemp, lapse, runoff } from './climate.mjs';
import { stream, bumps } from './rng.mjs';
import { NUM, ROCK, SEA, num } from './numbers.mjs';
import INTO from './rivers-in.mjs';

export const SHEET = { w: 483.2e3, h: 302e3 };      // the size of the map, fixed by the owner
const MARGIN = 78e3, CELL = 1500;                   // technical: ground grown beyond the sheet; size of a cell
export const CN = 256, CDX = 4000;                  // technical: the weather grid, 1,024 km square
const N_EXP = 2.3, G = 1;
// Depth of a river's channel, full to the banks: the flood of a middling year, then its depth.
export const channelDepth = (Q, A) => NUM.depth * Math.pow(NUM.flood * Math.pow(A / 1e6, NUM.floodArea) * Math.pow(Q / A * 1000, NUM.floodRain), NUM.depthPower);
const F64 = n => new Float64Array(n);

// Whole cells around the original lattice. Keep legacy ids in the original
// strip including old south extensions. Pack other signed coordinates into
// a disjoint negative range, independent of stride.
export function makeGrid(dx, margin = MARGIN, southRows = 0, padding = {}) {
  const {west = 0, east = 0, north = 0, south = southRows} = padding;
  if (Object.keys(padding).some(k => !['west','east','north','south'].includes(k)) ||
      (southRows && padding.south !== undefined) ||
      ![west,east,north,south].every(x => Number.isSafeInteger(x) && x >= 0))
    throw new RangeError('Invalid grid padding');
  const stride = Math.round((SHEET.w + 2 * margin) / dx);
  const nx = stride + west + east, ny = Math.round((SHEET.h + 2 * margin) / dx) + north + south;
  if (!(Number.isFinite(margin) && margin >= 0 && dx > 0 && nx > 0 && ny > 0 && nx < 16384 && ny < 16384) ||
      margin + Math.max(west,east) * dx > (CN * CDX - SHEET.w) / 2 - CDX ||
      margin + Math.max(north,south) * dx > (CN * CDX - SHEET.h) / 2 - CDX)
    throw new RangeError('Outside regional grid');
  const N = nx * ny, keys = west || east || north ? new Int32Array(N) : undefined;
  if (keys) for (let i = 0; i < N; i++) {
    const x = i % nx - west, y = (i / nx | 0) - north;
    keys[i] = x >= 0 && x < stride && y >= 0 ? y * stride + x : -1 - (y + 16384) * 32768 - (x + 16384);
  }
  const { px, py, far } = scatter(nx, ny, dx, keys, west, north);
  for (let i = 0; i < N; i++) { px[i] -= margin; py[i] -= margin; }
  // which weather cell each point lies in; weather cells beyond the ground copy the nearest edge
  const bin = new Int32Array(N), copy = new Int32Array(CN * CN), fade = F64(CN * CN), cx = X => Math.floor((X + (CN * CDX - SHEET.w) / 2) / CDX), cy = Y => Math.floor((Y + (CN * CDX - SHEET.h) / 2) / CDX);
  for (let i = 0; i < N; i++) bin[i] = cy(py[i]) * CN + cx(px[i]);
  const x0 = cx(-margin - west * dx) + 1, x1 = cx(SHEET.w + margin + east * dx) - 1, y0 = cy(-margin - north * dx) + 1, y1 = cy(SHEET.h + margin + south * dx) - 1;
  for (let y = 0; y < CN; y++) for (let x = 0; x < CN; x++) {
    const a = Math.min(x1, Math.max(x0, x)), b = Math.min(y1, Math.max(y0, y)); copy[y * CN + x] = b * CN + a;
    fade[y * CN + x] = Math.max(0, 1 - Math.max(Math.abs(x - a), Math.abs(y - b)) * CDX / 120e3); // technical: the Fourier grid wraps round, so far ground sinks to nothing first
  }
  return { nx, ny, dx, N, margin, southRows: south, padding: {west,east,north,south}, keys, far, bin, copy, fade, X: px, Y: py };
}
// Means over weather cells.
export function toCoarse(g, h, out = F64(CN * CN)) {
  const s = F64(CN * CN), c = F64(CN * CN); for (let i = 0; i < g.N; i++) { s[g.bin[i]] += h[i]; c[g.bin[i]]++; }
  for (let i = 0; i < CN * CN; i++) { const q = g.copy[i]; out[i] = c[q] ? s[q] / c[q] * g.fade[i] : 0; }
  return out;
}
// Reads the weather grid at a point.
export function fromCoarse(a, X, Y) {
  const x = Math.min(CN - 1.001, Math.max(0, (X + (CN * CDX - SHEET.w) / 2) / CDX - .5)), y = Math.min(CN - 1.001, Math.max(0, (Y + (CN * CDX - SHEET.h) / 2) / CDX - .5)), a0 = x | 0, b0 = y | 0, u = x - a0, v = y - b0, q = b0 * CN + a0;
  return (a[q] * (1 - u) + a[q + 1] * u) * (1 - v) + (a[q + CN] * (1 - u) + a[q + CN + 1] * u) * v;
}
// Reads scattered ground at a point: the nine nearest cells, close ones counting most.
export function reader(g, visit) {
  return (X, Y, ...as) => {
    const cx = Math.min(g.nx - 2, Math.max(1, Math.floor((X + g.margin) / g.dx) + (g.padding?.west ?? 0))), cy = Math.min(g.ny - 2, Math.max(1, Math.floor((Y + g.margin) / g.dx) + (g.padding?.north ?? 0))), out = as.map(() => 0); let W = 0;
    for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const j = (cy + b) * g.nx + cx + a, d = ((g.X[j] - X) ** 2 + (g.Y[j] - Y) ** 2) / (g.dx * g.dx), w = Math.max(0, 1 - d / 2.2) ** 2 / (d + .02); W += w; if (visit) visit(j, w); for (let k = 0; k < as.length; k++) out[k] += w * as[k][j]; }
    for (let k = 0; k < as.length; k++) out[k] /= W; return out;
  };
}

// How the crust bends under a load of rock (metres of rock added or removed). Returns metres downward.
function makeBend(Te) {
  const fft = makeFft(CN), k = waves(CN, CDX), D = NUM.young * Te ** 3 / (12 * (1 - NUM.poisson ** 2)), re = F64(CN * CN), im = F64(CN * CN);
  return load => {
    re.set(load); im.fill(0); fft(re, im);
    for (let y = 0; y < CN; y++) for (let x = 0; x < CN; x++) { const q = y * CN + x, kk = k[x] ** 2 + k[y] ** 2, z = NUM.crust * 9.81 / (NUM.mantle * 9.81 + D * kk * kk); re[q] *= z; im[q] *= z; }
    fft(re, im, true); return re;
  };
}
// Under the sea, after Shobe and others 2022: waves loosen the bed in shallow water, and what rivers and
// waves carry settles over a long distance, not at all on steep ground. Same form as the river law.
//   dh/dt = -K e^(-depth/z) S + (carried/width) (1 - (S/Sc)^2) / L
// Mud cannot settle above the water: what finds no room goes on. What reaches the edge is lost to the deep ocean.
export function makeSea(g, gate, into, inner, marineLimit = 'off') { // into: a river from beyond may come in under water; its mud can then build up to sea level
  if (!['off','creep','both'].includes(marineLimit)) throw new RangeError('Unknown marine cover rule');
  const { nx, ny, N, dx, far } = g, s = dx * dx, bed = makeLem({ keys:g.keys, nx, ny, dx, far }), Qs = F64(N), was = F64(N), dep = F64(N), lying = F64(N), DX = [1, -1, 0, 0, 1, 1, -1, -1], DY = [0, 0, 1, -1, 1, -1, 1, -1], w = F64(8);
  const even = makeEven(nx, ny), share = Math.min(1, dx / NUM.carry);
  // Count only the last relaxation round of each substep. The other
  // rounds re-solve the same incoming load.
  const ledger = { supplied: 0, offshore: 0, inlandFacing: 0, direct: 0, inlandDirect: 0, stranded: 0, bedChange: 0 };
  const once = (h, add, loose, wet, sea, years, mud, rounds) => {
    // The flood and sediment pass must agree on traversable cells.
    // A lower dry neighbour cannot carry sediment across a headland.
    bed.route(h, -1e9, null, gate, wet);
    const { order, down, len, fill, count, reached } = bed;
    for (let i = 0; i < N; i++) if (wet[i] && !reached[i]) ledger.stranded += add[i];
    was.set(h); dep.fill(0);
    // Waves and settling answer each other within a step, so both are solved for the bed as it will be, round by round (as Yuan and
    // others 2019 do for rivers). Every round hands on exactly what it does not lay down, so no mud is made or lost.
    for (let r = 0; r < rounds; r++) {
      for (let q = 0; q < count; q++) { // low to high: waves, solved with the ground below already moved
        const i = order[q], b = down[i]; if (!wet[i] || b === i) continue; const z = was[i] + dep[i]; if (h[b] >= z) { h[i] = z; continue; }
        const c = years * NUM.wave * Math.exp(Math.min(0, h[i] - sea) / NUM.waveDepth) / len[i]; h[i] = Math.max(was[i] - loose[i], (z + c * h[b]) / (1 + c)); // only loose ground: cliffs are not cut yet
      }
      Qs.set(add);
      for (let q = count - 1; q >= 0; q--) { // high to low: settle, and hand the rest to every lower neighbour by its slope
        const i = order[q];
        if (!wet[i]) continue;
        if (down[i] === i) {
          if (r === rounds - 1) {
            // Subtotals overlap. "Direct" arrived at the gate in this
            // substep, without traversing the shelf in the marine solver.
            ledger.offshore += Qs[i];
            ledger.direct += add[i];
            if (inner && inner[i]) {
              ledger.inlandFacing += Qs[i];
              ledger.inlandDirect += add[i];
            }
          }
          continue;
        }
        const cut = Math.max(0, was[i] + dep[i] - h[i]), all = Qs[i] + cut * s; if (!all) { dep[i] = 0; h[i] = was[i]; continue; }
        const x = i % nx, y = i / nx | 0; let top = into && into.A[i] ? sea : was[i]; for (let k = 0; k < 8; k++) { const a = x + DX[k], b = y + DY[k]; if (a >= 0 && b >= 0 && a < nx && b < ny) top = Math.max(top, h[b * nx + a]); }
        const S = Math.max(0, (fill[i] - fill[down[i]]) / len[i]), more = Math.min(all / s * share * Math.max(0, 1 - (S / NUM.bypass) ** 2), Math.max(0, Math.min(top /* mud never piles higher than where it slid from */, sea + .01) - was[i] + cut));
        dep[i] = r ? (dep[i] + more) / 2 : more; dep[i] = Math.min(dep[i], all / s);
        // Wave cutting assumed the preceding relaxation deposit. If the
        // new deposit shrinks, also reduce the volume handed downstream.
        const actual = marineLimit === 'both' ? Math.min(cut, loose[i]+dep[i]) : cut;
        h[i] = was[i] + dep[i] - actual;
        const left = Math.max(0, Qs[i] + actual*s - dep[i]*s); let W = 0;
        for (let k = 0; k < 8; k++) { w[k] = 0; const a = x + DX[k], b = y + DY[k]; if (a < 0 || b < 0 || a >= nx || b >= ny) continue; const j = b * nx + a; if (wet[j] && fill[j] < fill[i]) W += w[k] = (fill[i] - fill[j]) / far[i * 8 + k]; }
        if (!W && r === rounds - 1) ledger.stranded += left;
        if (W) for (let k = 0; k < 8; k++) if (w[k]) Qs[i + DY[k] * nx + DX[k]] += left * w[k] / W;
      }
    }
    const k = NUM.creep * years / s; even(h, (i, j) => mud[i] && mud[j] && loose[h[i] > h[j] ? i : j] > 1 ? k : 0, marineLimit !== 'off' ? i=>was[i]-loose[i] : undefined); // mud creeps down the bed until it lies smooth
  };
  // add: cubic metres arriving at each cell. The more mud, the shorter the steps, for a mouth moves on as its mud fills the sea.
  const spread = (h, add, loose, wet, sea, years, mud = wet, rounds = 2, most = 16) => {
    let all = 0;
    for (let i = 0; i < N; i++) if (wet[i]) all += add[i];
    ledger.supplied += all;
    const n = into ? Math.min(most, Math.max(1, Math.ceil(all / NUM.helping))) : 1, begin = h.slice();
    if (n > 1) for (let i = 0; i < N; i++) add[i] /= n;
    for (let k = 0; k < n; k++) { if (k) for (let i = 0; i < N; i++) { lying[i] = Math.max(0, loose[i] + h[i] - begin[i]); } once(h, add, k ? lying : loose, wet, sea, years / n, mud, rounds); }
    for (let i = 0; i < N; i++) ledger.bedChange += (h[i] - begin[i]) * s;
  };
  spread.ledger = ledger;
  return spread;
}

// Flat triples, oldest first: last deposition time in years, process, thickness.
// A run's timestamp orders coarse samples during transfer. It is not a grain age.
export function layers(g, S, still, since, trace) {
  const { N } = g, gone = F64(N), loose = F64(N), lava = F64(N), cap = F64(N);
  const ground = S.on(g, still, since), columns = new Array(N), erupted = S.burst && F64(N);
  function add(i, t, kind, z) {
    if (!(z > 0)) return;
    trace?.get(i)?.push([t, kind, z]);
    const a = columns[i] ??= [], n = a.length;
    if (n && a[n - 2] === kind) { a[n - 3] = t; a[n - 1] += z; }
    else a.push(t, kind, z);
    if (kind === 'lava') { lava[i] += z; cap[i] = 0; }
    else { loose[i] += z; cap[i] += z; }
  }
  function surface(i) {
    const a = columns[i];
    if (lava[i] <= 0) { cap[i] = loose[i]; return; }
    cap[i] = 0;
    for (let k = a.length - 1; k > 0 && a[k - 1] !== 'lava'; k -= 3) cap[i] += a[k];
  }
  function remove(i, z, t) {
    trace?.get(i)?.push([t, "cut", z]);
    const a = columns[i];
    while (z > 0 && a?.length) {
      const k = a.length - 1, cut = Math.min(z, a[k]);
      const total = a[k - 1] === 'lava' ? lava : loose;
      total[i] = Math.max(0, total[i] - cut);
      z -= cut;
      if (cut === a[k]) a.length -= 3;
      else a[k] -= cut;
    }
    if (!a?.length) { loose[i] = lava[i] = cap[i] = 0; gone[i] += z; }
    else surface(i);
  }
  function at(i, depth) {
    const a = columns[i];
    for (let k = (a?.length ?? 0) - 1; k > 0; k -= 3) {
      if (depth < a[k]) return a[k - 1] === 'lava' ? ROCK.lava : ROCK.loose;
      depth -= a[k];
    }
    return ground.rock(i, gone[i] + depth);
  }
  return {
    gone, loose, lava, cap, ground, columns, add, at, surface,
    settle(h, before, rise, t, lake) {
      for (let i = 0; i < N; i++) {
        // Subtract the actual rounded uplifted surface. Reversing two
        // floating point additions otherwise creates fictitious beds.
        const d = h[i] - (rise ? before[i] + rise[i] : before[i]);
        if (d > 0) add(i, t, !rise ? 'marine' : lake[i] ? 'lake' : 'river', d);
        else if (d < 0) remove(i, -d, t);
      }
    },
    burst(t, dt, h) {
      erupted.fill(0);
      S.burst(t, dt, h, erupted, g, i=>{
        const a=columns[i];
        return a?.at(-2)==='lava'?a.at(-1):0;
      });
      for (let i = 0; i < N; i++) if (erupted[i]) add(i, t + dt, 'lava', erupted[i]);
    },
    kind: i => cap[i] > 1 ? ROCK.loose : lava[i] > 0 ? at(i, 1) : ground.rock(i, gone[i]),
  };
}

// Interpolate thicknesses with the same weights as the height field.
// Resolve overlapping runs by their last deposition times, then coalesce.
export function columnReader(w, L) {
  const runs = [];
  let weight = 0;
  const look = reader(w.g, (j, fraction) => {
    weight += fraction;
    const a = w.L.columns[j];
    if (!a || !fraction) return;
    for (let k = 0; k < a.length; k += 3) runs.push([a[k], a[k + 1], a[k + 2] * fraction]);
  });
  return (i, x, y, wet) => {
    weight = 0; runs.length = 0;
    const values = look(x, y, w.h, w.L.gone, w.L.loose, w.L.lava, wet);
    runs.sort((a, b) => a[0] - b[0]);
    for (const [t, kind, z] of runs) L.add(i, t, kind, z / weight);
    return values;
  };
}

const weigh = v => v > 0 ? v : v * (1 - NUM.water / NUM.crust); // ground under water is partly held up by it
// How fast each point rises at this moment: the sum of everything then going on.
// A belt pushed up grows heavy: its rise fades as the weight of its broad height nears the force that pushes it.
const room = (z, most) => Math.max(0, 1 - Math.max(0, z) / most);
// Spectral response to one metre of lower crust replacing mantle.
// Subtract its own displacement from subsequent surface loads. The fine
// pass inherits the accumulated displacement in its initial reference.
function rootSupport(S,g,bend,ground,open,gate){
  if(!S.root)return null;
  const load=F64(CN*CN);
  for(let i=0;i<load.length;i++){
    const x=(i%CN+.5-CN/2)*CDX+SHEET.w/2,y=((i/CN|0)+.5-CN/2)*CDX+SHEET.h/2;
    if(S.root.inside(x,y))load[i]=(NUM.mantle-NUM.crust)/NUM.crust;
  }
  const field=bend(load),unit=Float64Array.from(g.X,(x,i)=>fromCoarse(field,x,g.Y[i]));
  let added=0;
  return {
    step(t,dt,broad,rise){
      const dz=S.root.advance(t,dt,ground.rises,e=>{
        let allowed=0,requested=0;
        for(let i=0;i<g.N;i++)if(e.U[i]){
          requested+=e.U[i];
          if(!open[i]&&!gate[i])allowed+=e.U[i]*(broad?room(fromCoarse(broad,g.X[i],g.Y[i]),e.held):1);
        }
        return requested>0?allowed/requested:0;
      });
      if(dz)for(let i=0;i<g.N;i++)rise[i]+=unit[i]*dz;
      added+=dz;
    },
    displacement:i=>unit[i]*added
  };
}
function spreadOver(a, wide) { // mean over a square of that width
  const r = Math.max(1, Math.round(wide / CDX / 2)); for (const [p, q] of [[1, CN], [CN, 1]]) { const o = Float64Array.from(a); for (let y = 0; y < CN; y++) for (let x = 0; x < CN; x++) { let s = 0; for (let d = -r; d <= r; d++) s += o[y * q + ((x + d + CN) % CN) * p]; a[y * q + x * p] = s / (2 * r + 1); } }
  return a;
}
const wider = (g, h) => spreadOver(toCoarse(g, h.map(v => Math.max(0, v))), NUM.crustDeep); // forces even out over about the depth of the crust
export function rising(ground, t, out, g, broad, wide, dt) { // wide: only what moves the neighbouring country too
  if (!ground.rises) { out.set(ground.rise); return; }
  out.fill(0);
  const lo=t-dt/2,hi=t+dt/2;
  const active=ground.rises.filter(e=>(!wide||e.wide)&&
    ((e.peak||e.marker)?e.from<hi&&e.to>lo:t>=e.from&&t<=e.to));
  // Integrate only the dated thrust and coastal budgets at exact boundaries.
  // The existing feedback state stays fixed over this solver step.
  const endpoints=[lo,hi];
  for(const e of active)if(e.peak||e.marker){
    if(e.from>lo)endpoints.push(e.from);
    if(e.to<hi)endpoints.push(e.to);
  }
  endpoints.sort((a,b)=>a-b);
  for(let j=1;j<endpoints.length;j++){
    const a=endpoints[j-1],b=endpoints[j];
    if(b<=a)continue;
    const slice=active.filter(e=>!(e.peak||e.marker)||(e.from<=a&&e.to>=b));
    const thrusts=slice.filter(e=>e.peak&&!e.dated);
    for(const e of slice){
      const weight=(b-a)/dt;
      for(let i=0;i<out.length;i++)if(e.U[i]){
        const factor=e.peak&&!e.dated?allowance(thrusts,ground.shortening,i):1;
        const lift=e.U[i]*factor*weight;
        out[i]+=e.held&&broad?lift*room(fromCoarse(broad,g.X[i],g.Y[i]),e.held):lift;
      }
    }
  }
}
// Slip on a fault moves rock, it makes none: where a block drops, the crust is lighter and floats back up, its neighbours with it.
// Over wide country the drops and climbs even out; how wide is up to the stiffness of the plate.
const float = (rises, g, bend) => rises.map(e => e.faults ? Float64Array.from(bend(toCoarse(g, e.U)), v => v * NUM.mantle / NUM.crust) : null);
const settleFaults = (rises, back, g) => rises.forEach(e => { if (back[e.k]) for (let i = 0; i < g.N; i++) e.U[i] -= fromCoarse(back[e.k], g.X[i], g.Y[i]); });
// Where rivers may leave over a land edge: its low points, as the neighbouring country's rivers would be.
function perimeter({ nx, ny }) {
  const ring = []; for (let x = 0; x < nx; x++) ring.push(x); for (let y = 1; y < ny; y++) ring.push(y * nx + nx - 1); for (let x = nx - 2; x >= 0; x--) ring.push((ny - 1) * nx + x); for (let y = ny - 2; y > 0; y--) ring.push(y * nx);
  return ring;
}
function edgeLow(h, ring, k, reach) {
  const n = ring.length, z = h[ring[k]];
  for (let d = -reach; d <= reach; d++) if (h[ring[(k + d + n) % n]] < z) return false;
  return true;
}
export function doors(g, h, gate) {
  const open = new Uint8Array(g.N), ring = perimeter(g), reach = Math.round(45e3 / g.dx);
  for (let k = 0; k < ring.length; k++) {
    const i = ring[k];
    if (!gate[i] && edgeLow(h, ring, k, reach)) open[i] = 1;
  }
  return open;
}

// Rivers from beyond the edge. Real areas of this size with like warmth, rain and share of land are looked up, and one of them lends the
// rivers that enter it (INTO: land share, C, mm, and per river km2, mm of runoff, C, m of relief). They come in over the
// edges that face away from the sea. Held steady through time: a gap.
export const mudOf = (km2, mm, T, relief) => NUM.load * Math.pow(km2 * mm / 1e6, .31) * Math.sqrt(km2) * relief / 1e3 * Math.max(2, T) * 1e9 / NUM.crust; // m3 of rock a year
const noInflow = N => ({ Q: F64(N), A: F64(N), P: F64(N), list: [] });
// Edges with the country's inside beyond them: the ground there falls towards us, so water comes in over them and none leaves.
// The legacy clamp moves the sample sideways near corners. In the
// experimental mode only move along the inward normal of the edge.
// Actual corners touch two edges and retain the diagonal reference.
export function landward(g, inland, normalRim = false) {
  const {nx,ny}=g, deep=Math.round(45e3/g.dx), out=F64(g.N);
  const inside=(v,n)=>normalRim && v>0 && v<n-1 ? v :
    Math.min(n-1-deep,Math.max(deep,v));
  for(const i of perimeter(g)){
    if(inland[i]<=0)continue;
    const j=inside(Math.floor(i/nx),ny)*nx+inside(i%nx,nx);
    out[i]=Math.max(0,inland[i]-inland[j]);
  }
  return out;
}
// Runoff is rounded to whole mm in the donor table. A zero gives no evidence
// for a perennial input. Do not invent discharge or reserve an inlet for it.
export function riverSupply([km2, mm, T, relief]) {
  if (!(mm > 0)) return null;
  return { A: km2 * 1e6, Q: mm * 1e3 * km2, P: mudOf(km2, mm, T, relief) };
}
function comeIn(r, g, h, inner, like, into, analogue) {
  const near = INTO.map(w => [((w[0] - like[0]) / .2) ** 2 + ((w[1] - like[1]) / 5) ** 2 + (Math.log((w[2] + 50) / (like[2] + 50)) / .4) ** 2, w]).sort((a, b) => a[0] - b[0]).slice(0, 50), rivers = analogue ?? r.pick(near)[1][3];
  const side = []; for (let i = 0; i < g.N; i++) if (inner[i]) side.push(i); if (!side.length) return; const reach = 45e3;
  const whole = side.reduce((a, i) => a + inner[i], 0);
  rivers.forEach(record => { // likelier where the edge faces the fall of the land squarely; there the river has found the lowest ground
    const supply = riverSupply(record); if (!supply) return;
    let u = r.u() * whole, a = side[0]; for (const j of side) if ((u -= inner[j]) <= 0) { a = j; break; } let i = -1; for (const j of side) if (!into.A[j] && Math.hypot(g.X[j] - g.X[a], g.Y[j] - g.Y[a]) < reach && (i < 0 || h[j] < h[i])) i = j; if (i < 0) return;
    into.A[i] = supply.A; into.Q[i] = supply.Q; into.P[i] = supply.P; into.list.push(i); });
}

// A river leaving over a land edge still has to reach the sea. Its bed at the edge: raised by u a year, cut by the river's own law with
// the fall spread evenly over the way that is left. Solved for the new height, so it stands at any length of step.
const OUT = num('way from a land edge to the sea', SHEET.w, 'm', 'gap', 'as far again as the sheet is wide');
function leave(h, u, K, Q, dt, storm) { const f = z => {const p=Math.pow(Q, THETA)*z/OUT; return z-h-u*dt+dt*(storm?storm(K/NUM.K,p)*p:K*Math.pow(p,N_EXP));}; let a = 0, b = Math.max(1, h + u * dt); if (h + u * dt <= 0) return u * dt; /* sunk under the sea */ for (let k = 0; k < 40; k++) { const m = (a + b) / 2; if (f(m) > 0) b = m; else a = m; } return b - h; }

const iceYears = (SEA.length - 1) * 1000;
// Dry inland rims compete with the ocean drainage path by default.
// Explicit null reproduces a sealed historical run. A diagnostic may supply counters.
export function inlandBoundary(S,g,inner){
  if(S.spill===null || S.spill===false)return undefined;
  S.spill??={};
  const stats=S.spill[g.dx]??={openings:0,sediment:0,water:0};
  return {indices:perimeter(g).filter(i=>inner[i]),stats};
}

export function growLand(seed, place, setting, { log = () => {}, dx = CELL, steps = 800, every = 4, padding, stop, inspect, trace, forwardOnly = false } = {}) {
  const g = makeGrid(dx, MARGIN, 0, padding), { nx, ny, N } = g, T0 = Date.now(), S = setting(stream(seed, 'setting'), bumps(seed), place), L = layers(g, S, undefined, undefined, trace), U = F64(N);
  const h = Float64Array.from({ length: N }, (_, i) => S.first(g.X[i], g.Y[i])), gate = new Uint8Array(N);
  for (let i = 0; i < N; i++) { const x = i % nx, y = i / nx | 0; if ((x === 0 || y === 0 || x === nx - 1 || y === ny - 1) && h[i] <= 0) gate[i] = 1; }
  inspect?.(0, {g, h});
  const inner = landward(g, L.ground.inland), open = doors(g, h, gate), into = noInflow(N), edge = []; for (let i = 0; i < N; i++) if (inner[i]) open[i] = 0;
  for (let i = 0; i < N; i++) { const x = i % nx, y = i / nx | 0; if (x === 0 || y === 0 || x === nx - 1 || y === ny - 1) edge.push(i); }
  const lem = makeLem({ keys:g.keys, nx, ny, dx, n: N_EXP, G, far: g.far, gate, bed: channelDepth, inflow: into, storm:S.storm,inlandSpill:inlandBoundary(S,g,inner), lakeFloor:'shared', forwardOnly }), spread = makeSea(g, gate, into);
  const W = F64(N), rise = F64(N), rock = F64(N), run = F64(N).fill(.5), before = F64(N), bent = F64(N), first = Float64Array.from(h), brought = F64(N);
  const rain = S.weather ?? makeRain(CN, CDX), year = yearly(place.classes), bend = makeBend(S.Te), dt = S.years / steps, erode = NUM.K * (1 + G), last = F64(CN * CN), move = F64(CN * CN);

  // Hand off on a completed marine update. The last sea-level intervals
  // occupy part of the fine pass, inside the declared age of the landscape.
  const support=rootSupport(S,g,bend,L.ground,open,gate);
  stop ??= Math.floor(Math.min(steps * (1 - NUM.polish), (S.years - iceYears) / dt) / every) * every;
  if (!Number.isInteger(stop) || stop <= 0 || stop > steps) throw new RangeError('Invalid coarse history length');
  const back = float(L.ground.rises || [], g, bend); settleFaults(L.ground.rises || [], back, g);

  // weather every so often: rain on the land as it now stands, and what is left after evaporation
  function sky(hh, gg, ground, out) {
    const P = rain(toCoarse(gg, hh), year, 1)[0];
    for (let i = 0; i < gg.N; i++) {
      const p = fromCoarse(P, gg.X[i], gg.Y[i]); let E = 0; const km = ground.inland[i] / 1e3, z = Math.max(0, hh[i]) / 1e3;
      for (let m = 0; m < 12; m++) E += thirst(seaLevelTemp(place, km, m) - lapse(place, m) * z, seaLevelTemp(place, km, m, 'range'), place.lat, m);
      out[i] = Math.max(.001, runoff(p, E) / 1000);
    }
  }
  { sky(h, g, L.ground, run); const P = rain(toCoarse(g, h), year, 1)[0]; let n = 0, T = 0, p = 0; for (let i = 0; i < N; i++) if (h[i] > 0) { n++; p += fromCoarse(P, g.X[i], g.Y[i]); for (let m = 0; m < 12; m++) T += (seaLevelTemp(place, L.ground.inland[i] / 1e3, m) - lapse(place, m) * h[i] / 1e3) / 12; }
    if (!S.alone) comeIn(stream(seed, 'rivers from beyond'), g, h, inner, [n / N, T / n, p / n], into, S.outside?.records); }
  let broad = null;
  for (let t = 0; t < stop; t++) {
    const located=S.locate?.(L.ground,g,h,t*dt,dt);
    const keep = !located && t % every > 0;
    // An edge that sinks under the sea lets it in, as the country beyond has sunk too; one that rises out of it is land again.
    if (!keep) { let turned = false; for (const i of edge) { const under = h[i] <= 0 && !inner[i] ? 1 : 0; if (under !== gate[i]) { gate[i] = under; turned = true; } } if (turned) { open.set(doors(g, h, gate)); for (const i of edge) if (inner[i]) open[i] = 0; } }
    if (t % (steps / 8) === 0) sky(h, g, L.ground, run);
    if (!keep) for (let i = 0; i < N; i++) rock[i] = erode * L.kind(i).weak;
    rising(L.ground, (t + .5) * dt, U, g, broad, false, dt); rising(L.ground, (t + .5) * dt, W, g, null, true, dt);
    for (let i = 0; i < N; i++) if (gate[i]) U[i] = W[i]; else if (open[i]) U[i] = leave(h[i], W[i], rock[i] / (1 + G), lem.Q[i], dt, S.storm) / dt; // the way out rises with the country around it and is cut down by its river
    for (let i = 0; i < N; i++) { rise[i] = U[i] * dt + bent[i]; before[i] = h[i]; }
    support?.step(t*dt,dt,broad,rise);
    lem.step(h, dt, { rise, rock, runoff: run, keep, open });
    L.settle(h, before, rise, (t + 1) * dt, lem.lake);
    for (let i = 0; i < N; i++) if (lem.wet[i]) brought[i] += lem.sedIn[i];
    if (t % every === every - 1) {
      // Keep the final uplift for sent(). Marine deposition has no uplift of its own.
      before.set(h); spread(h, brought, L.cap, lem.wet, 0, dt * every);
      for (const i of edge) if (gate[i]) { const x = i % nx, y = i / nx | 0, j = Math.min(ny - 2, Math.max(1, y)) * nx + Math.min(nx - 2, Math.max(1, x)); h[i] = Math.min(.01, h[i] + h[j] - before[j]); } // the sea bed beyond fills as the bed just inside does
      L.settle(h, before, null, (t + 1) * dt); brought.fill(0);
      if (S.burst) L.burst((t + 1 - every) * dt, dt * every, h);
      const load = toCoarse(g, h.map((v, i) => weigh(v) - weigh(first[i]) - (support?.displacement(i)??0))), sunk = bend(load); // ground under water is partly held up by it
      for (let i = 0; i < CN * CN; i++) { move[i] = -(sunk[i] - last[i]) / every; last[i] = sunk[i]; }
      for (let i = 0; i < N; i++) bent[i] = fromCoarse(move, g.X[i], g.Y[i]);
      broad = wider(g, h);
    }
    inspect?.(t + 1, {h, run, rise, lem, bent, dt});
  }
  log(`${S.name}: ${stop} coarse steps in ${Date.now() - T0} ms`);
  const sent = i => lem.sent(i, rise, dt);
  return { g, h, L, S, sky, lem, place, seed, erode, broad, back, into, sent, marineM3: spread.ledger, elapsed: stop * dt };
}

// The coarse drainage graph can cross a winding stretch of the boundary
// repeatedly. Trace contributions already represented inside the fine grid.
// Outside, keep new tributaries and local erosion. Cap
// returning sediment at each outgoing load. This is an estimate through sinks.
export function externalSupply(w, inIt) {
  const { count, order, down, A, Q } = w.lem;
  const area = new Float64Array(A.length), water = new Float64Array(A.length), mud = new Float64Array(A.length);
  for (let q = count - 1; q >= 0; q--) {
    const i = order[q], b = down[i];
    if (b === i || inIt(b) >= 0) continue;
    if (inIt(i) >= 0) {
      area[b] += A[i]; water[b] += Q[i]; mud[b] += w.sent(i);
    } else if (area[i]) {
      area[b] += area[i]; water[b] += water[i]; mud[b] += Math.min(mud[i], w.sent(i));
    }
  }
  return i => ({ area: Math.max(0, A[i] - area[i]), water: Math.max(0, Q[i] - water[i]), mud: Math.max(0, w.sent(i) - mud[i]) });
}

// The last act at a finer grain: valleys the coarse grid could not hold, then the ice-age sea falls and returns.
// Allocate monthly maps on first access. Both a fresh world and a restored
// one use the same supply as growth, even if water() has not been called.
function withYear(f){
 let saved;
 Object.defineProperty(f,'seasons',{get(){
  if(saved)return saved;
  const {S,place,g,h,L}=f;
  const P=(S.weather??makeRain(CN,CDX))(toCoarse(g,h),place.classes,12);
  saved=seasons({...f,dx:g.dx,km:i=>L.ground.inland[i]/1000,
   latitude:i=>place.lat+(SHEET.h/2-g.Y[i])/111320,
   precip:(m,i)=>fromCoarse(P[m],g.X[i],g.Y[i])});
  return saved;
 }});
 return f;
}
export function finish(w, dx = 604, { log = () => {}, polish = 30, inciseOutlets = true, drainExposed = true, normalRim = false, southRows = 0, padding, substeps = 1, iceSubsteps = substeps, routing = 'interval', feedback = 'interval', movingSills = false, projectedWet = false, forwardOnly = false, nonlinear, inspect, beforeSolve, record, marineLimit = 'off' } = {}) {
  // Diagnostic runs must stay inside the coarse interpolation domain.
  if (!Number.isSafeInteger(southRows) || southRows < 0) throw new RangeError('Invalid south extension');
  if (![substeps, iceSubsteps].every(n => Number.isInteger(n) && n > 0)) throw new RangeError('Invalid fine subdivisions');
  if (!['interval', 'step'].includes(feedback)) throw new RangeError('Unknown feedback schedule');
  if (!['interval', 'step', 'fixed'].includes(routing)) throw new RangeError('Unknown routing schedule');
  const T0 = Date.now(), { S, place } = w, g = makeGrid(dx, 30e3, southRows, padding), { nx, ny, N } = g;
  for (const [side, cells] of Object.entries(g.padding)) {
    if (cells && 30e3 + (cells + 1) * dx > w.g.margin + (w.g.padding?.[side] ?? 0) * w.g.dx - 2 * w.g.dx)
      throw new RangeError('Outside parent on ' + side);
  }
  const begin = w.elapsed, L = layers(g, S, false, begin), h = F64(N), run = F64(N), rock = F64(N), rise = F64(N), before = F64(N), look = columnReader(w, L), gate = new Uint8Array(N);
  const fineYears = S.years - begin - iceYears;
  if (!(fineYears > 0) || !Number.isInteger(polish) || polish <= 0) throw new RangeError('Reserve fine steps before the sea-level record');
  const wetf = F64(w.g.N); for (let i = 0; i < w.g.N; i++) wetf[i] = w.lem.wet[i];
  for (let i = 0; i < N; i++) { const [a, b, c, d, e] = look(i, g.X[i], g.Y[i], wetf); h[i] = a; L.gone[i] = b; L.loose[i] = c; L.lava[i] = d; L.surface(i); const x = i % nx, y = i / nx | 0; if (x === 0 || y === 0 || x === nx - 1 || y === ny - 1) { if (h[i] <= 0 && e > .5) gate[i] = 1; } }
  settleFaults(L.ground.rises || [], w.back, g); const open = doors(g, h, gate), now = F64(N);
  w.sky(h, g, L.ground, run);
  // every river that crosses into this smaller ground goes on in it, over the lowest edge cell near where it crossed
  const into = noInflow(N), inIt = i => { const x = Math.floor((w.g.X[i] + g.margin) / dx) + g.padding.west, y = Math.floor((w.g.Y[i] + g.margin) / dx) + g.padding.north; return x >= 0 && y >= 0 && x < nx && y < ny ? y * nx + x : -1; };
  const supply = externalSupply(w, inIt);
  for (let i = 0; i < w.g.N; i++) { const at = inIt(w.lem.down[i]); if (inIt(i) >= 0 || at < 0 || w.lem.wet[i] || w.lem.wet[w.lem.down[i]]) continue;
    const { area, water, mud } = supply(i); if (area < NUM.taken) continue;
    const x = at % nx, y = at / nx | 0, r = Math.ceil(2 * w.g.dx / dx); let b = -1; for (let q = -r; q <= r; q++) for (let p = -r; p <= r; p++) { const a = x + p, c = y + q, j = c * nx + a; if (a < 0 || c < 0 || a >= nx || c >= ny || (a && c && a < nx - 1 && c < ny - 1) || gate[j]) continue; if (b < 0 || h[j] < h[b]) b = j; }
    if (b < 0) continue; open[b] = 0; if (!into.A[b]) into.list.push(b); into.A[b] += area; into.Q[b] += water; into.P[b] += mud; }
  // A falling sea exposes drainage paths beyond the cropped grid. Use
  // the same 45 km lows as land outlets, excluding incoming catchments.
  const ring = perimeter(g), inner = landward(g, L.ground.inland, normalRim), reach = Math.round(45e3 / dx);
  if (drainExposed) for (const i of ring) if (inner[i]) open[i] = 0;
  let fallback = -1;
  const refreshShore = sea => {
    if (!drainExposed) return;
    if (fallback >= 0) open[fallback] = 0;
    fallback = -1;
    let drains = false, lowest = -1;
    for (let k = 0; k < ring.length; k++) {
      const i = ring[k];
      if (into.A[i]) continue;
      if (lowest < 0 || h[i] < h[lowest]) lowest = i;
      if (gate[i]) open[i] = h[i] > sea && !inner[i] && edgeLow(h, ring, k, reach) ? 1 : 0;
      if (open[i] || (gate[i] && h[i] <= sea)) drains = true;
    }
    // The priority flood needs a seed even if every candidate faces
    // inland during low water. Prefer the lowest non-inlet on the rim.
    if (!drains && lowest >= 0) { fallback = lowest; open[lowest] = 1; }
  };
  const lem = makeLem({ keys:g.keys, nx, ny, dx, n: N_EXP, G, far: g.far, gate, bed: channelDepth, inflow: into, storm:S.storm,inlandSpill:inlandBoundary(S,g,inner), lakeFloor:'shared', movingSills, projectedWet, forwardOnly }), spread = makeSea(g, gate, into, inner, marineLimit), brought = F64(N);
  // the crust goes on answering here as it did in growth: the push fades under a heavy belt, and the ground bends under the change in load
  const bend = makeBend(S.Te), support=rootSupport(S,g,bend,L.ground,open,gate), sag = () => Float64Array.from(bend(toCoarse(g, support?h.map((v,i)=>weigh(v)-support.displacement(i)):h.map(weigh)))), bent = F64(N); let was = sag(), since = 0, clock = begin, broad = w.broad;
  const answer = () => {
    const is = sag(), move = is.map((v, i) => (was[i] - v) / since); was = is; since = 0; broad = wider(g, h);
    for (let i = 0; i < N; i++) { bent[i] = fromCoarse(move, g.X[i], g.Y[i]); }
  };
  const outlets = ring;
  let delivered = 0, eroded = 0;
  // One random field per original fine interval, including each sea-level
  // interval. 'step' reproduces the former draws. 'fixed' holds the graph
  // and shore between subdivisions for a separate integration control.
  let epoch = 0;
  let mud; const act = (years, steps, sea, divisions) => {
    const dt = years / steps;
    for (let t = 0; t < steps; t++) {
      const first = t % divisions === 0;
      if (first) epoch++;
      const located=S.locate?.(L.ground,g,h,clock,dt);
      const keep = !located && routing === 'fixed' && !first;
      if (!keep) refreshShore(sea);
      rising(L.ground, clock + dt / 2, now, g, broad, false, dt);
      for (let i = 0; i < N; i++) { if (open[i] || gate[i]) now[i] = 0; rock[i] = w.erode * L.kind(i).weak; rise[i] = (now[i] + bent[i]) * dt; before[i] = h[i]; }
      support?.step(clock,dt,broad,rise);
      // Live views, valid only for this callback. Never reroute to observe.
      const note = record && (stage => record({stage, epoch, part:t % divisions, divisions,
        clock, dt, sea, h, rise, rock, bent, lem, L, open, gate, fallback, into, g}));
      note?.('forcing');
      beforeSolve?.({epoch, dt, sea, h, rise, rock, runoff:run, open, lem, into});
      lem.step(h, dt, { rise, rock, runoff: run, sea, open, keep, nonlinear,
        beforeSlides: note && (() => note('river')),
        epoch: routing === 'step' ? undefined : epoch });
      note?.('slide');
      // The terminal has already moved with the crust. Cut relative to
      // current sea level and let settle charge the cut to the column.
      for (const i of outlets) {
        if (!open[i] || lem.wet[i]) continue;
        delivered += lem.sedIn[i];
        if (!inciseOutlets || h[i] <= sea || lem.Q[i] <= 0) continue;
        const cut = Math.max(0, -leave(h[i] - sea, 0, rock[i] / (1 + G), lem.Q[i], dt, S.storm));
        h[i] -= cut;
        eroded += cut * dx * dx;
      }
      note?.('outlet');
      inspect?.({epoch, part:t % divisions, dt, sea, h, before, rise, lem, L, into, marine:false});
      L.settle(h, before, rise, clock + dt, lem.lake);
      for (let i = 0; i < N; i++) brought[i] = lem.wet[i] ? lem.sedIn[i] : 0;
      note?.('shelf');
      before.set(h); spread(h, brought, L.cap, lem.wet, sea, dt, mud); L.settle(h, before, null, clock + dt);
      if (S.burst) L.burst(clock, dt, h);
      inspect?.({epoch, part:t % divisions, dt, sea, h, before, rise, lem, L, into, marine:true});
      // Refinement used to shift the crustal load and uplift updates
      // partway into an original interval. Keep their reference cadence.
      note?.('marine');
      clock += dt;
      since += dt;
      if ((feedback === 'step' || (t + 1) % divisions === 0) && since >= S.years / 200 * .99) answer();
      note?.('end');
    }
  };
  const gone = L.gone.slice(); act(fineYears, polish * substeps, 0, substeps); const worn = L.gone.map((v, i) => (v - gone[i]) / fineYears); mud = lem.wet.slice(); // the sea draws back, but its bed is still soft mud and goes on creeping
  for (let k = SEA.length - 1; k; k--) act(1000, iceSubsteps, SEA[k - 1], iceSubsteps);
  refreshShore(0);
  w.sky(h, g, L.ground, run); lem.route(h, 0, run, open);
  log(`finished at ${dx} m in ${Date.now() - T0} ms`);
  return withYear({ g, h, run, L, lem, S, place, open, gate, broad, worn, into, elapsed: clock, outletM3: { delivered, eroded }, marineM3: spread.ledger });
}
// A finished land takes a minute to grow and a moment to read back: these few layers are all of it.
export const KEPT = ['h', 'run', 'open', 'gate', 'worn', 'gone', 'loose', 'lava'];
// Save runs as contiguous arrays. The time dictionary is shared across
// cells because each addition is stamped at a simulation step boundary.
const materials = ['river', 'lake', 'marine', 'lava', 'unknown'];
function pack(columns) {
  const offsets = new Uint32Array(columns.length + 1), times = new Map();
  for (let i = 0; i < columns.length; i++) offsets[i+1] = offsets[i] + (columns[i]?.length ?? 0) / 3;
  const count = offsets[columns.length], keys = new Uint32Array(count), depth = F64(count);
  for (let i = 0; i < columns.length; i++) {
    const a = columns[i];
    for (let k = 0, j = offsets[i]; j < offsets[i+1]; k += 3, j++) {
      if (!times.has(a[k])) times.set(a[k], times.size);
      const material = materials.indexOf(a[k+1]);
      if (material < 0) throw new Error('Unknown deposit type');
      keys[j] = times.get(a[k]) * materials.length + material;
      depth[j] = a[k+2];
    }
  }
  return { offsets, times: Float64Array.from(times.keys()), keys, depth };
}
function unpack({offsets, times, keys, depth}, i) {
  if (offsets[i] === offsets[i+1]) return;
  const a = [];
  for (let j = offsets[i]; j < offsets[i+1]; j++)
    a.push(times[Math.floor(keys[j] / materials.length)], materials[keys[j] % materials.length], depth[j]);
  return a;
}
export const keep = f => ({ ...(f.g?.keys ? {padding:f.g.padding} : f.g?.southRows ? { southRows: f.g.southRows } : {}), ...Object.fromEntries(KEPT.map(k => [k, f[k] || f.L[k]])), columns: pack(f.L.columns), memory: f.lem.memory, into: f.into });
export function revive(seed, place, setting, dx, kept) {
  const g = makeGrid(dx, 30e3, kept.southRows, kept.padding), S = setting(stream(seed, 'setting'), bumps(seed), place), L = layers(g, S, true), { h, run, open, gate, worn, into } = kept; for (const k of ['gone', 'loose', 'lava']) L[k].set(kept[k]);
  for (let i = 0; i < g.N; i++) {
    if (kept.columns) L.columns[i] = unpack(kept.columns, i);
    else { // Older saves only know aggregate cover and assume lava below sediment.
      const a = [];
      if (L.lava[i]) a.push(0, 'lava', L.lava[i]);
      if (L.loose[i]) a.push(0, 'unknown', L.loose[i]);
      if (a.length) L.columns[i] = a;
    }
    L.surface(i);
  }
  const lem = makeLem({ keys:g.keys, nx: g.nx, ny: g.ny, dx, n: N_EXP, G, far: g.far, gate, bed: channelDepth, inflow: into }); lem.route(h, 0, run, open); lem.memory = kept.memory;
  return withYear({ g, h, run, L, lem, S, place, open, gate, worn, into });
}
export { climb, THETA };

// New regional lands only. Diagnostic replays still use finish with their
// historical switches. The coarse parent and saved columns are unchanged.
export const regionalCorrections = Object.freeze({
  normalRim:true, movingSills:true, projectedWet:true, forwardOnly:true, marineLimit:'both'
});
