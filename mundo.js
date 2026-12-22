// O mundo 3D do convite: céu, piscina, personagem, flores, golfinhos e bolhas.
const Mundo = { scroll: 0, sol: 0, jack: false, icons: {}, ok: false, pulo: 0 };
{
const $ = s => document.querySelector(s);
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
const lerp = (a, b, k) => a + (b - a) * k, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

/* ---------- partículas por cima de tudo (canvas 2D) ---------- */
const fx = $('#fx'), g = fx.getContext('2d'), P = [];
let W = innerWidth, H = innerHeight, fdpr = Math.min(devicePixelRatio || 1, 2);
const img = {};
function part(o) { if (P.length < 260) P.push(Object.assign({ vx: 0, vy: 0, g: 0, r: 0, vr: 0, t: 0, life: 3, s: 30, wob: 0 }, o)); }
Mundo.subir = () => { // cortina de bolhas na troca de cenário
  if (calmo) return;
  for (let i = 0; i < 75; i++) { const s = 18 + Math.random() ** 3 * 150;
    part({ k: 'bolha', x: Math.random() * W, y: H + s + Math.random() * H * .9, vy: -H * (1 + Math.random() * .7), s, wob: 10 + Math.random() * 25, life: 3.2 }); }
};
Mundo.estourar = (x, y, ks = ['bolha'], n = 16, f = 1) => {
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = (90 + Math.random() * 330) * f;
    part({ k: ks[i % ks.length], x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120 * f, g: 420, s: 10 + Math.random() * 34 * f, vr: (Math.random() - .5) * 6, life: 1.1 + Math.random() * .7 }); }
};
Mundo.chuva = () => { // festa do prêmio
  const ks = ['hibisco', 'coracao', 'bolha', 'laranja', 'coracao', 'bolha'];
  for (let i = 0; i < 5; i++) part({ k: ks[Math.random() * 6 | 0], x: Math.random() * W, y: H + 50, vy: -H * (.35 + Math.random() * .45), vx: (Math.random() - .5) * 50, s: 24 + Math.random() * 52, vr: (Math.random() - .5) * 2.4, wob: 20, life: 4 });
};
function drawFx(dt) {
  g.setTransform(fdpr, 0, 0, fdpr, 0, 0); g.clearRect(0, 0, W, H);
  for (let i = P.length; i--;) { const p = P[i]; p.t += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
    if (p.t > p.life || p.y < -200) { P.splice(i, 1); continue; }
    const im = img[p.k]; if (!im || !im.complete) continue;
    g.globalAlpha = clamp((p.life - p.t) * 3); g.save(); g.translate(p.x + Math.sin(p.t * 4 + p.s) * p.wob, p.y); g.rotate(p.k === 'bolha' ? 0 : p.r);
    g.drawImage(im, -p.s / 2, -p.s / 2, p.s, p.s); g.restore(); }
  g.globalAlpha = 1;
}
function tamFx() { fx.width = W * fdpr; fx.height = H * fdpr; } tamFx();

