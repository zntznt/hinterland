// Paints a grown land with the live map's own light, colours and textures. node paint.mjs <land dir>
import fs from 'node:fs';
import { rlNoise, rlSmooth as S, rlBlur, rlGully } from '../../src/relief.mjs';
const D = process.argv[2], M = JSON.parse(fs.readFileSync(`${D}/meta.json`)), { W, H } = M, N = W * H, px = 1600 / W, mpp = 483200 / W; // px: map units to a pixel
const F = n => { const b = fs.readFileSync(`${D}/${n}.f32`), a = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); for (let i = 0; i < N; i++) if (a[i] !== a[i]) a[i] = i ? a[i - 1] : 0; return a; };
const h = F('h'), rain = F('rain'), dryness = F('thirst'), warm = F('warm'), firn = F('firn'), deep0 = F('deep'), tree = F('tree'), leach = F('leach'), temp = F('temp'), seaM = F('sea'), rock = F('rock'), loose = F('loose'), marshM = F('marsh'), brine = F('brine'), noise = rlNoise(M.seed * 7 + 3);
// the live map's palette
const LAND = { grass: [205, 212, 160], steppe: [226, 218, 178], bare: [228, 206, 170], moor: [192, 192, 158], marsh: [170, 198, 166] }, WOODS = [101, 131, 88], FIR = [77, 111, 86], SNOW = [229, 236, 244];
const STONE = { granite: [196, 182, 172], gneiss: [172, 160, 152], slate: [142, 144, 152], quartzite: [206, 196, 180], greenstone: [140, 150, 136], lava: [128, 118, 114], limestone: [214, 208, 192], sandstone: [208, 172, 132], shale: [164, 154, 142], youngSand: [212, 192, 152], clay: [188, 176, 150], loose: [214, 204, 170] };
const stone = M.kinds.map(k => STONE[k]);
// hungry ground: sour sandy soils carry thin woods and heath, limy and dark rocks the best (research/25)
const HUNGRY = { quartzite: .42, sandstone: .24, granite: .16, gneiss: .08, youngSand: .16 }, hungry = Float32Array.from(rock, (v, i) => loose[i] > 1 ? 0 : (HUNGRY[M.kinds[v | 0]] || 0) * S(0, 400, leach[i])); rlBlur(hungry, W, H, 3);
const tint = [0, 1, 2].map(k => { const a = Float32Array.from(rock, v => (stone[Math.max(0, v | 0)] || STONE.gneiss)[k]); rlBlur(a, W, H, 2); return a; }); // one rock passes into the next under its own soil
const LEAF = [[112, 146, 90], [96, 134, 86], [134, 158, 90], [90, 126, 96], [146, 158, 104]], FIRS = [[74, 114, 92], [84, 118, 92], [96, 128, 96]];
const pick = (P, u) => { u = Math.max(0, Math.min(.9999, u)) * (P.length - 1); const a = u | 0, f = u - a; return P[a].map((v, k) => v + (P[a + 1][k] - v) * f); };
const g = Float32Array.from(h, v => Math.max(0, v)); rlBlur(g, W, H, 1);
const near = g.slice(); rlBlur(near, W, H, 4); const wide = g.slice(); rlBlur(wide, W, H, 14);
// valleys too small for the grid are there in the ground's own sums; they are drawn where it is steep enough to hold them
const fine = new Float32Array(N), slope = new Float32Array(N);
for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
  const i = y * W + x; if (seaM[i] > .5) continue; const gx = (near[i + 1] - near[i - 1]) / 2 / mpp, gy = (near[i + W] - near[i - W]) / 2 / mpp, m = Math.hypot(gx, gy); slope[i] = m; if (m < .004) continue;
  const wx = x * px * 3.2, wy = y * px * 3.2, bend = .8 * noise(wx * .05, wy * .05 + 40), ux = (gx - bend * gy) / m, uy = (gy + bend * gx) / m, cut = .4 + .6 * S(-.5, .6, noise(wx * .02 + 9, wy * .02));
  fine[i] = Math.min(260, 1500 * m) * cut * .5 * rlGully(wx + 2 * noise(wx * .11, wy * .11), wy + 2 * noise(wx * .11 + 7, wy * .11), ux, uy, px * 2.2, 0);
}
const z = Float32Array.from(g, (v, i) => v + fine[i]), out = new Uint8Array(N * 3);
const L1 = [-.6, -.6, .53], L2 = [-.95, .1, .3], L3 = [.05, -.95, .3], flat = .66 * L1[2] + .17 * (L2[2] + L3[2]), mix = (c, t, a) => { c[0] += (t[0] - c[0]) * a; c[1] += (t[1] - c[1]) * a; c[2] += (t[2] - c[2]) * a; };
const light = (gx, gy) => { const m = 1 / Math.sqrt(gx * gx + gy * gy + 1), d = L => Math.max(0, (-gx * L[0] - gy * L[1] + L[2]) * m); return .66 * d(L1) + .17 * (d(L2) + d(L3)) - flat; };
const deep = Float32Array.from(h, (v, i) => seaM[i] > .5 ? Math.max(0, -v) : 0); rlBlur(deep, W, H, 2);
const shore = Float32Array.from(seaM, v => v > .5 ? 0 : 1); rlBlur(shore, W, H, 5);
const T = [[198, 226, 230], [172, 210, 222], [148, 193, 212], [128, 177, 200], [111, 161, 189], [97, 146, 177]]; // shelf to deep
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const i = y * W + x, o = i * 3, X = x * px, Y = y * px, l = x ? i - 1 : i, r = x < W - 1 ? i + 1 : i, u = y ? i - W : i, d = y < H - 1 ? i + W : i; let c;
  if (seaM[i] > .5) { // stepped tints with softened risers, as printed charts have them, at 20, 50, 100, 200 and 1,500 m
    const q0 = deep[i] * (1 + .16 * noise(X * .05, Y * .05)) + 3 * noise(X * .02, Y * .02 + 5), q = Math.min(4.999, Math.max(0, S(8, 28, q0) + S(42, 60, q0) + S(88, 118, q0) + S(170, 420, q0) + S(1200, 2100, q0))), a = q | 0, f = q - a;
    const lit = Math.max(-1, Math.min(1, (deep[l] - deep[r] + deep[u] - deep[d]) * -.05 / (1 + deep[i] * .004))), v = 3 * noise(X * .02, Y * .02 + 6) + 11 * lit + 14 * S(0, .5, shore[i]);
    c = T[a].map((p, k) => p + (T[a + 1][k] - p) * f + v);
  } else {
    const n1 = noise(X * .018, Y * .018 + 40), n2 = noise(X * .05 + 40, Y * .05), n3 = noise(X * .16, Y * .16 + 3), e = g[i], lie = wide[i] - z[i], hollow = S(5, 90, lie) - S(5, 90, -lie), north = Math.max(-1, Math.min(1, 6 * (near[d] - near[u]) / 2 / mpp)), stp = slope[i];
    // water to live on, set against what the air takes: hollows and slopes away from the sun keep more
    const wet = rain[i] / Math.max(150, dryness[i]) * (1 + .22 * hollow + .16 * north + .2 * n1 + .16 * n2), p = rain[i] * (1 + .22 * hollow + .16 * north + .2 * n1 + .16 * n2);
    const poor = hungry[i], grow = S(4.6, 7.4, warm[i] + 1.1 * n2 + .7 * n3), wood = Math.min(1, tree[i] * (1 + .22 * hollow + .16 * north + .2 * n1 + .16 * n2)) * S(.42, .85, wet) * grow * (1 - poor * S(-.4, .5, n1 + n2)), fir = S(9, 2, temp[i] + 1.5 * n2);
    const st = [tint[0][i], tint[1][i], tint[2][i]], n0 = noise(X * .007 + 9, Y * .007);
    c = [...LAND.bare]; mix(c, st, .34 * (loose[i] > 1 ? .25 : 1)); mix(c, LAND.steppe, S(.12, .36, wet)); mix(c, LAND.grass, S(.4, .75, wet)); mix(c, LAND.moor, .8 * (1 - S(6, 10, warm[i])));
    if (loose[i] > 1 && stp < .004) mix(c, LAND.marsh, .6 * S(.8, 1.5, wet) * S(-.1, .5, n2 + .5 * hollow));
    const fen = marshM[i] * S(.7, 1.2, wet); if (fen > 0) mix(c, LAND.marsh, .8 * fen); if (poor) mix(c, [186, 178, 146], poor * S(.5, 1, wet)); // heath
    if (brine[i] > .4) mix(c, [236, 230, 216], .85 * S(.4, .8, brine[i] + .3 * n3)); // salt left by water with no way out
    const mot = 5 * noise(X * .012, Y * .012 + 80) + 4 * n2 + 3 * n3; c[0] += mot; c[1] += mot; c[2] += .6 * mot;
    // woods stand in stands, with glades between
    const stand = wood * (1 - .7 * fen) * S(.12, .62, wood + .42 * n2 + .3 * n3 + .22 * n1) * (1 - .55 * S(.34, .62, n2 + .5 * n3) * (1 - S(.02, .08, stp)));
    let gx = (z[r] - z[l]) / 2 / mpp * 9, gy = (z[d] - z[u]) / 2 / mpp * 9;
    if (stand > .05) { const q = .34 * stand; gx += q * noise(X * 1.05, Y * 1.05); gy += q * noise(X * 1.05 + 50, Y * 1.05); }
    gx += .05 * noise(X * .4, Y * .4 + 11); gy += .05 * noise(X * .4 + 11, Y * .4);
    const cq = 1 / (1 + .42 * Math.hypot(gx, gy)); gx *= cq; gy *= cq; const fall = Math.hypot(gx, gy);
    const bare = Math.min(1, .9 * S(.10, .30, stp) * (1 - .55 * stand) + .8 * (1 - grow) + .7 * S(.35, .08, deep0[i]) + .25 * (1 - S(.1, .5, wet))); mix(c, st, .8 * bare);
    const leaf = pick(LEAF, .42 + .4 * n1 + .3 * n0 - .22 * (wet - 1) + .16 * n3), pine = pick(FIRS, .5 + .5 * n2); for (let k = 0; k < 3; k++) leaf[k] += (pine[k] - leaf[k]) * fir;
    mix(c, leaf, .8 * stand * (1 - .4 * S(.2, .4, stp)));
    const mist = .2 * S(.7, 1.3, wet) * S(-.1, .6, n1 + .6 * hollow) * (1 - S(.02, .1, stp)); if (mist > 0) mix(c, [214, 226, 206], mist); // damp air over low ground
    let s = light(gx, gy); s = s * (.85 + .75 * S(150, 1500, e)) + Math.max(-.14, Math.min(.1, -lie / 900));
    // snow stays where a year's snowfall is more than its warm months can melt
    const sn = S(-500, 500, firn[i] - 900 * S(.35, .7, stp) + 500 * hollow - 500 * Math.max(-.5, Math.min(.5, s)) + 420 * n2 + 300 * n3);
    if (sn > 0) { mix(c, SNOW, sn); if (s > 0) s *= 1 - .6 * sn; }
    if (s > 0) { const t = .8 * (1 - Math.exp(-s * 2.2)); c[0] += (255 - c[0]) * t; c[1] += (250 - c[1]) * t; c[2] += (232 - c[2]) * t * .9; } else mix(c, [70, 78, 104], .62 * (1 - Math.exp(s * 2.6))); // warm light, cool shade
  }
  out[o] = Math.max(0, Math.min(255, c[0])); out[o + 1] = Math.max(0, Math.min(255, c[1])); out[o + 2] = Math.max(0, Math.min(255, c[2]));
}
fs.writeFileSync(`${D}/paint.rgb`, out);
