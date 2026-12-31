'use strict';
// ── Material dan suasana: semua memakai uniform bersama U ────────────────
const U = {
  uWaktu: { value: 0 }, uMalam: { value: 0 }, uBasah: { value: 0 }, uHujan: { value: 0 }, uLampu: { value: null }, uKabut: { value: null }, uKabutM: { value: null }, uRapat: { value: .0016 }, uMatahari: { value: null },
  uTex: { value: null }, uNor: { value: null }, uDerau: { value: null }, uSkala: { value: null },
};
// skala tekstur (petak per meter) dan penguat warna tiap lapisan
const SKALA = [[1, 1], [1 / 2.4, 1.22], [1 / 3, 1.42], [.5, 1.05], [1 / 1.75, 1.15], [1 / 3, 1.1], [1 / 1.5, 1.55], [1 / 2, 1.4], [1 / 3, 1.7], [1 / 1.05, 1], [1 / 1.8, 1.65], [1 / 1.4, 2.1], [1 / 1.5, 1.35], [1 / .9, 1.2], [1, 1.1], [1 / 2.2, 1.1], [1 / 1.5, 1], [1 / 3, 1.2], [1 / 1.5, 1.25]];
const GLSL_KABUT = `
uniform vec3 uKabut,uKabutM,uMatahari;uniform float uRapat;
vec3 kabut(vec3 c,vec3 vp){float d=length(vp),q=d*uRapat,f=1.-exp(-q-q*q*.6);vec3 a=inverseTransformDirection(-vp,viewMatrix);float s=max(dot(a,uMatahari),0.);return mix(c,uKabut+uKabutM*(s*s*s*s*.7+pow(s,24.)*.5),f);}
`;
const GLSL_UMUM = `uniform float uWaktu,uMalam,uBasah,uHujan;uniform vec3 uLampu;uniform sampler2D uDerau;`;
const BAHAN = {};

function pasang(m, ubah, kunci) {            // menempelkan kabut + uniform bersama ke material bawaan
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U, m.uni || {});
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + GLSL_UMUM + GLSL_KABUT)
      .replace('#include <tonemapping_fragment>', 'gl_FragColor.rgb=kabut(gl_FragColor.rgb,vViewPosition);\n#include <tonemapping_fragment>').replace('#include <fog_fragment>', '');
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uWaktu,uMalam,uBasah;');
    if (ubah) ubah(sh);
  };
  m.customProgramCacheKey = () => kunci; m.fog = false; return m;
}

