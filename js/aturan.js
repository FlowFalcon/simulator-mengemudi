'use strict';
// ── Aturan lalu lintas dan penilaian ─────────────────────────────────────
// r = nama pendek di kartu nilai, n = pengurangan, maks = batas pengurangan untuk kesalahan yang sama.
// d = denda paling banyak menurut UU 22/2009 tentang Lalu Lintas dan Angkutan Jalan.
const PASAL = {
  lampuMerah: { r: 'Lampu merah', maks: 50, j: 'Menerobos lampu merah', p: 'Pasal 287 ayat (2)', d: 500000, n: 25, jeda: 14, s: 'Berhenti di belakang garis henti sampai lampu hijau.' },
  garisHenti: { r: 'Garis henti', maks: 10, j: 'Berhenti melewati garis henti', p: 'Pasal 287 ayat (1)', d: 500000, n: 5, jeda: 30, s: 'Zebra cross milik pejalan kaki. Berhenti sebelum garis putih tebal.' },
  batasCepat: { r: 'Terlalu cepat', maks: 18, j: 'Melebihi batas kecepatan', p: 'Pasal 287 ayat (5)', d: 500000, n: 6, jeda: 12, s: 'Lihat rambu bulat merah dan sesuaikan kecepatan.' },
  lawanArah: { r: 'Lawan arah', maks: 40, j: 'Melawan arah', p: 'Pasal 287 ayat (1)', d: 500000, n: 20, jeda: 12, s: 'Di Indonesia kita berjalan di sisi kiri.' },
  jalurLawan: { r: 'Jalur lawan', maks: 16, j: 'Terlalu lama di jalur lawan', p: 'Pasal 287 ayat (1)', d: 500000, n: 8, jeda: 10, s: 'Kembali ke kiri segera setelah menyalip.' },
  sein: { r: 'Sein', maks: 16, j: 'Berbelok tanpa sein', p: 'Pasal 294', d: 250000, n: 8, jeda: 5, s: 'Nyalakan sein sekitar 30 meter sebelum berbelok.' },
  lajur: { r: 'Sein', maks: 6, j: 'Pindah lajur tanpa sein', p: 'Pasal 295', d: 250000, n: 3, jeda: 18, s: 'Sein dulu, lihat spion, baru pindah lajur.' },
  sabuk: { r: 'Sabuk', maks: 20, j: 'Tidak memakai sabuk pengaman', p: 'Pasal 289', d: 250000, n: 10, jeda: 45, s: 'Pasang sabuk sebelum jalan.' },
  helm: { r: 'Helm', maks: 30, j: 'Tidak memakai helm', p: 'Pasal 291 ayat (1)', d: 250000, n: 15, jeda: 45, s: 'Pakai helm berstandar SNI dan kunci talinya.' },
  lampu: { r: 'Lampu', maks: 16, j: 'Lampu utama mati saat gelap atau berkabut', p: 'Pasal 293 ayat (1)', d: 250000, n: 8, jeda: 30, s: 'Nyalakan lampu utama saat malam, hujan, atau kabut.' },
  kereta: { r: 'Perlintasan', j: 'Menerobos perlintasan kereta', p: 'Pasal 296', d: 750000, n: 40, jeda: 15, s: 'Berhenti begitu sirene berbunyi, walau palang belum turun.' },
  penyeberang: { r: 'Penyeberang', maks: 40, j: 'Tidak mendahulukan penyeberang', p: 'Pasal 284', d: 500000, n: 20, jeda: 5, s: 'Orang yang menyeberang selalu didahulukan.' },
  ambulans: { r: 'Ambulans', maks: 20, j: 'Menghalangi ambulans', p: 'Pasal 287 ayat (4)', d: 250000, n: 10, jeda: 20, s: 'Menepi ke kiri dan beri jalan saat sirene mendekat.' },
  trotoar: { r: 'Trotoar', maks: 20, j: 'Berkendara di trotoar', n: 10, jeda: 10, s: 'Trotoar untuk pejalan kaki.' },
  polisiTidur: { r: 'Polisi tidur', maks: 9, j: 'Polisi tidur terlalu cepat', n: 3, jeda: 3, s: 'Pelankan sampai di bawah 20 km/jam sebelum polisi tidur.' },
  lubang: { r: 'Lubang', maks: 9, j: 'Menghantam lubang', n: 3, jeda: 3, s: 'Lihat jauh ke depan, pelan, lalu hindari tanpa membanting setir.' },
  banjir: { r: 'Genangan', maks: 12, j: 'Genangan dilewati terlalu cepat', n: 6, jeda: 15, s: 'Lewati genangan 10 sampai 15 km/jam dengan gas stabil.' },
  nekat: { r: 'Banjir', maks: 20, j: 'Menerobos banjir yang terlalu dalam', n: 20, jeda: 60, s: 'Air di atas 30 cm bisa masuk ke mesin. Putar balik dan cari jalan lain.' },
  airDulu: { r: 'Banjir', maks: 5, j: 'Masuk ke banjir tanpa memeriksa', n: 5, jeda: 60, s: 'Berhenti sebelum airnya, lalu lihat tiang ukur atau kendaraan lain yang sedang lewat.' },
  kabut: { r: 'Kabut', maks: 10, j: 'Terlalu cepat di kabut', n: 5, jeda: 20, s: 'Pilih kecepatan yang membuatmu bisa berhenti dalam jarak yang masih terlihat.' },
  remPanas: { r: 'Rem panas', maks: 8, j: 'Rem kepanasan di turunan', n: 8, jeda: 60, s: 'Pakai gigi rendah sejak awal turunan supaya mesin ikut menahan laju.' },
  kopPanas: { r: 'Kopling', maks: 5, j: 'Kampas kopling kepanasan', n: 5, jeda: 60, s: 'Tahan kendaraan di tanjakan dengan rem, bukan dengan setengah kopling.' },
  jarak: { r: 'Jarak', maks: 10, j: 'Terlalu dekat di tanjakan', n: 5, jeda: 12, s: 'Sisakan jarak satu mobil. Kendaraan depan bisa mundur saat mulai jalan.' },
  simpang: { r: 'Simpang', maks: 12, j: 'Masuk simpang terlalu cepat', n: 6, jeda: 10, s: 'Lampunya mati. Pelan sampai di bawah 20 km/jam, lihat kanan dan kiri, lalu bergantian.' },
  naikDulu: { r: 'Jalan sempit', maks: 12, j: 'Tidak mendahulukan yang menanjak', p: 'Pasal 111', n: 6, jeda: 12, s: 'Di tanjakan yang sempit, kendaraan yang turun memberi jalan kepada yang naik.' },
  mogok: { r: 'Mesin mati', j: 'Mesin mati', n: 2, maks: 10, jeda: 2, s: 'Lepas kopling pelan sambil menambah gas.' },
  mundur: { r: 'Mundur', maks: 16, j: 'Mundur di tanjakan', n: 8, jeda: 6, s: 'Tahan rem sampai kopling menggigit, baru lepas rem.' },
  petugas: { r: 'Petugas jalan', maks: 20, j: 'Mengabaikan petugas jalan', n: 10, jeda: 20, s: 'Tunggu di garis sampai papan hijau JALAN menghadap ke arahmu.' },
  kerucut: { r: 'Kerucut', maks: 15, j: 'Menyenggol kerucut', n: 5, jeda: 2.5, s: 'Pelan dan lihat celah berikutnya, bukan kerucutnya.' },
  hewan: { r: 'Hewan', maks: 20, j: 'Menabrak hewan', n: 10, jeda: 5, s: 'Kurangi kecepatan begitu melihat hewan di tepi jalan.' },
  senggol: { r: 'Tersenggol', maks: 24, j: 'Menyenggol', n: 8, jeda: 2, s: 'Beri jarak samping minimal satu meter.' },
  tabrak: { r: 'Tabrakan', j: 'Tabrakan', n: 30, jeda: 3, s: 'Jaga jarak aman tiga detik di belakang kendaraan depan.' },
  orang: { r: 'Pejalan kaki', j: 'Menabrak pejalan kaki', n: 60, jeda: 5, s: 'Selalu siap mengerem di dekat pejalan kaki.' },
  jatuh: { r: 'Terjatuh', maks: 40, j: 'Terjatuh', n: 20, jeda: 5, s: 'Rem bertahap dengan kedua rem dan jangan menikung terlalu cepat.' },
};
const ATR = { nilai: 100, daftar: [], jeda: {}, aktif: true, baik: 0, denda: 0, saat: null };
const rupiah = n => 'Rp' + String(n).replace(/\B(?=(\d{3})+$)/g, '.');
function resetAturan() { ATR.nilai = 100; ATR.daftar = []; ATR.jeda = {}; ATR.baik = 0; ATR.denda = 0; Object.assign(PTU, { e: null, arah: 0, ke: null, keE: null, lewat: 0, krT: false, krBebas: false, cepat: 0, lawan: 0, S: null, L0: null, ki: 0, ka: 0, sabuk: 0, lampu: 0, s0: null, sE: null, lajur: null, lajurT: 9, seinT: 9, henti: 0, trotoar: 0, kr: null, air: 0, jatuh: false, sebab: '', bdE: null, bd: 0, bdT: false, bdBebas: false, melorot: 0, kabut: 0, naik: 0, tolong: 0, remP: 0 }); }
function langgar(id, o = {}) {
  const P = PASAL[id], t = LALIN.t; if (!ATR.aktif || ATR.jeda[id] > t || P.maks && ATR.daftar.reduce((a, d) => a + (d.id === id ? d.n : 0), 0) >= P.maks) return false; ATR.jeda[id] = t + P.jeda; const n = o.n ?? P.n; ATR.nilai = Math.max(0, ATR.nilai - n); ATR.denda += P.d || 0; ATR.daftar.push({ id, n, t: SESI.t }); tampilLanggar(P, n, o.ket, o.j); bunyi(P.d ? 'langgar' : 'salah'); if (ATR.saat) ATR.saat(id, o); return true;
}
function puji(t) { ATR.baik++; bunyi('bagus'); if (SET.kabar === 'lengkap' || !SESI.sudah['p_' + t]) { SESI.sudah['p_' + t] = 1; pesan(t, 'hijau'); } }

