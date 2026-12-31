'use strict';
// ── Jalur Puncak: jalur penyelamat, rambu, warung, kabut, dan asap ───────
// Ruasnya (puncakA, puncakB, puncakC, pintas) ada di jaringan.js.
const PENYELAMAT = { L: 68, hw: 3.1, Y: null };
function siapkanPenyelamat() { // jalur pasir yang menanjak lurus keluar dari tikungan, untuk kendaraan yang remnya blong
  const S = PENYELAMAT, e = NET.puncakC, p = proyeksi(-233, 522, 2, {}), q = titik(e, p.s, -e.half * .45, {}), r = titik(e, p.s + 4, 0, {}), a = .13, c = Math.cos(a), n = Math.sin(a);
  Object.assign(S, { e, s: p.s, x: q.x, z: q.z, dx: q.tx * c + q.tz * n, dz: q.tz * c - q.tx * n, Y: [q.y] }); const g0 = (r.y - q.y) / 4; for (let d = 1; d <= S.L; d++) S.Y.push(S.Y[d - 1] + lerp(g0, .2, smooth(3, 24, d)));
}
const _ps = {}, _ps2 = {};
function diPenyelamat(x, z) { // {d: jarak masuk, l: geseran samping, y} atau null
  const S = PENYELAMAT; if (!S.Y) return null; const u = x - S.x, v = z - S.z, d = u * S.dx + v * S.dz, l = -u * S.dz + v * S.dx; if (d < 0 || d >= S.L || Math.abs(l) > S.hw) return null; const i = d | 0; _ps.d = d; _ps.l = l; _ps.y = lerp(S.Y[i], S.Y[i + 1] ?? S.Y[i], d - i); return _ps;
}
const dekatPenyelamat = (x, z, m) => { const S = PENYELAMAT, u = x - S.x, v = z - S.z, d = u * S.dx + v * S.dz; return d > -6 && d < S.L + 6 && Math.abs(-u * S.dz + v * S.dx) < S.hw + m; };
function tanahPenyelamat(x, z, h, dj) { // tanah di bawah dan di samping jalurnya ikut naik
  const S = PENYELAMAT, u = x - S.x, v = z - S.z, d = u * S.dx + v * S.dz, l = Math.abs(-u * S.dz + v * S.dx); if (d < -4 || d > S.L + 22 || l > S.hw + 20) return h; const i = clamp(Math.round(d), 0, S.L);
  return lerp(h, S.Y[i] - .45, smooth(S.hw + 20, S.hw + 5, l) * smooth(S.L + 22, S.L + 4, d) * smooth(.5, 5, dj));
}
function buatPenyelamat() {
  const S = PENYELAMAT, P = (d, l, y = 0) => { const i = clamp(d, 0, S.L), k = Math.min(S.Y.length - 2, i | 0); return [S.x + S.dx * d - S.dz * l, lerp(S.Y[k], S.Y[k + 1], i - k) + y, S.z + S.dz * d + S.dx * l]; }, tepi = (d, l) => { const q = P(d, l); return [q[0], tinggiTanah(q[0], q[2]) - .1, q[2]]; }, di = d => { const q = P(d, 0), p = proyeksi(q[0], q[2], 1, _ps2); return p ? p.jarak : 9; };
  const luar = (d, l) => { const q = P(d, l), p = proyeksi(q[0], q[2], 1, _ps2); return !p || p.jarak > .12; };
  for (let d = 0; d < S.L; d++) { // hamparan kerikil dengan alur bekas ban, diapit gundukan tanah
    const b = sb(P(d, 0)[0], P(d, 0)[2]), y = .03, rapat = di(d) < S.hw + 1.4, n = rapat ? 10 : 4; for (let i = 0; i < n; i++) { const l0 = lerp(-S.hw, S.hw, i / n), l1 = lerp(-S.hw, S.hw, (i + 1) / n), m = Math.abs((l0 + l1) / 2); if (rapat && !luar(d + .5, (l0 + l1) / 2)) continue; b.cat(m > .45 && m < 1.25 ? '#d9cdb4' : '#fff4da', { lay: 'kerikil', r: 1 }); b.quad(P(d, l0, y), P(d, l1, y), P(d + 1, l1, y), P(d + 1, l0, y), [l0, d, l1, d, l1, d + 1, l0, d + 1]); }
    for (const s of [-1, 1]) if (luar(d + .5, s * (S.hw + 1.8)) && di(d) > .4) { b.cat('#e2bd92', { lay: 'lumpur', r: 1 }); const A = P(d, s * S.hw, 0), B = P(d + 1, s * S.hw, 0), C = P(d + 1, s * (S.hw + .9), .5), D = P(d, s * (S.hw + .9), .5), E = tepi(d + 1, s * (S.hw + 2.6)), F = tepi(d, s * (S.hw + 2.6)); s > 0 ? (b.quad(A, D, C, B), b.quad(D, F, E, C)) : (b.quad(D, A, B, C), b.quad(F, D, C, E)); }
  }
  const yw = yawKe(S.dx, S.dz); for (let i = -2; i <= 2; i++) for (let k = 0; k < 3; k++) { const q = P(S.L - 1, i * 1.25, k * .42), b = sb(q[0], q[2]); b.di(q[0], q[1] + .25, q[2], yw).cat('#17181a', { r: .95 }).putar([[.3, -.2], [.6, -.2], [.66, 0], [.6, .2], [.3, .2]], 14).tarik(); } { const q = P(S.L - .6, 0); padatK(q[0], q[2], S.hw + .6, .8, yw, 'ban', 1.6); }
  for (let d = 14; d < S.L; d += 9) for (const s of [-1, 1]) { const q = P(d, s * (S.hw + .5), .3), b = sb(q[0], q[2]), j = proyeksi(q[0], q[2], 3, _ps2); if (j && j.jarak < 1.5) continue;        /* mulutnya masih menyatu dengan jalan utama */ b.cat('#d8181c', { r: .5 }).tabung([q[0], q[1], q[2]], [q[0], q[1] + .9, q[2]], .05, .05, 6).cat('#f2f0ea', { r: .5, e: 14 }).tabung([q[0], q[1] + .6, q[2]], [q[0], q[1] + .78, q[2]], .055, .055, 6); padatL(q[0], q[2], .3, 'gundukan', 1.2); }
}

