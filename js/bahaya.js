'use strict';
// ── Bahaya jalan: banjir, truk tak kuat menanjak, pohon tumbang, hajatan, asap jerami ──
const _bh1 = {}, _bh2 = {}, _bh3 = {}, _bh4 = {};
const hujanK = () => U.uHujan.value > .5;

// ── Banjir di cekungan Jl. Pasar Baru: tinggi airnya diatur setiap sesi ──
const BANJIR = { dalam: 0, B: null, m: null };
const BATAS_AIR = .3;                         // batas aman kendaraan kecil: garis kuning di tiang ukur
function siapkanBanjir() { const e = NET[CEKUNG.id]; NET.genang.push(BANJIR.B = { e, s: CEKUNG.s, w: CEKUNG.w, d: 0, y: -9, dasar: titik(e, CEKUNG.s, 0, {}).y }); }
function aturBanjir(dalam) { // dalam = tinggi air di titik terendah (m), 0 = kering
  const B = BANJIR.B; BANJIR.dalam = dalam; B.y = dalam > 0 ? B.dasar + dalam : -9; NET.pasar.banjir = dalam > BATAS_AIR + .1; if (BANJIR.m) { BANJIR.m.visible = dalam > 0; BANJIR.m.position.y = B.y; }
}
function dalamAir(e, s) { // kedalaman air di tengah jalan
  for (const B of NET.genang) if (B.e === e && B.y > -5) { const d = Math.abs(s - B.s); if (d < B.w) return Math.max(0, B.y - titik(e, s, 0, _bh1).y + (B.d ? B.d * (.5 + .5 * Math.cos(d / B.w * Math.PI)) : 0)); } return 0;
}
function tepiAir(a) { const B = BANJIR.B; let s = B.s - a * B.w; while ((B.s - s) * a > 0 && dalamAir(B.e, s) < .03) s += a; return s; }        // tempat air mulai, dari arah a
function gelombang(k, dt) { // kendaraan yang lewat di air mendorong gelombang ke pemain
  let t = 0; if (k.air > .03) for (const A of LALIN.ag) if (A.J.mobil && A.v > 1.2 && A.jarak < 12 && !A.jalur && dalamAir(A.e, A.s) > .06) t = Math.max(t, (A.J.besar ? .19 : .07) * Math.min(1, A.v / 4) * clamp(1.6 - A.jarak / 8)); k.ombak = toward(k.ombak, t, dt * (t > k.ombak ? .4 : .13));
  if (BANJIR.dalam > 0 && BANJIR.m) BANJIR.m.position.y = BANJIR.B.y + k.ombak * .55 + Math.sin(MESIN.waktu * 1.7) * .006;
}
const RUAS7 = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgecd', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };
function angkaPapan(b, teks, x, y, h, z) { // angka tujuh ruas dari segi empat, menghadap -z
  const w = h * .52, t = h * .15, R = { a: [0, h - t, w, h], g: [0, (h - t) / 2, w, (h + t) / 2], d: [0, 0, w, t], f: [0, h / 2, t, h], b: [w - t, h / 2, w, h], e: [0, 0, t, h / 2], c: [w - t, 0, w, h / 2] };
  for (const c of teks) { for (const r of RUAS7[c]) { const [x0, y0, x1, y1] = R[r]; b.quad([-(x + x0), y + y0, z], [-(x + x1), y + y0, z], [-(x + x1), y + y1, z], [-(x + x0), y + y1, z]); } x += w + h * .22; }
}
function buatBanjir(grup) {
  const B = BANJIR.B, e = B.e, A = new Bentuk(), W = e.half + e.walk + 13, f = (s, o) => { const q = titik(e, s, o, {}); return [q.x, 0, q.z]; }, n = 37; for (let i = 0; i < n; i++) { const s0 = B.s - B.w + 2 * B.w * i / n, s1 = B.s - B.w + 2 * B.w * (i + 1) / n; A.quad(f(s0, -W), f(s0, W), f(s1, W), f(s1, -W)); }
  const G = A.jadi(), V = G.attributes.position, D = new Float32Array(V.count), R = Array.from({ length: n + 1 }, (_, i) => titik(e, B.s - B.w + 2 * B.w * i / n, 0, {})); for (let i = 0; i < V.count; i++) { let b = 1e9; for (const q of R) { const d = Math.abs((V.getX(i) - q.x) * q.tx + (V.getZ(i) - q.z) * q.tz); if (d < b) { b = d; D[i] = q.y; } } } G.setAttribute('aDasar', new THREE.BufferAttribute(D, 1));        // tinggi jalan di bawah airnya
  const m = BANJIR.m = new THREE.Mesh(G, bahanAir({ c: 0x86683f, a: .955, r: .3, env: .7, riak: '.14', keruh: 1 })); m.renderOrder = 5; m.visible = false; grup.add(m);        // sesudah marka jalan, sebelum panah penuntun
  for (const d of [1, -1]) { // tiang ukur di tepi kiri untuk tiap arah; angkanya dihitung dari titik jalan terendah
    const q = titik(e, B.s - d * 22, -d * (e.half - .05), {}), yw = yawKe(-q.tx * d, -q.tz * d), b = sb(q.x, q.z), H = 1.6; b.di(q.x, B.dasar, q.z, yw).cat('#8b9094', { r: .5, m: .5 }).kotak(0, 0, .03, .1, H + .1, .05).kotak(0, 0, .012, .62, H, .02);
    for (let i = 0; i < 16; i++) { const y0 = i * .1, y1 = y0 + .1, w = y0 < .149 ? '#1f9a48' : y0 < BATAS_AIR - .01 ? '#ffc400' : i % 2 ? '#d3141a' : '#f4f2ea', p = (x0, x1, y0, y1, z = -.004) => b.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]); b.cat(w, { r: .5 }); p(.31, .02, y0, y1); b.cat('#f4f2ea', { r: .5 }); p(.02, -.31, y0, y1); b.cat('#15171a', { r: .5 }); if (i % 2 === 0 && i || i === 3 || i === 5) angkaPapan(b, String(i * 10), i > 9 ? -.05 : -.02, y0 - .037, .074, -.007); }
    b.tarik(); padatL(q.x, q.z, .1, 'rambu', 2);
    rambu(e, B.s - d * 70, d, papanUmum('rawanBanjir', 220, 92, KUNING, [['RAWAN BANJIR', .3, .34, '#111'], ['LIHAT TIANG UKUR DI DEPAN', .7, .21, '#111']], '#111'), 2, .84, 1.5, { kotak: 1, dua: 1 });
    rambu(e, B.s - d * 57, d, papanUmum('batasAir', 220, 92, '#c8102e', [['AIR LEBIH DARI 30 CM', .3, .28, '#ffe45a'], ['KENDARAAN KECIL PUTAR BALIK', .7, .2, '#fff']], '#fff'), 2, .84, 1.5, { kotak: 1, dua: 1 });
  }
}

