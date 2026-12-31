'use strict';
// ── Kendali: papan ketik, sentuhan, gamepad, dan bantuan mengemudi ───────
// Masukan langsung menjadi setir dan pedal. Seberapa dalam pedal diinjak dipilih pemain: seperempat, sepertiga, setengah, sampai penuh.
const SENTUH = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches;
const SET = { versi: 3, mutu: '', suara: .8, instruktur: 1, spion: 1, tingkat: SENTUH ? 'semi' : 'nyata', belok: 'geser', kabar: 'sedikit', getar: 1, peka: 1, batasGas: .5, batasRem: 1, batasRemD: 1, batasKop: .5, jepret: 1, lihat: 'gerak', pekaLihat: 1, mataMotor: MATA0.slice(), mataMobil: MATA0.slice() };   // setelan pengguna
const TINGKAT = { // urut dari yang paling banyak membantu
  mudah: ['Mudah', 'gigi otomatis, jalur dibantu'],
  sedang: ['Sedang', 'kopling otomatis, setir dibantu lurus'],
  semi: ['Bantu gigi', 'kopling ditekan otomatis saat pindah gigi sambil jalan'],
  nyata: ['Realistis', 'semua sendiri'],
};
const mudah = () => SET.tingkat === 'mudah', nyata = () => SET.tingkat === 'nyata' || SET.tingkat === 'semi';

// ── Tingkat pedal ──
const BAGIAN = [[1 / 4, '¼'], [1 / 3, '⅓'], [1 / 2, '½'], [2 / 3, '⅔'], [3 / 4, '¾'], [1, 'Penuh']];
const BATAS = { gas: 'batasGas', rem: 'batasRem', remDepan: 'batasRemD', kopling: 'batasKop' };      // tingkat yang dituju saat tombolnya ditahan
const namaBagian = x => { const b = BAGIAN.find(q => Math.abs(q[0] - x) < .02); return b ? b[1] : x < .02 ? '' : Math.round(x * 100) + '%'; };
const dekatBagian = x => BAGIAN.reduce((a, q) => Math.abs(q[0] - x) < Math.abs(a - x) ? q[0] : a, 1);

const PM = { k: null, t: null, inp: { gas: 0, rem: 0, remDepan: 0, remTangan: false, kopling: 0, stir: 0, standar: false, dorong: false, oto: false, abs: false, halus: false, jaga: 0 }, s: {}, aktif: false };
const KEN = {
  t: {}, gas: 0, rem: 0, remDepan: 0, kopling: 0, stir: 0, stirP: 0, stirB: 0, mundur: 0, tahan: 0, tGigi: 0, bantu: null, kopT: 1, gulir: 0, ubah: null, ubahT: 0,
  s: { gas: null, rem: null, remDepan: null, stir: null, kopling: null, dorong: 0, klakson: 0, asli: 0 },   // masukan analog: sentuhan, gamepad, sensor
  papan: !SENTUH, pad: 0, padB: [], padMati: 0,
};
const bergigi = () => PM.k.sp.trans !== 'cvt' && !mudah();       // pemain mengurus gigi sendiri
const kopSendiri = () => PM.k.sp.trans === 'manual' && nyata();  // pemain menekan kopling sendiri

const TOMBOL = { ArrowUp: 'gas', KeyW: 'gas', ArrowDown: 'rem', KeyS: 'rem', ArrowLeft: 'kiri', KeyA: 'kiri', ArrowRight: 'kanan', KeyD: 'kanan', Space: 'spasi', ShiftLeft: 'kopling', ShiftRight: 'kopling', KeyX: 'setengah', KeyH: 'klakson', KeyG: 'dorong', Comma: 'tkiri', Period: 'tkanan', Slash: 'tbelakang' };
const SEKALI = {
  KeyE: () => AKSI.gigiNaik(), KeyQ: () => AKSI.gigiTurun(), KeyN: () => AKSI.gigiKe(0), Digit0: () => AKSI.gigiKe(0), Digit1: () => AKSI.gigiKe(1), Digit2: () => AKSI.gigiKe(2), Digit3: () => AKSI.gigiKe(3), Digit4: () => AKSI.gigiKe(4), Digit5: () => AKSI.gigiKe(5), Digit6: () => AKSI.gigiKe(6), KeyR: () => AKSI.mundur(),
  Enter: () => AKSI.aksi(), KeyI: () => AKSI.starter(), KeyZ: () => AKSI.sein(-1), KeyC: () => AKSI.sein(1), KeyJ: () => AKSI.hazard(), KeyL: () => AKSI.lampu(), KeyK: () => AKSI.jauh(), KeyV: () => AKSI.kamera(), KeyB: () => AKSI.sabuk(), KeyF: () => AKSI.standar(), KeyT: () => AKSI.keJalan(), Backspace: () => AKSI.keJalan(),
  Minus: () => ubahBatas(pedalKini(), -1), NumpadSubtract: () => ubahBatas(pedalKini(), -1), Equal: () => ubahBatas(pedalKini(), 1), NumpadAdd: () => ubahBatas(pedalKini(), 1),
};
const getar = ms => { if (SET.getar && !KEN.papan) try { navigator.vibrate && navigator.vibrate(ms); } catch (e) { } };

function pedalKini() { const T = KEN.t, m = PM.k.sp.motor; return kopSendiri() && (T.kopling || T.setengah) ? 'kopling' : T.rem ? 'rem' : m && nyata() && T.spasi ? 'remDepan' : 'gas'; }       // pedal yang sedang ditekan, atau gas
function aturBatas(n, x) { // tandai juga pedalnya di panel supaya perubahannya terlihat
  if (n === 'kopling' && KEN.t.kopling) KEN.kopT = x; else { SET[BATAS[n]] = x; simpanNanti(); } KEN.ubah = n; KEN.ubahT = performance.now() + 1100; bunyi('klik');
}
function ubahBatas(n, arah) { // satu tingkat naik atau turun
  const kop = n === 'kopling' && KEN.t.kopling, D = kop ? [0, ...BAGIAN.map(q => q[0])] : BAGIAN.map(q => q[0]), x = kop ? KEN.kopT : SET[BATAS[n]], i = D.reduce((a, q, j) => Math.abs(q - x) < Math.abs(D[a] - x) ? j : a, 0), b = D[clamp(i + arah, 0, D.length - 1)]; if (b !== x) aturBatas(n, b);
}
let _simpanT = 0; const simpanNanti = () => { clearTimeout(_simpanT); _simpanT = setTimeout(simpan, 600); };

function lepasKendali() { // semua tombol dan pedal kembali ke posisi lepas
  KEN.t = {}; Object.assign(KEN.s, { gas: null, rem: null, remDepan: null, stir: null, dorong: 0, klakson: 0 }); PND.tombol = 0; PND.seret = null;
}
function keadaanAwal(jenis, siap = true) { // keadaan tombol saat sesi dimulai; siap = perlengkapan sudah lengkap
  const m = SPEK[jenis].motor; lepasKendali(); KEN.s.kopling = null; Object.assign(KEN, { gas: 0, rem: 0, remDepan: 0, kopling: 0, stir: 0, stirP: 0, stirB: 0, mundur: 0, tahan: 0, awal: 1, tGigi: 0, bantu: null, kopT: 1 }); resetBantu();
  PM.s = { kontak: true, lampu: m ? 1 : 0, jauh: 0, sein: 0, hazard: 0, sabuk: siap ? 1 : 0, standar: m && !siap ? 1 : 0, remTangan: !m, klakson: 0, remNyala: 0, seinT: 0, putar: 0, yaw0: null, lurus: 0 };
  Object.assign(PM.inp, { gas: 0, rem: 0, remDepan: 0, kopling: 0, stir: 0, standar: !!PM.s.standar, remTangan: !m, dorong: false, jaga: 0 });
}

