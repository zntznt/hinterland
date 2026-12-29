// Fourier transform of a square power-of-two grid, in place.
export function makeFft(n) {
  const cos = new Float64Array(n / 2), sin = new Float64Array(n / 2), a = new Float64Array(n), b = new Float64Array(n), rev = new Uint16Array(n);
  for (let i = 0; i < n / 2; i++) { cos[i] = Math.cos(2 * Math.PI * i / n); sin[i] = Math.sin(2 * Math.PI * i / n); }
  for (let i = 0; i < n; i++) { let r = 0, x = i, m = n; while (m > 1) { r = r << 1 | x & 1; x >>= 1; m >>= 1; } rev[i] = r; }
  function line(re, im, off, st, inv) {
    for (let i = 0; i < n; i++) { a[rev[i]] = re[off + i * st]; b[rev[i]] = im[off + i * st]; }
    for (let s = 2; s <= n; s <<= 1) {
      const h = s >> 1, q = n / s;
      for (let i = 0; i < n; i += s) for (let j = 0; j < h; j++) {
        const c = cos[j * q], d = inv ? sin[j * q] : -sin[j * q], k = i + j, l = k + h, x = a[l] * c - b[l] * d, y = a[l] * d + b[l] * c;
        a[l] = a[k] - x; b[l] = b[k] - y; a[k] += x; b[k] += y;
      }
    }
    const f = inv ? 1 / n : 1;
    for (let i = 0; i < n; i++) { re[off + i * st] = a[i] * f; im[off + i * st] = b[i] * f; }
  }
  return (re, im, inv = false) => { for (let y = 0; y < n; y++) line(re, im, y * n, 1, inv); for (let x = 0; x < n; x++) line(re, im, x, n, inv); };
}
export const waves = (n, dx) => Float64Array.from({ length: n }, (_, i) => 2 * Math.PI * (i < n / 2 ? i : i - n) / (n * dx));
