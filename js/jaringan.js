'use strict';
// ── Jaringan jalan: simpang, ruas, elevasi, dan permukaan ────────────────
// Sumbu: x ke timur, z ke selatan, y ke atas. Lalu lintas berjalan di sisi KIRI.
const TIPE = {
  kota:    { half: 7.6, walk: 2.6, median: .7, lajur: [5.75, 2.5], limit: 50, surf: 'aspal', lampu: 34 },
  kolektor:{ half: 4.2, walk: 2.0, median: 0,  lajur: [2.05], limit: 40, surf: 'aspal', lampu: 40 },
  pasar:   { half: 4.2, walk: 2.2, median: 0,  lajur: [2.05], limit: 30, surf: 'retak', lampu: 38 },
  kampung: { half: 2.7, walk: 0,   median: 0,  lajur: [1.3],  limit: 30, surf: 'paving', lampu: 46 },
  desa:    { half: 3.1, walk: 0,   median: 0,  lajur: [1.55], limit: 40, surf: 'retak', lampu: 90 },
  gunung:  { half: 3.5, walk: 0,   median: 0,  lajur: [1.75], limit: 40, surf: 'aspal', lampu: 95 },
  lingkar: { half: 4.0, walk: 0,   median: 0,  lajur: [2.0],  limit: 50, surf: 'retak', lampu: 70 },
  kelok:   { half: 3.7, walk: 0,   median: 0,  lajur: [1.85], limit: 40, surf: 'aspal', lampu: 95 },
  puncak:  { half: 4.0, walk: 0,   median: 0,  lajur: [2.0],  limit: 40, surf: 'aspal', lampu: 80 },
  pintas:  { half: 2.7, walk: 0,   median: 0,  lajur: [1.3],  limit: 30, surf: 'retak', lampu: 95 },
};
const naik = e => e.tipe === 'gunung' || e.tipe === 'kelok' || e.tipe === 'puncak' || e.tipe === 'pintas';      // jalan perbukitan
// T dan P berada di lereng: permukaannya mengikuti tinggi semua lengannya. lampu: 1 = simpang berlampu lalu lintas
const SIMPANG = { W: { x: -300, z: 0 }, A: { x: 0, z: 0, lampu: 1 }, E: { x: 300, z: 0 }, S: { x: 0, z: 280 }, N: { x: 0, z: -330 }, T: { x: -486, z: 152, y: 21.5, lampu: 1 }, P: { x: -436, z: 520, y: 62 } };
const RUAS = [
  { id: 'merdekaBarat', nama: 'Jl. Merdeka Barat', tipe: 'kota', a: 'W', b: 'A', p: [[-300, 0], [-200, 0], [-100, 0], [0, 0]] },
  { id: 'merdekaTimur', nama: 'Jl. Merdeka Timur', tipe: 'kota', a: 'A', b: 'E', p: [[0, 0], [100, 0], [200, 0], [300, 0]] },
  { id: 'stasiun', nama: 'Jl. Stasiun', tipe: 'kolektor', a: 'A', b: 'N', p: [[0, 0], [0, -110], [0, -220], [0, -330]] },
  { id: 'pasar', nama: 'Jl. Pasar Baru', tipe: 'pasar', a: 'A', b: 'S', p: [[0, 0], [0, 95], [0, 190], [0, 280]] },
  { id: 'kampung', nama: 'Gang Melati', tipe: 'kampung', a: 'W', b: 'S', p: [[-300, 0], [-300, 60], [-296, 120], [-262, 165], [-215, 176], [-185, 215], [-150, 262], [-90, 280], [-45, 280], [0, 280]] },
  { id: 'desa', nama: 'Jl. Raya Desa', tipe: 'desa', a: 'S', b: 'E', p: [[0, 280], [70, 280], [135, 296], [190, 345], [262, 372], [345, 350], [392, 285], [385, 205], [338, 150], [305, 90], [300, 45], [300, 0]] },
  { id: 'gunung', nama: 'Jl. Bukit Indah', tipe: 'gunung', a: 'E', b: 'N', p: [[300, 0], [300, -55], [312, -110], [350, -165], [405, -215], [418, -285], [375, -335], [318, -330], [272, -365], [250, -430], [185, -462], [120, -430], [95, -375], [50, -333], [0, -330]] },
  { id: 'lingkar', nama: 'Jl. Lingkar Utara', tipe: 'lingkar', a: 'N', b: 'W', p: [[0, -330], [-60, -330], [-130, -338], [-215, -335], [-290, -300], [-335, -235], [-345, -165], [-335, -95], [-306, -50], [-300, -20], [-300, 0]] },
];
// Jl. Kelok Enam: enam tikungan jepit mendaki 80 m, lalu punggungan bukit yang terus naik-turun. Titik = [x, z, tinggi]
const JEPIT = { R: 11, x: 384, z: [-112, -28], dx: 35, n: 6, lereng: [.145, .10, .165, .09, .155, .10], y0: 6.5 };
function jalurKelok() {
  const { R, x, z, dx, n } = JEPIT, P = [[300, 0, 0], [314, 0, 0], [330, -1.5, .2], [345, -7, 1.3], [357, -18, 2.9], [364, -33, 4.9]], C = i => [x + i * dx, z[i % 2]]; let y = JEPIT.y0, l = null;
  const tambah = (a, b, lereng) => { if (l) y += Math.hypot(a - l[0], b - l[1]) * lereng; l = [a, b]; P.push([a, b, y]); };
  const singgung = (i) => { const [ax, az] = C(i), [bx, bz] = C(i + 1), X = bx - ax, Z = bz - az, D2 = X * X + Z * Z, s = i % 2 ? -1 : 1, q = Math.sqrt(D2 - 4 * R * R), tx = (X * q - Z * 2 * s * R) / D2, tz = (Z * q + X * 2 * s * R) / D2; return { tx, tz, s }; }; // arah garis singgung dalam antara dua tikungan
  const titikS = (c, s, t) => [c[0] + s * R * t.tz, c[1] - s * R * t.tx];                                    // titik singgung: pusat - s·R·kanan
  let masuk = { tx: .02, tz: -1 }; tambah(...[C(0)[0] - R, -50]);
  for (let i = 0; i < n; i++) {
    const c = C(i), s = i % 2 ? -1 : 1, keluar = i < n - 1 ? singgung(i) : { tx: .05, tz: -.9987 }, a = titikS(c, s, masuk), b = titikS(c, s, keluar), m = Math.max(2, Math.round(Math.hypot(a[0] - l[0], a[1] - l[1]) / 11)), l0 = l.slice();
    for (let k = 1; k <= m; k++) tambah(lerp(l0[0], a[0], k / m), lerp(l0[1], a[1], k / m), JEPIT.lereng[i]);
    let u0 = Math.atan2(a[1] - c[1], a[0] - c[0]), u1 = Math.atan2(b[1] - c[1], b[0] - c[0]); while ((u1 - u0) * s < 0) u1 += s * TAU; const q = 11; for (let k = 1; k <= q; k++) { const u = lerp(u0, u1, k / q); tambah(c[0] + Math.cos(u) * R, c[1] + Math.sin(u) * R, .055); }
    masuk = keluar;
  }
  const [a, b] = l; return P.concat([[a + .7, b - 11, y + 1.3], [a + 1.6, b - 22, y + 2.6], [a + 2.8, b - 34, y + 3.8], [579, -104, 91], [568, -150, 86], [585, -198, 78.5], [570, -247, 84], [549, -292, 89.5], [566, -342, 81.5], [551, -394, 73], [571, -442, 78], [546, -491, 70.5], [496, -510, 63], [450, -546, 68], [396, -531, 60], [345, -561, 52], [290, -541, 55], [239, -566, 46.5], [186, -541, 38], [136, -557, 39], [84, -527, 31], [62, -481, 23.5], [31, -446, 16.5], [7, -411, 10], [0, -376, 4], [0, -353, .6], [0, -330, 0]]);
}
RUAS.push({ id: 'kelok', nama: 'Jl. Kelok Enam', tipe: 'kelok', a: 'E', b: 'N', p: jalurKelok() });
// Jl. Raya Puncak: menanjak dari kota, bercabang di simpang berlampu yang miring, melewati kebun teh berkabut, lalu turunan panjang kembali ke kota
RUAS.push(
  { id: 'puncakA', nama: 'Jl. Raya Puncak', tipe: 'puncak', a: 'W', b: 'T', p: [[-300, 0, 0], [-346, 0, .9], [-392, 9, 4.7], [-431, 34, 8.7], [-457, 72, 13], [-473, 112, 17.4], [-486, 152, 21.5]] },
  { id: 'puncakB', nama: 'Jl. Raya Puncak', tipe: 'puncak', a: 'T', b: 'P', p: [[-486, 152, 21.5], [-499, 192, 25.7], [-522, 226, 29.4], [-556, 245, 32.6], [-588, 266, 36.6], [-600, 300, 40.6], [-582, 333, 45], [-546, 346, 49], [-524, 372, 52.2], [-530, 408, 56.4], [-553, 440, 61], [-552, 478, 65], [-522, 505, 67], [-480, 514, 65.2], [-436, 520, 62]] },
  { id: 'puncakC', nama: 'Jl. Raya Puncak', tipe: 'puncak', a: 'P', b: 'S', p: [[-436, 520, 62], [-398, 537, 58.6], [-364, 570, 54], [-322, 589, 49.2], [-277, 581, 44], [-246, 551, 39], [-228, 511, 34], [-197, 480, 29.4], [-157, 468, 25.6], [-124, 488, 22.4], [-107, 525, 19], [-81, 556, 15.2], [-43, 565, 11.6], [-11, 545, 8.4], [2, 506, 5.6], [2, 462, 3.6], [-5, 418, 2.2], [0, 374, 1.1], [0, 328, .3], [0, 280, 0]] },
  { id: 'pintas', nama: 'Jl. Pintas Kebun Teh', tipe: 'pintas', a: 'T', b: 'P', p: [[-486, 152, 21.5], [-451, 164, 22.4], [-426, 189, 28.2], [-413, 226, 35.8], [-414, 266, 42.4], [-428, 303, 45.6], [-434, 342, 49.4], [-424, 382, 56.4], [-412, 422, 62.6], [-416, 462, 64.6], [-430, 496, 63], [-436, 520, 62]] });