const TANPA_GIGI = 'Motor matic tidak punya gigi. Cukup gas dan rem.';
const AKSI = {
  aksi() { const a = aksiSaran(); if (a) { getar(14); a.f(); } else if (!PM.k.hidup) AKSI.starter(); },
  starter() {
    const { k, s, inp } = PM; if (!k || k.jatuh > 0 || k.starter > 0) return;
    if (k.hidup) { if (Math.abs(k.u) > .6) return pesan('Berhenti dulu sebelum mematikan mesin.', 'kuning'); k.matikan(); return; }
    if (k.sp.motor && s.standar) inp.standar = true; if (nyata()) return k.nyalakan(inp);
    if (k.sp.trans === 'at' && !'PN'.includes(k.tuas)) k.tuas = Math.abs(k.u) < .8 ? 'P' : 'N'; k.nyalakan({ ...inp, rem: 1, kopling: 1 });       // rem dan kopling ditekan otomatis
  },
  gigiNaik() {
    const { k, inp } = PM, t = k.sp.trans, n = k.sp.gears ? k.sp.gears.length : 0; if (t === 'cvt') return pesan(TANPA_GIGI, 'kuning'); if (t === 'at') return AKSI.tuas(TUAS[Math.min(5, TUAS.indexOf(k.tuas) + 1)]);
    if (t === 'manual' && k.sp.motor && nyata()) return AKSI.gigiKe(k.gigi === 1 && Math.abs(k.u) < 1 && inp.gas < .05 ? 0 : k.gigi === 0 ? 2 : Math.min(n, k.gigi + 1), 1);       // netral ada di antara gigi 1 dan 2
    AKSI.gigiKe(Math.min(n, k.gigi + 1), 1);
  },
  gigiTurun() {
    const { k } = PM, t = k.sp.trans; if (t === 'cvt') return pesan(TANPA_GIGI, 'kuning'); if (t === 'at') return AKSI.tuas(TUAS[Math.max(0, TUAS.indexOf(k.tuas) - 1)]);
    if (t === 'bebek') return AKSI.gigiKe(Math.max(0, k.gigi - 1), 1); if (k.sp.motor) return AKSI.gigiKe(k.gigi === 0 ? 1 : Math.max(1, k.gigi - 1), 1); AKSI.gigiKe(Math.max(-1, k.gigi - 1), 1);
  },
  gigiKe(n, urut) {
    const { k } = PM, sp = k.sp, t = sp.trans; if (t === 'cvt') return pesan(TANPA_GIGI, 'kuning'); if (t === 'at') return n === -1 ? AKSI.tuas('R') : n === 0 ? AKSI.tuas('N') : n === 1 ? AKSI.tuas('D') : n === 2 ? AKSI.tuas('2') : n === 3 ? AKSI.tuas('L') : 0; if (n > sp.gears.length || n < 0 && sp.motor) return;
    if (sp.motor && !urut && Math.abs(n - k.gigi) > 1 && !(k.gigi <= 1 && n <= 2)) n = k.gigi + Math.sign(n - k.gigi);       // gigi motor berurutan
    if (n !== k.gigi) pindahkan(n);
  },
  tuas(t) { PM.k.pindahTuas(t, nyata() ? PM.inp : { ...PM.inp, rem: 1 }); },
  mundur() {
    const { k } = PM, m = k.sp.motor; if (m && !mudah()) return; if (!mudah()) return AKSI.gigiKe(-1); if (Math.abs(k.u) > 1.2) return pesan('Berhenti dulu sebelum mundur.', 'kuning');       // motor didorong selama tombolnya ditahan
    KEN.mundur = KEN.mundur ? 0 : 1; bunyi('klik'); if (!m) { if (k.sp.trans === 'at') k.pindahTuas(KEN.mundur ? 'R' : 'D', { ...PM.inp, rem: 1 }); else pindahkan(KEN.mundur ? -1 : 1); }
    pesan(!KEN.mundur ? 'Maju lagi.' : m ? 'Mundur. Tekan gas untuk mendorong motor dengan kaki.' : 'Mundur. Tekan gas pelan.');
  },
  sein(d) { const s = PM.s; s.sein = s.sein === d ? 0 : d; s.hazard = 0; s.seinT = 0; s.putar = 0; s.yaw0 = null; s.lurus = 0; getar(10); },
  hazard() { const s = PM.s; s.hazard = s.hazard ? 0 : 1; s.sein = 0; },
  lampu() { const s = PM.s; s.lampu = s.lampu ? 0 : 1; if (!s.lampu) s.jauh = 0; bunyi('klik'); },
  jauh() { const s = PM.s; s.lampu = 1; s.jauh = s.jauh ? 0 : 1; bunyi('klik'); },
  lampuPutar() { const s = PM.s; if (!s.lampu) AKSI.lampu(); else if (!s.jauh) AKSI.jauh(); else { s.jauh = 0; if (!PM.k.sp.motor) s.lampu = 0; } pesan(!s.lampu ? 'Lampu mati.' : s.jauh ? 'Lampu jauh.' : 'Lampu dekat.'); },
  kamera() { KAMERA.mode = (KAMERA.mode + 1) % 3; resetPandang(); pesan('Kamera ' + ['dari mata pengemudi', 'dari belakang', 'dari atas'][KAMERA.mode] + '.'); },
  sabuk() { const { k, s } = PM; if (k.sp.motor && s.sabuk && Math.abs(k.u) > 1) return pesan('Jangan melepas helm saat berkendara.', 'kuning'); s.sabuk = s.sabuk ? 0 : 1; bunyi('sabuk'); if (!s.sabuk) pesan(k.sp.motor ? 'Helm dilepas.' : 'Sabuk pengaman dilepas.', 'kuning'); },
  standar() { const { k, s } = PM; if (!k.sp.motor) return AKSI.remTangan(); if (Math.abs(k.u) > .4) return pesan('Berhenti dulu sebelum menurunkan standar.', 'kuning'); s.standar = s.standar ? 0 : 1; bunyi('standar'); if (s.standar && k.hidup) { k.matikan(); pesan('Standar samping turun. Mesin mati otomatis.', 'kuning'); } },
  remTangan() { const s = PM.s; if (PM.k.sp.motor) return; s.remTangan = !s.remTangan; bunyi('remTangan', s.remTangan ? 1 : 0); },
  keJalan() { if (typeof kembaliKeJalan === 'function') kembaliKeJalan(); },
};
function pindahkan(n) { // pindah gigi; siapa yang menekan kopling tergantung tingkat bantuannya
  const { k, inp } = PM; if (SET.tingkat === 'semi' && k.sp.trans === 'manual' && inp.kopling < .62 && k.gigi !== 0 && n !== 0 && Math.abs(k.u) > 2.2) { KEN.bantu = { ke: n, sudah: false }; return true; }
  if (k.sp.trans === 'bebek' || nyata()) return k.pindahGigi(n, inp); if (!k.pindahGigi(n, { ...inp, kopling: 1 })) return false; k.putus = .2; return true;
}

