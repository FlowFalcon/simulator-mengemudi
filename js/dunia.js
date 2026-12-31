'use strict';
// ── Dunia: jalan, marka, trotoar, tanah, sawah, rel, tiang, dan rambu ────
const D3 = { sel: 90, petak: [], sb: new Map(), sp: new Map(), sf: new Map(), lampu: [], kl: new Kisi(40), padat: new Kisi(12), bangun: [], g: null };
const selKe = (m, x, z, F) => { const k = Math.floor(x / D3.sel) + ',' + Math.floor(z / D3.sel); let b = m.get(k); if (!b) m.set(k, b = F()); return b; };
const sb = (x, z) => selKe(D3.sb, x, z, () => new Bentuk());       // bentuk kota
const sp = (x, z) => selKe(D3.sp, x, z, () => new Bentuk());       // papan nama & rambu
const sf = (x, z) => selKe(D3.sf, x, z, () => new Bentuk());       // tumbuhan
const padatL = (x, z, r, jenis = 'tiang', t = 3) => D3.padat.add(x, z, { bulat: true, x, z, r, jenis, t }, r);
const padatK = (x, z, hx, hz, yaw, jenis = 'tembok', t = 3) => { const o = { x, z, hx, hz, c: Math.cos(yaw), s: Math.sin(yaw), jenis, t }; D3.padat.add(x, z, o, Math.hypot(hx, hz)); return o; };
const yawKe = (dx, dz) => Math.atan2(-dx, -dz);                     // yaw supaya depan (-z) mengarah ke (dx,dz)

function pasangLampu(x, y, z, k = 1) { const l = { x, y, z, k }; D3.lampu.push(l); D3.kl.add(x, z, l, 34); }
function terang(x, y, z, nx = 0, ny = 1, nz = 0) { // terang lampu jalan yang "dipanggang" ke titik
  let t = 0; for (const l of D3.kl.near(x, z)) { const dx = l.x - x, dy = l.y - y, dz = l.z - z, d2 = dx * dx + dy * dy + dz * dz; if (d2 > 1150) continue; const d = Math.sqrt(d2) + .01, c = Math.max(.12, (dx * nx + dy * ny + dz * nz) / d); t += l.k * 52 * c / (d2 + 18) * smooth(34, 22, d); } return Math.min(1, t);
}
class Pita { // pita jalan dengan atribut tambahan
  constructor(a = 'aJ') { this.a = a; this.P = []; this.N = []; this.U = []; this.J = []; this.I = []; this.n = 0; }
  v(x, y, z, nx, ny, nz, u, w, a, b, c, d) { this.P.push(x, y, z); this.N.push(nx, ny, nz); this.U.push(u, w); this.J.push(a, b, c, d); return this.n++; }
  jadi() { const g = new THREE.BufferGeometry(), f = (a, n) => new THREE.BufferAttribute(new Float32Array(a), n); g.setAttribute('position', f(this.P, 3)); g.setAttribute('normal', f(this.N, 3)); g.setAttribute('uv', f(this.U, 2)); g.setAttribute(this.a, f(this.J, 4)); g.setIndex(this.I); g.computeBoundingSphere(); return g; }
}
function kotakGeo(g, I, i0, i1) { // kotak dan bola batas dari sebagian indeks saja
  const P = g.attributes.position.array, a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; for (let i = i0; i < i1; i++) for (let k = 0; k < 3; k++) { const q = P[I[i] * 3 + k]; if (q < a[k]) a[k] = q; if (q > b[k]) b[k] = q; } g.boundingBox = new THREE.Box3(new THREE.Vector3(...a), new THREE.Vector3(...b)); g.boundingSphere = new THREE.Sphere(); g.boundingBox.getBoundingSphere(g.boundingSphere); return g;
}
function pasangPetak(grup, geo, bahan, o = {}, sel = 130) { // pita panjang dipecah menjadi petak supaya yang di luar pandangan tidak ikut digambar
  const P = geo.attributes.position.array, I = geo.index.array, S = new Map(); for (let i = 0; i < I.length; i += 3) { const k = Math.floor((P[I[i] * 3] + P[I[i + 1] * 3] + P[I[i + 2] * 3]) / 3 / sel) * 1000 + Math.floor((P[I[i] * 3 + 2] + P[I[i + 1] * 3 + 2] + P[I[i + 2] * 3 + 2]) / 3 / sel); let a = S.get(k); if (!a) S.set(k, a = []); a.push(I[i], I[i + 1], I[i + 2]); }
  for (const a of S.values()) { const g = new THREE.BufferGeometry(); for (const n in geo.attributes) g.setAttribute(n, geo.attributes[n]); g.setIndex(geo.attributes.position.count > 65535 ? new THREE.Uint32BufferAttribute(a, 1) : new THREE.Uint16BufferAttribute(a, 1)); kotakGeo(g, a, 0, a.length); const m = new THREE.Mesh(g, bahan); m.receiveShadow = true; m.matrixAutoUpdate = false; if (o.urut) m.renderOrder = o.urut; grup.add(m); D3.petak.push(m); }
}
const yJalan = (e, s) => { let y = titik(e, s).y; const B = NET.banjir; if (B && B.e === e) { const d = Math.abs(s - B.s); if (d < B.w) y -= B.d * (.5 + .5 * Math.cos(d / B.w * Math.PI)); } return y; };
const _a = {}, _b = {};
const xRel = e => { for (let i = 1; i < e.n; i++) if ((e.Z[i] - REL.z) * (e.Z[i - 1] - REL.z) <= 0) { const t = (REL.z - e.Z[i - 1]) / (e.Z[i] - e.Z[i - 1]); return { s: (i - 1 + t) * e.ds, x: lerp(e.X[i - 1], e.X[i], t) }; } };

