'use strict';
// ── Kamera dan pandangan: posisi mata yang bisa diatur, menoleh, dan melihat spion ──
// Pengaturan mata: tinggi, maju, geser kanan (meter), arah atas dan kiri (radian), lebar pandang (derajat),
// lalu seberapa jauh kepala ikut menoleh saat belok dan ikut miring saat menikung (0 sampai 1).
const MATA0 = [0, 0, 0, 0, 0, 0, .35, 0];
const ATUR_MATA = [
  ['Tinggi mata', -.2, .2, .01, x => `${x > 0 ? '+' : ''}${Math.round(x * 100)} cm`], ['Maju atau mundur', -.25, .25, .01, x => `${x > 0 ? '+' : ''}${Math.round(x * 100)} cm`], ['Geser kiri atau kanan', -.4, .2, .01, x => `${x > 0 ? '+' : ''}${Math.round(x * 100)} cm`],
  ['Arah atas atau bawah', -.35, .35, .01, x => Math.round(x * 57.3) + '°'], ['Arah kiri atau kanan', -.5, .5, .01, x => Math.round(-x * 57.3) + '°'], ['Lebar pandang', -22, 24, 1, x => `${x > 0 ? '+' : ''}${Math.round(x)}°`],
  ['Menoleh saat belok', 0, 1, .05, x => Math.round(x * 100) + '%'], ['Ikut miring saat menikung', 0, 1, .05, x => Math.round(x * 100) + '%'],
];
const KAMERA = { mode: 0, nama: ['mata', 'belakang', 'atas'], yaw: 0, y: 0, guncang: 0, siap: false, px: 0, py: 0, wk: 0, ik: 0, lihat: 0, bl: 0, mz: 0, my: 0, fv: 0 };
// tombol: -1 spion kiri, 1 spion kanan, 2 belakang. r dan ry: arah pandang dari jari atau tetikus, -1 sampai 1
const PND = { tombol: 0, lirik: 0, lirikT: 0, r: 0, ry: 0, seret: null, sisa: 0, mx: 0, my: 0, bangun: false, jalan: 0, gerakT: 0 };
const mataPakai = () => SET[PM.k.sp.motor ? 'mataMotor' : 'mataMobil'];
const _kc = [], _km = {};
function resetPandang() { Object.assign(PND, { tombol: 0, lirik: 0, lirikT: 0, r: 0, ry: 0, seret: null, sisa: 0, bangun: false, jalan: 0 }); Object.assign(KAMERA, { siap: false, px: 0, py: 0, wk: 0, lihat: 0, bl: 0, guncang: 0 }); }