const REL = { z: -165, x0: -660, x1: 236, y: .22 };          // rel kereta, masuk terowongan di x1
const LAP = { x: -150, z: -86, hx: 66, hz: 41, y: .06 };     // lapangan latihan
const DUNIA = 650;                                          // setengah ukuran peta

function tinggiDasar(x, z) {                // bentuk alam sebelum dipotong jalan
  let h = (fbm(x * .011 + 3, z * .011 + 8, 3) - .5) * 1.6;
  const bukit = (cx, cz, r, t) => { const d = ((x - cx) ** 2 + (z - cz) ** 2) / (r * r); return t * Math.exp(-d); };
  h += bukit(345, -325, 160, 27) + bukit(210, -455, 110, 10) + bukit(480, -200, 120, 15) + bukit(540, -430, 160, 44);
  const n = fbm(x * .008 + 40, z * .008 + 11, 4) - .45, di = smooth(3, 22, h); h += n * 20 * di;
  const r = Math.hypot(x * .98, z * .9); h += smooth(440, 660, r) * (10 + 34 * fbm(x * .006 + 7, z * .006 + 5, 3));   // perbukitan tepi peta
  return h;
}

const lereng3 = e => e.tipe === 'kelok' || e.tipe === 'puncak' || e.tipe === 'pintas';                 // tinggi jalan ditentukan di titiknya
const CEKUNG = { id: 'pasar', s: 178, w: 74, d: .82 };          // Jl. Pasar Baru melandai di tengah: tempat air berkumpul saat banjir
const NET = { ruas: [], simpang: {}, genang: [], polisiTidur: [], lubang: [], licin: [], geser: [], kisi: new Kisi(14) };
const jalanUtama = (k, e) => k === 'W' ? e.tipe === 'kota' || e.id === 'puncakA' : k === 'E' ? e.tipe === 'kota' : k === 'N' ? e.id === 'gunung' || e.id === 'lingkar' : k === 'S' ? e.id === 'kampung' || e.id === 'desa' : k === 'P' ? e.id !== 'pintas' : true;       // cabang lain memberi jalan