const BAHU = [0, .7, 2.2, 4.6, 7.4], kadarBahu = e => e.walk ? [.8, .8, .8, .8, .8] : e.tipe === 'kampung' ? [1, .86, .62, .44, .26] : [1, .62, .38, .24, .1];   // seberapa gundul tanah menurut jarak dari aspal
const kadarLahan = (x, z, d, ny) => Math.max(smooth(9, 0, d) * .8, smooth(90, 20, Math.hypot(Math.max(0, Math.abs(x + 150) - 120), Math.max(0, Math.abs(z - 130) - 110))) * .5, smooth(60, 10, Math.max(Math.abs(x) - 300, Math.abs(z + 20) - 250, 0)) * .2, (1 - ny) * 2);
function buatJalan(grup) {
  const J = { aspal: new Pita(), retak: new Pita(), paving: new Pita() }, B = new Pita('aS'), M = new Pita();
  const kol = { kota: [-1, -.86, -.7, -.5, -.3, -.12, .12, .3, .5, .7, .86, 1], lain: [-1, -.8, -.4, 0, .4, .8, 1] };
  for (const e of NET.ruas) {
    const P = J[e.surf], C = kol[e.tipe] || kol.lain, a = e.trim0, b = e.L - e.trim1, n = Math.max(2, Math.round((b - a) / 2)), m = C.length; let s0 = P.n;
    for (let i = 0; i <= n; i++) {
      const s = lerp(a, b, i / n), g = (yJalan(e, s + .5) - yJalan(e, s - .5)), y = yJalan(e, s), q = titik(e, s, 0, _a), l = Math.hypot(g, 1);
      for (const c of C) { const o = c * e.half, x = q.x - q.tz * o, z = q.z + q.tx * o; P.v(x, y, z, -q.tx * g / l, 1 / l, -q.tz * g / l, o + 50, s, c, e.half, terang(x, y, z), 0); }
      if (i < n) for (let k = 0; k < m - 1; k++) { const v = s0 + i * m + k; P.I.push(v, v + 1, v + m, v + 1, v + m + 1, v + m); }
    }
    // bahu jalan
    const W = BAHU, kd = kadarBahu(e), w0 = e.half + e.walk;
    for (const sd of [-1, 1]) { s0 = B.n; for (let i = 0; i <= n; i++) { const s = lerp(a, b, i / n), q = titik(e, s, 0, _a); W.forEach((d, k) => { const o = sd * (w0 + d), x = q.x - q.tz * o, z = q.z + q.tx * o, h = tinggiTanah(x, z), y = k === 4 ? h - .12 : Math.max(h + .015, lerp(yJalan(e, s) - .03, h, smooth(0, 6, d))); B.v(x, y, z, 0, 1, 0, 0, 0, kd[k], 0, terang(x, y, z), 0); }); if (i < n) for (let k = 0; k < 4; k++) { const v = s0 + i * 5 + k; sd > 0 ? B.I.push(v, v + 1, v + 5, v + 1, v + 6, v + 5) : B.I.push(v, v + 5, v + 1, v + 1, v + 5, v + 6); } } }
  }
  for (const k in NET.simpang) { // aspal simpang + sudutnya
    const S = NET.simpang[k], P = J.aspal, mr = S.lengan[0].mx !== undefined, ys = (x, z) => tinggiS(S, x, z) + .003, tt = (x, z) => { const y = ys(x, z); let nx = 0, nz = 0, l = 1; if (mr) { nx = ys(x - .5, z) - ys(x + .5, z); nz = ys(x, z - .5) - ys(x, z + .5); l = Math.hypot(nx, 1, nz); } return P.v(x, y, z, nx / l, 1 / l, nz / l, x, z, 0, 8, terang(x, y, z), 1); }, s0 = tt(S.x, S.z); const R = mr ? 8 : 4, N = S.poli.length;
    for (let r = 1; r <= R; r++) for (const p of S.poli) { const x = lerp(S.x, p[0], r / R), z = lerp(S.z, p[1], r / R); tt(x, z); }
    for (let i = 0; i < N; i++) { const j = (i + 1) % N; P.I.push(s0, s0 + 1 + j, s0 + 1 + i); for (let r = 0; r < R - 1; r++) { const a = s0 + 1 + r * N + i, b = s0 + 1 + r * N + j; P.I.push(a, b, a + N, b, b + N, a + N); } }
    for (const { kurva: q, w0, w1 } of S.sudut) { const pts = q.length > 2 ? q : Array.from({ length: 9 }, (_, i) => [lerp(q[0][0], q[1][0], i / 8), lerp(q[0][1], q[1][1], i / 8)]); sudutTrotoar(B, S, pts, w0, w1); }
  }
  const mat = { aspal: bahanJalan('aspal_d', 'aspal_n', 'aspal'), retak: bahanJalan('retak_d', 'retak_n', 'retak'), paving: bahanJalan('paving_d', 'paving_n', 'paving') };
  for (const k in J) pasangPetak(grup, J[k].jadi(), mat[k]);
  marka(M); buatLapangan(M); { const m = new THREE.Mesh(D3.lapGeo.jadi(), mat.aspal); m.receiveShadow = true; m.matrixAutoUpdate = false; grup.add(m); } buatRintangan(grup); buatHambatan(grup); pasangPetak(grup, M.jadi(), bahanMarka(), { urut: 1 });
  for (const q of D3.urukan || []) { // urukan di balik dinding penahan memakai bahan tanah yang sama dengan sekitarnya
    const [a, b, c, d] = q, ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2], n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx], l = Math.hypot(...n) * (n[1] < 0 ? -1 : 1) || 1, i = B.n; q.forEach((p, j) => B.v(...p, n[0] / l, n[1] / l, n[2] / l, 0, 0, j < 2 ? .5 : .12, 0, 0, 0)); B.I.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }
  trotoar(); D3.bahu = B;
}
function sudutTrotoar(B, S, pts, w0, w1) {
  const n = pts.length, b = sb(S.x, S.z), W = [0, .7, 2.2, 4.6, 7.4]; let prev = null; const s0 = B.n;
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], c = pts[Math.min(n - 1, i + 1)]; let tx = c[0] - a[0], tz = c[1] - a[1]; const l = Math.hypot(tx, tz); tx /= l; tz /= l; let nx = tz, nz = -tx; const p = pts[i]; if (nx * (p[0] - S.x) + nz * (p[1] - S.z) < 0) { nx = -nx; nz = -nz; }
    const w = lerp(w0, w1, i / (n - 1)), y = tinggiS(S, p[0], p[1]); W.forEach((d, k) => { const x = p[0] + nx * (w + d), z = p[1] + nz * (w + d), h = tinggiTanah(x, z), yy = k === 4 ? h - .12 : Math.max(h + .015, lerp(y - .03, h, smooth(0, 6, d))); B.v(x, yy, z, 0, 1, 0, 0, 0, .85, 0, terang(x, yy, z), 0); });
    if (i < n - 1) for (let k = 0; k < 4; k++) { const v = s0 + i * 5 + k; const cw = (pts[1][0] - pts[0][0]) * (pts[0][1] - S.z) - (pts[1][1] - pts[0][1]) * (pts[0][0] - S.x) > 0; cw ? B.I.push(v, v + 5, v + 1, v + 1, v + 5, v + 6) : B.I.push(v, v + 1, v + 5, v + 1, v + 6, v + 5); }
    const cur = { p, nx, nz, w }; if (prev && (prev.w > .3 || w > .3)) {
      const q = (o, d) => [o.p[0] + o.nx * d, S.y + .15, o.p[1] + o.nz * d], arah = (prev.p[0] - S.x) * (p[1] - S.z) - (prev.p[1] - S.z) * (p[0] - S.x) > 0; const f = (A, C, D, E) => arah ? b.quad(A, C, D, E) : b.quad(C, A, E, D);
      b.cat(i % 2 ? '#1c1c1c' : '#e8e6df', { r: .8 }); const u = (o) => [o.p[0], S.y - .02, o.p[1]]; arah ? b.quad(u(cur), u(prev), q(prev, 0), q(cur, 0)) : b.quad(u(prev), u(cur), q(cur, 0), q(prev, 0));
      f(q(prev, 0), q(prev, .2), q(cur, .2), q(cur, 0)); b.cat('#b3a898', { lay: 'ubin' }); const A = q(prev, .2), C = q(prev, prev.w), D = q(cur, w), E = q(cur, .2); const uv = arah ? [A[0], A[2], C[0], C[2], D[0], D[2], E[0], E[2]] : [C[0], C[2], A[0], A[2], E[0], E[2], D[0], D[2]]; arah ? b.quad(A, C, D, E, uv) : b.quad(C, A, E, D, uv);
    } prev = cur;
  }
}
function trotoar() {
  for (const e of NET.ruas) {
    if (!e.walk) continue; const a = e.trim0, b = e.L - e.trim1, n = Math.round(b - a), P = (s, o, y) => { const q = titik(e, s, o, _b); return [q.x, q.y + y, q.z]; };
    for (const sd of [-1, 1]) for (let i = 0; i < n; i++) {
      const s = a + (b - a) * i / n, t = a + (b - a) * (i + 1) / n, h = e.half, w = e.walk, q = titik(e, s, sd * h, _a), g = sb(q.x, q.z); const masuk = e.id === 'merdekaBarat' && sd < 0 && Math.abs(s - 150) < 6.2, T = masuk ? .015 : .15;
      const f = (A, B, C, D, uv) => sd > 0 ? g.quad(A, B, C, D, uv) : g.quad(B, A, D, C, uv && [uv[2], uv[3], uv[0], uv[1], uv[6], uv[7], uv[4], uv[5]]);
      g.cat(masuk ? '#8d8a84' : i % 2 ? '#1d1d1d' : '#e6e4dc', { r: .82 }); f(P(t, sd * h, -.04), P(s, sd * h, -.04), P(s, sd * h, T), P(t, sd * h, T)); f(P(s, sd * h, T), P(s, sd * (h + .2), T), P(t, sd * (h + .2), T), P(t, sd * h, T));
      if (i % 3 === 0) { const u = Math.min(b, a + (b - a) * (i + 3) / n); g.cat(masuk ? '#c9c4ba' : '#b3a898', { lay: masuk ? 'beton' : 'ubin' }); f(P(s, sd * (h + .2), T), P(s, sd * (h + w), T), P(u, sd * (h + w), T), P(u, sd * (h + .2), T), [0, s, w, s, w, u, 0, u]); }
    }
    if (e.median) { const m0 = a + 7, m1 = b - 7, k = Math.round(m1 - m0); for (let i = 0; i < k; i++) { const s = m0 + (m1 - m0) * i / k, t = m0 + (m1 - m0) * (i + 1) / k, q = titik(e, s, 0, _a), g = sb(q.x, q.z), h = e.median; g.cat(i % 2 ? '#1d1d1d' : '#e6e4dc', { r: .82 }); for (const sd of [-1, 1]) { const f = (A, B, C, D) => sd < 0 ? g.quad(A, B, C, D) : g.quad(B, A, D, C); f(P(t, sd * h, -.04), P(s, sd * h, -.04), P(s, sd * h, .2), P(t, sd * h, .2)); f(P(s, sd * h, .2), P(s, sd * (h - .16), .2), P(t, sd * (h - .16), .2), P(t, sd * h, .2)); } g.cat('#5d7a35', { lay: 'lumpur', r: 1 }); g.quad(P(s, -(h - .16), .19), P(s, h - .16, .19), P(t, h - .16, .19), P(t, -(h - .16), .19)); } const c = titik(e, (m0 + m1) / 2, 0, {}); padatK(c.x, c.z, e.median, (m1 - m0) / 2, yawKe(c.tx, c.tz), 'median', .2); }
  }
}
function garis(M, e, s0, s1, off, w, warna = 0, aus = .86) { const n = Math.max(1, Math.ceil((s1 - s0) / 2.2)), i0 = M.n; for (let i = 0; i <= n; i++) { const s = lerp(s0, s1, i / n), y = yJalan(e, s) + .012; for (const k of [-.5, .5]) { const q = titik(e, s, off + k * w, _a); M.v(q.x, y, q.z, 0, 1, 0, 0, 0, warna, 0, terang(q.x, y, q.z), aus); } if (i < n) { const v = i0 + i * 2; M.I.push(v, v + 1, v + 2, v + 1, v + 3, v + 2); } } }
function kotakMarka(M, p, y, warna, aus) { const i = M.n; for (const [x, z] of p) M.v(x, y, z, 0, 1, 0, 0, 0, warna, 0, terang(x, y, z), aus); const a = (p[1][0] - p[0][0]) * (p[2][1] - p[0][1]) - (p[1][1] - p[0][1]) * (p[2][0] - p[0][0]) > 0; for (let k = 1; k < p.length - 1; k++) a ? M.I.push(i, i + k + 1, i + k) : M.I.push(i, i + k, i + k + 1); }
function poliMarka(M, e, s, off, dir, pts, warna = 0, aus = .86) { kotakMarka(M, pts.map(([u, v]) => { const q = titik(e, s + v * dir, off + u * dir, _a); return [q.x, q.z]; }), yJalan(e, s) + .013, warna, aus); }
function zebra(M, e, s, w = 3.2) { for (let o = -e.half + .5; o < e.half - .3; o += .95) { if (e.median && Math.abs(o) < e.median + .3 && s > e.trim0 + 6 && s < e.L - e.trim1 - 6) continue; garis(M, e, s - w / 2, s + w / 2, o + .22, .48, 0, .9); } (e.zebra = e.zebra || []).push(s); }
function marka(M) {
  for (const e of NET.ruas) {
    const a = e.trim0, b = e.L - e.trim1, h = e.half, putus = (off, w, warna, aus, x0 = a, x1 = b) => { for (let s = x0; s < x1 - 3; s += 8) garis(M, e, s, s + 3, off, w, warna, aus); }; const rel = e.id === 'stasiun' || e.id === 'lingkar' ? xRel(e).s : -99;
    if (e.tipe === 'kota') { for (const d of [-1, 1]) { garis(M, e, a, b, d * (h - .28), .12, 0, .84); garis(M, e, a + 7, b - 7, d * (e.median + .22), .12, 0, .84); putus(d * 4.12, .12, 0, .86, a + 30, b - 30); garis(M, e, a + 7, a + 29, d * 4.12, .12, 0, .88); garis(M, e, b - 29, b - 7, d * 4.12, .12, 0, .88); } }
    else if (e.tipe !== 'kampung') {
      const kn = naik(e) || e.tipe === 'lingkar' ? 1 : 0, au = e.tipe === 'desa' ? .70 : e.tipe === 'lingkar' ? .74 : .84; if (e.tipe !== 'desa') for (const d of [-1, 1]) garis(M, e, a, b, d * (h - .22), .11, 0, au - .02);
      for (let s = a + 1; s < b - 3; s += 8) { const k = Math.max(Math.abs(titik(e, s, 0, _a).k), Math.abs(titik(e, Math.min(b, s + 14), 0, _a).k)), pjg = k > .0105 || s < a + 26 || s > b - 30 || Math.abs(s - rel) < 34; garis(M, e, s, Math.min(b - 1, s + (pjg ? 8 : 3)), 0, .12, kn, au); }
    }
    if (rel > 0) for (const d of [-1, 1]) garis2(M, e, rel - d * 5.2, d < 0 ? 0 : -h + .3, d < 0 ? h - .3 : 0, .35);
  }
  for (const k in NET.simpang) for (const L of NET.simpang[k].lengan) { const e = L.e, d = L.ujung ? -1 : 1, S = s => L.ujung ? e.L - s : s, m = L.ujung ? -1 : 1; // sisi lajur yang masuk simpang
    if (NET.simpang[k].lampu) { zebra(M, e, S(L.trim + 2.6)); L.henti = L.trim + 5.6; garis2(M, e, S(L.henti), m > 0 ? (e.median || 0) + .1 : -e.half + .3, m > 0 ? e.half - .3 : -(e.median || 0) - .1, .4);
      if (e.tipe === 'kota') for (const [o, t] of [[5.75, 'kiri'], [2.5, 'kanan']]) for (const j of [16, 34]) panahMarka(M, e, S(L.trim + j), o * m, -d, t); else panahMarka(M, e, S(L.trim + 17), e.lajur[0] * m, -d, 'semua', NET.simpang[k].lengan.filter(q => q !== L).map(q => belokKe(NET.simpang[k], L, q))); }
    else if (e.tipe !== 'kampung') { L.henti = L.trim + .8; if (!jalanUtama(k, e)) for (let o = .5; o < e.half - .4; o += .8) garis(M, e, S(L.trim + .7) - .15, S(L.trim + .7) + .15, o * m, .5, 0, .85); } else L.henti = L.trim + .8; }
  zebra(M, NET.merdekaTimur, 172); zebra(M, NET.pasar, 118); zebra(M, NET.stasiun, 262); zebra(M, NET.merdekaBarat, 78);
  const A = NET.simpang.A, y = .016, X = 7.2, Z = 4; for (let i = -5; i <= 5; i++) { const f = (x0, z0, x1, z1) => { const dx = x1 - x0, dz = z1 - z0, l = Math.hypot(dx, dz) || 1, a = -dz / l * .07, b = dx / l * .07; if (l > .5) kotakMarka(M, [[x0 + a, z0 + b], [x1 + a, z1 + b], [x1 - a, z1 - b], [x0 - a, z0 - b]], y, 1, .8); }; const c = i * 2.4; for (const g of [1, -1]) { let q = []; for (const [x, z] of [[-X, g * (-X - c)], [X, g * (X - c)]]) q.push([x, z]); const zc = (x) => g * (x - c); let x0 = -X, x1 = X; const lo = -6.9, hi = 6.9; const xa = g * lo + c, xb = g * hi + c; x0 = Math.max(x0, Math.min(xa, xb)); x1 = Math.min(x1, Math.max(xa, xb)); if (x1 > x0) f(A.x + x0, A.z + zc(x0), A.x + x1, A.z + zc(x1)); } }
  for (const [a, b, c, d] of [[-7.3, -7, 7.3, -7], [-7.3, 7, 7.3, 7], [-7.3, -7, -7.3, 7], [7.3, -7, 7.3, 7]]) { const w = .09; kotakMarka(M, a === c ? [[a - w, b], [a + w, b], [a + w, d], [a - w, d]] : [[a, b - w], [c, b - w], [c, b + w], [a, b + w]], y, 1, .82); }
}
function garis2(M, e, s, o0, o1, w) { const p = [[o0, -w / 2], [o1, -w / 2], [o1, w / 2], [o0, w / 2]].map(([o, d]) => { const q = titik(e, s + d, o, _a); return [q.x, q.z]; }); kotakMarka(M, p, yJalan(e, s) + .014, 0, .92); }
function panahMarka(M, e, s, off, dir, t, ke = [0, -1, 1]) { const w = .09, P = (p) => poliMarka(M, e, s, off, dir, p, 0, .88), lr = ke.includes(0); P([[-w, -2], [w, -2], [w, lr ? 1 : -.2], [-w, lr ? 1 : -.2]]); if (lr) P([[-.34, 1], [.34, 1], [0, 2.3]]); for (const g of t === 'semua' ? ke.filter(q => q) : t === 'kiri' ? [-1] : [1]) { P([[g * w, -.9], [g * .55, -.1], [g * .55, .12], [g * w, -.55]]); P([[g * .55, -.42], [g * 1.1, .02], [g * .55, .45]]); } }