// Material serbaguna: statis (kota) atau dinamis (kendaraan, orang), atau memakai atlas papan nama
function bahanSerba(o = {}) {
  const D = o.dinamis, m = new THREE.MeshStandardMaterial({ side: o.dua ? THREE.DoubleSide : THREE.FrontSide, map: o.atlas || null, transparent: !!o.kaca, opacity: o.kaca ? o.kaca : 1, depthWrite: !o.kaca });
  m.envMapIntensity = o.env || 1; if (D) m.shadowSide = THREE.FrontSide;
  return pasang(m, sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
      attribute vec4 aCol,aMat;varying vec4 vCol;varying vec3 vSif;flat varying float vLay;varying vec2 vMe;varying vec3 vDun;varying float vCah;
      ${D ? `attribute vec3 iA,iB;attribute vec4 iL,iS;varying vec2 vPos2;${o.gerak ? 'attribute vec4 aG;' : ''}` : ''}`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
      ${o.gerak ? 'float gS=aG.w>50.?-iS.y:sin(iS.y+aG.w)*aG.z*iS.z,gC=cos(gS);float gs=sin(gS);objectNormal.yz=vec2(objectNormal.y*gC-objectNormal.z*gs,objectNormal.y*gs+objectNormal.z*gC);' : ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      ${o.gerak ? 'if(aG.z!=0.){vec2 q=transformed.yz-aG.xy;transformed.yz=aG.xy+vec2(q.x*gC-q.y*gs,q.x*gs+q.y*gC);}transformed.y+=abs(cos(iS.y))*.025*iS.z;' : ''}
      vCol=vec4(pow(aCol.rgb,vec3(2.2)),aCol.a);vLay=aMat.x;vSif=vec3(aMat.y/255.,aMat.z/255.,aMat.w);vMe=uv;vCah=0.;
      ${D ? `float kd=aMat.w;if(kd>.5&&kd<1.5)vCol.rgb*=iA;else if(kd>1.5&&kd<2.5)vCol.rgb*=iB;else if(kd>2.5&&kd<3.5)vCah=.10+uMalam*.25+iL.x*2.6;else if(kd>3.5&&kd<4.5)vCah=.06+iL.y*3.2;else if(kd>4.5&&kd<5.5)vCah=.06+iL.z*3.2;else if(kd>5.5&&kd<6.5)vCah=.12+iL.w*5.;else if(kd>6.5&&kd<7.5)vCah=.08+iS.w*3.;else if(kd>7.5&&kd<8.5)vCah=2.2;vCol.a=iS.x;` : `vCah=aMat.w<128.?aMat.w/127.*uMalam*1.7:(aMat.w-128.)/40.*(.35+uMalam);`}`)
      .replace('#include <project_vertex>', `#include <project_vertex>
      vec4 wp4=vec4(transformed,1.);
      #ifdef USE_INSTANCING
      wp4=instanceMatrix*wp4;
      #endif
      vDun=(modelMatrix*wp4).xyz;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      precision highp sampler2DArray;uniform sampler2DArray uTex,uNor;uniform vec2 uSkala[19];
      varying vec4 vCol;varying vec3 vSif;flat varying float vLay;varying vec2 vMe;varying vec3 vDun;varying float vCah;`)
      .replace('#include <map_fragment>', `int li=int(vLay+.5);vec2 sk=uSkala[li];vec2 tuv=vMe*sk.x;vec3 dasar=vCol.rgb;float lembap=0.;
      ${o.atlas ? 'vec4 ta=texture2D(map,vMe);if(ta.a<.5)discard;dasar*=ta.rgb;' : `if(li>0){dasar*=texture(uTex,vec3(tuv,float(li-1))).rgb*sk.y;}
      ${D ? '' : `if(li==1||li==2||li==3||li==8){vec4 nz=texture2D(uDerau,vDun.xz*.031+vMe*.043);float kot=(1.-smoothstep(0.,1.1,vMe.y+nz.r*1.1-.5))*.55+smoothstep(.56,.8,nz.g)*.22;dasar=mix(dasar,dasar*vec3(.42,.43,.34),kot);}`}`}
      ${o.dua ? 'if(!gl_FrontFacing)dasar=vec3(.035);' : ''}
      diffuseColor.rgb*=dasar${D || o.atlas ? '' : '*((li==0&&vSif.x<.1&&vSif.z>.5&&vSif.z<128.)?.05:1.)'};`)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor=vSif.x;`)
      .replace('#include <metalnessmap_fragment>', `float metalnessFactor=vSif.y;`)
      .replace('#include <normal_fragment_maps>', `
      ${o.atlas ? '' : `if(li>0){vec3 mn=texture(uNor,vec3(tuv,float(li-1))).xyz*2.-1.;vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec2 s0=dFdx(tuv),s1=dFdy(tuv);vec3 q1p=cross(q1,normal),q0p=cross(normal,q0);vec3 T=q1p*s0.x+q0p*s1.x,B=q1p*s0.y+q0p*s1.y;float dt=max(dot(T,T),dot(B,B));float sc=dt==0.?0.:inversesqrt(dt);normal=normalize(T*(mn.x*sc)+B*(mn.y*sc)+normal*mn.z);}`}
      vec3 nd=inverseTransformDirection(normal,viewMatrix);float atas=smoothstep(.35,.85,nd.y)*uBasah;roughnessFactor=mix(roughnessFactor,roughnessFactor*.35+.05,atas);diffuseColor.rgb*=1.-.35*atas-.08*uBasah;`)
      .replace('#include <emissivemap_fragment>', `totalEmissiveRadiance+=diffuseColor.rgb*uLampu*vCol.a+dasar*vCah;`);
  }, 'serba' + JSON.stringify([!!D, !!o.atlas, !!o.gerak, !!o.dua, !!o.kaca]));
}

function bahanJalan(d, n, jenis) {           // aspal: noda, tambalan, jejak roda, genangan
  const m = new THREE.MeshStandardMaterial({ map: TEKS[d], normalMap: TEKS[n], roughness: .93, metalness: 0 }); m.normalScale.set(jenis === 'paving' ? 1 : .8, jenis === 'paving' ? 1 : .8);
  const S = jenis === 'paving' ? '.95' : '.25';
  return pasang(m, sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nattribute vec4 aJ;varying vec4 vJ;varying vec3 vDun;varying vec2 vMe;`).replace('#include <begin_vertex>', `#include <begin_vertex>\nvJ=aJ;vMe=uv;vDun=(modelMatrix*vec4(position,1.)).xyz;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec4 vJ;varying vec3 vDun;varying vec2 vMe;float gen=0.;`)
      .replace('#include <map_fragment>', `
      vec2 p=vMe;vec4 z1=texture2D(uDerau,vDun.xz*.0043),z2=texture2D(uDerau,vDun.xz*.031),z3=texture2D(uDerau,vDun.xz*.17);
      vec3 a=texture2D(map,p*${S}).rgb;${jenis === 'paving' ? 'a*=.8+.5*z2.r;a=mix(a,a*vec3(.62,.70,.5),smoothstep(.55,.8,z2.g)*.7);' : `vec3 b=texture2D(map,p.yx*.093+.37).rgb;a=mix(a,b,.25+.4*z2.r);
      vec2 pt=vec2(p.x/1.75,p.y/4.6+floor(p.x/1.75)*.37),pc=floor(pt),pf=fract(pt);float hs=fract(sin(dot(pc,vec2(12.98,78.2)))*43758.5);vec2 pq=smoothstep(vec2(0.),vec2(.05,.02),pf-(z3.rg-.5)*.03)*smoothstep(vec2(0.),vec2(.05,.02),1.-pf);
      float tb=step(${jenis === 'retak' ? '.80' : '.93'},hs)*pq.x*pq.y;a=mix(a,a*mix(.62,.8,hs*5.-4.),tb*(1.-step(.5,vJ.w)));a*=.78+.5*z1.g*.6+.24*z2.b;`}
      float tepi=smoothstep(.72,1.02,abs(vJ.x)+(z3.b-.5)*.32)*(1.-step(.5,vJ.w));a=mix(a,vec3(.23,.185,.13)*(.7+.6*z3.r),tepi*${jenis === 'aspal' ? '.42' : '.68'});
      ${jenis === 'paving' ? '' : `float jl=abs(abs(vJ.x)*vJ.y-vJ.y*.5);a*=1.+.10*exp(-pow((jl-.78)*2.6,2.))-.12*exp(-pow(jl*2.2,2.))*z2.a;`}
      gen=smoothstep(.50,.62,z2.r*.55+z1.b*.45+tepi*.10+(z3.g-.5)*.1)*uBasah;float lem=uBasah*(.75+.25*z3.g);
      a*=mix(1.,.50,lem);a=mix(a,a*.45,gen);diffuseColor.rgb*=a;`)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor=mix(${jenis === 'paving' ? '.9' : '.95'}-.12*z3.r,.34,lem);roughnessFactor=mix(roughnessFactor,.035,gen);`)
      .replace('#include <normal_fragment_maps>', `
      vec3 mn=texture2D(normalMap,p*${S}).xyz*2.-1.;mn.xy*=normalScale*(1.-gen*.97)*(1.-.35*lem);
      ${`if(uHujan>0.&&length(vViewPosition)<34.){vec2 rp=vDun.xz*3.1;vec2 ri=floor(rp);vec2 rf=fract(rp)-.5;float rh=fract(sin(dot(ri,vec2(41.3,289.1)))*45758.5);float rt=fract(uWaktu*1.5+rh);float rd=length(rf-(vec2(rh,fract(rh*7.3))-.5)*.4);float rg=sin((rd-rt*.42)*46.)*exp(-abs(rd-rt*.42)*22.)*(1.-rt)*uHujan;mn.xy+=normalize(rf+.001)*rg*(.18+.6*gen);}`}
      vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec2 s0=dFdx(p),s1=dFdy(p);vec3 q1p=cross(q1,normal),q0p=cross(normal,q0);vec3 T=q1p*s0.x+q0p*s1.x,B=q1p*s0.y+q0p*s1.y;float dt=max(dot(T,T),dot(B,B));float sc=dt==0.?0.:inversesqrt(dt);normal=normalize(T*(mn.x*sc)+B*(mn.y*sc)+normal*mn.z);`)
      .replace('#include <emissivemap_fragment>', `totalEmissiveRadiance+=diffuseColor.rgb*uLampu*vJ.z;`)
      .replace('#include <opaque_fragment>', `outgoingLight+=uLampu*vJ.z*(gen*.05+lem*.012);\n#include <opaque_fragment>`);
  }, 'jalan' + jenis);
}
function bahanMarka() {                      // cat jalan yang sudah aus
  const m = new THREE.MeshStandardMaterial({ roughness: .7, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
  return pasang(m, sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nattribute vec4 aJ;varying vec4 vJ;varying vec3 vDun;`).replace('#include <begin_vertex>', `#include <begin_vertex>\nvJ=aJ;vDun=(modelMatrix*vec4(position,1.)).xyz;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec4 vJ;varying vec3 vDun;`)
      .replace('#include <map_fragment>', `vec4 z=texture2D(uDerau,vDun.xz*.21),z2=texture2D(uDerau,vDun.xz*1.3),z0=texture2D(uDerau,vDun.xz*.02);float aus=z.r*.45+z2.g*.35+z0.b*.35;if(aus>vJ.w)discard;vec3 kc=vJ.x>.5?vec3(.78,.50,.06):vec3(.74,.73,.68);diffuseColor.rgb*=kc*(.72+.4*z2.r)*mix(1.,.72,uBasah);`)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor=mix(.72,.25,uBasah);`).replace('#include <emissivemap_fragment>', `totalEmissiveRadiance+=diffuseColor.rgb*uLampu*vJ.z*1.1;`);
  }, 'marka');
}
function bahanTanah() {                      // rumput + tanah + lumpur sawah, dicampur per titik
  const m = new THREE.MeshStandardMaterial({ map: TEKS.rumput_d, normalMap: TEKS.tanah_n, roughness: 1 }); if (!RD.p.value) RD.p.value = new THREE.Vector2(1e6, 1e6); m.uni = { uTanah: { value: TEKS.tanah_d }, uPus: RD.p, uRR: RD.r };
  return pasang(m, sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nattribute vec4 aS;varying vec4 vS;varying vec3 vDun;`).replace('#include <begin_vertex>', `#include <begin_vertex>\nvS=aS;vDun=position;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec4 vS;varying vec3 vDun;uniform sampler2D uTanah;uniform vec2 uPus;uniform float uRR;`)
      .replace('#include <map_fragment>', `vec2 p=vDun.xz;vec4 z1=texture2D(uDerau,p*.006),z2=texture2D(uDerau,p*.045),z3=texture2D(uDerau,p*.3);
      vec3 g=mix(texture2D(map,p*.23).rgb,texture2D(map,p.yx*.071).rgb,.42);g=mix(vec3(dot(g,vec3(.33))),g,.72);g*=mix(vec3(.46,.62,.34),vec3(.92,.92,.56),z1.r*.7+z2.g*.3)*.92;g=mix(g,g*vec3(.55,.70,.5),smoothstep(.45,.75,z2.b)*.65);
      vec3 t=mix(texture2D(uTanah,p*.27).rgb,texture2D(uTanah,p.yx*.083).rgb,.35)*vec3(1.12,.95,.78);
      float w=smoothstep(.32,.62,vS.x+(z2.r-.5)*.55+(z3.g-.5)*.35);vec3 c=mix(g,t,w);c=mix(c,vec3(.085,.062,.04)*(.7+.7*z3.r),vS.y);c=mix(c,c*vec3(.45,.60,.42),vS.w);c*=1.-.5*(1.-w)*(1.-vS.y)*(1.-smoothstep(uRR*.55,uRR*.95,distance(p,uPus)));/* teduh di bawah rumput dekat */diffuseColor.rgb*=c*mix(1.,.62,uBasah);`)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor=mix(.97,.62,uBasah*.8);roughnessFactor=mix(roughnessFactor,.35,vS.y*.8);`)
      .replace('#include <normal_fragment_maps>', `vec3 mn=texture2D(normalMap,p*.27).xyz*2.-1.;normal=normalize(normal+(viewMatrix*vec4(mn.x,0.,-mn.y,0.)).xyz*(.35+.5*w));`)
      .replace('#include <emissivemap_fragment>', `totalEmissiveRadiance+=diffuseColor.rgb*uLampu*vS.z;`);
  }, 'tanah');
}
function bahanDaun(tex, o = {}) {            // dedaunan: uji alfa, goyang angin, tembus cahaya
  const m = new THREE.MeshStandardMaterial({ map: tex, alphaTest: o.at || .42, side: THREE.DoubleSide, roughness: o.r || .75, vertexColors: false }); m.envMapIntensity = .9; m.uni = { uSinar: U.uSinar };
  return pasang(m, sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nattribute vec4 aCol,aMat;varying vec4 vC4;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvC4=vec4(pow(aCol.rgb,vec3(2.2)),aMat.x/255.);
      float gy=sin(uWaktu*1.2+position.x*.23+position.z*.19)*.55+sin(uWaktu*2.7+position.x*1.3+position.y*.9)*.28;transformed.xz+=gy*aCol.a*.15*vec2(1.,.6);transformed.y+=gy*aCol.a*.05;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec4 vC4;uniform vec3 uSinar;`)
      .replace('#include <color_fragment>', `diffuseColor.rgb*=vC4.rgb;{vec2 tx=vMapUv*1024.;float ml=max(0.,.5*log2(max(dot(dFdx(tx),dFdx(tx)),dot(dFdy(tx),dFdy(tx)))));diffuseColor.a*=1.+ml*.27;}`).replace('#include <normal_fragment_begin>', `vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;`).replace('#include <normal_fragment_maps>', '').replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>\nmaterial.specularColor=vec3(.018);material.specularF90=.16;`) // daun tidak memutih saat menghadap matahari rendah
      .replace('#include <emissivemap_fragment>', `vec3 vd=normalize(-vViewPosition);vec3 sd=(viewMatrix*vec4(uMatahari,0.)).xyz;totalEmissiveRadiance+=diffuseColor.rgb*(vec3(1.1,1.2,.5)*uSinar*(.08+.32*pow(max(dot(vd,sd),0.),3.))+uLampu*vC4.a);`);
  }, 'daun' + (o.goyang || '') + (o.at || ''));
}
function bahanAir(o = {}) {
  const m = new THREE.MeshStandardMaterial({ color: o.c || 0x2c2a1e, roughness: o.r || .06, metalness: 0, transparent: true, opacity: o.a || .82, depthWrite: false }); m.envMapIntensity = o.env || 1.25;
  return pasang(m, sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vDun;`).replace('#include <begin_vertex>', `#include <begin_vertex>\nvDun=(modelMatrix*vec4(position,1.)).xyz;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vDun;`)
      .replace('#include <normal_fragment_maps>', `vec4 w1=texture2D(uDerau,vDun.xz*.05+uWaktu*.008),w2=texture2D(uDerau,vDun.zx*.13-uWaktu*.013);vec2 wn=(w1.rg+w2.ba-1.)*${o.riak || '.10'}*(1.+uHujan*2.);normal=normalize(normal+(viewMatrix*vec4(wn.x,0.,wn.y,0.)).xyz);`);
    if (o.keruh) sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\nfloat kr=texture2D(uDerau,vDun.xz*.021+uWaktu*.004).r*.6+texture2D(uDerau,vDun.zx*.17+uWaktu*.011).g*.4;diffuseColor.rgb*=.72+kr*.56;float bh=smoothstep(.62,.74,texture2D(uDerau,vDun.xz*vec2(.31,.09)-uWaktu*.012).b);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.52,.47,.38),bh*.38);diffuseColor.a*=smoothstep(-.004,.095,vDun.y-vDasar+(kr-.5)*.07);`).replace('#include <common>', `#include <common>\nvarying float vDasar;`);        // makin dangkal makin bening, tepinya tidak lurus
    if (o.keruh) sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nattribute float aDasar;varying float vDasar;`).replace('#include <begin_vertex>', `#include <begin_vertex>\nvDasar=aDasar;`);
  }, 'air' + (o.riak || '') + (o.keruh || ''));
}