function arahKaca(T, k, i) { // arah spion dari mata: a toleh terhadap kendaraan, b naik-turun, l sudut tinggi kacanya
  const o = _km[i] || (_km[i] = {}), c = T.cermin[i], v = _kc[i] || (_kc[i] = new THREE.Vector3()), p = MESIN.kam.position; c.getWorldPosition(v); const x = v.x - p.x, y = v.y - p.y, z = v.z - p.z, d = Math.hypot(x, z); o.a = wrapPi(yawKe(x, z) - k.yaw); o.b = Math.atan2(y, d); o.l = (T.motor ? .088 : .138) / Math.hypot(d, y); return o;
}
function pandangDari(r, A) { // geseran menjadi sudut toleh. Bagian tengahnya datar tepat di spion supaya mudah ditahan, lebih jauh lagi melihat titik buta
  const a = Math.min(1, Math.abs(r)), y = a < .42 ? A * a / .42 : a < .68 ? A : lerp(A, A + 1.15, (a - .68) / .32); return [r < 0 ? y : -y, smooth(.24, .40, a) * (1 - smooth(.68, .80, a))];
}
function perbaruiPandang(T, k, dt) {
  const C = KAMERA, N = PND, mata = C.mode === 0, ki = mata ? arahKaca(T, k, 0) : null, ka = mata ? arahKaca(T, k, 1) : null, A = [mata ? Math.max(.25, ki.a) : 1, mata ? Math.max(.25, -ka.a) : 1], kini = performance.now(); let y = 0, p = 0, w = 0, i = C.ik;
  if (N.lirikT > 0) N.lirikT -= dt; const q = N.tombol || (N.lirikT > 0 ? N.lirik : 0);
  if (N.seret) N.sisa = .7; else if (N.sisa > 0) { N.sisa -= dt; if (N.sisa <= 0) N.r = N.ry = 0; }        // setelah jari diangkat, pandangan bertahan sebentar lalu kembali ke depan
  let r = N.r, ry = N.ry; if (!N.seret && N.sisa <= 0 && N.bangun) { // tetikus: bagian tengah layar berarti lurus ke depan
    const a = Math.abs(N.mx), b = Math.abs(N.my); if (a > .26 && kini - N.gerakT > 2400 && k.u > 1.5) { N.bangun = false; N.jalan = 0; } else { r = a > .26 ? Math.sign(N.mx) * (a - .26) / .70 * SET.pekaLihat : 0; ry = b > .6 ? -Math.sign(N.my) * (b - .6) / .4 * .55 : 0; }
  }
  if (q === 2) y = Math.PI * .92; else if (q) { i = q < 0 ? 0 : 1; y = i ? -A[1] : A[0]; w = 1; } else { if (Math.abs(r) > .02) { i = r < 0 ? 0 : 1;[y, w] = pandangDari(r, A[i]); } p = clamp(ry, -1, 1) * .42; }
  if (!mata) w = 0; if (w > .02 || C.wk < .05) C.ik = i; C.px = damp(C.px, y, 11, dt); C.py = damp(C.py, p * (1 - w), 11, dt); C.wk = damp(C.wk, w, 10, dt); C.lihat = C.px > A[0] * .74 && C.px < 2.2 ? -1 : C.px < -A[1] * .74 ? 1 : 0; return C.wk > .01 ? (C.ik ? ka : ki) : null;
}
function perbaruiKamera(T, k, dt) {
  const K = MESIN.kam, C = KAMERA, m = T.motor, as = K.aspect, tg = as < 1, A = mataPakai(), v = Math.abs(k.u), t = MESIN.waktu; T.kameraDi = C.nama[C.mode]; C.guncang = Math.max(C.guncang * Math.exp(-6 * dt), Math.min(1.5, k.guncang)); const gt = C.guncang * .012, jy = Math.sin(t * 47) * gt;
  let fov;
  if (C.mode === 0) { // dari mata pengemudi
    const M = T.mata, a = clamp(k.al, -8, 6); C.mz = damp(C.mz, a * .008, 6, dt); C.my = damp(C.my, (k.roda[0].komp + (k.roda[1] ? k.roda[1].komp : 0)) * -.25, 18, dt); T.g.updateMatrixWorld(true);
    const p = _t1.set(M[0] + A[2], M[1] + A[0] + C.my + jy + (m ? .03 : 0), M[2] + (m ? .32 : 0) - A[1] + C.mz); if (k.jatuh > 0) p.y = Math.max(.35, p.y); T.badan.localToWorld(p); if (k.jatuh > 0) p.y = Math.max(p.y, k.y + .28); K.position.copy(p); const q = perbaruiPandang(T, k, dt), w = C.wk;
    const tj = clamp(k.rr * .5 + k.delta * (m ? .5 : .4), -.6, .6) * smooth(.3, 2.4, v), bl = Math.sign(tj) * Math.max(0, Math.abs(tj) - .05) * 1.2 * A[6]; C.bl = damp(C.bl, k.u < -.3 || w > .1 ? 0 : bl, 4.5, dt);        // kepala menoleh ke arah belokan, hanya bila beloknya cukup tajam
    let rx = (m ? -.235 : -.125) + (tg ? m ? -.02 : .03 : 0) + A[3] + k.pitch * .75 + C.py - a * .003 + jy, ry = C.bl + A[4] + C.px; fov = m ? 67 : 62; if (tg) fov = Math.min(84, fov + 20 * (1 - as)); fov = clamp(fov + A[5] + smooth(8, 28, v) * 5, 34, 98);
    if (q) { rx = lerp(rx, q.b, w); ry = lerp(ry, q.a, w); fov = lerp(fov, clamp(q.l * 57.3 / .25, 20, fov), w); } K.rotation.set(rx, k.yaw + ry, (m ? k.lean : k.roll) * A[7]);
  } else { // mengikuti dari belakang atau dari atas
    perbaruiPandang(T, k, dt); const atas = C.mode === 2, mundur = k.u < -.4, r = atas ? (m ? 4.4 : 6.2) : m ? 3.7 : 5.9, h = atas ? (m ? 7.5 : 10.5) : m ? 1.95 : 2.55, y = k.yaw + (mundur ? 0 : clamp(k.rr * .3, -.26, .26)); C.yaw = C.siap ? C.yaw + wrapPi(y - C.yaw) * (1 - Math.exp(-(atas ? 5 : 4.6) * dt)) : y; const yw = C.yaw + C.px * 1.3, s = Math.sin(yw), c = Math.cos(yw), px = k.x + s * r, pz = k.z + c * r; C.y = C.siap ? damp(C.y, k.y, 7, dt) : k.y; const g = tinggiTanah(px, pz), yy = Math.max(C.y + h + C.py * -4, g + .8); K.position.set(px, yy + jy, pz); K.lookAt(k.x - s * (atas ? 1.2 : 2.6), C.y + (atas ? .3 : m ? 1.12 : 1.2), k.z - c * (atas ? 1.2 : 2.6)); fov = atas ? 52 : 56; if (tg) fov = Math.min(80, fov + 24 * (1 - as)); fov += smooth(8, 28, v) * 7;
  }
  if (Math.abs(K.fov - fov) > .05) { K.fov = C.fv = C.siap || C.mode === 0 ? damp(C.fv || fov, fov, 8, dt) : fov; K.updateProjectionMatrix(); } C.siap = true; K.updateMatrixWorld(true);
  if (MESIN.pasca) { const u = MESIN.pasca.gabung.uniforms, h = U.uHujan.value * (C.mode === 0 ? 1 : 0); u.tetes.value = damp(u.tetes.value, h * (m ? smooth(-1, 14, v) * .35 + .35 : .30 + .3 * Math.abs(Math.sin((T.ws || 0) * 2.1))), 5, dt); u.merah.value = damp(u.merah.value, 0, 1.6, dt); /* di mobil tetes hanya di kaca, bukan di dasbor */ if (m || C.mode) u.kaca.value = -1; else if (h) { const s = T.M.setir, q = _dsb.set(s[0], s[1] + .13, s[2] - .30).applyMatrix4(T.badan.matrixWorld).project(K); u.kaca.value = clamp(q.y * .5 + .5, -1, .8); } }
}