// ── Satu tombol untuk langkah berikutnya (Enter, atau tombol kuning di layar) ──
function aksiSaran() {
  const { k, s } = PM; if (!k || k.jatuh > 0 || k.starter > 0 || SESI.selesai) return null;
  const m = k.sp.motor, t = k.sp.trans, L = SESI.langkah[SESI.i], id = L && L.id || '', K = L && L.k || [], diam = Math.abs(k.u) < .5, sendiri = !mudah() || L && L.ajar, bg = k.sp.gears && t !== 'at', A = (t, i, f) => ({ t, i, f }), kop = kopSendiri(), lepas = kop && KEN.kopling < .62;
  if (id === 'matikan') { // berhenti selesai: netral atau P, rem tangan, mesin, standar
    if (!diam) return null; if (t === 'at' && k.tuas !== 'P') return A('Tuas ke P', 'parkir', () => { KEN.mundur = 0; AKSI.tuas('P'); }); if (bg && k.gigi) return lepas ? null : A('Pindah ke netral', 'netral', () => AKSI.gigiKe(0, 1));
    if (!m && !s.remTangan) return A('Tarik rem tangan', 'remTangan', AKSI.remTangan); if (k.hidup) return A('Matikan mesin', 'starter', AKSI.starter); if (m && !s.standar) return A('Turunkan standar', 'standar', AKSI.standar); return null;
  }
  if (!s.sabuk) return A(m ? 'Pakai helm' : 'Pasang sabuk', m ? 'helm' : 'sabuk', AKSI.sabuk); if (id === 'spion') return null;
  if (m && s.standar) return A('Naikkan standar', 'standar', AKSI.standar); if (!k.hidup) return kop && k.gigi && lepas ? null : !nyata() || !bg || !k.gigi || kop ? A('Nyalakan mesin', 'starter', AKSI.starter) : A('Pindah ke netral', 'netral', () => AKSI.gigiKe(0, 1));
  if (!s.lampu && (K.includes('lampu') || perluLampu())) return A('Nyalakan lampu', 'lampu', AKSI.lampu);
  const mdr = K.includes('mundur'); if (sendiri && diam) { // langkah yang memakai gigi mundur: R bukan kesalahan
    if (t === 'at' && (mdr ? 'PN' : 'PNR').includes(k.tuas)) return A('Tuas ke D', 'maju', () => AKSI.tuas('D'));
    if (bg && (mdr ? k.gigi === 0 : k.gigi < 1)) return lepas ? null : A('Masuk gigi 1', 'tambah', () => AKSI.gigiKe(1, 1));
  }
  if (id === 'tahan') return !m && !s.remTangan && diam ? A('Tarik rem tangan', 'remTangan', AKSI.remTangan) : null;
  if (sendiri && s.remTangan) return A('Lepas rem tangan', 'remTangan', AKSI.remTangan);
  if (KTU.gasT > 4 && diam && !KEN.rem && !BTU.buntu && !BTU.tunggu && !BTU.celah && KEN.kopling < .3) return A('Kembali ke jalan', 'kembali', AKSI.keJalan); return null;
}

