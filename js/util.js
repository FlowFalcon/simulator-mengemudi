'use strict';
// ── Alat bantu matematika, acak, dan derau ───────────────────────────────
const TAU = Math.PI * 2, G9 = 9.81;
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const toward = (a, b, d) => a < b ? Math.min(b, a + d) : Math.max(b, a - d);
const wrapPi = a => { a = (a + Math.PI) % TAU; if (a < 0) a += TAU; return a - Math.PI; };
const kmh = v => v * 3.6;

function acak(seed) {                       // pembangkit acak berbenih, supaya kota selalu sama
  let s = seed >>> 0;
  const f = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  f.r = (a, b) => a + (b - a) * f();
  f.i = (a, b) => Math.floor(a + (b - a + 1) * f());
  f.pilih = a => a[Math.floor(f() * a.length)];
  f.ya = p => f() < p;
  return f;
}
function hash2(x, y) { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; }
function derau(x, y) {                      // value noise halus, 0..1
  const xi = Math.floor(x), yi = Math.floor(y); let u = x - xi, v = y - yi;
  u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  return lerp(lerp(hash2(xi, yi), hash2(xi + 1, yi), u), lerp(hash2(xi, yi + 1), hash2(xi + 1, yi + 1), u), v);
}
function fbm(x, y, n = 4) { let a = .5, s = 0, t = 0; for (let i = 0; i < n; i++) { s += a * derau(x, y); t += a; x = x * 2.03 + 17.1; y = y * 2.03 + 9.7; a *= .5; } return s / t; }

// Uji tumpang tindih dua kotak berorientasi (2D). Mengembalikan arah dorong terpendek untuk A, atau null.
// Kotak: {x,z,hx(setengah lebar),hz(setengah panjang),c:cos,s:sin} dengan depan=(-s,-c), kanan=(c,-s)
function obb(A, B) {
  const dx = A.x - B.x, dz = A.z - B.z; let best = 1e9, nx = 0, nz = 0;
  const ax = [[A.c, -A.s], [-A.s, -A.c], [B.c, -B.s], [-B.s, -B.c]];
  for (const [x, z] of ax) {
    const ra = A.hx * Math.abs(A.c * x - A.s * z) + A.hz * Math.abs(-A.s * x - A.c * z);
    const rb = B.hx * Math.abs(B.c * x - B.s * z) + B.hz * Math.abs(-B.s * x - B.c * z);
    const d = dx * x + dz * z, o = ra + rb - Math.abs(d);
    if (o <= 0) return null;
    if (o < best) { best = o; const g = d < 0 ? -1 : 1; nx = x * g; nz = z * g; }
  }
  return { d: best, nx, nz };
}
function obbLingkar(A, x, z, r) {           // kotak vs lingkaran
  const dx = x - A.x, dz = z - A.z, u = dx * A.c - dz * A.s, v = -dx * A.s - dz * A.c;
  const cu = clamp(u, -A.hx, A.hx), cv = clamp(v, -A.hz, A.hz); let eu = u - cu, ev = v - cv, d2 = eu * eu + ev * ev;
  if (d2 > r * r) return null;
  let d = Math.sqrt(d2), nu, nv;
  if (d > 1e-5) { nu = -eu / d; nv = -ev / d; d = r - d; }
  else { const pu = A.hx - Math.abs(u), pv = A.hz - Math.abs(v); if (pu < pv) { nu = u > 0 ? -1 : 1; nv = 0; d = pu + r; } else { nu = 0; nv = v > 0 ? -1 : 1; d = pv + r; } }
  return { d, nx: nu * A.c - nv * A.s, nz: -nu * A.s - nv * A.c };
}
function dalamPoli(p, x, z) { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; }

class Kisi {                                // kisi spasial sederhana untuk pencarian cepat
  constructor(sel = 16) { this.sel = sel; this.m = new Map(); }
  k(i, j) { return i * 73856093 ^ j * 19349663; }
  add(x, z, o, r = 0) { const s = this.sel; for (let i = Math.floor((x - r) / s); i <= Math.floor((x + r) / s); i++) for (let j = Math.floor((z - r) / s); j <= Math.floor((z + r) / s); j++) { const k = this.k(i, j); let a = this.m.get(k); if (!a) this.m.set(k, a = []); a.push(o); } }
  near(x, z) { return this.m.get(this.k(Math.floor(x / this.sel), Math.floor(z / this.sel))) || Kisi.kosong; }
}
Kisi.kosong = [];