// ── Kendaraan yang mundur sedikit saat mulai jalan di tanjakan ──
function lorotkan(A, dt) { // true selama kendaraannya melorot
  if (A.lorot === undefined) A.lorot = A.J.besar ? 1.3 : 0; if (A.lorot && A.diam > 1.6 && A.v > .08 && A.pitch > .045 && !A.jalur) { A.lorotT = A.lorotP = A.lorot; A.lorot = 0; }
  if (!(A.lorotT > 0)) { A.vm = 0; return false; } A.lorotT -= dt; A.vm = 1.25 * Math.sin(clamp(1 - A.lorotT / A.lorotP) * Math.PI); A.v = 0; A.a = 0; A.rem = 0; A.s -= A.arah * A.vm * dt; A.putar -= A.vm * dt / .4; return true;
}

// ── Model untuk kejadian ──
function modelPohonTumbang(B) { // rebah ke arah -x dari tepi jalan (x = 0) sepanjang 7 m
  const R = acak(41), k = '#6b5138'; B.cat(k, { r: .95 }).tabung([1.5, .42, .1], [-2.2, .34, 0], .24, .19, 10).tabung([-2.2, .34, 0], [-5.4, .55, -.25], .19, .10, 9); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, r = .35 + R() * .5; B.cat('#5a4230', { r: 1 }).tabung([1.4, .42, .1], [1.75 + R() * .3, .42 + Math.sin(a) * r, .1 + Math.cos(a) * r], .07, .02, 5); } B.cat('#7a5638', { r: 1 }).bola(1.55, .3, .1, .35, .45, .6, 8, 5);
  const cb = []; for (let i = 0; i < 13; i++) { const x = -1.3 - i * .36, z0 = R.r(-.1, .1), a = R.r(-1.2, 1.2) + (i % 2 ? Math.PI : 0), l = R.r(1.0, 1.9), y1 = R.r(.25, 1.5), z = z0 + Math.cos(a) * l; B.cat(k, { r: .95 }).tabung([x, .4, z0], [x - .5, y1, z], .055, .018, 5); cb.push([x, .4, z0, x - .5, y1, z]); }
  const W = ['#3c6a22', '#4f7f2b', '#2f5a1c', '#5f8a34', '#486f28']; for (let i = 0; i < 620; i++) { const c = R.pilih(cb), t = .25 + R() * .85, x = lerp(c[0], c[3], t) + R.r(-.28, .28), y = Math.max(.05, lerp(c[1], c[4], t) + R.r(-.25, .25)), z = lerp(c[2], c[5], t) + R.r(-.28, .28); B.di(x, y, z, R() * 6.3, R.r(-1.1, 1.1), R.r(-.6, .6)).cat(R.pilih(W), { r: .8 }); const w = .05 + R() * .05, h = .11 + R() * .09; B.quad([-w, 0, -h], [w, 0, -h], [w, 0, h], [-w, 0, h]); B.quad([w, 0, -h], [-w, 0, -h], [-w, 0, h], [w, 0, h]); B.tarik(); }
}
function modelTenda(B) { // tenda hajatan 3 x 9 m: tiang, atap berombak, tirai, kursi plastik, dan pengeras suara
  const L = 9, w = 1.5, W = ['#e8c21a', '#c61f3a']; B.cat('#c9ced2', { r: .4, m: .6 }); for (const x of [-w, w]) for (let i = 0; i <= 3; i++) B.tabung([x, 0, -L / 2 + i * L / 3], [x, 2.5, -L / 2 + i * L / 3], .03, .03, 7); for (let i = 0; i <= 3; i++) B.tabung([-w, 2.5, -L / 2 + i * L / 3], [w, 2.5, -L / 2 + i * L / 3], .025, .025, 6);
  for (let i = 0; i < 18; i++) { const z0 = -L / 2 + i * .5, z1 = z0 + .5, c = i % 2, y = z => 2.52 + .16 * Math.abs(Math.sin((z + L / 2) / 3 * Math.PI)); B.cat(W[c], { r: .85, e: 2 }); for (const s of [-1, 1]) { B.quad([s * w * 1.05, y(z0) - .02, z0], [0, y(z0) + .36, z0], [0, y(z1) + .36, z1], [s * w * 1.05, y(z1) - .02, z1]); B.quad([0, y(z0) + .35, z0], [s * w * 1.05, y(z0) - .03, z0], [s * w * 1.05, y(z1) - .03, z1], [0, y(z1) + .35, z1]); const x = s * w * 1.06; for (const [a, b] of [[z0, z1], [z1, z0]]) B.quad([x, y(z0) - .36 - .08 * (i % 2), a], [x, y(z0) - .36 - .08 * (i % 2), b], [x, y(z0), b], [x, y(z0), a]); } }
  for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) { const x = -.5 + j * .85, z = -3.4 + i * 1.05, c = ['#c8202a', '#1f5fae', '#1f8a4a'][(i + j) % 3]; B.cat(c, { r: .45 }).kotakBulat(x, .42, z, .42, .05, .42, .02).kotakBulat(x, .47, z + .2, .42, .42, .04, .02); for (const a of [-.17, .17]) for (const b of [-.17, .17]) B.tabung([x + a, 0, z + b], [x + a, .43, z + b], .018, .02, 5); }
  B.cat('#17181b', { r: .8 }).kotakBulat(.9, 0, 3.7, .7, 1.5, .55, .03); for (const y of [.42, 1.08]) B.cat('#34373b', { r: .6 }).tabung([.9, y, 3.42], [.9, y, 3.39], .24, .2, 16);
  for (const x of [-w - .1, w + .1]) { B.cat('#b9a24a', { r: .8 }).pipa([[x, 0, -L / 2 - .3], [x, 2.6, -L / 2 - .35], [x * .85, 3.6, -L / 2 - .6], [x * .5, 3.9, -L / 2 - 1]], .03, 6); const R = acak(9); for (let i = 0; i < 26; i++) { const t = R(), y = 1.4 + t * 2.3, a = R() * 6.3; B.cat(R.pilih(['#d9c04a', '#c9d06a', '#e6d873']), { r: .8 }); const l = .3 + R() * .35, u = Math.cos(a) * l, v = Math.sin(a) * l; B.quad([x, y, -L / 2 - .4], [x + .05, y, -L / 2 - .4], [x + u, y - l, -L / 2 - .4 + v], [x + u - .02, y - l, -L / 2 - .4 + v]); B.quad([x + .05, y, -L / 2 - .4], [x, y, -L / 2 - .4], [x + u - .02, y - l, -L / 2 - .4 + v], [x + u, y - l, -L / 2 - .4 + v]); } }
}
function modelJerami(B) { const R = acak(5); for (let i = 0; i < 7; i++) B.cat(R.pilih(['#3a3128', '#4a3d2c', '#6d5a35', '#25211d']), { r: 1 }).bola(R.r(-1.6, 1.6), .05, R.r(-1.4, 1.4), R.r(.5, 1), R.r(.2, .5), R.r(.5, 1), 8, 4, 0, .55); for (let i = 0; i < 9; i++) B.cat('#ff7a1a', { r: .9, e: 8 }).bola(R.r(-1.4, 1.4), .18 + R() * .25, R.r(-1.2, 1.2), .05 + R() * .07, .04, .05 + R() * .07, 5, 3); }
function modelTutup(B) { // penghalang papan bergaris dengan tulisan di atasnya
  B.cat('#c9ced2', { r: .5, m: .5 }); for (const x of [-.95, .95]) B.tabung([x, 0, -.28], [x, 1.0, 0], .028, .028, 6).tabung([x, 0, .28], [x, 1.0, 0], .028, .028, 6); for (const y of [.52, .86]) for (let i = 0; i < 8; i++) B.cat(i % 2 ? '#d3141a' : '#f4f2ea', { r: .5 }).kotak(-1.05 + (i + .5) * .2625, y, 0, .2625, .2, .035);
}
function modelBendera(B) { B.cat('#c9ced2', { r: .4 }).tabung([0, 0, 0], [0, 1.7, 0], .014, .012, 6); const w = '#e0261c'; for (const s of [1, -1]) { B.cat(w, { r: .8, e: 2 }); s > 0 ? B.quad([0, 1.25, 0], [.55, 1.3, .02], [.55, 1.66, .02], [0, 1.68, 0]) : B.quad([.55, 1.3, .02], [0, 1.25, 0], [0, 1.68, 0], [.55, 1.66, .02]); } }

