'use strict';
// ── Pembangun geometri: menumpuk banyak bentuk ke satu mesh ──────────────
// Tiap titik menyimpan warna, lapisan tekstur, kekasaran, logam, dan kode cahaya,
// sehingga seluruh kota cukup memakai satu material.
const LAY = { polos: 0, plester: 1, lumut: 2, bata: 3, genteng: 4, gentengLumut: 5, seng: 6, rolling: 7, beton: 8, paving: 9, ubin: 10, kayu: 11, bambu: 12, kulit: 13, palem: 14, batu: 15, kerikil: 16, lumpur: 17, teh: 18 };
class Bentuk {
  constructor() { this.n = 0; this.k = 512; this.P = new Float32Array(1536); this.N = new Int8Array(2048); this.U = new Float32Array(1024); this.C = new Uint8Array(2048); this.M = new Uint8Array(2048); this.I = []; this.mat = new THREE.Matrix4(); this.tumpuk = []; this.bal = false; this.cat('#ffffff'); }
  tumbuh() { const f = (a, T) => { const b = new T(a.length * 2); b.set(a); return b; }; this.k *= 2; this.P = f(this.P, Float32Array); this.N = f(this.N, Int8Array); this.U = f(this.U, Float32Array); this.C = f(this.C, Uint8Array); this.M = f(this.M, Uint8Array); }
  // warna + sifat permukaan. e: kode cahaya (0 = tidak bercahaya)
  cat(hex, o = {}) { const c = typeof hex === 'number' ? hex : parseInt(hex.slice(1), 16); this.cr = c >> 16; this.cg = c >> 8 & 255; this.cb = c & 255; this.lay = o.lay ? LAY[o.lay] : 0; this.ro = Math.round((o.r ?? (o.lay ? .88 : .6)) * 255); this.me = Math.round((o.m ?? 0) * 255); this.em = o.e ?? 0; return this; }
  dorong(m) { this.tumpuk.push(this.mat.clone()); this.mat.multiply(m); return this; }
  tarik() { this.mat = this.tumpuk.pop(); return this; }
  di(x, y, z, ry = 0, rx = 0, rz = 0, sx = 1, sy = sx, sz = sx) { return this.dorong(Bentuk.mm.compose(Bentuk.v1.set(x, y, z), Bentuk.q.setFromEuler(Bentuk.e.set(rx, ry, rz, 'YXZ')), Bentuk.v2.set(sx, sy, sz)).clone()); }
  v(x, y, z, a, b, c, u = 0, w = 0, g = 1) {
    if (this.n >= this.k) this.tumbuh(); const i = this.n++, e = this.mat.elements;
    this.P[i * 3] = e[0] * x + e[4] * y + e[8] * z + e[12]; this.P[i * 3 + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; this.P[i * 3 + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
    let nx = e[0] * a + e[4] * b + e[8] * c, ny = e[1] * a + e[5] * b + e[9] * c, nz = e[2] * a + e[6] * b + e[10] * c; const l = 127 / (Math.hypot(nx, ny, nz) || 1);
    this.N[i * 4] = nx * l; this.N[i * 4 + 1] = ny * l; this.N[i * 4 + 2] = nz * l; this.U[i * 2] = u; this.U[i * 2 + 1] = w;
    this.C[i * 4] = Math.min(255, this.cr * g); this.C[i * 4 + 1] = Math.min(255, this.cg * g); this.C[i * 4 + 2] = Math.min(255, this.cb * g); this.M[i * 4] = this.lay; this.M[i * 4 + 1] = this.ro; this.M[i * 4 + 2] = this.me; this.M[i * 4 + 3] = this.em; return i;
  }
  tri(a, b, c) { this.bal ? this.I.push(a, c, b) : this.I.push(a, b, c); }
  // segi empat a,b,c,d berlawanan arah jarum jam dilihat dari depan; uv dalam meter
  quad(a, b, c, d, uv, g) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; if (this.bal) { nx = -nx; ny = -ny; nz = -nz; }
    const w = Math.hypot(ux, uy, uz), h = Math.hypot(vx, vy, vz); uv = uv || [0, 0, w, 0, w, h, 0, h]; g = g || [1, 1, 1, 1];
    const i = this.v(a[0], a[1], a[2], nx, ny, nz, uv[0], uv[1], g[0]); this.v(b[0], b[1], b[2], nx, ny, nz, uv[2], uv[3], g[1]); this.v(c[0], c[1], c[2], nx, ny, nz, uv[4], uv[5], g[2]); this.v(d[0], d[1], d[2], nx, ny, nz, uv[6], uv[7], g[3]); this.tri(i, i + 1, i + 2); this.tri(i, i + 2, i + 3); return this;
  }
  // kotak: pusat alas (x,y,z), ukuran w,h,d. sisi: 'depan belakang kiri kanan atas bawah' (depan = -z)
  kotak(x, y, z, w, h, d, sisi = 'dbkrau') {
    const a = x - w / 2, b = x + w / 2, c = z - d / 2, e = z + d / 2, f = y + h, y0 = y;
    if (sisi.includes('d')) this.quad([b, y, c], [a, y, c], [a, f, c], [b, f, c], [0, y0, w, y0, w, f, 0, f]);
    if (sisi.includes('b')) this.quad([a, y, e], [b, y, e], [b, f, e], [a, f, e], [0, y0, w, y0, w, f, 0, f]);
    if (sisi.includes('k')) this.quad([a, y, c], [a, y, e], [a, f, e], [a, f, c], [0, y0, d, y0, d, f, 0, f]);
    if (sisi.includes('r')) this.quad([b, y, e], [b, y, c], [b, f, c], [b, f, e], [0, y0, d, y0, d, f, 0, f]);
    if (sisi.includes('a')) this.quad([a, f, e], [b, f, e], [b, f, c], [a, f, c], [a, -e, b, -e, b, -c, a, -c]);
    if (sisi.includes('u')) this.quad([a, y, c], [b, y, c], [b, y, e], [a, y, e]);
    return this;
  }
  // kotak bersudut tumpul kecil: untuk benda dekat kamera
  kotakBulat(x, y, z, w, h, d, r = .02, n = 3) { const s = []; const zs = [[-d / 2, .0], [-d / 2 + r * .3, .7], [-d / 2 + r, 1], [d / 2 - r, 1], [d / 2 - r * .3, .7], [d / 2, 0]]; for (const [q, t] of zs) s.push({ c: [x, y + h / 2, z + q], rx: w / 2 - r * (1 - t), ry: h / 2 - r * (1 - t), n: Math.max(5, Math.min(w, h) / r * 1.6) }); return this.gulung(s, 16, true); }
  tabung(a, b, ra, rb, n = 8, o = {}) { // silinder/kerucut antara dua titik
    if (Bentuk.f !== 1) n = Math.max(4, Math.round(n * Bentuk.f));
    const A = Bentuk.v1.set(...a), B = Bentuk.v2.set(...b), d = Bentuk.v3.subVectors(B, A), L = d.length(); if (L < 1e-6) return this; d.divideScalar(L);
    const t = Math.abs(d.y) > .9 ? [1, 0, 0] : [0, 1, 0]; let ux = t[1] * d.z - t[2] * d.y, uy = t[2] * d.x - t[0] * d.z, uz = t[0] * d.y - t[1] * d.x; const l = Math.hypot(ux, uy, uz); ux /= l; uy /= l; uz /= l; const vx = d.y * uz - d.z * uy, vy = d.z * ux - d.x * uz, vz = d.x * uy - d.y * ux, sl = (ra - rb) / L, dx = d.x, dy = d.y, dz = d.z, s = this.n;
    for (let i = 0; i <= n; i++) { const g = i / n * TAU, c = Math.cos(g), q = Math.sin(g), nx = ux * c + vx * q, ny = uy * c + vy * q, nz = uz * c + vz * q; this.v(a[0] + nx * ra, a[1] + ny * ra, a[2] + nz * ra, nx + dx * sl, ny + dy * sl, nz + dz * sl, g * ra, 0); this.v(b[0] + nx * rb, b[1] + ny * rb, b[2] + nz * rb, nx + dx * sl, ny + dy * sl, nz + dz * sl, g * ra, L); }
    for (let i = 0; i < n; i++) { const k = s + i * 2; this.tri(k, k + 2, k + 1); this.tri(k + 1, k + 2, k + 3); }
    if (!o.buka) for (const [p, r, g] of [[a, ra, -1], [b, rb, 1]]) { if (r < 1e-4) continue; const m = this.v(p[0], p[1], p[2], dx * g, dy * g, dz * g); for (let i = 0; i <= n; i++) { const h = i / n * TAU, c = Math.cos(h), q = Math.sin(h); this.v(p[0] + (ux * c + vx * q) * r, p[1] + (uy * c + vy * q) * r, p[2] + (uz * c + vz * q) * r, dx * g, dy * g, dz * g, c * r, q * r); } for (let i = 0; i < n; i++) g > 0 ? this.tri(m, m + 1 + i, m + 2 + i) : this.tri(m, m + 2 + i, m + 1 + i); }
    return this;
  }
  pipa(pts, r, n = 6) { for (let i = 0; i < pts.length - 1; i++) this.tabung(pts[i], pts[i + 1], r, r, n, { buka: i > 0 && i < pts.length - 2 }); return this; }
  bola(x, y, z, rx, ry = rx, rz = rx, n = 10, m = 7, a0 = 0, a1 = 1, b0 = 0, b1 = 1) { // elipsoid; a0..a1 bagian lintang dari puncak, b0..b1 bagian keliling
    if (Bentuk.f !== 1) { n = Math.max(5, Math.round(n * Bentuk.f)); m = Math.max(3, Math.round(m * Bentuk.f)); }
    const s = this.n; for (let j = 0; j <= m; j++) { const p = lerp(a0, a1, j / m) * Math.PI, sp = Math.sin(p), cp = Math.cos(p); for (let i = 0; i <= n; i++) { const t = lerp(b0, b1, i / n) * TAU, c = Math.cos(t) * sp, q = Math.sin(t) * sp; this.v(x + c * rx, y + cp * ry, z + q * rz, c / rx, cp / ry, q / rz, t * rx, -cp * ry); } }
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const k = s + j * (n + 1) + i, l = k + n + 1; this.tri(k, k + 1, l); this.tri(k + 1, l + 1, l); } return this;
  }
  // putaran profil (r, x) di sekitar sumbu x: roda, velg, lampu
  putar(prof, n = 20, o = {}) {
    if (Bentuk.f !== 1) n = Math.max(8, Math.round(n * Bentuk.f));
    const s = this.n, m = prof.length; for (let i = 0; i <= n; i++) { const t = i / n * TAU, c = Math.cos(t), q = Math.sin(t); for (let j = 0; j < m; j++) { const a = prof[Math.max(0, j - 1)], b = prof[Math.min(m - 1, j + 1)]; let dr = b[0] - a[0], dx = b[1] - a[1]; const l = Math.hypot(dr, dx) || 1; const nr = dx / l, nx = -dr / l; this.v(prof[j][1], c * prof[j][0], q * prof[j][0], nx, nr * c, nr * q, t * prof[j][0], prof[j][1]); } }
    for (let i = 0; i < n; i++) for (let j = 0; j < m - 1; j++) { const k = s + i * m + j, l = k + m; if (o.balik) { this.tri(k, k + 1, l); this.tri(k + 1, l + 1, l); } else { this.tri(k, l, k + 1); this.tri(k + 1, l, l + 1); } } return this;
  }
  // gulungan: kulit halus melewati cincin-cincin superelips. cincin {c:[x,y,z], rx, ry, n, p(condong), w:warna}
  gulung(s, seg = 16, tutup = true, o = {}) {
    if (Bentuk.f !== 1) { seg = Math.max(6, Math.round(seg * Bentuk.f / 2) * 2); if (Bentuk.f < .6 && s.length > 5) s = s.filter((_, i) => i === 0 || i === s.length - 1 || i % 2 === 1 || i === s.length - 2); }
    const m = s.length, base = this.n, pts = [];
    for (let i = 0; i < m; i++) {
      const S = s[i], a = s[Math.max(0, i - 1)].c, b = s[Math.min(m - 1, i + 1)].c; let ty = b[1] - a[1], tz = b[2] - a[2]; const l = Math.hypot(ty, tz) || 1; ty /= l; tz /= l; if (S.p !== undefined) { ty = Math.sin(S.p); tz = Math.cos(S.p); }
      const uy = tz, uz = -ty, nn = 2 / (S.n || 2.4), r = []; // "atas" cincin tegak lurus jalur
      for (let k = 0; k <= seg; k++) { const t = k / seg * TAU, c = Math.cos(t), q = Math.sin(t), x = Math.sign(c) * Math.pow(Math.abs(c), nn) * S.rx, y = Math.sign(q) * Math.pow(Math.abs(q), nn) * (q < 0 && S.rb !== undefined ? S.rb : S.ry); r.push([S.c[0] + x, S.c[1] + y * uy, S.c[2] + y * uz]); } pts.push(r);
    }
    for (let i = 0; i < m; i++) for (let k = 0; k <= seg; k++) {
      const a = pts[Math.max(0, i - 1)][k], b = pts[Math.min(m - 1, i + 1)][k], c = pts[i][(k - 1 + seg) % seg], d = pts[i][(k + 1) % seg]; const ux = d[0] - c[0], uy = d[1] - c[1], uz = d[2] - c[2], vx = b[0] - a[0], vy = b[1] - a[1], vz = b[2] - a[2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; if (!nx && !ny && !nz) nz = i ? 1 : -1; const p = pts[i][k]; if (s[i].w) this.cat(s[i].w, s[i].o || o.o || {}); this.v(p[0], p[1], p[2], nx, ny, nz, k / seg * 4 * s[i].rx, p[2]);
    }
    const q = seg + 1; for (let i = 0; i < m - 1; i++) for (let k = 0; k < seg; k++) { const a = base + i * q + k; this.tri(a, a + 1, a + q); this.tri(a + 1, a + q + 1, a + q); }
    if (tutup) for (const [i, g] of [[0, -1], [m - 1, 1]]) { const S = s[i], p = pts[i], A = pts[0][0], j = i ? m - 2 : 1; const dx = 0, dy = S.c[1] - s[j].c[1], dz = S.c[2] - s[j].c[2]; const o2 = this.v(S.c[0], S.c[1], S.c[2], dx, dy, dz); for (let k = 0; k <= seg; k++) this.v(p[k][0], p[k][1], p[k][2], dx, dy, dz); for (let k = 0; k < seg; k++) g > 0 ? this.tri(o2, o2 + 1 + k, o2 + 2 + k) : this.tri(o2, o2 + 2 + k, o2 + 1 + k); }
    return this;
  }
  // anggota badan: kapsul meruncing
  lengan(a, b, ra, rb, n = 8) { this.tabung(a, b, ra, rb, n, { buka: true }); this.bola(a[0], a[1], a[2], ra, ra, ra, n, 5); this.bola(b[0], b[1], b[2], rb, rb, rb, n, 5); return this; }
  // atap pelana / limas di atas kotak w x d (tinggi t, lebihan o)
  atap(x, y, z, w, d, t, o = .5, limas = false, tebal = .1) {
    const a = x - w / 2 - o, b = x + w / 2 + o, c = z - d / 2 - o, e = z + d / 2 + o, dy = t * o / (d / 2 + 0), y0 = y - dy * .9, yt = y + t, L = Math.hypot(d / 2 + o, yt - y0), i = limas ? Math.min((d / 2 + o), (w / 2 + o) * .98) : 0, p = a + i, q = b - i;
    this.quad([b, y0, c], [a, y0, c], [p, yt, z], [q, yt, z], [b, 0, a, 0, p, L, q, L]); this.quad([a, y0, e], [b, y0, e], [q, yt, z], [p, yt, z], [a, 0, b, 0, q, L, p, L]);
    if (limas) { this.quad([a, y0, c], [a, y0, e], [p, yt, z], [p, yt, z], [c, 0, e, 0, z, L, z, L]); this.quad([b, y0, e], [b, y0, c], [q, yt, z], [q, yt, z], [e, 0, c, 0, z, L, z, L]); }
    const s = [this.cr, this.cg, this.cb, this.lay, this.ro, this.me, this.em]; this.cat('#e9e4da', { r: .8 }); // lisplang
    this.quad([b, y0 - tebal * 1.6, c], [a, y0 - tebal * 1.6, c], [a, y0, c], [b, y0, c]); this.quad([a, y0 - tebal * 1.6, e], [b, y0 - tebal * 1.6, e], [b, y0, e], [a, y0, e]); this.quad([a, y0 - tebal * 1.6, e], [a, y0 - tebal * 1.6, c], [b, y0 - tebal * 1.6, c], [b, y0 - tebal * 1.6, e], 0, [.45, .45, .45, .45]);
    if (limas) { this.quad([a, y0 - tebal * 1.6, c], [a, y0 - tebal * 1.6, e], [a, y0, e], [a, y0, c]); this.quad([b, y0 - tebal * 1.6, e], [b, y0 - tebal * 1.6, c], [b, y0, c], [b, y0, e]); }
    [this.cr, this.cg, this.cb, this.lay, this.ro, this.me, this.em] = s; return this;
  }
  // tepian segitiga untuk atap pelana
  gunungan(x, y, z, d, t, hadap) { const g = [x, y, z - d / 2], h = [x, y, z + d / 2], p = [x, y + t, z], n = hadap > 0 ? 1 : -1; const i = this.v(...g, n, 0, 0, 0, y); this.v(...h, n, 0, 0, d, y); this.v(...p, n, 0, 0, d / 2, y + t); n > 0 ? this.tri(i, i + 2, i + 1) : this.tri(i, i + 1, i + 2); return this; }
  jadi() {
    const g = new THREE.BufferGeometry(), n = this.n; g.setAttribute('position', new THREE.BufferAttribute(this.P.slice(0, n * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(this.N.slice(0, n * 4), 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(this.U.slice(0, n * 2), 2)); g.setAttribute('aCol', new THREE.BufferAttribute(this.C.slice(0, n * 4), 4, true)); g.setAttribute('aMat', new THREE.BufferAttribute(this.M.slice(0, n * 4), 4, false));
    g.setIndex(new THREE.BufferAttribute(n > 65535 ? new Uint32Array(this.I) : new Uint16Array(this.I), 1)); g.computeBoundingSphere(); return g;
  }
}
Bentuk.f = 1;
Bentuk.init = () => { Bentuk.mm = new THREE.Matrix4(); Bentuk.v1 = new THREE.Vector3(); Bentuk.v2 = new THREE.Vector3(); Bentuk.v3 = new THREE.Vector3(); Bentuk.q = new THREE.Quaternion(); Bentuk.e = new THREE.Euler(); };
