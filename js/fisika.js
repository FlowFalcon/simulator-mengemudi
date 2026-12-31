'use strict';
// ── Fisika kendaraan: mesin, kopling, transmisi, ban, suspensi ───────────
// Arah: yaw positif = putar kiri; depan = (-sin yaw, -cos yaw); kanan = (cos yaw, -sin yaw)
const SPEK = {
  matic: { nama: 'Motor matic', sub: '125 cc, CVT', motor: true, trans: 'cvt', m: 162, L: 1.26, a: .68, b: .58, h: .62, r: .285, hx: .33, hz: .92, k: 1,
    Ie: .0052, idle: 1650, red: 9200, Tp: 11.4, rp: 5800, f0: 1.1, f1: .0014, fin: 10.4, cvt: [.78, 2.62], w0: 2750, w1: 3900, CdA: .5, Crr: .018, Fd: .72, Fb: .48, maks: 100, hirup: .44, knalpot: .27, tRem: 320, tKop: 3600 },
  bebek: { nama: 'Motor bebek', sub: '110 cc, 4 gigi tanpa tuas kopling', motor: true, trans: 'bebek', m: 164, L: 1.23, a: .66, b: .57, h: .6, r: .29, hx: .33, hz: .93, k: 1,
    Ie: .0055, idle: 1450, red: 9300, Tp: 9.8, rp: 5600, f0: 1.1, f1: .0015, fin: 4.06 * 2.64, gears: [2.615, 1.555, 1.136, .916], w0: 2150, w1: 3300, CdA: .5, Crr: .017, Fd: .66, Fb: .5, maks: 100, hirup: .54, knalpot: .29, tRem: 255, tKop: 3600 },
  kopling: { nama: 'Motor kopling', sub: '150 cc, 6 gigi', motor: true, trans: 'manual', m: 198, L: 1.3, a: .66, b: .64, h: .62, r: .3, hx: .36, hz: 1.0, k: 1,
    Ie: .0115, idle: 1450, red: 10600, Tp: 14.2, rp: 7200, f0: 1.4, f1: .002, fin: 3.04 * 2.93, gears: [2.833, 1.875, 1.429, 1.143, .957, .84], w0: 1900, w1: 3300, CdA: .52, Crr: .017, Fd: .82, Fb: .5, maks: 130, hirup: .60, knalpot: .33, tRem: 330, tKop: 3300 },
  mobilMatic: { nama: 'Mobil matic', sub: '1.200 cc, 4 percepatan', trans: 'at', m: 1030, L: 2.45, a: 1.08, b: 1.37, h: .55, r: .29, hx: .84, hz: 1.86, k: 4, dz: -.08,
    Ie: .14, idle: 820, red: 6300, Tp: 113, rp: 4000, f0: 9, f1: .035, fin: 4.35, gears: [2.75, 1.55, 1.0, .7], rev: 2.45, kc: .00155, CdA: .7, Crr: .013, Fr: 9.4, Iz: 1350, B: 9, maks: 160, hirup: .50, knalpot: .28, tRem: 270, tKop: 9e9 },
  mobilManual: { nama: 'Mobil manual', sub: '1.300 cc, 5 percepatan', trans: 'manual', m: 1160, L: 2.66, a: 1.24, b: 1.42, h: .6, r: .3, hx: .84, hz: 2.07, k: 4, dz: .02,
    Ie: .15, idle: 800, red: 6300, Tp: 121, rp: 4200, f0: 10, f1: .036, fin: 5.1, gears: [3.77, 2.045, 1.376, 1, .838], rev: 4.1, w0: 1000, w1: 1750, CdA: .78, Crr: .013, Fr: 9.2, Iz: 1750, B: 8.5, maks: 160, hirup: .56, knalpot: .31, tRem: 290, tKop: 2400 },
};
const RPM = 60 / TAU;
const TUAS = ['P', 'R', 'N', 'D', '2', 'L'];
// Bukaan kopling: di pedal 0,72 mulai selip, di 0,28 menggigit penuh. Di tengahnya (½) kendaraan merayap tanpa gas di jalan datar
const GIGIT = [.28, .72];
const cengkeram = p => clamp((GIGIT[1] - p) / (GIGIT[1] - GIGIT[0]));