const BAHAYA = { papan: null };
function buatAlatBahaya() { // papan pengalihan arus yang bisa dipindah
  const t = teksKanvas(512, 288, c => { c.fillStyle = '#f7c500'; c.fillRect(0, 0, 512, 288); c.strokeStyle = '#111'; c.lineWidth = 10; c.strokeRect(12, 12, 488, 264); c.fillStyle = '#111'; tulis(c, 'JALAN DITUTUP', 256, 62, 450, 70, 'Overpass', 900); c.fillStyle = '#c8102e'; tulis(c, 'PENGALIHAN ARUS', 256, 126, 450, 44, 'Overpass', 900); c.strokeStyle = '#111'; c.fillStyle = '#111'; c.lineWidth = 28; c.beginPath(); c.moveTo(392, 210); c.lineTo(190, 210); c.stroke(); c.beginPath(); c.moveTo(212, 160); c.lineTo(122, 210); c.lineTo(212, 260); c.closePath(); c.fill(); });
  const b = new Bentuk(); b.quad([1.05, 1.1, 0], [-1.05, 1.1, 0], [-1.05, 2.28, 0], [1.05, 2.28, 0], [0, 0, 1, 0, 1, 1, 0, 1]); const g = BAHAYA.papan = new THREE.Group(); g.add(new THREE.Mesh(b.jadi(), pasang(new THREE.MeshStandardMaterial({ map: t, roughness: .5, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: .14, side: THREE.DoubleSide }), null, 'papanA'))); g.visible = false; MESIN.adegan.add(g);
}