const PTU = {}, _pa = {}, _po = {};
function perbaruiPem() { // posisi pemain dalam koordinat jalan, dibaca juga oleh lalu lintas
  const k = PM.k, P = LALIN.pem || (LALIN.pem = {}), o = permukaan(k.x, k.z, _po); P.x = k.x; P.z = k.z; P.y = k.y; P.yaw = k.yaw; P.v = Math.abs(k.u); P.vt = k.u; P.L = k.sp.hz * 2; P.W = k.sp.hx * 2; P.jenis = o.jenis; P.simpang = o.simpang; P.trotoar = o.trotoar; P.jalur = null;
  const e = o.e && !o.simpang && o.jenis !== 'lapangan' && Math.abs(o.off) < o.e.half + .5 ? o.e : null; P.e = e; P.lepas = !e; if (e) { P.s = o.s; P.off = o.off; const q = titik(e, o.s, 0, _pa), d = -Math.sin(k.yaw) * q.tx - Math.cos(k.yaw) * q.tz; P.dot = d; if (Math.abs(d) > .3 || !P.arah) P.arah = d >= 0 ? 1 : -1; } return P;
}
function belokKe(S, L0, L) { if (L === L0) return 1; const cr = -L0.dx * L.dz + L0.dz * L.dx, dt = -(L0.dx * L.dx + L0.dz * L.dz); return dt > .6 ? 0 : cr > 0 ? 1 : -1; }
function pantauAturan(dt) {
  const { k, s } = PM, P = LALIN.pem, e = P.e, a = P.arah, v = P.v, kj = v * 3.6, T = PTU, m = k.sp.motor; if (k.jatuh > 0) return;
  // keluar dari simpang: apakah sein sudah benar?
  if (T.S) { if (s.sein < 0) T.ki += dt; if (s.sein > 0) T.ka += dt; if (e) { const L = T.S.lengan.find(q => q.e === e); if (L && T.L0) { const b = belokKe(T.S, T.L0, L); if (b < 0 && T.ki < .5) langgar('sein', { ket: 'Belok kiri tanpa sein kiri.' }); else if (b > 0 && T.ka < .5) langgar('sein', { ket: L === T.L0 ? 'Putar balik tanpa sein kanan.' : 'Belok kanan tanpa sein kanan.' }); else if (b && SESI.mode === 'belajar') puji('Sein tepat waktu.'); T.belok = b; T.belokT = LALIN.t; } T.S = null; T.L0 = null; T.ki = T.ka = 0; } else if (!P.simpang && Math.hypot(k.x - T.S.x, k.z - T.S.z) > T.S.R + 12) T.S = null; }
  if (P.simpang && !T.S && T.e) { const S = P.simpang; if ((T.arah > 0 ? T.e.b : T.e.a) === S.id) { T.S = S; T.L0 = lengan(T.e, T.arah); if (S.mati && kj > 30) langgar('simpang', { ket: `Masuk simpang ${Math.round(kj)} km/jam.` }); } }
  if (e) {
    const sisa = (ujungS(e, a) - P.s) * a, maju = k.u > .5 && P.dot > .5; if (!T.S) { if (sisa < 48) { if (s.sein < 0) T.ki += dt; if (s.sein > 0) T.ka += dt; } else T.ki = T.ka = 0; } T.e = e; T.arah = a;
    // lampu merah dan garis henti
    const S0 = NET.simpang[a > 0 ? e.b : e.a]; if (S0.lampu) { const L0 = lengan(e, a), ke = sisa + L0.trim - L0.henti - P.L / 2, [w] = lampuMerah(S0.lengan.indexOf(L0), S0); if (T.keE === e && T.ke > 0 && ke <= 0 && maju && w === 'merah') T.lewat = 1; if (T.lewat) { if (ke > 0 || w !== 'merah') T.lewat = 0; else if (ke < -2.3) { T.lewat = 0; langgar('lampuMerah'); } } /* kelewatan sedikit lalu berhenti hanya dihitung melewati garis henti */ if (w === 'merah' && ke < -.7 && ke > -5 && v < .3) { T.henti += dt; if (T.henti > 1.5) langgar('garisHenti'); } else T.henti = 0; T.ke = ke; T.keE = e; } else { T.keE = null; if (T.lewat) { T.lewat = 0; langgar('lampuMerah'); } }
    // perlintasan kereta
    const sr = NET.rel[e.id]; if (sr) { const d = (sr - P.s) * a - P.L / 2 - 4.4; const tt = relTutup(e); if (tt && !T.krT) T.krBebas = d < v * .9 + v * v / 7.2; /* sirene mulai saat sudah terlalu dekat untuk berhenti: boleh terus */ T.krT = tt; if (T.krE === e && T.kr > 0 && d <= 0 && maju && tt && !T.krBebas) langgar('kereta'); T.kr = d; T.krE = e; }
    // petugas buka-tutup
    for (const H of HALANG) if (H.bendera && H.e === e) { const d = jarakHenti(H, P, a), tt = H.buka !== a; if (tt && !T.bdT) T.bdBebas = d < v * 1.1 + v * v / 6; /* papannya berganti saat sudah dekat: boleh terus */ T.bdT = tt; if (T.bdE === e && T.bd > -1.4 && d <= -1.4 && maju && tt && !T.bdBebas) langgar('petugas'); T.bd = d; T.bdE = e; }
    // kecepatan
    if (kj > e.limit + 4) { T.cepat += dt; if (T.cepat > 2) { langgar('batasCepat', { ket: `${Math.round(kj)} km/jam di jalan ${e.limit} km/jam.`, n: kj > e.limit + 20 ? 12 : 6 }); T.cepat = 0; } } else T.cepat = Math.max(0, T.cepat - dt);
    // sisi jalan
    const kiri = -P.off * a; if (v > 1.5 && Math.abs(P.dot) > .7) { const batas = e.median ? -.2 : -(P.W / 2 + .1); if (kiri < batas && !HALANG.some(H => H.bendera && H.e === e && Math.abs(H.s - P.s) < H.henti + 14)) { T.lawan += dt; const dk = HALANG.some(H => H.e === e && Math.abs(H.s - P.s) < H.w + 16) || LALIN.ag.some(B => B.e === e && B.arah === a && !B.jalur && B.v < v + 1 && Math.abs(B.s - P.s) < 26), lim = e.median ? 1.3 : dk ? 9 : e.tipe === 'kampung' ? 7 : 4; if (T.lawan > lim) { langgar(e.median ? 'lawanArah' : 'jalurLawan'); T.lawan = 0; } } else T.lawan = Math.max(0, T.lawan - 2 * dt); }
    // pindah lajur di jalan dua lajur
    if (e.lajur.length > 1 && v > 4 && kiri > 0 && sisa > 30) { const lj = kiri > 4.12 ? 0 : 1; T.lajurT += dt; if (s.sein || s.hazard) T.seinT = 0; else T.seinT += dt; if (T.lajur !== null && lj !== T.lajur && Math.abs(kiri - 4.12) > .45) { if (T.seinT > 3 && T.lajurT > 4 && T.lajurE === e) langgar('lajur'); T.lajur = lj; T.lajurT = 0; } else if (T.lajur === null || T.lajurE !== e) { T.lajur = lj; T.lajurE = e; T.lajurT = 0; } } else T.lajur = null;
    // polisi tidur
    if (T.sE === e && T.s0 !== null) for (const b of NET.polisiTidur) if (b.e === e && (T.s0 - b.s) * (P.s - b.s) <= 0 && T.s0 !== P.s) { if (v > 6.4) langgar('polisiTidur', { ket: `Dilewati ${Math.round(kj)} km/jam.` }); else if (SESI.mode === 'belajar' && !T.pt) { T.pt = 1; puji('Polisi tidur dilewati pelan.'); } } T.s0 = P.s; T.sE = e;
  } else { T.sE = null; T.cepat = 0; T.lawan = 0; T.bdE = null; }
  if (k.u < -.12 && !KEN.mundur && k.tuas !== 'R' && !(k.gigi < 0) && !PM.inp.dorong && Math.sin(k.lereng || 0) > .03) { T.melorot -= k.u * dt; if (T.melorot > 1) { T.melorot = 0; langgar('mundur', { ket: 'Mundur lebih dari satu meter.' }); } } else if (Math.abs(k.u) < .03 || k.u > .1) T.melorot = 0;
  if (v > 5.8 && k.roda.some(r => r.tapak.lubang)) langgar('lubang');
  if (P.trotoar && v > 1.4) { T.trotoar += dt; if (T.trotoar > 1.2) langgar('trotoar'); } else T.trotoar = 0;
  // genangan dan banjir
  if (k.air > .12 && v > 6) { T.air += dt; if (T.air > .5) { langgar('banjir', { ket: `${Math.round(kj)} km/jam di genangan.` }); T.air = 0; } } else T.air = 0; if (k.air > BATAS_AIR + .06 && v > .5) langgar('nekat', { ket: `Airnya sekitar ${Math.round(BANJIR.dalam * 20) * 5} cm.` });
  if (!k.hidup && k.air > .22 && v < .3) { if ((T.tolong += dt) > 4.5 && !SESI.selesai) { T.tolong = 0; kembaliKeJalan(true); pesan('Warga membantu mendorong kendaraanmu keluar dari air.', 'kuning'); } } else T.tolong = 0;
  // kabut, turunan panjang, dan tanjakan sempit
  if (KABUT.kadar > .6 && kj > 39) { T.kabut += dt; if (T.kabut > 2.5) { langgar('kabut', { ket: `${Math.round(kj)} km/jam di kabut tebal.` }); T.kabut = 0; } } else T.kabut = 0;
  if (k.panasRem > 1.05) langgar('remPanas'); if (k.panasKop > 1.05) langgar('kopPanas');
  if (e && e.tipe === 'pintas' && !m && v > 4.2 && Math.sin(k.lereng || 0) < -.04 && LALIN.ag.some(B => B.e === e && B.J.mobil && !B.jalur && B.arah === -a && (B.s - P.s) * a > 2 && (B.s - P.s) * a < 13)) langgar('naikDulu');
  // perlengkapan dan lampu
  if (v > 1.5 && !s.sabuk) { T.sabuk += dt; if (T.sabuk > 3) langgar(m ? 'helm' : 'sabuk'); } else T.sabuk = 0;
  if (v > 1.5 && !s.lampu && perluLampu()) { T.lampu += dt; if (T.lampu > 6) langgar('lampu'); } else T.lampu = 0;
}

