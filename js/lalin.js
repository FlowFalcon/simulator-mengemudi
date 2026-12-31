'use strict';
// ── Lalu lintas: kendaraan lain, lampu merah, simpang, dan kereta ────────
const JENIS = { // L panjang, W lebar, vf faktor kecepatan, a akselerasi, b pengereman nyaman
  hatch: { L: 3.6, W: 1.68, vf: 1, a: 1.7, b: 2.6, mobil: 1 }, mpv: { L: 4.15, W: 1.7, vf: .98, a: 1.6, b: 2.6, mobil: 1 }, angkot: { L: 3.95, W: 1.62, vf: .92, a: 1.8, b: 3.4, mobil: 1 }, pikap: { L: 4.1, W: 1.66, vf: .88, a: 1.3, b: 2.4, mobil: 1 },
  truk: { L: 6.1, W: 2.1, vf: .72, a: .8, b: 2.1, mobil: 1, besar: 1 }, bus: { L: 8.7, W: 2.4, vf: .78, a: .9, b: 2.2, mobil: 1, besar: 1 },
  matic: { L: 1.9, W: .72, vf: 1.04, a: 2.2, b: 3, motor: 1 }, bebek: { L: 1.9, W: .72, vf: .96, a: 1.9, b: 3, motor: 1 }, kopling: { L: 2, W: .76, vf: 1.12, a: 2.6, b: 3.2, motor: 1 }, becak: { L: 2.3, W: 1.1, vf: .22, a: .5, b: 1.2, pelan: 1 }, gerobak: { L: 2.3, W: .95, vf: .085, a: .4, b: 1, pelan: 1 },
};
const RAGAM = { // peluang jenis kendaraan di tiap tipe jalan
  kota: [['matic', 26], ['bebek', 16], ['kopling', 9], ['mpv', 17], ['hatch', 13], ['angkot', 8], ['pikap', 4], ['bus', 3], ['truk', 2]], kolektor: [['matic', 30], ['bebek', 20], ['kopling', 8], ['mpv', 12], ['hatch', 10], ['angkot', 9], ['pikap', 5], ['becak', 4]], pasar: [['matic', 30], ['bebek', 24], ['kopling', 5], ['mpv', 7], ['hatch', 5], ['angkot', 11], ['pikap', 7], ['becak', 9], ['gerobak', 4]],
  kampung: [['matic', 48], ['bebek', 34], ['kopling', 4], ['hatch', 3], ['becak', 5], ['gerobak', 6]], desa: [['bebek', 34], ['matic', 26], ['kopling', 6], ['pikap', 14], ['mpv', 8], ['hatch', 4], ['truk', 7]], gunung: [['matic', 24], ['bebek', 22], ['kopling', 14], ['mpv', 13], ['hatch', 6], ['pikap', 10], ['truk', 11]], lingkar: [['truk', 24], ['bebek', 20], ['matic', 20], ['kopling', 8], ['pikap', 10], ['mpv', 10], ['bus', 6]],
  kelok: [['matic', 26], ['bebek', 22], ['kopling', 14], ['mpv', 14], ['hatch', 8], ['pikap', 10], ['truk', 6]],
  puncak: [['matic', 24], ['bebek', 14], ['kopling', 14], ['mpv', 22], ['hatch', 14], ['pikap', 5], ['bus', 6], ['truk', 5], ['angkot', 5]], pintas: [['matic', 40], ['bebek', 30], ['kopling', 12], ['hatch', 8], ['mpv', 5], ['pikap', 5]],
};
const PADAT = { kota: 1.5, kolektor: 1.1, pasar: 1.25, kampung: .7, desa: .55, gunung: .5, lingkar: .7, kelok: .3, puncak: 1.15, pintas: .5 };
const LAMPU = { hijau: 12, kuning: 3, jeda: 1.5 };
const LALIN = { ag: [], t: 0, maks: 40, padat: 1, R: acak(2024), pem: null, gerak: [], kereta: null, kej: [], aktif: true, no: 1 };

function lampuMerah(i, S = NET.simpang.A, t = LALIN.t + (S.geser || 0)) { // keadaan lampu lengan ke-i di simpang berlampu: [warna, sisa detik]
  const n = S.lengan.length, f = LAMPU.hijau + LAMPU.kuning + LAMPU.jeda, c = f * n, p = ((t - i * f) % c + c) % c;
  if (p < LAMPU.hijau) return ['hijau', LAMPU.hijau - p]; if (p < LAMPU.hijau + LAMPU.kuning) return ['kuning', LAMPU.hijau + LAMPU.kuning - p]; return ['merah', c - p];
}
const lengan = (e, arah) => { const S = NET.simpang[arah > 0 ? e.b : e.a]; return S.lengan.find(L => L.e === e && L.ujung === (arah > 0 ? 1 : 0)); };
const ujungS = (e, arah) => arah > 0 ? e.L - e.trim1 : e.trim0;

