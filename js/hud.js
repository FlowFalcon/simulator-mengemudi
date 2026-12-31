'use strict';
// ── Tampilan di atas layar: kartu pelatih, pesan, peta, dan panel alat ───
const $ = id => document.getElementById(id);
const IKON = {
  seinKi: '<path d="M2.5 12 11 4v5h10v6H11v5z"/>', seinKa: '<path d="M21.5 12 13 4v5H3v6h10v5z"/>',
  starter: '<path class="g" d="M12 3.5v8M7 6.6a7.6 7.6 0 1 0 10 0"/>', helm: '<path d="M3.5 16v-3a8.500 8.500 0 0 1 17-.6V14h-9l1.600 3.500h7.400V20H7.500a4 4 0 0 1-4-4z"/>',
  sabuk: '<circle cx="12" cy="5" r="2.800"/><path class="g" d="M6.500 20.500v-6a5.500 5.500 0 0 1 11 0v6M7.500 19 16.500 11"/>', standar: '<circle class="g" cx="8.500" cy="13" r="6"/><path class="g" d="m12.500 9 5 11h4"/>',
  remTangan: '<circle class="g" cx="12" cy="12" r="6.800"/><path class="g" d="M10.300 15.500v-7h2.300a2.100 2.100 0 0 1 0 4.200h-2.300M3 6.500a10.500 10.500 0 0 0 0 11M21 6.500a10.500 10.500 0 0 1 0 11"/>',
  lampu: '<path d="M13 5c5 0 8 3 8 7s-3 7-8 7z"/><path class="g" d="M10 6.500 4 8.500M10 10.500l-7 2M10 14.500l-6 2M10 18.300l-5 1.700"/>', jauh: '<path d="M13 5c5 0 8 3 8 7s-3 7-8 7z"/><path class="g" d="M10 6H4M10 10H3M10 14H3M10 18H4"/>',
  kamera: '<path d="M4 7.500h4L9.500 5h5L16 7.500h4a1 1 0 0 1 1 1V18a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8.500a1 1 0 0 1 1-1zm8 2a3.600 3.600 0 1 0 0 7.200 3.600 3.600 0 0 0 0-7.200z"/>', klakson: '<path d="M3 9.500v5h3.500L15 20V4L6.500 9.500z"/><path class="g" d="M18 9a4.300 4.300 0 0 1 0 6M20.500 6.500a8 8 0 0 1 0 11"/>',
  tkiri: '<path class="g" d="M2 12s4-6.500 10-6.500S22 12 22 12s-4 6.500-10 6.500S2 12 2 12z"/><circle cx="8" cy="12" r="3.200"/>', tkanan: '<path class="g" d="M2 12s4-6.500 10-6.500S22 12 22 12s-4 6.500-10 6.500S2 12 2 12z"/><circle cx="16" cy="12" r="3.200"/>',
  dorong: '<path class="g" d="M12 3.500v12M6.500 10.500l5.500 5.500 5.500-5.500M5 20.500h14"/>', jeda: '<path d="M6.500 5h4v14h-4zM13.500 5h4v14h-4z"/>', hazard: '<path class="g" d="M12 4 21 19.500H3zM12 10.500 15.500 16.500h-7z"/>', mesin: '<path class="g" d="M7 9h3V6.500h5V9h3l2 2.500V17h-9l-2-2H7zM4 9.500v6M12.500 4.500h4"/>',
  tambah: '<path class="g" d="M12 5v14M5 12h14"/>', kurang: '<path class="g" d="M5 12h14"/>', maju: '<path class="g" d="m9 5 7 7-7 7"/>', mundur: '<path class="g" d="m15 5-7 7 7 7"/>', bintang: '<path d="m12 2.500 2.900 6.200 6.800.8-5 4.600 1.300 6.700L12 17.500l-6 3.300 1.300-6.700-5-4.600 6.800-.8z"/>',
  belok: '<path d="M17.500 21.500V12a3 3 0 0 0-3-3H10V3.500L2.500 10.500 10 17.500V13h3v8.500z"/>', lurus: '<path d="M9.700 21.500V11H5l7-8.500L19 11h-4.700v10.500z"/>', tiba: '<path d="M5 21.500v-19h2.500V4H19l-3 4.200 3 4.300H7.500v9z"/>',
  parkir: '<path class="g" d="M4 4h16v16H4z"/><path class="g" d="M10 16.500v-9h2.800a2.600 2.600 0 0 1 0 5.200H10"/>', netral: '<path class="g" d="M4 4h16v16H4z"/><path class="g" d="M9 16.500v-9l6 9v-9"/>', kopling: '<path class="g" d="M5 4.500l5.500 9M8.500 13.500h9.500v5.500H10z"/>',
  laci: '<path d="M4 4h6.500v6.500H4zM13.500 4H20v6.500h-6.500zM4 13.500h6.500V20H4zM13.500 13.500H20V20h-6.500z"/>', kembali: '<path class="g" d="M8.500 5 4 9.500 8.500 14M4.500 9.500H14a5 5 0 0 1 0 10H9"/>', tutup: '<path class="g" d="m5.500 5.500 13 13M18.500 5.500l-13 13"/>',
  atur: '<path class="g" d="M4 7h8.500M17.500 7H20M4 17h2.500M11.500 17H20"/><circle class="g" cx="15" cy="7" r="2.400"/><circle class="g" cx="9" cy="17" r="2.400"/>',
  setir: '<circle class="g" cx="12" cy="12" r="8.500"/><path class="g" d="M3.800 11h16.400M12 12.500V20"/><circle cx="12" cy="12" r="2.200"/>', setang: '<path class="g" d="M2 9.500h4l3.500 4h5l3.500-4h4"/><circle cx="12" cy="14" r="3"/>',
};
const ikonS = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${IKON[n]}</svg>`;
const bintangHtml = n => `<span class="bintang" role="img" aria-label="${n} dari 3 bintang">${[1, 2, 3].map(i => `<svg viewBox="0 0 24 24" class="${i <= n ? 'on' : ''}">${IKON.bintang}</svg>`).join('')}</span>`;
const isiJika = (el, n, v) => { if (el['_' + n] !== v) { el['_' + n] = v; el[n] = v; } }, gayaJika = (el, n, v) => { if (el['_g' + n] !== v) { el['_g' + n] = v; el.style.setProperty(n, v); } }, kelasJika = (el, n, v) => { v = !!v; if (el['_k' + n] !== v) { el['_k' + n] = v; el.classList.toggle(n, v); } }, sembunyi = (el, v) => { if (el.hidden !== v) el.hidden = v; };

// ── Kartu pelatih: satu langkah, tombolnya, dan nilai ──
const KTU = { L: null, i: 0, n: 0, t: 0, papan: null, sorot: [], sorotT: [], besarT: 0, konT: 0, gasT: 0, diamT: 0, gigiT: 0, turT: 0, aksi: '', nilaiT: 0, nilaiN: 0, nilaiR: '' };
function sorotTombol(d, tambahan) { // tombol sentuh yang dipakai langkah ini berpendar
  if (tambahan) KTU.sorotT = d; else KTU.sorotL = d; const B = KEN.papan ? [] : [...new Set([...(KTU.sorotL || []), ...KTU.sorotT])].map(id => id && id !== 'bAksi' ? $(id) : null).filter(e => e && !e.hidden && !e.classList.contains('tak')); for (const e of KTU.sorot) if (!B.includes(e)) e.classList.remove('sorot'); for (const e of B) e.classList.add('sorot'); KTU.sorot = B;
}
function lukisKunci() {
  const L = KTU.L, m = PM.k.sp.motor, ujian = SESI.mode === 'ujian', K = L && !ujian ? (L.k || []).map(q => KUNCI[q](m)) : []; KTU.papan = KEN.papan; sorotTombol(K.map(q => q[2]));
  $('kK').innerHTML = K.map(([t, l, id]) => { if (KEN.papan) return `<span>${t.split(' ').map(x => `<kbd>${x}</kbd>`).join('')}${l}</span>`; const s = $(id) && $(id).querySelector(':scope>svg'); return id && id !== 'bAksi' ? `<span>${s ? s.outerHTML : ''}${l}</span>` : ''; }).join(''); $('kK').hidden = !$('kK').childElementCount;
}
const teksL = L => typeof L.t === 'function' ? L.t() : L.t;
function tampilKartu(L, i, n) { Object.assign(KTU, { L, i, n, t: 0 }); $('kartu').hidden = false; kelasJika($('kartu'), 'ringkas', false); isiJika($('kNo'), 'textContent', `${SESI.mode === 'ujian' ? 'Materi' : 'Langkah'} ${i + 1} dari ${n}`); const t = teksL(L); isiJika($('kT'), 'textContent', t); lukisKunci(); $('kB').hidden = true; aturTataLetak(); ucap(t, true); }
function kartuJalan(p, L) { // dipanggil tiap bingkai; kartu mengecil begitu petunjuknya sempat dibaca
  if (KTU.papan !== KEN.papan) lukisKunci(); if (typeof L.t === 'function' && LALIN.t - KTU.t > .5) { KTU.t = LALIN.t; isiJika($('kT'), 'textContent', L.t()); } kelasJika($('kartu'), 'ringkas', !L.ajar && (SESI.tl > 8 || SESI.tl > 3 && LALIN.pem.v > 3)); if (p !== null) { sembunyi($('kB'), false); gayaJika($('kP'), 'width', Math.round(p * 100) + '%'); }
}

// ── Pemberitahuan: satu tempat, satu pesan. Yang lebih penting didahulukan ──
const KBR = { e: null, t: '', p: -1, sampai: 0, antre: null }, PRIO = { merah: 2, kuning: 2, nasihat: 1, hijau: 0, '': 0 };
function kabari(t, w = '', o = {}) { // true bila tampil; pesan yang kalah penting dilewatkan, bukan ditumpuk
  const kini = performance.now(), p = o.p ?? PRIO[w], lama = o.lama || 1500 + t.length * 46, K = KBR, ada = K.e && kini < K.sampai; if (ada && K.t === t) { K.sampai = Math.max(K.sampai, kini + lama * .6); return true; }
  if (ada && K.p > p) { if (p > 1) K.antre = { t, w, o, batas: kini + 3000 }; return false; } const e = document.createElement('p'); if (w) e.className = w; if (o.judul) { const b = document.createElement('b'); b.textContent = o.judul; e.append(b); } e.append(t); $('kabar').replaceChildren(e); Object.assign(K, { e, t, p, sampai: kini + lama }); return true;
}
function resetKabar() { $('kabar').replaceChildren(); Object.assign(KBR, { e: null, t: '', p: -1, sampai: 0, antre: null }); Object.assign(KTU, { nilaiT: 0, nilaiN: 0, nilaiR: '', sorotT: [] }); $('besar').hidden = true; }
const pesan = (t, w = '', lama) => kabari(t, w, { lama });
function kondisi(t) { if (t) { if (KBR.t !== t || KBR.p !== 3) kabari(t, 'kuning', { p: 3, lama: 1e9 }); } else if (KBR.p === 3) KBR.sampai = 0; }       // bertahan selama keadaannya belum berubah
function tampilNasihat(t, judul) { const l = 2400 + t.length * 50, ya = kabari(t, 'nasihat', { judul, lama: l }); if (ya) { SESI.nasihatT = LALIN.t + l / 1000; bunyi('titik'); ucap(judul ? judul + '. ' + t : t); } return ya; }
function tampilLanggar(P, n, ket, judul) { // nilai hanya berkedip sebentar di kartu; penjelasan lengkap ada di layar hasil
  const r = P.r, j = judul || P.j; if (SESI.mode !== 'bebas') { const lagi = performance.now() < KTU.nilaiT; KTU.nilaiN = (lagi ? KTU.nilaiN : 0) + n; KTU.nilaiR = lagi && KTU.nilaiR !== r ? '' : r; KTU.nilaiT = performance.now() + 2400; }
  if (SET.kabar === 'lengkap') kabari(`${ket || P.s}${P.p && SESI.mode !== 'ujian' ? ` ${P.p}.` : ''}`, 'merah', { judul: j, lama: 4200 }); else if (SESI.mode === 'bebas') kabari(j + '.', 'kuning', { p: 0, lama: 2000 });
}
function tampilBesar(t) { const b = $('besar'); b.textContent = t; b.hidden = false; KTU.besarT = performance.now() + 1100; }
function kilatMerah(v) { if (MESIN.pasca) { const u = MESIN.pasca.gabung.uniforms.merah; u.value = Math.max(u.value, v); } }

// Mengapa kendaraan tidak mau jalan. a: 1 berarti tombol aksi sudah menunjukkannya, s: tombol yang disorot
function sebabDiam() {
  const { k, s } = PM, m = k.sp.motor, t = k.sp.trans, b = (a, c) => KEN.papan ? `${a} (${c})` : a, L = SESI.langkah[SESI.i], kk = L && L.k || [], v = Math.abs(k.u); if (k.jatuh > 0) return { t: 'Motor jatuh. Sebentar lagi berdiri.' }; if (k.starter > 0 || SESI.selesai || L && L.ajar) return null;
  if (BTU.buntu && v < 5) { const n = SESI.navi, d = n && n.belok; return { t: d ? `Nyalakan ${b(d < 0 ? 'sein kiri' : 'sein kanan', kSein(d))} untuk belok.` : `Ujung jalan. ${KEN.papan ? `Tekan ${kSein(-1)} untuk belok kiri atau ${kSein(1)} untuk belok kanan.` : 'Nyalakan sein kiri atau kanan untuk memilih arah.'}`, s: d ? [d < 0 ? 'tbSeinKi' : 'tbSeinKa'] : ['tbSeinKi', 'tbSeinKa'] }; }
  if (BTU.tunggu && v < 1.5 && KTU.gasT > .2) return { t: 'Beri jalan dulu. Tunggu jalan raya kosong.' };
  if (BTU.celah && v < 2 && KTU.gasT > .2) return { t: `Tunggu celah untuk pindah ke lajur ${s.sein < 0 ? 'kiri' : 'kanan'}.` };
  if (BTU.pelan > 4 && BTU.ekor) return s.sein > 0 ? { t: 'Tunggu jalur lawan kosong, lalu lewati.' } : { t: `${BTU.ekor.jenis === 'becak' ? 'Becak' : 'Gerobak'} di depan pelan. Nyalakan ${b('sein kanan', kSein(1))} untuk melewatinya.`, s: ['tbSeinKa'] };
  { const H = PROYEK.H, P = LALIN.pem; if (H && P.e === H.e && v < 1 && H.buka !== P.arah) { const j = jarakHenti(H, P, P.arah); if (j > -3 && j < 14) return { t: 'Tunggu papan hijau dari petugas.' }; } }
  if (!mudah()) {
    const kop = kopSendiri(), tk = b('Tekan kopling', 'Shift'); if (!k.hidup) return KTU.diamT > 1.6 ? kop && k.gigi && KEN.kopling < .62 ? { t: `Mesin mati. ${tk}, lalu nyalakan lagi.`, s: ['tsKopling'] } : { t: 'Mesin mati.', a: 1 } : null; if (s.remTangan && (v > 2.5 || KTU.gasT > .7)) return { t: 'Rem tangan masih aktif.', a: 1 };
    if ((k.tuas === 'R' || k.gigi < 0) && KTU.gasT > .25 && KTU.gasT < 4 && !kk.includes('mundur')) return { t: t === 'at' ? `Tuas di R, mobil mundur. Untuk maju, ${b('pindahkan ke D', '1')}.` : `Gigi mundur masuk. Untuk maju, berhenti, lalu ${b('masuk gigi 1', '1')}.` };
    if (KTU.gasT > .7 && v < .5) { if (t === 'at' && 'PN'.includes(k.tuas)) return { t: `Tuas masih di ${k.tuas}.`, a: 1 }; if (k.sp.gears && t !== 'at' && !k.gigi) return kop && KEN.kopling < .62 ? { t: `Gigi masih netral. ${tk}, lalu ${b('masuk gigi 1', '1')}.`, s: ['tsKopling', 'tsNaik'] } : { t: 'Gigi masih netral.', a: 1 }; if (kop && KEN.s.kopling !== null && KEN.kopling > .7) return { t: 'Kopling masih ditekan. Geser ke atas pelan-pelan sampai motor mulai bergerak.'.replace('motor', m ? 'motor' : 'mobil'), s: ['tsKopling'] }; }
  }
  if (KTU.gasT > 1.2 && v < .5 && (KEN.rem > .2 || KEN.remDepan > .2)) return { t: 'Rem masih ditekan. Lepas remnya.', s: ['tsRem'] }; return null;
}
function saranGigi(dt) { // gigi yang sebaiknya dipakai: kotaknya menyala kuning di panel
  const { k, inp } = PM, sp = k.sp, r = k.rpm(), g = sp.gears; if (!bergigi() || !g || SESI.mode === 'ujian') return 0;
  const turun = k.hidup && Math.sin(k.lereng || 0) < -.055 && k.u > 3 && (KEN.rem > .1 || KEN.remDepan > .1 || k.panasRem > .4); KTU.turT = turun ? Math.min(3, KTU.turT + dt) : Math.max(0, KTU.turT - dt);        // di turunan, gigi rendah ikut menahan laju
  if (KTU.turT > 1.4) { if (sp.trans === 'at') { if (k.tuas === 'D') return '2'; if (k.tuas === '2' && k.panasRem > .5) return 'L'; } else if (k.gigi > 1 && !(k.putus > 0) && r * g[k.gigi - 2] / g[k.gigi - 1] < sp.red * .72) return k.gigi - 1; }
  const a = sp.trans !== 'at' && k.gigi > 0 && KEN.kopling < .2 && !(k.putus > 0), n = r / sp.red;
  KTU.gigiT = a && n > .74 && inp.gas > .15 ? Math.max(0, KTU.gigiT) + dt : a && k.gigi > 1 && r < sp.idle * (sp.motor ? 1.35 : 1.3) && inp.gas > .05 ? Math.min(0, KTU.gigiT) - dt : 0; return KTU.gigiT > .9 && KTU.turT < .5 && k.gigi < sp.gears.length ? k.gigi + 1 : KTU.gigiT < -.8 ? k.gigi - 1 : 0;
}

// ── Peta kecil ──
const PETA = { t: 0, jalan: null };
function buatPeta() { PETA.jalan = NET.ruas.map(e => { const p = new Path2D(); for (let i = 0; i < e.n; i += 2) p[i ? 'lineTo' : 'moveTo'](e.X[i], e.Z[i]); p.lineTo(e.X[e.n - 1], e.Z[e.n - 1]); return { e, p, w: e.half * 2 }; }); }
function lukisPeta() {
  const c = $('peta'), g = c.getContext('2d'), k = PM.k, W = c.width, R = SESI.rute, z = W / (U.uMalam.value > .5 ? 170 : 190) * (Math.abs(k.u) > 11 ? .86 : 1), P = LALIN.pem; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = P.e && ['desa', 'gunung', 'kampung', 'lingkar', 'kelok', 'puncak', 'pintas'].includes(P.e.tipe) ? '#35503c' : '#3b4744'; g.fillRect(0, 0, W, W);
  g.translate(W / 2, W * .60); g.rotate(k.yaw); g.scale(z, z); g.translate(-k.x, -k.z); g.lineCap = 'round'; g.lineJoin = 'round';
  g.fillStyle = '#59645f'; g.fillRect(LAP.x - LAP.hx, LAP.z - LAP.hz, LAP.hx * 2, LAP.hz * 2); g.strokeStyle = '#59645f'; g.lineWidth = 8; g.beginPath(); g.moveTo(LAP.x, LAP.z); g.lineTo(LAP.x, 0); g.stroke();
  for (const q of PETA.jalan) { g.strokeStyle = '#1f2826'; g.lineWidth = q.w + 3.4; g.stroke(q.p); } for (const q of PETA.jalan) { g.strokeStyle = '#eef1ee'; g.lineWidth = Math.max(q.w, 5.4); g.stroke(q.p); }
  g.strokeStyle = '#111'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(REL.x0, REL.z); g.lineTo(REL.x1, REL.z); g.stroke(); g.setLineDash([5, 5]); g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.stroke(); g.setLineDash([]);
  if (R && !SESI.selesai) { g.strokeStyle = '#1674ff'; g.lineWidth = 4.6; g.beginPath(); for (let i = R.i; i < R.seg.length; i++) { const { e, a } = R.seg[i], s0 = i === R.i ? (P.e === e ? P.s : proyeksi(k.x, k.z, 3, _k3)?.e === e ? _k3.s : a > 0 ? 0 : e.L) : a > 0 ? 0 : e.L, s1 = i === R.seg.length - 1 ? R.akhir : a > 0 ? e.L : 0, n = Math.max(1, Math.ceil(Math.abs(s1 - s0) / 5)); for (let j = 0; j <= n; j++) { const q = titik(e, lerp(s0, s1, j / n), 0, _k4); g[i === R.i && !j ? 'moveTo' : 'lineTo'](q.x, q.z); } } g.stroke(); const u = R.seg[R.seg.length - 1], q = titik(u.e, R.akhir, 0, _k4); g.fillStyle = '#c8102e'; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(q.x, q.z, 6, 0, TAU); g.fill(); g.stroke(); }
  for (const A of LALIN.ag) if (A.jarak < 120) { g.fillStyle = A.ambulans ? '#e01226' : A.J.motor ? '#6b7672' : '#2f3a38'; g.beginPath(); g.arc(A.x, A.z, A.ambulans ? 4 : A.J.motor ? 1.5 : 2.4, 0, TAU); g.fill(); }
  const K = LALIN.kereta; if (K) { g.strokeStyle = '#d8461f'; g.lineWidth = 5; g.lineCap = 'butt'; g.beginPath(); g.moveTo(K.x, REL.z); g.lineTo(K.x - K.arah * KERETA.P, REL.z); g.stroke(); }
  g.setTransform(1, 0, 0, 1, W / 2, W * .60); g.beginPath(); g.moveTo(0, -22); g.lineTo(15, 17); g.lineTo(0, 9); g.lineTo(-15, 17); g.closePath(); g.fillStyle = '#f7c500'; g.strokeStyle = '#111'; g.lineWidth = 4; g.stroke(); g.fill();
  const u = k.yaw, r = W * .43, ux = Math.sin(u) * r, uy = -Math.cos(u) * r; g.setTransform(1, 0, 0, 1, W / 2 + clamp(ux, -r * .98, r * .98), W / 2 + clamp(uy, -r * .98, r * .98)); g.fillStyle = '#14191b'; g.beginPath(); g.arc(0, 0, 17, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.font = '800 23px Overpass, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('U', 0, 2);
}

// ── Panel alat ──
const GIGI_L = { cvt: null, bebek: ['N', '1', '2', '3', '4'], at: ['P', 'R', 'N', 'D', '2', 'L'], motor: ['1', 'N', '2', '3', '4', '5', '6'], mobil: ['1', '3', '5', '2', '4', 'R'] };
function siapkanHud() { // sesuaikan panel dan tombol dengan kendaraan dan tingkat kendali
  const sp = PM.k.sp, m = sp.motor, t = sp.trans, mn = t === 'manual', st = !KEN.papan, ny = nyata(), kop = mn && ny, gg = bergigi(), G = gg ? mn && !m && st ? ['R', 'N', '1', '2', '3', '4', '5'] : GIGI_L[mn ? m ? 'motor' : 'mobil' : t] : null, g = $('gigi'), B = document.body.classList;
  g.hidden = !G; g.className = mn && !m ? 'h' : ''; g.innerHTML = (G || []).map(x => `<span data-g="${x}">${x}</span>`).join(''); PETA.gg = [...g.children]; $('rpmT').hidden = st && gg;
  $('pedal').innerHTML = [kop && ['kopling', 'Kopling', '#fff', 'Tahan X untuk menekan sampai tingkat ini, Shift untuk penuh'], ['rem', m && ny ? 'Rem blk' : 'Rem', '#ff5a4d'], m && ny && ['remDepan', 'Rem dpn', '#ff5a4d'], ['gas', 'Gas', '#2fe06f']].filter(Boolean).map(([n, l, w, j]) => `<div class="pd${n === 'kopling' ? ' kop' : ''}" data-n="${n}" role="slider" aria-label="Tingkat ${l}" aria-valuemin="0" aria-valuemax="100" title="${j || 'Klik atau geser untuk memilih seberapa dalam pedal ini diinjak'}" style="--w:${w}"><div class="trek"><i></i>${BAGIAN.slice(0, 5).map(q => `<u style="bottom:${q[0] * 100}%"></u>`).join('')}<b></b></div><span>${l}</span><em></em></div>`).join(''); PETA.pd = [...$('pedal').children].map(e => ({ e, n: e.dataset.n, b: e.querySelector('b'), l: e.querySelector('em'), x: -1 }));
  $('lampu').innerHTML = [['mesin', 'k'], ['lampu', 'h'], ['jauh', 'b'], [m ? 'helm' : 'sabuk', 'm'], [m ? 'standar' : 'remTangan', 'm'], ['hazard', 'm']].map(([n, w]) => `<svg viewBox="0 0 24 24" data-i="${n}" data-w="${w}">${IKON[n]}</svg>`).join(''); PETA.lp = Object.fromEntries([...$('lampu').children].map(e => [e.dataset.i, e]));
  $('tsKopling').hidden = !kop; $('tsRemD').hidden = !(m && ny); $('tsGigi').hidden = !gg; $('tsNetral').hidden = t === 'at'; B.toggle('tigaP', !!(m && ny)); B.toggle('adaGigi', gg); $('tsNaik').innerHTML = ikonS(t === 'at' ? 'maju' : 'tambah'); $('tsTurun').innerHTML = ikonS(t === 'at' ? 'mundur' : 'kurang'); $('tsRem').querySelector('em').textContent = m && ny ? 'Rem blk' : 'Rem'; $('bMundur').classList.add('tak'); $('tsKlakson').hidden = false;
  $('tsStir').hidden = SET.belok !== 'geser'; $('arahT').hidden = SET.belok !== 'tombol'; $('tsStir').firstElementChild.innerHTML = ikonS(m ? 'setang' : 'setir'); PETA.pt = ['tsGas', 'tsRem', 'tsRemD'].map((id, i) => { const e = $(id); return { e, l: e.querySelector('.nilai'), n: ['gas', 'rem', 'remDepan'][i] }; }); PETA.kd = (st ? [['tsKopling', 'kopling'], ['tsRem', 'rem'], ['tsRemD', 'remDepan']].map(([id, n]) => ({ e: $(id).querySelector('em'), n })) : PETA.pd.map(q => ({ e: q.e.querySelector('span'), n: q.n }))).filter(q => q.n !== 'gas').map(q => { q.e._textContent = undefined; return { ...q, t: q.e.textContent }; }); lukisLaci(); PETA.papan = KEN.papan; PETA.lbr = 0; PETA.t = 0; KTU.konT = 0;
}
function gantiTingkat(n) { // boleh diganti kapan saja, juga di tengah pelajaran
  if (!TINGKAT[n] || SET.tingkat === n) return; SET.tingkat = n; if (G.layar !== 'main') return; SESI.tk = Math.min(SESI.tk ?? 9, Object.keys(TINGKAT).indexOf(n)); Object.assign(KEN, { tahan: 0, mundur: 0, bantu: null }); KEN.s.kopling = null; resetBantu(); if (SESI.langkah.length && !SESI.selesai) { const id = SESI.langkah[SESI.i].id, ke = SESI.langkah.slice(0, SESI.i).filter(L => L.id === id).length, B = susunLangkah(SESI.jenis); let c = 0, i = B.findIndex(L => L.id === id && c++ === ke); if (i < 0) i = clamp(SESI.i, 0, B.length - 1); SESI.langkah = B; if (B[i].id === id) { SESI.i = i; siapkanHud(); tampilKartu(B[i], i, B.length); return; } siapkanHud(); mulaiLangkah(i); } else { siapkanHud(); sorotTombol([]); aturTataLetak(); }
}

// ── Laci: tombol yang jarang dipakai, hanya di layar sentuh ──
const LACI = [['lampu', 'Lampu', () => AKSI.lampuPutar()], ['kamera', 'Kamera', () => AKSI.kamera()], ['atur', 'Atur kamera', () => { bukaLaci(false); bukaAturKamera(); }], ['hazard', 'Hazard', () => AKSI.hazard()], ['starter', 'Starter', () => AKSI.starter()], ['perlengkapan', '', () => AKSI.sabuk()], ['standar', '', () => AKSI.standar()], ['dorong', 'Dorong mundur', 0, 1], ['kembali', 'Ke jalan', () => { bukaLaci(false); AKSI.keJalan(); }], ['tutup', 'Tutup', () => bukaLaci(false)]];
function lukisLaci() {
  const m = PM.k.sp.motor; for (const e of $('laciIsi').children) { const n = e.dataset.n, i = n === 'perlengkapan' ? m ? 'helm' : 'sabuk' : n === 'standar' && !m ? 'remTangan' : n; if (n === 'dorong') e.hidden = !m; e.innerHTML = ikonS(i) + `<span>${n === 'perlengkapan' ? m ? 'Helm' : 'Sabuk' : n === 'standar' ? m ? 'Standar' : 'Rem tangan' : LACI.find(q => q[0] === n)[1]}</span>`; }
}
function bukaLaci(v) { const e = $('laci'); v = v ?? e.hidden; e.hidden = !v; $('bLaci').setAttribute('aria-expanded', v); }
function buatTombolSentuh() {
  const skala = `<div class="skala">${[[25, '¼', ''], [100 / 3, '⅓', 'd'], [50, '½', 't'], [200 / 3, '⅔', 'd'], [75, '¾', ''], [100, '', 't']].map(([b, l, c]) => `<u class="${c}" style="bottom:${b}%"><s>${l}</s></u>`).join('')}</div>`; $('pdl').innerHTML = [['tsRem', 'Rem'], ['tsRemD', 'Rem dpn'], ['tsGas', 'Gas']].map(([id, n]) => `<div class="ts pedal" id="${id}" role="slider" aria-label="${n}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div class="wadah"><i></i>${skala}<em>${n}</em></div><b class="nilai"></b></div>`).join('');
  $('laciIsi').innerHTML = LACI.map(([n]) => `<button data-n="${n}"></button>`).join(''); for (const [id, n] of [['bJeda', 'jeda'], ['bLaci', 'laci'], ['kSL', 'seinKi'], ['kSR', 'seinKa'], ['tbSeinKi', 'seinKi'], ['tbSeinKa', 'seinKa'], ['tsKlakson', 'klakson'], ['tsKi', 'mundur'], ['tsKa', 'maju']]) $(id).innerHTML = ikonS(n);
  const ketuk = (e, f, lepas) => tahan(e, () => { if (PM.aktif) f(); }, lepas || (() => { })); ketuk($('tbSeinKi'), () => AKSI.sein(-1)); ketuk($('tbSeinKa'), () => AKSI.sein(1)); ketuk($('bMundur'), () => AKSI.mundur()); ketuk($('bAksi'), () => AKSI.aksi()); ketuk($('tsNaik'), () => AKSI.gigiNaik()); ketuk($('tsTurun'), () => AKSI.gigiTurun()); ketuk($('tsNetral'), () => AKSI.gigiKe(0));
  for (const [n, , f, lama] of LACI) { const e = $('laciIsi').querySelector(`[data-n=${n}]`); if (lama) ketuk(e, () => { KEN.s.dorong = 1; }, () => { KEN.s.dorong = 0; }); else ketuk(e, f); }
  $('bJeda').addEventListener('click', () => jedaSesi(true)); $('bLaci').addEventListener('click', () => bukaLaci()); $('kanvas').addEventListener('pointerdown', () => bukaLaci(false));
  { // penanda tingkat pedal di panel: klik atau geser untuk memilih
    const kt = $('pedal'); let q = null; const f = e => { const r = q.querySelector('.trek').getBoundingClientRect(), x = dekatBagian(clamp((r.bottom - e.clientY) / r.height)), n = q.dataset.n; if (x !== SET[BATAS[n]]) { KEN.t.kopling = 0; aturBatas(n, x); } }, l = () => { q = null; };
    kt.addEventListener('pointerdown', e => { q = e.target.closest('.pd'); if (!q) return; try { kt.setPointerCapture(e.pointerId); } catch (_) { } e.preventDefault(); f(e); }); kt.addEventListener('pointermove', e => { if (q) f(e); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) kt.addEventListener(n, l);
  }
}
function posisiSpion() { // letak spion layar, supaya tidak tertutup kartu, peta, atau tombol
  const a = $('kartu'), b = $('kanan'), c = document.body.classList; if (c.contains('sentuh') && !c.contains('tegak')) { const r = $('kabar').getBoundingClientRect(); SPION.atas = r.top + 50; SPION.kiri = r.left; SPION.kanan = innerWidth - r.right; return; }        // HP rebah: di antara kartu dan peta, di bawah pemberitahuan
  SPION.kiri = SPION.kanan = 10; SPION.atas = Math.max(a.hidden ? 60 : a.offsetTop + a.offsetHeight, b.offsetTop + b.offsetHeight) + 12;
}
function aturTataLetak() { // tegak, rebah, sentuh, atau papan ketik
  const w = innerWidth, h = innerHeight, b = document.body, st = !KEN.papan, tg = h > w * 1.02 && w < 760, mn = PM.aktif || G.layar === 'main', menuBawah = matchMedia('(max-width:760px) and (orientation:portrait)').matches, menuBelah = !menuBawah && matchMedia('(max-height:480px) and (orientation:landscape)').matches; b.classList.toggle('sentuh', st); b.classList.toggle('tegak', tg); b.classList.toggle('main', mn); PETA.lbr = 0;
  const p = $('panggung').style; let kiri = 0, bawah = 0, kanan = 0; if (G.layar === 'menu') { const r = $('menu').getBoundingClientRect(); if (menuBawah) bawah = r.height - 12; else if (menuBelah) { const q = $('mKend').getBoundingClientRect(); bawah = h - q.top; kanan = w - q.right; } else kiri = r.width; } else if (mn && st && tg) bawah = $('bawah').offsetHeight; const B = mn ? $('bawah').offsetHeight : 0; document.documentElement.style.setProperty('--panel', B + 'px'); p.left = kiri + 'px'; p.right = kanan + 'px'; p.bottom = bawah + 'px'; PETA.belah = menuBelah; PETA.bawah = bawah;
  posisiSpion(); if (MESIN.r && (MESIN.w !== $('kanvas').clientWidth || MESIN.h !== $('kanvas').clientHeight)) ukurUlang();
}
const keadaanPedal = (k, n) => n === 'kopling' ? k.panasKop > .7 ? 'Panas' : '' : k.panasRem > .85 ? 'Panas' : k.basahRem > .4 ? 'Basah' : '';        // ditulis di bawah pedalnya
function perbaruiHud(dt) {
  const { k, s } = PM, sp = k.sp, kini = performance.now(), v = Math.abs(k.u) * 3.6, kd = (MESIN.waktu * 1.45) % 1 < .5, r = k.rpm(), P = LALIN.pem, st = !KEN.papan; if (PETA.papan !== KEN.papan) { siapkanHud(); lukisKunci(); aturTataLetak(); }
  isiJika($('kV'), 'textContent', String(Math.round(v))); gayaJika($('kR'), 'transform', `scaleX(${clamp(r / sp.red / 1.06).toFixed(2)})`); isiJika($('kRt'), 'textContent', (Math.round(r / 50) * 50).toLocaleString('id-ID') + ' rpm'); kelasJika($('kSL'), 'on', kd && (s.sein < 0 || s.hazard)); kelasJika($('kSR'), 'on', kd && (s.sein > 0 || s.hazard));
  const gg = sp.trans === 'at' ? k.tuas : k.gigi < 0 ? 'R' : k.gigi === 0 ? 'N' : String(k.gigi), sg = saranGigi(dt), sn = sg && (sp.trans === 'at' || sg > k.gigi); for (const e of PETA.gg) { kelasJika(e, 'on', e.dataset.g === gg); kelasJika(e, 'saran', sg && e.dataset.g === String(sg)); } if (st) { kelasJika($('tsNaik'), 'saran', sn); kelasJika($('tsTurun'), 'saran', sg && !sn); }
  isiJika($('kGt'), 'textContent', KEN.tahan && k.lereng > .05 ? 'Rem menahan' : sp.trans === 'cvt' ? 'Matic' : sp.trans === 'at' ? { P: 'Parkir', R: 'Mundur', N: 'Netral', D: 'Jalan', 2: 'Gigi rendah', L: 'Gigi rendah' }[gg] : gg === 'N' ? 'Netral' : gg === 'R' ? 'Mundur' : 'Gigi ' + gg);
  const L = PETA.lp, lm = (n, o) => { const e = L[n]; if (e) kelasJika(e, e.dataset.w, o); }; lm('mesin', !k.hidup); lm('lampu', s.lampu); lm('jauh', s.jauh); lm(sp.motor ? 'helm' : 'sabuk', !s.sabuk); lm(sp.motor ? 'standar' : 'remTangan', sp.motor ? s.standar : s.remTangan); lm('hazard', s.hazard && kd);
  if (st) {
    if (SET.belok === 'geser') { PETA.lbr = PETA.lbr || $('tsStir').clientWidth * .5 - 32; gayaJika($('tsStir').firstElementChild, 'transform', `translateX(${(KEN.stirP * PETA.lbr).toFixed(0)}px) rotate(${(KEN.stirP * 60).toFixed(0)}deg)`); }
    for (const q of PETA.pt) { const x = KEN[q.n]; gayaJika(q.e, '--v', x.toFixed(2)); kelasJika(q.e, 'ada', x > .01); isiJika(q.l, 'textContent', namaBagian(KEN.s[q.n] ?? x)); }
    if (!$('tsKopling').hidden) { const e = PETA.kpb || (PETA.kpb = $('tsKopling').querySelector('b')), x = KEN.kopling; gayaJika(e, '--v', x.toFixed(3)); isiJika(e, 'textContent', x < .02 ? 'Lepas' : namaBagian(x)); }
    kelasJika($('tbSeinKi'), 'on', kd && (s.sein < 0 || s.hazard)); kelasJika($('tbSeinKa'), 'on', kd && (s.sein > 0 || s.hazard)); if (mudah()) { const mj = KEN.mundur || k.gigi < 0 || k.tuas === 'R'; kelasJika($('bMundur'), 'tak', !(v < 2.2 && k.hidup || mj)); kelasJika($('bMundur'), 'on', mj); }
    if (!$('laci').hidden) for (const e of $('laciIsi').children) kelasJika(e, 'on', { lampu: s.lampu, hazard: s.hazard, starter: k.hidup, perlengkapan: s.sabuk, standar: sp.motor ? s.standar : s.remTangan }[e.dataset.n]);
  } else for (const q of PETA.pd) { const x = q.n === 'kopling' && KEN.t.kopling ? KEN.kopT : SET[BATAS[q.n]]; gayaJika(q.e, '--v', (KEN[q.n] || 0).toFixed(2)); if (q.x !== x) { q.x = x; q.b.style.bottom = x * 100 + '%'; q.l.textContent = namaBagian(x) || 'Lepas'; q.e.setAttribute('aria-valuenow', Math.round(x * 100)); q.e.setAttribute('aria-valuetext', namaBagian(x)); } kelasJika(q.e, 'ubah', KEN.ubah === q.n && kini < KEN.ubahT); }
  // keadaan, tombol aksi, dan pemberitahuan
  KTU.diamT = k.hidup ? 0 : KTU.diamT + dt; KTU.gasT = KEN.t.gas || KEN.s.gas > .15 ? KTU.gasT + dt : 0;
  if ((KTU.konT -= dt) < 0) { KTU.konT = .12; if (KAMERA.mode > 0) posisiSpion(); const a = aksiSaran(), key = a ? a.t : ''; if (KTU.aksi !== key) { KTU.aksi = key; if (a) { $('bAksi').querySelector('svg').innerHTML = IKON[a.i]; $('bAksi').querySelector('span').textContent = a.t; } sembunyi($('bAksi'), !a); } const d = sebabDiam(), perlu = d && !(d.a && a && SET.kabar !== 'lengkap'); kondisi(perlu ? d.t : ''); kelasJika($('bAksi'), 'sorot', a && (d && d.a || KTU.gasT > .5)); kelasJika($('kabar'), 'naik', !!a); kelasJika($('tsRem'), 'awas', KTU.awas = perluRem()); for (const q of PETA.kd) { const t = keadaanPedal(k, q.n); isiJika(q.e, 'textContent', t || q.t); kelasJika(q.e, 'gawat', t); } if (!st) for (const q of PETA.pd) if (q.n === 'rem') kelasJika(q.e, 'awas', KTU.awas); const S = d && d.s || []; if (S.join() !== KTU.sorotT.join()) sorotTombol(S, true); }
  if (KBR.e && kini > KBR.sampai) { const q = KBR.antre; KBR.e.remove(); KBR.e = KBR.antre = null; KBR.p = -1; KBR.t = ''; if (q && kini < q.batas) kabari(q.t, q.w, q.o); } if (!$('besar').hidden && kini > KTU.besarT) $('besar').hidden = true;
  { const t = kini < KTU.nilaiT; isiJika($('kNilai'), 'textContent', t ? `−${KTU.nilaiN}${KTU.nilaiR ? ' ' + KTU.nilaiR : ''}` : `Nilai ${ATR.nilai}`); kelasJika($('kNilai'), 'turun', t); }
  if ((PETA.t -= dt) < 0) { PETA.t = MUTU.nama === 'ringan' ? .12 : .06; lukisPeta(); const e = P.e; isiJika($('jalan'), 'textContent', P.jenis === 'lapangan' ? 'Lapangan latihan' : e ? e.nama : P.simpang ? 'Persimpangan' : Math.abs(k.x - LAP.x) < 8 && k.z < 0 && k.z > LAP.z ? 'Gerbang lapangan' : 'Luar jalan'); sembunyi($('batas'), !e); if (e) { isiJika($('batas'), 'textContent', String(e.limit)); kelasJika($('batas'), 'lebih', v > e.limit + 4); }
    const n = SESI.navi, A = $('arah'); sembunyi(A, !n || SESI.selesai || !P.e); if (n) { const j = Math.max(0, n.jarak), jt = j > 95 ? Math.round(j / 10) * 10 : Math.round(j / 5) * 5, h = n.belok === null ? 'tiba' : n.belok ? 'belok' : 'lurus', key = h + n.belok + jt + n.nama; if (A._key !== key) { A._key = key; A.innerHTML = `<svg viewBox="0 0 24 24" ${n.belok > 0 ? 'style="transform:scaleX(-1)"' : ''}>${IKON[h]}</svg><div><b>${jt} m</b><small>${n.nama}</small></div>`; } } }
}