function buatJaringan() {
  const cr = (a, b, c, d, t) => .5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t);
  for (const R of RUAS) {
    const p = R.p, raw = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i - 1] || [2 * p[0][0] - p[1][0], 2 * p[0][1] - p[1][1]], b = p[i], c = p[i + 1], d = p[i + 2] || [2 * c[0] - b[0], 2 * c[1] - b[1]];
      for (let k = 0; k < 40; k++) raw.push([cr(a[0], b[0], c[0], d[0], k / 40), cr(a[1], b[1], c[1], d[1], k / 40), b.length > 2 ? lerp(b[2], c[2], k / 40) : 0]);
    }
    raw.push(p[p.length - 1].slice());
    const cum = [0]; for (let i = 1; i < raw.length; i++) cum.push(cum[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]));
    const L = cum[cum.length - 1], n = Math.round(L / 2) + 1, ds = L / (n - 1);
    const T = TIPE[R.tipe], e = { ...R, ...T, i: NET.ruas.length, L, n, ds, X: new Float32Array(n), Y: new Float32Array(n), Z: new Float32Array(n), TX: new Float32Array(n), TZ: new Float32Array(n), K: new Float32Array(n) };
    const tetap = lereng3(R) && []; for (let i = 0, j = 0; i < n; i++) { const s = i * ds; while (j < raw.length - 2 && cum[j + 1] < s) j++; const t = clamp((s - cum[j]) / (cum[j + 1] - cum[j])); e.X[i] = lerp(raw[j][0], raw[j + 1][0], t); e.Z[i] = lerp(raw[j][1], raw[j + 1][1], t); if (tetap) tetap.push(lerp(raw[j][2], raw[j + 1][2] ?? 0, t)); }
    for (let i = 0; i < n; i++) { const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1), dx = e.X[b] - e.X[a], dz = e.Z[b] - e.Z[a], l = Math.hypot(dx, dz); e.TX[i] = dx / l; e.TZ[i] = dz / l; }
    for (let i = 1; i < n - 1; i++) e.K[i] = wrapPi(Math.atan2(e.TZ[i + 1], e.TX[i + 1]) - Math.atan2(e.TZ[i - 1], e.TX[i - 1])) / (2 * ds);   // + = belok kanan
    // elevasi: ikuti bentuk alam lalu haluskan; datar di dekat simpang dan perlintasan
    let y = tetap || Array.from({ length: n }, (_, i) => R.tipe === 'gunung' ? Math.max(0, tinggiDasar(e.X[i], e.Z[i])) : R.tipe === 'desa' || R.tipe === 'lingkar' ? clamp((fbm(e.X[i] * .012, e.Z[i] * .012, 2) - .45) * 5, -.4, 2.2) : 0);
    const w = Math.round((tetap ? 7 : 26) / ds);
    for (let r = 0; r < 3; r++) { const q = y.slice(); for (let i = 0; i < n; i++) { let a = 0, c = 0; for (let k = -w; k <= w; k++) { const j = clamp(i + k, 0, n - 1); a += q[j]; c++; } y[i] = a / c; } }
    if (R.tipe === 'gunung') { const g = .118 * ds; for (let i = 1; i < n; i++) y[i] = Math.min(y[i], y[i - 1] + g); for (let i = n - 2; i >= 0; i--) y[i] = Math.min(y[i], y[i + 1] + g); }   // batasi kemiringan
    for (let i = 0; i < n; i++) { const s = i * ds, m = tetap ? Math.min(SIMPANG[R.a].y ? 1e9 : s, SIMPANG[R.b].y ? 1e9 : L - s) : Math.min(s, L - s); let v = tetap ? Math.min(y[i], Math.max(0, m - 24) * .15) : R.tipe === 'gunung' ? Math.min(y[i], Math.max(0, m - 26) * .115) : y[i] * smooth(18, 70, m); const dr = Math.abs(e.Z[i] - REL.z); if (R.tipe === 'lingkar') v = lerp(REL.y, v, smooth(6, 45, dr)); if (R.id === 'stasiun') v = REL.y * (1 - smooth(4, 26, dr)); if (R.id === CEKUNG.id && Math.abs(s - CEKUNG.s) < CEKUNG.w) v = -CEKUNG.d * (.5 + .5 * Math.cos((s - CEKUNG.s) / CEKUNG.w * Math.PI)); e.Y[i] = v; }
    NET.ruas.push(e); NET[R.id] = e;
    for (let i = 0; i < n; i++) NET.kisi.add(e.X[i], e.Z[i], e.i * 4096 + i);
  }
  { const e = NET.kelok, J = JEPIT.s = []; for (let i = 0, a = -1; i < e.n; i++) { const t = Math.abs(e.K[i]) > .07; if (t && a < 0) a = i; if (!t && a >= 0) { if (i - a > 6) J.push({ s0: a * e.ds, s1: i * e.ds, s: (a + i) / 2 * e.ds, ki: e.K[i - 1] < 0 }); a = -1; } } }   // letak tikungan jepit
  // lengan simpang, terurut menurut sudut
  for (const k in SIMPANG) {
    const S = { id: k, y: 0, ...SIMPANG[k], lengan: [] };
    for (const e of NET.ruas) { if (e.a === k) S.lengan.push({ e, ujung: 0 }); if (e.b === k) S.lengan.push({ e, ujung: 1 }); }
    for (const L of S.lengan) { const e = L.e, g = L.ujung ? -1 : 1, i = L.ujung ? e.n - 4 : 3; L.dx = e.TX[i] * g; L.dz = e.TZ[i] * g; L.sudut = Math.atan2(L.dz, L.dx); L.half = e.half; L.walk = e.walk; }
    S.lengan.sort((a, b) => a.sudut - b.sudut);
    for (const L of S.lengan) { let m = 0; for (const M of S.lengan) if (M !== L && Math.abs(L.dx * M.dx + L.dz * M.dz) < .7) m = Math.max(m, M.half); L.trim = m + 6; L.henti = L.trim + (S.lampu ? 5.6 : .8); if (L.ujung) L.e.trim1 = L.trim; else L.e.trim0 = L.trim; }
    // poligon aspal simpang, dengan sudut membulat
    S.poli = []; S.sudut = [];
    S.lengan.forEach((L, i) => {
      const M = S.lengan[(i + 1) % S.lengan.length], q = titik(L.e, L.ujung ? L.e.L - L.trim : L.trim), r = titik(M.e, M.ujung ? M.e.L - M.trim : M.trim);
      const kiri = [q.x + L.dz * L.half, q.z - L.dx * L.half], kanan = [q.x - L.dz * L.half, q.z + L.dx * L.half], tuju = [r.x + M.dz * M.half, r.z - M.dx * M.half];
      S.poli.push(kiri, kanan);
      const det = L.dx * M.dz - L.dz * M.dx; let kurva = [kanan, tuju];
      if (Math.abs(det) > .3) {
        const t = ((tuju[0] - kanan[0]) * M.dz - (tuju[1] - kanan[1]) * M.dx) / det, c = [kanan[0] + L.dx * t, kanan[1] + L.dz * t]; kurva = [];
        for (let k = 0; k <= 8; k++) { const u = k / 8, a = (1 - u) ** 2, b = 2 * u * (1 - u), d = u * u; kurva.push([a * kanan[0] + b * c[0] + d * tuju[0], a * kanan[1] + b * c[1] + d * tuju[1]]); }
        for (let k = 1; k < 8; k++) S.poli.push(kurva[k]);
      }
      S.sudut.push({ kurva, w0: L.walk, w1: M.walk });
    });
    S.R = Math.max(...S.poli.map(p => Math.hypot(p[0] - S.x, p[1] - S.z)));
    if (S.y) { for (const L of S.lengan) { const e = L.e, s = L.ujung ? e.L - L.trim : L.trim, q = titik(e, s), r = titik(e, s + (L.ujung ? -4 : 4)); Object.assign(L, { mx: q.x, mz: q.z, my: q.y, tx: L.ujung ? -q.tx : q.tx, tz: L.ujung ? -q.tz : q.tz, g: (r.y - q.y) / 4 }); } S.y = tinggiS(S, S.x, S.z); }
    NET.simpang[k] = S;
  }
}
function tinggiS(S, x, z) { // tinggi permukaan simpang: datar, atau di lereng dianyam dari bidang tiap lengan sehingga pas di semua mulutnya
  if (S.lengan[0].mx === undefined) return S.y; let w = 0, y = 0;
  for (const L of S.lengan) { const dx = x - L.mx, dz = z - L.mz, a = dx * L.tx + dz * L.tz, l = -dx * L.tz + dz * L.tx, q = a * a + Math.max(0, Math.abs(l) - L.half) ** 2, b = 1 / (q * q + 1e-4); w += b; y += b * (L.my + L.g * clamp(a, -14, 3)); } return y / w;
}
function titik(e, s, off = 0, o = {}) {      // titik di ruas pada jarak s dan geseran samping off (+ = kanan)
  const f = clamp(s / e.ds, 0, e.n - 1.0001), i = f | 0, t = f - i, u = 1 - t;
  let tx = e.TX[i] * u + e.TX[i + 1] * t, tz = e.TZ[i] * u + e.TZ[i + 1] * t; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
  o.x = e.X[i] * u + e.X[i + 1] * t - tz * off; o.z = e.Z[i] * u + e.Z[i + 1] * t + tx * off; o.y = e.Y[i] * u + e.Y[i + 1] * t; o.tx = tx; o.tz = tz; o.k = e.K[i] * u + e.K[i + 1] * t;
  return o;
}
function proyeksi(x, z, jauh = 1, o = {}) {  // ruas terdekat dari sebuah titik
  const g = NET.kisi, ci = Math.floor(x / g.sel), cj = Math.floor(z / g.sel); let best = 1e9, bk = -1;
  for (let i = ci - jauh; i <= ci + jauh; i++) for (let j = cj - jauh; j <= cj + jauh; j++) { const a = g.m.get(g.k(i, j)); if (a) for (const k of a) { const e = NET.ruas[k >> 12], n = k & 4095, d = Math.hypot(e.X[n] - x, e.Z[n] - z) - e.half; if (d < best) { best = d; bk = k; } } }
  if (bk < 0) return null;
  const e = NET.ruas[bk >> 12], n = bk & 4095; let s = n * e.ds + (x - e.X[n]) * e.TX[n] + (z - e.Z[n]) * e.TZ[n]; s = clamp(s, 0, e.L);
  const p = titik(e, s, 0, o); o.e = e; o.s = s; o.off = -(x - p.x) * p.tz + (z - p.z) * p.tx; o.jarak = Math.abs(o.off) - e.half;
  return o;
}
const genangDi = (e, s, pad = 0) => NET.genang.find(B => B.e === e && B.y > -5 && Math.abs(s - B.s) < B.w + pad);        // genangan yang sedang berisi air
function diSimpang(x, z, pad = 0) { for (const k in NET.simpang) { const S = NET.simpang[k], d = Math.hypot(x - S.x, z - S.z); if (d < S.R + pad && (pad || dalamPoli(S.poli, x, z))) return S; } return null; }