/* ---------- WebGL ---------- */
let R; try { R = new THREE.WebGLRenderer({ canvas: $('#gl'), alpha: true, antialias: true, preserveDrawingBuffer: false }); } catch (e) {}
if (!R) { let u = performance.now(); (function f(n) { requestAnimationFrame(f); drawFx(Math.min(.05, (n - u) / 1000)); u = n; Mundo.cada?.(); })(u); }
else {
Mundo.ok = true;
const T = THREE, V = (x, y, z) => new T.Vector3(x, y, z), C = h => new T.Color(h);
R.toneMapping = T.NoToneMapping; R.autoClear = false;

/* ambiente de estúdio para os reflexos */
const envS = new T.Scene();
{ const m = new T.ShaderMaterial({ side: T.BackSide, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec3 p;void main(){float y=p.y;vec3 c=mix(vec3(.12,.42,.9),vec3(.45,.75,1.),smoothstep(-.1,.7,y));c=mix(c,vec3(1.,.72,.62),smoothstep(-.05,-.9,y)*.85);
  c+=vec3(1.,.97,.9)*3.4*smoothstep(.80,.9,dot(p,normalize(vec3(-.5,.75,.6))));c+=vec3(1.)*1.3*smoothstep(.05,.0,abs(y-.12))*smoothstep(.2,.9,abs(p.x));c+=vec3(1.,.5,.75)*1.2*smoothstep(.86,.95,dot(p,normalize(vec3(.8,-.3,.4))));gl_FragColor=vec4(c,1.);}` });
  envS.add(new T.Mesh(new T.SphereGeometry(10, 40, 24), m)); }
const env = new T.PMREMGenerator(R).fromScene(envS, .02).texture;
const cena = new T.Scene(); cena.environment = env;
const cam = new T.PerspectiveCamera(30, 1, .1, 60); cam.position.z = 12;
const luz = s => { const d = new T.DirectionalLight(0xfff3dd, 1.7); d.position.set(-3, 5, 6); s.add(d, new T.HemisphereLight(0xdff4ff, 0xffa7c8, .9)); }; luz(cena);
const mat = (c, o = {}) => new T.MeshPhysicalMaterial({ color: c, roughness: .22, clearcoat: 1, clearcoatRoughness: .06, envMapIntensity: .75, side: T.DoubleSide, ...o });
const mesh = (geo, m, p, r, s) => { const o = new T.Mesh(geo, m); p && o.position.set(...p); r && o.rotation.set(...r); s && (s.length ? o.scale.set(...s) : o.scale.setScalar(s)); return o; };
const grupo = (...a) => { const o = new T.Group(); o.add(...a); return o; };
const rim = (c, p = 2.4, f = .9) => new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { c: { value: C(c) } },
  vertexShader: 'varying vec3 n,v;void main(){vec4 m=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-m.xyz);gl_Position=projectionMatrix*m;}',
  fragmentShader: `uniform vec3 c;varying vec3 n,v;void main(){float f=pow(1.-abs(dot(normalize(n),normalize(v))),${p.toFixed(2)});gl_FragColor=vec4(c*f*${f.toFixed(2)},1.);}` });
/* pinta vértices com uma função (posição) => cor */
const pinta = (geo, f) => { const p = geo.attributes.position, a = new Float32Array(p.count * 3), v = V(0, 0, 0); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); f(v, i).toArray(a, i * 3); } geo.setAttribute('color', new T.BufferAttribute(a, 3)); return geo; };
/* superfície paramétrica u,v em 0..1 */
function sup(nu, nv, f, cor) { const p = [], c = [], ix = []; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { p.push(...f(i / nu, j / nv)); cor && c.push(...cor(i / nu, j / nv).toArray()); if (i < nu && j < nv) { const a = i * (nv + 1) + j, b = a + nv + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); } }
  const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(p, 3)); cor && q.setAttribute('color', new T.Float32BufferAttribute(c, 3)); q.setIndex(ix); q.computeVertexNormals(); return q; }

/* hibisco */
function hibisco(c0, c1, c2) {
  const f = new T.Group(), k0 = C(c0), k1 = C(c1), k2 = C(c2);
  const petala = sup(22, 18, (u, v) => { const a = v * 2 - 1, w = .66 * Math.pow(u, .72) * Math.sqrt(1 - Math.pow(u, 7) * .92), r = u * 1.16 * (1 - .1 * a * a * u);
    return [a * w, r, .42 * Math.sin(u * 2.1) - .34 * u * u - .1 * a * a * u + .075 * u * u * Math.sin(a * 8 + u * 3)]; },
    (u, v) => { const a = v * 2 - 1, vein = .06 * Math.pow(Math.abs(Math.sin(a * 13)), 6) * (1 - u); return k0.clone().lerp(k1, clamp((u - .1) / .3)).lerp(k2, clamp((u - .45) / .6) * .8).offsetHSL(0, 0, -vein); });
  const m = mat(0xffffff, { vertexColors: true, roughness: .38, clearcoat: .45, sheen: .5, sheenColor: C(c2), envMapIntensity: .5 });
  for (let i = 0; i < 5; i++) { const p = mesh(petala, m); p.rotation.y = .24; const h = new T.Group(); h.add(p); h.rotation.z = i * 1.2566; f.add(h); }
  const curva = new T.QuadraticBezierCurve3(V(0, 0, .05), V(.02, .05, .6), V(.2, .26, .98));
  f.add(mesh(new T.TubeGeometry(curva, 14, .045, 8), mat(0xffd3e4)));
  const pol = new T.InstancedMesh(new T.SphereGeometry(.042, 8, 6), mat(0xffd02e, { roughness: .4 }), 30), mx = new T.Matrix4();
  for (let i = 0; i < 30; i++) { const q = curva.getPoint(.55 + .45 * i / 30), a = i * 2.4; mx.setPosition(q.x + Math.cos(a) * .1, q.y + Math.sin(a) * .1, q.z); pol.setMatrixAt(i, mx); }
  f.add(pol); return f;
}
const flor = { rosa: () => hibisco('#8e0045', '#ff2f8d', '#ffa9d3'), laranja: () => hibisco('#c80d4d', '#ff6a1f', '#ffc64a'), amarela: () => hibisco('#e8305a', '#ffc41c', '#fff08a'), azul: () => hibisco('#e8327e', '#4fb4ff', '#d8f4ff') };

/* golfinho */
function golfinho(c = '#1673f2') {
  const N = 44, M = 26, R0 = [[0, .02], [.03, .06], [.1, .085], [.15, .11], [.2, .2], [.3, .27], [.42, .3], [.55, .27], [.7, .18], [.85, .09], [1, .045]];
  const raio = s => { for (let i = 1; i < R0.length; i++) if (s <= R0[i][0]) { const [a, x] = R0[i - 1], [b, y] = R0[i]; let k = (s - a) / (b - a); k = k * k * (3 - 2 * k); return lerp(x, y, k); } return .04; };
  const eixo = s => [1.35 - s * 2.7, -.42 * (s * 2 - .95) ** 2 + .16 - (s < .18 ? (.18 - s) * .35 : 0)];
  const dorso = C(c), claro = C('#7fe3ff'), barriga = C('#f2fcff');
  const corpo = sup(N, M, (s, v) => { const [x, y] = eixo(s), r = raio(s), a = v * 6.2832; return [x, y + Math.cos(a) * r, Math.sin(a) * r * .86]; },
    (s, v) => { const y = Math.cos(v * 6.2832); return dorso.clone().lerp(claro, clamp(.55 - y * .8) * .6).lerp(barriga, clamp((-y - .15) * 3)); });
  const m = mat(0xffffff, { vertexColors: true, roughness: .12 }), mf = mat(c, { roughness: .15 });
  const nad = (pts, d = .05) => { const s = new T.Shape(); s.moveTo(...pts[0]); for (let i = 1; i < pts.length; i += 2) s.quadraticCurveTo(...pts[i], ...pts[(i + 1) % pts.length]); return new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: .025, bevelThickness: .03, bevelSegments: 3, curveSegments: 10 }).translate(0, 0, -d / 2); };
  const dorsal = mesh(nad([[.24, 0], [.05, .34], [-.3, .4], [-.16, .2], [-.2, 0], [0, -.05]]), mf, [-.02, .39, 0]);
  const pe = nad([[.14, 0], [.05, -.3], [-.3, -.52], [-.22, -.2], [-.14, 0], [0, .05]], .03);
  const cx = nad([[.1, 0], [-.05, .4], [-.42, .52], [-.24, .2], [-.22, 0], [-.24, -.2], [-.42, -.52], [-.05, -.4]], .03);
  const [tx, ty] = eixo(1), cauda = mesh(cx, mf, [tx + .06, ty + .02, 0], [Math.PI / 2, -.0, 0]); const cg = grupo(cauda); cauda.position.set(0, 0, 0); cg.position.set(tx + .04, ty, 0); cg.rotation.z = .75;
  const olho = mat(0x04122e, { roughness: .05 });
  const o = grupo(mesh(corpo, m), mesh(corpo, rim('#7fdcff', 2.6, .7)), dorsal, mesh(pe, mf, [.5, -.0, .2], [.75, 0, .1]), mesh(pe, mf, [.5, -.0, -.2], [-.75, 0, .1]), cg);
  for (const z of [1, -1]) o.add(mesh(new T.SphereGeometry(.034, 12, 10), olho, [.76, .085, .165 * z]));
  o.userData.cauda = cg; return o;
}

/* coração de vidro */
function coracao(c = '#ff3f97', prof = .22) { const s = new T.Shape(); s.moveTo(0, -.78); s.bezierCurveTo(-.35, -.45, -.95, -.1, -.95, .35); s.bezierCurveTo(-.95, .82, -.3, .98, 0, .45); s.bezierCurveTo(.3, .98, .95, .82, .95, .35); s.bezierCurveTo(.95, -.1, .35, -.45, 0, -.78);
  const q = new T.ExtrudeGeometry(s, { depth: prof, bevelEnabled: true, bevelSize: .3, bevelThickness: .42, bevelSegments: 16, curveSegments: 24 }).center().scale(.88, .88, 1); return grupo(mesh(q, mat(c, { envMapIntensity: 1.1, roughness: .08, iridescence: .6, iridescenceIOR: 1.4 })), mesh(q, rim('#ffd0e6', 1.8, .8))); }

/* sombrinha, drink e coco */
function sombrinha(a, b) { const q = new T.ConeGeometry(.56, .3, 40, 1, true).toNonIndexed(), A = C(a), B = C(b); const n = q.attributes.position.count; pinta(q, (v, i) => { const t = Math.floor(i / 3) , s = Math.floor((t / 2 % 40) / 5); return s % 2 ? A : B; });
  return grupo(mesh(q, mat(0xffffff, { vertexColors: true, roughness: .5, clearcoat: .2 })), mesh(new T.CylinderGeometry(.018, .018, 1.3), mat(0xe8b878), [0, -.5, 0]), mesh(new T.SphereGeometry(.035), mat(0xe8b878), [0, .17, 0])); }
const giro = (pts, m) => mesh(new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), 48), m);
function drink() {
  const vidro = mat(0xe8faff, { transparent: true, opacity: .3, roughness: .03, depthWrite: false, envMapIntensity: 1.6 });
  const forma = [[.02, -1.12], [.46, -1.1], [.44, -1.05], [.08, -.98], [.06, -.62], [.12, -.55], [.4, -.32], [.5, 0], [.46, .3], [.55, .62], [.62, .74]];
  const liq = [[0, -.5], [.1, -.5], [.36, -.29], [.455, 0], [.42, .3], [.49, .58], [0, .58]];
  const ql = new T.LatheGeometry(liq.map(p => new T.Vector2(...p)), 48), a = C('#ff3b8b'), b = C('#ff9a2a'), c = C('#23c8ff'); pinta(ql, v => { const k = (v.y + .5) / 1.08; return k < .5 ? a.clone().lerp(b, k * 2) : b.clone().lerp(C('#ffe35a'), clamp((k - .5) * 4)).lerp(c, clamp((k - .68) * 5)); });
  const s = sombrinha('#ff4b9d', '#ffe04a'); s.position.set(-.34, .95, .1); s.rotation.set(.35, 0, .5);
  const lar = grupo(mesh(new T.CylinderGeometry(.34, .34, .07, 40), mat(0xff8a1a)), mesh(new T.CylinderGeometry(.29, .29, .085, 40), mat(0xffd27a)), ...[0, 1, 2, 3].map(i => mesh(new T.BoxGeometry(.52, .092, .025), mat(0xfff2cf), 0, [0, i * .785, 0]))); lar.rotation.set(1.45, 0, 0); lar.position.set(.52, .74, .12);
  return grupo(mesh(ql, mat(0xffffff, { vertexColors: true, roughness: .1, emissive: 0x331018 })), giro(forma, vidro), s, lar, mesh(new T.CylinderGeometry(.04, .04, 1.5, 12), mat(0xff3f97), [.12, .75, -.15], [0, 0, -.22]), mesh(new T.SphereGeometry(.13, 20, 16), mat(0xe8102f), [0, .68, .2]));
}
function coco() {
  const casca = pinta(new T.SphereGeometry(.85, 48, 32, 0, 6.2832, .82), v => C('#5a2c12').lerp(C('#a8622e'), .5 + .5 * Math.sin(v.y * 26 + Math.sin(Math.atan2(v.z, v.x) * 5) * 1.4)));
  const y = .85 * Math.cos(.82), r = .85 * Math.sin(.82), s = sombrinha('#35b8ff', '#ffffff'); s.position.set(-.3, 1.12, .05); s.rotation.set(.3, 0, .42); s.scale.setScalar(1.05);
  const h = flor.rosa(); h.scale.setScalar(.4); h.position.set(.42, .62, .55); h.rotation.set(-.25, .4, 0);
  return grupo(mesh(casca, mat(0xffffff, { vertexColors: true, roughness: .55, clearcoat: .35 })), mesh(new T.TorusGeometry(r - .02, .07, 14, 48), mat(0xfffaf0), [0, y, 0], [Math.PI / 2, 0, 0]), mesh(new T.CircleGeometry(r - .06, 40), mat(0xd8fbff, { roughness: .05 }), [0, y - .02, 0], [-Math.PI / 2, 0, 0]), s, h, mesh(new T.CylinderGeometry(.05, .05, 1.3, 12), mat(0xffd02e), [.16, 1, -.1], [0, 0, -.3]));
}
function laranja() { const o = grupo(mesh(new T.CylinderGeometry(1, 1, .2, 48), mat(0xff8412)), mesh(new T.CylinderGeometry(.9, .9, .23, 48), mat(0xfff0c4))); for (let i = 0; i < 8; i++) { const s = new T.Shape(); s.moveTo(.08, 0); s.lineTo(.8, -.27); s.quadraticCurveTo(.92, 0, .8, .27); s.lineTo(.08, 0); const q = new T.ExtrudeGeometry(s, { depth: .25, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 2 }).translate(0, 0, -.125); const m = mesh(q, mat(0xffa02a, { roughness: .12 }), 0, [Math.PI / 2, 0, i * .7854 ]); o.add(m); } o.rotation.x = Math.PI / 2; return grupo(o); }

/* palmeira: folhas recortadas em textura */
const folhaTex = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 512; const x = c.getContext('2d'); for (let i = 0; i < 46; i++) { const y = 500 - i * 10.6, l = 60 * Math.sin(Math.PI * (.12 + .84 * i / 46)) + 4; for (const s of [-1, 1]) { x.fillStyle = `hsl(${128 - i * .9},${72}%,${25 + i * .45 + (s > 0 ? 9 : 0)}%)`; x.beginPath(); x.moveTo(64, y + 7); x.quadraticCurveTo(64 + s * l * .6, y - 12, 64 + s * l, y - 30); x.quadraticCurveTo(64 + s * l * .5, y - 1, 64, y - 3); x.fill(); } } x.strokeStyle = '#b7e07a'; x.lineWidth = 3; x.beginPath(); x.moveTo(64, 510); x.lineTo(64, 12); x.stroke(); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; })();
function palmeira() {
  const tr = new T.QuadraticBezierCurve3(V(0, -3.4, 0), V(.1, -1.4, 0), V(.65, 0, 0)), tq = new T.TubeGeometry(tr, 40, .1, 10); pinta(tq, v => C('#6d4527').lerp(C('#c99a62'), .5 + .5 * Math.sin(v.y * 34)));
  const o = grupo(mesh(tq, mat(0xffffff, { vertexColors: true, roughness: .7, clearcoat: 0 })));
  const q = new T.PlaneGeometry(.62, 2, 4, 14).translate(0, 1, 0), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), x = p.getX(i); p.setXYZ(i, x, y * (1 - y * .1), .3 * Math.sin(y * 1.2) - .3 * y * y - Math.abs(x) * .35); } q.computeVertexNormals();
  const m = new T.MeshStandardMaterial({ map: folhaTex, alphaTest: .4, side: T.DoubleSide, roughness: .45, envMapIntensity: .9 }), copa = new T.Group(); copa.position.set(.65, 0, 0);
  for (let i = 0; i < 11; i++) { const h = new T.Group(), l = mesh(q, m, 0, [-1.25 + (i % 3) * .22, 0, 0]); h.add(l); h.rotation.y = 0; const e = grupo(l); e.rotation.y = i * .571 * 2; copa.add(e); }
  for (let i = 0; i < 3; i++) copa.add(mesh(new T.SphereGeometry(.13, 16, 12), mat(0x7a4a22), [Math.cos(i * 2.1) * .14, -.1, Math.sin(i * 2.1) * .14 + .06]));
  copa.rotation.x = .32; o.add(copa); o.userData.copa = copa; return o;
}

/* personagem: bonequinho de mensageiro em gel, com hibisco na cabeça */
const heroi = new T.Group(), corpoH = new T.Group(), oculos = new T.Group(); heroi.add(corpoH);
{ const c = v => { const k = clamp((v.y + 1.25) / 2.6); return C('#5ff0ff').lerp(C('#1277f5'), clamp(k / .32)).lerp(C('#1f86ff'), clamp((k - .32) / .3)).lerp(C('#6cc6ff'), clamp((k - .68) / .32)); };
  const pts = new T.SplineCurve([[0, -1.22], [.5, -1.22], [.9, -1.17], [1.05, -.98], [1.02, -.68], [.88, -.3], [.66, .04], [.4, .24], [.16, .3], [0, .31]].map(p => new T.Vector2(...p))).getPoints(60); pts.forEach(p => p.x = Math.max(0, p.x));
  const tq = pinta(new T.LatheGeometry(pts, 64), c), cq = pinta(new T.SphereGeometry(.62, 56, 40), v => c(V(0, v.y * 1.05 + .15, 0))), m = mat(0xffffff, { vertexColors: true, roughness: .1, envMapIntensity: 1, iridescence: .35 });
  const tronco = grupo(mesh(tq, m), mesh(tq, rim('#8ff2ff', 2, .95))); tronco.scale.z = .82;
  const cab = grupo(mesh(cq, m), mesh(cq, rim('#8ff2ff', 2, .95))); cab.position.y = .84;
  const f = flor.rosa(); f.scale.setScalar(.47); f.position.set(.42, .36, .34); f.rotation.set(-.3, .5, .3); cab.add(f);
  for (const x of [-1, 1]) { const l = coracao('#ff3f97', .02); l.scale.set(.225, .225, .16); l.position.set(.26 * x, .06, .56); l.rotation.set(0, .36 * x, 0); oculos.add(l); }
  oculos.add(mesh(new T.TorusGeometry(.07, .022, 8, 20, Math.PI), mat(0xffd02e), [0, .07, .64])); cab.add(oculos);
  corpoH.add(tronco, cab); heroi.userData.cab = cab; corpoH.position.y = -.1; }
cena.add(heroi);

/* ---------- ícones: cada objeto 3D vira imagem para a página ---------- */
const bolhaFrag = `float d=length(q);if(d>1.)discard;float z=sqrt(1.-d*d);float f=pow(d,4.);vec3 film=.6+.4*cos(6.283*(vec3(0.,.33,.67)+d*1.15+q.y*.32+q.x*.18+s));
 float hl=smoothstep(.24,.05,length((q-vec2(-.42,.5))*mat2(.8,.6,-.6,.8)*vec2(.75,1.5)));float h2=smoothstep(.1,.0,length(q-vec2(-.68,.1)));float cr=smoothstep(.12,.0,abs(d-.84))*smoothstep(.45,.95,dot(q/max(d,.001),normalize(vec2(.6,-.8))));
 vec3 c=mix(vec3(.72,.93,1.),film,.62)+hl+h2*.7+cr*.6;float a=.09+f*.72+hl*.95+h2*.6+cr*.7;a*=smoothstep(1.,.965,d);`;
{ const s = new T.Scene(); s.environment = env; luz(s); const k = new T.PerspectiveCamera(28, 1, .1, 50); k.position.z = 6.2; R.setPixelRatio(1); R.setSize(320, 320, false); R.setClearColor(0, 0);
  const faz = (nome, o, e = 1, r = [0, 0, 0], y = 0) => { const h = grupo(o); h.scale.setScalar(e); h.rotation.set(...r); h.position.y = y; s.add(h); R.clear(); R.render(s, k); Mundo.icons[nome] = R.domElement.toDataURL('image/png'); s.remove(h); (img[nome] = new Image()).src = Mundo.icons[nome]; };
  faz('hibisco', flor.rosa(), 1.17, [-.2, .22, .1]); faz('hibiscoLaranja', flor.laranja(), 1.17, [-.2, -.25, .4]); faz('hibiscoAmarelo', flor.amarela(), 1.17, [-.15, .2, .7]);
  faz('golfinho', golfinho(), .98, [.1, -.45, .3], .08); faz('drink', drink(), 1.05, [.18, 0, -.05], -.12); faz('coco', coco(), 1, [.3, 0, 0], -.3); faz('coracao', coracao(), 1.12, [.05, -.3, .08]); faz('laranja', laranja(), 1.12, [.25, .35, 0]);
  { const a = mat('#ff8a1f', { roughness: .08 }), b = mat('#ff3f97', { roughness: .08 }), o = new T.Group(); for (const [x, y] of [[-.55, -.75], [.6, -.5]]) o.add(mesh(new T.SphereGeometry(.36, 32, 24), b, [x, y, 0], [0, 0, .4], [1.1, .8, .8]), mesh(new T.CylinderGeometry(.08, .08, 1.5, 16), b, [x + .32, y + .78, 0])); o.add(mesh(new T.BoxGeometry(1.31, .32, .22), a, [.345, .82, 0], [0, 0, .214])); faz('nota', o, 1.05, [.1, -.35, 0], .02); }
  faz('bolha', mesh(new T.PlaneGeometry(2.9, 2.9), new T.ShaderMaterial({ transparent: true, vertexShader: 'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 q;void main(){float s=.1;${bolhaFrag}gl_FragColor=vec4(min(c,1.)*a,a);}`, blending: T.NoBlending }))); }