class Kendaraan {
  constructor(jenis) { this.jenis = jenis; this.sp = SPEK[jenis]; this.kej = []; this.g = {}; this.roda = []; const s = this.sp;
    this.titikRoda = s.motor ? [[0, -s.a], [0, s.b]] : [[-.72, -s.a], [.72, -s.a], [-.72, s.b], [.72, s.b]];
    this.set(0, 0, 0); }
  set(x, z, yaw) {
    Object.assign(this, { x, z, yaw, u: 0, w: 0, rr: 0, y: 0, vy: 0, pitch: 0, vp: 0, roll: 0, vr: 0, lean: 0, vl: 0, delta: 0, al: 0, at: 0, jatuh: 0, selip: 0, putar: [0, 0], kunciDepan: 0, kunciBelakang: 0, tahan: false, guncang: 0, air: 0, kakiTurun: true, panasRem: 0, basahRem: 0, panasKop: 0, basahSabuk: 0, terendam: 0, tHirup: 0, tKnalpot: 0, ombak: 0, benam: 0 });
    const o = permukaan(x, z, this.g); this.y = o.y; this.vy = 0;
    for (let i = 0; i < this.titikRoda.length; i++) this.roda[i] = { y: 0, komp: 0, tapak: {} };
    this.sejajar();
  }
  sejajar() { // letakkan bodi mengikuti kemiringan tanah
    const t = this.titikRoda.map(p => this.tanah(p, {}).y), s = this.sp;
    if (s.motor) { this.y = (t[0] * s.b + t[1] * s.a) / s.L; this.pitch = Math.atan2(t[0] - t[1], s.L); }
    else { const f = (t[0] + t[1]) / 2, r = (t[2] + t[3]) / 2; this.y = (f * s.b + r * s.a) / s.L; this.pitch = Math.atan2(f - r, s.L); this.roll = Math.atan2((t[1] + t[3] - t[0] - t[2]) / 2, 1.44); }
  }
  nol() { Object.assign(this, { we: 0, hidup: false, starter: 0, gigi: 0, tuas: this.sp.trans === 'at' ? 'P' : 'N', G: 0, rasio: 2.6, gAT: 1, pindah: 0, putus: 0, cap: 0, selipKopling: 0 }); }
  // posisi dunia dari titik lokal (x kanan, z belakang)
  dunia(px, pz) { const c = Math.cos(this.yaw), s = Math.sin(this.yaw); return [this.x + px * c + pz * s, this.z - px * s + pz * c]; }
  tanah(p, o) { const q = this.dunia(p[0], p[1]); return permukaan(q[0], q[1], o); }
  rpm() { return this.we * RPM; }
  ev(n, d) { this.kej.push([n, d]); }

  // ── Kendali diskret ──
  nyalakan(inp) {
    const s = this.sp; if (this.hidup || this.starter > 0) return;
    let salah = null;
    if (s.motor) { if (inp.standar) salah = 'standar'; else if (s.trans === 'cvt' && inp.rem < .2 && inp.remDepan < .2) salah = 'rem'; else if (s.trans === 'manual' && this.gigi && inp.kopling < .7) salah = 'kopling'; else if (s.trans === 'bebek' && this.gigi && inp.rem < .2 && inp.remDepan < .2) salah = 'netral'; }
    else if (s.trans === 'at') { if (this.tuas !== 'P' && this.tuas !== 'N') salah = 'tuas'; else if (inp.rem < .2) salah = 'rem'; }
    else if (this.gigi && inp.kopling < .7) salah = 'kopling';
    if (!salah && this.terendam > 0) salah = this.air > .16 ? 'air' : 'basah';
    if (salah) return this.ev('gagalStarter', salah);
    this.starter = s.motor ? .55 : .85; this.ev('starter');
  }
  matikan() { if (this.hidup) { this.hidup = false; this.ev('dimatikan'); } }
  pindahGigi(ke, inp) {                      // manual / bebek
    const s = this.sp, n = s.gears.length; if (s.trans === 'cvt' || s.trans === 'at') return false;
    const min = s.motor ? 0 : -1; if (ke < min || ke > n || ke === this.gigi) return false;
    if (s.trans === 'manual' && inp.kopling < .62 && (this.gigi !== 0 || ke !== 0) && !(ke === 0 && Math.abs(this.u) < .1 && !this.hidup)) { this.ev('gerigi'); return false; }
    if (ke === -1 && this.u > 1.2) { this.ev('gerigi', 'mundur'); return false; }
    if (ke > 0 && this.gigi === -1 && this.u < -1.2) { this.ev('gerigi', 'maju'); return false; }
    if (s.trans === 'bebek') this.putus = .22;
    this.gigi = ke; this.ev('gigi', ke); return true;
  }
  pindahTuas(t, inp) {                       // transmisi otomatis
    if (this.sp.trans !== 'at' || t === this.tuas) return false; const v = Math.abs(this.u);
    if (this.tuas === 'P' && inp.rem < .2) { this.ev('tuasTerkunci'); return false; }
    if (t === 'P' && v > .8 || t === 'R' && this.u > 1.5 || 'D2L'.includes(t) && this.u < -1.5) { this.ev('gerigi', t === 'P' ? 'parkir' : 'arah'); return false; }
    this.tuas = t; this.ev('gigi', t); return true;
  }