// ── Tanah: kisi tinggi yang menyesuaikan jalan, rel, dan lapangan ─────────
const TANAH = { sel: 6, n: 0, H: null, D: null };
function lerengKelok() { // tinggi alam di sekitar Jl. Kelok Enam mengikuti jalannya, jadi galian dan timbunannya wajar
  const e = NET.kelok, P = [], c = 18, x0 = -200, z0 = -DUNIA, nx = Math.ceil((DUNIA - x0) / c) + 2, nz = Math.ceil((200 - z0) / c) + 2, G = new Float32Array(nx * nz), J = new Float32Array(nx * nz).fill(999); for (let i = 0; i < e.n; i += 7) P.push(e.X[i], e.Z[i], e.Y[i]);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = x0 + i * c, z = z0 + j * c; let w = 0, a = 0, d = 1e9; for (let k = 0; k < P.length; k += 3) { const u = P[k] - x, v = P[k + 1] - z, q = u * u + v * v; if (q < d) d = q; if (q < 62500) { const b = Math.exp(-q / 1250); w += b; a += b * P[k + 2]; } } if (w > 0) { G[j * nx + i] = a / w; J[j * nx + i] = Math.sqrt(d); } }
  return (x, z, h) => {
    if (x < 230 && z > -360 || x < -180 || z > 190) return h; const fx = (x - x0) / c, fz = (z - z0) / c, i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, k = j * nx + i, bl = A => (A[k] * (1 - u) + A[k + 1] * u) * (1 - v) + (A[k + nx] * (1 - u) + A[k + nx + 1] * u) * v, d = bl(J); if (d > 230) return h; const y = bl(G);
    const r = fbm(x * .017 + 9, z * .017 + 2, 3) - .5, luar = smooth(176, 40, z) * Math.max(smooth(582, 640, x + r * 16), smooth(-566, -634, z + r * 16) * smooth(-150, 40, x)); // sisi luar menanjak supaya tepi peta tertutup bukit
    h = lerp(h, y + r * 15 * smooth(12, 60, d), smooth(178, 16, d)); return Math.max(h, lerp(h, y + 9 + 30 * (r + .5), luar));
  };
}
function lerengPuncak() { // lereng di sekitar Jl. Raya Puncak: naik bersama jalannya, jatuh ke arah kota, dan tertutup bukit di tepi peta
  const P = [], c = 18, x0 = -DUNIA, z0 = -40, nx = Math.ceil((110 - x0) / c) + 2, nz = Math.ceil((DUNIA - z0) / c) + 2, G = new Float32Array(nx * nz), J = new Float32Array(nx * nz).fill(999); for (const e of [NET.puncakA, NET.puncakB, NET.puncakC, NET.pintas]) for (let i = 0; i < e.n; i += 6) P.push(e.X[i], e.Z[i], e.Y[i]);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = x0 + i * c, z = z0 + j * c; let w = 0, a = 0, d = 1e9; for (let k = 0; k < P.length; k += 3) { const u = P[k] - x, v = P[k + 1] - z, q = u * u + v * v; if (q < d) d = q; if (q < 72900) { const b = Math.exp(-q / 1500); w += b; a += b * P[k + 2]; } } if (w > 0) { G[j * nx + i] = a / w; J[j * nx + i] = Math.sqrt(d); } }
  return (x, z, h) => {
    if (x > 90 || z < -20 || x > -322 && z < 396) return h; const fx = (x - x0) / c, fz = (z - z0) / c, i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, k = j * nx + i, bl = A => (A[k] * (1 - u) + A[k + 1] * u) * (1 - v) + (A[k + nx] * (1 - u) + A[k + nx + 1] * u) * v, d = bl(J), kadar = Math.max(smooth(-322, -376, x) * smooth(-20, 34, z), smooth(396, 446, z) * smooth(86, 24, x)), y = bl(G), r = fbm(x * .017 + 21, z * .017 + 6, 3) - .5;
    const luar = Math.max(smooth(-612, -646, x + r * 12), smooth(612, 648, z + r * 12)); let b = d > 250 ? h : lerp(h, y + r * 15 * smooth(12, 60, d), smooth(200, 16, d)); if (d < 250) b = Math.max(b, lerp(b, y + 9 + 26 * (r + .5), luar)); return lerp(h, b, kadar);
  };
}
function buatTanah() {
  const c = TANAH.sel, n = Math.round(DUNIA * 2 / c) + 1, H = TANAH.H = new Float32Array(n * n), D = TANAH.D = new Float32Array(n * n).fill(99), Y = new Float32Array(n * n); TANAH.n = n;
  for (const e of NET.ruas) for (let i = 0; i < e.n; i++) {
    const R = 48, x = e.X[i], z = e.Z[i], m = e.half + e.walk;
    for (let a = Math.max(0, Math.ceil((x - R + DUNIA) / c)); a <= Math.min(n - 1, (x + R + DUNIA) / c); a++) for (let b = Math.max(0, Math.ceil((z - R + DUNIA) / c)); b <= Math.min(n - 1, (z + R + DUNIA) / c); b++) { const d = Math.hypot(a * c - DUNIA - x, b * c - DUNIA - z) - m, k = b * n + a; if (d < D[k]) { D[k] = d; Y[k] = e.Y[i]; } }
  }
  const lereng = lerengKelok(), lerengP = lerengPuncak();
  for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) {
    const x = a * c - DUNIA, z = b * c - DUNIA, k = b * n + a, d = D[k]; let h = tinggiDasar(x, z);
    const kota = smooth(0, 1, 1 - Math.max(0, Math.max(Math.abs(x) - 330, z - 270, -z - 300)) / 60) * (x > 130 && z < -60 ? smooth(230, 130, x) : 1); h = lerengP(x, z, lereng(x, z, lerp(h, .0, kota * .92)));
    for (const s of SAWAH) { const m = Math.max(Math.abs(x - s.x) - s.hx, Math.abs(z - s.z) - s.hz); h = lerp(s.y - .5, h, smooth(-1, 22, m)); }
    if (d < 48) h = lerp(Y[k] - .42, h, smooth(4.5, 4.5 + clamp(Math.abs(h - Y[k]) * 2.4, 8, 36), d));
    if (x < REL.x1 + 4) h = lerp(REL.y - .5, h, smooth(4, 26, Math.abs(z - REL.z)));
    h = lerp(LAP.y - .4, h, smooth(1, 16, Math.max(Math.abs(x - LAP.x) - LAP.hx, Math.abs(z - LAP.z) - LAP.hz)));
    H[k] = tanahPenyelamat(x, z, h, d);
  }
}
const SAWAH = [{ x: 215, z: 215, hx: 88, hz: 82, y: -.75 }, { x: 95, z: 190, hx: 30, hz: 60, y: -.7 }, { x: 250, z: 455, hx: 130, hz: 48, y: -.6 }, { x: 95, z: 385, hx: 58, hz: 55, y: -.65 }, { x: 470, z: 250, hx: 42, hz: 90, y: -.5 }, { x: -190, z: 350, hx: 100, hz: 45, y: -.6 }];
function tinggiTanah(x, z) {                // interpolasi segitiga, sama persis dengan mesh
  const c = TANAH.sel, n = TANAH.n, H = TANAH.H, fx = clamp((x + DUNIA) / c, 0, n - 1.001), fz = clamp((z + DUNIA) / c, 0, n - 1.001), i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, k = j * n + i;
  const a = H[k], b = H[k + 1], d = H[k + n], e = H[k + n + 1];
  return u + v < 1 ? a + (b - a) * u + (d - a) * v : e + (d - e) * (1 - u) + (b - e) * (1 - v);
}