function rambuPuncak() {
  const N = NET, { puncakA: A, puncakB: B, puncakC: C, pintas: T } = N, wrn = (e, s, d, n) => rambu(e, s, d, rambuPeringatan(n), .95, .95, 1.95, { sisi: 4 }), pp = (e, s, d, k, w, h, bg, baris, t = 1.5) => rambu(e, s, d, papanUmum(k, Math.round(w * 104), Math.round(h * 104), bg, baris, bg === '#f7c500' ? '#111' : '#fff'), w, h, t, { kotak: 1, dua: 1 }), besar = (e, s, d, k, b) => rambu(e, s, d, rppj(k, b, 300, 136), 3, 1.36, 2.4, { dua: 1, kotak: 1, jarak: 2.2 }), kn = '#f7c500';
  wrn(A, 40, 1, 'tanjakan'); wrn(A, 64, 1, 'berkelok'); pp(A, A.L - 112, 1, 'simpangNaik', 2.1, .95, kn, [['SIMPANG DI TANJAKAN', .3, .26, '#111'], ['JAGA JARAK · AWAS MUNDUR', .68, .22, '#111']]); wrn(A, A.L - 92, 1, 'lampu'); besar(A, A.L - 62, 1, 'pcA', [['lurus', 'Puncak'], ['kiri', 'Kebun Teh']]); besar(A, 62, -1, 'pcW', [['lurus', 'Kota'], ['kiri', 'Jl. Lingkar'], ['kanan', 'Gang Melati']]); wrn(A, A.L - 40, -1, 'turunan');
  wrn(B, 36, 1, 'tanjakan'); wrn(B, 78, -1, 'lampu'); besar(B, 60, -1, 'pcB', [['lurus', 'Kota'], ['kanan', 'Kebun Teh']]); pp(B, 250, 1, 'kabut', 2.1, .95, kn, [['DAERAH BERKABUT', .3, .28, '#111'], ['LAMPU DEKAT · JAGA JARAK', .68, .22, '#111']]); pp(B, B.L - 30, -1, 'kabut', 2.1, .95, kn, []); besar(B, B.L - 58, 1, 'pcP', [['lurus', 'Pasar Baru · Kota'], ['kiri', 'Kebun Teh']]); wrn(B, B.L - 84, 1, 'simpang3'); wrn(B, 330, -1, 'turunan');
  const m = PENYELAMAT.s, rem = (e, s, d) => pp(e, s, d, 'rem', 2.1, .95, '#c8102e', [['TURUNAN PANJANG', .3, .28, '#fff'], ['GIGI RENDAH · JANGAN NETRAL', .68, .2, '#ffe45a']]), sl = (s, k, t) => rambu(C, s, 1, papanUmum('selamat' + k, 236, 104, '#0a4fa3', [['JALUR PENYELAMAT', .32, .28, '#fff'], [t, .7, .22, '#ffe45a']], '#fff'), 2.3, 1.02, 1.6, { kotak: 1, dua: 1 });
  rem(C, 34, 1); wrn(C, 62, 1, 'turunan'); sl(m - 135, 1, '150 M · KHUSUS REM BLONG'); wrn(C, m - 66, 1, 'kananTajam'); sl(m - 34, 2, 'LURUS · KHUSUS REM BLONG'); wrn(C, m + 60, 1, 'turunan'); wrn(C, C.L - 190, 1, 'turunan'); wrn(C, C.L - 96, 1, 'simpang4'); besar(C, C.L - 66, 1, 'pcS', [['lurus', 'Pasar Baru'], ['kiri', 'Gang Melati'], ['kanan', 'Desa Sukamaju']]); wrn(C, C.L - 60, -1, 'tanjakan'); wrn(C, C.L - 150, -1, 'berkelok'); wrn(C, m - 20, -1, 'tanjakan'); besar(C, 58, -1, 'pcC', [['lurus', 'Puncak'], ['kanan', 'Kebun Teh']]);
  pp(T, 26, 1, 'pintas', 2.1, .95, kn, [['JALUR ALTERNATIF', .3, .3, '#111'], ['SEMPIT DAN CURAM 19%', .68, .23, '#111']]); wrn(T, 48, 1, 'tanjakan'); wrn(T, 70, 1, 'menyempit'); besar(T, 58, -1, 'pcT', [['kanan', 'Kota'], ['kiri', 'Puncak']]); besar(T, T.L - 52, 1, 'pcU', [['kiri', 'Pasar Baru · Kota'], ['kanan', 'Puncak']]); pp(T, T.L - 30, -1, 'pintasT', 2.1, .95, '#c8102e', [['TURUNAN CURAM 19%', .3, .28, '#fff'], ['DAHULUKAN YANG NAIK', .68, .22, '#ffe45a']]); wrn(T, T.L - 74, -1, 'turunan'); wrn(T, 176, -1, 'turunan');
}
function tataPuncak(rumahDeret, L, R) { // warung, vila, dan rumah di sepanjang jalan
  const N = NET, w = (e, s, sd, i) => { const r = L(e, s, sd, 4.4, 3.2, 2.6, warung, { i, sela: .4 }); if (r) { D3.orangDiam.push({ x: r.x - Math.sin(r.yw) * .55, z: r.z - Math.cos(r.yw) * .55, y: r.y, yaw: r.yw + Math.PI + R.r(-.5, .5) }); parkirDepan(r, 2.7, -.9, R); } return r; }, S = N.puncakB.L;
  for (const [e, s0, n] of [[N.puncakB, S - 205, 9], [N.puncakB, S - 90, 6], [N.puncakB, 60, 4], [N.puncakC, 70, 6], [N.puncakA, 120, 4], [N.puncakC, N.puncakC.L - 260, 5]]) for (let i = 0; i < n; i++) for (const sd of [-1, 1]) w(e, s0 + i * 7.4 + (sd > 0 ? 3 : 0), sd, [5, 4, 0, 5, 1, 2][(i + (sd > 0 ? 3 : 0)) % 6]);
  rumahDeret(N.puncakA, [8, 26], { kosong: .25, warung: .35, mundur: r => r.r(4.5, 7), desa: true, jw: [5, 0, 2, 3, 4] }); rumahDeret(N.puncakC, [18, 46], { kosong: .4, warung: .3, mundur: r => r.r(5, 7), desa: true, jw: [5, 4, 0] }); rumahDeret(N.puncakB, [26, 60], { kosong: .4, warung: .35, mundur: r => r.r(5, 7), desa: true, jw: [5, 4, 0] }); rumahDeret(N.pintas, [18, 44], { kosong: .35, warung: .15, mundur: r => r.r(3.2, 5.5), desa: true, jw: [5, 0] });
}