class Agen {
  constructor(jenis, e, arah, s, o = {}) {
    const J = JENIS[jenis], R = LALIN.R; Object.assign(this, { no: LALIN.no++, jenis, J, L: J.L, W: J.W, e, arah, s, v: 0, sudah: 0, sein: 0, rem: 0, putar: R() * 6, lean: 0, x: 0, y: 0, z: 0, yaw: 0, pitch: 0, jalur: null, tuju: null, diam: 0, tunggu: 0, pik: R(), sifat: R.r(.86, 1.12), terang: 0, a: 0, sabar: 0, warna: R(), warna2: R(), varian: R(), klak: R.r(2, 5) });
    this.pref = this.pilihLajur(); this.off = o.off ?? this.pref; this.offT = this.off; this.v = o.v ?? this.vMau() * .8; this.cek = R(); this.tempat(0);
    if (jenis === 'angkot') this.ngetem = R.r(6, 24); Object.assign(this, o.isi);
  }
  pilihLajur(sein = 0) { // geseran samping yang disukai di ruas ini
    const e = this.e, R = LALIN.R, sd = -this.arah, J = this.J; if (J.pelan) return sd * (e.half - J.W / 2 - .25); let l = e.lajur[0]; if (e.lajur.length > 1) { l = J.motor ? R.r(3.0, 6.7) : J.besar || this.jenis === 'angkot' ? e.lajur[0] : e.lajur[R.ya(.5) ? 0 : 1]; if (sein < 0) l = J.motor ? R.r(5.2, 6.6) : e.lajur[0]; if (sein > 0) l = J.motor ? R.r(1.7, 3.2) : e.lajur[1]; return sd * l; }
    if (J.motor) l += R.r(-.25, .75) * Math.min(1, e.half / 4); if (J.besar) l = Math.min(l + .1, e.half - J.W / 2 - .15); return sd * Math.min(l, e.half - J.W / 2 - .12);
  }
  vMau() { return this.e.limit / 3.6 * this.J.vf * this.sifat * (this.J.motor ? .92 : .84) * (NET.basah ? .85 : 1) * (KABUT.tebal || KABUT.asap.length ? 1 - .5 * kadarKabutDi(this.x, this.y + 1, this.z) : 1); }
  sisaJalan() { return (ujungS(this.e, this.arah) - this.s) * this.arah; }
  tentukanTuju() { // pilih cabang berikutnya di simpang
    const S = NET.simpang[this.arah > 0 ? this.e.b : this.e.a], L0 = lengan(this.e, this.arah), R = LALIN.R; let c = S.lengan.filter(L => L !== L0 && !L.e.tutup && !(L.e.banjir && !this.J.besar) && !(this.J.besar && ['kampung', 'pasar', 'pintas'].includes(L.e.tipe) && !L.e.banjir) && !(this.J.mobil && L.e.tipe === 'kampung' && this.jenis !== 'hatch') && !(this.J.pelan && (naik(L.e) || L.e.tipe === 'lingkar'))); if (!c.length) c = S.lengan.filter(L => L !== L0 && !L.e.tutup);
    const L = c[Math.floor(R() * c.length)]; this.tuju = { S, L0, L, belok: belokKe(S, L0, L) }; if (this.e.lajur.length > 1) this.pref = this.pilihLajur(this.tuju.belok); this.izin = S.lampu ? 1 : 0;
  }
  lurusSaja() { // sudah di mulut simpang tetapi lajurnya salah atau ada kendaraan di sisi beloknya: lurus saja, jangan memotong
    const T = this.tuju; if (!T.belok || this.e.lajur.length < 2 || T.belok > 0 === this.diDalam() && sampingBebas(this, -this.arah * (T.belok > 0 ? this.e.median + this.W / 2 : this.e.half - this.W / 2))) return; const L = T.S.lengan.find(L => L !== T.L0 && L.e.lajur.length > 1 && !belokKe(T.S, T.L0, L)); if (L) { this.tuju = { S: T.S, L0: T.L0, L, belok: 0 }; this.calon = null; }
  }
  diDalam() { const l = this.e.lajur; return -this.off * this.arah < (l[0] + l[1]) / 2; }
  masukSimpang() { this.jalur = this.calon && this.calon.L === this.tuju.L && Math.hypot(this.calon.K[0].x - this.x, this.calon.K[0].z - this.z) < 1.2 ? this.calon : this.buatJalur(); this.calon = null; }
  buatJalur(x0 = this.x, z0 = this.z, yw = this.yaw) {
    const { S, L, belok } = this.tuju, e2 = L.e, arah2 = L.ujung ? -1 : 1, s2 = L.ujung ? e2.L - e2.trim1 : e2.trim0; const e0 = this.e, a0 = this.arah; const tetap = !belok && e0.lajur.length > 1 && e2.lajur.length > 1, dl = tetap && this.diDalam(); this.e = e2; this.arah = arah2; const off2 = tetap ? -arah2 * (this.J.motor ? clamp(-this.off * a0, 1.7, 6.6) : e2.lajur[dl ? 1 : 0]) : this.pilihLajur(belok); /* lurus: tetap di lajurnya */ this.e = e0; this.arah = a0;
    const p = titik(e2, s2, off2, {}), d0x = -Math.sin(yw), d0z = -Math.cos(yw), d1x = p.tx * arah2, d1z = p.tz * arah2, D = Math.hypot(p.x - x0, p.z - z0), k = belok ? .52 * D : .33 * D; const P = [[x0, z0], [x0 + d0x * k, z0 + d0z * k], [p.x - d1x * k, p.z - d1z * k], [p.x, p.z]], n = 16, K = []; let q = 0; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t, x = a * P[0][0] + b * P[1][0] + c * P[2][0] + d * P[3][0], z = a * P[0][1] + b * P[1][1] + c * P[2][1] + d * P[3][1]; if (i) q += Math.hypot(x - K[i - 1].x, z - K[i - 1].z); K.push({ x, z, d: q }); }
    return { S, L, K, d: 0, P: q, e2, arah2, s2, off2, belok };
  }
  tempat(dt) { // posisi dunia dari koordinat jalan
    if (this.jalur) { const J = this.jalur, h = this.L * .28, a = diJalur(J.K, J.d - h, _q), b = diJalur(J.K, J.d + h, _q2); this.x = (a.x + b.x) / 2; this.z = (a.z + b.z) / 2; const y = yawKe2(b.x - a.x, b.z - a.z); // kedua sumbu roda mengikuti jalur, jadi buntut truk dan bus tidak menyapu lajur sebelah
      this.yaw += wrapPi(y - this.yaw) * (dt ? Math.min(1, dt * 7) : 1); const mr = J.S.lengan && J.S.lengan[0].mx !== undefined; if (mr) { const ya = tinggiS(J.S, a.x, a.z), yb = tinggiS(J.S, b.x, b.z); this.y = (ya + yb) / 2; this.pitch = damp(this.pitch, Math.atan2(yb - ya, h * 2), 8, dt); } else { this.y = J.S.y; this.pitch = damp(this.pitch, 0, 6, dt); } }
    else { const p = titik(this.e, this.s, this.off, _q), g = titik(this.e, this.s + 1.2 * this.arah, 0, _q2).y - titik(this.e, this.s - 1.2 * this.arah, 0, _q3).y; this.x = p.x; this.z = p.z; const y = yawKe2(p.tx * this.arah, p.tz * this.arah) + (this.v > .5 ? clamp((this.vSamping || 0) / Math.max(this.v, 3), -.35, .35) * -this.arah : 0); this.yaw = dt ? this.yaw + wrapPi(y - this.yaw) * Math.min(1, dt * 8) : y; const q = this.dekat ? permukaan(this.x, this.z, _q4) : null; this.y = dt && q ? damp(this.y, q.y, 14, dt) : q ? q.y : p.y; this.pitch = damp(this.pitch, Math.atan2(g, 2.4), dt ? 8 : 1e3, dt || 1); }
    if (dt) { const w = wrapPi(this.yaw - (this.yaw0 ?? this.yaw)) / dt; this.lean = damp(this.lean, this.J.motor ? clamp(Math.atan(w * this.v / G9), -.5, .5) : 0, 6, dt); this.yaw0 = this.yaw; this.putar += this.v * dt / (this.J.besar ? .43 : .29); }
  }
}
const diJalur = (K, d, o) => { let i = 1; while (i < K.length - 1 && K[i].d < d) i++; const a = K[i - 1], b = K[i], t = (d - a.d) / (b.d - a.d || 1); o.x = lerp(a.x, b.x, t); o.z = lerp(a.z, b.z, t); return o; }; // titik jalur simpang; di luar ujungnya diteruskan lurus
const yawKe2 = (dx, dz) => Math.atan2(-dx, -dz), _q = {}, _q2 = {}, _q3 = {}, _q4 = {}, _q5 = {};

