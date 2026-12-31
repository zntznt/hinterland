import { lakePools } from './pool.mjs';
import { sections } from './lake-sections.mjs';
import { bottomsets, taihu } from './bottomsets.mjs';
// Running water on rising rock. Units: metres, years, cubic metres a year.
//
//   dh/dt = U - K (Q^theta S)^n + G (sediment leaving) / area
//
// Q is discharge (runoff summed over the land upstream), S the slope, U the rise of the rock.
// The two-sweep solver follows Hergarten 2020: erosion and deposition are linear in height once
// the steep-slope part, (Q^theta S)^(n-1), is taken from the step before. See research/22-relief.md.
import { NUM } from './numbers.mjs';
export const STAND = Math.tan(32 * Math.PI / 180); // steepest ground that stands, about 32 degrees however fast it rises (Clarke and Burbank 2010; idea from Burbank and others 1996)
export const THETA = 0.45; // m/n, measured over the world's rivers (Ruetenik 2023)
const DX = [1, -1, 0, 0, 1, 1, -1, -1], DY = [0, 0, 1, -1, 1, -1, 1, -1];

// Points sit a little off the centres of their cells, so nothing runs straight along the grid.
export function scatter(nx, ny, dx, keys, west = 0, north = 0) {
  const N = nx * ny, px = new Float64Array(N), py = new Float64Array(N), far = new Float32Array(N * 8);
  const r = (i, k) => { let t = Math.imul(i + 1, 374761393) + k * 668265263 | 0; t = Math.imul(t ^ t >>> 13, 1274126177); t ^= t >>> 16; t = Math.imul(t, 2246822519); return ((t ^ t >>> 13) >>> 0) / 4294967296 - .5; };
  for (let i = 0; i < N; i++) { const id = keys ? keys[i] : i; px[i] = (i % nx - west + .5 + .76 * r(id, 1)) * dx; py[i] = ((i / nx | 0) - north + .5 + .76 * r(id, 2)) * dx; }
  for (let i = 0; i < N; i++) for (let k = 0; k < 8; k++) { const x = i % nx + DX[k], y = (i / nx | 0) + DY[k]; if (x < 0 || y < 0 || x >= nx || y >= ny) continue; const j = y * nx + x; far[i * 8 + k] = Math.hypot(px[i] - px[j], py[i] - py[j]); }
  return { px, py, far };
}

// Lets ground even out between neighbours, a row and then a column at a time, each solved exactly, so nothing is made or lost.
// tie(i, j): how strongly two neighbours pull level, 0 for not at all.
export function makeEven(nx, ny) {
  const A = new Float64Array(Math.max(nx, ny)), B = new Float64Array(Math.max(nx, ny));
  let edge, delta;
  return (h, tie, floor) => {
    if (floor) { edge ??= new Float64Array(A.length); delta ??= new Float64Array(A.length); }
    for (const [n,m,a,b] of [[nx,ny,1,nx],[ny,nx,nx,1]]) for (let q=0; q<m; q++) {
      let was=0, any=false;
      for (let p=0, i=q*b; p<n; p++, i+=a) {
        const next=p+1<n ? tie(i,i+a) : 0, d=1+was+next+(p ? was*A[p-1] : 0);
        if (floor) edge[p]=next;
        A[p]=-next/d;
        B[p]=(h[i]+(p ? was*B[p-1] : 0))/d;
        was=next;
        if (next) any=true;
      }
      if (!any) continue;
      for (let p=n-2; p>=0; p--) B[p]-=A[p]*B[p+1];
      if (floor) {
        // Treat each connected segment independently. Preserve the
        // implicit answer exactly wherever all donor floors hold.
        for (let lo=0, hi; lo<n; lo=hi+1) {
          hi=lo;
          while (edge[hi]) hi++;
          if (hi===lo) continue;
          let limit=false;
          for (let p=lo; p<=hi; p++) if (B[p]<floor(q*b+p*a)) { limit=true; break; }
          if (!limit) continue;
          // Reconstruct signed face transfers from the implicit slopes.
          // Share available cover between both outgoing faces. Only the
          // next sweep can use material arriving during this sweep.
          for (let p=lo; p<hi; p++) edge[p]*=B[p]-B[p+1];
          for (let p=lo; p<=hi; p++) {
            const i=q*b+p*a, available=Math.max(0,h[i]-floor(i));
            const outgoing=Math.max(0,edge[p])+(p>lo ? Math.max(0,-edge[p-1]) : 0);
            const factor=outgoing>available ? available/outgoing : 1;
            if (p>lo && edge[p-1]<0) edge[p-1]*=factor;
            if (edge[p]>0) edge[p]*=factor;
            delta[p]=0;
          }
          for (let p=lo; p<hi; p++) { delta[p]-=edge[p]; delta[p+1]+=edge[p]; }
          for (let p=lo; p<=hi; p++) B[p]=h[q*b+p*a]+delta[p];
        }
      }
      for (let p=0, i=q*b; p<n; p++, i+=a) h[i]=B[p];
    }
  };
}