// ── Menoleh: geser jari di HP, gerakkan atau seret tetikus di PC ──
function lirikKaca(x, y) { // spion yang disentuh dilihat sebentar
  const T = PM.t, K = MESIN.kam, kv = $('kanvas').getBoundingClientRect(); if (!T || KAMERA.mode) return false; let b = 1e9, n = -1; T.cermin.forEach((c, i) => { const v = _kc[i] || (_kc[i] = new THREE.Vector3()); c.getWorldPosition(v).project(K); if (v.z > 1) return; const d = Math.hypot((v.x * .5 + .5) * kv.width + kv.left - x, (.5 - v.y * .5) * kv.height + kv.top - y); if (d < b) { b = d; n = i; } }); if (b > Math.max(46, kv.height * .10) || n > 1) return false; PND.lirik = n ? 1 : -1; PND.lirikT = 1.6; return true;
}
function pasangPandangan(kv) {
  const jauh = () => clamp(Math.min(innerWidth, innerHeight * 1.5) * .42, 130, 330) / SET.pekaLihat, atur = (dx, dy) => { const A = mataPakai(), k = MESIN.kam.fov / 57.3 / kv.clientHeight; A[4] = clamp(A[4] + dx * k, -.5, .5); A[3] = clamp(A[3] + dy * k, -.35, .35); isiAturKamera(); };
  kv.addEventListener('pointerdown', e => { if (!PM.aktif && !G.atur || PND.seret) return; const R = jauh(); PND.seret = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX - PND.r * R, y0: e.clientY + PND.ry * R, t: performance.now(), g: 0, R }; try { kv.setPointerCapture(e.pointerId); } catch (_) { } });
  kv.addEventListener('pointermove', e => { const S = PND.seret; if (!S || e.pointerId !== S.id) return; const dx = e.clientX - S.x, dy = e.clientY - S.y; S.g += Math.hypot(dx, dy); S.x = e.clientX; S.y = e.clientY; if (G.atur) return atur(dx, dy); PND.r = clamp((S.x - S.x0) / S.R, -1, 1); PND.ry = clamp(-(S.y - S.y0) / S.R * .8, -1, 1); });
  const l = e => { const S = PND.seret; if (!S || e.pointerId !== S.id) return; PND.seret = null; if (e.type === 'pointerup' && S.g < 9 && performance.now() - S.t < 350 && !G.atur) lirikKaca(e.clientX, e.clientY); }; for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) kv.addEventListener(n, l);
  addEventListener('pointermove', e => { // tetikus tanpa ditekan. Kursor yang kebetulan tertinggal di pinggir tidak ikut memutar pandangan
    if (e.pointerType !== 'mouse' || PND.seret) return; const N = PND, nx = e.clientX / innerWidth * 2 - 1, ny = e.clientY / innerHeight * 2 - 1, luar = Math.abs(nx) - Math.abs(N.mx); N.mx = nx; N.my = ny; N.gerakT = performance.now(); if (!PM.aktif || SET.lihat !== 'gerak') { N.bangun = false; return; } if (Math.abs(nx) < .24) { N.bangun = true; N.jalan = 0; } else if (!N.bangun && (N.jalan = Math.max(0, N.jalan + luar)) > .07) N.bangun = true;
  }); document.addEventListener('pointerleave', () => { PND.bangun = false; PND.jalan = 0; });
}