/* ---------- fundo: céu, colina, mar, piscina ---------- */
const U = { t: { value: 0 }, asp: { value: 1 }, W: { value: -.15 }, hill: { value: .2 }, tod: { value: .1 }, pink: { value: 0 }, tile: { value: 0 }, sc: { value: 0 }, sun: { value: new T.Vector2(.8, .85) }, fr: { value: 0 } };
const ruido = `float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
float onda(float x,float t){return .010*sin(x*7.+t*1.5)+.006*sin(x*15.-t*2.1)+.004*sin(x*27.+t*2.7);}
float caus(vec2 p,float t){p=mod(p*6.283,6.283)-250.;vec2 i=p;float c=1.;for(int k=0;k<4;k++){float q=t*(1.-3.5/float(k+1));i=p+vec2(cos(q-i.x)+sin(q+i.y),sin(q-i.y)+cos(q+i.x));c+=1./length(vec2(p.x/(sin(i.x+q)/.005),p.y/(cos(i.y+q)/.005)));}c/=4.;c=1.17-pow(c,1.4);return pow(abs(c),8.);}`;
const tela = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,1.,1.);}';
const cabec = 'precision highp float;varying vec2 u;uniform float t,asp,W,hill,tod,pink,tile,sc,fr;uniform vec2 sun;' + ruido;
const agua = `vec3 aguaCor(vec2 p,float dep){vec3 a=mix(vec3(.36,.93,.98),vec3(.03,.50,.93),smoothstep(0.,.55,dep));a=mix(a,vec3(.02,.27,.74),smoothstep(.4,1.25,dep));a=mix(a,mix(vec3(1.,.80,.50),vec3(1.,.40,.68),smoothstep(.25,1.05,dep)),pink*1.08);float sun2=smoothstep(.45,.75,tod);a=mix(a,a*vec3(.72,.62,.95)+vec3(.22,.05,.12),sun2*.8);return a;}`;
const fundo = mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: U, depthTest: false, depthWrite: false, vertexShader: tela, fragmentShader: cabec + agua + `
void main(){vec2 p=vec2((u.x-.5)*asp,u.y);float x=p.x;vec3 c;
 float surf=W+onda(x,t);
 float a=smoothstep(.3,.62,tod),b=smoothstep(.72,1.,tod);
 vec3 top=mix(mix(vec3(.05,.36,.90),vec3(.16,.40,.90),a),vec3(.05,.10,.42),b);
 vec3 mid=mix(mix(vec3(.24,.66,1.),vec3(1.,.55,.72),a),vec3(.33,.28,.76),b);
 vec3 hor=mix(mix(vec3(.62,.90,1.),vec3(1.,.83,.42),a),vec3(1.,.50,.66),b);
 float y=u.y;c=mix(hor,mid,smoothstep(.05,.5,y));c=mix(c,top,smoothstep(.42,1.05,y));
 vec2 sp=vec2((sun.x-.5)*asp,sun.y);float ds=length(p-sp);
 vec3 sc3=mix(vec3(1.,.98,.86),vec3(1.,.72,.42),a);
 c+=sc3*(.55*exp(-ds*6.)+.20*exp(-ds*2.2))*(1.-b*.8);
 float ang=atan(p.y-sp.y,p.x-sp.x);c+=sc3*.10*smoothstep(.55,.95,n(vec2(ang*9.,t*.12)))*exp(-ds*1.2)*(1.-b);
 if(surf<1.){
  vec2 q=vec2(x*1.25,y*1.9)*1.5+vec2(t*.018,sc*.42+3.);float d=fb(q+.35*fb(q*2.1));float e=fb(q+vec2(-.05,.13)+.35*fb(q*2.1));
  float m=smoothstep(.50,.66,d+.09*(1.-abs(y-.45)*2.4));float l=clamp(.62+(d-e)*5.,0.,1.);
  vec3 cs=mix(mix(vec3(.50,.72,.97),vec3(.93,.48,.70),a),vec3(.35,.28,.70),b),cl=mix(mix(vec3(1.),vec3(1.,.90,.74),a),vec3(.95,.62,.82),b);
  c=mix(c,mix(cs,cl,l),m*.94);
  c=mix(c,vec3(1.,.97,.88),smoothstep(.062,.055,ds)*(1.-b));
  if(b>.0){float s=h(floor(p*420.));c+=b*step(.9988,s)*(.5+.5*sin(t*3.+s*900.))*(1.-m);}
  for(int i=0;i<3;i++){float k=float(i),ya=.56+.05*k+.10*sin(x*(2.2+k*.5)+t*.25+k*1.3);float w=abs(y-ya);c+=mix(vec3(.8,1.,1.),vec3(1.,.8,.9),a)*(.0011/(w+.0014))*(.34-.08*k);c+=.07*smoothstep(.10,0.,ya-y)*step(y,ya);}
 }
 if(hill>-.05){
  float h1=hill+.055*sin(x*2.2+.6)+.02*sin(x*5.),h2=hill-.06+.06*sin(x*2.4+3.4);
  if(y<h1){float g=fb(vec2(x*8.,y*30.));float k=clamp((h1-y)/.22,0.,1.);c=mix(vec3(.62,.90,.25),vec3(.16,.62,.12),k)*(.82+.4*g)+vec3(.5,.5,.1)*smoothstep(.02,0.,h1-y);c=mix(c,c*vec3(1.15,.8,.72)+vec3(.1,.0,.03),a*.6);}
  if(y<h2){float bl=n(vec2(x*170.+y*30.,y*24.));float g=fb(vec2(x*9.+4.,y*26.));float k=clamp((h2-y)/.2,0.,1.);c=mix(vec3(.50,.86,.16),vec3(.05,.44,.10),k)*(.78+.34*g+.24*bl)+vec3(.45,.5,.1)*smoothstep(.018,0.,h2-y);c=mix(c,c*vec3(1.15,.8,.72)+vec3(.1,.0,.03),a*.6);}
 }
 if(y<surf){float dep=surf-y;vec3 w=aguaCor(p,dep);
  float r=n(vec2((x-(sp.x))*7./(1.+dep*.8)+t*.12,t*.35))*n(vec2((x-sp.x)*17.-t*.1,t*.2+4.));w+=vec3(.75,1.,1.)*r*.55*exp(-dep*1.5);
  w+=vec3(.8,1.,.95)*caus(vec2(x*.75,dep*.8)*1.15+.02*t,t*.55)*.45*exp(-dep*2.3);
  if(tile>.01){float hz=.30;if(y<hz){float z=.17/(hz-y+.03);vec2 f=vec2(x*z*3.4,z*3.4+sc*2.);vec2 gr=abs(fract(f)-.5);float ln=smoothstep(.455,.485,max(gr.x,gr.y));float far=smoothstep(5.2,1.2,z);
    vec3 tl=mix(vec3(.10,.66,.93),vec3(.30,.83,.98),h(floor(f)));tl=mix(tl,vec3(1.,.50,.74),pink*1.05);vec3 fl=mix(tl,vec3(.86,.99,1.),ln*.75);fl+=vec3(1.,1.,.9)*caus(f*.22,t*.7)*.75;w=mix(w,fl,far*tile*.82);}}
  w+=vec3(.9,1.,1.)*smoothstep(.022,0.,dep)*.55;c=mix(c,w,1.);}
 c+=vec3(1.)*smoothstep(.0045,0.,abs(y-surf))*.65*step(W,1.);
 float vg=length((u-.5)*vec2(.8,1.));c*=1.-.16*smoothstep(.4,.9,vg);gl_FragColor=vec4(c+(h(u*917.)-.5)*.012,1.);}` }));
