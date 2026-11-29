/* Eklemli figür animasyon motoru.
   Açı kuralı: 0 = aşağı, 90 = ileri (+x), 180 = yukarı, -90 = geri.
   Uzuvlar ya açıyla [üst, alt] ya da hedef noktayla {t:[x,y], b:±1} (ters kinematik) verilir. */
const RIG = (() => {
  const D2R = Math.PI / 180;
  const LEN = { torso: 60, neck: 8, head: 12.5, uArm: 33, fArm: 31, thigh: 46, shin: 44, foot: 15, shW: 17, hipW: 10 };
  const FLOOR = 250;
  const COL = { near: '#283044', far: '#8E97AB', torso: '#323B52', bg: '#EFE9DD', floor: '#CFC6B4', acc: '#E2572B',
    mat: '#BFD8CF', steel: '#3A3A3F', plate: '#15151A', band: '#1F9D74', rope: '#4B4F5C', skin: '#283044' };

  const vec = (a, l) => [l * Math.sin(a * D2R), l * Math.cos(a * D2R)];
  const add = (p, v) => [p[0] + v[0], p[1] + v[1]];
  const mix = (a, b, t) => a + (b - a) * t;

  function ik(R, T, l1, l2, b) {
    const dx = T[0] - R[0], dy = T[1] - R[1];
    const d = Math.hypot(dx, dy) || 0.001;
    const ux = dx / d, uy = dy / d;
    const dc = Math.max(Math.abs(l1 - l2) + 0.01, Math.min(l1 + l2 - 0.01, d));
    const proj = (l1 * l1 - l2 * l2 + dc * dc) / (2 * dc);
    const h = Math.sqrt(Math.max(0, l1 * l1 - proj * proj));
    return [[R[0] + ux * proj + uy * h * b, R[1] + uy * proj - ux * h * b], [R[0] + ux * dc, R[1] + uy * dc]];
  }
  function limb(root, spec, l1, l2, mir) {
    if (Array.isArray(spec)) {
      const s = mir ? -1 : 1;
      const J = [root[0] + s * l1 * Math.sin(spec[0] * D2R), root[1] + l1 * Math.cos(spec[0] * D2R)];
      const E = [J[0] + s * l2 * Math.sin(spec[1] * D2R), J[1] + l2 * Math.cos(spec[1] * D2R)];
      return [J, E, spec[1] * s];
    }
    const r = ik(root, spec.t, l1, l2, spec.b);
    const ang = Math.atan2(r[1][0] - r[0][0], r[1][1] - r[0][1]) / D2R;
    return [r[0], r[1], ang];
  }
  const mirrorSpec = (s, cx) => Array.isArray(s) ? s.slice() : { t: [2 * cx - s.t[0], s.t[1]], b: -s.b };

  /* Pozdan eklem noktalarını çöz */
  function solve(p, front) {
    const hip = p.hip;
    let dir;
    if (p.sh) { const dx = p.sh[0] - hip[0], dy = p.sh[1] - hip[1], d = Math.hypot(dx, dy) || 1; dir = [dx / d, dy / d]; }
    else { const v = vec(p.torso, 1); dir = v; }
    const S = [hip[0] + dir[0] * LEN.torso, hip[1] + dir[1] * LEN.torso];
    const hdir = p.hd != null ? vec(p.hd, 1) : dir;
    const head = [S[0] + hdir[0] * (LEN.neck + LEN.head), S[1] + hdir[1] * (LEN.neck + LEN.head)];
    const fr = [-dir[1], dir[0]]; // gövdenin "ön" yönü (yan görünüş) / sağ yönü (ön görünüş)
    let shN = S, shF = S, hipN = hip, hipF = hip;
    if (front) {
      shN = [S[0] + fr[0] * LEN.shW, S[1] + fr[1] * LEN.shW]; shF = [S[0] - fr[0] * LEN.shW, S[1] - fr[1] * LEN.shW];
      hipN = [hip[0] + fr[0] * LEN.hipW, hip[1] + fr[1] * LEN.hipW]; hipF = [hip[0] - fr[0] * LEN.hipW, hip[1] - fr[1] * LEN.hipW];
    }
    const aN = p.aN || [4, 8], lN = p.lN || [2, -2];
    const aF = p.aF || (front ? mirrorSpec(aN, hip[0]) : aN);
    const lF = p.lF || (front ? mirrorSpec(lN, hip[0]) : lN);
    const [elN, haN, faN] = limb(shN, aN, LEN.uArm, LEN.fArm, false);
    const [elF, haF, faF] = limb(shF, aF, LEN.uArm, LEN.fArm, front);
    const [knN, anN, sN] = limb(hipN, lN, LEN.thigh, LEN.shin, false);
    const [knF, anF, sF] = limb(hipF, lF, LEN.thigh, LEN.shin, front);
    const footA = (spec, f, shinAng) => f != null ? f : (Array.isArray(spec) ? shinAng + 90 : 90);
    let toeN, toeF;
    if (front) { toeN = [anN[0] + 7, anN[1] + 5]; toeF = [anF[0] - 7, anF[1] + 5]; }
    else { toeN = add(anN, vec(footA(lN, p.fN, sN), LEN.foot)); toeF = add(anF, vec(footA(lF, p.fF != null ? p.fF : p.fN, sF), LEN.foot)); }
    return { hip, S, head, dir, fr, hdir, shN, shF, hipN, hipF, elN, haN, elF, haF, knN, anN, knF, anF, toeN, toeF, faN, faF, rope: p.rope };
  }

  /* Poz ara değerleme */
  function lerpVal(a, b, t) {
    if (a == null) return b; if (b == null) return a;
    if (typeof a === 'number') return mix(a, b, t);
    if (Array.isArray(a)) return Array.isArray(b) ? a.map((v, i) => mix(v, b[i], t)) : a;
    if (a.t) return b.t ? { t: [mix(a.t[0], b.t[0], t), mix(a.t[1], b.t[1], t)], b: a.b } : a;
    return a;
  }
  function lerpPose(a, b, t) {
    const o = {};
    for (const k of ['hip', 'torso', 'sh', 'hd', 'aN', 'aF', 'lN', 'lF', 'fN', 'fF', 'rope']) {
      const v = lerpVal(a[k], b[k], t); if (v != null) o[k] = v;
    }
    return o;
  }
  const ease = { io: t => 0.5 - 0.5 * Math.cos(Math.PI * t), lin: t => t, out: t => 1 - (1 - t) * (1 - t), in: t => t * t };

  const total = ex => ex.frames.reduce((s, f) => s + f.d, 0);
  /* t saniyesindeki poz + o anki evre */
  function at(ex, t) {
    const fr = ex.frames, T = total(ex);
    let tt = ((t + fr[0].d) % T + T) % T, i = 0;
    while (tt >= fr[i].d && i < fr.length - 1) { tt -= fr[i].d; i++; }
    const prev = fr[(i - 1 + fr.length) % fr.length];
    const u = fr[i].d > 0 ? Math.min(1, tt / fr[i].d) : 1;
    return { pose: lerpPose(prev.p, fr[i].p, (ease[fr[i].e] || ease.io)(u)), i, u, f: fr[i] };
  }

  /* ---- çizim ---- */
  const PAL = {
    m: { skin: '#F4BC93', skinF: '#D89C74', shirt: '#3D6BFF', shirtF: '#2A4FCB', pants: '#232A4D', pantsF: '#171C36', shoe: '#FF5A3C', shoeF: '#D2432A', hair: '#3B2A20', tights: false },
    f: { skin: '#F7C6A5', skinF: '#DBA683', shirt: '#FF4D8D', shirtF: '#D4366F', pants: '#4B2FA8', pantsF: '#37207F', shoe: '#12B5A0', shoeF: '#0C8E7D', hair: '#6B3A1E', tights: true }
  };
  const SCENE = {
    alt: ['#FFF3E4', '#FFD2C2', '#F6B49E', '#FFE2A6'], ust: ['#EAF2FF', '#C9DBFF', '#A5BFF6', '#F1E1FF'],
    core: ['#E6FCF5', '#BDEFE0', '#8FDBC6', '#FFF4BD'], kardiyo: ['#FFF8DC', '#FFDF9E', '#F6C163', '#FFD0C0'],
    esneme: ['#F5EDFF', '#DBC9FF', '#BBA3F1', '#FFE1EE']
  };
  const HL = '#FFE14A', HLS = '#FF8A00';
  const mixP = (a, b, f) => [mix(a[0], b[0], f), mix(a[1], b[1], f)];
  function seg(c, a, b, w, col, halo) {
    if (halo !== false) { c.strokeStyle = 'rgba(255,255,255,0.92)'; c.lineWidth = w + 3.2; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
    c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
  }
  function dot(c, p, r, col) { c.fillStyle = col; c.beginPath(); c.arc(p[0], p[1], r, 0, 7); c.fill(); }
  function glowDot(c, p, r, al) { c.globalAlpha = al; c.fillStyle = HL; c.strokeStyle = HLS; c.lineWidth = 1.3; c.beginPath(); c.arc(p[0], p[1], r, 0, 7); c.fill(); c.stroke(); c.globalAlpha = 1; }
  function patch(c, a, b, side, wid, len, alpha, front) {
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
    const off = front ? 0 : side * wid * 0.4;
    const cx = (a[0] + b[0]) / 2 + uy * off, cy = (a[1] + b[1]) / 2 - ux * off;
    c.save(); c.translate(cx, cy); c.rotate(Math.atan2(dy, dx)); c.globalAlpha = alpha; c.fillStyle = HL; c.strokeStyle = HLS; c.lineWidth = 1.3;
    c.beginPath(); c.ellipse(0, 0, d * len / 2, front ? wid * 0.36 : wid * 0.3, 0, 0, 7); c.fill(); c.stroke(); c.restore();
  }
  function rr(c, x, y, w, h, r) {
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function dumbbell(c, p, ang, far) {
    c.save(); c.translate(p[0], p[1]); c.rotate(ang * D2R);
    c.fillStyle = 'rgba(255,255,255,0.9)'; rr(c, -15, -9, 30, 18, 4); c.fill();
    c.fillStyle = far ? '#9AA2BD' : '#C5CBDD'; c.fillRect(-9, -2.2, 18, 4.4);
    c.fillStyle = far ? '#4C4690' : '#6C4DF5';
    rr(c, -13.5, -7.5, 6.5, 15, 2.2); c.fill(); rr(c, 7, -7.5, 6.5, 15, 2.2); c.fill();
    c.restore();
  }
  const dbAngle = (rot, fa) => rot === 'v' ? 90 : rot === 'arm' ? -fa : 0;

  function drawFigure(c, ex, J, glow, P) {
    const front = ex.view === 'front', pr = ex.props || {}, mus = ex.mus || [];
    const has = m => mus.indexOf(m) >= 0;
    const W = { th: 15, sh: 12, ua: 11, fa: 9.5, to: 25 };
    const al = 0.5 + 0.5 * glow;
    const leg = (hipP, kn, an, toe, far) => {
      const sk = far ? P.skinF : P.skin, pa = far ? P.pantsF : P.pants;
      seg(c, hipP, kn, W.th, P.tights ? pa : sk); seg(c, kn, an, W.sh, P.tights ? pa : sk);
      if (!P.tights) seg(c, hipP, mixP(hipP, kn, 0.56), W.th + 1.5, pa, false);
      seg(c, an, toe, 9, far ? P.shoeF : P.shoe); dot(c, an, 5.2, far ? P.shoeF : P.shoe);
      if (has('quads')) patch(c, hipP, kn, 1, W.th, 0.72, al, front);
      if (has('hams')) patch(c, hipP, kn, -1, W.th, 0.72, al, front);
      if (has('calves')) patch(c, kn, an, -1, W.sh, 0.66, al, front);
    };
    const arm = (sh, el, ha, far, fa) => {
      const sk = far ? P.skinF : P.skin;
      seg(c, sh, el, W.ua, sk); seg(c, el, ha, W.fa, sk); dot(c, ha, 5.4, sk);
      seg(c, sh, mixP(sh, el, 0.5), W.ua + 1.6, far ? P.shirtF : P.shirt, false);
      if (has('biceps')) patch(c, sh, el, 1, W.ua, 0.7, al, front);
      if (has('triceps')) patch(c, sh, el, -1, W.ua, 0.7, al, front);
      if (has('shoulders')) glowDot(c, sh, 6.5, al);
      if (pr.db === 'both' || (pr.db === 'near' && !far)) dumbbell(c, ha, dbAngle(pr.dbRot, fa), far);
    };
    const bandLines = () => {
      if (!pr.band) return;
      const ref = r => Array.isArray(r) ? r : r === 'footN' ? [(J.anN[0] + J.toeN[0]) / 2, FLOOR - 1] : r === 'soleN' ? [(J.anN[0] + J.toeN[0]) / 2, (J.anN[1] + J.toeN[1]) / 2] : J[r];
      for (const b of pr.band) {
        for (const st of [['rgba(255,255,255,0.9)', 6], ['#19B36B', 3.6]]) { c.strokeStyle = st[0]; c.lineWidth = st[1]; c.beginPath(); b.forEach((r, i) => { const q = ref(r); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }); c.stroke(); }
      }
    };
    const ropeArc = (back) => {
      if (!pr.rope || J.rope == null) return;
      const th = ((J.rope % 360) + 360) % 360, isBack = th > 180;
      if (isBack !== back) return;
      const cx = (J.haN[0] + J.haF[0]) / 2, cy = (J.haN[1] + J.haF[1]) / 2, rx = Math.abs(J.haN[0] - J.haF[0]) / 2 + 4;
      const ry = -Math.cos(th * D2R) * 112;
      c.strokeStyle = back ? 'rgba(108,77,245,0.45)' : '#6C4DF5'; c.lineWidth = 3; c.beginPath();
      c.ellipse(cx, cy, rx, Math.max(1.5, Math.abs(ry)), 0, ry < 0 ? Math.PI : 0, ry < 0 ? 2 * Math.PI : Math.PI); c.stroke();
    };
    const torso = () => {
      if (front) {
        const fr = J.fr, a = LEN.shW + 5, b = LEN.hipW + 7;
        const P4 = [[J.S[0] - fr[0] * a, J.S[1] - fr[1] * a], [J.S[0] + fr[0] * a, J.S[1] + fr[1] * a], [J.hip[0] + fr[0] * b, J.hip[1] + fr[1] * b + 4], [J.hip[0] - fr[0] * b, J.hip[1] - fr[1] * b + 4]];
        const path = () => { c.beginPath(); P4.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); };
        c.lineJoin = 'round'; path(); c.strokeStyle = 'rgba(255,255,255,0.92)'; c.lineWidth = 13.2; c.stroke(); c.strokeStyle = P.shirt; c.lineWidth = 10; c.stroke(); c.fillStyle = P.shirt; c.fill();
        seg(c, [J.hip[0] - fr[0] * b, J.hip[1] + 3], [J.hip[0] + fr[0] * b, J.hip[1] + 3], 12, P.pants, false);
        const up = mixP(J.hip, J.S, 0.55), mid = mixP(J.hip, J.S, 0.2);
        if (has('chest') || has('back')) patch(c, [up[0] - 15, up[1] - 8], [up[0] + 15, up[1] - 8], 0, 44, 1, al, true);
        if (has('abs')) patch(c, mid, up, 0, 46, 0.9, al, true);
        if (has('glutes')) patch(c, [J.hip[0] - 13, J.hip[1] + 3], [J.hip[0] + 13, J.hip[1] + 3], 0, 28, 1, al, true);
      } else {
        seg(c, J.hip, J.S, W.to, P.shirt);
        seg(c, J.hip, mixP(J.hip, J.S, 0.1), W.to, P.pants, false);
        const q = f => mixP(J.hip, J.S, f);
        if (has('chest')) patch(c, q(0.52), q(0.95), -1, 26, 1, al);
        if (has('abs')) patch(c, q(0.12), q(0.52), -1, 26, 1, al);
        if (has('back')) patch(c, q(0.45), q(0.95), 1, 26, 1, al);
        if (has('lowback')) patch(c, q(0.1), q(0.44), 1, 26, 1, al);
        if (has('glutes')) glowDot(c, [J.hip[0] - J.fr[0] * 6, J.hip[1] - J.fr[1] * 6], 9, al);
      }
    };
    const headDraw = () => {
      const h = J.head, hd = J.hdir, fr = J.fr, R = LEN.head;
      seg(c, J.S, h, 8.5, P.skin);
      dot(c, h, R + 2.4, 'rgba(255,255,255,0.92)');
      if (front) {
        if (P.tights) { dot(c, [h[0] - 9, h[1] + 7], 6.5, P.hair); dot(c, [h[0] + 9, h[1] + 7], 6.5, P.hair); }
        dot(c, h, R + 0.8, P.hair); dot(c, [h[0], h[1] + 2.6], R - 2, P.skin);
      } else {
        if (P.tights) { const pt = [h[0] - fr[0] * (R + 3) + hd[0] * 2, h[1] - fr[1] * (R + 3) + hd[1] * 2 + 4]; seg(c, [h[0] - fr[0] * R, h[1] - fr[1] * R], pt, 7, P.hair, false); dot(c, pt, 4.6, P.hair); }
        dot(c, h, R + 0.8, P.hair);
        dot(c, [h[0] + fr[0] * 3 - hd[0] * 2.4, h[1] + fr[1] * 3 - hd[1] * 2.4], R - 2.4, P.skin);
        dot(c, [h[0] + fr[0] * (R - 0.5) - hd[0] * 2.5, h[1] + fr[1] * (R - 0.5) - hd[1] * 2.5], 2.6, P.skin);
      }
    };
    c.lineCap = 'round'; c.lineJoin = 'round';
    ropeArc(true);
    if (front) {
      leg(J.hipF, J.knF, J.anF, J.toeF, false); leg(J.hipN, J.knN, J.anN, J.toeN, false);
      torso(); headDraw(); bandLines();
      arm(J.shF, J.elF, J.haF, false, J.faF); arm(J.shN, J.elN, J.haN, false, J.faN);
    } else {
      arm(J.shF, J.elF, J.haF, true, J.faF);
      leg(J.hipF, J.knF, J.anF, J.toeF, true);
      torso(); headDraw(); bandLines();
      leg(J.hipN, J.knN, J.anN, J.toeN, false);
      arm(J.shN, J.elN, J.haN, false, J.faN);
    }
    if (pr.db === 'one') { const m = [(J.haN[0] + J.haF[0]) / 2, (J.haN[1] + J.haF[1]) / 2]; dumbbell(c, m, dbAngle(pr.dbRot || 'v', 0), false); }
    ropeArc(false);
  }

  const traceCache = {};
  function tracePts(ex) {
    if (!ex.trace) return null;
    if (traceCache[ex.id]) return traceCache[ex.id];
    const T = total(ex), pts = [], n = 44, front = ex.view === 'front';
    for (let k = 0; k <= n; k++) pts.push(solve(at(ex, T * k / n).pose, front)[ex.trace]);
    return traceCache[ex.id] = pts;
  }

  /* Ana çizim. cw/ch: canvas piksel boyutu. opt.sex: 'm' | 'f' */
  function draw(c, ex, t, cw, ch, opt) {
    opt = opt || {};
    const cam = ex.cam || [52, 42, 300], sc = cw / cam[2], SC = SCENE[ex.cat] || SCENE.alt, P = PAL[opt.sex === 'f' ? 'f' : 'm'];
    c.setTransform(1, 0, 0, 1, 0, 0);
    const g = c.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, SC[0]); g.addColorStop(1, SC[1]);
    c.fillStyle = g; c.fillRect(0, 0, cw, ch);
    c.globalAlpha = 0.75; dot(c, [cw * 0.74, ch * 0.34], ch * 0.27, SC[3]); c.globalAlpha = 0.5; dot(c, [cw * 0.16, ch * 0.2], ch * 0.11, '#FFFFFF'); c.globalAlpha = 1;
    c.setTransform(sc, 0, 0, sc, -cam[0] * sc, -cam[1] * sc);
    c.fillStyle = SC[2]; c.fillRect(cam[0], FLOOR, cam[2], 400);
    c.fillStyle = 'rgba(255,255,255,0.45)'; c.fillRect(cam[0], FLOOR, cam[2], 2.2);
    const pr = ex.props || {};
    if (pr.mat) { c.fillStyle = ex.cat === 'esneme' ? '#FF7AA8' : '#6C4DF5'; rr(c, pr.mat[0], FLOOR - 3.5, pr.mat[1], 7, 3.5); c.fill(); c.fillStyle = 'rgba(255,255,255,0.35)'; rr(c, pr.mat[0] + 3, FLOOR - 2.6, pr.mat[1] - 6, 1.8, 0.9); c.fill(); }
    const st = opt.still != null ? { pose: ex.frames[opt.still].p, f: ex.frames[opt.still], i: opt.still, u: 1 } : at(ex, t);
    const J = solve(st.pose, ex.view === 'front');
    c.fillStyle = 'rgba(35,42,77,0.16)'; const mx = (J.hip[0] + J.S[0]) / 2;
    c.beginPath(); c.ellipse(mx, FLOOR + 5.5, 48, 4.6, 0, 0, 7); c.fill();
    if (!opt.noTrace) {
      const tp = tracePts(ex);
      if (tp) { c.strokeStyle = 'rgba(35,42,77,0.38)'; c.lineWidth = 2.2; c.lineCap = 'round'; c.setLineDash([0.1, 6.5]); c.beginPath(); tp.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.stroke(); c.setLineDash([]); }
    }
    const glow = st.f.eff ? (0.55 + 0.45 * Math.sin(st.u * Math.PI)) : 0.12;
    drawFigure(c, ex, J, opt.still != null ? 0.9 : glow, P);
    c.setTransform(1, 0, 0, 1, 0, 0);
    return st;
  }
  return { draw, total, at, solve, LEN, FLOOR, PAL, SCENE };
})();
if (typeof module !== 'undefined') module.exports = RIG;