// ── Bantuan jalur, tikungan, dan belokan ─────────────────────────────────
// Mudah: kendaraan menjaga lajurnya, melambat sebelum tikungan, dan mengikuti belokan yang dipilih lewat sein.
// Sedang: setir hanya diluruskan mengikuti jalan. Realistis: tanpa bantuan. Setir pemain selalu didahulukan.
const BTU = { e: null, a: 0, kr: 0, kr0: 99, diam: 9, S: null, L0: null, L: null, K: null, vT: 99, buntu: false, lawan: 0, lepas: 0, G: null, tunggu: false, celah: false, sabar: 0, pelan: 0, ekor: null };
const _b1 = {}, _b2 = {};
function resetBantu() { Object.assign(BTU, { e: null, a: 0, kr: 0, kr0: 99, diam: 9, S: null, L0: null, L: null, K: null, vT: 99, buntu: false, lawan: 0, lepas: 0, G: null, tunggu: false, celah: false, sabar: 0, pelan: 0, ekor: null }); }
function jalurBelok(S, L0, L, p) { // lengkung dari titik p {x,z,dx,dz} ke lajur ruas tujuan; b = -1 kiri, 1 kanan, 0 lurus
  const b = belokKe(S, L0, L), e = L.e, a = L.ujung ? -1 : 1, s = a > 0 ? e.trim0 : e.L - e.trim1, off = -a * (e.lajur.length > 1 && b > 0 ? e.lajur[1] : e.lajur[0]), q = titik(e, s, off, {}), K = []; let d = 0;
  const tambah = (x, z) => { const n = K.length; if (n) d += Math.hypot(x - K[n - 1].x, z - K[n - 1].z); K.push({ x, z, d }); }, D = Math.hypot(q.x - p.x, q.z - p.z) * (b ? .52 : .33), B = [p.x + p.dx * D, p.z + p.dz * D], C = [q.x - q.tx * a * D, q.z - q.tz * a * D];
  for (let j = 0; j <= 14; j++) { const t = j / 14, u = 1 - t; tambah(u * u * u * p.x + 3 * u * u * t * B[0] + 3 * u * t * t * C[0] + t * t * t * q.x, u * u * u * p.z + 3 * u * u * t * B[1] + 3 * u * t * t * C[1] + t * t * t * q.z); }
  for (let j = 1; j < 6; j++) { const r = titik(e, s + a * j * 3, off, _b2); tambah(r.x, r.z); } K.b = b; K.kr = -off * a; return K;
}
function ikutJalur(K, k, v) { // laju putar untuk mengejar titik di depan pada jalur
  let b = 1e9, i = 0; K.forEach((q, n) => { const d = Math.hypot(q.x - k.x, q.z - k.z); if (d < b) { b = d; i = n; } }); if (b > 7) return null; const j0 = K[i].d + clamp(v * .8 + 2.2, 3, 9); while (i < K.length - 1 && K[i].d < j0) i++;
  const dx = K[i].x - k.x, dz = K[i].z - k.z, al = wrapPi(yawKe(dx, dz) - k.yaw); return Math.abs(al) > 1.9 ? null : 2 * Math.sin(al) / Math.max(1.5, Math.hypot(dx, dz)) * v;
}
function pilihCabang(S, L0, sein) { // cabang simpang menurut sein; tanpa sein berarti lurus
  const C = S.lengan.filter(L => L !== L0), n = SESI.rute ? SESI.rute.seg[SESI.rute.i + 1] : null, c = C.filter(L => belokKe(S, L0, L) === sein); return n && c.find(L => L.e === n.e) || c[0] || (sein ? C.find(L => belokKe(S, L0, L) === 0) : null) || null;
}
function bantuSetir(dt) {
  const { k, s } = PM, P = LALIN.pem, B = BTU, md = mudah(), m = k.sp.motor, v = Math.abs(k.u); B.vT = 99; B.buntu = B.tunggu = B.celah = false; if (Math.abs(KEN.stirP) > .06) B.diam = 0; else B.diam += dt;
  B.ekor = P && !nyata() ? lambatDiDepan(P) : null; B.pelan = B.ekor ? B.pelan + dt : 0;
  if (nyata() || !P || k.jatuh > 0 || KEN.mundur || k.u < -.1 || k.tuas === 'R' || k.gigi < 0) { B.e = B.K = B.L = null; return KEN.stirB = 0; }
  const e = P.e, alat = (KEN.gas > .62 ? 3.3 : 2.5) * clamp((k.muJalan || .92) / .8, .35, 1), akhir = SESI.langkah[SESI.i] && SESI.langkah[SESI.i].id === 'menepi'; let rr = null;
  const gb = md && diGerbang(P); if (gb && PANDU.jl && PANDU.jl.length > 2) B.G = PANDU.jl; else if (B.G && !(md && e === NET.merdekaBarat && -P.off > e.lajur[0] + .4)) B.G = null;        // jalur keluar gerbang diikuti sampai benar-benar masuk lajur kiri
  if (B.G && (rr = ikutJalur(B.G, k, v)) !== null) {
    B.vT = 4.2; B.e = B.S = B.L = B.K = null; const d = -(NET.merdekaBarat.half + P.L / 2 + .3) - P.z;       // d = jarak bemper depan ke tepi jalan raya
    if (d > -.7 && d < 14 && !gerbangKosong(P)) { B.tunggu = d < 1.5; if (B.tunggu && v < 1) B.sabar += dt; B.vT = Math.min(B.vT, Math.sqrt(3 * Math.max(0, d - .1))); } else if (d > 14) B.sabar = 0;
  } else if (e && Math.abs(P.dot) > .3) {
    const a = P.arah, kr = -P.off * a, sisa = (ujungS(e, a) - P.s) * a, tepi = e.half - P.W / 2 - .2, satu = e.lajur.length === 1;       // kr = jarak ke kiri dari garis tengah
    if (B.e !== e || B.a !== a) { B.kr = B.K && B.L && B.L.e === e ? B.K.kr : clamp(kr, -tepi, tepi); B.e = e; B.a = a; B.S = B.L0 = B.L = B.K = null; B.lawan = B.lepas = 0; }
    const q = titik(e, P.s + a * clamp(v * .42, .8, 6), 0, _b1), yJ = yawKe(q.tx * a, q.tz * a), kk = q.k * a, vs = Math.sin(wrapPi(k.yaw - yJ)) * k.u, M = LALIN.darurat, jM = M && M.e === e && M.arah === a && !satu ? (P.s - M.s) * a : -99, dar = jM > -6 && jM < 60 && kr > e.lajur[1] + .8;       // dar = ambulans mendekat dari belakang
    if (B.diam < .15) B.kr = clamp(kr + vs * .3, -tepi, tepi);
    else if (md && B.diam > .6) { // kembali halus ke tengah lajur, pindah lajur dengan sein, atau menepi
      let c = kr > -.2 ? e.lajur.reduce((x, y) => Math.abs(y - B.kr) < Math.abs(x - B.kr) ? y : x) : null, r = .5; const kiri = e.lajur[e.lajur.length - 1]; if (c === null) { B.lawan += dt; if (B.lawan > 2.6 || B.lepas) { c = kiri; r = 1; } } else B.lawan = 0; if (B.lepas) { r = 1.7; if (kr > kiri - .5) B.lepas = 0; } // lepas = baru melewati penghalang, langsung kembali ke lajur sendiri
      if (s.sein && !satu && kr > 0) { c = s.sein < 0 ? e.lajur[0] : e.lajur[1]; r = 1.25; } if (s.sein < 0 && (sisa > 52 || akhir) && (satu || kr > e.lajur[0] - .9) && v < 8.5) { c = tepi - .12; r = akhir ? 1.2 : .9; }
      if (dar) { c = tepi - .15; r = 1.4; } // ikut menepi ke kiri sampai ambulansnya lewat
      const hal = satu ? HALANG.find(H => { const d = (H.s - P.s) * a; return H.e === e && H.sisi === -a && d > -H.w - P.L / 2 - 1 && (H.bendera ? H.buka === a && d < H.henti + 4 || d < H.w0 + 12 : d < H.w + P.L / 2 + 1 && kr < e.half - H.lebar - P.W / 2 + .3); }) : null;        // sudah di samping penghalang atau dipersilakan petugas: ikuti sisi yang terbuka
      if (hal) B.lepas = 1;
      const l = hal ? Math.max(e.half - hal.lebar - P.W / 2 - .5, P.W / 2 + .25 - e.half) : s.sein > 0 && satu && sisa > 40 ? lewatiKr(P, e, a, v) : null; if (l !== null) { if (!adaMenyusul(P, -l * a)) B.kr = toward(B.kr, l, 1.5 * dt); } else if (c !== null && sampingKosong(P, k, -c * a)) B.kr = toward(B.kr, c, r * dt);
    }
    if (akhir) { B.S = B.L = B.K = null; B.vT = Math.min(B.vT, Math.sqrt(3 * Math.max(0, sisa - 2))); }
    else if (sisa < 46) { // simpang di depan: siapkan jalurnya
      const S = NET.simpang[a > 0 ? e.b : e.a], L0 = lengan(e, a), L = pilihCabang(S, L0, s.sein);
      if (B.S !== S || B.L !== L || Math.abs(B.kr0 - B.kr) > .35) { B.S = S; B.L0 = L0; B.L = L; B.kr0 = B.kr; B.K = null; if (L) { const p = titik(e, ujungS(e, a), -B.kr * a, {}); p.dx = p.tx * a; p.dz = p.tz * a; B.K = jalurBelok(S, L0, L, p); } }
      if (B.K && B.K.b) B.vT = Math.min(B.vT, Math.sqrt((m ? 26 : B.K.b < 0 ? 17 : 23) + 3 * Math.max(0, sisa - 3))); if (!L) { B.buntu = sisa < 42; B.vT = Math.min(B.vT, Math.sqrt(3 * Math.max(0, sisa - 1))); }
    } else B.S = B.L = B.K = null;
    if (md && !satu && !akhir && s.sein && kr > 0 && sisa < 62) { const c = -a * e.lajur[s.sein < 0 ? 0 : 1], L0 = lengan(e, a); if (Math.abs(P.off - c) > .9 && (dar && s.sein > 0 || !sampingKosong(P, k, c))) { B.celah = true; B.vT = Math.min(B.vT, Math.sqrt(3 * Math.max(0, sisa + L0.trim - L0.henti - P.L / 2 - 8))); } }        // lajur yang dituju sein masih terisi: tunggu celahnya sebelum simpang, jangan berbelok memotong
    for (const d of [5, 11, 18, 27, 38]) { const c = Math.abs(titik(e, P.s + a * d, 0, _b2).k); if (c > .006) B.vT = Math.min(B.vT, Math.sqrt(alat / c + 3 * Math.max(0, d - 6))); }
    if (KEN.gas < .62) for (const L of NET.licin) if (L.e === e && Math.abs(L.off + kr * a) < L.hw + .4) { const d = (L.s - P.s) * a - L.w; if (d > -2 * L.w && d < 45) B.vT = Math.min(B.vT, Math.sqrt((L.jenis === 'oli' ? 30 : 46) + 3 * Math.max(0, d - 3))); }        // gas setengah ikut melambat sebelum bagian licin
    if (md) for (const H of HALANG) if (H.bendera && H.e === e) { const d = (H.s - P.s) * a; if (d < H.w + 45 && d > (B.lepas ? -H.henti - 8 : -H.w)) B.vT = Math.min(B.vT, Math.sqrt((KEN.gas < .62 ? 34 : 60) + 3 * Math.max(0, d - H.w - 3))); } // pelan di antara pekerja jalan
    const beda = wrapPi(yJ - k.yaw); if (Math.abs(beda) < 1.15) rr = wrapPi(beda + (md ? clamp(Math.atan((B.kr - kr) * 1.2 / (v * .7 + 1.8)), -.32, .32) : 0)) * (md ? 2.5 : 1.7) - kk * v * (md ? 1 : .6);
  } else if (md && P.simpang) {
    if (B.S !== P.simpang) { B.S = P.simpang; B.L = B.K = null; B.L0 = B.S.lengan.find(L => L.e === B.e) || null; }
    const L = !B.L0 ? null : B.L && B.K && B.K.b && !s.sein ? B.L : pilihCabang(B.S, B.L0, s.sein); if (L && (L !== B.L || !B.K || B.diam < .1)) { B.L = L; B.K = jalurBelok(B.S, B.L0, L, { x: k.x, z: k.z, dx: -Math.sin(k.yaw), dz: -Math.cos(k.yaw) }); }
    if (B.K) { rr = ikutJalur(B.K, k, v); if (B.K.b) B.vT = m ? 5.1 : B.K.b < 0 ? 4.1 : 4.8; }
  }
  const tj = rr === null || v < .3 ? 0 : k.stirUntuk(rr, true) * (1 - smooth(.05, .32, Math.abs(KEN.stirP))) * (md ? 1 : .6); return KEN.stirB = damp(KEN.stirB, tj, 14, dt);
}
function lewatiKr(P, e, a, v) { // sein kanan di belakang penghalang: jarak ke garis tengah yang perlu diambil, atau null bila belum aman
  let l = null, ujung = 0, gerak = 0, antre = 0; const kolom = A => !A.mogok && !A.tepi && LALIN.ag.some(B => B !== A && B.e === e && B.arah === a && !B.jalur && (B.s - A.s) * a > 0 && (B.s - A.s) * a < (A.L + B.L) / 2 + 8), cek = (d, p, kr) => { if (d > -p - 2.5 && d < p + 30) { l = l === null ? kr : Math.min(l, kr); ujung = Math.max(ujung, d + p); } };
  for (const H of HALANG) if (H.e === e && H.sisi === -a) cek((H.s - P.s) * a, H.w, e.half - H.lebar - P.W / 2 - .5);
  const lH = l, uH = ujung; for (const A of LALIN.ag) if (A.e === e && A.arah === a && !A.jalur && A.v < Math.max(3.2, v - 1)) { const kr = -A.off * a; if (kr < -.4) continue; const d = (A.s - P.s) * a; if (d > -2 && d < 30) { if (A.macetZ || kolom(A)) antre = 1; if (A.v > .4 && !A.J.pelan) gerak = 1; } cek(d, (A.L + P.L) / 2, kr - (A.W + P.W) / 2 - (A.J.pelan ? .5 : .75)); }        // antrean tidak untuk disalip
  if (antre) { l = lH; ujung = uH; gerak = 0; } if (l === null) return null; const T = (ujung + 9) / Math.max(v, 3.5), sdh = -P.off * a < l + .8; if (gerak && !sdh) for (let d = 0; d < ujung + 26; d += 8) if (Math.abs(titik(e, P.s + a * d, 0, _b2).k) > .016) return null; // jangan menyalip di tikungan
  if (!sdh && LALIN.ag.some(A => A.e === e && A.arah === -a && (A.s - P.s) * a > -3 && (A.s - P.s) * a < ujung + 8 + A.v * T)) return null; return Math.max(l, P.W / 2 + .25 - e.half);
}
function perluRem() { // saatnya mengerem untuk sesuatu di depan; pedal remnya menyala kuning
  const { k } = PM, P = LALIN.pem, e = P.e, a = P.arah, v = k.u; if (v < 1.4 || nyata() || SESI.mode === 'ujian' || KEN.rem > .3) return false; let d = 1e9;
  if (e) {
    for (const A of LALIN.ag) if (A.e === e && !A.jalur && Math.abs(A.off - P.off) < (A.W + P.W) / 2 + .1) { const q = (A.s - P.s) * a - (A.L + P.L) / 2, r = v - A.v * A.arah * a; if (q > -1 && r > .8) d = Math.min(d, q * v / r); }
    for (const H of HALANG) if (H.bendera && H.e === e && H.buka !== a) { const q = jarakHenti(H, P, a); if (q > -.4) d = Math.min(d, q); }
    for (const H of HALANG) if (H.e === e && H.sisi === -a && -P.off * a > e.half - H.lebar - P.W / 2) { const q = (H.s - P.s) * a - H.w - P.L / 2; if (q > -1) d = Math.min(d, q); }
    const S0 = NET.simpang[a > 0 ? e.b : e.a]; if (S0.lampu) { const L0 = lengan(e, a), q = (ujungS(e, a) - P.s) * a + L0.trim - L0.henti - P.L / 2; if (q > -.4 && lampuMerah(S0.lengan.indexOf(L0), S0)[0] !== 'hijau') d = Math.min(d, q); } if (NET.rel[e.id]) { const q = (NET.rel[e.id] - P.s) * a - P.L / 2 - 5; if (q > -.5 && relTutup(e)) d = Math.min(d, q); }
  }
  const s = Math.sin(k.yaw), c = Math.cos(k.yaw); for (const A of LALIN.ag) if ((A.jalur || A.e !== e) && Math.abs(A.x - k.x) < 30 && Math.abs(A.z - k.z) < 30) { // di simpang: kendaraan yang akan berada di jalur kita
    const x = A.x - k.x, z = A.z - k.z, f = -x * s - z * c, w = A.yaw - k.yaw, sw = Math.abs(Math.sin(w)), cw = Math.abs(Math.cos(w)), q = f - (cw * A.L + sw * A.W) / 2 - k.sp.hz; if (f < 0 || q > 26) continue; const r = v - A.v * Math.cos(w); if (r < .8) continue;
    const t = clamp(q / r, 0, 2.5), g = x * c - z * s - Math.sin(w) * A.v * t + k.rr * f * f / (2 * Math.max(v, 2)); if (Math.abs(g) < (sw * A.L + cw * A.W + P.W) / 2 + .15) d = Math.min(d, Math.max(0, q) * v / r);
  }
  for (const o of LALIN.gerak) if (!o.hantu && !o.kecil && Math.abs(o.x - k.x) < 34 && Math.abs(o.z - k.z) < 34) { const x = o.x - k.x, z = o.z - k.z, f = -x * s - z * c; if (f > 0 && Math.abs(x * c - z * s - k.rr * f * f / (2 * Math.max(v, 2)) * -1) < P.W / 2 + (o.r || .3) + .45) d = Math.min(d, f - k.sp.hz - .6); }
  return d < v * 1.05 + v * v / 5.6 + 1.2;
}
function gerbangKosong(P) { // lajur kiri jalan raya cukup kosong untuk keluar dari gerbang? setelah lama menunggu cukup tidak ada yang tepat di depan
  const e = NET.merdekaBarat, s = proyeksi(P.x, P.z, 3, _b2).s + 3, t = BTU.sabar > 12 ? .8 : 3.6; return !LALIN.ag.some(A => { if (A.e !== e || A.arah < 0 || Math.max(-A.off, -(A.offT ?? A.off)) < 3.9) return false; const d = s - A.s; return d > -5 - A.L / 2 && d < A.L / 2 + 5 + A.v * t; });
}
function lambatDiDepan(P) { // sedang mengekor gerobak atau becak yang boleh dilewati?
  const e = P.e, a = P.arah; if (!e || e.lajur.length > 1 || P.v > 3.2 || P.lepas || (ujungS(e, a) - P.s) * a < 45) return null; return LALIN.ag.find(A => { if (!A.J.pelan || A.e !== e || A.arah !== a || A.jalur || A.macetZ) return false; const d = (A.s - P.s) * a - (A.L + P.L) / 2; return d > -.5 && d < 9 && Math.abs(A.off - P.off) < (A.W + P.W) / 2 + .3; }) || null;
}
function adaMenyusul(P, off) { // kendaraan searah yang sedang lewat di sisi yang akan dituju
  const g = Math.sign(off - P.off); return LALIN.ag.some(A => { if (A.e !== P.e || A.jalur || A.arah !== P.arah || (A.off - P.off) * g < .35 || Math.abs(A.off - P.off) > (A.W + P.W) / 2 + 1) return false; const d = (A.s - P.s) * P.arah, l = (A.L + P.L) / 2; return d < l + .3 && d > -l - .5 - Math.max(0, A.v - P.v) * 1.4; });
}
function sampingKosong(P, k, off) { // aman bergeser sampai off? tidak ada kendaraan di samping atau halangan di depan
  if (Math.abs(off - P.off) < .5) return true; const lo = Math.min(P.off, off) - P.W / 2 - .3, hi = Math.max(P.off, off) + P.W / 2 + .3;
  for (const H of HALANG) if (H.e === P.e && H.sisi === -P.arah) { const d = (H.s - P.s) * P.arah; if (d > -H.w - 5 && d < H.w + 22 && off * -P.arah > P.e.half - H.lebar - P.W / 2 - .3) return false; }
  for (const A of LALIN.ag) if (A.e === P.e && !A.jalur) {
    const d = (A.s - P.s) * P.arah, l = (A.L + P.L) / 2, sisi = (A.off - P.off) * Math.sign(off - P.off), dekat = Math.max(0, P.v - (A.arah === P.arah ? A.v : -A.v)) * 1.8;
    if (sisi < .1) { const perlu = (A.W + P.W) / 2 + .15 + sisi; if (A.arah === P.arah && perlu > 0 && d > 0 && d < l + Math.min(5, perlu * 3 + .6) + dekat) return false; continue; }        // bukan di sisi yang dituju: menjauh darinya selalu boleh, kecuali terlalu mepet di belakang kendaraan searah
    if (A.off + A.W / 2 > lo && A.off - A.W / 2 < hi && d > -l - 3 - Math.max(0, A.v - P.v) * 2 && d < l + 5 + dekat) return false;
  }
  for (const o of LALIN.gerak) if (!o.hantu && !o.kecil && Math.hypot(o.x - k.x, o.z - k.z) < 16) { const q = proyeksi(o.x, o.z, 1, _b2); if (q && q.e === P.e && q.off > lo - .3 && q.off < hi + .3 && (q.s - P.s) * P.arah > -2) return false; }
  return true;
}