// ── Panel untuk mengatur kamera mata pengemudi, langsung terlihat hasilnya ──
function isiAturKamera() { const A = mataPakai(); ATUR_MATA.forEach(([, , , , f], i) => { const e = $('ak' + i); if (!e) return; e.value = i === 4 ? -A[i] : A[i]; $('ao' + i).textContent = f(A[i]); }); }
function bukaAturKamera() {
  if (G.layar !== 'main' || G.sibuk) return; if (!G.jeda) jedaSesi(true); for (const d of ['dJeda', 'dSetel']) if ($(d).open) $(d).close(); G.atur = { mode: KAMERA.mode }; KAMERA.mode = 0; resetPandang(); $('aturK').hidden = false; document.body.classList.add('atur');
  $('akIsi').innerHTML = ATUR_MATA.map(([l, a, b, s], i) => `<div class="geserK"><label for="ak${i}">${l}</label><output id="ao${i}"></output><input type="range" id="ak${i}" min="${i === 4 ? -b : a}" max="${i === 4 ? -a : b}" step="${s}"></div>`).join(''); isiAturKamera(); $('akIsi').scrollTop = 0; aturTataLetak();
  $('akIsi').oninput = e => { const i = +e.target.id.slice(2); mataPakai()[i] = +e.target.value * (i === 4 ? -1 : 1); isiAturKamera(); }; $('akUlang').onclick = () => { const A = mataPakai(); MATA0.forEach((x, i) => { A[i] = x; }); isiAturKamera(); bunyi('klik'); }; $('akSelesai').onclick = tutupAturKamera; $('akSelesai').focus({ preventScroll: true });
}
function tutupAturKamera() { if (!G.atur) return; KAMERA.mode = G.atur.mode; G.atur = null; resetPandang(); $('aturK').hidden = true; document.body.classList.remove('atur'); simpan(); aturTataLetak(); jedaSesi(false); }