fundo.frustumCulled = false; fundo.renderOrder = -10; cena.add(fundo);
/* água na frente dos objetos */
const frente = mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: U, transparent: true, depthTest: false, depthWrite: false, vertexShader: tela, fragmentShader: cabec + agua + `void main(){float x=(u.x-.5)*asp;float s=W-.028+onda(x*1.1+2.,t*1.2)*1.3;if(u.y>s||fr<.01)discard;float d=s-u.y;vec3 w=aguaCor(vec2(x,u.y),d+.05)+caus(vec2(x*.9,d)*1.3,t*.6)*.4*exp(-d*2.);w+=smoothstep(.012,0.,d)*.7;gl_FragColor=vec4(w,fr*mix(.62,.9,smoothstep(0.,.2,d)));}` }));
frente.frustumCulled = false; frente.renderOrder = 50; cena.add(frente);

/* bolhas do cenário */
const NB = 38, bq = new T.InstancedBufferGeometry(); bq.index = new T.PlaneGeometry(2, 2).index; bq.setAttribute('position', new T.PlaneGeometry(2, 2).attributes.position);
{ const a = new Float32Array(NB * 4); for (let i = 0; i < NB; i++) { a[i * 4] = Math.random() * 2 - 1; a[i * 4 + 1] = Math.random(); a[i * 4 + 2] = .012 + Math.random() ** 3.4 * .06; a[i * 4 + 3] = Math.random(); } bq.setAttribute('a', new T.InstancedBufferAttribute(a, 4)); }
const UB = { t: U.t, asp: U.asp, sc: U.sc };
const bolhas = mesh(bq, new T.ShaderMaterial({ uniforms: UB, transparent: true, depthTest: true, depthWrite: false,
  vertexShader: 'attribute vec4 a;uniform float t,asp,sc;varying vec2 q;varying float s;void main(){q=position.xy;s=a.w+t*.04;float sp=.018+a.z*.45;float y=fract(a.y+t*sp+sc*(.35+a.z*7.))*1.3-.15;float x=a.x+sin(t*.6+a.w*40.)*.03;vec2 r=a.z*(1.+.03*vec2(sin(t*3.+a.w*9.),-sin(t*3.+a.w*9.)));gl_Position=vec4(x+q.x*r.x*2./asp,y*2.-1.+q.y*r.y*2.,.999,1.);}',
  fragmentShader: `precision highp float;varying vec2 q;varying float s;void main(){${bolhaFrag}gl_FragColor=vec4(min(c,1.),min(a,1.)*.9);}` })); bolhas.frustumCulled = false; bolhas.renderOrder = -5; cena.add(bolhas);