// ── Kejadian ──
const diamDi = (e, s, off, hx, hz, jenis, belok = 0) => { const q = titik(e, s, off, _bh2), y = yawKe(q.tx, q.tz) + belok, o = { x: q.x, z: q.z, hx, hz, c: Math.cos(y), s: Math.sin(y), jenis, t: 1.2 }; KEJ.diam.push(o); return o; };
const buangDiam = L => { for (const o of L) { const i = KEJ.diam.indexOf(o); if (i >= 0) KEJ.diam.splice(i, 1); } };
const bendaDi = (model, e, s, off, putar = 0, o = {}) => { const g = tambahG({ model, A: PUTIH, B: PUTIH, abaikan: true, hantu: 1, r: 0, L: 1, W: 1, bayang: 0, ...o }); letak(g, e, s, off); g.yaw = yawKe(g.tx, g.tz) + putar; return g; };
const kosongkan = (e, a, s0, s1, dekat = 36) => { for (let i = LALIN.ag.length - 1; i >= 0; i--) { const B = LALIN.ag[i]; if (B.e !== e || B.jalur || B.s < Math.min(s0, s1) || B.s > Math.max(s0, s1) || a && B.arah !== a) continue; if (B.tetap || B.jarak < dekat) return false; LALIN.ag.splice(i, 1); } return true; };
const lurusDi = (e, s, j, k) => [-j, 0, j].every(d => Math.abs(titik(e, s + d, 0, _bh3).k) < k);
Object.assign(EVENT, {
  trukMundur(e, s, P) { // truk tidak kuat menanjak: berhenti, melorot beberapa meter, lalu diganjal
    const a = P.arah, R = KEJ.R; if (!lurusDi(e, s + a * 8, 14, .03) || titik(e, s + a * 14, 0, _bh3).y - titik(e, s - a * 6, 0, _bh4).y < 1.1 || !kosongkan(e, a, s - a * 8, s + a * 34)) return null; const A = new Agen('truk', e, a, s, { v: 1.7 }), ev = { id: 'trukMundur', e, s, A, lama: 0, t: 0, tahap: 0, gr: [], langkah(dt, P) { this.lama += dt; this.s = A.s; const j = keP(e, A.s, P); if (j !== null && !this.lewat && j < -A.L - 1) { this.lewat = 1; if (this.tahap === 3 && !A.kena) KEJ.kabar.push(['sabar', 'trukMundur']); } return Math.hypot(P.x - A.x, P.z - A.z) < 190 && this.lama < 220; }, buang() { A.kustom = null; A.tetap = false; A.hapus = true; this.gr.forEach(buangG); if (this.H) HALANG.splice(HALANG.indexOf(this.H), 1); const i = LALIN.ag.indexOf(A); if (i >= 0 && this.tahap) LALIN.ag.splice(i, 1); } }; A.tetap = true; A.hazard = 1; A.sein = 2; LALIN.ag.push(A);
    A.kustom = (A, dt) => { const Q = P2p(), j = Q.e === e ? (A.s - Q.s) * a - (A.L + Q.L) / 2 : 99; A.sein = 2; if (ev.tahap === 0) { A.a = .4; A.v = toward(A.v, 1.6, dt); A.rem = 0; majukan(A, dt); if (A.jalur) { A.kustom = null; A.tetap = false; ev.tahap = 9; } else if (j < 15 && j > 1 || ev.lama > 16) { ev.t += dt; if (ev.t > 1.2 && A.pitch > .03) { ev.tahap = 1; ev.t = 0; LALIN.kej.push(['erang', A]); } } }
      else if (ev.tahap === 1) { ev.t += dt; A.v = Math.max(0, A.v - 1.6 * dt); A.s += a * A.v * dt; A.rem = ev.t > .8 ? 1 : 0; A.tempat(dt); if (ev.t > 1.7) { ev.tahap = 2; ev.t = 0; ev.p = 0; } }
      else if (ev.tahap === 2) { ev.t += dt; A.rem = (ev.t * 1.7 | 0) % 2; A.vm = toward(A.vm || 0, ev.p > 2.6 ? 0 : 1.15, dt * .9); A.s -= a * A.vm * dt; A.putar -= A.vm * dt / .43; ev.p += A.vm * dt; A.tempat(dt); if (ev.p > 2.6 && A.vm < .02) { ev.tahap = 3; A.vm = 0; A.v = 0; A.mogok = true; A.rem = 1; A.kustom = null; ev.H = { e, s: A.s, w: A.L / 2 + 5, w0: A.L / 2, sisi: -a, lebar: e.half - Math.abs(A.off) + A.W / 2, mogok: 1 }; HALANG.push(ev.H); const q = orangBaru('pria', { hantu: 1 }); letak(q, e, A.s - a * (A.L / 2 - .6), A.off - a * (A.W / 2 + .42)); q.yaw = yawKe(q.tz * -a, -q.tx * -a); ev.gr.push(q, bendaDi('segitiga', e, A.s - a * (A.L / 2 + 5), A.off, a > 0 ? 0 : Math.PI)); KEJ.kabar.push(['info', 'trukGanjal']); } } };
    return ev; },
  antreLampu(e, s, P, o = {}) { // antrean lampu merah di lereng; lampunya diatur supaya masih merah saat pemain datang
    const a = P.arah, S = NET.simpang[a > 0 ? e.b : e.a], L0 = lengan(e, a); if (!S.lampu) return null; const D = o.daftar || ['mpv', 'truk'], garis = ujungS(e, a) - a * (L0.henti - L0.trim); let q = garis - a * .7; if (!kosongkan(e, a, garis + a * 3, garis - a * 34, 26)) return null;
    const i = S.lengan.indexOf(L0), f = LAMPU.hijau + LAMPU.kuning + LAMPU.jeda, c = f * S.lengan.length, sisa = o.sisa || 26; S.geser = i * f + c - sisa - LALIN.t; const G = []; for (const jn of D) { const A = new Agen(jn, e, a, q - a * JENIS[jn].L / 2, { v: 0 }); A.diam = 3; if (A.J.besar || jn === 'pikap') { A.lorot = o.lorot || 1.9; A.lorotM = 1; } G.push(A); LALIN.ag.push(A); q -= a * (A.L + LALIN.R.r(2.8, 3.4)); }
    const T = G[G.length - 1]; return { id: 'antreLampu', e, s: garis, jInfo: 88, lama: 0, langkah(dt, P) { this.lama += dt; const j = keP(e, garis, P); if (P.e === e && P.v < .3 && T.e === e && !T.jalur && (T.s - P.s) * a - (T.L + P.L) / 2 < 9) this.nunggu = 1; if (!this.lewat && (j === null || j < -2) && this.lama > 3) { this.lewat = 1; if (this.nunggu && !T.kena) KEJ.kabar.push(['sabar', 'antreLampu']); } return !this.lewat && this.lama < 150; }, buang() { for (const A of G) A.lorot = 0; } }; },
  pohonTumbang(e, s, P) {
    const a = P.arah; if (e.lajur.length > 1 || !lurusDi(e, s, 16, .014) || !kosongkan(e, 0, s - 9, s + 9)) return null; const lb = Math.min(e.half + .25, 2 * e.half - 2.75), pj = lb / 5.4 * 1.02, L = [diamDi(e, s, -a * (e.half - lb / 2 + .3), lb / 2 + .3, .32, 'pohon'), diamDi(e, s, -a * (e.half - lb / 2 - .4), lb / 2 - .4, 1.0, 'dahan')], H = { e, s, w: 7, w0: 1.6, sisi: -a, lebar: lb + .1 }, g = bendaDi('pohonT', e, s, -a * (e.half + .1), a > 0 ? Math.PI : 0, { skala: pj, L: 6, W: 6 }); HALANG.push(H);
    return { id: 'pohonTumbang', e, s, jInfo: 75, lama: 0, langkah(dt, P) { this.lama += dt; const j = keP(e, s, P); if (j !== null && !this.lewat && j < -4) { this.lewat = 1; KEJ.kabar.push(['sabar', 'pohonTumbang']); } return Math.hypot(P.x - g.x, P.z - g.z) < 185; }, buang() { buangG(g); buangDiam(L); HALANG.splice(HALANG.indexOf(H), 1); } }; },
  hajatan(e, s, P) { // tenda pernikahan menutup separuh jalan
    const a = P.arah, R = KEJ.R; if (!lurusDi(e, s, 14, .02) || !kosongkan(e, 0, s - 12, s + 12)) return null; const lb = Math.min(3.1, 2 * e.half - 2.55), off = -a * (e.half - lb + 1.5 * lb / 3.1), gr = [bendaDi('tenda', e, s, off, 0, { skala: lb / 3.1 })], L = [diamDi(e, s, off, lb / 2, 4.6 * lb / 3.1, 'tenda')], H = { e, s, w: 11, w0: 5, sisi: -a, lebar: lb + .1 }; HALANG.push(H);
    for (const [d, o, m] of [[-2.4, .1, 'ibu'], [.6, -.5, 'bapak'], [2.2, .4, 'wanita'], [-5.7, .3, 'bapak'], [5.9, .2, 'pria']]) { const q = orangBaru(m, { hantu: 1 }); letak(q, e, s + d, off + a * o); q.yaw = Math.abs(d) > 5 ? yawKe(q.tx * Math.sign(d), q.tz * Math.sign(d)) : R() * 6; gr.push(q); if (Math.abs(d) > 5) gr.push(bendaDi('bendera', e, s + d + Math.sign(d) * .1, off + a * (o + .42), Math.PI * (d > 0 ? 1 : 0))); }
    const kr = []; for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { const q = titik(e, s + d * (6.6 + i * 1.7), -a * (e.half - lb * (1 - i * .36) + .1), {}), c = { x: q.x, z: q.z, x0: q.x, z0: q.z, y: 0, vx: 0, vz: 0, r: 0, jatuh: 0 }; kr.push(c); D3.kerucut.push(c); }
    return { id: 'hajatan', e, s, jInfo: 72, lama: 0, langkah(dt, P) { this.lama += dt; const j = keP(e, s, P); if (j !== null && !this.lewat && j < -8) { this.lewat = 1; KEJ.kabar.push(['sabar', 'hajatan']); } return Math.hypot(P.x - gr[0].x, P.z - gr[0].z) < 185; }, buang() { gr.forEach(buangG); buangDiam(L); HALANG.splice(HALANG.indexOf(H), 1); for (const c of kr) D3.kerucut.splice(D3.kerucut.indexOf(c), 1); } }; },
  asapJerami(e, s, P) { // pembakaran jerami di tepi sawah: asapnya menutup jalan
    const R = KEJ.R, sd = R.ya(.5) ? 1 : -1, q = titik(e, s, sd * (e.half + 7.5), {}), p = titik(e, s, 0, {}), nx = (p.x - q.x) / (e.half + 7.5), nz = (p.z - q.z) / (e.half + 7.5), y = tinggiTanah(q.x, q.z), g = tambahG({ model: 'jerami', A: PUTIH, x: q.x, y: y, z: q.z, yaw: R() * 6, L: 3, W: 3, abaikan: true, hantu: 1, r: 0, bayang: 0 }), K = { x: p.x + nx * 4, z: p.z + nz * 4, r: 34, k: 0 }; KABUT.asap.push(K);
    return { id: 'asapJerami', e, s, jInfo: 80, lama: 0, t: 0, langkah(dt, P) { this.lama += dt; K.k = Math.min(.96, this.lama * .3); const d = Math.hypot(P.x - q.x, P.z - q.z); if (d < 150) for (this.t += dt; this.t > .11; this.t -= .11) kepul(q.x + R.r(-1.5, 1.5), y + .5, q.z + R.r(-1.5, 1.5), { vx: nx * R.r(2, 3.6), vz: nz * R.r(2, 3.6), vy: R.r(.5, 1.3), s: .8, ds: 1.5, T: 5.5, a: .55, w: [.74, .73, .70], k: 1.2 }); const j = keP(e, s, P); if (j !== null && !this.lewat && j < -26) { this.lewat = 1; if (PM.s.lampu && !this.ngebut) KEJ.kabar.push(['sabar', 'asapJerami']); } if (KABUT.kadar > .5 && P.v > 8.4) this.ngebut = 1; return d < 175; }, buang() { buangG(g); const i = KABUT.asap.indexOf(K); if (i >= 0) KABUT.asap.splice(i, 1); } }; },
  tutupJalan(e, s, P, o = {}) { // jalan utama ditutup polisi di mulut simpang; arus dibelokkan
    const a = o.arah || 1, h = e.half, gr = [], L = [], T = BAHAYA.papan; e.tutup = 1; for (const k of [-1, 1]) { gr.push(bendaDi('tutup', e, s, k * h * .48, 0)); L.push(diamDi(e, s, k * h * .48, 1.1, .2, 'barier')); } const kr = []; for (let i = 0; i < 6; i++) { const q = titik(e, s - a * 1.6, lerp(-h + .3, h - .3, i / 5), {}), c = { x: q.x, z: q.z, x0: q.x, z0: q.z, y: 0, vx: 0, vz: 0, r: 0, jatuh: 0 }; kr.push(c); D3.kerucut.push(c); }
    { const q = titik(e, s + a * .6, 0, {}); T.position.set(q.x, q.y - .1, q.z); T.rotation.y = yawKe(-q.tx * a, -q.tz * a); T.visible = true; } for (const k of [-1, 1]) { const q = orangBaru('petugas', { hantu: 1, skala: 1 }); letak(q, e, s - a * 2.4, k * (h - .7)); q.yaw = yawKe(-q.tx * a, -q.tz * a); gr.push(q); } LALIN.ag = LALIN.ag.filter(A => A.e !== e || A.tetap);
    return { id: 'tutupJalan', e, s, info: true, lama: 0, langkah(dt, P) { this.lama += dt; if (P.e === e && (P.s - s) * a > 1 && !this.x) { this.x = 1; langgar('petugas', { ket: 'Jalan ini sedang ditutup.' }); } return true; }, buang() { e.tutup = 0; gr.forEach(buangG); buangDiam(L); T.visible = false; for (const c of kr) D3.kerucut.splice(D3.kerucut.indexOf(c), 1); } }; },
  trukAir(e, s, P) { // truk dari depan menerobos air dan mendorong gelombang
    const a = P.arah, B = BANJIR.B, q = clamp(B.s + a * (B.w + 4), e.trim0 + 6, e.L - e.trim1 - 6); if (!kosongkan(e, -a, q - 9, q + 9, 20)) return null; LALIN.ag.push(new Agen('truk', e, -a, q, { v: 5 })); return { id: 'trukAir', e, s: q, info: true, lama: 0, langkah(dt) { return (this.lama += dt) < 2; }, buang() { } }; },
  mogokBanjir(e, s, P) { // mobil yang nekat menerobos banjir dan mati di tengah air
    const a = P.arah, A = new Agen('hatch', e, a, s, { v: 0, isi: { mogok: true, hazard: 1, tetap: true, sein: 2 } }); A.tempat(0); LALIN.ag.push(A); const gr = [], H = { e, s, w: A.L / 2 + 5, w0: A.L / 2, sisi: -a, lebar: e.half - Math.abs(A.off) + A.W / 2, mogok: 1 }; HALANG.push(H); for (const k of [-.45, .45]) { const q = orangBaru(k < 0 ? 'pria' : 'bapak', { hantu: 1 }); letak(q, e, s - a * (A.L / 2 + .42), A.off + k); q.yaw = yawKe(q.tx * a, q.tz * a); gr.push(q); }
    return { id: 'mogokBanjir', e, s, info: true, lama: 0, langkah() { return true; }, buang() { gr.forEach(buangG); HALANG.splice(HALANG.indexOf(H), 1); const i = LALIN.ag.indexOf(A); if (i >= 0) LALIN.ag.splice(i, 1); } }; },
});
Object.assign(INFO_KEJ, {
  trukMundur: ['Truk kepayahan menanjak', 'Jaga jarak minimal dua mobil. Kalau tidak kuat, truknya bisa melorot ke arahmu.'],
  trukGanjal: ['Truk mogok di tanjakan', 'Rodanya sudah diganjal. Nyalakan sein kanan, pastikan jalur lawan kosong, lalu lewati.'],
  antreLampu: ['Lampu merah di tanjakan', () => `Berhenti satu mobil di belakang truk, karena bisa mundur saat mulai jalan. ${PM.k.sp.motor ? 'Tahan dengan rem' : 'Tarik rem tangan'}, jangan dengan setengah kopling.`.replace(PM.k.sp.trans === 'manual' ? '' : ', jangan dengan setengah kopling', '')],
  pohonTumbang: ['Pohon tumbang', 'Jalannya tinggal separuh. Berhenti dulu, tunggu jalur lawan kosong, sein kanan, lalu lewat pelan.'],
  hajatan: ['Ada hajatan', 'Tenda menutup separuh jalan. Pelan, sein kanan, dan dahulukan kendaraan dari depan.'],
  asapJerami: ['Asap jerami menutup jalan', 'Nyalakan lampu dekat, kurangi kecepatan, dan jangan berhenti di dalam asap.'],
});
Object.assign(JARAK_KEJ, { trukMundur: [62, 96], antreLampu: [84, 128], pohonTumbang: [105, 150], hajatan: [95, 140], asapJerami: [120, 165], tutupJalan: [60, 120], mogokBanjir: [60, 120] });
Object.assign(RAGAM_KEJ, {
  puncak: [['macet', 2.6], ['macetTanjakan', 3.4], ['trukMundur', 3], ['trukMerayap', 2.2], ['trukMogok', 2], ['nyalip', 3], ['nyebrang', 1.4], ['pohonTumbang', 1], ['oli', 1]],
  pintas: [['keluarGang', 3], ['ayam', 3], ['kucing', 1.6], ['ternak', 1.6], ['hajatan', .8], ['pohonTumbang', 1.2], ['nyebrang', 1.4]],
});
for (const [t, L] of [['kampung', [['hajatan', 2.4]]], ['desa', [['hajatan', 1.6], ['asapJerami', 2.4], ['pohonTumbang', 1]]], ['gunung', [['trukMundur', 2.2], ['pohonTumbang', 1.4]]], ['kelok', [['trukMundur', 2.4], ['pohonTumbang', 1.4]]], ['lingkar', [['pohonTumbang', 1], ['asapJerami', 1]]]]) RAGAM_KEJ[t].push(...L);
const bobotKejadian = t => RAGAM_KEJ[t].map(([id, b]) => [id, id === 'pohonTumbang' ? b * (hujanK() ? 2.6 : .5) : id === 'asapJerami' && hujanK() ? 0 : b]).filter(q => q[1] > 0 && q[0] !== KEJ.terakhir);

