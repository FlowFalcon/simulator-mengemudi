'use strict';
// ── Partikel: asap, percikan air, dan debu ───────────────────────────────
const PARTIKEL = { L: [], maks: 150, m: null };
function buatPartikel() {
  const N = PARTIKEL.maks, q = new THREE.InstancedBufferGeometry(), p = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4), w = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4), r = new THREE.InstancedBufferAttribute(new Float32Array(N * 2), 2); for (const a of [p, w, r]) a.setUsage(THREE.DynamicDrawUsage);
  q.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); q.setIndex([0, 1, 2, 0, 2, 3]); q.setAttribute('iP', p); q.setAttribute('iW', w); q.setAttribute('iR', r); q.instanceCount = 0;
  const m = PARTIKEL.m = new THREE.Mesh(q, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: U.uDerau }, vertexShader: 'attribute vec4 iP,iW;attribute vec2 iR;varying vec2 v,n;varying vec4 w;varying float k;void main(){vec4 p=viewMatrix*vec4(iP.xyz,1.);float c=cos(iR.x),s=sin(iR.x);v=position.xy;n=position.xy*.09+iR.x*vec2(.37,.71);p.xy+=mat2(c,s,-s,c)*position.xy*iP.w;w=iW;w.a*=smoothstep(.25,1.6,-p.z);k=iR.y;gl_Position=projectionMatrix*p;}', fragmentShader: 'varying vec2 v,n;varying vec4 w;varying float k;uniform sampler2D t;void main(){float r=length(v);if(r>1.)discard;float d=texture2D(t,n).r*.65+texture2D(t,n*2.7).g*.35;float a=smoothstep(1.,.1,r+(d-.5)*1.3*k);gl_FragColor=vec4(w.rgb*(.82+d*.36),w.a*a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }));
  m.frustumCulled = false; m.renderOrder = 55; m.visible = false; MESIN.adegan.add(m); Object.assign(PARTIKEL, { p, w, r });
}
// o: vx vy vz laju, s ukuran awal, ds pertambahan ukuran, T umur, a pekat, w warna, g gravitasi, k seberapa berserabut
function kepul(x, y, z, o = {}) { const L = PARTIKEL.L; if (!PARTIKEL.m) return; if (L.length >= PARTIKEL.maks) L.shift(); L.push({ x, y, z, vx: 0, vy: .4, vz: 0, s: .3, ds: .5, T: 2, a: .4, w: [.6, .6, .6], g: 0, k: 1, t: 0, r: Math.random() * TAU, ...o }); }
function gambarPartikel(dt) {
  const { L, p, w, r, m } = PARTIKEL; if (!m) return; const tr = lerp(1, .10, U.uMalam.value); let n = 0;
  for (let i = L.length - 1; i >= 0; i--) { const q = L[i]; q.t += dt; if (q.t >= q.T) { L.splice(i, 1); continue; } q.vy -= q.g * dt; const f = q.g ? 1 : Math.exp(-.7 * dt); q.vx *= f; q.vz *= f; q.x += (q.vx + (q.g ? 0 : .35)) * dt; q.y += q.vy * dt; q.z += (q.vz + (q.g ? 0 : .15)) * dt; q.s += q.ds * dt; }
  for (const q of L) { const u = q.t / q.T; p.setXYZW(n, q.x, q.y, q.z, q.s); w.setXYZW(n, q.w[0] * tr, q.w[1] * tr, q.w[2] * tr, q.a * Math.min(1, u * 8) * (1 - u) * (1 - u * .4)); r.setXY(n++, q.r + q.t * (q.g ? 0 : .12), q.k); }
  m.geometry.instanceCount = n; m.visible = n > 0; if (n) p.needsUpdate = w.needsUpdate = r.needsUpdate = true;
}
const bersihPartikel = () => { PARTIKEL.L.length = 0; };
function cipratan(x, y, z, yaw, v, kuat, W) { // air tersibak di kedua sisi kendaraan
  const c = Math.cos(yaw), s = Math.sin(yaw); for (const g of [-1, 1]) { const l = g * W * .5, a = .5 + Math.random() * .8; kepul(x + c * l + s * -.2, y + .1, z - s * l + c * -.2, { vx: c * g * a * v * .28 - s * v * .35, vz: -s * g * a * v * .28 - c * v * .35, vy: .5 + v * .22 * kuat, g: 7.5, s: .10 + .05 * kuat, ds: .55, T: .6 + .1 * kuat, a: .5, w: [.55, .50, .42], k: .7 }); }
}
function partikelLalin(dt) { // asap solar truk yang menanjak dan air yang disibak kendaraan lain
  for (const A of LALIN.ag) { if (!(A.jarak < 90)) continue; const c = Math.cos(A.yaw), s = Math.sin(A.yaw);
    if (A.J.besar && Math.random() < dt * (A.pitch > .05 && A.v > .3 ? 9 : A.a > .4 ? 5 : .5)) { const b = A.L / 2 - .5; kepul(A.x - c * .8 + s * b, A.y + .55, A.z + s * .8 + c * b, { vx: -c * .5, vz: s * .5, vy: .5, s: .16, ds: .65, T: 2.2, a: A.pitch > .05 ? .5 : .26, w: [.10, .10, .11] }); }
    if (A.v > 1.2 && A.jarak < 60 && Math.random() < dt * 16) { const d = A.e && !A.jalur ? dalamAir(A.e, A.s) : 0; if (d > .05) cipratan(A.x - s * A.L * .35, A.y + d, A.z - c * A.L * .35, A.yaw, A.v, A.J.besar ? 1.7 : A.J.motor ? .5 : 1, A.W); }
  }
}
function partikelPemain(k, dt) { // air, kampas yang kepanasan, dan debu kerikil
  const v = Math.abs(k.u), c = Math.cos(k.yaw), s = Math.sin(k.yaw), hz = k.sp.hz, hx = k.sp.hx; if (KAMERA.mode === 0 && k.air < .05 && k.benam < .05) { if (k.sp.motor && k.panasRem < 1.1) return; }
  if (k.air > .04 && v > 1 && Math.random() < dt * 24) cipratan(k.x - s * hz * .7, k.y + k.air, k.z - c * hz * .7, k.yaw, v, k.sp.motor ? .6 : 1.1, hx * 2);
  if (k.panasRem > .95 && Math.random() < dt * 9 * Math.min(1, k.panasRem)) for (const g of k.sp.motor ? [0] : [-1, 1]) { const b = -hz * .66; kepul(k.x + c * hx * g + s * b, k.y + .3, k.z - s * hx * g + c * b, { vx: -s * k.u * .3, vz: -c * k.u * .3, vy: .7, s: .14, ds: .6, T: 1.8, a: .34, w: [.72, .74, .78] }); }
  if (k.panasKop > .9 && Math.random() < dt * 5) kepul(k.x - s * hz * .3, k.y + .25, k.z - c * hz * .3, { vy: .6, s: .16, ds: .6, T: 1.8, a: .28, w: [.6, .58, .52] });
  if (k.benam > .05 && v > 1.5 && Math.random() < dt * 26) kepul(k.x + c * (Math.random() - .5) * 2 * hx + s * hz, k.y + .1, k.z - s * (Math.random() - .5) * 2 * hx + c * hz, { vx: -s * v * .2, vz: -c * v * .2, vy: 1.2, g: 2, s: .25, ds: 1.3, T: 1.1, a: .4, w: [.62, .54, .42] });
}