/* ---------- decoração por cena: [tela, objeto, x(-1..1), y(0..1), escala, rotação z] ---------- */
const decor = []; const poe = (sec, o, x, y, s, rz = 0, tipo = 'flor') => { o.scale.setScalar(s); o.rotation.z = rz; cena.add(o); decor.push({ sec, o, x, y, s, rz, tipo, f: Math.random() * 6 }); };
poe(0, flor.rosa(), -.88, .075, .62, .2); poe(0, flor.laranja(), .92, .05, .52, .8); poe(0, flor.amarela(), .5, .012, .34, 1.1);
poe(1, palmeira(), -1.02, .74, .82, 0, 'palma'); poe(1, palmeira(), 1.12, .66, .7, 0, 'palmaE'); poe(1, flor.laranja(), .96, .96, .42, .5);
poe(2, golfinho(), .55, .5, .42, .25, 'nada');
poe(3, golfinho('#ff5aa5'), -.62, .85, .27, .2, 'nada');
poe(4, flor.laranja(), -.95, .97, .6, .3); poe(4, flor.azul(), 1, .05, .55, .9); poe(4, golfinho(), .45, .12, .34, -.15, 'nada');
poe(5, palmeira(), 1.12, .62, .9, 0, 'palmaE');
poe(6, flor.azul(), .97, .5, .4, .3);
poe(7, palmeira(), -1.04, .8, .8, 0, 'palma'); poe(7, palmeira(), 1.1, .74, .72, 0, 'palmaE'); poe(7, flor.rosa(), .98, .3, .5, .6); poe(7, flor.amarela(), -.98, .28, .42, 0);
const saltos = [0, 1, 2].map(i => { const o = golfinho(i === 1 ? '#ff4b9d' : '#1673f2'); o.visible = false; cena.add(o); return { o, i }; });