// ── Motor yang menyelip di sela antrean, dan pedagang asongan ──
function selapSelip(e, a, Z, P) { // satu motor dari belakang pemain
  const R = KEJ.R, kota = e.lajur.length > 1, o = kota ? 4.12 : R.ya(.6) ? .42 : e.half - .42, s = P.s - a * R.r(30, 42); if ((s - ujungS(e, -a)) * a < 6) return; const A = new Agen(R.pilih(['matic', 'bebek', 'matic', 'kopling']), e, a, s, { v: 4, off: -a * o }); if (LALIN.ag.some(B => B.e === e && !B.jalur && Math.abs(B.s - s) < (B.L + A.L) / 2 + 1 && Math.abs(B.off - A.off) < (B.W + A.W) / 2 + .1)) return; A.pref = A.offT = A.off; A.tetap = true; LALIN.ag.push(A);
  A.kustom = (A, dt) => { const Q = P2p(), D = depan(A, A.off, 16), g = D.g; let v = 4.6; if (g < 15) v = Math.min(v, Math.max(0, D.v) + Math.sqrt(2 * 2.6 * Math.max(0, g - .9))); A.a = clamp((v - A.v) * 2.4, -7, 1.8); A.v = Math.max(0, A.v + A.a * dt); A.rem = A.a < -.8 ? 1 : 0; A.sein = 0; const d = (Q.s - A.s) * a; if (!A.tin && Q.e === e && d > 2 && d < 9 && Math.abs(Q.off - A.off) < 2.6) { A.tin = 1; if (R.ya(.55)) LALIN.kej.push(['klakson', A]); } A.macetK = A.v < .3 ? (A.macetK || 0) + dt : 0; majukan(A, dt); if (A.jalur || (A.s - Q.s) * a > 42 || A.macetK > 7) { A.kustom = null; A.tetap = false; A.pref = A.pilihLajur(); } };
}
function asongan(e, a, s) { // berjalan di tepi antrean, dari depan ke belakang
  const o = orangBaru(KEJ.R.pilih(['pria', 'bapak', 'wanita']), { v: 0 }), w = { o, s, t: 0 }; letak(o, e, s, -a * (e.half - .32)); return { o, langkah(dt, P) { const d = P.e === e ? Math.abs(w.s - P.s) : 9, v = w.t > 0 ? 0 : .9; if (w.t > 0) w.t -= dt; else if (d < .4 && !w.x) { w.x = 1; w.t = 2.6; } w.s -= a * v * dt; o.amp = damp(o.amp, v ? 1 : 0, 8, dt); o.fase += v * dt * 2.35; letak(o, e, clamp(w.s, 3, e.L - 3), -a * (e.half - .32)); const y = v ? yawKe(-o.tx * a, -o.tz * a) : yawKe(o.tz * -a, o.tx * a); o.yaw += wrapPi(y - o.yaw) * Math.min(1, dt * 6); }, buang() { buangG(o); } };
}