  // ── Mesin dan penyalur tenaga: mengembalikan gaya dorong di roda (N) ──
  tenaga(h, inp, aExt) {
    const s = this.sp, w = this.we, rpm = w * RPM, wi = s.idle / RPM, x = rpm / s.rp;
    const Tm = s.Tp * clamp(x < 1 ? 1 - .58 * (1 - x) * (1 - x) : 1 - 1.05 * (x - 1) * (x - 1), .05, 1), Tf = s.f0 + s.f1 * w;
    let T;
    if (this.starter > 0) { this.starter -= h; const wc = (s.motor ? 420 : 240) / RPM; this.we = damp(w, wc, 14, h); if (this.starter <= 0) { this.hidup = true; this.we = s.idle * 1.35 / RPM; this.ev('hidup'); } return 0; }
    if (this.hidup) {
      // isi silinder: bukaan gas kecil sudah bertenaga di putaran rendah, tapi habis napas di putaran tinggi
      const diam = clamp(Tf / Tm + 1.8 * (wi - w) / wi, 0, s.motor ? .5 : .45), q = 2.7 / (x + .12), gas = (this.tuas === 'R' || this.gigi < 0) && this.u < -4.6 ? inp.gas * clamp((6.4 + this.u) / 1.8) : inp.gas /* mundur dibatasi sekitar 23 km/jam */, isi = (1 - Math.exp(-q * gas)) / (1 - Math.exp(-q));
      let g = Math.max(isi, diam); if (rpm > s.red) g = 0; T = g * Tm - Tf;
    } else T = w > .5 ? -Tf * 2.2 : 0;
    let G = 0, cap = 0;
    if (s.trans === 'manual' && inp.oto) { // kopling otomatis: menggigit mengikuti putaran, lepas sebelum mesin sempat mati
      this.putus = Math.max(0, this.putus - h); G = this.gigi ? (this.gigi < 0 ? -s.rev : s.gears[this.gigi - 1]) * s.fin : 0; const a = s.w0 / RPM, b = s.w1 / RPM;
      cap = this.putus > 0 ? 0 : s.Tp * 1.7 * clamp((w * w - a * a) / (b * b - a * a), 0, 1.4); if (Math.abs(this.u) > 3 && this.putus <= 0 && w > wi * 1.12) cap = Math.max(cap, s.Tp * .5);
    }
    else if (s.trans === 'manual') { const e = cengkeram(inp.kopling); G = this.gigi ? (this.gigi < 0 ? -s.rev : s.gears[this.gigi - 1]) * s.fin : 0; cap = s.Tp * 1.9 * Math.pow(e, 2.9); }
    else if (s.trans === 'bebek') { this.putus = Math.max(0, this.putus - h); G = this.gigi ? s.gears[this.gigi - 1] * s.fin : 0; const a = s.w0 / RPM, b = s.w1 / RPM; cap = this.putus > 0 ? 0 : s.Tp * 1.7 * clamp((w * w - a * a) / (b * b - a * a), 0, 1.4); if (this.u > 3 && cap < s.Tp * .5 && this.putus <= 0) cap = s.Tp * .5; }
    else if (s.trans === 'cvt') {
      const wr = Math.max(0, this.u) / s.r * s.fin, tuju = lerp(3400, 7900, Math.pow(inp.gas, .9)) / RPM; const rt = wr > 5 ? clamp(tuju / wr, s.cvt[0], s.cvt[1]) : s.cvt[1];
      this.rasio = toward(this.rasio, rt, (rt > this.rasio ? 1.1 : 1.9) * h); G = s.fin * this.rasio; const a = s.w0 / RPM, b = s.w1 / RPM; cap = s.Tp * 1.6 * clamp((w * w - a * a) / (b * b - a * a), 0, 1.5);
    }
    if (s.trans === 'at') return this.konverter(h, T);
    if (this.panasKop > .9) cap *= 1 - .55 * smooth(.9, 1.5, this.panasKop); if (s.trans === 'cvt' && this.basahSabuk > 0) cap *= 1 - .62 * this.basahSabuk; this.G = G; let F = 0;
    if (G && cap > 0) {
      const wIn = this.u / s.r * G, Iv = this.tahan ? 1e9 : s.m * s.r * s.r / (G * G);
      const Ts = ((w - wIn) / h + T / s.Ie - (this.tahan ? 0 : aExt * G / s.r)) / (1 / s.Ie + 1 / Iv), Tc = clamp(Ts, -cap, cap);
      this.selipKopling = Math.abs(w - wIn); this.beban = Tc; if (this.selipKopling > 6) this.panasKop = Math.min(2, this.panasKop + Math.abs(Tc) * this.selipKopling / s.Tp / s.tKop * h); this.we = Math.max(0, w + (T - Tc) / s.Ie * h); F = Tc * G * .92 / s.r;
      if ((s.trans !== 'manual' || inp.oto) && Tc < 0) F *= .8;
    } else { this.we = Math.max(0, w + T / s.Ie * h); this.selipKopling = 0; this.beban = 0; }
    if (this.hidup && this.we < wi * (s.motor ? .42 : .485)) { this.hidup = false; this.ev('mogok'); }
    return F;
  }
  konverter(h, T) {
    const s = this.sp, t = this.tuas, v = this.u * 3.6; let F = 0;
    if (t === 'P' || t === 'N') { this.we = Math.max(0, this.we + T / s.Ie * h); this.G = 0; this.gAT = 1; if (this.hidup && this.we * RPM < s.idle * .4) { this.hidup = false; this.ev('mogok'); } return 0; }
    const maks = t === 'D' ? 4 : t === '2' ? 2 : 1, g = this.inp ? this.inp.gas : 0, naik = [0, 17 + 24 * g, 36 + 42 * g, 60 + 56 * g];
    this.pindah -= h;
    if (t !== 'R' && this.pindah <= 0) { if (this.gAT < maks && v > naik[this.gAT]) { this.gAT++; this.pindah = .7; } else if (this.gAT > 1 && (v < naik[this.gAT - 1] * .66 - 2 || this.gAT > maks && v < 95)) { this.gAT--; this.pindah = .6; } }
    if (t === 'R') this.gAT = 1;
    const Gt = (t === 'R' ? -s.rev : s.gears[this.gAT - 1]) * s.fin; this.G = this.G * Gt <= 0 ? Gt : damp(this.G, Gt, 9, h);
    const w = Math.max(this.we, 1), wt = this.u / s.r * this.G, sr = clamp(wt / w, -1, 3), c = s.kc * w * w;
    let Tp, R = 1; if (sr < 1) { Tp = c * (1 - Math.pow(Math.max(0, sr), 3.5)); R = Math.max(1, lerp(2.05, 1, Math.max(0, sr) / .86)); } else Tp = -c * .5 * Math.min(1, (sr - 1) * 4) - Math.min(12, (wt - w) * .12);
    if (this.gAT >= 3 && sr > .85 && this.hidup) Tp += clamp((w - wt) * .9, -60, 60);
    if (!this.hidup) Tp = Math.min(Tp, 0);
    this.beban = Tp; this.we = Math.max(0, this.we + (T - Tp) / s.Ie * h); F = Tp * R * this.G * .88 / s.r;
    if (this.hidup && this.we * RPM < s.idle * .38) { this.hidup = false; this.ev('mogok'); }
    return F;
  }

