'use strict';
// ── Mesin render: kualitas, kamera, bayangan, dan pasca-proses ───────────
const MUTU_DAFTAR = {
  ringan: { nama: 'ringan', lapis: 256, aniso: 2, flora: .42, bayang: 1024, lebarB: 31, dpr: 1.45, pasca: false, jauh: 420, rinci: 1, cermin: 384, tunda: 3, jauhC: 110, lalin: .7 },
  sedang: { nama: 'sedang', lapis: 512, aniso: 4, flora: .78, bayang: 1536, lebarB: 48, dpr: 1.25, pasca: true, jauh: 760, rinci: 2, cermin: 720, tunda: 2, jauhC: 170, lalin: 1 },
  tinggi: { nama: 'tinggi', lapis: 512, aniso: 8, flora: 1, bayang: 2560, lebarB: 62, dpr: 2, pasca: true, jauh: 1200, rinci: 3.2, cermin: 1024, tunda: 2, jauhC: 170, lalin: 1 },
};
let MUTU = MUTU_DAFTAR.sedang;
const MESIN = { r: null, adegan: null, kam: null, skala: 1, dekat: 1, waktu: 0 }; // dekat: pengali jarak pandang bila perangkat kewalahan
function buatMesin(kanvas) {
  const r = MESIN.r = new THREE.WebGLRenderer({ canvas: kanvas, antialias: !MUTU.pasca, powerPreference: 'high-performance', stencil: false }); r.toneMapping = THREE.ACESFilmicToneMapping; r.outputColorSpace = THREE.SRGBColorSpace; r.info.autoReset = false; tambalBayang();
  const S = MESIN.adegan = new THREE.Scene(), K = MESIN.kam = new THREE.PerspectiveCamera(60, 1, .12, 1600); S.add(K); K.rotation.order = 'YXZ';
  const m = MESIN.surya = new THREE.DirectionalLight(0xffffff, 4); aturBayang(); S.add(m, m.target);
  MESIN.isi = new THREE.HemisphereLight(0xffffff, 0x99886a, 0); S.add(MESIN.isi);
  { const l = MESIN.sorot = new THREE.SpotLight(0xfff1d6, 0, 70, .52, .75, 1.35); l.castShadow = false; S.add(l, l.target); }   // lampu depan pemain (selalu ada supaya shader tidak dikompilasi ulang)
  if (MUTU.pasca) MESIN.pasca = new Pasca(r); ukurUlang();
}
// ── Bayangan ──
// Mutu ringan: peta kecil di depan pemain dengan empat sampel yang dihaluskan. Di semua mutu tepi petanya memudar, tidak terpotong.
function tambalBayang() {
  const C = THREE.ShaderChunk, n = 'shadowmap_pars_fragment'; for (const [a, b] of [
    ['shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );', 'vec2 px = 1. / shadowMapSize, uq = shadowCoord.xy * shadowMapSize - .5, fq = fract(uq); uq = (floor(uq) + .5) * px; shadow = mix(mix(texture2DCompare(shadowMap, uq, shadowCoord.z), texture2DCompare(shadowMap, uq + vec2(px.x, 0.), shadowCoord.z), fq.x), mix(texture2DCompare(shadowMap, uq + vec2(0., px.y), shadowCoord.z), texture2DCompare(shadowMap, uq + px, shadowCoord.z), fq.x), fq.y);'],
    ['return mix( 1.0, shadow, shadowIntensity );', 'vec2 tp = abs(shadowCoord.xy * 2. - 1.); return mix(1., shadow, shadowIntensity * (1. - smoothstep(.8, 1., max(tp.x, tp.y))));']]) if (C[n].includes(a)) C[n] = C[n].replace(a, b);
}
function aturBayang() { // ukuran dan jenis peta bayangan menurut mutu
  const m = MESIN.surya, s = m.shadow, c = s.camera, L = MESIN.lebarBayang = MUTU.lebarB, P = MESIN.r.shadowMap; P.enabled = m.castShadow = true; P.type = MUTU.nama === 'ringan' ? THREE.BasicShadowMap : THREE.PCFSoftShadowMap; s.mapSize.set(MUTU.bayang, MUTU.bayang); if (s.map) { s.map.dispose(); s.map = null; } c.left = c.bottom = -L; c.right = c.top = L; c.near = 1; c.far = 340; c.updateProjectionMatrix(); s.bias = -.0004; s.normalBias = .05; s.radius = 2; redupBayang(false);
}
function redupBayang(v) { const s = MESIN.surya.shadow; MESIN.redup = v; s.autoUpdate = !v; s.intensity = v ? 0 : U.uHujan.value ? .5 : 1; }   // perangkat kewalahan: bayangan berhenti digambar tanpa mengompilasi ulang bahan
const kasarBayang = (r, o, k, kb, g) => { const u = g.userData; if (u.lod) { u.gambar = g.drawRange.count; if (MUTU.rinci > 1) g.setDrawRange(0, Math.min(u.gambar, u.lod[2])); else g.setDrawRange(...u.teduh); } }, pulihBayang = (r, o, k, kb, g) => { const u = g.userData; if (u.lod) g.setDrawRange(0, u.gambar); }; // benda kecil (dan kabel, di mutu ringan) tidak ikut membuat bayangan
function ukurUlang() { const r = MESIN.r, w = r.domElement.clientWidth || innerWidth, h = r.domElement.clientHeight || innerHeight, d = Math.min(devicePixelRatio || 1, MUTU.dpr) * MESIN.skala; r.setPixelRatio(d); r.setSize(w, h, false); MESIN.kam.aspect = w / h; MESIN.kam.updateProjectionMatrix(); if (MESIN.pasca) MESIN.pasca.ukur(Math.max(2, Math.floor(w * d)), Math.max(2, Math.floor(h * d))); MESIN.w = w; MESIN.h = h; }
function terapkanSuasana(S) { const m = MESIN.surya; m.color.setRGB(...S.mat); m.intensity = S.I; MESIN.adegan.environment = LANGIT3.rt.texture; MESIN.adegan.environmentIntensity = 1; MESIN.r.toneMappingExposure = S.eks; redupBayang(MESIN.redup); }
function posisiSurya(p) { // peta bayangan berada di depan pandangan pemain, dibulatkan ke piksel bayangan agar tidak berkedip
  const m = MESIN.surya, d = U.uMatahari.value, L = MESIN.lebarBayang, e = MESIN.kam.matrixWorld.elements, h = L * .5 / (Math.hypot(e[8], e[10]) || 1); p = (posisiSurya.p || (posisiSurya.p = new THREE.Vector3())).set(p.x - e[8] * h, p.y, p.z - e[10] * h); { const t = L * 2 / MUTU.bayang, a = posisiSurya, up = Math.abs(d.y) > .98 ? [1, 0, 0] : [0, 1, 0]; const f = a.f || (a.f = new THREE.Vector3()), r = a.r || (a.r = new THREE.Vector3()), u = a.u || (a.u = new THREE.Vector3()); f.copy(d); r.set(...up).cross(f).normalize(); u.copy(f).cross(r); const x = Math.round(p.dot(r) / t) * t, y = Math.round(p.dot(u) / t) * t, z = p.dot(f); m.target.position.set(0, 0, 0).addScaledVector(r, x).addScaledVector(u, y).addScaledVector(f, z); } m.position.copy(m.target.position).addScaledVector(d, 170); m.target.updateMatrixWorld(); m.updateMatrixWorld();
}
class Pasca { // HDR → bloom → tone mapping, plus tetes hujan di kaca/visor
  constructor(r) {
    this.r = r; const T = THREE, o = { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false }; this.rt = new T.WebGLRenderTarget(4, 4, { ...o, depthBuffer: true, samples: 4 }); this.a = [1, 2, 3].map(() => [new T.WebGLRenderTarget(4, 4, o), new T.WebGLRenderTarget(4, 4, o)]);
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); this.s = new T.Scene(); this.q = new T.Mesh(g); this.q.frustumCulled = false; this.s.add(this.q); this.k = new T.Camera(); const vs = 'varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', M = (fs, u) => new T.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false, toneMapped: false });
    this.terang = M('varying vec2 v;uniform sampler2D t;uniform vec2 d;uniform float a;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(float(i&1)*2.-1.,float(i>>1)*2.-1.)*d;c+=min(texture2D(t,v+o).rgb,vec3(14.));}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(a,a*2.2,l),1.);}', { t: { value: null }, d: { value: new T.Vector2() }, a: { value: 1.1 } });
    this.kabur = M('varying vec2 v;uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.227;c+=(texture2D(t,v+d*1.385).rgb+texture2D(t,v-d*1.385).rgb)*.316;c+=(texture2D(t,v+d*3.231).rgb+texture2D(t,v-d*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}', { t: { value: null }, d: { value: new T.Vector2() } });
    this.gabung = M(`varying vec2 v;uniform sampler2D t,b0,b1,b2;uniform float kb,tetes,waktu,asp,merah,seka,kaca;
      vec3 N13(float p){vec3 q=fract(vec3(p)*vec3(.1031,.11369,.13787));q+=dot(q,q.yzx+19.19);return fract(vec3((q.x+q.y)*q.z,(q.x+q.z)*q.y,(q.y+q.z)*q.x));}float S(float a,float b,float x){return smoothstep(a,b,x);}
      vec2 jalur(vec2 uv,float w){vec2 U=uv;uv.y+=w*.75;vec2 a=vec2(6.,1.),gr=a*2.,id=floor(uv*gr);float cs=fract(sin(id.x*12345.564)*7658.76);uv.y+=cs;id=floor(uv*gr);vec3 n=N13(id.x*35.2+id.y*2376.1);vec2 st=fract(uv*gr)-vec2(.5,0.);float x=n.x-.5,y=U.y*20.;float wg=sin(y+sin(y));x+=wg*(.5-abs(x))*(n.z-.5);x*=.7;float ti=fract(w+n.z);y=(S(0.,.85,ti)*S(1.,.85,ti)-.5)*.9+.5;vec2 p=vec2(x,y);float d=length((st-p)*a.yx),m=S(.4,.0,d);float r=sqrt(S(1.,y,st.y)),cd=abs(st.x-x),tr=S(.23*r,.15*r*r,cd)*S(-.02,.02,st.y-y);tr*=r*r;return vec2(m+tr*.25,tr);}
      float diam(vec2 uv,float w){uv*=34.;vec2 id=floor(uv);uv=fract(uv)-.5;vec3 n=N13(id.x*107.45+id.y*3543.654);vec2 p=(n.xy-.5)*.7;float d=length(uv-p),f=fract(w*.25+n.z);return S(.3,0.,d)*fract(n.z*10.)*S(0.,.025,f)*S(1.,.6,f);}
      float dr(vec2 uv,float w){return S(.3,1.,diam(uv,w)*1.6+jalur(uv,w).x+jalur(uv*1.85,w).x);}
      void main(){vec2 p=v;if(tetes>.01){vec2 u=(v-.5)*vec2(asp,1.)*.85,e=vec2(.0016,0.);float w=waktu*.22,c=dr(u,w),x=dr(u+e,w),y=dr(u+e.yx,w);vec2 n=vec2(x-c,y-c);p+=n*tetes*.55*smoothstep(kaca-.02,kaca+.05,v.y);}
      vec3 c=texture2D(t,p).rgb;c+=(texture2D(b0,p).rgb*.5+texture2D(b1,p).rgb*.7+texture2D(b2,p).rgb*.9)*kb;vec2 q=v-.5;c*=1.-dot(q,q)*.42;c=mix(c,vec3(.5,.02,.01)*(.4+c.r),merah*dot(q,q)*2.6);gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      float gr=fract(sin(dot(gl_FragCoord.xy+waktu*61.,vec2(12.9898,78.233)))*43758.5453);gl_FragColor.rgb+=(gr-.5)*.012;}`, { t: { value: null }, b0: { value: null }, b1: { value: null }, b2: { value: null }, kb: { value: .16 }, tetes: { value: 0 }, waktu: { value: 0 }, asp: { value: 1 }, merah: { value: 0 }, seka: { value: 0 }, kaca: { value: -1 } }); this.gabung.toneMapped = true;
  }
  ukur(w, h) { this.w = w; this.h = h; this.rt.setSize(w, h); this.a.forEach((p, i) => p.forEach(t => t.setSize(Math.max(2, w >> (i + 2)), Math.max(2, h >> (i + 2))))); this.gabung.uniforms.asp.value = w / h; }
  lukis(m, rt) { this.q.material = m; this.r.setRenderTarget(rt); this.r.render(this.s, this.k); }
  render(s, k) {
    const r = this.r; r.setRenderTarget(this.rt); r.render(s, k); const sh = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; let src = this.rt.texture, sw = this.w, sh2 = this.h; this.terang.uniforms.a.value = lerp(1.35, .75, U.uMalam.value);
    this.a.forEach(([a, b], i) => { if (!i) { this.terang.uniforms.t.value = src; this.terang.uniforms.d.value.set(1 / sw, 1 / sh2); this.lukis(this.terang, a); } else { this.kabur.uniforms.t.value = src; this.kabur.uniforms.d.value.set(0, 0); this.lukis(this.kabur, a); } this.kabur.uniforms.t.value = a.texture; this.kabur.uniforms.d.value.set(1 / a.width, 0); this.lukis(this.kabur, b); this.kabur.uniforms.t.value = b.texture; this.kabur.uniforms.d.value.set(0, 1 / a.height); this.lukis(this.kabur, a); src = a.texture; });
    const u = this.gabung.uniforms; u.t.value = this.rt.texture; u.b0.value = this.a[0][0].texture; u.b1.value = this.a[1][0].texture; u.b2.value = this.a[2][0].texture; u.kb.value = lerp(.10, .34, U.uMalam.value); u.waktu.value = MESIN.waktu; this.lukis(this.gabung, null); r.shadowMap.autoUpdate = sh;
  }
}
function lukisLayar() { const M = MESIN; M.r.info.reset(); if (M.pasca) M.pasca.render(M.adegan, M.kam); else { M.r.setRenderTarget(null); M.r.render(M.adegan, M.kam); } }