// ── Penghalang di depan: kembalikan {jarak, v} pada geseran tertentu ──
const _dp = { g: 1e9, v: 0, siapa: null };
function depan(A, off = A.off, jauh = 55) {
  let g = jauh, vb = 99, who = null; const c = Math.cos(A.yaw), s = Math.sin(A.yaw), fx = -s, fz = -c, J = A.jalur;
  const uji = (B, L, W, v) => {
    if (B === A || A.tembus > 0 && (B.J || A.urai) && B.v < 1.2 || A.diam > 2 && B.depanku === A && A.no < B.no && (A.jalur || B.jalur || Math.abs(B.off - A.off) > .4)) return; const dx = B.x - A.x, dz = B.z - A.z; if (dx * dx + dz * dz > jauh * jauh) return; let f, l, vf;
    if (!J && !B.jalur && B.e === A.e && B.s !== undefined && !B.lepas) { f = (B.s - A.s) * A.arah; l = B.off - off; vf = v * (B.arah === A.arah ? 1 : -1); if (f <= 0 && !(f > -.5 && B.no < A.no)) return; if (f < (A.L + L) / 2 - .3 && B.arah === A.arah && Math.abs(l) > (A.W + W) * .36 && (B.no > A.no || f < 1)) return; }
    else { f = dx * fx + dz * fz; if (f <= .2 || f > 24) return; l = dx * c - dz * s; if (J) { const t = J.d + f, K = J.K; if (t <= J.P) { let i = 1; while (i < K.length - 1 && K[i].d < t) i++; const a = K[i - 1], b = K[i], q = (t - a.d) / (b.d - a.d || 1), px = lerp(a.x, b.x, q), pz = lerp(a.z, b.z, q); l = Math.hypot(B.x - px, B.z - pz); } } else l -= (off - A.off) * -A.arah * -1; const h = Math.cos(B.yaw - A.yaw); vf = v * h; const m = Math.abs(h), n = B === LALIN.pem ? Math.sqrt(1 - m * m) : 1 - m; L = L * m + W * n; W = W * m + B.L * n * .9; } // untuk pemain dipakai ukuran sebenarnya, jadi yang sedang serong pun tidak terserempet
    const lebar = (A.W + W) / 2 + (B.arah === -A.arah && B.e === A.e ? .06 : (A.J.motor ? .16 : .24) + Math.min(.25, Math.abs(A.v) * .012)); if (Math.abs(l) > lebar) return; const j = f - (A.L + L) / 2; if (j < g) { g = j; vb = vf; who = B; }
  };
  for (const B of LALIN.ag) uji(B, B.L, B.W, B.v); if (LALIN.pem) uji(LALIN.pem, LALIN.pem.L, LALIN.pem.W, LALIN.pem.vt); for (const B of LALIN.gerak) if (!B.abaikan) uji(B, B.L || .6, B.W || .6, B.v || 0);
  _dp.g = g; _dp.v = vb; _dp.siapa = who; return _dp;
}
function lawanArah(A, jarak) { // adakah kendaraan dari depan di sisi kanan?
  const cek = B => B.e === A.e && !B.jalur && B.arah === -A.arah && (B.s - A.s) * A.arah > -3 && (B.s - A.s) * A.arah < jarak && !B.lepas; for (const B of LALIN.ag) if (B !== A && cek(B)) return true; const P = LALIN.pem; return !!(P && P.e && cek(P));
}
function bolehMasuk(A, S) { // simpang tanpa lampu: beri jalan bila jalurnya berpotongan
  const T = A.tuju, q = titik(A.e, ujungS(A.e, A.arah), A.off, _q5), C = A.calon = A.calon && A.calon.L === T.L ? A.calon : A.buatJalur(q.x, q.z, yawKe2(q.tx * A.arah, q.tz * A.arah)), K = C.K, dekat = (x, z, r) => { for (const p of K) if ((p.x - x) ** 2 + (p.z - z) ** 2 < r * r) return true; return false; };
  for (const B of LALIN.ag) if (B !== A && B.jalur && B.jalur.S === S) { const J = B.jalur; if (J.d > J.P + -1.5 || J.L === T.L && J.d > A.L / 2 + B.L / 2 + 2 && J.K[0] === K[0]) continue; for (const p of J.K) if (p.d >= J.d - B.L / 2 && dekat(p.x, p.z, (A.W + B.W) / 2 + .7)) return false; }
  const P = LALIN.pem; if (P && A.sabar < 9) { const d = Math.hypot(P.x - S.x, P.z - S.z), fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw); if (d < S.R + 6) { for (const t of [0, .5, 1, 1.6]) if ((t === 0 || P.v > .8) && dekat(P.x + fx * P.v * t, P.z + fz * P.v * t, (A.W + P.W) / 2 + 1.1)) return false; } else if (P.e && !P.lepas && d < 36 && P.v > 3 && P.e !== A.e && (T.belok > 0 || !T.L0.utama) && (P.arah > 0 ? P.e.b : P.e.a) === S.id && d / P.v < 3.4) return false; }
  if (A.sabar < 6 && (T.belok > 0 || !T.L0.utama)) for (const B of LALIN.ag) if (B !== A && !B.jalur && B.e !== A.e && B.v > 2 && (B.arah > 0 ? B.e.b : B.e.a) === S.id) { const r = B.sisaJalan(); if (r < 26 && r / B.v < 2.8 && lengan(B.e, B.arah).utama) return false; }
  return true;
}
function relTutup(e, s, arah) { // kereta sedang / akan lewat?
  const K = LALIN.kereta; if (!K || e.id !== 'stasiun' && e.id !== 'lingkar') return false; return K.tutup[e.id];
}
function perilaku(A, dt) {
  const e = A.e, J = A.J, R = LALIN.R; let v0 = A.vMau(), gapH = 1e9, vH = 0;
  const halang = (g, v) => { if (g < gapH) { gapH = g; vH = v; } };
  if (A.jalur) v0 = Math.min(v0, A.jalur.belok ? (J.besar ? 3.6 : J.motor ? 6 : 5) : 9.5);
  else {
    const sisa = A.sisaJalan(), a = A.arah; if (!A.tuju && sisa < 70) A.tentukanTuju(); A.sein = A.hazard ? 2 : A.tepi ? -1 : A.tuju && sisa < 42 && A.tuju.belok ? A.tuju.belok : 0;
    // tikungan, polisi tidur, genangan, turunan
    for (const d of [4, 12, 24]) { const k = Math.abs(titik(e, A.s + d * a, 0, _q5).k); if (k > .004) v0 = Math.min(v0, Math.sqrt(1.9 / k + 2 * 1.4 * Math.max(0, d - 5))); } for (const b of NET.polisiTidur) if (b.e === e) { const d = (b.s - A.s) * a; if (d > -1.2 && d < 26) v0 = Math.min(v0, Math.sqrt(9 + 2 * 1.5 * Math.max(0, d - 1))); }
    for (const d of [0, 9, 20]) if (dalamAir(e, A.s + d * a) > .07) { v0 = Math.min(v0, Math.sqrt((J.besar ? 16 : 9) + 2.4 * d)); break; } if (naik(e) && A.pitch > .05) v0 *= J.besar ? clamp(.98 - A.pitch * 3.2, .45, .8) : .82;
    if (sisa < 45) v0 = Math.min(v0, Math.sqrt((A.tuju && A.tuju.belok ? 27 : 85) + 2 * 1.7 * Math.max(0, sisa)));
    // lampu merah / beri jalan
    if (A.tuju && sisa < 9) A.lurusSaja();
    if (A.tuju && sisa < 60) { const S = A.tuju.S, L0 = A.tuju.L0, ke = sisa + L0.trim - L0.henti - A.L / 2; if (S.lampu) { const [w] = lampuMerah(S.lengan.indexOf(L0), S); if (ke > -1.5 && (w === 'merah' || w === 'kuning' && ke > A.v * A.v / 7)) halang(ke - .3, 0); } else if (!A.izin && ke < 14) { if (ke < 7) { A.sabar += dt; if (bolehMasuk(A, S)) A.izin = 1; } if (!A.izin) halang(Math.max(.05, ke), 0); } }
    // perlintasan kereta
    if (relTutup(e)) { const sr = NET.rel[e.id], d = (sr - A.s) * a - 5.6 - A.L / 2; if (d > Math.max(-1, A.v * A.v / 13 - 1) && d < 50) halang(d, 0); }
    // halangan tetap di sisi kita: geser, atau tunggu bila ada lawan arah
    A.elak = 0; for (const H of HALANG) if (H.e === e && H.sisi === -a && !H.bendera) { const d = (H.s - A.s) * a; if (d > -H.w0 - A.L / 2 - 1.5 && d < H.w + 34) { const batas = e.half - H.lebar - A.W / 2 - .45; if (Math.abs(A.pref) > batas) { const jl = d - H.w - A.L / 2 - 5; if (jl > 0 && batas < A.W / 2 + 1 && lawanArah(A, H.w * 2 + jl + (H.beri > 0 ? 4 : A.diam > 9 && !J.besar ? 6 : 26))) { if (jl < 24) halang(jl, 0); } else if (H.lajurTutup || d < H.w + A.L / 2 + 9 + A.v * 2) { A.elak = -a * batas; if (H.lajurTutup && Math.abs(A.off) > batas + .4) { const jb = d - H.w0 - A.L / 2 - 2.5; if (jb > -.6 && jb < 40) halang(Math.max(.05, jb), 0); } /* belum bisa pindah lajur: berhenti di depan pembatas */ } } } }
    // dari arah yang bebas: tahan di luar bila sedang memberi giliran atau penyempitan masih terisi
    for (const H of HALANG) if (H.e === e && H.sisi === a && !H.bendera && !e.median) { const jl = (H.s - A.s) * a - H.w - A.L / 2 - 13, tahan = jl > -4 && jl < 46 && (H.beri > 0 || zonaTerisi(H, A)); if (tahan) halang(Math.max(.05, jl), 0); if (tahan || Math.abs(H.s - A.s) < H.w + 24) A.elak = -a * (e.half - A.W / 2 - .18); }
    // petugas buka-tutup di proyek jalan
    for (const H of HALANG) if (H.bendera && H.e === e) { const d = (H.s - A.s) * a, jl = d - H.henti - A.L / 2; if (H.buka !== a && jl > -1.2 && jl < 60 && (jl > A.v * A.v / 6 - 1 || A.v < 2)) halang(Math.max(.05, jl), 0); if (H.sisi === -a) { if (d < H.w0 + 15 + A.L / 2 && d > -H.w0 - A.L / 2 - 1) A.elak = -a * (e.half - H.lebar - A.W / 2 - .45); } else if (Math.abs(d) < H.henti) A.elak = -a * (e.half - A.W / 2 - .18); }
    if (A.macetZ) v0 = Math.min(v0, antreMaju(A.macetZ, A.s));
    // angkot: menepi mendadak cari penumpang
    if (A.jenis === 'angkot' && !A.elak) { A.ngetem -= dt; if (A.ngetem < 0 && !A.tepi && sisa > 45 && !naik(e) && Math.abs(A.s - (NET.rel[e.id] ?? -99)) > 25) { A.tepi = R.r(5, 9); } } if (A.tepi && !A.elak) { { A.tepi -= dt; if (A.v < .3 || A.tepi > 3) v0 = A.rayap ? Math.min(v0, A.rayap) : 0; if (A.tepi <= 0) { A.tepi = 0; A.ngetem = R.r(14, 34); } } }
    // pilih geseran samping
    A.cek -= dt; if (A.cek < 0) { A.cek = R.r(.25, .55); pilihGeser(A, sisa); }
  }
  if (A.mogok) v0 = 0; const D = depan(A); halang(D.g, Math.max(0, D.v)); A.depanku = D.siapa; const oleh = D.siapa, PP = LALIN.pem;
  if (PP && PP.e === e && !A.jalur && !PP.lepas && !J.pelan && PP.arah === A.arah && e.lajur.length === 1 && !(PP.v < .4 && A.diam > 4)) { const f = (PP.s - A.s) * A.arah, kp = -PP.off * A.arah; if (f > 1 && f < 24 && kp < e.lajur[0] - .5 && -A.off * A.arah > kp) halang(Math.max(.3, f - (A.L + PP.L) / 2), PP.vt); }        // pemain sedang di kanan lajurnya dan akan kembali ke kiri: jangan menyerobot dari kiri
  if (PP && PP.e === e && !A.jalur && !A.tepi && PP.arah === A.arah && !PP.lepas && !(PP.v < .4 && A.diam > 6)) { const f = (PP.s - A.s) * A.arah; if (f > 1 && f < 26 && HALANG.some(H => { const d = (H.s - PP.s) * A.arah; return H.e === e && H.sisi === -A.arah && d > -H.w - 4 && d < H.w + 40; })) halang(Math.max(.3, f - (A.L + PP.L) / 2 - .6), PP.vt); }        // lajur di depan tertutup dan pemain harus bergeser ke kanan: antre di belakangnya
  if (PP && PP.e === e && !A.jalur && !A.mogok && !A.tepi && PP.arah === A.arah && !PP.lepas) {
    const n = PM.s.sein, c = celahPemain(PP), f = (PP.s - A.s) * A.arah - (A.L + PP.L) / 2;
    if (c !== null && f > (PP.v > 1 ? -1.2 : 3.1) && f < 16 && Math.abs(A.off - c) < 1.6) halang(Math.max(.3, f - 2.2), PP.vt);        // pemain menyalakan sein ke lajur ini: beri celah di belakangnya
    else if (n && PP.v < 9 && f > .8 && f < 18 && (A.off - PP.off) * -A.arah * n < -.3) halang(Math.max(.3, f - 1.2), PP.vt);        // jangan menyusul dari sisi yang akan dibelok pemain
  }
  if (A.tembus > 0) { A.tembus -= dt; if (A.tembus <= 0) A.urai = 0; } else if (oleh === PP && PP && A.jalur && A.diam > 9 && PP.v < .4 && pemainTerkunci(PP)) { A.tembus = 2.6; A.urai = 1; } else if (A.diam > (A.jalur ? 6 : 14) && oleh && oleh.J && !oleh.mogok && (A.jalur || oleh.jalur || oleh.arah !== A.arah) && R.ya(dt * .6)) A.tembus = 2.6; // urai kemacetan yang saling mengunci
  if (oleh && !A.jalur && !oleh.jalur && !oleh.lepas && !A.mogok && oleh.e === e && oleh.arah === -A.arah && A.v < .5 && (oleh.v || 0) < .9 && D.g < 8) { A.macet = (A.macet || 0) + dt; if (A.macet > (oleh === PP ? 3.2 : A.no < oleh.no ? 2.2 : 11)) { A.lawan = oleh; hindari(A, oleh, D.g); } } else if (A.macet) { const K = A.lawan; A.macet = Math.max(0, A.macet - dt * .25); if (!A.macet || !K || K.e !== e || (K.s - A.s) * A.arah < -(A.L + K.L) / 2 - .6) { A.macet = 0; A.selip = A.lawan = null; } }
  // Intelligent Driver Model
  const s0 = (J.motor ? .9 : J.besar ? 2 : 1.5) + (A.pitch > .06 ? 1.3 : 0), T = J.motor ? .8 : 1.1; let a = J.a * (1 - Math.pow(A.v / Math.max(v0, .1), 4)); if (v0 < A.v - .5) a = Math.max(a, -J.b * 1.1); if (gapH < 60) { const dv = A.v - vH, st = s0 + Math.max(0, A.v * T + A.v * dv / (2 * Math.sqrt(J.a * J.b))); a = Math.min(a, J.a * (1 - Math.pow(A.v / Math.max(v0, .1), 4) - Math.pow(st / Math.max(gapH, .15), 2))); }
  if (!A.jalur && !A.mogok && !A.tepi && A.v < 1.1 && Math.abs(A.offT - A.off) > .2 && gapH > .55 && oleh && (oleh.v || 0) < .6 && gapH >= D.g - .01 && v0 > .5) a = Math.max(a, A.v < .8 ? .7 : 0);
  if (v0 < .05 && A.v < .3) a = Math.min(a, -1); a = clamp(a, -8, J.a); A.a = damp(A.a, a, 14, dt); /* yang mogok atau sedang menepi benar-benar diam, tidak merayap */ A.v = Math.max(0, A.v + A.a * Math.min(dt, .02)); if (A.v < .05 && a <= 0) A.v = 0; A.rem = A.a < -.6 || A.v < .1 && !J.pelan ? 1 : 0;
  A.diam = A.v < .3 ? A.diam + dt : 0; if (oleh === LALIN.pem && LALIN.pem && A.v < 1.2 && LALIN.pem.v < 1.5 && gapH < 5 && !LALIN.pem.lepas) { A.kesal = (A.kesal || 0) + dt; if (A.kesal > A.klak) { A.klak = A.kesal + R.r(4, 8); if (!pemainTertahan(LALIN.pem)) LALIN.kej.push(['klakson', A]); } } else A.kesal = 0, A.klak = R.r(2, 4);
}
function celahPemain(P) { // geseran lajur yang diminta sein pemain, atau null
  const e = P.e, n = PM.s.sein; if (!e || e.lajur.length < 2 || !n || P.lepas || P.v > 9) return null; const kr = -P.off * P.arah, c = e.lajur[n < 0 ? 0 : 1]; return kr > 0 && Math.abs(kr - c) > .9 ? -c * P.arah : null;
}
function pemainTerkunci(P) { // pemain juga tidak bisa maju karena ada kendaraan diam tepat di depannya
  const c = Math.cos(P.yaw), s = Math.sin(P.yaw); return LALIN.ag.some(B => { const x = B.x - P.x, z = B.z - P.z, f = -(x * s + z * c); return B.v < .3 && f > 0 && f < (P.L + B.L) / 2 + 2 && Math.abs(x * c - z * s) < (P.W + B.W) / 2 + .6; });
}
function pemainTertahan(P) { // pemain memang harus diam: ada simpang, kereta, petugas, kendaraan, atau orang di depannya
  const e = P.e, a = P.arah; if (!e || (ujungS(e, a) - P.s) * a < 16) return true; if (relTutup(e)) { const d = (NET.rel[e.id] - P.s) * a; if (d > 0 && d < 24) return true; } for (const H of HALANG) if (H.e === e) { const d = (H.s - P.s) * a; if (d > -H.w && d < (H.henti || H.w) + 14) return true; }
  for (const B of LALIN.ag) if (B.e === e && !B.jalur) { const d = (B.s - P.s) * a; if (d > 0 && d < (B.L + P.L) / 2 + 6 && Math.abs(B.off - P.off) < (B.W + P.W) / 2) return true; } for (const o of LALIN.gerak) if (!o.hantu && Math.hypot(o.x - P.x, o.z - P.z) < 9) return true; return false;
}
function zonaTerisi(H, A) { // masih ada kendaraan dari sisi terhalang di dalam penyempitan, dan tidak muat berpapasan
  const e = H.e, a = -H.sisi, muat = 2 * e.half - H.lebar - .55 - A.W, f = (B, W) => (B.s - H.s) * a > -H.w - 3 && (B.s - H.s) * a < H.w + 8 && W > muat; for (const B of LALIN.ag) if (B.e === e && B.arah === a && !B.jalur && !B.mogok && f(B, B.W)) return true; const P = LALIN.pem; return !!(P && P.e === e && P.arah === a && !P.lepas && f(P, P.W + .3));
}
function zonaLawan(H) { // kendaraan dari sisi bebas yang terlanjur masuk penyempitan: giliran baru dihitung setelah mereka lewat
  const a = H.sisi; return LALIN.ag.some(B => { const d = (H.s - B.s) * a; return B.e === H.e && B.arah === a && !B.jalur && !B.mogok && !B.tepi && !B.lepas && d < H.w + B.L / 2 + 9 && d > -H.w - 7; });
}
function giliran(dt) { // bergantian di jalan yang menyempit: sisi terhalang mendapat giliran setelah menunggu
  const P = LALIN.pem; for (const H of HALANG) { if (H.bendera) { aturBendera(H, dt); continue; } if (H.lajurTutup) continue; if (H.beri > 0) { if (zonaLawan(H) && (H.luang = (H.luang || 0) + dt) < 40) continue; if (H.sapa) { H.sapa = 0; LALIN.kej.push(['giliran', H]); } H.beri -= dt; if (H.beri <= 0) { H.tunggu = H.luang = 0; H.rehat = 9; } continue; } if (H.rehat > 0) { H.rehat -= dt; continue; } const a = -H.sisi, f = (B, v) => { const d = (H.s - B.s) * a; return B.e === H.e && B.arah === a && B.v < v && d > H.w - 6 && d < H.w + 24; }; const pm = P && P.e && !P.lepas && f(P, 1.4), ada = pm || LALIN.ag.some(A => !A.jalur && !A.mogok && !A.tepi && f(A, .6)); H.tunggu = ada ? (H.tunggu || 0) + dt : 0; if (H.tunggu > (pm ? 5 : 8)) { H.beri = 9 + H.w * .3; H.sapa = pm ? 1 : 0; } }
}
function diAntrean(B) { // kendaraan yang mengantre jangan disalip lewat jalur lawan
  const e = B.e, a = B.arah; for (const H of HALANG) if (H.e === e) { const d = (H.s - B.s) * a; if (d > -H.w && d < (H.henti || H.w) + 45) return true; } for (const C of LALIN.ag) if (C !== B && C.e === e && C.arah === a && !C.jalur) { const d = (C.s - B.s) * a; if (d > 0 && d < (B.L + C.L) / 2 + 8) return true; } return false;
}
function pilihGeser(A, sisa) { pilihGeser0(A, sisa); if (Math.abs(A.offT - A.off) > .15 && !sampingBebas(A, A.offT)) A.offT = A.off; }
function papasan(A) { const f = B => B !== A && B.e === A.e && !B.jalur && !B.lepas && B.arah === -A.arah && (B.s - A.s) * A.arah > -2 && (B.s - A.s) * A.arah < 26 && Math.abs(B.off - A.off) < (A.W + B.W) / 2 + .55; for (const B of LALIN.ag) if (f(B)) return true; return LALIN.pem && LALIN.pem.e && f(LALIN.pem); }
function pilihGeser0(A, sisa) {
  const e = A.e, J = A.J, sd = -A.arah; if (A.selip != null) { A.offT = A.selip; return; } if (A.elak) { A.offT = A.elak; return; } if (A.tepi) { A.offT = sd * (e.half - A.W / 2 - .12); return; } if (A.mogok || J.pelan || A.macetZ) { A.offT = A.pref; return; }
  const luar = e.half - A.W / 2 - .15, M = LALIN.darurat; if (M && M !== A && M.e === e && M.arah === A.arah && (A.s - M.s) * A.arah > -3 && (A.s - M.s) * A.arah < 55) { A.offT = sd * (e.median && Math.abs(A.off) < 4.1 ? e.median + A.W / 2 + .22 : luar); return; } if (papasan(A)) { A.offT = sd * luar; return; } const dalam = (e.median || 0) + A.W / 2 + .25, dkS = sisa < 22; let D = depan(A, A.pref, 40), g0 = D.g, vb = D.v; if (g0 > 26 || vb > A.vMau() * .92) { A.offT = A.pref; return; }
  const C = [A.pref]; if (e.lajur.length > 1) { if (J.motor) for (let l = dalam; l <= luar; l += .55) C.push(sd * l); else if (!dkS || !A.tuju || !A.tuju.belok) C.push(sd * e.lajur[0], sd * e.lajur[1]); }
  else { if (J.motor) for (let l = .55; l <= luar; l += .5) C.push(sd * l); else for (const q of [.3, .6, .95]) { const l = Math.abs(A.pref) - q; if (l > A.W / 2 + .1) C.push(sd * l); } const bebas = D.siapa && !D.siapa.macetZ && !(D.siapa === LALIN.pem && pemainTertahan(LALIN.pem)) && (D.siapa.v < 2.4 || J.motor) && !dkS && !(D.siapa.J && !D.siapa.mogok && !D.siapa.tepi && diAntrean(D.siapa)) && Math.abs(titik(e, A.s, 0, _q5).k) < (D.siapa.tepi ? .034 : .012) && !(NET.rel[e.id] && Math.abs(A.s - NET.rel[e.id]) < 25); if (bebas && !lawanArah(A, D.siapa.tepi ? 42 : 62)) { const B = D.siapa, p = -sd * Math.max(.2, (B.W || .6) / 2 + A.W / 2 + .5 - Math.abs(B.off ?? A.pref)); if (Math.abs(p) < e.half - A.W / 2) C.push(p); } }
  let best = A.offT, sk = -1e9; for (const o of C) { const q = depan(A, o, 40), n = Math.min(q.g, 32) + clamp(q.v, 0, 14) * 1.2 - Math.abs(o - A.off) * 2.2 - Math.abs(o - A.pref) * 1.1 - (o * sd < 0 ? 5 : 0); if (n > sk && (o === A.pref || sampingBebas(A, o))) { sk = n; best = o; } } A.offT = best;
}
function hindari(A, P, g) { // berhadapan dan sama-sama berhenti: mundur sedikit, lalu lewat di sisi yang muat
  const e = A.e, sd = -A.arah, perlu = (A.W + P.W) / 2 + (A.J.motor ? .26 : .34), maks = e.half - A.W / 2 + (e.walk ? .3 : .95), H = HALANG.find(q => q.e === e && Math.abs(q.s - A.s) < q.w + A.L / 2 + 3), C = [P.off + sd * perlu, P.off - sd * perlu].filter(o => Math.abs(o) <= maks && !(H && o * H.sisi > e.half - H.lebar - A.W / 2 - .08)); A.selip = C.length ? C[0] : null; if (C.length ? g > 3 || Math.abs(A.selip - A.off) < .15 : !H || H.sisi !== sd) return; if (A.mundurT > 0) return; const sesak = LALIN.ag.some(B => B !== A && !B.jalur && B.e === e && Math.abs(B.off - A.off) < (A.W + B.W) / 2 && (A.s - B.s) * A.arah > 0 && (A.s - B.s) * A.arah < (A.L + B.L) / 2 + 3.4); if (!sesak && A.sisaJalan() < e.L - e.trim0 - e.trim1 - 8) A.mundurT = 3.4;
}
function sampingBebas(A, o) { // yang di depan jalan dulu: kendaraan diam yang hanya menempel di sudut belakang tidak menahan
  const lo = Math.min(A.off, o) - A.W / 2 - .2, hi = Math.max(A.off, o) + A.W / 2 + .2, sg = Math.sign(o - A.off); const f = B => B !== A && B.e === A.e && !B.jalur && !B.lepas && Math.abs(B.s - A.s) < (A.L + B.L) / 2 + ((B.s - A.s) * A.arah < 0 && (B.v || 0) < .3 ? B === LALIN.pem ? .05 : -.6 - clamp((A.diam - 6) * .15, 0, 1.2) : 1.2) + Math.max(0, (B.v - A.v)) * 1.2 * ((B.s - A.s) * A.arah < 0 ? 1 : 0) && B.off + B.W / 2 > lo && B.off - B.W / 2 < hi && (B.off - A.off) * sg > .1; for (const B of LALIN.ag) if (f(B)) return false; return !(LALIN.pem && LALIN.pem.e && f(LALIN.pem)); }