// ── Tanah terbuka ──
function buatMeshTanah(grup) {
  const n = TANAH.n, c = TANAH.sel, bahan = bahanTanah(), q = 36; const nm = (i, j) => { const f = (a, b) => TANAH.H[clamp(b, 0, n - 1) * n + clamp(a, 0, n - 1)], x = f(i - 1, j) - f(i + 1, j), z = f(i, j - 1) - f(i, j + 1), y = 2 * c, l = Math.hypot(x, y, z); return [x / l, y / l, z / l]; };
  for (let J = 0; J < n - 1; J += q) for (let I = 0; I < n - 1; I += q) {
    const P = new Pita('aS'), a = Math.min(q, n - 1 - I), b = Math.min(q, n - 1 - J);
    for (let j = 0; j <= b; j++) for (let i = 0; i <= a; i++) { const k = (J + j) * n + I + i, x = (I + i) * c - DUNIA, z = (J + j) * c - DUNIA, h = TANAH.H[k], d = TANAH.D[k], N = nm(I + i, J + j); let lum = 0; for (const s of SAWAH) lum = Math.max(lum, smooth(1.5, -1.5, Math.max(Math.abs(x - s.x) - s.hx, Math.abs(z - s.z) - s.hz))); const t = kadarLahan(x, z, d, N[1]); P.v(x, h, z, N[0], N[1], N[2], 0, 0, clamp(t), lum, d < 40 ? terang(x, h, z, ...N) : 0, smooth(6, 16, h)); }
    // dua kerapatan: penuh, dan separuh untuk petak jauh yang datar; tepinya diberi tirai supaya tidak ada celah
    const w = a + 1, tepi = [], H = (i, j) => P.P[(j * w + i) * 3 + 1]; for (let i = 0; i < a; i++) tepi.push([i, 0]); for (let j = 0; j < b; j++) tepi.push([a, j]); for (let i = a; i > 0; i--) tepi.push([i, b]); for (let j = b; j > 0; j--) tepi.push([0, j]);
    const bw = tepi.map(([i, j]) => { const v = (j * w + i), p = v * 3, q = v * 4; return P.v(P.P[p], P.P[p + 1] - 2.4, P.P[p + 2], P.N[p], P.N[p + 1], P.N[p + 2], 0, 0, P.J[q], P.J[q + 1], P.J[q + 2], P.J[q + 3]); });
    const susun = st => { const I2 = [], X = [], Y = []; for (let i = 0; i < a; i += st) X.push(i); X.push(a); for (let j = 0; j < b; j += st) Y.push(j); Y.push(b); for (let y = 0; y < Y.length - 1; y++) for (let x = 0; x < X.length - 1; x++) { const p = Y[y] * w + X[x], q = Y[y] * w + X[x + 1], r = Y[y + 1] * w + X[x], s = Y[y + 1] * w + X[x + 1]; I2.push(p, r, q, q, r, s); } const T = tepi.map(([i, j], k) => [i, j, k]).filter(([i, j]) => (i % st === 0 || i === a) && (j % st === 0 || j === b)); T.forEach(([i, j, k], n2) => { const [i1, j1, k1] = T[(n2 + 1) % T.length], v = j * w + i, u = j1 * w + i1; I2.push(v, u, bw[k], u, bw[k1], bw[k]); }); return I2; };
    let galat = 0; for (let j = 0; j <= b; j++) for (let i = 0; i <= a; i++) if (i % 2 || j % 2) { const i0 = i - i % 2, j0 = j - j % 2, i1 = Math.min(a, i0 + 2), j1 = Math.min(b, j0 + 2), m = (H(i % 2 ? i0 : i, j % 2 ? j1 : j) + H(i % 2 ? i1 : i, j % 2 ? j0 : j)) / 2; galat = Math.max(galat, Math.abs(m - H(i, j)) * (TANAH.D[(J + j) * n + I + i] < 16 ? 1 : .3)); }
    const I1 = susun(2), I0 = susun(1); P.I = I1.concat(I0); const g = P.jadi(); kotakGeo(g, P.I, 0, P.I.length); g.userData.tanah = galat < .3 ? [[0, I1.length], [I1.length, I0.length]] : [[I1.length, I0.length], [I1.length, I0.length]]; g.setDrawRange(I1.length, I0.length); const m = new THREE.Mesh(g, bahan); m.receiveShadow = true; m.matrixAutoUpdate = false; grup.add(m); D3.petak.push(m);
  }
  pasangPetak(grup, D3.bahu.jadi(), bahan);
}