// ── Tekstur ──────────────────────────────────────────────────────────────
const TEKS = {};
const muatGambar = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
function teksDari(img, srgb, rep = true) { const t = new THREE.Texture(img); t.wrapS = t.wrapT = rep ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = MUTU.aniso; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; return t; }
function teksKanvas(w, h, f, srgb = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); f(g, w, h); const t = teksDari(c, srgb, false); t.kanvas = c; t.g = g; return t; }
// tajuk perdu teh: daun-daun kecil bertumpuk, dilukis bersama peta normalnya
function lukisTeh(S) {
  const R = acak(91), buat = () => { const c = document.createElement('canvas'); c.width = c.height = S; return c.getContext('2d', { willReadFrequently: true }); }, a = buat(), b = buat(), n = 1500;
  a.fillStyle = '#1d3010'; a.fillRect(0, 0, S, S); b.fillStyle = 'rgb(128,128,255)'; b.fillRect(0, 0, S, S);
  for (let i = 0; i < n; i++) { const t = i / n, x = R() * S, y = R() * S, p = S * R.r(.022, .036), l = p * R.r(.36, .5), w = R() * 6.283, h = `hsl(${78 + R() * 22 | 0},${40 + R() * 16 | 0}%,${11 + t * 21 + R() * 9 | 0}%)`, nx = R.r(-.62, .62), ny = R.r(-.62, .62), nz = Math.sqrt(1 - nx * nx - ny * ny), q = `rgb(${128 + 127 * nx | 0},${128 + 127 * ny | 0},${128 + 127 * nz | 0})`;
    for (const X of x < p ? [x, x + S] : x > S - p ? [x, x - S] : [x]) for (const Y of y < p ? [y, y + S] : y > S - p ? [y, y - S] : [y]) for (const [g, f] of [[a, h], [b, q]]) { g.fillStyle = f; g.beginPath(); g.ellipse(X, Y, p, l, w, 0, 6.2832); g.fill(); } }
  return [a, b].map(g => g.getImageData(0, 0, S, S).data);
}
async function muatTekstur(lapor) {
  const kunci = ['aspal_d', 'aspal_n', 'retak_d', 'retak_n', 'rumput_d', 'tanah_d', 'tanah_n']; let n = 0; const tot = kunci.length + LAPIS.length;
  await Promise.all(kunci.map(async k => { TEKS[k] = teksDari(await muatGambar(TEKSTUR[k]), k.endsWith('_d')); lapor(++n / tot); }));
  const S = MUTU.lapis, L = LAPIS.length, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d', { willReadFrequently: true });
  const A = new Uint8Array(S * S * 4 * (L + 1)), B = new Uint8Array(S * S * 4 * (L + 1)); { const [a, b] = lukisTeh(S); A.set(a, S * S * 4 * L); B.set(b, S * S * 4 * L); }
  for (let i = 0; i < L; i++) { const [a, b] = await Promise.all([muatGambar(TEKSTUR['L_' + LAPIS[i]]), muatGambar(TEKSTUR['N_' + LAPIS[i]])]); for (const [im, T] of [[a, A], [b, B]]) { g.setTransform(1, 0, 0, -1, 0, S); g.drawImage(im, 0, 0, S, S); T.set(g.getImageData(0, 0, S, S).data, i * S * S * 4); } lapor(++n / tot); if (LAPIS[i] === 'paving') { TEKS.paving_d = teksDari(a, true); TEKS.paving_n = teksDari(b, false); } }
  const arr = (d, s) => { const t = new THREE.DataArrayTexture(d, S, S, L + 1); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = MUTU.aniso; t.colorSpace = s ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.needsUpdate = true; return t; };
  U.uTex.value = arr(A, true); U.uNor.value = arr(B, false); U.uSkala.value = SKALA.map(s => new THREE.Vector2(s[0], s[1]));
  // derau berulang 256x256, empat kanal
  const N = 256, D = new Uint8Array(N * N * 4), R = acak(5); for (let k = 0; k < 4; k++) { const F = new Float32Array(N * N); let amp = .5; for (const o of [8, 16, 32, 64, 128]) { const q = Float32Array.from({ length: o * o }, () => R()); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const fx = x / N * o, fy = y / N * o, i = fx | 0, j = fy | 0; let u = fx - i, v = fy - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const i1 = (i + 1) % o, j1 = (j + 1) % o; F[y * N + x] += amp * lerp(lerp(q[j * o + i], q[j * o + i1], u), lerp(q[j1 * o + i], q[j1 * o + i1], u), v); } amp *= .55; } let a = 9, b = -9; for (const v of F) { a = Math.min(a, v); b = Math.max(b, v); } for (let i = 0; i < N * N; i++) D[i * 4 + k] = (F[i] - a) / (b - a) * 255; }
  const t = new THREE.DataTexture(D, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; U.uDerau.value = t;
}