function lewatDiam(A) { // tertahan pemain atau kendaraan yang memang berhenti lama: boleh bergeser pelan di tempat
  const B = A.depanku; return !!B && (B === LALIN.pem || B.mogok || B.tepi) && (B.v || 0) < .3 && A.sisaJalan() > 24 && sampingBebas(A, A.offT);
}
function majukan(A, dt) {
  if (lorotkan(A, dt)) { } else if (A.jalur) { const J = A.jalur; J.d += A.v * dt; if (J.d >= J.P) { A.e = J.e2; A.arah = J.arah2; A.s = J.s2 + (J.d - J.P) * J.arah2; A.off = A.offT = A.pref = J.off2; A.jalur = null; A.tuju = null; A.sein = 0; A.izin = 0; A.sabar = 0; } }
  else if (A.mundurT > 0) { A.mundurT -= dt; A.v = 0; A.s -= A.arah * .95 * dt; A.putar -= 2 * .95 * dt / .29; A.rem = 0; }
  else { A.s += A.v * dt * A.arah; const l = A.offT - A.off, r = Math.min(1.5, .32 + A.v * .2) * (!A.mogok && (A.v > .12 || A.diam > (A.J.motor ? 2.4 : 5) && (A.elak || A.selip != null || lewatDiam(A))) ? 1 : 0); const d = clamp(l * 1.6, -r, r); A.vSamping = damp(A.vSamping || 0, d, 6, dt); A.off += A.vSamping * dt; if (A.sisaJalan() <= 0) { if (!A.tuju) A.tentukanTuju(); A.masukSimpang(); } }
  A.tempat(dt);
}