const perluLampu = () => U.uMalam.value > .4 || U.uHujan.value > .5 || KABUT.kadar > .45;

// ── Kabar dari fisika, tabrakan, dan kejadian ──
const SALAH = {
  gagalStarter: { standar: 'Standar samping masih turun. Naikkan dulu, baru tekan starter.', rem: 'Tarik tuas rem sambil menekan starter.', kopling: 'Gigi masih masuk. Tekan kopling penuh atau pindah ke netral.', netral: 'Gigi masih masuk. Pindah ke netral atau tahan rem.', tuas: 'Starter hanya bekerja pada posisi P atau N.', air: 'Mesinnya masih terendam. Keluar dari air dulu.', basah: 'Mesin masih basah. Tunggu beberapa detik, lalu coba lagi.' },
  gerigi: { mundur: 'Berhenti dulu sebelum masuk gigi mundur.', maju: 'Berhenti dulu sebelum masuk gigi maju.', parkir: 'Berhenti dulu sebelum masuk P.', arah: 'Berhenti dulu sebelum mengganti arah.' },
  jatuh: { remDepan: 'Roda depan terkunci karena rem depan ditarik mendadak.', licin: 'Ban kehilangan cengkeraman saat menikung.', tabrak: 'Motor jatuh karena benturan.' },
};
function sebabMogok() { const { k, inp, s } = PM, t = k.sp.trans; if (k.sebabAir) { const a = k.sebabAir; k.sebabAir = ''; return a === 'hirup' ? 'Air terhisap ke ruang mesin. Di jalan sungguhan jangan distarter lagi, karena mesinnya bisa rusak berat.' : 'Air masuk lewat knalpot karena gasnya dilepas. Di genangan, jaga gas tetap stabil.'; } if (t !== 'manual' || !nyata()) return mudah() ? 'Mesin mati. Tekan gas untuk menyalakannya lagi.' : 'Mesin mati. Nyalakan lagi dengan starter.'; if (inp.remTangan) return 'Rem tangan masih aktif saat kopling dilepas.'; if (inp.rem > .3 || inp.remDepan > .3) return 'Tekan kopling saat hampir berhenti supaya mesin tidak mati.'; if (k.gigi > 1 && Math.abs(k.u) < 3.5) return 'Gigi terlalu tinggi untuk kecepatan ini. Turun ke gigi 1.'; return 'Kopling dilepas terlalu cepat atau gas kurang. Tekan kopling, nyalakan, coba lagi.'; }
function olahKabar() {
  const { k } = PM;
  for (const [n, d] of k.kej) { bunyiKendaraan(n, d); if (n === 'mogok') { const t = sebabMogok(); if (!langgar('mogok', { ket: t })) pesan(t, 'kuning'); } else if (n === 'gagalStarter') pesan(SALAH.gagalStarter[d], 'kuning'); else if (n === 'gerigi') pesan(d ? SALAH.gerigi[d] : 'Kopling belum ditekan penuh.', 'kuning'); else if (n === 'tuasTerkunci') pesan('Injak rem dulu untuk memindahkan tuas dari P.', 'kuning'); else if (n === 'jatuh') { if (d === 'ditabrak') pesan('Kamu ditabrak sampai jatuh. Ini bukan salahmu, nilaimu tetap.', 'kuning'); else langgar('jatuh', { ket: SALAH.jatuh[d], n: d === 'tabrak' ? 10 : 20 }); } } k.kej.length = 0;
  for (const [n, o] of TBR.kabar) {
    if (n === 'kerucut') langgar('kerucut'); else if (n === 'lorot') langgar('jarak'); else if (n === 'hewanKecil') { if (o.v > 1.2) langgar('hewan'); } else if (n === 'bola') pesan('Bola tersenggol. Awas anak yang mengejarnya.', 'kuning'); else if (n === 'kereta') { langgar('tabrak', { j: 'Tertabrak kereta', n: 100 }); kilatMerah(1.6); if (SESI.saatParah) SESI.saatParah('kereta'); }
    else if (n === 'tabrak') { bunyi('benturan', o.v); kilatMerah(clamp(o.v / 8, .15, 1)); if (o.jenis === 'orang') langgar('orang'); else if (!o.diam && !o.salah) pesan('Kamu ditabrak. Tetap tenang dan menepi.', 'kuning'); else { const nm = { mobil: 'mobil', motor: 'motor', ternak: 'ternak', tiang: 'tiang', rambu: 'rambu', pagar: 'pagar', barier: 'pembatas', palang: 'palang pintu', pohon: 'pohon', barang: 'gerobak', bangunan: 'bangunan', tembok: 'tembok', orang: 'orang', tenda: 'tenda', lapak: 'lapak pedagang', gapura: 'gapura', pisang: 'pohon pisang', median: 'median jalan', alat: 'alat berat', batu: 'batu longsor', beton: 'pipa beton', dahan: 'dahan pohon', ban: 'tumpukan ban', gundukan: 'gundukan tanah' }[o.jenis] || 'benda'; o.v > 2.6 ? langgar('tabrak', { j: 'Menabrak ' + nm, n: Math.round(clamp(o.v * 4, 12, 45)) }) : langgar('senggol', { j: 'Menyenggol ' + nm }); } if (o.v > 9 && SESI.saatParah) SESI.saatParah('tabrak'); } } TBR.kabar.length = 0;
  for (const [n, id] of KEJ.kabar) { if (n === 'info') { if (SESI.mode !== 'ujian') pelatihKejadian(id); } else if (n === 'serobot') { if (id === 'nyebrang' || id === 'bola') langgar('penyeberang'); else langgar('hewan', { j: 'Menerobos rombongan', n: 6 }); } else if (n === 'halangi') langgar('ambulans'); else if (n === 'sabar') puji({ nyebrang: 'Bagus, kamu mendahulukan penyeberang.', bola: 'Bagus, kamu sudah siap sejak bola terlihat.', ternak: 'Bagus, kamu menunggu ternak lewat.', gerobak: 'Bagus, gerobaknya sudah lewat.', ambulans: 'Bagus, ambulans bisa lewat.', nyalip: 'Bagus, kamu memberi ruang.', ayam: 'Bagus, kamu mengerem dengan tenang.', macet: 'Macetnya terurai. Bagus, kamu sabar.', macetTanjakan: 'Antrean di tanjakan terlewati.', oli: 'Bagus, olinya dilewati tanpa selip.', proyekKota: 'Bagus, lajur yang ditutup sudah terlewati.', trukMundur: 'Bagus, jarakmu cukup saat truknya melorot.', antreLampu: 'Bagus, jarakmu aman saat truknya mundur.', pohonTumbang: 'Pohon tumbang sudah terlewati.', hajatan: 'Bagus, kamu lewat dengan pelan.', asapJerami: 'Bagus, kamu pelan dan lampumu menyala di dalam asap.', kucing: 'Refleks yang baik.' }[id] || 'Bagus.'); else if (n === 'lewatLawan') { if (SESI.mode !== 'ujian') pesan('Kamu tetap tenang menghadapi motor lawan arah.', 'hijau'); } } KEJ.kabar.length = 0;
  for (const [n, d] of LALIN.kej) { if (n === 'klakson') bunyiKlaksonLain(d); else if (n === 'kaTutup') { bunyiKereta(d, 1); } else if (n === 'kaBuka') bunyiKereta(d, 0); else if (n === 'klaksonKA') bunyiKereta(d, 2); else if (n === 'giliran' && SESI.mode !== 'ujian' && !SESI.selesai) pelatih('giliran', 'Kendaraan dari depan menahan diri. Nyalakan sein kanan, lihat spion, lalu lewati dengan pelan.', 'Giliranmu lewat'); else if (n === 'bendera' && SESI.mode !== 'ujian' && !SESI.selesai) pelatih('bendera', d.sisi === -LALIN.pem.arah ? 'Papan hijau. Nyalakan sein kanan, lewat pelan di sisi kanan pembatas, lalu kembali ke kiri.' : 'Papan hijau. Jalan pelan dan tetap di kiri.', 'Giliranmu lewat', 1); } LALIN.kej.length = 0;
}