// ── Bantuan gas, rem, dan gigi di tingkat Mudah ──
function siapkanOto(g, dt) { // perlengkapan jalan disiapkan saat gas ditekan; gigi mengikuti laju
  const { k, s, inp } = PM, sp = k.sp, t = sp.trans, L = SESI.langkah[SESI.i], v = Math.abs(k.u); if (k.jatuh > 0) return;
  if (g > .05 && !(L && L.ajar)) {
    if (!k.hidup) { if (k.starter <= 0) { s.standar = 0; inp.standar = false; if (sp.gears && t !== 'at' && v < .5) k.gigi = 0; AKSI.starter(); } return; }
    s.standar = 0; if (s.remTangan) { s.remTangan = false; bunyi('remTangan', 0); }
    if (t === 'at') { if (v < 1 && (KEN.mundur ? k.tuas !== 'R' : 'PNR'.includes(k.tuas))) k.pindahTuas(KEN.mundur ? 'R' : 'D', { ...inp, rem: 1 }); } else if (sp.gears && v < 1.2) { const n = KEN.mundur && !sp.motor ? -1 : 1; if (n < 0 ? k.gigi !== -1 : k.gigi < 1) pindahkan(n); }
  }
  if (!sp.gears || t === 'at' || k.gigi < 1 || !k.hidup) return; KEN.tGigi += dt; if (KEN.tGigi < (KEN.rem > .1 ? .3 : .65)) return;
  const n = k.gigi, rd = i => v / sp.r * sp.gears[i - 1] * sp.fin * RPM / sp.red, tj = Math.max(0, Math.sin(k.lereng || 0)), naik = Math.min(.9, lerp(.42, .86, smooth(.45, 1, g)) + tj * 1.7), turun = lerp(.24, .36, smooth(.45, 1, g)) + tj * .8;
  if (n < sp.gears.length && rd(n) > naik && rd(n + 1) > turun * 1.12) { pindahkan(n + 1); KEN.tGigi = 0; } else if (n > 1 && rd(n) < turun && rd(n - 1) < .8) { pindahkan(v < 1.5 ? 1 : n - 1); KEN.tGigi = 0; }
}
function aturLaju(v) { // gas setengah = laju santai sesuai batas jalan; laju diturunkan sebelum tikungan
  const { k, inp } = PM, P = LALIN.pem, g = KEN.gas, L = SESI.langkah[SESI.i], penuh = g > .62, tj = Math.max(0, Math.sin(k.lereng || 0) * (KEN.mundur ? -1 : 1));
  const batas = KEN.mundur ? penuh ? 3.4 : 1.7 : L && L.v ? L.v / 3.6 + (penuh ? 3 : .4) : penuh ? 99 : P.e ? P.e.limit / 3.6 - .6 : P.jenis === 'lapangan' ? 6 : 5.5, vT = Math.min(batas, BTU.vT);
  if ((BTU.tunggu || BTU.celah) && BTU.vT < .6 && v < 1.2) { inp.gas = 0; inp.rem = Math.max(inp.rem, .35); if (k.sp.motor) inp.remDepan = Math.max(inp.remDepan, .2); return; }       // memberi jalan di mulut gerbang atau menunggu celah
  if (KEN.rem > .1) inp.gas = 0; if (g > .02 && inp.gas) { const q = (vT - v) * .42 + .1 + tj * 3; inp.gas = clamp(q, 0, penuh ? 1 : Math.max(lerp(.30, g, smooth(0, 2.2, v)), clamp(tj * 6.5) * smooth(7, 3.5, v))); }
  if (v > BTU.vT + .5 && !KEN.mundur) { const r = clamp((v - BTU.vT - .5) * .17 + .04, 0, .5); inp.gas = 0; inp.rem = Math.max(inp.rem, r); if (k.sp.motor) inp.remDepan = Math.max(inp.remDepan, r * .7); } else if (g < .02 && v > .3) inp.rem = Math.max(inp.rem, .06);
}
function aturSein(dt) { // sein mati sendiri setelah berbelok atau selesai pindah lajur
  const { k, s } = PM, P = LALIN.pem, L = SESI.langkah[SESI.i]; if (!s.sein) return; s.seinT += dt; s.putar += wrapPi(k.yaw - (s.yaw0 ?? k.yaw)) * -s.sein; s.yaw0 = k.yaw; if (nyata() && k.sp.motor) return;
  s.lurus = Math.abs(KEN.stir) < .16 && Math.abs(k.u) > 1 ? s.lurus + dt : 0; if (s.putar > .8 && s.lurus > .3) return void (s.sein = 0); if (!P || !P.e || P.v < 3 || L && L.id === 'menepi') return;
  const sisa = (ujungS(P.e, P.arah) - P.s) * P.arah; if (s.seinT > 6 && s.lurus > 1.2 && sisa > 110 && !(P.e.lajur.length > 1 && Math.abs(-P.off * P.arah - P.e.lajur[s.sein < 0 ? 0 : 1]) > .5)) s.sein = 0;
}

