// Chance with a name: every thing drawn has its own stream, so adding one draw never moves another.
export function stream(seed, name) {
  let h = 2166136261 ^ seed; for (let i = 0; i < name.length; i++) h = Math.imul(h ^ name.charCodeAt(i), 16777619);
  let s = h >>> 0;
  const u = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const normal = () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u());
  return { seed, u, normal, between: (a, b) => a + (b - a) * u(), logn: (median, sigma) => median * Math.exp(sigma * normal()), pick: a => a[a.length * u() | 0] };
}
// Smooth bumps fixed to the ground, not to the cells. cell: metres between bumps.
export function bumps(seed) {
  const at = (x, y) => { let t = Math.imul(x, 374761393) + Math.imul(y, 668265263) ^ seed; t = Math.imul(t ^ t >>> 13, 1274126177); t ^= t >>> 16; t = Math.imul(t, 2246822519); t ^= t >>> 13; return (t >>> 0) / 4294967296 * 2 - 1; };
  const f = t => t * t * t * (t * (t * 6 - 15) + 10);
  return (x, y, cell) => { x /= cell; y /= cell; const a = Math.floor(x), b = Math.floor(y), u = f(x - a), v = f(y - b); return (at(a, b) * (1 - u) + at(a + 1, b) * u) * (1 - v) + (at(a, b + 1) * (1 - u) + at(a + 1, b + 1) * u) * v; };
}