// ── Lampu lalu lintas mati: kuning berkedip, simpangnya diatur sendiri oleh pengemudi ──
function aturLampuMati(id) { for (const k in NET.simpang) { const S = NET.simpang[k]; if (S.mati) { S.mati = 0; S.lampu = 1; } S.geser = 0; } if (id) { const S = NET.simpang[id]; S.mati = 1; S.lampu = 0; } }

// ── Keadaan awal tiap sesi: banjir, kabut, dan lampu lalu lintas yang mati ──
function aturBahaya(o, pel, waktu, hujan) {
  const r = Math.random, bebas = o && o.mode === 'bebas'; KABUT.asap.length = 0; bersihPartikel(); KABUT.kadar = 0; KABUT.bawah = 34; KABUT.atas = 56; NET.puncakB.tutup = 0;
  aturBanjir(pel && pel.banjir ? r() < .5 ? .17 + r() * .06 : .5 + r() * .1 : bebas && hujan ? r() < .5 ? .15 + r() * .1 : r() < .5 ? .5 + r() * .1 : 0 : 0);
  if (bebas && o.kabut) { KABUT.tebal = .62 + r() * .2; KABUT.bawah = -30; KABUT.atas = -12; } else KABUT.tebal = pel ? pel.kabut || 0 : bebas ? hujan ? .4 + r() * .55 : waktu === 'siang' ? r() < .3 ? .7 : 0 : r() < .7 ? .45 + r() * .5 : 0 : 0;
  aturLampuMati(bebas && r() < .12 ? r() < .65 ? 'A' : 'T' : null);
}
