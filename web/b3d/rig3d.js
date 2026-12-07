/* Fit İkili 3D: aynı 2D poz verisinden ışıklı, gölgeli, eklemli bir manken üretir.
   2D yan görünüşte x → ileri (Z), y → yukarı (Y); yakın/uzak uzuvlar yanal (X) eksende ayrılır.
   Ön görünüşte x → yan (X), derinlik 0. */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Mesh, MeshStandardMaterial, SphereGeometry, CylinderGeometry, BoxGeometry,
  PlaneGeometry, HemisphereLight, DirectionalLight, Vector3, Matrix4, Quaternion, Color, Group, CanvasTexture,
  TubeGeometry, CatmullRomCurve3, PCFSoftShadowMap, RepeatWrapping, SRGBColorSpace, Fog
} from 'three';

/* global RIG */
const R2 = RIG, U = 0.01, FLOOR = R2.FLOOR, D2R = Math.PI / 180;
const HL = new Color('#FFD338');
let ok = false, renderer, scene, cam, glCanvas, key, fill;
const MAXW = 1100, MAXH = 825;
try {
  glCanvas = document.createElement('canvas');
  renderer = new WebGLRenderer({ canvas: glCanvas, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1); renderer.setSize(MAXW, MAXH, false);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFSoftShadowMap;
  renderer.outputColorSpace = SRGBColorSpace;
  ok = !!renderer.getContext();
} catch (e) { ok = false; }

const V = (x, y, z) => new Vector3(x, y, z);
const UP = V(0, 1, 0);
const mat = (hex, rough) => new MeshStandardMaterial({ color: new Color(hex), roughness: rough == null ? 0.72 : rough, metalness: 0 });

/* ---------- sahne ---------- */
let floorMat, tape, tapeTex, matMesh, boxMesh, boxTop, ropeMesh, bandMeshes = [], dbs = [], FIG = {};
if (ok) {
  scene = new Scene();
  cam = new PerspectiveCamera(26, 4 / 3, 0.05, 50);
  scene.add(new HemisphereLight(0xffffff, 0xc9bfa6, 1.35));
  key = new DirectionalLight(0xffffff, 2.3); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.02; key.shadow.radius = 4;
  const sc = key.shadow.camera; sc.left = -2.2; sc.right = 2.2; sc.top = 2.2; sc.bottom = -2.2; sc.near = 0.5; sc.far = 12;
  scene.add(key); scene.add(key.target);
  fill = new DirectionalLight(0xfff4e0, 0.55); scene.add(fill); scene.add(fill.target);
  // zemin ve mezura şeridi
  floorMat = mat('#EEE7CF', 0.95);
  const floor = new Mesh(new PlaneGeometry(40, 40), floorMat); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const tc = document.createElement('canvas'); tc.width = 512; tc.height = 64; const t2 = tc.getContext('2d');
  t2.fillStyle = '#FFD338'; t2.fillRect(0, 0, 512, 64); t2.fillStyle = '#0E3B2E'; t2.fillRect(0, 0, 512, 4);
  for (let i = 0; i < 50; i++) { const x = i * 512 / 50; t2.fillRect(x, 0, 2.4, i % 5 === 0 ? 26 : 13); }
  tapeTex = new CanvasTexture(tc); tapeTex.colorSpace = SRGBColorSpace; tapeTex.wrapS = RepeatWrapping; tapeTex.repeat.set(8, 1); tapeTex.anisotropy = 4;
  tape = new Mesh(new PlaneGeometry(8, 0.5), new MeshStandardMaterial({ map: tapeTex, roughness: 0.8 }));
  tape.rotation.x = -Math.PI / 2; tape.position.y = 0.002; tape.receiveShadow = true; scene.add(tape);
  // minder ve koltuk
  matMesh = new Mesh(new BoxGeometry(1, 0.014, 1), mat('#1C5644', 0.9)); matMesh.receiveShadow = true; scene.add(matMesh);
  boxMesh = new Mesh(new BoxGeometry(1, 1, 1), mat('#1C5644', 0.85)); boxMesh.castShadow = boxMesh.receiveShadow = true; scene.add(boxMesh);
  boxTop = new Mesh(new BoxGeometry(1, 1, 1), mat('#2E7A61', 0.9)); boxTop.castShadow = boxTop.receiveShadow = true; scene.add(boxTop);
  ropeMesh = new Mesh(new TubeGeometry(new CatmullRomCurve3([V(0, 0, 0), V(0, 1, 0)]), 2, 0.01), mat('#0E3B2E', 0.5)); ropeMesh.castShadow = true; scene.add(ropeMesh);
  for (let i = 0; i < 2; i++) { const b = new Mesh(new CylinderGeometry(0.009, 0.009, 1, 8), mat('#E5412D', 0.55)); b.castShadow = true; scene.add(b); bandMeshes.push(b); }
  // dambıllar
  const handleM = mat('#B9C2BD', 0.35), plateM = mat('#0E3B2E', 0.55);
  for (let i = 0; i < 2; i++) {
    const g = new Group(), h = new Mesh(new CylinderGeometry(0.016, 0.016, 0.15, 12), handleM);
    g.add(h);
    for (const s of [-1, 1]) { const p = new Mesh(new CylinderGeometry(0.052, 0.052, 0.05, 6), plateM); p.position.y = s * 0.085; p.castShadow = true; g.add(p); }
    h.castShadow = true; scene.add(g); dbs.push(g);
  }
  FIG.m = buildFigure(R2.PAL.m, false); FIG.f = buildFigure(R2.PAL.f, true);
  scene.add(FIG.m.root); scene.add(FIG.f.root);
}

/* ---------- manken ---------- */
function buildFigure(P, female) {
  const root = new Group(), M = {};
  const parts = {};
  const m = (k, hex, r) => (M[k] = M[k] || mat(hex, r));
  const add = (name, geo, material) => { const o = new Mesh(geo, material); o.castShadow = true; o.receiveShadow = true; root.add(o); parts[name] = o; return o; };
  const limb = (r1, r2) => new CylinderGeometry(r2, r1, 1, 20, 1, true); // alt yarıçap r1 (başlangıç), üst r2 (bitiş)
  const ball = r => new SphereGeometry(r, 24, 16);
  const skin = m('skin', P.skin, 0.6), shirt = m('shirt', P.shirt, 0.85), pants = m('pants', P.pants, 0.85), shoe = m('shoe', '#1F2421', 0.5), hair = m('hair', P.hair, 0.9);
  const legMat = P.tights ? pants : skin;
  // gövde
  add('pelvis', ball(1), pants.clone());
  add('abdomen', new CylinderGeometry(1, 1, 1, 24, 1, false), shirt.clone());
  add('chest', ball(1), shirt.clone());
  add('neck', limb(0.045, 0.042), skin);
  add('head', ball(0.112), skin);
  add('hair', new SphereGeometry(0.12, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.52), hair);
  if (female) add('tail', limb(0.04, 0.02), hair);
  for (const s of ['N', 'F']) {
    add('delt' + s, ball(0.066), shirt.clone());
    add('ua' + s, limb(0.05, 0.042), skin.clone());
    add('sleeve' + s, limb(0.064, 0.058), shirt);
    add('el' + s, ball(0.043), skin);
    add('fa' + s, limb(0.042, 0.033), skin);
    add('hand' + s, ball(0.046), skin);
    add('th' + s, limb(0.085, 0.06), legMat.clone());
    if (!P.tights) add('short' + s, limb(0.094, 0.082), pants);
    add('kn' + s, ball(0.06), legMat);
    add('sh' + s, limb(0.058, 0.04), legMat.clone());
    add('ank' + s, ball(0.042), legMat);
    add('foot' + s, limb(0.044, 0.04), shoe);
    add('heel' + s, ball(0.046), shoe);
    add('toe' + s, ball(0.042), shoe);
  }
  return { root, parts };
}
const Q = new Quaternion(), MX = new Matrix4(), TMP = V(0, 0, 0);
function seg(o, a, b) { // silindiri a'dan b'ye uzat
  TMP.subVectors(b, a); const len = TMP.length() || 1e-4;
  o.position.copy(a).addScaledVector(TMP, 0.5);
  o.quaternion.setFromUnitVectors(UP, TMP.multiplyScalar(1 / len));
  o.scale.set(1, len, 1);
}
function at(o, p) { o.position.copy(p); o.quaternion.identity(); o.scale.set(1, 1, 1); }
function ellip(o, c, lat, up, dep, sx, sy, sz) { MX.makeBasis(lat, up, dep); o.quaternion.setFromRotationMatrix(MX); o.position.copy(c); o.scale.set(sx, sy, sz); }

/* 2D noktayı 3D'ye taşı */
function lift(p, lat, front) { return front ? V((p[0] - 200) * U, (FLOOR - p[1]) * U, lat) : V(lat, (FLOOR - p[1]) * U, (p[0] - 200) * U); }

/* Bir pozun 3D eklemleri */
function joints(ex, pose) {
  const front = ex.view === 'front', J = R2.solve(pose, front), pr = ex.props || {};
  const one = pr.db === 'one';
  const L = { sh: front ? 0 : 0.19, hip: front ? 0 : 0.1, ha: front ? 0 : (one ? 0.07 : 0.19) };
  const s = k => k === 'N' ? 1 : -1;
  const o = { front, J };
  o.hip = lift(J.hip, 0, front); o.S = lift(J.S, 0, front); o.head = lift(J.head, 0, front);
  for (const k of ['N', 'F']) {
    o['sh' + k] = lift(J['sh' + k], s(k) * L.sh, front);
    o['hp' + k] = lift(J['hip' + k], s(k) * L.hip, front);
    o['el' + k] = lift(J['el' + k], s(k) * (L.sh + (L.ha - L.sh) * 0.4), front);
    o['ha' + k] = lift(J['ha' + k], s(k) * L.ha, front);
    o['kn' + k] = lift(J['kn' + k], s(k) * L.hip, front);
    o['an' + k] = lift(J['an' + k], s(k) * L.hip, front);
    o['to' + k] = lift(J['toe' + k], s(k) * L.hip, front);
  }
  // gövde ekseni
  o.u = V(0, 0, 0).subVectors(o.S, o.hip).normalize();
  if (front) { o.dep = V(0, 0, 1); o.lat = V(J.fr[0], -J.fr[1], 0).normalize(); }
  else { o.lat = V(1, 0, 0); o.dep = V(0, -J.fr[1], J.fr[0]).normalize(); }
  o.hd = front ? V(J.hdir[0], -J.hdir[1], 0).normalize() : V(0, -J.hdir[1], J.hdir[0]).normalize();
  return o;
}

const MUS = { quads: ['thN', 'thF'], hams: ['thN', 'thF'], glutes: ['pelvis'], calves: ['shN', 'shF'], chest: ['chest'], abs: ['abdomen'], back: ['chest'], lowback: ['abdomen'], shoulders: ['deltN', 'deltF'], biceps: ['uaN', 'uaF'], triceps: ['uaN', 'uaF'] };
function pose(fig, o, ex, glow) {
  const p = fig.parts, front = o.front;
  // gövde: leğen, karın, göğüs
  const crossLat = o.lat, up = o.u, dep = V(0, 0, 0).crossVectors(crossLat, up).normalize();
  if (!front && o.dep.dot(dep) < 0) dep.negate();
  const H = o.hip, S = o.S;
  ellip(p.pelvis, V().copy(H).addScaledVector(up, 0.04), crossLat, up, dep, 0.165, 0.12, 0.115);
  const a0 = V().copy(H).addScaledVector(up, 0.06), a1 = V().copy(S).addScaledVector(up, -0.2);
  ellip(p.abdomen, V().addVectors(a0, a1).multiplyScalar(0.5), crossLat, up, dep, 0.15, a0.distanceTo(a1), 0.105);
  ellip(p.chest, V().copy(S).addScaledVector(up, -0.15), crossLat, up, dep, 0.19, 0.2, 0.12);
  const neckTop = V().copy(S).addScaledVector(o.hd, 0.11);
  seg(p.neck, V().copy(S).addScaledVector(up, -0.02), neckTop);
  at(p.head, o.head);
  // saç: başın üstü ve arkası
  const back = V().copy(dep).negate(), hairUp = V().copy(o.hd).multiplyScalar(0.8).addScaledVector(back, 0.6).normalize();
  p.hair.position.copy(o.head).addScaledVector(back, 0.004); p.hair.quaternion.setFromUnitVectors(UP, hairUp); p.hair.scale.set(1, 1, 1);
  if (p.tail) seg(p.tail, V().copy(o.head).addScaledVector(back, 0.1).addScaledVector(o.hd, 0.03), V().copy(o.head).addScaledVector(back, 0.13).addScaledVector(o.hd, -0.13));
  for (const k of ['N', 'F']) {
    const sh = o['sh' + k], el = o['el' + k], ha = o['ha' + k], hp = o['hp' + k], kn = o['kn' + k], an = o['an' + k], to = o['to' + k];
    at(p['delt' + k], sh);
    seg(p['ua' + k], sh, el); seg(p['sleeve' + k], sh, V().lerpVectors(sh, el, 0.42));
    at(p['el' + k], el); seg(p['fa' + k], el, ha); at(p['hand' + k], ha);
    seg(p['th' + k], hp, kn); if (p['short' + k]) seg(p['short' + k], V().copy(hp).addScaledVector(up, 0.05), V().lerpVectors(hp, kn, 0.5));
    at(p['kn' + k], kn); seg(p['sh' + k], kn, an); at(p['ank' + k], an);
    // ayak: topuk biraz geride, burun ileride
    const fd = V().subVectors(to, an); const fl = fd.length() || 1e-4; fd.multiplyScalar(1 / fl);
    const heel = V().copy(an).addScaledVector(fd, -0.03), toe = V().copy(an).addScaledVector(fd, fl * 1.15);
    seg(p['foot' + k], heel, toe); at(p['heel' + k], heel); at(p['toe' + k], toe);
  }
  // kas vurgusu
  for (const n of Object.keys(p)) { const mm = p[n].material; if (mm.userData.base == null) mm.userData.base = mm.color.clone(); }
  const hot = new Set(); (ex.mus || []).forEach(mu => (MUS[mu] || []).forEach(n => hot.add(n)));
  const light = c => (0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b) > 0.25;
  for (const n of Object.keys(p)) {
    const mm = p[n].material, h = hot.has(n) && light(mm.userData.base);
    mm.color.copy(mm.userData.base);
    mm.emissive.copy(h ? HL : new Color(0)); mm.emissiveIntensity = h ? 0.04 + 0.2 * glow : 0;
  }
}

/* ---------- aksesuarlar ---------- */
function props(ex, o) {
  const pr = ex.props || {}, front = o.front;
  const lw = front ? 1.4 : 0.8;
  if (pr.mat) { matMesh.visible = true; const x0 = (pr.mat[0] - 200) * U, len = pr.mat[1] * U; if (front) { matMesh.position.set(x0 + len / 2, 0.007, 0); matMesh.scale.set(len, 1, 0.65); } else { matMesh.position.set(0, 0.007, x0 + len / 2); matMesh.scale.set(0.65, 1, len); } } else matMesh.visible = false;
  if (pr.box) {
    const [bx, bw, bh] = pr.box, z = (bx - 200 + bw / 2) * U, w = bw * U, h = bh * U;
    boxMesh.visible = boxTop.visible = true;
    boxMesh.position.set(0, h / 2 - 0.04, z); boxMesh.scale.set(0.95, h - 0.08, w);
    boxTop.position.set(0, h - 0.045, z); boxTop.scale.set(0.97, 0.09, w + 0.02);
  } else boxMesh.visible = boxTop.visible = false;
  // dambıllar
  dbs.forEach(d => d.visible = false);
  const place = (d, c, axis) => { d.visible = true; d.position.copy(c); d.quaternion.setFromUnitVectors(UP, axis.normalize()); };
  const lat = front ? V(0, 0, 1) : V(1, 0, 0);
  const axisFor = (k) => {
    if (pr.dbRot === 'v') return V(0, 1, 0);
    if (pr.dbRot === 'arm' && pr.grip === 'hammer') { const f = V().subVectors(o['ha' + k], o['el' + k]).normalize(); return V().crossVectors(f, lat); }
    return lat.clone();
  };
  if (pr.db === 'both') { place(dbs[0], o.haN, axisFor('N')); place(dbs[1], o.haF, axisFor('F')); }
  else if (pr.db === 'near') place(dbs[0], o.haN, axisFor('N'));
  else if (pr.db === 'one') place(dbs[0], V().addVectors(o.haN, o.haF).multiplyScalar(0.5), pr.dbRot === 'h' ? lat.clone() : V(0, 1, 0));
  // bant
  bandMeshes.forEach(b => b.visible = false);
  if (pr.band) pr.band.forEach((b, i) => {
    const ref = r => r === 'footN' ? V().lerpVectors(o.anN, o.toN, 0.5).setY(0.012) : r === 'soleN' ? V().lerpVectors(o.anN, o.toN, 0.5) : o[{ haN: 'haN', haF: 'haF', anN: 'anN', anF: 'anF' }[r]] || o.haN;
    const a = ref(b[0]), c = ref(b[b.length - 1]); if (bandMeshes[i]) { bandMeshes[i].visible = true; seg(bandMeshes[i], a, c); }
    if (bandMeshes[i + 1] && !front) { const a2 = V().copy(a).setX(-a.x), c2 = V().copy(c).setX(-c.x); bandMeshes[i + 1].visible = true; seg(bandMeshes[i + 1], a2, c2); }
  });
  // ip
  ropeMesh.visible = false;
  if (pr.rope && o.J.rope != null) {
    const th = o.J.rope * D2R, R = 1.05, dir = V(0, -Math.cos(th), Math.sin(th));
    const pts = []; for (let i = 0; i <= 16; i++) { const s = i / 16, w = Math.pow(Math.sin(Math.PI * s), 0.75); pts.push(V().lerpVectors(o.haN, o.haF, s).addScaledVector(lat, (s - 0.5) * 0.16 * w).addScaledVector(dir, R * w)); }
    ropeMesh.geometry.dispose(); ropeMesh.geometry = new TubeGeometry(new CatmullRomCurve3(pts), 32, 0.008, 6); ropeMesh.visible = true;
  }
}

/* ---------- kadraj: hareketin tamamı ekrana sığsın ---------- */
const frameCache = new Map();
function framing(ex) {
  if (frameCache.has(ex.id)) return frameCache.get(ex.id);
  const T = R2.total(ex), mn = V(1e9, 0, 1e9), mx = V(-1e9, -1e9, -1e9);
  for (let i = 0; i <= 24; i++) {
    const o = joints(ex, R2.at(ex, T * i / 24).pose);
    for (const k of ['head', 'S', 'hip', 'haN', 'haF', 'elN', 'elF', 'anN', 'anF', 'toN', 'toF', 'knN', 'knF']) { mn.min(o[k]); mx.max(o[k]); }
  }
  mx.y += 0.14; mn.y = 0;
  const pr = ex.props || {};
  if (pr.box) { const z0 = (pr.box[0] - 200) * U, z1 = z0 + pr.box[1] * U; mn.z = Math.min(mn.z, z0); mx.z = Math.max(mx.z, z1); }
  if (pr.rope) { mx.y = Math.max(mx.y, 2.3); }
  const c = V().addVectors(mn, mx).multiplyScalar(0.5), size = V().subVectors(mx, mn);
  const f = { c, size, front: ex.view === 'front' };
  frameCache.set(ex.id, f); return f;
}
function placeCamera(ex, aspect, yaw) {
  const f = framing(ex);
  const az = (f.front ? 24 : 60) * D2R + (yaw || 0), el = 0.3;
  const dir = V(Math.sin(az), el, Math.cos(az)).normalize();
  // yatay ve dikey kapsam
  const horiz = Math.abs(dir.z) * (f.size.x + 0.35) + Math.abs(dir.x) * (f.size.z + 0.35);
  const vert = f.size.y + 0.12;
  const vf = cam.fov * D2R / 2, hf = Math.atan(Math.tan(vf) * aspect);
  const dist = Math.max(vert / 2 / Math.tan(vf), horiz / 2 / Math.tan(hf)) * 1.02 + 0.25;
  const tgt = V().copy(f.c); tgt.y = f.size.y * 0.47;
  cam.aspect = aspect; cam.position.copy(tgt).addScaledVector(dir, dist); cam.lookAt(tgt); cam.updateProjectionMatrix();
  // ışık kameraya göre: önden-yandan-yukarıdan
  key.position.set(tgt.x + 1.8 * Math.sin(az + 0.9), 4.2, tgt.z + 1.8 * Math.cos(az + 0.9) + 0.4); key.target.position.copy(tgt);
  fill.position.set(tgt.x - 2.5 * Math.sin(az), 1.5, tgt.z - 2.5 * Math.cos(az)); fill.target.position.copy(tgt);
  tape.position.x = f.front ? f.c.x : 0; tape.position.z = f.front ? 0 : f.c.z; tape.rotation.z = f.front ? 0 : Math.PI / 2;
}

/* ---------- çiz ---------- */
const stillCache = new Map();
function render(ex, t, w, h, opt) {
  const st = opt.still != null ? { pose: ex.frames[opt.still].p, f: ex.frames[opt.still], i: opt.still, u: 1 } : R2.at(ex, t);
  const o = joints(ex, st.pose), sex = opt.sex === 'f' ? 'f' : 'm';
  FIG.m.root.visible = sex === 'm'; FIG.f.root.visible = sex === 'f';
  const glow = opt.still != null ? 0.75 : st.f.eff ? (0.55 + 0.45 * Math.sin(st.u * Math.PI)) : 0.1;
  pose(FIG[sex], o, ex, glow); props(ex, o);
  const bg = new Color(R2.SCENE[ex.cat] || R2.SCENE.alt);
  scene.background = bg; floorMat.color.copy(bg).multiplyScalar(0.9);
  scene.fog = new Fog(bg, 7, 16);
  placeCamera(ex, w / h, opt.yaw);
  renderer.setViewport(0, 0, w, h); renderer.setScissor(0, 0, w, h); renderer.setScissorTest(true);
  renderer.render(scene, cam);
  return st;
}
function draw(ctx, ex, t, cw, ch, opt) {
  opt = opt || {};
  if (!ok) return R2.draw(ctx, ex, t, cw, ch, opt);
  let w = cw, h = ch; const k = Math.min(1, MAXW / w, MAXH / h); w = Math.max(1, Math.round(w * k)); h = Math.max(1, Math.round(h * k));
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (opt.still != null) {
    const key2 = ex.id + '|' + opt.still + '|' + opt.sex + '|' + cw + 'x' + ch;
    let c = stillCache.get(key2);
    if (!c) { render(ex, 0, w, h, opt); c = document.createElement('canvas'); c.width = cw; c.height = ch; c.getContext('2d').drawImage(glCanvas, 0, MAXH - h, w, h, 0, 0, cw, ch); stillCache.set(key2, c); }
    ctx.drawImage(c, 0, 0);
    return { pose: ex.frames[opt.still].p, f: ex.frames[opt.still], i: opt.still, u: 1 };
  }
  const st = render(ex, t, w, h, opt);
  ctx.drawImage(glCanvas, 0, MAXH - h, w, h, 0, 0, cw, ch);
  return st;
}
window.RIG3 = { ok, draw };
