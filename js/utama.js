'use strict';
// ── Permainan: menyiapkan dunia, menjalankan sesi, dan putaran bingkai ───
const G = { layar: 'muat', sesi: null, jeda: false, sibuk: false, suasana: '', tl: 0, ft: 16, lambat: 0, cepat: 0, dekat: 1, sudut: .62, geser: 0, akhir: null, no: 0, tenang: false, tMenu: 0, atur: null };
const PAJANG = { x: -150, z: -50.5, yaw: 2.72 };     // tempat kendaraan dipajang di menu

async function mulaiPermainan(data) {
  muatSimpan(data); G.tenang = matchMedia('(prefers-reduced-motion: reduce)').matches; MUTU = MUTU_DAFTAR[SET.mutu || mutuOtomatis()]; const kv = $('kanvas');
  { const c = document.createElement('canvas'); if (!c.getContext('webgl2')) throw Object.assign(new Error('webgl2'), { webgl: true }); }
  _t1 = new THREE.Vector3(); lapor('Menyiapkan kanvas', .23); buatMesin(kv); MESIN.adegan.add(buatLangit()); await muatTekstur(p => lapor('Membuka tekstur aspal dan genteng', .24 + p * .16)); await rakitDunia((t, p) => lapor(t, .40 + (p - .3) * .9)); lapor('Merakit kendaraan', .90); await napas(); buatArmada(); buatAlatProyek(); buatAlatBahaya(); buatSpion(); buatRumputDekat(); buatPandu(); buatPeta(); LALIN.maks = 34; await aturCuaca('pagi', 0); siapkanLalin(PAJANG.x, PAJANG.z); lapor('Menyalakan mesin', .97); await napas();
  buatTombolSentuh(); pasangPapan(); pasangSentuh($); pasangPandangan(kv); pasangMenu(); geserMenu(kv); kv.addEventListener('webglcontextlost', e => { e.preventDefault(); G.layar = 'rusak'; $('muat').hidden = false; lapor('Grafis terhenti oleh perangkat. Muat ulang untuk melanjutkan.', 1); $('muatU').hidden = false; $('muatU').onclick = () => location.reload(); });
  addEventListener('resize', () => aturTataLetak()); new ResizeObserver(() => aturTataLetak()).observe(document.body); addEventListener('pointerdown', e => { mulaiSuara(); if (e.pointerType === 'touch' && KEN.papan) { KEN.papan = false; aturTataLetak(); } }, true); addEventListener('keydown', () => mulaiSuara(), true); document.addEventListener('visibilitychange', () => { if (document.hidden) { if (PM.aktif) jedaSesi(true); if (SR.c && SR.c.state === 'running') SR.c.suspend().catch(() => { }); diamUcap(); } else if (SR.c) SR.c.resume().catch(() => { }); });
  window.claude?.hot?.snapshot?.(isiSimpan); keMenu(true); for (let i = 0; i < 2; i++) { bingkaiMenu(.016); await napas(); } $('muat').hidden = true; G.tl = performance.now(); requestAnimationFrame(bingkai);
}
const napas = () => new Promise(r => setTimeout(r, 0));
function mutuOtomatis() { // perangkat sentuh dan GPU lemah memakai kualitas ringan
  if (SENTUH) return 'ringan'; try { const g = document.createElement('canvas').getContext('webgl2'), x = g.getExtension('WEBGL_debug_renderer_info'), n = x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : ''; if (/swiftshader|llvmpipe|software|basic render|hd graphics [2-5]\d{2,3}\b|mali|adreno/i.test(n)) return 'ringan'; } catch (e) { } return 'sedang';
}
function gantiMutu(n) { // terapkan bagian yang bisa berubah tanpa merakit ulang dunia
  MUTU = MUTU_DAFTAR[n]; aturBayang(); if (MUTU.pasca && !MESIN.pasca) MESIN.pasca = new Pasca(MESIN.r); else if (!MUTU.pasca && MESIN.pasca) { const p = MESIN.pasca; p.rt.dispose(); p.a.flat().forEach(t => t.dispose()); MESIN.pasca = null; } MESIN.adegan.traverse(o => { if (o.material) for (const q of [].concat(o.material)) q.needsUpdate = true; }); MESIN.skala = MESIN.dekat = G.dekat = 1; rapatKabut(); G.lambat = G.cepat = 0; if (LANGIT3.S) terapkanSuasana(LANGIT3.S); ukurSpion(); buatRumputDekat(); ukurUlang();
}
async function aturCuaca(w, h) { const n = w + (h ? 1 : 0); if (G.suasana === n) return; terapkanSuasana(await aturSuasana(w, !!h)); G.suasana = n; }