// ── Rakit dunia ──
async function rakitDunia(lapor) {
  const G = MESIN.adegan, jeda = () => new Promise(r => setTimeout(r, 0)), t0 = performance.now(), cat = []; const hitung = () => { let a = 0; for (const b of D3.sb.values()) a += b.I.length / 3; return a; }; const tahap = async (n, p, f) => { const q = hitung(); lapor(n, p); await jeda(); const t = performance.now(); await f(); cat.push(n + ' ' + (performance.now() - t).toFixed(0) + 'ms ' + Math.round((hitung() - q) / 1000) + 'k'); };
  await tahap('Memetakan jalan', .30, () => { Bentuk.init(); buatJaringan(); siapkanRintangan(); siapkanPenyelamat(); buatTanah(); });
  await tahap('Memasang rambu dan papan nama', .38, async () => { try { await Promise.race([Promise.all(['800 30px Overpass', '900 30px Overpass', '700 30px Overpass', '400 30px Anton'].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 2500))]); } catch (e) { } mulaiAtlas(); TEKS.daun = buatAtlasDaun(); buatLampuJalan(); buatTiang(); buatRambu(); buatPagarJalan(); dindingPenahan(); buatPenyelamat(); });
  await tahap('Membangun kota dan kampung', .48, () => { tataKota(); });
  await tahap('Mengaspal jalan', .60, () => { D3.g = new THREE.Group(); buatJalan(D3.g); });
  await tahap('Menanam padi dan pohon', .70, () => { buatRel(); tanamFlora(); buatSawah(D3.g); buatMeshTanah(D3.g); });
  await tahap('Menata cahaya', .82, () => {
    const mk = bahanSerba({}), mp = bahanSerba({ atlas: teksAtlas() }), md = bahanDaun(TEKS.daun);
    const isiLampu = b => { for (let i = 0; i < b.n; i++) { const x = b.P[i * 3], y = b.P[i * 3 + 1], z = b.P[i * 3 + 2]; b.C[i * 4 + 3] = 255 * terang(x, y, z, b.N[i * 4] / 127, b.N[i * 4 + 1] / 127, b.N[i * 4 + 2] / 127); } };
    for (const [peta, mat, bayang] of [[D3.sb, mk, true], [D3.sp, mp, false], [D3.sf, md, true]]) for (const [k, b] of peta) { if (!b.n) continue; if (mat !== md) isiLampu(b); const geo = b.jadi(); kotakGeo(geo, geo.index.array, 0, geo.index.count); if (mat === mk) kelasUkuran(geo); const m = new THREE.Mesh(geo, mat); m.castShadow = bayang; m.onBeforeShadow = kasarBayang; m.onAfterShadow = pulihBayang; m.receiveShadow = true; m.matrixAutoUpdate = false; if (mat === md) { m.customDepthMaterial = D3.dmDaun || (D3.dmDaun = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: TEKS.daun, alphaTest: .42, side: THREE.DoubleSide })); m.renderOrder = 1; } D3.g.add(m); D3.petak.push(m); }
    D3.stat = { kota: [...D3.sb.values()].reduce((a, b) => a + b.I.length / 3, 0), daun: [...D3.sf.values()].reduce((a, b) => a + b.I.length / 3, 0), bangunan: D3.bangun.length }; D3.sb.clear(); D3.sf.clear(); D3.sp.clear(); G.add(D3.g);
  });
  if (location.search.includes('lokal')) console.log('dunia', (performance.now() - t0).toFixed(0) + 'ms', cat.join(', '), JSON.stringify(D3.stat));
}
// Rincian bertingkat: segitiga diurutkan dari yang besar, lalu petak jauh hanya menggambar bagian awalnya.
const KELAS = [.62, .30, .16];                 // akar luas segitiga (m); di bawah .16 m hanya tampak dari dekat
function kelasUkuran(g) {
  const P = g.attributes.position.array, M = g.attributes.aMat.array, I = g.index.array, n = I.length / 3, K = new Uint8Array(n), jml = [0, 0, 0, 0, 0, 0]; // urutan: kabel besar, besar, sedang, kabel sedang, kecil, renik
  for (let t = 0; t < n; t++) { const a = I[t * 3] * 3, b = I[t * 3 + 1] * 3, c = I[t * 3 + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], l2 = Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx), u = Math.sqrt(l2 / 2), pj = Math.max(Math.hypot(ux, uy, uz), Math.hypot(vx, vy, vz)), kabel = pj > 2.5 && l2 / pj < .045, k = M[I[t * 3] * 4 + 3] || u > KELAS[0] ? kabel ? 0 : 1 : u > KELAS[1] ? kabel ? 3 : 2 : u > KELAS[2] ? 4 : 5; K[t] = k; jml[k]++; }
  const mulai = [0]; for (let k = 0; k < 5; k++) mulai.push(mulai[k] + jml[k]); const J = new I.constructor(I.length); g.userData.lod = [mulai[2] * 3, mulai[4] * 3, mulai[5] * 3, n * 3]; g.userData.teduh = [mulai[1] * 3, (mulai[3] - mulai[1]) * 3]; for (let t = 0; t < n; t++) { const q = mulai[K[t]]++ * 3; J[q] = I[t * 3]; J[q + 1] = I[t * 3 + 1]; J[q + 2] = I[t * 3 + 2]; } g.setIndex(new THREE.BufferAttribute(J, 1));
}
function pilahJarak(p, f = 1) { // petak di luar jarak pandang disembunyikan, yang jauh disederhanakan
  const J = Math.min(MUTU.jauh * MESIN.dekat, 3.4 / U.uRapat.value), q = MUTU.rinci * MESIN.dekat * f; for (const m of D3.petak) { const g = m.geometry, B = g.boundingBox, d = Math.hypot(Math.max(B.min.x - p.x, 0, p.x - B.max.x), Math.max(B.min.z - p.z, 0, p.z - B.max.z)); if (!(m.visible = d < J)) continue; const u = g.userData; if (u.lod) g.setDrawRange(0, u.lod[d < 22 * q ? 3 : d < 58 * q ? 2 : d < 140 * q ? 1 : 0]); else if (u.tanah) g.setDrawRange(...u.tanah[d < 90 * q ? 1 : 0]); }
}