// ── Rel kereta, perlintasan, terowongan ──
function buatRel() {
  const X = [xRel(NET.stasiun).x, xRel(NET.lingkar).x], y = REL.y, dekat = x => X.some((c, i) => Math.abs(x - c) < (i ? 5.4 : 5));
  for (let x = REL.x0; x < REL.x1; x += 12) { const b = sb(x, REL.z), x1 = Math.min(REL.x1, x + 12), f = (a, c) => { b.cat('#ffffff', { lay: 'kerikil', r: 1 }); const q = [[a, REL.z - 1.7], [a, REL.z + 1.7], [c, REL.z + 1.7], [c, REL.z - 1.7]]; b.quad(...q.map(([p, r]) => [p, y - .02, r]), [a, 0, a, 3.4, c, 3.4, c, 0]); for (const g of [-1, 1]) { const A = [a, y - .02, REL.z + 1.7 * g], C = [c, y - .02, REL.z + 1.7 * g], D = [c, -.45, REL.z + 2.9 * g], E = [a, -.45, REL.z + 2.9 * g]; g > 0 ? b.quad(E, D, C, A, [a, 0, c, 0, c, 1.4, a, 1.4]) : b.quad(D, E, A, C, [c, 0, a, 0, a, 1.4, c, 1.4]); } }; if (!dekat(x) && !dekat(x1) && !dekat(x + 6)) f(x, x1); else { let s = x; for (let k = x; k <= x1; k += .5) { if (dekat(k)) { if (k > s) f(s, k); s = k + .5; } } if (s < x1) f(s, x1); }
    b.cat('#6b5648', { r: .45, m: .8 }); for (const g of [-.53, .53]) b.kotak((x + x1) / 2, y - .02, REL.z + g, x1 - x, .115, .07, 'dba'); }
  for (let x = Math.max(REL.x0, -430); x < REL.x1; x += .72) if (!dekat(x)) sb(x, REL.z).cat('#b9b4aa', { lay: 'beton' }).kotak(x, y - .1, REL.z, .24, .11, 2.1, 'krdba');
  const x = REL.x1, b = sb(x - 1, REL.z); b.cat('#c9c4b8', { lay: 'batu' }); for (const [z, w, h0, h1] of [[-7, 7.4, -1, 8.6], [7, 7.4, -1, 8.6], [0, 6.8, 6.1, 8.6]]) b.kotak(x + .8, h0, REL.z + z, 1.6, h1 - h0, w); b.cat('#8c867a', { lay: 'beton' }).kotak(x + .7, 8.6, REL.z, 2.2, .5, 21.6); b.cat('#020202', { r: 1 }).kotak(x + 1.4, -.5, REL.z, .2, 7, 7); for (let i = 0; i < 9; i++) { const a = i / 8 * Math.PI, c = Math.cos(a) * 3.4, d = Math.sin(a) * 2.6 + 3.5; b.cat('#d8d2c4', { lay: 'batu' }); b.di(x - .05, d, REL.z + c, 0, a - Math.PI / 2).kotak(0, -.1, 0, .35, .7, 1.35).tarik(); }
}