// ── Menu ──
function gantiPajangan() { // kendaraan terpilih dipajang di lapangan
  const j = PILIH.jenis; if (PM.t && PM.t.jenis !== j) { PM.t.lepas(); PM.t = null; } if (!PM.t) PM.t = new Tampilan(j); const k = PM.k = new Kendaraan(j); k.nol(); keadaanAwal(j, true); PM.s.lampu = 1; k.set(PAJANG.x, PAJANG.z, PAJANG.yaw); for (let i = 0; i < 90; i++) k.suspensi(1 / 240); if (k.sp.motor) k.delta = .22; perbaruiPem();
}
function keMenu(awal) {
  for (const d of ['dHasil', 'dJeda']) if ($(d).open) $(d).close(); PM.aktif = false; G.layar = 'menu'; G.jeda = false; SESI.mode = ''; SESI.rute = null; SESI.langkah = []; SESI.selesai = true; diamUcap(); heningkan(); if (PANDU.g) PANDU.g.visible = false; $('hud').hidden = true; $('menu').hidden = false; const buka = async () => { if (!awal) { G.sibuk = true; await tirai(true); bersihKejadian(); mobilParkir([]); pulihKerucut(); aturBahaya(null); await aturCuaca('pagi', 0); LALIN.maks = 34; LALIN.padat = 1; LALIN.keretaOn = true; siapkanLalin(PAJANG.x, PAJANG.z); } gantiPajangan(); lukisPelajaran(); lukisUjian(); lukisTab(); aturTataLetak(); if (!awal) { G.sibuk = false; bingkaiMenu(.016); await tirai(false); } if (!SENTUH) $('mMulai').focus({ preventScroll: true }); }; return buka();
}
function geserMenu(kv) { let id = null, x = 0; kv.addEventListener('pointerdown', e => { if (G.layar === 'menu') { id = e.pointerId; x = e.clientX; } }); kv.addEventListener('pointermove', e => { if (e.pointerId === id) { G.sudut -= (e.clientX - x) * .008; x = e.clientX; G.geser = 2.5; } }); const l = () => { id = null; }; kv.addEventListener('pointerup', l); kv.addEventListener('pointercancel', l); }
function bingkaiMenu(dt) {
  const { k, t, s } = PM, K = MESIN.kam, m = k.sp.motor; G.geser -= dt; if (G.geser < 0 && !G.tenang) G.sudut += dt * .10; U.uWaktu.value += dt; MESIN.waktu += dt; langkahLalin(dt, null); langkahKaki(dt, LALIN.pem); KEJ.bingkai++; LALIN.kej.length = 0; const a = G.sudut, as = K.aspect, r = (m ? 3.15 : 6.3) * (as < 1 ? 1 / Math.max(.62, as) : PETA.belah ? 1.12 : as > 1.7 ? .95 : 1), h = m ? 1.25 : 1.75, nk = PETA.belah ? m ? .2 : .3 : 0; // menu rebah: beri ruang untuk judul di atas kendaraan
   K.position.set(k.x + Math.sin(a) * r, k.y + h, k.z + Math.cos(a) * r); K.lookAt(k.x, k.y + (m ? .74 : .72) + nk, k.z); if (K.fov !== 42) { K.fov = 42; K.updateProjectionMatrix(); } K.updateMatrixWorld(true); t.kameraDi = 'belakang'; gambarLalin(K); t.perbarui(k, s, dt); rumputDekat(K); perbaruiKabut(dt, K.position); gambarPartikel(dt); posisiSurya(t.g.position); pilahJarak(K.position); if (MESIN.pasca) MESIN.pasca.gabung.uniforms.tetes.value = 0; lukisLayar(); if (SR.c) senyap();
}
function heningkan() { // matikan suara dunia; nada tombol tetap terdengar. true bila tadinya sedang jeda (bisu)
  if (!SR.c) return false; const g = SR.induk.gain, b = g.value < SET.suara * .5; senyap(); if (b) g.setTargetAtTime(SET.suara, SR.c.currentTime + .3, .05); else pel_(g, SET.suara, .05); return b;
}