// ── Tombol dan sentuhan menjadi setir, pedal, dan tuas ──
function perbaruiKendali(dt) {
  const { k, s, inp } = PM, sp = k.sp, m = sp.motor, T = KEN.t, S = KEN.s, v = Math.abs(k.u), manual = sp.trans === 'manual', oto = !nyata(), md = mudah(); bacaGamepad(); if (!T.kopling) KEN.kopT = 1;
  // setir: sentuhan diikuti langsung, tombol memutar cepat dan kembali lurus saat dilepas
  const tj = clamp((T.kanan ? 1 : 0) - (T.kiri ? 1 : 0), -1, 1); KEN.stirP = S.stir !== null ? damp(KEN.stirP, clamp(S.stir * SET.peka, -1, 1), 22, dt) : toward(KEN.stirP, tj, (tj === 0 ? 5.5 : tj * KEN.stirP < 0 ? 8 : lerp(3.4, 2.1, smooth(3, 15, v)) * SET.peka) * dt); KEN.stir = clamp(KEN.stirP + bantuSetir(dt), -1, 1);
  // kopling: cepat di luar titik gigit, pelan di dalamnya saat tombolnya dilepas
  if (!manual) KEN.kopling = 0; else if (oto) KEN.kopling = damp(KEN.kopling, k.putus > 0 || k.gigi && k.rpm() < sp.w0 ? 1 : 0, 14, dt);
  else {
    let q = KEN.kopling; const B = KEN.bantu, lepas = q > GIGIT[1] + .02 ? 6 : q > GIGIT[0] ? v > 3 ? 1.3 : .46 : 5;
    if (B) { if (!B.sudah) { q = toward(q, 1, 9 * dt); if (q > .8) { k.pindahGigi(B.ke, { ...inp, kopling: 1 }); B.sudah = true; } } else { q = toward(q, 0, (q < GIGIT[1] && q > GIGIT[0] ? 1.9 : 7) * dt); if (q <= 0 || T.kopling || S.kopling !== null) KEN.bantu = null; } }
    else if (S.kopling !== null) q = damp(q, S.kopling, 26, dt); else if (T.kopling) q = toward(q, KEN.kopT, (KEN.kopT < q ? 1.6 : 9) * dt); else if (T.setengah) q = toward(q, SET.batasKop, (q > GIGIT[1] || q < SET.batasKop ? 5 : 1.6) * dt); else q = toward(q, 0, lepas * dt); KEN.kopling = q;
  }
  // pedal: tombol menekan sampai tingkat yang dipilih, jari menentukan sendiri kedalamannya
  const remD = m && nyata(), gT = S.gas ?? (T.gas ? SET.batasGas : 0), rT = S.rem ?? (T.rem ? SET.batasRem : !remD && m && T.spasi ? 1 : 0), dT = !m ? 0 : remD ? S.remDepan ?? (T.spasi ? SET.batasRemD * .92 : 0) : rT * .8; if (md) siapkanOto(gT, dt);
  const bebas = sp.trans === 'manual' ? oto ? !k.gigi : KEN.kopling > GIGIT[1] - .02 || !k.gigi : sp.trans === 'bebek' ? !k.gigi : k.tuas === 'N' || k.tuas === 'P';        // mesin tidak terhubung ke roda: gas naik pelan supaya tidak langsung meraung
  const g = KEN.bantu && !KEN.bantu.sudah ? 0 : gT; KEN.gas = S.gas !== null ? damp(KEN.gas, g, 24, dt) : toward(KEN.gas, g, (g < KEN.gas ? 6 : bebas ? .55 : 2) * dt); if (KEN.gas < .004) KEN.gas = 0;
  KEN.rem = S.rem !== null ? damp(KEN.rem, rT, 28, dt) : toward(KEN.rem, rT, (rT < KEN.rem ? 7 : KEN.rem < .42 ? 3 : 1.3) * dt); if (KEN.rem < .004) KEN.rem = 0;
  KEN.remDepan = !m ? 0 : S.remDepan !== null || !remD && S.rem !== null ? damp(KEN.remDepan, dT, 28, dt) : toward(KEN.remDepan, dT, (dT < KEN.remDepan ? 7 : KEN.remDepan < .38 ? 2.4 : .8) * dt); if (KEN.remDepan < .004) KEN.remDepan = 0;
  const dorong = m && !!(T.dorong || S.dorong || KEN.mundur && KEN.gas > .05) && v < 1.3 && !s.standar; Object.assign(inp, { stir: KEN.stir, gas: KEN.gas, rem: KEN.rem, remDepan: KEN.remDepan, kopling: oto ? 0 : KEN.kopling, remTangan: !m && !!s.remTangan, standar: !!s.standar, oto, abs: oto, halus: oto, dorong });
  if (m && (KEN.mundur || dorong)) inp.gas = 0; if (s.standar && m) { inp.gas = 0; inp.rem = Math.max(inp.rem, .6); }
  inp.jaga = !oto || dorong ? 0 : md || KEN.gas > .05 ? KEN.mundur || k.tuas === 'R' || k.gigi < 0 ? -1 : 1 : 0; if (md) aturLaju(v);
  // Mudah: rem menahan sendiri setelah berhenti sampai gas ditekan
  if (md) { if (KEN.gas > .06 || dorong) KEN.tahan = 0; else if (v < .12) KEN.tahan = 1; else if (v > .5) KEN.tahan = 0; if (KEN.tahan) inp.rem = Math.max(inp.rem, .55); } else KEN.tahan = 0;
  if (KEN.awal) { if (v > .6 || dorong || nyata() && !m || kopSendiri() && k.gigi && KEN.kopling < .66 || KEN.gas > .05 && (sp.trans === 'cvt' || (sp.trans === 'at' ? !'PN'.includes(k.tuas) : k.gigi !== 0))) KEN.awal = 0; else inp.rem = Math.max(inp.rem, .55); }        // sebelum pertama kali jalan, kendaraan tidak melorot di tanjakan. Mobil di tingkat Realistis memakai rem tangannya sendiri
  s.klakson = T.klakson || S.klakson ? 1 : 0; s.remNyala = KEN.rem > .04 || KEN.remDepan > .04 || KEN.tahan || inp.rem > .12; PND.tombol = T.tbelakang ? 2 : T.tkiri ? -1 : T.tkanan ? 1 : KEN.padLihat || 0; aturSein(dt);
}

