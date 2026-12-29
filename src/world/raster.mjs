// Scattered ground onto an even picture grid: every little triangle between neighbours, exactly.
export function raster(g, a, W, H, w, h) {
  const out = new Float32Array(W * H).fill(NaN), sx = W / w, sy = H / h, { nx, ny, X, Y } = g, odd = (g.padding?.west ?? 0) + (g.padding?.north ?? 0); // padding cells must not flip the diagonals
  const tri = (i, j, k) => {
    const x0 = X[i] * sx, y0 = Y[i] * sy, x1 = X[j] * sx, y1 = Y[j] * sy, x2 = X[k] * sx, y2 = Y[k] * sy, D = (y1 - y2) * (x0 - x2) + (x2 - x1) * (y0 - y2); if (!D) return;
    const a0 = Math.max(0, Math.ceil(Math.min(x0, x1, x2) - .5)), a1 = Math.min(W - 1, Math.floor(Math.max(x0, x1, x2) - .5)), b0 = Math.max(0, Math.ceil(Math.min(y0, y1, y2) - .5)), b1 = Math.min(H - 1, Math.floor(Math.max(y0, y1, y2) - .5));
    for (let y = b0; y <= b1; y++) for (let x = a0; x <= a1; x++) { const px = x + .5, py = y + .5, u = ((y1 - y2) * (px - x2) + (x2 - x1) * (py - y2)) / D, v = ((y2 - y0) * (px - x2) + (x0 - x2) * (py - y2)) / D, t = 1 - u - v; if (u >= -1e-9 && v >= -1e-9 && t >= -1e-9) out[y * W + x] = u * a[i] + v * a[j] + t * a[k]; }
  };
  for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) { const i = y * nx + x; if ((x + y + odd) & 1) { tri(i, i + 1, i + nx); tri(i + 1, i + nx + 1, i + nx); } else { tri(i, i + 1, i + nx + 1); tri(i, i + nx + 1, i + nx); } }
  return out;
}
// Which cell each picture point lies nearest to, for things that cannot be averaged. sway bends the borders a little.
export function nearest(g, a, W, H, w, h, sway = () => 0) {
  const out = new Float32Array(W * H), west = g.padding?.west ?? 0, north = g.padding?.north ?? 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const X = (x + .5) * w / W + sway(x, y), Y = (y + .5) * h / H + sway(x + 999, y), cx = Math.min(g.nx - 2, Math.max(1, Math.floor((X + g.margin) / g.dx) + west)), cy = Math.min(g.ny - 2, Math.max(1, Math.floor((Y + g.margin) / g.dx) + north)); let best = 1e18, b = 0;
    for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) { const j = (cy + q) * g.nx + cx + p, d = (g.X[j] - X) ** 2 + (g.Y[j] - Y) ** 2; if (d < best) { best = d; b = j; } }
    out[y * W + x] = a[b];
  }
  return out;
}