// ── Sesi ──
const tirai = v => new Promise(r => { $('tirai').classList.toggle('tutup', v); setTimeout(r, G.tenang ? 20 : 300); });
async function mulaiSesi(o) {
  if (G.sibuk) return; G.sibuk = true; G.sesi = o; PM.aktif = false; await tirai(true); const no = ++G.no;
  try {
    const j = o.jenis, pel = o.mode === 'belajar' ? PELAJARAN.find(p => p.id === o.pel) : null, uj = o.mode === 'ujian', L = MULAI_BEBAS[o.lokasi], siap = !pel || pel.siap !== false, waktu = pel ? pel.waktu || 'pagi' : uj ? 'pagi' : o.waktu, hujan = pel ? pel.hujan || 0 : uj ? 0 : o.hujan;
    if (PM.t && PM.t.jenis !== j) { PM.t.lepas(); PM.t = null; } if (!PM.t) PM.t = new Tampilan(j); const k = PM.k = new Kendaraan(j); k.nol(); keadaanAwal(j, siap); await aturCuaca(waktu, hujan);
    bersihKejadian(); mobilParkir([]); pulihKerucut(); resetAturan(); aturBahaya(o, pel, waktu, hujan); Object.assign(SESI, { mode: o.mode, jenis: j, pel: pel || (uj ? { id: 'ujian', mulai: { x: -141, z: -47.4, yaw: 0 } } : null), langkah: [], i: 0, d: {}, t: 0, tl: 0, selesai: false, rute: null, titik: null, sudah: {}, statis: buatStatis(), navi: null, nasihatT: 0, akhirT: 0, saatParah }); G.akhir = null; G.jatuhT = 0; Object.assign(KTU, { L: null, diamT: 0, gasT: 0, gigiT: 0, aksi: null }); PANDU.jl = null; PANDU.d0 = 0;
    // kepadatan, kejadian, dan kereta
    LALIN.maks = Math.round((MUTU.nama === 'ringan' ? 26 : MUTU.nama === 'sedang' ? 44 : 58)); LALIN.padat = LALIN.padat0 = pel ? pel.padat || .5 : uj ? .8 : o.ramai; LALIN.keretaOn = !pel || !!pel.kereta; LALIN.kereta = null; LALIN.jedaKA = pel && pel.kereta ? 19 : 60; LALIN.t = 0; KEJ.hidup = o.mode === 'bebas'; KEJ.kadar = o.rintang || 1; KEJ.jeda = o.mode === 'bebas' ? 8 : 1e9;
    const m = SESI.pel ? SESI.pel.mulai : L[1] ? { e: L[1], s: L[2], a: L[3] } : { x: -150, z: -50, yaw: 0 }; NET.rel = NET.rel || { stasiun: xRelS('stasiun'), lingkar: xRelS('lingkar') }; if (siap) { k.hidup = true; k.we = k.sp.idle / RPM; } if (m.e && siap) { const e = NET[m.e], q = titik(e, m.s, -m.a * (e.half - k.sp.hx - (e.walk ? .45 : .30)), {}); keTitik({ x: q.x, z: q.z, yaw: yawKe(q.tx * m.a, q.tz * m.a) }); } else keTitik(m); for (let i = 0; i < 60; i++) k.suspensi(1 / 240);
    if (o.mode === 'bebas' && L[1]) { k.gigi = 0; } PM.s.lampu = k.sp.motor ? 1 : 0; perbaruiPem(); siapkanLalin(k.x, k.z); jernihkanJalan(k, 16); KEJ.baru = true; KEJ.bingkai = 0; for (let i = 0; i < 90; i++) { langkahLalin(1 / 30, null); KEJ.bingkai = i * 9; langkahKaki(1 / 30, LALIN.pem); } LALIN.kej.length = 0; KEJ.bingkai = 0; LALIN.t = 0;
    SESI.langkah = susunLangkah(j); SESI.tk = Object.keys(TINGKAT).indexOf(SET.tingkat); if (pel && pel.rute) aturRute(pel.rute, typeof pel.akhir === 'function' ? pel.akhir() : pel.akhir); if (pel && pel.rencana) { KEJ.rencana = pel.rencana.map(r => ({ ...r })).filter(r => !r.bila || r.bila()); if (KEJ.rencana.some(r => r.awal)) langkahKejadian(.001); }
    if (MESIN.pasca) MESIN.pasca.gabung.uniforms.tetes.value = 0; SPION.k = -1; KAMERA.mode = KAMERA.mode || 0; resetPandang(); PANDU.g.visible = true; $('menu').hidden = true; $('hud').hidden = false; $('kartu').hidden = true; resetKabar(); bukaLaci(false); G.layar = 'main'; G.jeda = false; siapkanHud(); sorotTombol([]); if (SESI.langkah.length) mulaiLangkah(0); pasangMesin(j); aturTataLetak(); PM.aktif = true; satuBingkai(.016); if (o.mode === 'bebas') pesan(pesanAwal(j), '', 5200);
  } catch (e) { console.error(e); G.layar = 'main'; G.sibuk = false; await tirai(false); keMenu(); return; }
  G.tl = performance.now(); G.sibuk = false; if (no === G.no) await tirai(false); $('kanvas').focus({ preventScroll: true });
}
function pesanAwal(j) { // cara mulai jalan, sesuai kendaraan dan tingkat bantuannya
  const t = SPEK[j].trans, p = KEN.papan, gas = p ? 'tahan ↑' : 'tekan gas'; if (mudah() || t === 'cvt') return p ? 'Tahan ↑ untuk jalan. Tekan Esc untuk selesai.' : 'Tekan pedal gas untuk jalan. Buka jeda untuk selesai.';
  if (t === 'manual' && nyata()) return p ? 'Tahan Shift, tekan 1, lalu lepas Shift sambil menahan ↑.' : 'Geser kopling ke bawah, masuk gigi 1, lalu geser naik pelan sambil menekan gas.'; const rem = t === 'at' && nyata(), k = t === 'at' ? 'tuas ke D' : 'masuk gigi 1'; return p ? `${rem ? 'Tahan ↓, tekan' : 'Tekan'} Enter untuk ${k}, lalu ${gas}.` : `${rem ? 'Tekan rem, lalu tombol' : 'Tekan tombol'} kuning untuk ${k}, lalu ${gas}.`;
}
function jernihkanJalan(k, r) { for (let i = LALIN.ag.length - 1; i >= 0; i--) { const A = LALIN.ag[i]; if (!A.tetap && Math.hypot(A.x - k.x, A.z - k.z) < r + A.L / 2) LALIN.ag.splice(i, 1); } }
function jedaSesi(v) {
  if (G.layar !== 'main' || G.sibuk || SESI.selesai && v) return; if (v) { if (G.jeda) return; G.jeda = true; PM.aktif = false; lepasKendali(); bukaLaci(false); const p = SESI.pel; $('jT').textContent = SESI.mode === 'bebas' ? `Nilai ${ATR.nilai}. ${ATR.daftar.length ? ATR.daftar.length + ' pelanggaran sejauh ini.' : 'Belum ada pelanggaran.'}` : SESI.mode === 'ujian' ? `Ujian, nilai ${ATR.nilai}.` : `${p.judul}. Nilai ${ATR.nilai}.`; $('jUlang').textContent = SESI.mode === 'ujian' ? 'Ulangi ujian' : SESI.mode === 'bebas' ? 'Mulai lagi' : 'Ulangi dari awal'; $('jKeluar').textContent = SESI.mode === 'bebas' ? 'Selesai dan lihat hasil' : 'Keluar ke menu'; if (SR.c) pel_(SR.induk.gain, 0, .05); diamUcap(); $('dJeda').showModal(); }
  else { if ($('dJeda').open) $('dJeda').close(); G.jeda = false; PM.aktif = true; G.tl = performance.now(); aturTataLetak(); $('kanvas').focus({ preventScroll: true }); }
}
function saatParah(jenis) { // kecelakaan berat
  if (SESI.selesai || G.akhir) return; if (jenis === 'kereta') return akhiri('kereta'); if (SESI.mode === 'ujian') akhiri('tabrak');
}
ATR.saat = id => { if (id === 'orang' && SESI.mode === 'ujian') akhiri('orang'); };
function akhiri(sebab) { if (G.akhir) return; G.akhir = sebab; SESI.selesai = true; SESI.akhirT = 1.6; }
function selesaiSesi(sebab) { // hitung hasil; sebab: undefined bila tuntas
  const M = SESI.mode, j = SESI.jenis, p = SESI.pel, n = ATR.nilai, gagal = sebab && sebab !== 'keluar'; if (sebab === 'keluar' && M !== 'bebas') return keMenu(); PM.aktif = false; G.jeda = true; SESI.selesai = true; const bisu = heningkan(); diamUcap();
  const H = { nilai: n, daftar: ATR.daftar, denda: ATR.denda, baik: ATR.baik, jarak: PM.k.jarakTempuh || 0, waktu: SESI.t, bintang: null }, S = { kereta: 'Kamu tertabrak kereta. Di dunia nyata tidak ada kesempatan kedua, jadi selalu berhenti begitu sirene berbunyi.', orang: 'Ujian dihentikan karena menabrak pejalan kaki.', tabrak: 'Ujian dihentikan karena tabrakan keras.' };
  if (M === 'belajar') { const L = pelajaranUntuk(j), i = L.indexOf(p), b = H.bintang = gagal ? 0 : n >= 90 ? 3 : n >= 75 ? 2 : 1; if (!gagal) { const B = MAJU.bintang[j] || (MAJU.bintang[j] = {}); B[p.id] = Math.max(B[p.id] || 0, b); } H.judul = gagal ? 'Coba sekali lagi' : p.judul; H.teks = gagal ? S[sebab] : b === 3 ? 'Selesai dengan sangat baik.' : b === 2 ? 'Selesai dengan baik. Sedikit lagi sempurna.' : 'Selesai. Ulangi untuk memperbaiki nilainya.'; const q = L[i + 1]; if (!gagal) { H.lanjut = q ? ['Lanjut: ' + q.judul, () => { PILIH.pel = q.id; simpan(); mulaiSesi({ mode: 'belajar', jenis: j, pel: q.id }); }] : ['Coba ujian SIM', () => { PILIH.mode = 'ujian'; simpan(); mulaiSesi({ mode: 'ujian', jenis: j }); }]; } }
  else if (M === 'ujian') { const l = !gagal && n >= 70, a = MAJU.ujian[j]; if (!a || !a.l && l || n > a.n && l >= a.l) MAJU.ujian[j] = { n: gagal ? Math.min(n, 69) : n, l: l ? 1 : 0 }; H.judul = l ? 'Lulus' : 'Belum lulus'; H.teks = gagal ? S[sebab] : l ? 'Kamu menyelesaikan semua materi. Latih terus di dunia nyata bersama pelatih.' : `Butuh nilai 70. Pelajari lagi bagian yang salah, lalu ulangi.`; const tk = Object.keys(TINGKAT)[SESI.tk ?? 0]; H.teks += ` Ditempuh dengan kendali ${TINGKAT[tk][0]}.`; }
  else { H.judul = gagal ? 'Perjalanan berakhir' : 'Perjalanan selesai'; H.teks = gagal ? S[sebab] : n >= 90 ? 'Cara berkendaramu tertib.' : n >= 60 ? 'Lumayan. Masih ada kebiasaan yang perlu diperbaiki.' : 'Banyak pelanggaran. Coba pelajarannya dulu.'; }
  simpan(); setTimeout(() => bunyi(gagal || M === 'ujian' && n < 70 ? 'gagal' : 'menang'), bisu ? 420 : 0); tampilHasil(H);
}
function bangkit() { // motor berdiri lagi setelah jatuh
  const k = PM.k, luar = !LALIN.pem.e && LALIN.pem.jenis !== 'lapangan' && !LALIN.pem.simpang; Object.assign(k, { jatuh: 0, lean: 0, vl: 0, roll: 0, vr: 0, u: 0, w: 0, rr: 0, we: 0, hidup: false, gigi: 0, starter: 0 }); PM.inp.gas = KEN.gas = 0; KEN.kopling = KEN.stirP = KEN.stirB = 0; KEN.s.kopling = KEN.bantu = null; k.sejajar(); if (luar) kembaliKeJalan(true); jernihkanJalan(k, 7); pesan(mudah() ? 'Motor sudah berdiri. Tekan gas untuk jalan lagi.' : 'Motor sudah berdiri. Nyalakan lagi mesinnya.');
}
function kembaliKeJalan(diam, tuju) {
  const k = PM.k, P = LALIN.pem; if (G.layar !== 'main' || SESI.selesai) return; const jatuh = k.jatuh > 0; let q = tuju || SESI.titik; if (!tuju && (P.jenis !== 'lapangan' && (SESI.rute || SESI.mode === 'bebas') || !q)) { const R = SESI.rute, p = proyeksi(k.x, k.z, 6, {}), g = R ? R.seg.slice(R.i).find(x => p && x.e === p.e) || R.seg[R.i] : null, e = g ? g.e : p ? p.e : NET.merdekaBarat, a = g ? g.a : P.arah || 1, s = p && p.e === e ? p.s : a > 0 ? 0 : e.L; q = { e, s: clamp(s, e.trim0 + 7, e.L - e.trim1 - 9), a }; const sr = NET.rel[e.id]; if (sr && Math.abs(q.s - sr) < 12) q.s = sr - a * 14; if (dalamAir(e, q.s) > .2 && e.id === CEKUNG.id) { const m = P.e === e ? P.arah : a; q.a = m; q.s = tepiAir(m) - m * 9; } for (const H of HALANG) if (H.e === e && H.sisi === -a && Math.abs(q.s - H.s) < (H.henti || H.w) + 7) q.s = clamp(H.s + ((q.s - H.s) * a > H.w * .6 ? a * (H.w + 7) : -a * ((H.henti || H.w) + 9)), e.trim0 + 7, e.L - e.trim1 - 9); /* jangan dikembalikan ke depan halangan */ }
  const t0 = SESI.titik; keTitik(q); if (q.e) SESI.titik = t0; if (jatuh) { k.hidup = false; k.we = 0; } for (let i = 0; i < 40; i++) k.suspensi(1 / 240); jernihkanJalan(k, 10); if (!diam) pesan('Kembali ke jalan.');
}
function jagaPemain(dt) {
  const k = PM.k; SESI.pasirT = k.roda[0].tapak.jenis === 'penyelamat' && Math.abs(k.u) < .3 && k.jatuh <= 0 && !SESI.selesai ? (SESI.pasirT || 0) + dt : 0;
  if (SESI.pasirT > 1.6) { const blong = k.panasRem > .7; SESI.pasirT = 0; if (blong) puji('Tepat. Saat rem blong, jalur penyelamat memang tempatnya.'); else pesan('Jalur penyelamat khusus kendaraan yang remnya blong. Jangan dipakai berhenti.', 'kuning'); k.panasRem = Math.min(k.panasRem, .25); kembaliKeJalan(true, { e: PENYELAMAT.e, s: PENYELAMAT.s + 26, a: 1 }); if (blong) pesan('Remmu sudah dingin. Turun lagi pakai gigi rendah.'); }
  if (k.jatuh > 2.4 && Math.abs(k.u) < .15 && !SESI.selesai) bangkit(); if (Math.max(Math.abs(k.x), Math.abs(k.z)) > 610 || k.y < -30 || !isFinite(k.x)) { if (!isFinite(k.x)) k.set(-150, -50, 0); kembaliKeJalan(); } if (SESI.selesai && SESI.mode && PM.aktif && (SESI.akhirT -= dt) < 0) selesaiSesi(G.akhir || undefined);
}
function langkahMain(dt) {
  const k = PM.k, K = MESIN.kam.matrixWorld.elements; perbaruiKendali(dt); gelombang(k, dt); k.langkah(dt, PM.inp); cekTabrak(k, dt); perbaruiPem(); langkahLalin(dt, [-K[8], -K[10]]); langkahKejadian(dt); if (!SESI.selesai) pantauAturan(dt); olahKabar(); langkahSesi(dt); jagaPemain(dt);
}
function satuBingkai(dt) { // gambar satu bingkai permainan
  const { k, t, s } = PM, K = MESIN.kam; U.uWaktu.value += dt; MESIN.waktu += dt; gambarLalin(K); t.perbarui(k, s, dt); if (G.tenang) k.guncang = 0; perbaruiKamera(t, k, dt); rumputDekat(K); perbaruiKabut(dt, K.position); partikelLalin(dt); partikelPemain(k, dt); gambarPartikel(dt); HUJAN.material.uniforms.v.value.set(-Math.sin(k.yaw) * k.u, 0, -Math.cos(k.yaw) * k.u); posisiSurya(t.g.position); const sl = SET.spion && (KAMERA.mode > 0 || !k.sp.motor && K.aspect < 1.2); if (!KAMERA.mode || sl) lukisSpion(t, k); pilahJarak(K.position); lukisLayar(); lukisSpionLayar(sl);
}
function bingkai(t) {
  requestAnimationFrame(bingkai); if (document.hidden || G.sibuk || G.layar === 'rusak') return; const nyata = Math.max(.001, (t - G.tl) / 1000);
  if (G.layar === 'menu') { if (nyata < (SENTUH ? 1 / 32 : 1 / 62)) return; G.tl = t; if (!$('dSetel').open && !$('dBantu').open || nyata > .25) bingkaiMenu(Math.min(nyata, .05)); return; } if (G.layar !== 'main') return; G.tl = t; if (G.jeda) { if (G.atur) satuBingkai(Math.min(nyata, .05)); return; }        // panel kamera terbuka: dunia diam, pandangannya tetap digambar
  const dt = Math.min(nyata, .12), n = Math.ceil(dt / .034); try { for (let i = 0; i < n && !G.jeda && G.layar === 'main'; i++) langkahMain(dt / n); if (G.layar === 'main' && !G.jeda) { satuBingkai(dt); perbaruiHud(dt); perbaruiSuara(dt); } } catch (e) { if (!G.galat) console.error(e); G.galat = (G.galat || 0) + 1; } aturSkala(nyata * 1000);
}
function aturSkala(ms) { // turunkan ketajaman bila gerakan patah-patah, naikkan pelan bila lega
  ms = Math.min(ms, 250); if (MESIN.dekat > G.dekat) { MESIN.dekat = Math.max(G.dekat, MESIN.dekat - ms * .00012); rapatKabut(); }
  G.ft = lerp(G.ft, Math.min(ms, 120), .06); if (G.ft > 25) { G.lambat += ms; G.cepat = 0; } else if (G.ft < 17.6) { G.cepat += ms; G.lambat = 0; } else G.lambat = G.cepat = 0; if (G.lambat > 1300 && MESIN.skala < .8 && !MESIN.redup && MUTU.nama === 'ringan') { redupBayang(true); G.lambat = 0; } else if (G.lambat > 1300 && MESIN.skala > .56) { MESIN.skala = Math.max(.55, MESIN.skala - .12); G.lambat = 0; G.turun = (G.turun || 0) + 1; ukurUlang(); } else if (G.lambat > 2400 && G.ft > 36 && G.dekat > .5) { G.dekat -= .18; G.lambat = 0; } else if (G.cepat > 6000 && MESIN.skala < 1 && (G.turun || 0) < 5) { MESIN.skala = Math.min(1, MESIN.skala + .08); G.cepat = 0; ukurUlang(); }
}