// ── Kabut gunung dan asap jerami: jarak pandang memendek menurut tempat ──
const KABUT = { kadar: 0, tebal: 0, bawah: 34, atas: 56, asap: [], w: [.70, .74, .77], T: null };
function kadarKabutDi(x, y, z) { let k = KABUT.tebal * smooth(KABUT.bawah, KABUT.atas, y); for (const q of KABUT.asap) k = Math.max(k, q.k * smooth(q.r, q.r * .35, Math.hypot(x - q.x, z - q.z))); return k; }
function perbaruiKabut(dt, K) { // K = kamera
  const S = LANGIT3.S; if (!S) return; const B = KABUT, tj = kadarKabutDi(K.x, K.y - 1.2, K.z); B.kadar = dt > 0 ? toward(B.kadar, tj, dt * .35) : tj; const k = B.kadar, a = k * k * (3 - 2 * k); if (k < .002 && !B.ada) return; B.ada = k >= .002;
  const m = S.malam > .9 ? .05 : S.malam > .2 ? .5 : 1, jh = PM.s && PM.s.jauh && PM.s.lampu ? a * (S.malam > .9 ? .16 : .10) : 0;        // lampu jauh memantul di kabut, jadi depan justru makin putih
  rapatKabut(); U.uRapat.value = lerp(U.uRapat.value, .030, a * a); for (let i = 0; i < 3; i++) { U.uKabut.value.setComponent(i, lerp(S.kabut[i], B.w[i] * m * .86, a) + jh); U.uKabutM.value.setComponent(i, S.km[i] * (1 - a)); }
  LANGIT3.uni.uTebal.value = a; const s = MESIN.surya; s.intensity = S.I * (1 - .86 * a); if (!MESIN.redup) s.shadow.intensity = (U.uHujan.value ? .5 : 1) * (1 - .8 * a);
}