const CENAS = [ // W água, hill colina, tod hora, pink, tile, fr, sol x, sol y
  [-.15, .2, .08, 0, 0, 0, .84, .8], [.13, -.12, .1, 0, 0, 0, .2, .86], [.56, -.12, .14, 0, .2, 0, .7, .92], [1.25, -.1, .1, 0, 1, 0, .5, 1.1],
  [1.25, -.1, .1, .85, 1, 0, .5, 1.1], [.25, -.12, 0, 0, 0, 1, .2, .6], [-.15, .2, .3, 0, 0, 0, .8, .62], [.2, -.12, .66, .3, 0, 0, .5, .52]];
const atual = CENAS[0].slice(); let jk = 0;

let vh, vw; function tam() { W = innerWidth; H = innerHeight; R.setPixelRatio(q); R.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); vh = 2 * 12 * Math.tan(cam.fov * Math.PI / 360); vw = vh * cam.aspect; U.asp.value = W / H; tamFx(); }
let q = Math.min(devicePixelRatio || 1, 1.75); tam(); addEventListener('resize', tam);
const alvo = { x: 0, y: -1, s: 1 }, pos = { x: 0, y: -vh * .3, s: .6, vy: 0 }; let px = 0, py = 0, ocu = 0;
addEventListener('pointermove', e => { px = e.clientX / W * 2 - 1; py = e.clientY / H * 2 - 1; });
const spots = [...document.querySelectorAll('section')].map(s => s.querySelector('[data-buddy]'));