// ── Tiang listrik dan kabel ──
function buatTiang() {
  const R = acak(71); const atur = { stasiun: [1, 36], pasar: [-1, 32], merdekaBarat: [1, 40], merdekaTimur: [-1, 40], kampung: [1, 38], desa: [-1, 46], gunung: [1, 50], lingkar: [-1, 44], kelok: [-1, 52], puncakA: [1, 48], puncakB: [-1, 50], puncakC: [1, 52], pintas: [1, 46] };
  for (const e of NET.ruas) {
    const [sd, jr] = atur[e.id]; let lama = null; const o = sd * (e.half + (e.walk ? e.walk - .45 : 2.1)), a = e === NET.kelok ? JEPIT.s[5].s1 + 12 : e.trim0 + 5, b = e.L - e.trim1 - 4, n = Math.round((b - a) / jr);
    for (let i = 0; i <= n; i++) { const s = lerp(a, b, i / n), q = titik(e, s, o, {}), g = sb(q.x, q.z), y = tinggiTanah(q.x, q.z) - .3 > q.y - 1.5 ? Math.min(q.y, tinggiTanah(q.x, q.z)) : tinggiTanah(q.x, q.z), H = 9 + R() * .6, yw = yawKe(q.tx, q.tz); if (Math.abs(q.z - REL.z) < 6) continue;
      g.cat('#a9a59c', { lay: 'beton', r: .9 }).tabung([q.x, y - .3, q.z], [q.x, y + H, q.z], .16, .1, 8); padatL(q.x, q.z, .17, 'tiang', 8);
      g.di(q.x, y, q.z, yw).cat('#5c4a3a', { lay: 'kayu' }).kotak(0, H - .5, 0, 1.9, .12, .1).cat('#4b4f52', { r: .5, m: .6 }).kotak(0, H - 1.5, 0, 1.1, .08, .08); for (const k of [-.85, 0, .85]) g.cat('#7c4a2d', { r: .3 }).tabung([k, H - .38, 0], [k, H - .2, 0], .045, .03, 6);
      if (R.ya(.18)) g.cat('#75797a', { r: .55, m: .4 }).tabung([sd * .45, H - 3.4, 0], [sd * .45, H - 2.3, 0], .28, .28, 10); if (R.ya(.55)) g.cat('#2b2d2f', { r: .7 }).kotak(-sd * .2, H - 3.2 - R(), .0, .28, .4, .2); if (R.ya(.5)) { g.cat('#17181a', { r: .7 }); const c = R.r(.18, .3); for (let k = 0; k < 7; k++) { const t0 = k / 7 * TAU, t1 = (k + 1) / 7 * TAU; g.tabung([Math.cos(t0) * c + .2, H - 2.6 + Math.sin(t0) * c, .1], [Math.cos(t1) * c + .2, H - 2.6 + Math.sin(t1) * c, .1], .035, .035, 4, { buka: true }); } }
      g.tarik(); const ini = { q, y: y + H, yw }; const lampu = !e.walk && i % (e.id === 'kampung' ? 1 : 2) === 0; if (lampu) { const px = q.x + q.tz * o / Math.abs(o) * 1.5, pz = q.z - q.tx * o / Math.abs(o) * 1.5; g.cat('#6f7477', { r: .5, m: .6 }).tabung([q.x, y + 6.2, q.z], [px, y + 6.9, pz], .03, .03, 6); g.cat('#fff1d0', { e: 220 }).bola(px, y + 6.8, pz, .16, .07, .16, 8, 5); pasangLampu(px, y + 6.6, pz, e.id === 'kampung' ? .62 : .85); }
      if (lama && Math.hypot(q.x - lama.q.x, q.z - lama.q.z) < 62) { const c = Math.cos(yw), sn = Math.sin(yw), c0 = Math.cos(lama.yw), s0 = Math.sin(lama.yw); const kab = [[-.85, -.18, .9, .016], [0, -.18, .8, .016], [.85, -.18, 1, .016]]; const ramai = e.walk ? 6 : 3; for (let k = 0; k < ramai; k++) kab.push([R.r(-.5, .5), -1.45 - R() * .5, R.r(.8, 2.1), R.r(.012, .024)]); g.cat('#101112', { r: .7 }); for (const [ox, dy, lk, r] of kab) { let p = null; for (let k = 0; k <= 7; k++) { const t = k / 7, x = lerp(lama.q.x + ox * c0, q.x + ox * c, t), z = lerp(lama.q.z - ox * s0, q.z - ox * sn, t), yy = lerp(lama.y, ini.y, t) + dy - lk * 4 * t * (1 - t); if (p) g.tabung(p, [x, yy, z], r, r, 3, { buka: true }); p = [x, yy, z]; } } }
      lama = ini;
    }
  }
}
function buatLampuJalan() {
  for (const e of NET.ruas) { if (!e.walk) continue; const a = e.trim0 + 12, b = e.L - e.trim1 - 12, n = Math.round((b - a) / e.lampu);
    for (let i = 0; i <= n; i++) { const s = lerp(a, b, i / n), dua = e.tipe === 'kota', sd = dua ? 1 : e.id === 'stasiun' ? -1 : 1, q = titik(e, s, dua ? 0 : sd * (e.half + .5), {}), g = sb(q.x, q.z), yw = yawKe(q.tx, q.tz), y = q.y + .15, H = dua ? 9.4 : 7.6; if (Math.abs(q.z - REL.z) < 7) continue;
      g.di(q.x, y, q.z, yw).cat('#7d8488', { r: .45, m: .7 }).tabung([0, 0, 0], [0, .9, 0], .13, .1, 10).tabung([0, .9, 0], [0, H - .6, 0], .085, .055, 8); for (const d of dua ? [-1, 1] : [-sd]) { const L = dua ? 2.4 : 2; g.cat('#7d8488', { r: .45, m: .7 }).pipa([[0, H - .6, 0], [d * L * .35, H - .1, 0], [d * L, H + .1, 0]], .035, 6); g.cat('#b9bfc3', { r: .4, m: .5 }).kotak(d * (L + .25), H + .06, 0, .75, .09, .26); g.cat('#fff0cc', { e: 235 }).kotak(d * (L + .28), H + .03, 0, .6, .03, .2, 'udbkr'); const w = [q.x + Math.cos(yw) * d * (L + .2), q.z - Math.sin(yw) * d * (L + .2)]; pasangLampu(w[0], y + H, w[1], dua ? 1.25 : 1.1); } g.tarik(); padatL(q.x, q.z, .15, 'tiang', 8); } }
}