// ── Kemunculan di sekitar pemain ──
function pilihBobot(T, R) { let n = 0; for (const q of T) n += q[1]; n *= R(); for (const q of T) { n -= q[1]; if (n <= 0) return q[0]; } return T[0][0]; }
function munculkan(px, pz, r0, r1, kam) {
  const R = LALIN.R; for (let k = 0; k < 12; k++) { let e = NET.ruas[Math.floor(R() * NET.ruas.length)]; if (e.tutup || !R.ya(PADAT[e.tipe] * (e.banjir ? .25 : 1) * e.L / 900)) continue; const s = R.r(e.trim0 + 8, e.L - e.trim1 - 8), arah = R.ya(.5) ? 1 : -1, q = titik(e, s, 0, _q5), d = Math.hypot(q.x - px, q.z - pz); if (d < r0 || d > r1) continue; if (kam && d < 150 && (q.x - px) * kam[0] + (q.z - pz) * kam[1] > d * .2) continue; if (NET.rel[e.id] && Math.abs(s - NET.rel[e.id]) < 14) continue; if (HALANG.some(H => H.e === e && Math.abs(H.s - s) < H.w + 8)) continue;
    const A = new Agen(pilihBobot(e.banjir ? [['truk', 1]] : RAGAM[e.tipe], R), e, arah, s); if (LALIN.ag.some(B => Math.hypot(B.x - A.x, B.z - A.z) < 9 + (A.L + B.L) / 2)) continue; if (LALIN.pem && Math.hypot(LALIN.pem.x - A.x, LALIN.pem.z - A.z) < 40) continue; A.munculT = 0; LALIN.ag.push(A); return A; } return null;
}
function siapkanLalin(px, pz) { LALIN.darurat = null; LALIN.ag.length = 0; LALIN.gerak.length = 0; LALIN.kej.length = 0; NET.rel = { stasiun: xRelS('stasiun'), lingkar: xRelS('lingkar') }; for (const k in NET.simpang) for (const L of NET.simpang[k].lengan) L.utama = jalanUtama(k, L.e); resetBendera(); if (px !== undefined) for (let i = 0; i < 400 && LALIN.ag.length < LALIN.maks * LALIN.padat; i++) munculkan(px, pz, 34, 290); }
const xRelS = id => { const e = NET[id]; for (let i = 1; i < e.n; i++) if ((e.Z[i] - REL.z) * (e.Z[i - 1] - REL.z) <= 0) return (i - 1 + (REL.z - e.Z[i - 1]) / (e.Z[i] - e.Z[i - 1])) * e.ds; };
const xRelX = id => titik(NET[id], NET.rel[id], 0, {}).x;