let ult = performance.now(), t = 0, lento = 0, quadros = 0;
function quadro(agora) {
  requestAnimationFrame(quadro); if (document.hidden) { ult = agora; return; }
  const bruto = (agora - ult) / 1000, dt = Math.min(.05, bruto); ult = agora; t += dt; Mundo.cada?.(dt);
  // celular lento: diminui a resolução em vez de travar
  if (++quadros > 60) { lento = lerp(lento, bruto, .05); if (lento > .03 && q > .8) { q = Math.max(.8, q * .8); lento = 0; quadros = 0; tam(); } }
  const s = Mundo.scroll, i = clamp(Math.floor(s), 0, 7), j = Math.min(7, i + 1), k = s - i, e = k * k * (3 - 2 * k), A = CENAS[i], B = CENAS[j];
  jk = lerp(jk, Mundo.jack ? 1 : 0, 1 - Math.exp(-dt * 2.6));
  const val = (c, n) => { if (c === CENAS[5]) { if (n === 2) return .06 + Mundo.sol * .94; if (n === 6) return .12 + Mundo.sol * .76; if (n === 7) return .5 + .2 * Math.sin(Mundo.sol * Math.PI) - Mundo.sol ** 3 * .32; } return c[n]; };
  const J = [.36, -.12, .6, .25, 0, 1, .5, .62]; for (let n = 0; n < 8; n++) atual[n] = lerp(lerp(val(A, n), val(B, n), e), J[n], jk);
  U.t.value = t; U.sc.value = s; [U.W.value, U.hill.value, U.tod.value, U.pink.value, U.tile.value, U.fr.value] = atual; U.sun.value.set(atual[6], atual[7]); frente.visible = atual[5] > .02;

  // personagem acompanha o espaço reservado na página
  const n = Math.round(s), sp = spots[n]; let fora = Mundo.jack || !sp || sp.closest('section').hidden;
  if (!fora) { const r = sp.getBoundingClientRect(); alvo.s = Math.min(r.height / H * vh / 3.05, r.width / W * vw / 2.3, 1.05); alvo.x = ((r.left + r.width / 2) / W - .5) * vw; alvo.y = (.5 - (r.top + r.height / 2) / H) * vh; }
  else { alvo.y = -vh * .8; }
  const f = 1 - Math.exp(-dt * 7); pos.x = lerp(pos.x, alvo.x, f); pos.s = lerp(pos.s, alvo.s, f); pos.vy = lerp(pos.vy, (alvo.y - pos.y) * 7, f); pos.y += pos.vy * dt * 1.4;
  Mundo.pulo *= Math.exp(-dt * 3.2); const pl = Mundo.pulo, bal = Math.sin(t * 13) * pl;
  heroi.position.set(pos.x, pos.y + Math.sin(t * 1.6) * .05 * pos.s + Math.abs(bal) * .3 * pos.s, 1.5); heroi.scale.set(pos.s * (1 - bal * .07), pos.s * (1 + bal * .09), pos.s); heroi.scale.multiplyScalar(10.5 / 12); heroi.position.x *= 10.5 / 12; heroi.position.y *= 10.5 / 12;
  heroi.rotation.set(py * .1, px * .35 + Math.sin(t * .8) * .16, Math.sin(t * 1.1) * .035 + bal * .12); heroi.userData.cab.rotation.set(Math.sin(t * 1.3) * .05, px * .25, Math.sin(t * .9) * .09);
  ocu = lerp(ocu, sp?.dataset.buddy === 'oculos' ? 1 : 0, f); oculos.visible = ocu > .02; oculos.position.y = (1 - ocu) * .9; oculos.scale.setScalar(.4 + .6 * ocu);

  const larg = Math.min(vw / 2, vh * .42);
  for (const d of decor) { const dy = d.sec - s, o = d.o; o.visible = Math.abs(dy) < 1.15 && jk < .6; if (!o.visible) continue;
    let x = d.x * larg, y = (d.y - .5) * vh - dy * vh * 1.05, z = 0; const w = Math.sin(t * .9 + d.f);
    if (d.tipo === 'flor') { o.rotation.set(-.25 + w * .1, -d.x * .35 + Math.cos(t * .7 + d.f) * .12, d.rz + w * .06 + dy * 1.4); z = .5; }
    else if (d.tipo === 'nada') { const c = (t * .09 + d.f) % 2, dir = c < 1 ? 1 : -1, v = c % 1; x = dir * (v * 2 - 1) * (vw / 2 + 1); y += Math.sin(v * 12) * .16; o.rotation.set(0, dir > 0 ? .35 : Math.PI - .35, Math.cos(v * 12) * .18); o.userData.cauda.rotation.z = .75 + Math.sin(t * 6) * .35; z = -2; }
    else { o.rotation.y = d.tipo === 'palmaE' ? Math.PI : 0; o.userData.copa.rotation.z = w * .05; z = -1; }
    o.position.set(x, y, z); }
  for (const { o, i } of saltos) { o.visible = jk > .4; if (!o.visible) continue; const c = (t * .52 + i / 3) , v = c % 1, dir = (Math.floor(c) + i) % 2 ? 1 : -1, lx = Math.min(vw * .5, vh * .32), a = v * Math.PI, yb = (atual[0] - .5) * vh - .75, alt = vh * (.3 + .05 * i);
    if (o.userData.v !== undefined && ((o.userData.v < .2 && v >= .2) || (o.userData.v < .82 && v >= .82))) { const X = ((-Math.cos(a) * lx * dir) / vw + .5) * W; for (let n = 0; n < 12; n++) part({ k: 'bolha', x: X, y: H * (1 - atual[0]), vx: (Math.random() - .5) * 260, vy: -120 - Math.random() * 380, g: 900, s: 7 + Math.random() * 17, life: .9 }); } o.userData.v = v;
    o.position.set(-Math.cos(a) * lx * dir, yb + Math.sin(a) * alt, .3 * i); const inc = Math.atan2(Math.cos(a) * alt, Math.sin(a) * lx); o.scale.setScalar(Math.min(.8, vw * .25)); o.rotation.set(0, dir > 0 ? .3 : Math.PI - .3, inc); o.userData.cauda.rotation.z = .75 + Math.sin(t * 9) * .3; }
  R.clear(); R.render(cena, cam); drawFx(dt);
}
requestAnimationFrame(quadro);
}
}