function pasangPapan() {
  const bit = c => c.endsWith('Right') || c.startsWith('Key') ? 2 : 1, nama = c => c === 'KeyR' && PM.k && PM.k.sp.motor && !mudah() ? 'dorong' : TOMBOL[c];
  addEventListener('keydown', e => {
    if (!PM.aktif || e.ctrlKey || e.metaKey || e.altKey) return; const c = e.code; if (c === 'Escape' || c === 'KeyP') { e.preventDefault(); return jedaSesi(true); }
    const n = nama(c); if (n || SEKALI[c]) e.preventDefault(); if (e.repeat) return; KEN.papan = true; if (n) { KEN.t[n] = (KEN.t[n] || 0) | bit(c); if (n === 'spasi' && !PM.k.sp.motor) AKSI.remTangan(); } else if (SEKALI[c]) SEKALI[c]();
  });
  addEventListener('keyup', e => { const c = e.code; for (const n of [TOMBOL[c], c === 'KeyR' ? 'dorong' : null]) if (n) KEN.t[n] = (KEN.t[n] || 0) & ~bit(c); }); addEventListener('blur', lepasKendali);
  addEventListener('wheel', e => { // roda tetikus: tingkat pedal yang sedang ditekan. Sambil menahan Shift, sebagian peramban mengirimnya sebagai gulir mendatar
    if (!PM.aktif || e.ctrlKey) return; const d = e.deltaY || e.deltaX, q = e.deltaMode ? d * 40 : d; if (!q) return; KEN.gulir = Math.sign(q) === Math.sign(KEN.gulir) ? KEN.gulir + q : q; if (Math.abs(KEN.gulir) < 40) return; ubahBatas(pedalKini(), KEN.gulir < 0 ? 1 : -1); KEN.gulir = 0;
  }, { passive: true });
}

// ── Gamepad: stik kiri setir, stik kanan menoleh, pelatuk kanan gas, pelatuk kiri rem ──
function bacaGamepad() {
  if (KEN.padMati) return; let g = null; try { for (const q of navigator.getGamepads ? navigator.getGamepads() : []) if (q && q.connected && q.mapping === 'standard') { g = q; break; } } catch (e) { KEN.padMati = 1; return; } const S = KEN.s, lepas = () => { KEN.pad = 0; KEN.padLihat = 0; S.asli = 0; S.gas = S.rem = S.stir = null; };
  if (!g) { if (KEN.pad) lepas(); return; } const n = i => g.buttons[i] ? g.buttons[i].value : 0, x = g.axes[0] || 0, sx = Math.abs(x) < .1 ? 0 : Math.sign(x) * Math.pow((Math.abs(x) - .1) / .9, 1.4), lx = g.axes[2] || 0, kini = performance.now();
  if (sx || Math.abs(lx) > .3 || g.buttons.some(b => b.pressed || b.value > .04)) KEN.pad = kini; if (!KEN.pad) return; if (kini - KEN.pad > 2500) return lepas();
  Object.assign(S, { asli: 1, stir: sx, gas: n(7) < .04 ? 0 : n(7), rem: n(6) < .04 ? 0 : n(6), klakson: n(10) || n(13) ? 1 : 0 }); KEN.padLihat = lx < -.45 ? -1 : lx > .45 ? 1 : 0; if (kopSendiri()) { const t = n(4) > .5; if (t !== !!KEN.padB.kop) { KEN.padB.kop = t; S.kopling = t ? 1 : null; } }
  const F = { 0: () => AKSI.aksi(), 1: () => AKSI.mundur(), 2: () => bergigi() && AKSI.gigiTurun(), 3: () => AKSI.kamera(), 4: () => mudah() && AKSI.sein(-1), 5: () => bergigi() ? AKSI.gigiNaik() : AKSI.sein(1), 8: () => AKSI.keJalan(), 9: () => jedaSesi(true), 12: () => AKSI.lampuPutar(), 14: () => AKSI.sein(-1), 15: () => AKSI.sein(1) }; for (const i in F) { const t = n(i) > .5; if (t && !KEN.padB[i]) F[i](); KEN.padB[i] = t; }
}