// ── Kereta ──
const PINTU = { sudut: 1.42, t: 0 };      // sudut palang pintu: 0 turun, 1,42 tegak; t = lama sirene berbunyi
const KERETA = { v: 17, lok: 15.2, ger: 19.4, n: 5 }; KERETA.P = KERETA.lok + KERETA.ger * KERETA.n;
function langkahKereta(dt) {
  const L = LALIN; L.jedaKA = (L.jedaKA ?? 45) - dt; const P = L.pem; if (!L.kereta) { if (P && L.keretaOn !== false) { let dk = 1e9; for (const id of ['stasiun', 'lingkar']) dk = Math.min(dk, Math.hypot(P.x - xRelX(id), P.z - REL.z)); if (dk < 130 && L.jedaKA < 20 || L.jedaKA < 0) { const ar = L.R.ya(.5) ? 1 : -1, xs = Math.abs(P.x - xRelX('lingkar')) < 160 && Math.abs(P.z - REL.z) < 200 ? xRelX('lingkar') : xRelX('stasiun'); L.kereta = { arah: ar, x: ar > 0 ? Math.max(REL.x0 + 5, xs - 300) : REL.x1 + 4, tutup: { stasiun: false, lingkar: false }, bel: {} }; } } return; }
  const K = L.kereta; K.x += K.arah * KERETA.v * dt; const ekor = K.x - K.arah * KERETA.P; for (const id of ['stasiun', 'lingkar']) { const xc = xRelX(id), d = (xc - K.x) * K.arah, t = d / KERETA.v, lewat = (ekor - xc) * K.arah > 4; const tutup = !lewat && t < (id === 'stasiun' ? 17 : 9); if (tutup && !K.tutup[id]) L.kej.push(['kaTutup', id]); if (!tutup && K.tutup[id] && lewat) L.kej.push(['kaBuka', id]); K.tutup[id] = tutup; if (!K.bel[id] && t < 6.5 && t > 0) { K.bel[id] = 1; L.kej.push(['klaksonKA', id]); } }
  if (K.arah > 0 ? ekor > REL.x1 + 8 : ekor < REL.x0 - 10) { L.kereta = null; L.jedaKA = L.R.r(70, 110); }
}
function langkahLalin(dt, kam) {
  const L = LALIN; L.t += dt; L.bingkai = (L.bingkai || 0) + 1; const P = L.pem; langkahKereta(dt); PINTU.t = L.kereta && L.kereta.tutup.stasiun ? PINTU.t + dt : 0; PINTU.sudut = toward(PINTU.sudut, PINTU.t > 3 ? 0 : 1.42, .56 * dt); /* sirene dulu, tiga detik kemudian palang turun */ if (!L.aktif) return; giliran(dt);
  for (const A of L.ag) { if (P) { const d = A.jarak = Math.hypot(A.x - P.x, A.z - P.z); A.dekat = d < 70; } if (A.kustom) { A.kustom(A, dt); continue; } if (A.tabrak > 0) { A.tabrak -= dt; A.v = Math.max(0, A.v - 7 * dt); A.a = -3; A.rem = 1; A.hazard = 1; if (A.tabrak <= 0) A.hazard = 0; } else { A.dtP = (A.dtP || 0) + dt; if ((L.bingkai + A.no) % 3 === 0) { perilaku(A, A.dtP); A.dtP = 0; } else A.v = Math.max(0, A.v + A.a * dt); } majukan(A, dt); }
  if (P) { for (let i = L.ag.length - 1; i >= 0; i--) { const A = L.ag[i]; if (A.tetap) continue; if (A.jarak > 330 || A.diam > 45 && A.jarak > 90 || A.jarak > 60 && A.hapus) L.ag.splice(i, 1); } L.isi = (L.isi || 0) - dt; if (L.isi < 0) { L.isi = .25; if (L.ag.length < L.maks * L.padat) munculkan(P.x, P.z, 110, 300, kam); } }
}