// A mixed water column moving across one cell. Travel time divided
// by settling time is fall speed times wetted area over discharge.
export function lakeDeposit(load, discharge, area, room, speed = NUM.lakeFall) {
  if (load <= 0 || room <= 0 || speed <= 0) return 0;
  const fraction = discharge > 0 ? -Math.expm1(-speed * area / discharge) : 1;
  return Math.min(room, load * fraction);
}

export function makeLem({ nx, ny, dx, n = 2.3, G = 1, keys, far = scatter(nx, ny, dx, keys).far, gate, bed, inflow, outletStage, inlandSpill, storm, movingSills = false, projectedWet = false, forwardOnly = false, lakeFloor, initial }) {
  // inflow: rivers from beyond the grid, per cell: Q water, A land drained, P rock carried, m3 a year.
  // gate: cells at the edge where the ocean may enter. Low ground it cannot reach is a hollow, not sea.
  const N = nx * ny, s = dx * dx, wet = new Uint8Array(N), stack = new Int32Array(N);
  const F64 = () => new Float64Array(N);
  // Optional exterior spill elevations at land terminals, in metres.
  // A missing entry leaves the bed in control. Marine seeds follow sea.
  // Optional spill boundary. Keep ocean connectivity separate and never
  // export through a supplied river. A submerged land rim spills at sea.
  const exits=inlandSpill?new Uint8Array(N):null;
  const terminal = (i,z,sea) => wet[i] ? sea : exits?.[i] ? Math.max(z,sea) : Math.max(z,outletStage?.[i] ?? -Infinity);
  const fill = F64(), Q = F64(), A = F64(), len = F64(), steep = F64().fill(-1), sedIn = F64();
  const P = F64(), R = F64(), F = F64(), D = F64(), a0 = F64(), X = F64();
  const order = new Int32Array(N), down = new Int32Array(N), par = new Int32Array(N), heap = new Int32Array(N + 1), done = new Uint8Array(N);
  // bed(Q, A): depth of a river's channel. One that has built its bed up by that much leaves it for lower
  // ground (Jerolmack and Mohrig 2007), so a river laying down mud wanders over its plain.
  const built = new Float64Array(N); let hn = 0, count = 0, turn = 0;
  const luck = i => { if (keys) i = keys[i]; let t = Math.imul(i + 1, 374761393) + Math.imul(turn, 668265263) | 0; t = Math.imul(t ^ t >>> 13, 1274126177); t ^= t >>> 16; t = Math.imul(t, 2246822519); return ((t ^ t >>> 13) >>> 0) / 4294967296; };
  const push = i => { let c = hn++; while (c) { const p = (c - 1) >> 1; if (fill[heap[p]] <= fill[i]) break; heap[c] = heap[p]; c = p; } heap[c] = i; };
  const pop = () => {
    const t = heap[0], i = heap[--hn]; let c = 0;
    for (;;) { let k = 2 * c + 1; if (k >= hn) break; if (k + 1 < hn && fill[heap[k + 1]] < fill[heap[k]]) k++; if (fill[heap[k]] >= fill[i]) break; heap[c] = heap[k]; c = k; }
    heap[c] = i; return t;
  };

  // Where water goes: fill hollows to their rim, then send each cell to its steepest neighbour.
  function route(h, sea, runoff, open, domain, epoch = turn + 1) {
    // A finer solver can revisit the same interval without redrawing
    // flat drainage and channel switches. Save the last epoch for replay.
    mustRoute = false; turn = epoch;
    done.fill(0); hn = 0; count = 0;
    if (gate) {
      wet.fill(0); let a = 0; for (let i = 0; i < N; i++) if (gate[i] && h[i] <= sea) { wet[i] = 1; stack[a++] = i; }
      while (a) { const i = stack[--a], x = i % nx, y = (i / nx) | 0; for (let k = 0; k < 8; k++) { const c = x + DX[k], e = y + DY[k]; if (c < 0 || e < 0 || c >= nx || e >= ny) continue; const j = e * nx + c; if (!wet[j] && h[j] <= sea) { wet[j] = 1; stack[a++] = j; } } }
    } else for (let i = 0; i < N; i++) wet[i] = h[i] <= sea ? 1 : 0;
    for (let i = 0; i < N; i++) if ((!domain || domain[i]) && (wet[i] || (open && open[i]))) { fill[i] = terminal(i,h[i],sea); par[i] = i; done[i] = 1; push(i); }
    // Existing outlets flood first up to each inland rim level. A rim cell
    // already reached has a path no higher than itself. Only a strictly
    // lower, still closed sill can drain a basin. Reuse the same routing epoch.
    let rim,at=0;
    if(inlandSpill){
      exits.fill(0);
      rim=inlandSpill.indices.filter(i=>!done[i]&&!inflow?.A[i]&&(!domain||domain[i]));
      rim.sort((a,b)=>h[a]-h[b]||a-b);
    }
    while (hn || (rim && at<rim.length)) {
      if(rim){
        while(at<rim.length && done[rim[at]])at++;
        if(at<rim.length){
          const j=rim[at],sill=Math.max(h[j],sea);
          if(!hn || sill+1e-3<fill[heap[0]]){
            at++;fill[j]=sill;par[j]=j;done[j]=exits[j]=1;push(j);
            inlandSpill.stats.openings++;
          }
        }
        if(!hn)break;
      }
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
          for (let k = 0; k < 8; k++) { const c = x + DX[k], e = y + DY[k]; if (c < 0 || e < 0 || c >= nx || e >= ny || (domain && !domain[e * nx + c])) continue; const v = fill[i] - fill[e * nx + c]; if (v > 0) W += v / far[i * 8 + k]; }
          let u = luck(i) * W;
          for (let k = 0; k < 8 && W; k++) { const c = x + DX[k], e = y + DY[k]; if (c < 0 || e < 0 || c >= nx || e >= ny || (domain && !domain[e * nx + c])) continue; const j = e * nx + c, v = fill[i] - fill[j]; if (v > 0 && (u -= v / far[i * 8 + k]) <= 0) { b = j; l = far[i * 8 + k]; break; } }
        }
      }
      down[i] = b; len[i] = l;
    }
    for (let i = 0; i < N; i++) { A[i] = s; Q[i] = s * (runoff ? runoff[i] : 1); }
    if (inflow) for (let i = 0; i < N; i++) if (inflow.A[i]) { A[i] += inflow.A[i]; Q[i] += inflow.Q[i]; }
    for (let q = count - 1; q >= 0; q--) { const i = order[q]; if (down[i] !== i) { A[down[i]] += A[i]; Q[down[i]] += Q[i]; } }
  }

  // Shared pools reserve space within each solve, then distribute fines by remaining depth.
  if (projectedWet && !movingSills) throw new RangeError('Projected wetness needs moving sills');
  const projected = movingSills ? F64() : null;
  if (lakeFloor !== undefined && lakeFloor !== 'sections' && lakeFloor !== 'shared') throw new RangeError('Unknown lake floor rule');
  const pool = lakeFloor === 'shared' ? lakePools(nx,ny,s) : null;
  const mix = pool ?? (lakeFloor ? bottomsets(nx, ny, s, sections(nx,ny,down)) : null);
  const stage = mix ? projected ?? F64() : null;
  const lake = new Uint8Array(N), spill = F64(), deposit = F64();

  // One step of dt years. rise: metres of rock uplift in the step, per cell. rock: K per cell.
  const slid = new Float64Array(N);
  const potential = forwardOnly ? F64() : null;
  let sweeps = 0;
  let trial, scale, errors, stats, mustRoute = false;
  function step(h, dt, { rise, rock, sea = 0, runoff, open, keep = false, epoch, coefficient, nonlinear, maxIterations = 96, beforeSlides }) {
    stats = undefined;
    if (nonlinear) {
      if (!['newton','picard'].includes(nonlinear) || coefficient || !(n >= 1) ||
          !Number.isInteger(maxIterations) || maxIterations < 1) throw new Error('Invalid nonlinear solve');
      trial ??= F64(); scale ??= F64(); errors ??= F64();
      errors.fill(0);
    }
    if (keep && mustRoute) throw new Error('Reroute after rejected nonlinear step');
    // Routing can reset channel history. Restore it on numerical rejection.
    const saved = nonlinear && !keep ? {turn, built:built.slice(), Q:Q.slice(), A:A.slice()} : null;
    function reject(message) {
      if (saved) {
        turn = saved.turn; built.set(saved.built); Q.set(saved.Q); A.set(saved.A);
        mustRoute = true;
      }
      throw new Error(message);
    }
    // keep: use the last step's rivers, which move far more slowly than heights do
    if (!keep) route(h, sea, runoff, open, undefined, epoch);
    else for (let q = 0; q < count; q++) { const i = order[q], b = down[i]; fill[i] = b === i ? terminal(i,h[i],sea) : Math.max(h[i], fill[b] + 1e-6); }
    for (let i = 0; i < N; i++)
      lake[i] = !wet[i] && down[i] !== i && fill[i] > h[i] + 1e-3;
    if (mix && !projected) for(let q=0;q<count;q++) {
      const i=order[q], b=down[i];
      stage[i]=b===i ? terminal(i,h[i],sea) : Math.max(h[i],stage[b]);
    }
    // Project the spill along the current path after vertical ground
    // motion. An ocean outlet stays at sea level. Ignore the tiny random
    // slopes used for routing. Erosion and a new path wait for rerouting.
    if (projected) for (let q = 0; q < count; q++) {
      const i = order[q], b = down[i], z = h[i] + rise[i];
      projected[i] = b === i ? terminal(i,z,sea) : Math.max(z, projected[b]);
      // A basin filled to its rim last step can gain room immediately.
      // Test the projected bed without the artificial flat-routing gradient.
      if (projectedWet && !wet[i] && b !== i && projected[i] - z > 1e-9) lake[i] = 1;
    }
    pool?.prepare(lake, stage, h, rise);
    // With a fixed graph an implicit step can reverse a slope. The linear
    // erosion term would then manufacture deposit and send negative load
    // downstream. Solve again with incision disabled on those links.
    // Hold slope memory and pending slide input fixed across iterations.
    let out;
    sweeps = 0;
    for (;;) {
      pool?.reset();
      for (let i = 0; i < N; i++) { P[i] = slid[i] / dt + (inflow ? inflow.P[i] : 0); R[i] = 0; sedIn[i] = 0; }
      out = 0;
      for (let q = count - 1; q >= 0; q--) {
        const i = order[q], b = down[i], u = rise[i] / dt;
        if (b === i) { D[i] = -1; X[i] = 0; sedIn[i] = P[i] * dt; out += P[i] * dt; continue; }
        let q0, q1;
        if (lake[i]) {
          const room = Math.max(0, (stage ?? projected ?? fill)[i] - h[i] - rise[i]) * s;
          const kept = pool ? pool.retain(i, lakeDeposit(P[i]*dt, Q[i], s, Infinity, taihu))
            : lakeDeposit(P[i] * dt, Q[i], s, room, mix ? taihu : undefined);
          deposit[i] = kept / s;
          spill[i] = q0 = P[i] - kept / dt;
          D[i] = -2; a0[i] = rise[i]; q1 = F[i] = 0;
        } else {
          // Linearize C*d^n on the positive part of the end drop.
          let offset = 0;
          if (nonlinear) {
            if (!sweeps) {
              scale[i] = rock[i] * Math.pow(Math.pow(Q[i], THETA) / len[i], n);
              trial[i] = Math.max(0, h[i] - (lake[b] || down[b] === b ? fill[b] : h[b]));
            }
            const d = trial[i];
            F[i] = d > 0 ? scale[i] * Math.pow(d,n-1) : 0;
            if (nonlinear === 'newton') {
              offset = (n-1)*F[i]*d;
              F[i] *= n;
            }
          } else if (!sweeps) {
            const Qm = Math.pow(Q[i], THETA), hb = Math.max(h[b], fill[b]), S = Math.max((h[i] - hb) / len[i], 1e-7);
            let ke = storm ? (1+G)*storm(rock[i]/(NUM.K*(1+G)),Qm*S) : rock[i] * Math.pow(Math.max(Qm * S, 1e-3), n - 1);
            // Diagnostic overrides run once per active reach, outside retries.
            if (coefficient) ke = coefficient(i, ke, steep[i], dt);
            else if (steep[i] > 0) ke = Math.sqrt(ke * steep[i]);
            steep[i] = ke;
            F[i] = ke * Qm / len[i];
            if (potential) potential[i] = F[i];
          }
          const g = G / A[i], base = lake[b] || down[b] === b ? fill[b] : h[b];
          D[i] = 1 / dt + F[i] - g * (R[i] - s / dt);
          a0[i] = u - F[i] * (h[i] - base) + g * (P[i] + s * u);
          if (nonlinear) a0[i] += offset;
          q0 = P[i] + s * u + (R[i] - s / dt) * a0[i] / D[i]; q1 = lake[b] ? 0 : (R[i] - s / dt) * F[i] / D[i];
        }
        P[b] += q0; R[b] += q1;
      }
      for (let q = 0; q < count; q++) { const i = order[q], b = down[i]; if (b !== i) X[i] = D[i] === -2 ? a0[i] : (a0[i] + F[i] * (D[b] < 0 ? 0 : X[b])) / D[i]; }
      sweeps++;
      if (nonlinear) {
        let residual = 0, worst = -1, minLoad = 0;
        for (let q = 0; q < count; q++) {
          const i = order[q], b = down[i];
          if (b === i || lake[i]) continue;
          const drop = Math.max(0, (h[i] - (D[b] < 0 ? fill[b] : h[b])) + (X[i] - (D[b] < 0 ? 0 : X[b])));
          const erosion = dt*scale[i]*Math.pow(drop,n);
          const outgoing = (P[i]+R[i]*X[i])*dt - s*(X[i]-rise[i]);
          const settled = G*outgoing/A[i];
          const err = errors[i] = Math.abs(X[i]-rise[i]+erosion-settled);
          const normalized = err/Math.max(1, Math.abs(X[i]-rise[i]), erosion, Math.abs(settled));
          if (!Number.isFinite(normalized)) reject('Nonfinite incision at '+i);
          if (normalized > residual) { worst = i; residual = normalized; }
          minLoad = Math.min(minLoad, outgoing);
          // Damp Picard and limit Newton jumps when a reach switches on.
          trial[i] = nonlinear === 'picard' ? .55*trial[i]+.45*drop :
            drop > 2*trial[i]+1 ? .5*(trial[i]+drop) : drop;
        }
        stats = {iterations:sweeps,residual,worst,minLoad,errors};
        if (residual < 1e-10 && minLoad >= -1e-5) break;
        if (sweeps >= maxIterations) reject(nonlinear+' failed at '+worst+' residual '+residual+' load '+minLoad);
        continue;
      }
      if (!potential) break;
      let changed = false;
      for (let q = 0; q < count; q++) {
        const i = order[q], b = down[i];
        if (b === i || lake[i] || potential[i] === 0) continue;
        const base = D[b] < 0 ? fill[b] : h[b] + X[b];
        const drop = (h[i] + X[i]) - base;
        if (F[i] && drop < 0) { F[i] = 0; changed = true; }
        else if (!F[i] && drop > 1e-9) { F[i] = potential[i]; changed = true; }
      }
      if (!changed) break;
      if (sweeps >= 64) throw new Error('Flow-direction solve failed to settle');
    }
    mustRoute = false;
    if(inlandSpill)for(const i of inlandSpill.indices)if(exits[i]){
      inlandSpill.stats.sediment+=sedIn[i];
      inlandSpill.stats.water+=Q[i]*dt;
    }
    slid.fill(0);
    for (let q = 0; q < count; q++) { const i = order[q]; if (down[i] === i) h[i] += rise[i]; else { h[i] += X[i]; built[i] = Math.max(0, built[i] + X[i] - rise[i]); } }
    mix?.settle(lake, stage, h, deposit);
    for (let i = 0; i < N; i++) if (lake[i]) h[i] += deposit[i];
    beforeSlides?.();
    // slopes too steep to stand come down; the river below carries the fall away from the next step on
    for (let q = 0; q < count; q++) { const i = order[q], b = down[i]; if (b === i || wet[i] || lake[i]) continue; const most = h[b] + STAND * len[i]; if (h[i] > most) { slid[b] += (h[i] - most) * s; h[i] = most; } }
    return out; // cubic metres that reached the sea or left the edge
  }
  // rock a river takes out of cell i, m3 a year, over the step just done
  const sent = (i, rise, dt) => {
    if (wet[i]) return 0;
    if (lake[i]) return spill[i];
    return Math.max(0, P[i] + R[i] * X[i] + s * (rise[i] - X[i]) / dt);
  };
  // Signed volumes for the last solve, before the separate slope limiter.
  // Incoming includes material released by slides in the preceding step.
  const balance = (i, rise, dt) => {
    const incoming = (P[i] + R[i] * X[i]) * dt;
    const stored = down[i] === i ? 0 : s * (lake[i] ? deposit[i] : X[i] - rise[i]);
    if (mix) {
      const lateral = mix.lateral[i];
      return { incoming, lateral, outgoing: incoming - stored + lateral, stored, nextSlide: slid[i] };
    }
    return { incoming, outgoing: incoming - stored, stored, nextSlide: slid[i] };
  };
  // Fork at a routing boundary. A replay must route its first step.
  // Forcing and geometry are shared read-only. The evolving arrays are private.
  if (initial) {
    steep.set(initial.steep); slid.set(initial.slid); built.set(initial.built);
    Q.set(initial.Q); A.set(initial.A); turn = initial.turn;
  }
  const fork = ({bounded = forwardOnly, rewet = projectedWet} = {}) => makeLem({
    nx, ny, dx, n, G, keys, far, gate, bed, inflow, outletStage, inlandSpill, storm, movingSills, lakeFloor, forwardOnly:bounded, projectedWet:rewet,
    initial:{steep, slid, built, Q, A, turn}});
  return { nx, ny, dx, N, step, route, sent, balance, fork, get G() { return G; }, get stats() { return stats; }, get sweeps() { return sweeps; }, wet, exits, reached: done, lake, fill, Q, A, down, len, order, sedIn, get count() { return count; },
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