// ── Langit dan suasana ───────────────────────────────────────────────────
const SUASANA = {
  pagi: { tex: 'pagi', us: .612, az: 78, el: 24, mat: [1, .82, .60], I: 4.1, kali: 1.15, kabut: [.60, .66, .68], km: [.55, .36, .16], rapat: .00150, eks: .94, malam: 0 },
  siang: { tex: 'siang', us: .602, az: 38, el: 54, mat: [1, .955, .88], I: 5.4, kali: 1.25, kabut: [.52, .62, .74], km: [.14, .12, .08], rapat: .00105, eks: .80, malam: 0 },
  sore: { tex: 'sore', us: .652, az: 281, el: 13, mat: [1, .60, .32], I: 4.0, kali: 1.05, kabut: [.52, .42, .40], km: [.85, .38, .10], rapat: .00140, eks: 1.02, malam: .28 },
  malam: { tex: 'siang', us: .602, az: 300, el: 42, mat: [.50, .62, 1], I: .16, kali: .020, kabut: [.022, .025, .036], km: [0, 0, 0], rapat: .00190, eks: 1.42, malam: 1 },
};
let LANGIT3 = null;
function buatLangit() {
  U.uLampu.value = new THREE.Vector3(); U.uKabut.value = new THREE.Vector3(); U.uKabutM.value = new THREE.Vector3(); U.uMatahari.value = new THREE.Vector3(0, 1, 0); U.uSinar = { value: new THREE.Vector3() };
  const uni = { uPeta: { value: null }, uUs: { value: 0 }, uAz: { value: 0 }, uKali: { value: 1 }, uEnv: { value: 0 }, uKabut: U.uKabut, uKabutM: U.uKabutM, uMatahari: U.uMatahari, uMalam: U.uMalam, uTanahW: { value: new THREE.Vector3(.2, .2, .15) }, uGelap: { value: 0 }, uTebal: { value: 0 } };
  const m = new THREE.ShaderMaterial({ uniforms: uni, side: THREE.BackSide, depthWrite: false, depthTest: true, fog: false, toneMapped: true,
    vertexShader: `varying vec3 vA;void main(){vA=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*(position*400.),1.);gl_Position=p.xyww;}`,
    fragmentShader: `uniform sampler2D uPeta;uniform float uUs,uAz,uKali,uEnv,uMalam,uGelap,uTebal;uniform vec3 uKabut,uKabutM,uMatahari,uTanahW;varying vec3 vA;
    float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
    float gn(float az,float c,float w,float H){float d=abs(mod(az-c+3.14159,6.28318)-3.14159)/w;float s=max(0.,1.-d);return min(H*pow(s,1.42),H*.955+.0025*n1(vec2(az*90.,1.)))+s*(n1(vec2(az*34.,2.))-.5)*.010;}
    void main(){vec3 d=normalize(vA);float el=asin(clamp(d.y,-1.,1.)),az=atan(d.x,-d.z);
      vec2 uv=vec2(uUs+(az-uAz)/6.2831853,clamp(el/1.5707963,.003,.997));vec3 c=textureLod(uPeta,uv,0.).rgb;float l=dot(c,vec3(.3,.6,.1));
      if(uMalam>.9){float bt=pow(h1(floor(vec2(az*260./(1.+abs(el)*.3),el*260.))),420.)*step(.05,el);c=mix(vec3(l),c,.25)*vec3(.55,.72,1.25)*uKali+vec3(.8,.85,1.)*bt*(1.-l)*.5+vec3(.05,.030,.014)*exp(-max(el,0.)*5.5);
        float bl=dot(d,uMatahari);c+=vec3(.75,.80,.85)*smoothstep(.99972,.99980,bl)+vec3(.05,.06,.09)*pow(max(bl,0.),60.);}
      else c*=uKali*(1.+1.6*pow(l,5.));
      c*=1.-uGelap;
      float s=max(dot(d,uMatahari),0.);vec3 kb=uKabut+uKabutM*(s*s*s*s*.7+pow(s,24.)*.5);
      c=mix(kb,c,smoothstep(-.01,.24,d.y));
      if(uEnv<.5){float g=max(gn(az,-.95,.52,.185),max(gn(az,-.42,.36,.095),gn(az,2.5,.6,.085)));if(el<g+.002){float r=n1(vec2(az*70.,el*46.))*.5+n1(vec2(az*160.,el*90.))*.5;vec3 gc=mix(kb*vec3(.50,.62,.78),kb,.30+.62*(1.-smoothstep(0.,.13,el)))*(.93+.14*r);c=mix(c,gc,smoothstep(g+.0014,g-.0014,el));}}
      else{c+=uKabutM*pow(s,9.)*3.;c=mix(uTanahW,c,smoothstep(-.06,.02,d.y));}
      if(uEnv<.5)c=mix(c,kb,uTebal*(1.-.25*smoothstep(.2,.9,d.y)));
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), m); mesh.frustumCulled = false; mesh.renderOrder = 50; mesh.matrixAutoUpdate = false;
  const s2 = new THREE.Scene(), m2 = m.clone(); m2.uniforms = { ...uni, uEnv: { value: 1 } }; m2.vertexShader = `varying vec3 vA;void main(){vA=position;gl_Position=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position*50.,1.);}`; const me2 = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), m2); me2.frustumCulled = false; s2.add(me2);
  LANGIT3 = { mesh, uni, s2, tex: {}, pm: null };
  return mesh;
}
function rapatKabut() { // kabut merapat bersama jarak pandang agar tepi dunia tidak terlihat terpotong
  const S = LANGIT3.S, t = Math.min(1, (1 - MESIN.dekat) / .18); if (S) U.uRapat.value = Math.max(S.rapat, lerp(S.rapat, 1.05 / (MUTU.jauh * MESIN.dekat), t));
}
async function aturSuasana(waktu, hujan) {   // ganti jam dan cuaca
  const S = { ...SUASANA[waktu] }, L = LANGIT3; let nama = S.tex, gelap = 0;
  if (hujan) { nama = 'hujan'; S.us = .47; S.kali = waktu === 'malam' ? .016 : waktu === 'siang' ? .92 : .68; S.I *= .10; S.mat = [.85, .92, 1]; S.rapat = .0040; S.km = [0, 0, 0]; S.kabut = waktu === 'malam' ? [.020, .023, .030] : waktu === 'siang' ? [.36, .39, .41] : [.26, .27, .285]; S.eks = waktu === 'malam' ? 1.45 : 1.02; S.malam = Math.max(S.malam, waktu === 'malam' ? 1 : .42); }
  if (!L.tex[nama]) { const t = teksDari(await muatGambar(LANGIT[nama]), true); t.wrapT = THREE.ClampToEdgeWrapping; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; L.tex[nama] = t; }
  const az = S.az / 57.2958, el = S.el / 57.2958; U.uMatahari.value.set(Math.cos(el) * Math.sin(az), Math.sin(el), -Math.cos(el) * Math.cos(az));
  L.uni.uPeta.value = L.tex[nama]; L.uni.uUs.value = S.us; L.uni.uAz.value = az; L.uni.uKali.value = S.kali; L.uni.uGelap.value = gelap;
  U.uKabut.value.set(...S.kabut); U.uKabutM.value.set(...S.km); L.S = S; rapatKabut(); U.uMalam.value = S.malam; U.uBasah.value = hujan ? 1 : 0; U.uHujan.value = hujan ? 1 : 0; NET.basah = !!hujan;
  U.uLampu.value.set(1.12, .90, .61).multiplyScalar(smooth(.2, 1, S.malam)); U.uSinar.value.set(...S.mat).multiplyScalar(S.I * .16);
  const k = S.I / 5.4 * .5 + .5 * S.kali; L.uni.uTanahW.value.set(.17, .165, .13).multiplyScalar(clamp(k, .02, 1.2) * (hujan ? .6 : 1));
  if (L.rt) L.rt.dispose(); L.pm = L.pm || new THREE.PMREMGenerator(MESIN.r); L.rt = L.pm.fromScene(L.s2, 0, .1, 100);
  return S;
}