// ── Rambu di tepi kiri jalan ──
function rambu(e, s, dir, r, w, h, tinggi = 2.1, o = {}) {
  const off = -dir * (e.half + (o.jarak ?? (e.walk ? .55 : 1.1))), q = titik(e, s, off, {}), y = e.walk ? q.y + .15 : Math.max(q.y - .1, tinggiTanah(q.x, q.z)), yw = yawKe(-q.tx * dir, -q.tz * dir), g = sb(q.x, q.z), p = sp(q.x, q.z);
  if (!o.numpang) { g.di(q.x, y, q.z, yw).cat('#9aa0a3', { r: .45, m: .7 }); for (const k of o.dua ? [-w * .36, w * .36] : [0]) g.tabung([k, -.3, .03], [k, tinggi + h * (o.dua ? .9 : .5), .03], .035, .035, 7); g.tarik(); padatL(q.x, q.z, .12, 'rambu', 3); }
  g.di(q.x, y, q.z, yw); if (o.kotak) g.cat('#8b9094', { r: .5, m: .5 }).kotak(0, tinggi, .012, w, h, .02, 'bkrau'); else g.cat('#7f8588', { r: .5, m: .5 }).tabung([0, tinggi + h / 2, .001], [0, tinggi + h / 2, .012], h * .47, h * .47, o.sisi || 16); g.tarik(); tempel(p, q.x, y + tinggi, q.z, yw, w, h, r, -.004); return q;
}
function tempel(p, x, y, z, yw, w, h, r, dz = 0, e = 0) { p.di(x, y, z, yw).cat('#ffffff', { r: .55, e }); p.quad([w / 2, 0, dz], [-w / 2, 0, dz], [-w / 2, h, dz], [w / 2, h, dz], [r.u0, r.v0, r.u1, r.v0, r.u1, r.v1, r.u0, r.v1]); p.tarik(); }
function buatRambu() {
  const N = NET, wrn = (e, s, d, n, t) => rambu(e, s, d, rambuPeringatan(n), .95, .95, t || 1.95, { sisi: 4 }), bul = (e, s, d, n, t) => rambu(e, s, d, rambuBulat(n), .68, .68, t || 2.05), besar = (e, s, d, k, b, w = 3, h = 1.4) => rambu(e, s, d, rppj(k, b, 330, 150), w, h, 2.4, { dua: 1, kotak: 1, jarak: e.walk ? 1.3 : 2.2 });
  // batas kecepatan di awal tiap ruas, dua arah
  for (const e of N.ruas) { bul(e, e.trim0 + 16, 1, String(e.limit)); bul(e, e.L - e.trim1 - 16, -1, String(e.limit)); }
  const L = e => e.L; wrn(N.merdekaBarat, L(N.merdekaBarat) - 95, 1, 'lampu'); wrn(N.merdekaTimur, 95, -1, 'lampu'); wrn(N.stasiun, 82, -1, 'lampu'); wrn(N.pasar, 84, -1, 'lampu');
  wrn(N.merdekaBarat, 60, 1, 'orang'); wrn(N.merdekaTimur, 140, 1, 'anak'); wrn(N.merdekaTimur, 205, -1, 'anak'); wrn(N.pasar, 90, 1, 'orang'); wrn(N.pasar, 150, -1, 'orang'); wrn(N.stasiun, 232, 1, 'orang');
  const rs = xRel(N.stasiun).s, rl = xRel(N.lingkar).s; for (const [e, s] of [[N.stasiun, rs], [N.lingkar, rl]]) for (const d of [1, -1]) { wrn(e, s - d * 52, d, 'kereta'); const q = rambu(e, s - d * 7.5, d, silangKereta(), 1.35, 1.12, 2.5, { sisi: 4, jarak: e.walk ? .7 : 1.4 }); if (e === N.lingkar) rambu(e, s - d * 7.5, d, papanUmum('awasKA', 200, 70, '#f7c500', [['AWAS KERETA API', .32, .34, '#111'], ['TANPA PALANG PINTU', .72, .26, '#b3140d']], '#111'), 1.5, .5, 1.75, { numpang: 1, kotak: 1, jarak: 1.4 }); }
  wrn(N.kampung, 34, 1, 'polisiTidur', 1.7); wrn(N.kampung, L(N.kampung) - 34, -1, 'polisiTidur', 1.7); wrn(N.kampung, 200, 1, 'anak', 1.7); wrn(N.desa, 150, 1, 'sapi'); wrn(N.desa, 560, -1, 'sapi'); wrn(N.desa, 60, 1, 'berkelok'); wrn(N.desa, L(N.desa) - 70, -1, 'berkelok');
  wrn(N.gunung, 46, 1, 'tanjakan'); wrn(N.gunung, 70, 1, 'berkelok'); wrn(N.gunung, L(N.gunung) - 40, -1, 'tanjakan'); wrn(N.gunung, 520, 1, 'turunan'); wrn(N.gunung, 330, -1, 'turunan'); wrn(N.gunung, 160, 1, 'licin');
  wrn(N.lingkar, 60, 1, 'seru'); wrn(N.lingkar, L(N.lingkar) - 70, -1, 'seru');
  rambuKelok(); rambuPuncak();
  // rambu pendahulu petunjuk jurusan
  besar(N.merdekaBarat, 205, 1, 'mb', [['lurus', 'Bukit Indah'], ['kiri', 'Stasiun'], ['kanan', 'Pasar Baru']]); besar(N.merdekaTimur, 95 - 14, -1, 'mt', [['lurus', 'Jl. Lingkar'], ['kanan', 'Stasiun'], ['kiri', 'Pasar Baru']]); besar(N.stasiun, 66, -1, 'st', [['lurus', 'Pasar Baru'], ['kiri', 'Bukit Indah'], ['kanan', 'Jl. Lingkar']]); besar(N.pasar, 68, -1, 'ps', [['lurus', 'Stasiun'], ['kiri', 'Jl. Lingkar'], ['kanan', 'Bukit Indah']]);
  besar(N.merdekaTimur, 235, 1, 'mt2', [['lurus', 'Kelok Enam'], ['kiri', 'Bukit Indah'], ['kanan', 'Desa Sukamaju']]); besar(N.merdekaBarat, 66, -1, 'mb2', [['lurus', 'Puncak'], ['kanan', 'Jl. Lingkar'], ['kiri', 'Gang Melati']]); besar(N.stasiun, 275, 1, 'st2', [['lurus', 'Kelok Enam'], ['kanan', 'Bukit Indah'], ['kiri', 'Jl. Lingkar']]); besar(N.kelok, L(N.kelok) - 56, 1, 'kl1', [['lurus', 'Stasiun · Kota'], ['kanan', 'Jl. Lingkar'], ['kiri', 'Bukit Indah']]); besar(N.kelok, 50, -1, 'kl2', [['lurus', 'Kota'], ['kanan', 'Bukit Indah'], ['kiri', 'Desa Sukamaju']]); besar(N.gunung, L(N.gunung) - 52, 1, 'gn2', [['lurus', 'Jl. Lingkar'], ['kiri', 'Stasiun · Kota'], ['kanan', 'Kelok Enam']]); besar(N.lingkar, 52, -1, 'lk2', [['lurus', 'Bukit Indah'], ['kanan', 'Stasiun · Kota'], ['kiri', 'Kelok Enam']]); besar(N.pasar, 226, 1, 'ps2', [['lurus', 'Puncak'], ['kiri', 'Desa Sukamaju'], ['kanan', 'Gang Melati']]); besar(N.desa, L(N.desa) - 60, 1, 'ds2', [['lurus', 'Bukit Indah'], ['kiri', 'Kota'], ['kanan', 'Kelok Enam']]); besar(N.lingkar, L(N.lingkar) - 62, 1, 'lk3', [['kiri', 'Kota'], ['lurus', 'Gang Melati']]); besar(N.desa, 66, -1, 'ds3', [['lurus', 'Gang Melati'], ['kanan', 'Pasar · Kota']]); besar(N.gunung, 52, -1, 'gn3', [['lurus', 'Desa Sukamaju'], ['kanan', 'Kota'], ['kiri', 'Kelok Enam']]);
  for (const s of [120, 215]) bul(N.pasar, s, 1, 'parkir'); bul(N.merdekaTimur, 120, 1, 'stop'); bul(N.merdekaBarat, 120, -1, 'stop');
  // papan panah di tikungan
  for (const e of [N.gunung, N.desa, N.kelok, N.puncakA, N.puncakB, N.puncakC, N.pintas]) for (let s = e.trim0 + 26; s < L(e) - e.trim1 - 20; s += 9) { const k = titik(e, s, 0, _a).k; if (Math.abs(k) < (e === N.gunung ? .017 : naik(e) ? .026 : .0145)) continue; for (const d of [1, -1]) { const sd = d > 0 ? s : s + 4.5; if (d < 0 && titik(e, sd, 0, _a).k * k < 0) continue; const kn = k * d > 0, off = -Math.sign(k) * (e.half + 1.5), q = titik(e, sd, off, {}), t = titik(e, sd - d * 14, 0, {}), dx = t.x - q.x, dz = t.z - q.z, l = Math.hypot(dx, dz), yw = yawKe(dx / l, dz / l), y = Math.max(tinggiTanah(q.x, q.z), q.y - .3), g = sb(q.x, q.z); { g.cat('#8f9598', { r: .5, m: .6 }).tabung([q.x, y - .4, q.z], [q.x, y + 1.7, q.z], .035, .035, 6); padatL(q.x, q.z, .1, 'rambu', 1.7); } g.di(q.x, y, q.z, yw).cat('#55595b', { r: .6 }).kotak(0, .85, -.045, .52, .68, .02, 'bkrau').tarik(); tempel(sp(q.x, q.z), q.x, y + .85, q.z, yw, .52, .68, rambuChevron(kn), -.06); } }        // tiap arah punya tiang sendiri, supaya kedua papannya tidak saling menembus di tikungan rapat
  // papan nama jalan di sudut simpang
  for (const k in N.simpang) for (const A of N.simpang[k].lengan) { const e = A.e, s = A.ujung ? e.L - A.trim - 1 : A.trim + 1, q = titik(e, s, (A.ujung ? 1 : -1) * (e.half + .55), {}), g = sb(q.x, q.z), y = q.y + .1, yw = yawKe(-q.tz, q.tx); g.cat('#0a5a37', { r: .5 }).tabung([q.x, y, q.z], [q.x, y + 2.75, q.z], .03, .03, 7); for (const t of [0, Math.PI]) tempel(sp(q.x, q.z), q.x, y + 2.35, q.z, yw + t, 1.5, .32, namaJalan(e.nama), -.03); }
}
function rambuKelok() { // rambu, cermin cembung, dan lampu di Jl. Kelok Enam
  const e = NET.kelok, L = e.L, J = JEPIT.s, wrn = (s, d, n) => rambu(e, s, d, rambuPeringatan(n), .95, .95, 1.95, { sisi: 4 }), pp = (s, d, k, w, h, bg, baris, t = 1.5) => rambu(e, s, d, papanUmum(k, Math.round(w * 112), Math.round(h * 112), bg, baris, bg === '#f7c500' ? '#111' : '#fff'), w, h, t, { kotak: 1, dua: 1 });
  pp(66, 1, 'curam', 2.1, .95, '#f7c500', [['TANJAKAN CURAM 1 KM', .3, .27, '#111'], ['GUNAKAN GIGI RENDAH', .68, .24, '#111']]); wrn(38, 1, 'tanjakan'); wrn(96, 1, 'berkelok'); pp(L - 74, -1, 'curam', 2.1, .95, '#f7c500', [], 1.5); wrn(L - 40, -1, 'tanjakan'); wrn(L - 108, -1, 'berkelok');
  J.forEach((q, i) => { for (const d of [1, -1]) { const s = d > 0 ? q.s0 - 24 : q.s1 + 24; wrn(s - d * 11, d, (d > 0) === q.ki ? 'kiriTajam' : 'kananTajam'); pp(s, d, 'kelok' + (i + 1), 1.15, .8, '#00693c', [['KELOK ' + (i + 1), .34, .42, '#fff', 'Overpass', 900], ['BUNYIKAN KLAKSON', .74, .17, '#ffe45a']], 1.6); }
    const o = (q.ki ? 1 : -1) * (e.half + 1.35), c = titik(e, q.s, o, {}), y = Math.max(tinggiTanah(c.x, c.z), c.y - .4), yw = yawKe(c.tz * Math.sign(o), -c.tx * Math.sign(o)), b = sb(c.x, c.z); b.cat('#8f9598', { r: .5, m: .6 }).tabung([c.x, y - .3, c.z], [c.x, y + 2.7, c.z], .045, .04, 8); padatL(c.x, c.z, .12, 'rambu', 3); b.di(c.x, y + 2.35, c.z, yw, -.12).cat('#ff6a10', { r: .45 }).tabung([0, 0, .02], [0, 0, -.05], .5, .5, 22).cat('#aebfca', { r: .08, m: .8 }).bola(0, 0, -.045, .43, .43, .05, 18, 8).tarik(); /* cermin cembung */
    const p = titik(e, q.s + 7, o * 1.12, {}), yy = Math.max(tinggiTanah(p.x, p.z), p.y - .4), g = sb(p.x, p.z), kx = -p.tz * -Math.sign(o), kz = p.tx * -Math.sign(o); g.cat('#7d8488', { r: .45, m: .7 }).tabung([p.x, yy - .3, p.z], [p.x, yy + 6.4, p.z], .08, .055, 8).pipa([[p.x, yy + 6.2, p.z], [p.x + kx * .8, yy + 6.7, p.z + kz * .8], [p.x + kx * 1.9, yy + 6.85, p.z + kz * 1.9]], .032, 6); g.cat('#fff0cc', { e: 235 }).bola(p.x + kx * 1.95, yy + 6.78, p.z + kz * 1.95, .3, .07, .3, 8, 5); pasangLampu(p.x + kx * 1.95, yy + 6.6, p.z + kz * 1.95, 1.05); padatL(p.x, p.z, .14, 'tiang', 6); });
  for (const [s, d, n] of [[J[5].s1 + 60, 1, 'turunan'], [1060, 1, 'turunan'], [1235, 1, 'turunan'], [1400, 1, 'turunan'], [1570, 1, 'turunan'], [1770, 1, 'turunan'], [1190, -1, 'turunan'], [1010, -1, 'turunan'], [J[5].s0 - 14, -1, 'turunan'], [J[3].s0 - 12, -1, 'turunan'], [1330, 1, 'berkelok'], [1500, -1, 'berkelok']]) wrn(s, d, n);
  for (const [s, d] of [[J[5].s1 + 44, 1], [1745, 1], [J[5].s0 - 34, -1]]) pp(s, d, 'rem', 2.1, .95, '#c8102e', [['TURUNAN PANJANG', .3, .28, '#fff'], ['GIGI RENDAH · JANGAN NETRAL', .68, .2, '#ffe45a']]);
}
function dindingPenahan() { for (const e of NET.ruas) if (lereng3(e)) dindingRuas(e); }
function dindingRuas(e) { // pasangan batu kali di sisi tebing, dengan urukan di belakangnya
  const T = (s, sd, o) => { const q = titik(e, s, sd * (e.half + o), {}); return q; }; for (const sd of [-1, 1]) { let run = []; const pasang2 = () => { if (run.length > 3) run.forEach(([s, H], i) => { const t = Math.min(1, (i + .5) / 2, (run.length - i - .5) / 2), H2 = (run[i + 1] || [0, .2])[1], h0 = i ? H : .15, h1 = i < run.length - 1 ? H2 : .15, P = (s, o, y) => { const q = T(s, sd, o); return [q.x, q.y + y, q.z]; }, g = sb(T(s, sd, 3).x, T(s, sd, 3).z), k = (A, B, C, D, uv) => sd < 0 ? g.quad(A, B, C, D, uv) : g.quad(B, A, D, C, uv && [uv[2], uv[3], uv[0], uv[1], uv[6], uv[7], uv[4], uv[5]]), a = s, b = s + 4; g.cat('#ffffff', { lay: 'batu', r: .95 }); k(P(a, 3.1, -.5), P(b, 3.1, -.5), P(b, 3.1 + h1 * .28, h1), P(a, 3.1 + h0 * .28, h0), [a, 0, b, 0, b, h1 + .5, a, h0 + .5]); g.cat('#c9c4b8', { lay: 'beton', r: .9 }); k(P(a, 3.05 + h0 * .28, h0), P(b, 3.05 + h1 * .28, h1), P(b, 3.05 + h1 * .28, h1 + .14), P(a, 3.05 + h0 * .28, h0 + .14)); k(P(a, 3.05 + h0 * .28, h0 + .14), P(b, 3.05 + h1 * .28, h1 + .14), P(b, 3.6 + h1 * .28, h1 + .14), P(a, 3.6 + h0 * .28, h0 + .14)); const bl = s => { const q = T(s, sd, 9.5); return [q.x, tinggiTanah(q.x, q.z) + .05, q.z]; }, uk = [P(a, 3.6 + h0 * .28, h0 + .1), P(b, 3.6 + h1 * .28, h1 + .1), bl(b), bl(a)]; (D3.urukan || (D3.urukan = [])).push(sd < 0 ? uk : [uk[1], uk[0], uk[3], uk[2]]); const m = T(s + 2, sd, 3.4); padatK(m.x, m.z, .3, 2.05, yawKe(m.tx, m.tz), 'tembok', 1.5); }); run = []; };
    for (let s = e.trim0 + 40; s < e.L - e.trim1 - 30; s += 4) { const q = T(s + 2, sd, 9), y = yJalan(e, s + 2), h = Math.min(tinggiTanah(q.x, q.z), tinggiTanah(T(s, sd, 9).x, T(s, sd, 9).z)) - y, dk = e === NET.kelok && JEPIT.s.some(j => s > j.s0 - 3 && s < j.s1 && (j.ki ? -1 : 1) === sd); if (h > 1.7 && !dk) run.push([s, clamp(h * .62, .9, 2.5)]); else pasang2(); } pasang2(); }
}
function buatPagarJalan() { // pagar pengaman di sisi jurang
  for (const e of NET.ruas) if (naik(e)) for (const sd of [-1, 1]) { let sebelum = false; for (let s = e.trim0 + 24; s < e.L - e.trim1 - 16; s += 4) { const q = titik(e, s + 2, sd * (e.half + 9), {}), h = tinggiTanah(q.x, q.z), y = yJalan(e, s + 2), jl = e === PENYELAMAT.e && sd < 0 && s > PENYELAMAT.s - 6 && s < PENYELAMAT.s + 30, jur = !jl && h < y - 1.3 && q.k * sd < .04 /* sisi dalam tikungan jepit dan mulut jalur penyelamat dibiarkan terbuka */; if (jur || !jl && sebelum && h < y - .7 && q.k * sd < .04) { const o = sd * (e.half + .75), a = titik(e, s, o, {}), b = titik(e, s + 4, o, {}), g = sb(a.x, a.z), dx = -a.tz * sd, dz = a.tx * sd; const p = (q, y, d) => [q.x + dx * d, q.y + y, q.z + dz * d]; g.cat('#a7adb0', { r: .38, m: .75 }); const prof = [[.42, .0], [.5, -.07], [.57, 0], [.64, -.07], [.72, 0]]; for (let i = 0; i < 4; i++) { const A = p(a, ...prof[i]), B = p(b, ...prof[i]), C = p(b, ...prof[i + 1]), D = p(a, ...prof[i + 1]); sd > 0 ? g.quad(B, A, D, C) : g.quad(A, B, C, D); const k = .0; sd > 0 ? g.quad(A, B, C, D) : g.quad(B, A, D, C); } g.cat('#8c9194', { r: .5, m: .6 }).kotak(a.x + dx * .08, a.y - .6, a.z + dz * .08, .1, 1.3, .1); if (Math.round(s / 4) % 3 === 0) g.cat('#ff7a1a', { r: .4, e: 20 }).kotak(a.x - dx * .1, a.y + .62, a.z - dz * .1, .06, .09, .06); const m = titik(e, s + 2, o, {}); padatK(m.x, m.z, .12, 2.05, yawKe(m.tx, m.tz), 'pagar', .8); } sebelum = jur; } }
}
// ── Sawah: pematang, air, dan padi ──
function buatSawah(grup) {
  const air = new Bentuk(), R = acak(19); air.cat('#ffffff');
  for (const S of SAWAH) { const nx = Math.max(1, Math.round(S.hx * 2 / 21)), nz = Math.max(1, Math.round(S.hz * 2 / 15)), dx = S.hx * 2 / nx, dz = S.hz * 2 / nz, x0 = S.x - S.hx, z0 = S.z - S.hz; const boleh = (x, z, m = 1) => { const p = proyeksi(x, z, 1, _a); return !p || p.jarak > p.e.walk + 6 + m; };
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const cx = x0 + (i + .5) * dx, cz = z0 + (j + .5) * dz; if (![[-.5, -.5], [.5, -.5], [.5, .5], [-.5, .5], [0, 0], [0, .5], [0, -.5], [.5, 0], [-.5, 0]].every(([a, b]) => boleh(cx + a * dx, cz + b * dz))) continue;
      const y = S.y - .16 + R.r(-.05, .05); air.quad([cx - dx / 2, y, cz - dz / 2], [cx - dx / 2, y, cz + dz / 2], [cx + dx / 2, y, cz + dz / 2], [cx + dx / 2, y, cz - dz / 2]); const b = sb(cx, cz); b.cat(R.pilih(['#6f7a3c', '#7a7a42', '#65753a']), { r: 1 }); const h = .52, w = .55; const bukit = (ax, az, bx, bz) => { const p = [ax === bx ? w / 2 : 0, ax === bx ? 0 : w / 2]; b.quad([ax - p[0] * 1.9, y - .2, az - p[1] * 1.9], [ax - p[0] * .7, y + h - .2, az - p[1] * .7], [bx - p[0] * .7, y + h - .2, bz - p[1] * .7], [bx - p[0] * 1.9, y - .2, bz - p[1] * 1.9]); b.quad([ax + p[0] * .7, y + h - .2, az + p[1] * .7], [ax + p[0] * 1.9, y - .2, az + p[1] * 1.9], [bx + p[0] * 1.9, y - .2, bz + p[1] * 1.9], [bx + p[0] * .7, y + h - .2, bz + p[1] * .7]); b.quad([ax - p[0] * .7, y + h - .2, az - p[1] * .7], [ax + p[0] * .7, y + h - .2, az + p[1] * .7], [bx + p[0] * .7, y + h - .2, bz + p[1] * .7], [bx - p[0] * .7, y + h - .2, bz - p[1] * .7]); };
      const xa = cx - dx / 2, xb = cx + dx / 2, za = cz - dz / 2, zb = cz + dz / 2; bukit(xa, zb, xa, za); bukit(xa, za, xb, za); if (i === nx - 1 || !boleh(cx + dx, cz)) bukit(xb, zb, xb, za); if (j === nz - 1 || !boleh(cx, cz + dz)) bukit(xa, zb, xb, zb);
      const usia = derau(cx * .02 + 4, cz * .02 + 9); padi(cx, y, cz, dx - 1.4, dz - 1.4, usia, R); } }
  const m = new THREE.Mesh(air.jadi(), bahanAir({ c: 0x3a3626, a: .9, riak: '.05' })); m.matrixAutoUpdate = false; m.receiveShadow = true; grup.add(m); m.renderOrder = 2;
}