// ── Sentuhan ──
function tahan(el, turun, naik, geser) { // satu jari per tombol
  let id = null; const l = e => { if (e.pointerId !== id) return; id = null; el.classList.remove('tekan'); naik(e); };
  el.addEventListener('pointerdown', e => { if (id !== null) return; id = e.pointerId; try { el.setPointerCapture(id); } catch (_) { } if (e.pointerType !== 'mouse') KEN.papan = false; el.classList.add('tekan'); turun(e); e.preventDefault(); });
  el.addEventListener('pointermove', e => { if (e.pointerId === id && geser) geser(e); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(n, l); el.addEventListener('contextmenu', e => e.preventDefault());
}
const jepret = (x, j = .035) => { if (!SET.jepret) return x; const b = dekatBagian(x); return Math.abs(b - x) < j ? b : x; };       // berhenti pas di ¼, ⅓, ½, dan seterusnya bila jarinya sudah dekat
const PAD = { bawah: 26, atas: 14, kopA: 22, kopB: 40 };         // ruang nama di bawah pedal dan sisa di atasnya, sama dengan garis tingkat di gaya halaman
function pasangPedal(q) { // satu bidang untuk semua pedal: jari bisa bergeser dari gas ke rem tanpa diangkat, dan menekan kedua rem sekaligus di perbatasannya
  const kotak = q('pdl'), P = [['tsRem', 'rem'], ['tsRemD', 'remDepan'], ['tsGas', 'gas']].map(([id, n]) => ({ e: q(id), n })), J = new Map(), S = KEN.s;
  const pilih = x => { const A = P.filter(p => !p.e.hidden).map(p => ({ p, r: p.e.getBoundingClientRect() })), i = A.findIndex((a, i) => x < (i < A.length - 1 ? (a.r.right + A[i + 1].r.left) / 2 : 1e9)), a = A[i]; if (A.length === 3 && i < 2 && Math.abs(x - (A[0].r.right + A[1].r.left) / 2) < 9) return [A[0], A[1]]; return [a]; };
  const tekan = e => {
    const o = J.get(e.pointerId); if (!o) return; const A = pilih(e.clientX), r = A[0].r, x = jepret(clamp((r.bottom - PAD.bawah - e.clientY) / (r.height - PAD.bawah - PAD.atas), .08, 1)); for (const n of o.n) if (!A.some(a => a.p.n === n)) { S[n] = null; P.find(p => p.n === n).e.classList.remove('tekan'); }
    for (const a of A) { S[a.p.n] = x; a.p.e.classList.add('tekan'); } const b = BAGIAN.findIndex(z => Math.abs(z[0] - x) < .005), kunci = A[0].p.n + b; if (b >= 0 && kunci !== o.k) getar(b === 5 ? 16 : 8); o.k = kunci; o.n = A.map(a => a.p.n);
  };
  const lepas = e => { const o = J.get(e.pointerId); if (!o) return; J.delete(e.pointerId); for (const n of o.n) if (![...J.values()].some(z => z.n.includes(n))) { S[n] = null; P.find(p => p.n === n).e.classList.remove('tekan'); } };
  kotak.addEventListener('pointerdown', e => { try { kotak.setPointerCapture(e.pointerId); } catch (_) { } if (e.pointerType !== 'mouse') KEN.papan = false; J.set(e.pointerId, { n: [], k: '' }); tekan(e); e.preventDefault(); }); kotak.addEventListener('pointermove', tekan); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) kotak.addEventListener(n, lepas); kotak.addEventListener('contextmenu', e => e.preventDefault());
}
function pasangSentuh(q) { // q = document.getElementById
  { const el = q('tsStir'); let x0 = 0; const f = e => { const r = clamp(el.clientWidth * .40, 54, 92), d = clamp((e.clientX - x0) / r, -1, 1); KEN.s.stir = Math.sign(d) * Math.pow(Math.abs(d), 1.2); }; tahan(el, e => { x0 = e.clientX; f(e); }, () => { KEN.s.stir = 0; setTimeout(() => { if (KEN.s.stir === 0) KEN.s.stir = null; }, 160); }, f); }
  for (const [id, n] of [['tsKi', 'kiri'], ['tsKa', 'kanan']]) tahan(q(id), () => { KEN.t[n] = (KEN.t[n] || 0) | 4; getar(8); }, () => { KEN.t[n] = (KEN.t[n] || 0) & ~4; }); pasangPedal(q);
  { // kopling: geser ke bawah untuk menekan. Tetap di posisinya saat jari diangkat, jadi jempol yang sama bisa kembali ke setir
    const el = q('tsKopling'); let p0 = 0, y0 = 0, k0 = 0; const h = () => el.clientHeight - PAD.kopA - PAD.kopB, f = e => { const x = KEN.s.kopling = jepret(clamp(p0 + (e.clientY - y0) / h(), 0, 1), .028), b = BAGIAN.findIndex(z => Math.abs(z[0] - x) < .005); if (b >= 0 && b !== k0) getar(b === 5 ? 16 : 8); k0 = b; }; tahan(el, e => { const r = el.getBoundingClientRect(), p = clamp((e.clientY - r.top - PAD.kopA) / h(), 0, 1); KEN.bantu = null; y0 = e.clientY; p0 = Math.abs(p - KEN.kopling) < .2 ? KEN.kopling : p; k0 = -1; f(e); }, () => { const p = KEN.s.kopling; KEN.s.kopling = p > .9 ? 1 : p < .1 ? null : p; }, f);
  }
  tahan(q('tsKlakson'), () => { KEN.s.klakson = 1; }, () => { KEN.s.klakson = 0; });
}

// ── Setir dengan memiringkan HP ──
const MIRING = { f: null, ada: false };
async function pakaiMiring(mau) { // kembalikan true bila sensornya bekerja
  if (MIRING.f) { removeEventListener('deviceorientation', MIRING.f); MIRING.f = null; } KEN.s.stir = null; if (!mau) return true;
  try { const D = window.DeviceOrientationEvent; if (!D || D.requestPermission && await D.requestPermission() !== 'granted') return false; } catch (e) { return false; }
  MIRING.ada = false; MIRING.f = e => { // sudut miring dihitung dari arah gravitasi, jadi berlaku untuk posisi tegak maupun rebah
    if (e.gamma === null || e.beta === null) return; MIRING.ada = true; if (!PM.aktif || KEN.papan) return; const r = Math.PI / 180, b = e.beta * r, g = e.gamma * r, th = (screen.orientation ? screen.orientation.angle : window.orientation || 0) * r, m = Math.asin(clamp(Math.sin(th) * Math.sin(b) + Math.cos(th) * Math.cos(b) * Math.sin(g), -1, 1)), x = Math.max(0, Math.abs(m) - .035) / .44; KEN.s.stir = Math.sign(m) * Math.pow(clamp(x), 1.2);
  };
  addEventListener('deviceorientation', MIRING.f); await new Promise(r => setTimeout(r, 900)); if (!MIRING.ada) { removeEventListener('deviceorientation', MIRING.f); MIRING.f = null; } return MIRING.ada;
}
