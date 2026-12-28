// Scattered ground onto an even picture grid: every little triangle between neighbours, exactly.
export function raster(g, a, W, H, w, h) {
  const out = new Float32Array(W * H).fill(NaN), sx = W / w, sy = H / h, { nx, ny, X, Y } = g;
  const tri = (i, j, k) => {
    const x0 = X[i] * sx, y0 = Y[i] * sy, x1 = X[j] * sx, y1 = Y[j] * sy, x2 = X[k] * sx, y2 = Y[k] * sy, D = (y1 - y2) * (x0 - x2) + (x2 - x1) * (y0 - y2); if (!D) return;
    const a0 = Math.max(0, Math.ceil(Math.min(x0, x1, x2) - .5)), a1 = Math.min(W - 1, Math.floor(Math.max(x0, x1, x2) - .5)), b0 = Math.max(0, Math.ceil(Math.min(y0, y1, y2) - .5)), b1 = Math.min(H - 1, Math.floor(Math.max(y0, y1, y2) - .5));
    for (let y = b0; y <= b1; y++) for (let x = a0; x <= a1; x++) { const px = x + .5, py = y + .5, u = ((y1 - y2) * (px - x2) + (x2 - x1) * (py - y2)) / D, v = ((y2 - y0) * (px - x2) + (x0 - x2) * (py - y2)) / D, t = 1 - u - v; if (u >= -1e-9 && v >= -1e-9 && t >= -1e-9) out[y * W + x] = u * a[i] + v * a[j] + t * a[k]; }
  };
  for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) { const i = y * nx + x; if ((x + y) & 1) { tri(i, i + 1, i + nx); tri(i + 1, i + nx + 1, i + nx); } else { tri(i, i + 1, i + nx + 1); tri(i, i + nx + 1, i + nx); } }
  return out;
}