  dayaRem() { return (1 - .74 * smooth(.92, 1.5, this.panasRem)) * (1 - .5 * this.basahRem); }        // kampas panas atau basah kehilangan daya
  suhu(dt) { // panas dibuang ke udara; air membasahi rem, sabuk CVT, dan bisa masuk ke mesin
    const s = this.sp, au = Math.abs(this.u), dalam = this.air + this.ombak; this.panasRem = Math.max(0, this.panasRem - this.panasRem * (.007 + .001 * au + (dalam > .1 ? .5 : 0)) * dt); this.panasKop = Math.max(0, this.panasKop - this.panasKop * (.014 + .002 * au) * dt);
    if (dalam > .14) this.basahRem = Math.min(1, this.basahRem + dt * .7); else this.basahRem = Math.max(0, this.basahRem - dt * .012); if (dalam > .24) this.basahSabuk = Math.min(1, this.basahSabuk + dt * .3); else this.basahSabuk = Math.max(0, this.basahSabuk - dt * .09);
    const muka = dalam > .05 ? dalam + .0042 * au * au : 0, wi = s.idle / RPM;        // makin cepat, makin tinggi air yang terdorong ke depan
    if (this.hidup && muka > s.hirup) this.tHirup += dt * (1 + (muka - s.hirup) * 9); else this.tHirup = Math.max(0, this.tHirup - dt); if (this.hidup && dalam > s.knalpot && this.we < wi * 1.55) this.tKnalpot += dt * (1 + (dalam - s.knalpot) * 5); else this.tKnalpot = Math.max(0, this.tKnalpot - dt * 2);
    if (this.tHirup > .7 || this.tKnalpot > 3) { this.sebabAir = this.tHirup > .7 ? 'hirup' : 'knalpot'; this.hidup = false; this.tHirup = this.tKnalpot = 0; this.terendam = this.sebabAir === 'hirup' ? 9 : 3.5; this.ev('mogok'); }
    if (this.terendam > 0 && dalam < .16) this.terendam = Math.max(0, this.terendam - dt);
  }
  langkah(dt, inp) {
    this.inp = inp; this.suhu(dt); const n = Math.max(1, Math.round(dt * 240)), h = dt / n;
    if (this.jatuh > 0) return this.tergeletak(dt);
    for (let i = 0; i < n; i++) { this.sub(h, inp); if (i % 2 === 1 || n === 1) this.suspensi(h * (n === 1 ? 1 : 2)); if (this.jatuh > 0) break; }
  }
  sub(h, inp) {
    const s = this.sp, W = s.m * G9, mu = (this.muJalan || .92), sn = Math.sin(this.lereng || 0), au = Math.abs(this.u), arah = this.u > 0 ? 1 : this.u < 0 ? -1 : 0;
    const aG = -G9 * sn, Fdrag = .6 * s.CdA * this.u * au + (this.air > .02 ? this.air * (s.motor ? 260 : 1300) * this.u * Math.min(au, 6) * .3 : 0), Froll = s.Crr * W * (1 + (this.kasar || 0) * .9) + (this.benam || 0) * W * .44, kr = this.dayaRem();
    // rem
    let Fr = 0, Nd, kunciD = false, kunciB = false; const pin = this.al / G9 * s.h / s.L;
    if (s.motor) {
      const Nf = W * clamp(s.b / s.L - pin, .1, 1), Nr = W * clamp(s.a / s.L + pin, .06, 1), gLat = Math.min(.95, Math.abs(this.at) / (mu * G9)), sisa = Math.sqrt(1 - gLat * gLat);
      let fd = inp.remDepan * s.Fd * W * kr, fb = inp.rem * s.Fb * W * kr; if (s.trans === 'cvt') fd += inp.rem * .12 * W * kr;    // rem kombinasi
      const bd = mu * Nf * Math.max(.25, sisa), bb = mu * Nr * Math.max(.25, sisa); if (inp.abs) { fd = Math.min(fd, bd * .94); fb = Math.min(fb, bb * .92); } // rem anti-kunci
      else { if (fd > bd) { kunciD = au > 1.5; fd = mu * Nf * .82; } if (fb > bb) { kunciB = au > 1.5; fb = mu * Nr * .8; } }
      Fr = fd + fb; Nd = Nr;
    } else {
      const maks = mu * W * (inp.abs ? .92 : .97); Fr = Math.min(inp.rem * s.Fr * s.m * kr, maks); if (inp.rem * s.Fr * s.m * kr > maks && !inp.abs) kunciD = au > 2;
      if (inp.remTangan) { Fr = Math.min(Fr + .34 * W * Math.min(1, mu), maks); kunciB = au > 3; } if (this.tuas === 'P' && s.trans === 'at') Fr += .5 * W;
      Nd = W * clamp(s.b / s.L - pin, .2, .8);
    }
    if (Fr > 0 && au > .3) { const q = Fr / s.m * au * h; this.panasRem += q / s.tRem * (1 + 1.3 * smooth(.02, .07, -sn * arah)); this.basahRem = Math.max(0, this.basahRem - q / 26); }
    const Fres = Fr + Froll; const aExt = aG - (arah * Fres + Fdrag) / s.m;
    let F = this.tenaga(h, inp, aExt); const batas = mu * Nd * (inp.abs ? .93 : 1); this.spin = Math.abs(F) > batas && !inp.abs; F = clamp(F, -batas, batas);
    if (inp.dorong && s.motor && au < 1.2) F += -s.m * 1.4 * clamp((this.u + .9) / .9, 0, 1);
    // integrasi maju; rem dan gesek tidak boleh membalik arah
    const Fd = F + aG * s.m - Fdrag; let u1;
    if (au < .02 && Math.abs(Fd) <= Fres) { u1 = 0; this.tahan = true; }
    else { this.tahan = false; const d = arah || Math.sign(Fd); u1 = this.u + (Fd - d * Fres) / s.m * h; if (arah && u1 * arah < 0 && Fres > 0) { if (Math.abs(Fd) <= Fres) u1 = 0; } }
    if (inp.jaga && u1 * inp.jaga < 0 && this.u * inp.jaga > -.05) u1 = 0;                                          // penahan tanjakan: tidak melorot berlawanan arah
    if (!s.motor) u1 += this.w * this.rr * h * .4;
    this.al = damp(this.al, (u1 - this.u) / h, 18, h); this.u = u1;
    this.kunciDepan = kunciD ? this.kunciDepan + h : Math.max(0, this.kunciDepan - h * 3); this.kunciBelakang = kunciB ? this.kunciBelakang + h : Math.max(0, this.kunciBelakang - h * 3);
    if (s.motor) this.beloMotor(h, inp, mu); else this.beloMobil(h, inp, mu);
    // posisi
    const c = Math.cos(this.yaw), sy = Math.sin(this.yaw); this.x += (-sy * this.u - c * this.w) * h; this.z += (-c * this.u + sy * this.w) * h; this.yaw = wrapPi(this.yaw + this.rr * h);
    this.jarakTempuh = (this.jarakTempuh || 0) + Math.abs(this.u) * h;
    this.putar[0] += (kunciD && s.motor ? this.u * .15 : this.u) / s.r * h; this.putar[1] += (kunciB ? this.u * .1 : this.u) / s.r * h + (this.spin && inp.gas > .3 ? F > 0 ? 18 * h : 0 : 0);
  }
  // Batas kemudi mengecil saat laju naik. halus = nyaman untuk pemula, sekitar 0,4 g. Tanpa halus, setir bisa melebihi daya cengkeram ban
  batasDelta(v, halus) { const q = v * v, d = .004 + (halus ? 3.9 : 5.4) * this.sp.L / (q + .4); return Math.min(.61, halus ? d : Math.max(d, .055 + 4.6 / (6.2 + q * .55))); }
  batasPutar(v, mu, halus) { const lim = Math.atan(Math.min(halus ? .5 : .82, mu * (halus ? .62 : .84))) * smooth(.4, 5, v) + .02; return Math.min(v * Math.tan(.66) / this.sp.L, v > .3 ? G9 * Math.tan(lim) / v : 99); }
  stirUntuk(rr, halus) { // besar setir (-1..1) yang menghasilkan laju putar rr
    const v = Math.max(.8, Math.abs(this.u)); return clamp(this.sp.motor ? -rr / this.batasPutar(v, this.muJalan || .92, halus) : -Math.atan(rr * this.sp.L / v) / this.batasDelta(v, halus), -1, 1);
  }
  beloMobil(h, inp, mu) {
    const s = this.sp, v = Math.abs(this.u), maks = this.batasDelta(v, inp.halus); this.delta = damp(this.delta, -inp.stir * maks, inp.halus ? 9 : 14, h);
    const kin = this.u * Math.tan(this.delta) / s.L, uu = Math.max(v, .8), ar = this.u < 0 ? -1 : 1, W = s.m * G9, D = mu * W;
    const af = this.delta * ar - Math.atan2(this.w + s.a * this.rr, uu), ab = -Math.atan2(this.w - s.b * this.rr, uu), C = 1.35, sl = Math.abs(this.al) / (mu * G9), sisa = Math.sqrt(Math.max(.08, 1 - Math.min(1, sl * sl) * .85));
    const Ff = D * s.b / s.L * sisa * Math.sin(C * Math.atan(s.B * af)), Fb = D * s.a / s.L * (inp.remTangan && v > 3 ? .35 : sisa) * Math.sin(C * Math.atan(s.B * 1.12 * ab));
    const w1 = this.w + ((Ff * Math.cos(this.delta) + Fb) / s.m - this.u * this.rr) * h, r1 = this.rr + (s.a * Ff - s.b * Fb) / s.Iz * h, k = smooth(2.2, 5.5, v);
    this.w = lerp(kin * s.b, w1, k); this.rr = lerp(kin, r1, k);
    this.at = damp(this.at, (Ff + Fb) / s.m * k + this.u * kin * (1 - k), 14, h);
    this.selip = damp(this.selip, Math.max(smooth(.13, .3, Math.max(Math.abs(af), Math.abs(ab))) * k, this.kunciDepan > .05 ? .8 : 0, this.kunciBelakang > .05 ? .8 : 0, this.spin ? .6 : 0), 20, h);
  }
  beloMotor(h, inp, mu) {
    const s = this.sp, v = Math.abs(this.u), maks = this.batasPutar(v, mu, inp.halus) * (this.u < 0 ? -1 : 1);
    const tr = -inp.stir * maks; this.rr = damp(this.rr, tr, inp.halus ? v > 4 ? 6.8 : 9 : 9, h); this.w = 0;
    const lat = this.u * this.rr; this.at = lat; let tl = Math.atan(lat / G9);
    if (v < 2.2 && v > .35 && this.hidup) tl += Math.sin(performance.now() * .004) * .035 * (1 - v / 2.2);          // goyang saat merayap
    const al = (tl - this.lean) * 60 - this.vl * 13; this.vl += al * h; this.lean += this.vl * h;
    this.delta = v > .3 ? clamp(Math.atan(this.rr * s.L / Math.max(v, .6)) * (this.u < 0 ? -1 : 1), -.66, .66) : damp(this.delta, -inp.stir * .6, 7, h); this.kakiTurun = v < 1.1;
    const pakai = Math.hypot(lat, this.al < -1 ? this.al : 0) / (mu * G9);
    this.selip = damp(this.selip, Math.max(smooth(.95, 1.2, pakai), this.kunciBelakang > .03 ? .9 : 0, this.kunciDepan > .03 ? 1 : 0, this.spin ? .5 : 0), 25, h);
    if (this.kunciBelakang > .08) this.yaw += Math.sin(performance.now() * .012) * .12 * h * Math.min(1, v / 6);
    if (v > 3.2 && (this.kunciDepan > (Math.abs(this.lean) > .2 ? .13 : .42) || pakai > 1.16 && Math.abs(this.lean) > .25 && (this.licin = (this.licin || 0) + h) > (inp.abs ? .8 : .22))) this.tumbang(this.kunciDepan > .1 ? 'remDepan' : 'licin');
    if (pakai < 1.1) this.licin = 0;
  }
  tumbang(sebab) { if (this.jatuh > 0 || !this.sp.motor) return; this.jatuh = .001; this.sisiJatuh = this.lean < 0 || this.lean === 0 && Math.random() < .5 ? -1 : 1; this.ev('jatuh', sebab); this.hidup = false; }
  tergeletak(dt) { // motor rebah dan meluncur
    this.jatuh += dt; this.lean = damp(this.lean, this.sisiJatuh * 1.32, 7, dt); const v = Math.max(0, Math.abs(this.u) - 6.5 * dt); this.u = Math.sign(this.u) * v; this.rr = damp(this.rr, 0, 1.5, dt); this.yaw += this.rr * dt;
    this.x += -Math.sin(this.yaw) * this.u * dt; this.z += -Math.cos(this.yaw) * this.u * dt; this.we = damp(this.we, 0, 4, dt); this.selip = v > .5 ? .8 : 0; const o = this.tanah([0, 0], this.g); this.y = damp(this.y, o.y, 12, dt); this.pitch = damp(this.pitch, 0, 6, dt);
  }
  suspensi(h) {
    const s = this.sp, motor = s.motor, n = this.titikRoda.length, ms = s.m, f = motor ? 1.9 : 1.45, kw = ms * Math.pow(TAU * f, 2), z = .34, cw = 2 * z * TAU * f * ms;
    let Fy = 0, Mp = 0, Mr = 0, mu = 0, kasar = 0, air = 0, benam = 0, tf = 0, tb = 0; const apung = .72 * smooth(11.5, 19, Math.abs(this.u)); const amb = ms * G9 / kw;
    for (let i = 0; i < n; i++) {
      const p = this.titikRoda[i], o = this.tanah(p, this.roda[i].tapak), R = this.roda[i]; mu += o.mu * (o.air > .012 ? 1 - apung : 1) / n; benam += o.benam / n; kasar += o.r / n; air = Math.max(air, o.air); if (p[1] < 0) tf += o.y; else tb += o.y;
      const porsi = motor ? (i ? s.a : s.b) / s.L : (i < 2 ? s.b : s.a) / s.L / 2, riak = o.r > .1 ? (derau(this.x * 3.1 + i * 7, this.z * 3.1 + i * 3) - .5) * .022 * o.r * Math.min(1, Math.abs(this.u) / 4) : 0;
      const ym = this.y - Math.sin(this.pitch) * p[1] + (motor ? 0 : Math.sin(this.roll) * p[0]), komp = o.y + riak + amb - ym, vk = (R.tl !== undefined ? clamp((o.y + riak - R.tl) / h, -4, 4) : 0) - (this.vy - this.vp * p[1] + (motor ? 0 : this.vr * p[0])); R.tl = o.y + riak; R.komp = clamp(komp - amb, -.1, .13); R.y = o.y;
      let F = porsi * (kw * clamp(komp, 0, .5) + (komp > 0 ? cw * vk : 0)); if (komp > amb + .13) F += porsi * kw * 4 * (komp - amb - .13); F = Math.max(0, F); Fy += F; Mp -= F * p[1]; Mr += F * p[0];
    }
    if (motor) { tf *= 1; } else { tf /= 2; tb /= 2; }
    this.lereng = Math.atan2(tf - tb, s.L); this.muJalan = mu * (NET.basah ? .64 : .93); this.kasar = kasar; this.air = air; this.benam = benam;
    const Ip = ms * s.L * s.L * .24, Ir = ms * .42, vy0 = this.vy;
    this.vy += (Fy / ms - G9) * h; this.y += this.vy * h; this.vp += (Mp + ms * this.al * s.h * .8) / Ip * h; this.vp *= 1 - .6 * h; this.pitch += this.vp * h;
    if (!motor) { this.vr += (Mr + ms * this.at * s.h * .55) / Ir * h; this.vr *= 1 - 2 * h; this.roll += this.vr * h; }
    const g = Math.abs(this.vy - vy0) / h; this.guncang = Math.max(this.guncang * (1 - 5 * h), g > 7 ? g / 12 : 0);
    if (this.y < Math.min(tf, tb) - .15 || !isFinite(this.y)) { this.y = (tf + tb) / 2; this.vy = 0; this.sejajar(); this.vp = this.vr = 0; }
  }
}