// Tanjakan latihan di lapangan: naik 16 m, datar 6 m, turun 16 m
const RAMP = { x: -108, z: -92, hx: 3.2, naik: 17, atas: 6, t: 1.9 };
function tinggiRamp(x, z) {
  if (Math.abs(x - RAMP.x) > RAMP.hx) return 0; const d = Math.abs(z - RAMP.z) - RAMP.atas / 2; if (d > RAMP.naik) return 0;
  return d <= 0 ? RAMP.t : RAMP.t * (1 - smooth(0, 1, d / RAMP.naik) * .35 - d / RAMP.naik * .65);
}

// Permukaan di bawah roda. mu = daya cengkeram relatif, r = kekasaran
const _pr = {};
function permukaan(x, z, o = {}) {
  o.mu = 1; o.r = 0; o.air = 0; o.lubang = null; o.jenis = 'aspal'; o.e = null; o.simpang = null; o.s = 0; o.off = 0; o.trotoar = false; o.licin = null; o.benam = 0;
  if (Math.abs(x - LAP.x) < LAP.hx && Math.abs(z - LAP.z) < LAP.hz) { o.y = LAP.y + tinggiRamp(x, z); o.jenis = 'lapangan'; return o; }
  const p = proyeksi(x, z, 1, _pr);
  if (p) { o.e = p.e; o.s = p.s; o.off = p.off; }
  const S = diSimpang(x, z); if (S) { o.simpang = S; o.y = tinggiS(S, x, z); return o; }
  if (!(p && p.jarak <= 0)) { const J = diPenyelamat(x, z); if (J) { o.y = J.y; o.jenis = 'penyelamat'; o.mu = .6; o.r = 1; o.benam = smooth(4, 14, J.d); return o; } }
  if (p && p.jarak < p.e.walk + 7) {
    const e = p.e, a = Math.abs(p.off); o.y = p.y;
    if (a <= e.half) {
      o.jenis = e.surf;
      if (e.median && a < e.median && p.s > e.trim0 + 6 && p.s < e.L - e.trim1 - 6) { o.y += .2; o.jenis = 'median'; o.mu = .8; return o; }
      if (e.surf === 'paving') o.r = .5; else if (e.surf === 'retak') o.r = .35;
      for (const b of NET.polisiTidur) if (b.e === e) { const d = Math.abs(p.s - b.s); if (d < b.w) o.y += b.h * (.5 + .5 * Math.cos(d / b.w * Math.PI)); }
      for (const h of NET.lubang) if (h.e === e) { const d = Math.hypot((p.s - h.s) * .8, p.off - h.off); if (d < h.r) { o.y -= h.d * (1 - smooth(h.r * .45, h.r, d)); o.lubang = h; o.r = 1; } }
      for (const B of NET.genang) if (B.e === e) { const d = Math.abs(p.s - B.s); if (d < B.w) { if (B.d) o.y -= B.d * (.5 + .5 * Math.cos(d / B.w * Math.PI)); o.air = Math.max(0, B.y - o.y); if (o.air > .02) { o.mu = .62; o.jenis = 'air'; } } }
      for (const L of NET.licin) if (L.e === e && Math.abs(p.s - L.s) < L.w && Math.abs(p.off - L.off) < L.hw) { o.licin = L; o.mu = Math.min(o.mu, L.mu * (NET.basah && L.jenis !== 'kerikil' ? .85 : 1)); o.r = Math.max(o.r, L.r); }
      if ((e.id === 'stasiun' || e.id === 'lingkar') && Math.abs(z - REL.z) < 1.4) { o.r = .8; const d = Math.min(Math.abs(z - REL.z - .53), Math.abs(z - REL.z + .53)); if (d < .12) o.y += .022; }
      return o;
    }
    if (a < e.half + e.walk && !(e.id === 'merdekaBarat' && Math.abs(x - LAP.x) < 6 && z < 0)) { o.y += .15; o.jenis = 'trotoar'; o.trotoar = true; const B = e.id === CEKUNG.id && genangDi(e, p.s); if (B) o.air = Math.max(0, B.y - o.y); return o; }
    const h = tinggiTanah(x, z), t = smooth(0, 6, p.jarak - e.walk); o.y = Math.max(h, lerp(p.y - .03, h, t)); o.jenis = 'tanah'; o.mu = .72; o.r = 1; if (e.id === 'merdekaBarat' && Math.abs(x - LAP.x) < 6 && z < 0) { o.y = p.y; o.jenis = 'aspal'; o.mu = 1; o.r = .2; } return o;
  }
  if (Math.abs(x - LAP.x) < 6 && z < 0 && z > LAP.z) { o.y = LAP.y; o.r = .2; return o; }
  o.y = tinggiTanah(x, z); o.jenis = 'rumput'; o.mu = .62; o.r = 1.2; return o;
}
