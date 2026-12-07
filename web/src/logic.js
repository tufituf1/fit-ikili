/* Hesaplar, antrenman programı ve beslenme planı üretimi (tamamen çevrimdışı). */
const LOGIC = (() => {
  /* ---------- tarih yardımcıları ---------- */
  const pad = n => (n < 10 ? '0' : '') + n;
  const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const today = () => iso(new Date());
  const parse = s => { const a = s.split('-'); return new Date(+a[0], +a[1] - 1, +a[2]); };
  const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
  const dow = s => (parse(s).getDay() + 6) % 7;           // 0 = Pazartesi
  const monday = s => addDays(s, -dow(s));
  const daysBetween = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
  const DAYS = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];
  const DAYS_S = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
  const MONTHS = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
  const fmtDate = s => { const d = parse(s); return d.getDate() + ' ' + MONTHS[d.getMonth()]; };

  function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const shuffle = (arr, r) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* ---------- vücut hesapları ---------- */
  const JOB = { masa: 1.2, ayakta: 1.35, fiziksel: 1.5 };
  const PACE = { yavas: 0.25, dengeli: 0.5, hizli: 0.75, cokhizli: 1.0, azami: 3 };   // azami: güvenli alt sınırın izin verdiği kadar
  const WALK_K = 0.05;   // tempolu yürüyüşün net harcaması, kcal / kg / dk
  const lastWeight = p => p.weights.length ? p.weights[p.weights.length - 1].kg : p.startWeight;
  const age = p => new Date().getFullYear() - p.birth;
  const bmi = (kg, cm) => kg / Math.pow(cm / 100, 2);
  function bmiLabel(b) { return b < 18.5 ? 'Zayıf' : b < 25 ? 'Normal' : b < 30 ? 'Fazla kilolu' : b < 35 ? 'Obez (1. derece)' : 'Obez (2+)'; }
  function targets(p) {
    const w = lastWeight(p), a = age(p);
    const bmr = 10 * w + 6.25 * p.height - 5 * a + (p.sex === 'm' ? 5 : -161);
    const mins = p.week.reduce((s, d) => s + (d.on ? d.min : 0), 0);
    const exDay = mins * 0.075 * w / 7;                       // karma antrenman ≈ 4.5 MET net
    const walkDay = (p.walk || 0) * WALK_K * w;
    const tdee = bmr * (JOB[p.job] || 1.2) + exDay + walkDay;
    const losing = p.target < w - 0.3;
    const fast = p.pace === 'cokhizli' || p.pace === 'azami';
    const want = losing ? (PACE[p.pace] || 0.5) * 7700 / 7 : 0;
    const floor = p.sex === 'm' ? 1500 : 1200;
    let deficit = Math.min(want, tdee * (fast ? 0.4 : p.pace === 'hizli' ? 0.32 : 0.25));
    let kcal = Math.round((tdee - deficit + (p.calAdj || 0)) / 10) * 10;
    let floored = false;
    if (kcal < floor) { kcal = floor; floored = true; }
    const realDef = Math.max(0, tdee - kcal);
    const baseKcal = kcal, cheatDay = p.cheat ? Math.max(0, Math.round(Math.min(kcal * p.cheat, kcal - floor) / 10) * 10) : 0;
    kcal -= cheatDay;
    const rate = realDef * 7 / 7700;                           // kg/hafta
    const ref = Math.min(w, 27 * Math.pow(p.height / 100, 2));
    const protein = Math.round((fast ? 2.0 : 1.6) * ref);
    const fat = Math.round(Math.max(0.8 * ref, kcal * 0.25 / 9));
    const carb = Math.max(50, Math.round((kcal - protein * 4 - fat * 9) / 4));
    const weeks = losing && rate > 0.05 ? (w - p.target) / rate : 0;
    const wantRate = losing ? (p.pace === 'azami' ? null : PACE[p.pace] || 0.5) : 0;
    return { w, bmr: Math.round(bmr), tdee: Math.round(tdee), kcal, baseKcal, cheatWeek: cheatDay * 7, protein, fat, carb, rate, weeks, floored, losing, fast, wantRate, walkKcal: Math.round(walkDay), short: losing && (p.pace === 'azami' || rate < wantRate - 0.07),
      water: Math.round(w * 33 / 250), bmi: bmi(w, p.height), eta: weeks ? addDays(today(), Math.round(weeks * 7)) : null };
  }
  /* ABD Donanması formülü ile yağ oranı tahmini (cm) */
  function bodyFat(p, m) {
    if (!m || !m.bel || !m.boyun) return null;
    const lg = Math.log10;
    let v;
    if (p.sex === 'm') { if (m.bel - m.boyun <= 0) return null; v = 495 / (1.0324 - 0.19077 * lg(m.bel - m.boyun) + 0.15456 * lg(p.height)) - 450; }
    else { if (!m.kalca || m.bel + m.kalca - m.boyun <= 0) return null; v = 495 / (1.29579 - 0.35004 * lg(m.bel + m.kalca - m.boyun) + 0.221 * lg(p.height)) - 450; }
    return v > 2 && v < 65 ? v : null;
  }
  /* Son haftalardaki gerçek kilo değişim hızı (kg/hafta, negatif = veriyor) */
  function trend(p, days) {
    const from = addDays(today(), -(days || 21));
    const pts = p.weights.filter(x => x.d >= from);
    if (pts.length < 3 || daysBetween(pts[0].d, pts[pts.length - 1].d) < 10) return null;
    const xs = pts.map(x => daysBetween(pts[0].d, x.d)), ys = pts.map(x => x.kg);
    const n = xs.length, mx = xs.reduce((a, b) => a + b) / n, my = ys.reduce((a, b) => a + b) / n;
    let num = 0, den = 0; xs.forEach((x, i) => { num += (x - mx) * (ys[i] - my); den += (x - mx) * (x - mx); });
    return den ? num / den * 7 : null;
  }
  /* Gidişata göre kalori ayarı önerisi */
  function advice(p) {
    const t = targets(p), tr = trend(p);
    if (tr == null || !t.losing) return null;
    if (p.adjDate && daysBetween(p.adjDate, today()) < 14) return null;
    const loss = -tr, floor = p.sex === 'm' ? 1500 : 1200;
    if (loss < t.rate * 0.4 && t.kcal - 100 >= floor) return { delta: -100, loss, msg: 'Son 3 haftada haftalık ' + loss.toFixed(2).replace('.', ',') + ' kg verdin; hedef ' + t.rate.toFixed(2).replace('.', ',') + ' kg. Günlük kaloriyi 100 kcal azaltmayı öneririm.' };
    if (loss > (t.fast ? Math.max(1.3, t.w * 0.014) : Math.max(1.0, t.w * 0.011))) return { delta: 100, loss, msg: 'Haftada ' + loss.toFixed(2).replace('.', ',') + ' kg ile hızlı gidiyorsun. Kas kaybını önlemek için günlük kaloriyi 100 kcal artırmayı öneririm.' };
    return null;
  }

  /* ---------- antrenman programı ----------
     4 haftalık bloklar: Temel → Yükleme → Zirve → Toparlanma.
     Ana hareketler blok boyunca sabit kalır (ilerleme ölçülebilsin diye), her blokta değişir;
     yardımcı hareketler her hafta döner. Her hareketin kendi ilerleme merdiveni vardır. */
  const PHASES = [
    { n: 'Temel', d: 'Bloğun ilk haftası. Hareketleri oturt; her seti 2-3 tekrar daha yapabilecekmiş gibi bitir.' },
    { n: 'Yükleme', d: 'Ana hareketlere bir set eklendi. Son tekrarlar zorlamalı, ama form bozulmamalı.' },
    { n: 'Zirve', d: 'Bloğun en zor haftası: ana hareketlerde ekstra set, daha kısa dinlenme ve sonda bitiriş.' },
    { n: 'Toparlanma', d: 'Hafif hafta: daha az set, daha hafif tekrar. Atlama; vücut bu hafta toparlanıp bir sonraki bloğa güçlü başlar.' }
  ];
  const PAT = {
    SQ: ['goblet', 'sumo', 'splitsquat', 'bandsquat', 'sidelunge'], HINGE: ['rdl', 'hipthrust', 'sldl', 'swing', 'bridge'], LUNGE: ['lunge', 'splitsquat', 'sidelunge'],
    PUSH: ['PUSH', 'floorpress', 'PIKE'], PULL: ['row', 'onearmrow', 'bandrow', 'pullover'], VPUSH: ['ohp', 'lateral', 'frontraise'],
    ARMS: ['curl', 'kickback', 'hammer', 'ohext', 'benchdip'], GLUTE: ['donkey', 'bridge', 'hipthrust'], CALF: ['calf'],
    CORE: ['plank', 'deadbug', 'crunch', 'sideplank', 'legraise', 'bicycle', 'birddog', 'hollow', 'revcrunch', 'superman', 'flutter']
  };
  // [desen, ana hareket mi, kaydırma]
  const TYPES = {
    fullA: { title: 'Tüm Vücut A', focus: 'Squat, itiş, çekiş', slots: [['SQ', 1], ['PUSH', 1], ['PULL', 1], ['HINGE', 0], ['CORE', 0], ['VPUSH', 0], ['CORE', 0, 3], ['CALF', 0]] },
    fullB: { title: 'Tüm Vücut B', focus: 'Kalça, omuz, sırt', slots: [['HINGE', 1], ['VPUSH', 1], ['PULL', 1, 1], ['LUNGE', 0], ['CORE', 0, 1], ['PUSH', 0, 1], ['ARMS', 0], ['CORE', 0, 4]] },
    upper: { title: 'Üst Vücut', focus: 'Göğüs, sırt, omuz, kol', slots: [['PUSH', 1], ['PULL', 1], ['VPUSH', 1], ['PULL', 0, 1], ['VPUSH', 0, 1], ['ARMS', 0], ['ARMS', 0, 1], ['PUSH', 0, 1]] },
    lower: { title: 'Alt Vücut', focus: 'Bacak, kalça, karın', slots: [['SQ', 1], ['HINGE', 1], ['LUNGE', 1], ['GLUTE', 0], ['CORE', 0, 2], ['HINGE', 0, 2], ['CALF', 0], ['CORE', 0, 6]] },
    hiit: { title: 'HIIT + Karın', focus: 'Yağ yakımı, kondisyon', circuit: true, pool: ['rope', 'climber', 'thruster', 'SQJ', 'jack', 'bicycle', 'BURP', 'skater', 'swing', 'highknee', 'JL', 'crunch', 'buttkick', 'plank'] },
    cardio: { title: 'İp + Core', focus: 'Kardiyo ve bel sağlığı', circuit: true, pool: ['rope', 'birddog', 'rope', 'sideplank', 'buttkick', 'superman', 'rope', 'deadbug', 'jack', 'hollow', 'rope', 'flutter', 'highknee', 'plank'] }
  };
  const SPLIT = { 1: ['fullA'], 2: ['fullA', 'fullB'], 3: ['fullA', 'hiit', 'fullB'], 4: ['upper', 'lower', 'hiit', 'fullA'],
    5: ['upper', 'lower', 'hiit', 'fullB', 'cardio'], 6: ['upper', 'lower', 'hiit', 'upper', 'lower', 'cardio'], 7: ['upper', 'lower', 'hiit', 'upper', 'lower', 'cardio', 'cardio'] };
  const LV = { baslangic: 0, orta: 1, ileri: 2 };
  /* Aynı kas grubunu çalıştıran alternatifler */
  const ALT = { goblet: ['squat', 'bandsquat', 'sumo', 'bridge'], squat: ['goblet', 'bandsquat', 'sumo', 'bridge'], bandsquat: ['goblet', 'squat', 'sumo'], sumo: ['goblet', 'squat', 'bridge'],
    rdl: ['bridge', 'superman', 'birddog'], lunge: ['bridge', 'squat', 'sumo', 'goblet'], bridge: ['rdl', 'sumo', 'superman'], calf: ['highknee', 'squat'],
    pushup: ['kneepush', 'floorpress'], kneepush: ['floorpress', 'pushup'], floorpress: ['kneepush', 'pushup'], ohp: ['lateral', 'thruster'], lateral: ['ohp'],
    row: ['bandrow', 'superman'], bandrow: ['row', 'superman'], curl: ['bandrow', 'row'], kickback: ['kneepush', 'floorpress', 'pushup'],
    plank: ['deadbug', 'birddog', 'crunch'], crunch: ['deadbug', 'legraise', 'plank'], deadbug: ['birddog', 'crunch', 'plank'], legraise: ['crunch', 'deadbug', 'plank'], birddog: ['superman', 'deadbug'], superman: ['birddog', 'bridge'],
    splitsquat: ['lunge', 'goblet', 'sidelunge'], sidelunge: ['lunge', 'sumo', 'goblet'], sldl: ['rdl', 'bridge', 'hipthrust'], hipthrust: ['bridge', 'rdl', 'donkey'], swing: ['rdl', 'hipthrust', 'squatjump'], donkey: ['bridge', 'hipthrust', 'birddog'],
    hammer: ['curl', 'row'], ohext: ['kickback', 'benchdip'], frontraise: ['ohp', 'lateral'], pikepush: ['ohp', 'pushup', 'kneepush'], pullover: ['row', 'bandrow', 'onearmrow'], onearmrow: ['row', 'bandrow'], benchdip: ['kickback', 'ohext', 'kneepush'],
    sideplank: ['plank', 'bicycle', 'deadbug'], bicycle: ['crunch', 'deadbug', 'sideplank'], hollow: ['plank', 'deadbug', 'legraise'], flutter: ['legraise', 'revcrunch', 'deadbug'], revcrunch: ['legraise', 'crunch', 'flutter'],
    squatjump: ['squat', 'jack', 'skater'], skater: ['jack', 'squatjump', 'highknee'], buttkick: ['highknee', 'jack', 'rope'], jumplunge: ['lunge', 'squatjump', 'skater'],
    rope: ['jack', 'highknee'], jack: ['highknee', 'rope'], highknee: ['jack', 'rope'], climber: ['highknee', 'jack', 'plank'], burpee: ['thruster', 'squat', 'jack'], thruster: ['squat', 'goblet', 'jack'] };
  const alternatives = id => (ALT[id] || []).filter(x => EX.get(x));
  function schedule(p) {
    const on = p.week.map((d, i) => d.on ? i : -1).filter(i => i >= 0);
    const types = SPLIT[Math.min(7, on.length)] || [];
    const out = Array(7).fill(null);
    on.forEach((d, k) => out[d] = types[k]);
    return out;
  }
  const weekNo = (p, d) => Math.max(0, Math.floor(daysBetween(monday(p.startDate || today()), monday(d || today())) / 7));
  const cycle = (p, d) => { const wk = weekNo(p, d); return { wk, block: Math.floor(wk / 4), ph: wk % 4 }; };
  function loadFor(ex, p) {
    if (!ex.load) return null;
    const kg = ex.load[(p.sex === 'm' ? 0 : 3) + LV[p.level]];
    return kg ? { kg, n: ex.dbn || 2, txt: (ex.dbn === 1 ? '1 × ' : '2 × ') + kg + ' kg' } : null;
  }

  /* Isınma: önce nabız, sonra o günün eklemleri. Soğuma: o gün çalışan kaslar. Haftadan haftaya iki sürüm dönüşümlü. */
  const W = (id, sec, note) => ({ id, sec, note });
  const WARM = {
    fullA: [[W('highknee', 40, 'Yavaş tempo'), W('armcircle', 30), W('goodmorning', 30), W('squatreach', 40)], [W('jack', 40, 'Hafif tempo'), W('inchworm', 45), W('legswing', 30, 'Her bacak 15 sn'), W('squat', 30, 'Yarım menzil, yavaş')]],
    fullB: [[W('jack', 40, 'Hafif tempo'), W('legswing', 30, 'Her bacak 15 sn'), W('goodmorning', 30), W('armcircle', 30)], [W('buttkick', 40, 'Yavaş tempo'), W('inchworm', 45), W('squatreach', 40)]],
    upper: [[W('jack', 40, 'Hafif tempo'), W('armcircle', 40), W('inchworm', 45)], [W('highknee', 40, 'Yavaş tempo'), W('armcircle', 40), W('kneepush', 30, 'Yavaş, 6-8 tekrar')]],
    lower: [[W('highknee', 40, 'Yavaş tempo'), W('legswing', 40, 'Her bacak 20 sn'), W('goodmorning', 30), W('squat', 40, 'Yarım menzil, yavaş')], [W('buttkick', 40, 'Yavaş tempo'), W('squatreach', 40), W('legswing', 40, 'Her bacak 20 sn'), W('bridge', 30, 'Yavaş')]],
    hiit: [[W('jack', 45, 'Hafif tempo'), W('buttkick', 40), W('inchworm', 45), W('squatreach', 40)], [W('highknee', 45, 'Orta tempo'), W('armcircle', 30), W('legswing', 30, 'Her bacak 15 sn'), W('squat', 40)]],
    cardio: [[W('highknee', 40, 'Yavaş tempo'), W('armcircle', 30), W('legswing', 30, 'Her bacak 15 sn')], [W('jack', 40, 'Hafif tempo'), W('goodmorning', 30), W('inchworm', 45)]]
  };
  const COOL = {
    fullA: [[W('quadstretch', 40, 'Her taraf 20 sn'), W('hamstretch', 40, 'Her taraf 20 sn'), W('chestopen', 30), W('child', 40)], [W('downdog', 40), W('hipflex', 40, 'Her taraf 20 sn'), W('shoulderstretch', 40, 'Her taraf 20 sn'), W('child', 30)]],
    fullB: [[W('hamstretch', 40, 'Her taraf 20 sn'), W('shoulderstretch', 40, 'Her taraf 20 sn'), W('butterfly', 40), W('child', 30)], [W('fold', 30), W('tricepstretch', 40, 'Her taraf 20 sn'), W('hipflex', 40, 'Her taraf 20 sn'), W('cobra', 25)]],
    upper: [[W('chestopen', 30), W('shoulderstretch', 40, 'Her taraf 20 sn'), W('tricepstretch', 40, 'Her taraf 20 sn'), W('child', 40)], [W('downdog', 40), W('chestopen', 30), W('shoulderstretch', 40, 'Her taraf 20 sn'), W('cobra', 25)]],
    lower: [[W('quadstretch', 40, 'Her taraf 20 sn'), W('hamstretch', 40, 'Her taraf 20 sn'), W('butterfly', 40), W('hipflex', 40, 'Her taraf 20 sn')], [W('fold', 30), W('hipflex', 40, 'Her taraf 20 sn'), W('quadstretch', 40, 'Her taraf 20 sn'), W('child', 40)]],
    hiit: [[W('downdog', 40), W('quadstretch', 40, 'Her taraf 20 sn'), W('hamstretch', 40, 'Her taraf 20 sn'), W('child', 30)], [W('fold', 30), W('hipflex', 40, 'Her taraf 20 sn'), W('cobra', 25), W('child', 40)]],
    cardio: [[W('fold', 30), W('quadstretch', 40, 'Her taraf 20 sn'), W('cobra', 25), W('child', 40)], [W('downdog', 40), W('hamstretch', 40, 'Her taraf 20 sn'), W('butterfly', 40), W('child', 30)]]
  };

  /* İlerleme merdiveni: önce tekrar artar, sonra bir üst dambıl; en ağır dambılda
     tekrar 15'e çıkar, ardından yavaş iniş ve altta bekleme ile zorlaşır. */
  const DB = [2, 5, 10];
  const TEMPO = ['', '3 sn yavaş iniş', 'Yavaş iniş, altta 1 sn bekle'];
  const HARDER = { kneepush: 'pushup' };
  function ladder(ex, p) {
    const lv = LV[p.level] || 0, out = [];
    if (ex.type === 'time') { const base = [20, 30, 45][lv]; for (let s = Math.max(15, base - 10); s <= base + 45; s += 5) out.push({ sec: s }); return { list: out, start: 2 }; }
    const core = ex.cat === 'core', lo = core ? 10 : 8, hi = core ? 20 : ex.load ? 12 : 15, startR = core ? [10, 12, 15][lv] : [10, 11, 12][lv];
    let start = 0;
    if (ex.load) {
      const d = ex.load[(p.sex === 'm' ? 0 : 3) + lv] || 0;
      const ws = [0].concat(DB.filter(w => w >= Math.min(d, 2) && (d === 0 || w >= DB.filter(x => x <= d).pop())));
      const list = d === 0 ? ws : ws.slice(1);
      list.forEach((kg, i) => {
        const top = i === list.length - 1;
        (top ? [0, 1, 2] : [0]).forEach(t => { const h2 = top && t === 0 ? 15 : hi; for (let r = lo; r <= h2; r++) { if (kg === d && t === 0 && r === startR) start = out.length; out.push({ reps: r, kg, t }); } });
      });
    } else {
      [0, 1, 2].forEach(t => { for (let r = lo; r <= hi; r++) { if (t === 0 && r === startR) start = out.length; out.push({ reps: r, kg: 0, t }); } });
    }
    return { list: out, start };
  }
  function presc(ex, p, ph) {
    const L1 = ladder(ex, p), st = (p.prog || {})[ex.id];
    let i = st ? st.s : L1.start; if (ph === 3) i -= 2;
    const e = L1.list[Math.max(0, Math.min(L1.list.length - 1, i))], o = {};
    if (e.sec) o.sec = e.sec; else { o.reps = e.reps; o.each = !!ex.each; }
    if (e.kg) o.load = { kg: e.kg, n: ex.dbn || 2, txt: (ex.dbn === 1 ? '1 × ' : '2 × ') + e.kg + ' kg' };
    if (e.t) { o.tempo = e.t; o.tTxt = TEMPO[e.t]; }
    // geçen sefere göre ne değişti
    const l = st && st.last;
    if (ph === 3) o.chg = 'hafif hafta';
    else if (l) {
      const kg = o.load ? o.load.kg : 0;
      if (kg > (l.kg || 0)) o.chg = 'ağırlık arttı';
      else if ((o.tempo || 0) > (l.t || 0)) o.chg = 'tempo zorlaştı';
      else if (o.reps && l.reps && o.reps > l.reps && kg === (l.kg || 0) && (o.tempo || 0) === (l.t || 0)) o.chg = '+' + (o.reps - l.reps) + ' tekrar';
      else if (o.sec && l.sec && o.sec > l.sec) o.chg = '+' + (o.sec - l.sec) + ' sn';
    }
    return o;
  }
  /* Antrenman bitince: Kolaydı → 2 basamak, Tam kıvamında → 1, Çok zordu → 1 geri. Hafif haftada ilerleme yok. */
  function advance(p, w, feel, d) {
    if (!w || w.circuit) return;
    p.prog = p.prog || {};
    const step = w.phase === 3 ? (feel < 0 ? -1 : 0) : feel > 0 ? 2 : feel < 0 ? -1 : 1;
    w.blocks.forEach(b => {
      if (b.fin) return;
      const ex = EX.get(b.id); if (!ex) return;
      const L1 = ladder(ex, p), st = p.prog[b.id] || { s: L1.start, n: 0 };
      const done = { reps: b.reps, sec: b.sec, kg: b.load ? b.load.kg : 0, t: b.tempo || 0, sets: b.sets };
      let s = st.s + step;
      if (s >= L1.list.length && HARDER[b.id]) { st.up = true; s = L1.list.length - 1; }
      st.s = Math.max(0, Math.min(L1.list.length - 1, s));
      st.n = (st.n || 0) + 1; st.d = d; st.last = done; if (!st.first) st.first = done;
      p.prog[b.id] = st;
    });
  }
  function occOf(p, type, d) {
    if (!d) return 0; const sch = schedule(p), k = dow(d); let n = 0;
    for (let i = 0; i < k; i++) if (sch[i] === type) n++;
    return n;
  }
  function workout(p, type, min, opt) {
    const T = TYPES[type]; if (!T) return null;
    opt = opt || {};
    const lv = LV[p.level], c = cycle(p, opt.d), wk = c.wk, ph = c.ph, occ = occOf(p, type, opt.d), diff = p.diff || 0;
    const pushUp = (p.prog && p.prog.kneepush && p.prog.kneepush.up);
    const sub = id => id === 'PUSH' ? ((lv === 0 || (p.sex === 'f' && lv === 1)) && !pushUp ? 'kneepush' : 'pushup') : id === 'BURP' ? (lv === 0 ? 'squat' : 'burpee')
      : id === 'PIKE' ? (lv === 0 ? 'floorpress' : 'pikepush') : id === 'SQJ' ? (lv === 0 ? 'squatreach' : 'squatjump') : id === 'JL' ? (lv === 0 ? 'lunge' : 'jumplunge') : id;
    const sw = id => (p.swapEx && p.swapEx[id] && EX.get(p.swapEx[id])) ? p.swapEx[id] : id;
    const wv = WARM[type] || WARM.fullA, cv = COOL[type] || COOL.fullA;
    let warm = wv[(wk + occ) % wv.length].map(x => Object.assign({}, x));
    let cool = cv[(wk + occ) % cv.length].map(x => Object.assign({}, x));
    if (min <= 25) { warm = warm.slice(0, 3).map(x => Object.assign(x, { sec: Math.min(x.sec, 30) })); cool = cool.slice(0, 3).map(x => Object.assign(x, { sec: Math.min(x.sec, 30) })); }
    const meta = { type, title: T.title, focus: T.focus, week: wk + 1, block: c.block + 1, phase: ph, phaseName: PHASES[ph].n, phaseTxt: PHASES[ph].d };
    // hareket seçimi
    let origs = [], mains = [];
    if (T.circuit) {
      const st = (wk * 3 + occ * 5) % T.pool.length;
      origs = T.pool.slice(st).concat(T.pool.slice(0, st)).map(sub);
    } else {
      T.slots.forEach(([pat, main, off]) => {
        const pool = PAT[pat], rot = (main ? c.block : wk) + occ + (off || 0);
        for (let k = 0; k < pool.length; k++) { const id = sub(pool[(rot + k) % pool.length]); if (origs.indexOf(id) < 0) { origs.push(id); mains.push(!!main); return; } }
      });
    }
    const all = origs.map(sw);
    const buildCircuit = (n, rounds) => {
      const work = [30, 40, 45][lv] + [0, 5, 10, -5][ph] + Math.min(10, Math.max(-10, diff * 5)), rest = Math.max(10, [30, 20, 15][lv] + [0, 0, -5, 5][ph]);
      const uniq = []; all.forEach((id, i) => { if (uniq.length < n && (id === 'rope' || !uniq.some(u => u.id === id))) uniq.push({ id, orig: origs[i] }); });
      const blocks = uniq.map(u => ({ id: u.id, orig: u.orig, sets: rounds, sec: work, rest, load: loadFor(EX.get(u.id), p), circuit: 1 }));
      return finish(Object.assign({}, meta, { warm, cool, blocks, circuit: true, rounds, work, rest }));
    };
    const buildSets = (n, sets, fin) => {
      const rest = Math.max(30, [60, 50, 45][lv] + [0, 0, -10, 10][ph]);
      const blocks = all.slice(0, n).map((id, i) => {
        const ex = EX.get(id), m = mains[i];
        let st = sets + (m && (ph === 1 || ph === 2) ? 1 : 0); if (ph === 3) st = Math.max(2, sets - 1);
        return Object.assign({ id, orig: origs[i], main: m, sets: Math.min(5, st), rest: m ? rest + 15 : rest }, presc(ex, p, ph));
      });
      if (fin) blocks.push({ id: lv === 0 ? 'jack' : 'rope', sec: [30, 40, 45][lv], sets: 2, rest: 20, fin: true });
      return finish(Object.assign({}, meta, { warm, cool, blocks, circuit: false }));
    };
    if (opt.quick) {   // kısa gün: günün ana hareketleri, tek ısınma, tek esneme
      warm = [{ id: 'jack', sec: 30 }]; cool = [{ id: 'fold', sec: 20 }];
      const q = T.circuit ? buildCircuit(4, 2) : buildSets(3, 2); q.title += ' (kısa)'; q.quick = true; return q;
    }
    // istenen süreye en yakın hareket sayısı / set (ya da tur) birleşimini seç; hafif haftada süre biraz kısalır
    const goal = ph === 3 ? Math.round(min * 0.8) : min;
    let best = null, bestScore = 1e9;
    if (T.circuit) { for (let n = 4; n <= 8; n++) for (let r = 2; r <= 8; r++) { const w = buildCircuit(n, r); if (w.blocks.length < n) continue; const sc = Math.abs(w.min - goal) + Math.abs(r - 4) * 0.5 + Math.abs(n - 6) * 0.2; if (sc < bestScore) { bestScore = sc; best = w; } } }
    else { const fin = ph === 2 && min >= 25; for (let n = min <= 25 ? 2 : 3; n <= all.length; n++) for (let st = 2; st <= (lv === 0 ? 4 : 5); st++) { const w = buildSets(n, st, fin), sc = Math.abs(w.min - goal) + Math.abs(st - 3) * 1.2 + (n < 4 ? 1.5 : 0); if (sc < bestScore) { bestScore = sc; best = w; } } }
    return best;
    function finish(w) {
      let sec = w.warm.reduce((s, x) => s + x.sec + 8, 0) + w.cool.reduce((s, x) => s + x.sec + 8, 0), k = 0, act = 0;
      w.blocks.forEach(b => { const ex = EX.get(b.id); const one = b.sec || (b.reps * (b.each ? 2 : 1) * (3.6 + (b.tempo || 0) * 1.4)); sec += b.sets * (one + b.rest); k += b.sets * one * ex.k; act += b.sets * one; });
      w.min = Math.round(sec / 60);
      const wkg = lastWeight(p);
      w.kcal = Math.round((k * 0.098 + (sec - act) * 0.045) * wkg / 60);   // aktif ≈ 6.9 MET×k, dinlenme ≈ 2.7 MET
      return w;
    }
  }
  /* Gelişim özeti: ilk kayıt → şimdiki reçete */
  function progress(p) {
    const out = [];
    Object.keys(p.prog || {}).forEach(id => {
      const st = p.prog[id], ex = EX.get(id); if (!ex || !st.first) return;
      const now = presc(ex, p, 0);
      out.push({ id, name: ex.name, n: st.n, first: st.first, now: { reps: now.reps, sec: now.sec, kg: now.load ? now.load.kg : 0, t: now.tempo || 0 } });
    });
    return out.sort((a, b) => b.n - a.n);
  }
  /* Antrenmanı oynatıcı için adım listesine çevir */
  function steps(w) {
    const S = [];
    const secMin = list => Math.max(1, Math.round(list.reduce((t, x) => t + x.sec + 6, 0) / 60));
    S.push({ kind: 'rest', sec: 12, next: w.warm[0].id, section: 'warm', items: w.warm.map(x => x.id), mins: secMin(w.warm) });
    w.warm.forEach((x, i) => { if (i) S.push({ kind: 'rest', sec: 6, next: x.id, sect: 'warm' }); S.push({ kind: 'work', sect: 'warm', phase: 'Isınma', id: x.id, sec: x.sec, note: x.note, label: (i + 1) + '/' + w.warm.length }); });
    const mainMin = Math.max(1, (w.min || 0) - secMin(w.warm) - secMin(w.cool));
    if (w.circuit) {
      for (let r = 0; r < w.rounds; r++) w.blocks.forEach((b, i) => {
        if (r === 0 && i === 0) S.push({ kind: 'rest', sec: 15, next: b.id, orig: b.orig, section: 'main', items: w.blocks.map(x => x.id), mins: mainMin, circuit: true, rounds: w.rounds });
        else S.push({ kind: 'rest', sec: b.rest, next: b.id, orig: b.orig });
        S.push({ kind: 'work', phase: 'Ana bölüm', id: b.id, orig: b.orig, circuit: 1, sec: b.sec, load: b.load, label: 'Tur ' + (r + 1) + '/' + w.rounds + ', ' + (i + 1) + '/' + w.blocks.length });
      });
    } else {
      w.blocks.forEach((b, i) => { for (let s = 0; s < b.sets; s++) {
        if (i || s) S.push({ kind: 'rest', sec: b.rest, next: b.id, orig: b.orig }); else S.push({ kind: 'rest', sec: 15, next: b.id, orig: b.orig, section: 'main', items: w.blocks.map(x => x.id), mins: mainMin });
        S.push({ kind: 'work', phase: b.fin ? 'Bitiriş' : 'Ana bölüm', id: b.id, orig: b.fin ? undefined : b.orig, sec: b.sec, reps: b.reps, each: b.each, set: s + 1, sets: b.sets, load: b.load, tempo: b.tempo || 0, note: b.tTxt, label: b.fin ? 'Set ' + (s + 1) + '/' + b.sets : 'Hareket ' + (i + 1) + '/' + w.blocks.filter(x => !x.fin).length + ', Set ' + (s + 1) + '/' + b.sets });
      } });
    }
    w.cool.forEach((x, i) => { S.push(i ? { kind: 'rest', sec: 6, next: x.id, sect: 'cool' } : { kind: 'rest', sec: 15, next: x.id, section: 'cool', items: w.cool.map(y => y.id), mins: secMin(w.cool) }); S.push({ kind: 'work', sect: 'cool', phase: 'Soğuma', id: x.id, sec: x.sec, note: x.note, label: (i + 1) + '/' + w.cool.length }); });
    return S;
  }

  /* ---------- beslenme ---------- */
  // 100 g için [kcal, protein, karbonhidrat, yağ], birim, etiket, reyon
  const FOOD = {
    yumurta: ['Yumurta', 143, 12.6, 0.7, 9.5, ['adet', 50], 'yumurta', 'Süt & Yumurta'],
    bpeynir: ['Beyaz peynir', 264, 14, 4, 21, null, 'sut', 'Süt & Yumurta'],
    lor: ['Lor peyniri', 100, 13, 3, 4, null, 'sut', 'Süt & Yumurta'],
    sut: ['Süt (yarım yağlı)', 50, 3.4, 4.8, 1.8, ['su bardağı', 200], 'sut', 'Süt & Yumurta'],
    yogurt: ['Yoğurt', 63, 4, 5, 3, ['kase', 200], 'sut', 'Süt & Yumurta'],
    suzme: ['Süzme yoğurt', 97, 9, 4, 5, null, 'sut', 'Süt & Yumurta'],
    ayran: ['Ayran', 38, 1.9, 2.6, 1.9, ['bardak', 250], 'sut', 'Süt & Yumurta'],
    kefir: ['Kefir', 58, 3.3, 4.5, 2.8, ['bardak', 250], 'sut', 'Süt & Yumurta'],
    zeytin: ['Zeytin', 145, 1, 4, 15, ['adet', 4], null, 'Kahvaltılık'],
    bal: ['Bal', 304, 0.3, 82, 0, ['tatlı kaşığı', 7], null, 'Kahvaltılık'],
    tahin: ['Tahin', 595, 17, 21, 54, ['tatlı kaşığı', 7], null, 'Kahvaltılık'],
    pekmez: ['Pekmez', 293, 0, 73, 0, ['tatlı kaşığı', 8], null, 'Kahvaltılık'],
    fezme: ['Fıstık ezmesi (şekersiz)', 588, 25, 20, 50, ['tatlı kaşığı', 8], 'kuruyemis', 'Kahvaltılık'],
    ekmek: ['Tam buğday ekmeği', 247, 13, 41, 3.4, ['dilim', 30], 'gluten', 'Tahıl & Bakliyat'],
    lavas: ['Tam buğday lavaş', 270, 9, 54, 2.5, ['adet', 70], 'gluten', 'Tahıl & Bakliyat'],
    yulaf: ['Yulaf ezmesi', 379, 13, 67, 7, ['yemek kaşığı', 10], 'gluten', 'Tahıl & Bakliyat'],
    pirinc: ['Pirinç (çiğ)', 360, 7, 79, 0.6, null, null, 'Tahıl & Bakliyat'],
    bulgur: ['Bulgur (çiğ)', 342, 12, 76, 1.3, null, 'gluten', 'Tahıl & Bakliyat'],
    makarna: ['Tam buğday makarna (çiğ)', 348, 14, 72, 2.5, null, 'gluten', 'Tahıl & Bakliyat'],
    kmercimek: ['Kırmızı mercimek (kuru)', 358, 24, 63, 2, null, null, 'Tahıl & Bakliyat'],
    ymercimek: ['Yeşil mercimek (haşlanmış)', 116, 9, 20, 0.4, null, null, 'Tahıl & Bakliyat'],
    nohut: ['Nohut (haşlanmış)', 164, 8.9, 27, 2.6, null, null, 'Tahıl & Bakliyat'],
    kfasulye: ['Kuru fasulye (haşlanmış)', 127, 8.7, 23, 0.5, null, null, 'Tahıl & Bakliyat'],
    leblebi: ['Leblebi', 370, 20, 58, 6, null, null, 'Kuruyemiş & Kuru meyve'],
    ceviz: ['Ceviz içi', 654, 15, 14, 65, ['tam adet', 8], 'kuruyemis', 'Kuruyemiş & Kuru meyve'],
    badem: ['Çiğ badem', 579, 21, 22, 50, ['adet', 1.2], 'kuruyemis', 'Kuruyemiş & Kuru meyve'],
    findik: ['Fındık', 628, 15, 17, 61, ['adet', 1.3], 'kuruyemis', 'Kuruyemiş & Kuru meyve'],
    kayisi: ['Kuru kayısı', 241, 3.4, 63, 0.5, ['adet', 8], null, 'Kuruyemiş & Kuru meyve'],
    tavuk: ['Tavuk göğsü (çiğ)', 120, 22.5, 0, 2.6, null, 'tavuk', 'Et & Balık'],
    kiyma: ['Yağsız dana kıyma (çiğ)', 176, 20, 0, 10, null, 'kirmizi', 'Et & Balık'],
    dana: ['Yağsız dana kuşbaşı (çiğ)', 150, 21, 0, 7, null, 'kirmizi', 'Et & Balık'],
    somon: ['Somon (çiğ)', 208, 20, 0, 13, null, 'balik', 'Et & Balık'],
    levrek: ['Levrek/çipura fileto', 110, 19, 0, 3.5, null, 'balik', 'Et & Balık'],
    ton: ['Ton balığı (suda, süzülmüş)', 116, 26, 0, 1, null, 'balik', 'Et & Balık'],
    zyag: ['Zeytinyağı', 884, 0, 0, 100, ['tatlı kaşığı', 4.5], null, 'Temel'],
    salca: ['Domates salçası', 82, 4.3, 19, 0.5, ['tatlı kaşığı', 10], null, 'Temel'],
    domates: ['Domates', 18, 0.9, 3.9, 0.2, ['orta boy', 120], null, 'Sebze & Meyve'],
    salatalik: ['Salatalık', 15, 0.7, 3.6, 0.1, ['adet', 120], null, 'Sebze & Meyve'],
    biber: ['Biber', 20, 0.9, 4.6, 0.2, null, null, 'Sebze & Meyve'],
    yesillik: ['Marul / yeşillik', 15, 1.4, 2.9, 0.2, null, null, 'Sebze & Meyve'],
    ispanak: ['Ispanak', 23, 2.9, 3.6, 0.4, null, null, 'Sebze & Meyve'],
    kabak: ['Kabak', 17, 1.2, 3.1, 0.3, null, null, 'Sebze & Meyve'],
    brokoli: ['Brokoli', 34, 2.8, 7, 0.4, null, null, 'Sebze & Meyve'],
    tfasulye: ['Taze fasulye', 31, 1.8, 7, 0.2, null, null, 'Sebze & Meyve'],
    patlican: ['Patlıcan', 25, 1, 6, 0.2, null, null, 'Sebze & Meyve'],
    havuc: ['Havuç', 41, 0.9, 10, 0.2, null, null, 'Sebze & Meyve'],
    sogan: ['Kuru soğan', 40, 1.1, 9, 0.1, null, null, 'Sebze & Meyve'],
    mantar: ['Mantar', 22, 3.1, 3.3, 0.3, null, null, 'Sebze & Meyve'],
    patates: ['Patates', 77, 2, 17, 0.1, ['orta boy', 150], null, 'Sebze & Meyve'],
    muz: ['Muz', 89, 1.1, 23, 0.3, ['orta boy', 110], null, 'Sebze & Meyve'],
    elma: ['Elma', 52, 0.3, 14, 0.2, ['orta boy', 170], null, 'Sebze & Meyve'],
    meyve: ['Mevsim meyvesi', 50, 0.7, 12, 0.2, null, null, 'Sebze & Meyve'],
    gekmek: ['Glutensiz ekmek', 250, 4, 50, 4, ['dilim', 30], null, 'Tahıl & Bakliyat'],
    gyulaf: ['Glutensiz yulaf ezmesi', 379, 13, 67, 7, ['yemek kaşığı', 10], null, 'Tahıl & Bakliyat'],
    gmakarna: ['Glutensiz makarna (çiğ)', 357, 7, 78, 1.5, null, null, 'Tahıl & Bakliyat'],
    bsut: ['Bitkisel süt (şekersiz soya)', 40, 3.3, 1.8, 1.9, ['su bardağı', 200], null, 'Süt & Yumurta'],
    byogurt: ['Bitkisel yoğurt (şekersiz soya)', 55, 4, 2.5, 2.7, ['kase', 200], null, 'Süt & Yumurta'],
    humus: ['Humus', 170, 8, 14, 10, ['yemek kaşığı', 15], null, 'Kahvaltılık'],
    kcekirdek: ['Kabak çekirdeği içi', 559, 30, 11, 49, ['yemek kaşığı', 9], null, 'Kuruyemiş & Kuru meyve']
  };
  // Yenmeyen bir besin için sırayla denenecek ikameler
  const SUBS = { ekmek: ['gekmek'], lavas: ['gekmek'], yulaf: ['gyulaf'], bulgur: ['pirinc'], makarna: ['gmakarna'], sut: ['bsut'], yogurt: ['byogurt'], suzme: ['byogurt'], ayran: ['bsut'], kefir: ['bsut'],
    bpeynir: ['humus'], lor: ['humus'], yumurta: ['lor', 'humus'], ceviz: ['kcekirdek'], badem: ['kcekirdek'], findik: ['kcekirdek'], fezme: ['tahin'],
    tavuk: ['kiyma', 'levrek', 'nohut'], kiyma: ['tavuk', 'ton', 'ymercimek'], dana: ['tavuk', 'levrek', 'nohut'], somon: ['tavuk', 'kiyma', 'nohut'], levrek: ['tavuk', 'kiyma', 'nohut'], ton: ['tavuk', 'yumurta', 'nohut'] };
  function adapt(meal, excl) {
    const acc = {}, order = [];
    meal.ing.forEach(([id, g]) => {
      let use = id;
      if (excl.indexOf(FOOD[id][6]) >= 0) use = (SUBS[id] || []).find(x => excl.indexOf(FOOD[x][6]) < 0) || null;
      if (!use) return;
      if (acc[use] == null) { acc[use] = 0; order.push(use); }
      acc[use] += g;
    });
    return { id: meal.id, name: meal.name + ' (uyarlandı)', slot: meal.slot, ing: order.map(id => [id, acc[id]]), how: meal.how ? meal.how + ' Not: yenmeyen malzemeler listede gösterilen ikameleriyle değiştirildi.' : 'Yenmeyen malzemeler listede gösterilen ikameleriyle değiştirildi.', adapted: true };
  }
  const VEG = { domates: 1, salatalik: 1, biber: 1, yesillik: 1, ispanak: 1, kabak: 1, brokoli: 1, tfasulye: 1, patlican: 1, havuc: 1, sogan: 1, mantar: 1, salca: 1 };
  const m = (id, name, slot, ing, how) => ({ id, name, slot, ing, how });
  const MEALS = [
    m('k1', 'Klasik kahvaltı tabağı', 'k', [['yumurta', 100], ['bpeynir', 40], ['zeytin', 20], ['ekmek', 60], ['domates', 120], ['salatalik', 120]], 'Yumurtaları haşla. Peynir, zeytin, söğüş ve ekmekle servis et.'),
    m('k2', 'Menemen', 'k', [['yumurta', 100], ['domates', 180], ['biber', 60], ['zyag', 5], ['bpeynir', 30], ['ekmek', 60]], 'Biberi zeytinyağında çevir, rendelenmiş domatesi ekle, suyunu çekince yumurtaları kır.'),
    m('k3', 'Muzlu cevizli yulaf lapası', 'k', [['yulaf', 50], ['sut', 220], ['muz', 100], ['ceviz', 10]], 'Yulafı sütle 4-5 dk pişir. Üzerine muz ve ceviz, istersen tarçın.'),
    m('k4', 'Yoğurtlu meyveli yulaf kasesi', 'k', [['suzme', 200], ['yulaf', 30], ['meyve', 120], ['bal', 7], ['badem', 10]], 'Hepsini bir kasede karıştır. Akşamdan hazırlanabilir.'),
    m('k5', 'Ispanaklı lorlu omlet', 'k', [['yumurta', 150], ['lor', 50], ['ispanak', 60], ['zyag', 5], ['ekmek', 30], ['domates', 120]], 'Ispanağı soteleyip çırpılmış yumurtayı dök, lor ekleyip katla.'),
    m('k6', 'Lorlu yumurtalı sandviç', 'k', [['ekmek', 60], ['lor', 80], ['yumurta', 50], ['domates', 100], ['yesillik', 30], ['zeytin', 16]], 'Ekmeğin arasına lor, dilimlenmiş haşlanmış yumurta ve yeşillik koy.'),
    m('k7', 'Tahin pekmezli kahvaltı', 'k', [['ekmek', 60], ['tahin', 14], ['pekmez', 16], ['yumurta', 50], ['sut', 200]], 'Tahin ve pekmezi karıştırıp ekmeğe sür. Yanında haşlanmış yumurta ve süt.'),
    m('a1', 'Izgara tavuk, bulgur pilavı, salata', 'a', [['tavuk', 150], ['bulgur', 50], ['zyag', 8], ['yesillik', 80], ['domates', 100], ['salatalik', 100]], 'Tavuğu baharatlayıp ızgarada/tavada pişir. Bulguru 2 katı suyla demle.'),
    m('a2', 'Fırın somon, brokoli, patates', 'a', [['somon', 130], ['patates', 150], ['brokoli', 150], ['zyag', 5]], '200°C fırında somon 15 dk, patates 30 dk. Brokoliyi buharda 5 dk pişir.'),
    m('a3', 'Kıymalı kabak, yoğurt, bulgur', 'a', [['kiyma', 100], ['kabak', 250], ['sogan', 40], ['salca', 10], ['zyag', 5], ['yogurt', 150], ['bulgur', 40]], 'Soğan ve kıymayı kavur, salça ve doğranmış kabağı ekle, kısık ateşte 20 dk.'),
    m('a4', 'Mercimek çorbası ve tavuklu salata', 'a', [['kmercimek', 50], ['sogan', 30], ['havuc', 30], ['zyag', 6], ['tavuk', 100], ['yesillik', 100], ['domates', 100], ['ekmek', 30]], 'Mercimek, soğan, havucu haşlayıp blenderdan geçir. Tavuğu ızgara yapıp salataya ekle.'),
    m('a5', 'Kuru fasulye, pilav, cacık', 'a', [['kfasulye', 220], ['sogan', 30], ['salca', 10], ['zyag', 5], ['pirinc', 40], ['yogurt', 150], ['salatalik', 80]], 'Soğanı salçayla kavur, haşlanmış fasulyeyi ekleyip 20 dk pişir.'),
    m('a6', 'Izgara köfte, bulgur, mevsim salata', 'a', [['kiyma', 130], ['sogan', 20], ['bulgur', 40], ['yesillik', 80], ['domates', 100], ['zyag', 5]], 'Kıymayı rendelenmiş soğan ve baharatla yoğur, ızgarada/yağsız tavada pişir.'),
    m('a7', 'Sebzeli tavuk sote, pirinç pilavı', 'a', [['tavuk', 150], ['biber', 80], ['domates', 100], ['mantar', 80], ['sogan', 40], ['zyag', 8], ['pirinc', 50]], 'Tavuğu yüksek ateşte mühürle, sebzeleri ekleyip 10 dk sotele.'),
    m('a8', 'Nohut yemeği, bulgur, yoğurt', 'a', [['nohut', 200], ['sogan', 30], ['salca', 10], ['zyag', 5], ['bulgur', 40], ['yogurt', 150]], 'Soğanı salçayla kavur, haşlanmış nohut ve su ekleyip 20 dk pişir.'),
    m('a9', 'Ton balıklı yumurtalı salata', 'a', [['ton', 120], ['yumurta', 50], ['yesillik', 100], ['domates', 120], ['salatalik', 120], ['zyag', 8], ['ekmek', 60]], 'Yeşillikleri doğra, ton balığı ve haşlanmış yumurtayı ekle, limon-zeytinyağı gezdir.'),
    m('a10', 'Fırın levrek, patates, yeşil salata', 'a', [['levrek', 180], ['patates', 150], ['yesillik', 100], ['zyag', 8]], 'Balığı limon ve defneyle 200°C fırında 20 dk pişir.'),
    m('a11', 'Zeytinyağlı taze fasulye ve ızgara tavuk', 'a', [['tfasulye', 250], ['sogan', 30], ['domates', 100], ['zyag', 8], ['tavuk', 120], ['yogurt', 100], ['ekmek', 30]], 'Fasulyeyi soğan ve domatesle kısık ateşte 30 dk pişir. Yanında ızgara tavuk.'),
    m('a12', 'Tavuklu domates soslu makarna', 'a', [['makarna', 70], ['tavuk', 100], ['domates', 180], ['zyag', 5], ['lor', 30]], 'Tavuğu kuşbaşı sotele, rendelenmiş domatesle sos yap, haşlanmış makarnayla karıştır.'),
    m('a13', 'Etli sebze güveç, bulgur', 'a', [['dana', 120], ['patlican', 100], ['kabak', 100], ['biber', 60], ['domates', 120], ['sogan', 30], ['zyag', 5], ['bulgur', 40]], 'Eti mühürle, doğranmış sebzelerle güveçte/tencerede 45 dk kısık ateşte pişir.'),
    m('a14', 'Yeşil mercimek yemeği, yoğurt, bulgur', 'a', [['ymercimek', 230], ['sogan', 30], ['havuc', 40], ['zyag', 5], ['yogurt', 150], ['bulgur', 30]], 'Soğan ve havucu kavur, haşlanmış mercimeği ekleyip 15 dk pişir.'),
    m('a15', 'Tavuk dürüm', 'a', [['lavas', 70], ['tavuk', 120], ['yesillik', 50], ['domates', 80], ['yogurt', 60]], 'Izgara tavuğu ince doğra, yeşillik ve yoğurtla lavaşa sar.'),
    m('a16', 'Mantarlı omlet, lor, salata', 'a', [['yumurta', 150], ['mantar', 100], ['biber', 50], ['zyag', 5], ['lor', 60], ['ekmek', 60], ['yesillik', 80]], 'Mantar ve biberi sotele, yumurtayı ekle. Yanında lor ve salata.'),
    m('s1', 'Yoğurt ve elma', 's', [['yogurt', 200], ['elma', 170]]),
    m('s2', 'Ayran ve leblebi', 's', [['ayran', 250], ['leblebi', 30]]),
    m('s3', 'Muz ve ceviz', 's', [['muz', 110], ['ceviz', 16]]),
    m('s4', 'Kefir ve badem', 's', [['kefir', 250], ['badem', 15]]),
    m('s5', 'Ballı cevizli süzme yoğurt', 's', [['suzme', 150], ['bal', 7], ['ceviz', 8]]),
    m('s6', 'Haşlanmış yumurta ve salatalık', 's', [['yumurta', 100], ['salatalik', 120]]),
    m('s7', 'Lorlu domatesli ekmek', 's', [['lor', 100], ['domates', 100], ['ekmek', 30]]),
    m('s8', 'Kuru kayısı ve fındık', 's', [['kayisi', 32], ['findik', 15]]),
    m('s9', 'Fıstık ezmeli elma', 's', [['elma', 170], ['fezme', 16]]),
    m('s10', 'Muzlu yulaflı süt', 's', [['sut', 250], ['muz', 100], ['yulaf', 15]])
  ];
  const EXCL = { kirmizi: 'Kırmızı et', tavuk: 'Tavuk', balik: 'Balık', sut: 'Süt ürünleri', yumurta: 'Yumurta', kuruyemis: 'Kuruyemiş', gluten: 'Gluten' };
  /* Öğün düzeni: p.mains = 'koa' (3 ana öğün) | 'ka' (kahvaltı + akşam) | 'oa' (öğle + akşam); p.snacks = 0 | 1 | 2 */
  function slotsFor(p) {
    const mains = p.mains === 'ka' || p.mains === 'oa' ? p.mains : 'koa', sn = p.snacks === 0 ? 0 : p.snacks === 2 ? 2 : 1;
    const snShare = [0, 0.14, 0.18][sn], M = 1 - snShare;
    const NAME = { k: mains === 'ka' ? 'İlk öğün' : 'Kahvaltı', o: mains === 'oa' ? 'İlk öğün' : 'Öğle', a: 'Akşam' };
    const SH = { koa: { k: 0.28, o: 0.36, a: 0.36 }, ka: { k: 0.45, a: 0.55 }, oa: { o: 0.48, a: 0.52 } }[mains];
    const main = k => [k, NAME[k], SH[k] * M], snack = i => ['s' + i, sn === 2 ? 'Ara öğün ' + i : 'Ara öğün', snShare / sn];
    if (mains === 'koa') return sn === 0 ? [main('k'), main('o'), main('a')] : sn === 1 ? [main('k'), main('o'), snack(1), main('a')] : [main('k'), snack(1), main('o'), snack(2), main('a')];
    const first = main(mains[0]);
    return sn === 0 ? [first, main('a')] : sn === 1 ? [first, snack(1), main('a')] : [first, snack(1), snack(2), main('a')];
  }
  const allowed = (meal, excl) => !meal.ing.some(i => excl.indexOf(FOOD[i[0]][6]) >= 0);
  function pool(kind, excl) { const all = MEALS.filter(x => x.slot === kind), ok = all.filter(x => allowed(x, excl)); return ok.length >= 5 ? ok : ok.concat(all.filter(x => !allowed(x, excl)).map(x => adapt(x, excl))); }
  function nut(ing) { let k = 0, p = 0, c = 0, f = 0; ing.forEach(([id, g]) => { const F = FOOD[id]; k += F[1] * g / 100; p += F[2] * g / 100; c += F[3] * g / 100; f += F[4] * g / 100; }); return { k, p, c, f }; }
  function roundG(id, g) {
    const u = FOOD[id][5];
    if (id === 'yumurta') return Math.max(50, Math.min(200, Math.round(g / 50) * 50));
    if (id === 'ekmek' || id === 'gekmek') return Math.max(30, Math.round(g / 15) * 15);
    if (id === 'lavas') return Math.max(35, Math.round(g / 35) * 35);
    if (u && u[1] <= 10) return Math.max(u[1], Math.round(g / u[1]) * u[1]);
    return g < 30 ? Math.max(3, Math.round(g)) : Math.round(g / 5) * 5;
  }
  const PROT = { tavuk: 1, kiyma: 1, dana: 1, somon: 1, levrek: 1, ton: 1, yumurta: 1, lor: 1, suzme: 1, yogurt: 1, kefir: 1, ayran: 1, byogurt: 1, bsut: 1, nohut: 1, ymercimek: 1, kfasulye: 1, kmercimek: 1, humus: 1, leblebi: 1 };
  const CARB = { bulgur: 1, pirinc: 1, makarna: 1, ekmek: 1, patates: 1, bal: 1, pekmez: 1, kayisi: 1, lavas: 1, gekmek: 1, gmakarna: 1, muz: 1, elma: 1 };
  function scaleMeal(meal0, kcal, pf) {
    pf = pf || 1;
    const meal = pf === 1 ? meal0 : Object.assign({}, meal0, { ing: meal0.ing.map(([id, g]) => [id, PROT[id] ? g * pf : CARB[id] ? g * Math.max(0.4, 2 - pf) : g]) });
    const base = nut(meal.ing);
    const fixed = nut(meal.ing.filter(i => VEG[i[0]]));
    let f = (kcal - fixed.k) / (base.k - fixed.k), ing, got;
    // yuvarlama (yumurta adedi, ekmek dilimi vb.) hedefi kaydırabildiği için birkaç kez düzelt
    for (let k = 0; k < 6; k++) {
      f = Math.max(0.28, Math.min(4.5, f));
      ing = meal.ing.map(([id, g]) => [id, VEG[id] ? g : roundG(id, g * f)]);
      got = nut(ing).k;
      if (Math.abs(got - kcal) < 18) break;
      f *= (kcal - fixed.k) / Math.max(1, got - fixed.k);
    }
    return { meal: meal0, ing, n: nut(ing) };
  }
  function amount(id, g) {
    const u = FOOD[id][5];
    if (!u) return g + ' g';
    const q = g / u[1], r = Math.round(q * 2) / 2;
    const s = (r === 0.5 ? 'yarım' : String(r).replace('.5', ',5').replace(/^(\d+),5$/, '$1 buçuk')) + ' ' + u[0];
    return u[1] >= 30 ? s + ' (' + g + ' g)' : s;
  }
  /* Haftalık yemek seçimi ev halkı için ortak; porsiyon kişiye göre ölçeklenir */
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  function pick(weekKey, day, slot, excl, swaps, used) {
    const kind = slot === 'k' ? 'k' : slot[0] === 's' ? 's' : 'a';
    const list = shuffle(pool(kind, excl), rng(hash(weekKey + kind)));
    const off = slot === 'a' || slot === 's2' ? Math.ceil(list.length / 2) : 0;
    const sw = (swaps && swaps[weekKey + '|' + day + '|' + slot]) || 0;
    const step = [3, 5, 7, 1].find(x => gcd(x, list.length) === 1) || 1;
    let i = (day + off + sw * step) % list.length, guard = 0;
    while (used && used[list[i].id] && guard++ < list.length) i = (i + 1) % list.length;
    return list[i];
  }
  function dayPlan(p, dateStr, house) {
    const t = targets(p), wk = monday(dateStr), d = dow(dateStr);
    const excl = house.excl || [];
    const used = {};
    const picks = slotsFor(p).map(([slot, label, share]) => { const meal = pick(wk, d, slot, excl, house.swaps, used); used[meal.id] = 1; return { slot, label, share, meal }; });
    const total = rs => rs.reduce((s, r) => ({ k: s.k + r.n.k, p: s.p + r.n.p, c: s.c + r.n.c, f: s.f + r.n.f }), { k: 0, p: 0, c: 0, f: 0 });
    let rows, sum;
    // protein hedefine yaklaşana kadar protein kaynaklarını artır, tahılı azalt
    for (let pf = 1; pf <= (t.fast ? 2.56 : 1.91); pf += 0.15) {
      rows = picks.map(x => Object.assign({ slot: x.slot, label: x.label }, scaleMeal(x.meal, t.kcal * x.share, pf)));
      const miss = t.kcal - total(rows).k;
      if (Math.abs(miss) > 60) rows = rows.map(r => r.slot === 'o' || r.slot === 'a' ? Object.assign({ slot: r.slot, label: r.label }, scaleMeal(r.meal, r.n.k + miss / 2, pf)) : r);
      for (let k = 0; k < 4; k++) { const tk = total(rows).k; if (Math.abs(t.kcal - tk) > 35) rows = rows.map(r => Object.assign({ slot: r.slot, label: r.label }, scaleMeal(r.meal, r.n.k * t.kcal / tk, pf))); }
      sum = total(rows);
      if (sum.p >= t.protein * 0.92) break;
    }
    return { rows, sum, t };
  }
  function shopping(profiles, weekKey, house) {
    const acc = {};
    profiles.forEach(p => { for (let d = 0; d < 7; d++) dayPlan(p, addDays(weekKey, d), house).rows.forEach(r => r.ing.forEach(([id, g]) => acc[id] = (acc[id] || 0) + g)); });
    const groups = {};
    Object.keys(acc).forEach(id => { const F = FOOD[id]; (groups[F[7]] = groups[F[7]] || []).push({ id, name: F[0], g: acc[id] }); });
    Object.values(groups).forEach(a => a.sort((x, y) => x.name.localeCompare(y.name, 'tr')));
    return groups;
  }
  function shopAmount(id, g) {
    const u = FOOD[id][5];
    if (id === 'yumurta') return Math.ceil(g / 50) + ' adet';
    if (u && u[1] >= 100 && id !== 'sut' && id !== 'yogurt' && id !== 'ayran' && id !== 'kefir') return Math.ceil(g / u[1]) + ' ' + u[0] + ' (~' + fmtG(g) + ')';
    return fmtG(g);
  }
  const fmtG = g => g >= 1000 ? (Math.round(g / 50) / 20).toString().replace('.', ',') + ' kg' : Math.ceil(g / 10) * 10 + ' g';

  /* Program dışı aktiviteler: [ad, MET]. Tahmini yakım = (MET - 1) × kg × saat (dinlenme harcaması hariç) */
  const ACTS = [['Koşu (hafif tempo)', 8.3], ['Koşu (hızlı)', 11], ['Yürüyüş', 3.5], ['Tempolu yürüyüş', 4.5], ['Doğa yürüyüşü', 6], ['Halı saha', 8], ['Basketbol', 6.5], ['Voleybol', 4], ['Masa tenisi', 4], ['Tenis', 7], ['Padel', 6],
    ['Bisiklet', 7], ['Yüzme', 6], ['İp atlama', 11], ['Fitness / ağırlık', 5], ['Kick boks / dövüş sporu', 9], ['Pilates', 3], ['Yoga', 2.5], ['Dans', 5], ['Eliptik / koşu bandı', 6], ['Kürek', 7], ['Merdiven çıkma', 8], ['Kayak', 7], ['Bowling', 3], ['Ev işi / temizlik', 3.3], ['Bahçe işi', 4], ['Diğer', 5]];
  const actKcal = (met, kg, min) => Math.round((met - 1) * kg * min / 60);
  /* Günün hakkı: hedef + ekstra aktivitenin seçilen oranı (p.eatBack: 0, 0.5 ya da 1) */
  function dayBudget(p, dateStr) {
    const t = targets(p), acts = (p.acts && p.acts[dateStr]) || [], w = p.health && p.watch && p.watch[dateStr];
    const manual = acts.reduce((a, x) => a + (x.k || 0), 0);
    // saat bağlıysa: saatin ölçtüğü aktif kalori, planın zaten varsaydığı hareketi aşıyorsa aşan kısım sayılır
    const assumed = Math.max(0, t.tdee - t.bmr), fromWatch = w && w.active > 0;
    const burned = fromWatch ? Math.max(0, Math.round(w.active - assumed)) : manual;
    const share = p.eatBack == null ? 0.5 : p.eatBack, add = Math.round(burned * share / 10) * 10;
    return { t, burned, add, fromWatch: !!fromWatch, watch: w || null, assumed: Math.round(assumed), kcal: t.kcal + add, protein: t.protein, fat: t.fat, carb: t.carb + Math.round(add / 4) };
  }

  /* Bir günde işaretlenen öğünler + liste dışı yenenler */
  function dayEaten(p, d, house) {
    const e = (p.eaten && p.eaten[d]) || {}, ex = (p.extra && p.extra[d]) || [];
    const rows = Object.keys(e).some(k => e[k]) ? dayPlan(p, d, house).rows.filter(r => e[r.slot]).map(r => r.n) : [];
    return rows.concat(ex).reduce((a, r) => ({ k: a.k + r.k, p: a.p + r.p, c: a.c + r.c, f: a.f + r.f, n: a.n + 1 }), { k: 0, p: 0, c: 0, f: 0, n: 0 });
  }
  /* Haftalık kaçamak bütçesi: günlük hakkı aşan her kalori havuzdan düşer */
  function weekCheat(p, dateStr, house) {
    const t = targets(p), mon = monday(dateStr), td = today(); let used = 0, todayOver = 0;
    if (!t.cheatWeek) return { pool: 0, used: 0, left: 0, todayOver: 0 };
    for (let i = 0; i < 7; i++) { const d = addDays(mon, i); if (d > td) break; const over = Math.max(0, dayEaten(p, d, house).k - dayBudget(p, d).kcal); used += over; if (d === dateStr) todayOver = over; }
    return { pool: t.cheatWeek, used: Math.round(used), left: Math.round(t.cheatWeek - used), todayOver: Math.round(todayOver) };
  }

  /* Haftalık özet */
  function weekSummary(p, mon, house) {
    const end = addDays(mon, 6), td = today(), sch = schedule(p), t = targets(p);
    const plannedAll = sch.filter(Boolean).length;
    let plannedSoFar = 0, kcalSum = 0, protSum = 0, logged = 0, water = 0, waterDays = 0, walked = 0, actK = 0, steps = 0, stepDays = 0;
    for (let i = 0; i < 7; i++) {
      const d = addDays(mon, i); if (d > td) break;
      if (sch[i]) plannedSoFar++;
      const e = (p.eaten && p.eaten[d]) || {}, ex = (p.extra && p.extra[d]) || [];
      const rows = dayPlan(p, d, house).rows.filter(r => e[r.slot]);
      if (rows.length + ex.length > 0) { logged++; kcalSum += rows.reduce((a, r) => a + r.n.k, 0) + ex.reduce((a, x) => a + x.k, 0); protSum += rows.reduce((a, r) => a + r.n.p, 0) + ex.reduce((a, x) => a + x.p, 0); }
      if (p.water && p.water[d]) { water += p.water[d]; waterDays++; }
      if (p.walked && p.walked[d]) walked++;
      ((p.acts && p.acts[d]) || []).forEach(x => actK += x.k);
      if (p.stepLog && p.stepLog[d] > 0) { steps += p.stepLog[d]; stepDays++; }
    }
    const done = p.workouts.filter(w => w.d >= mon && w.d <= end);
    const inWeek = p.weights.filter(w => w.d >= mon && w.d <= end), before = p.weights.filter(w => w.d < mon);
    const base = before.length ? before[before.length - 1].kg : (inWeek.length > 1 ? inWeek[0].kg : null);
    const last = inWeek.length ? inWeek[inWeek.length - 1].kg : null;
    const change = base != null && last != null ? last - base : null;
    const avgK = logged ? kcalSum / logged : null, avgP = logged ? protSum / logged : null;
    const R = { mon, end, plannedAll, plannedSoFar, done: done.length, doneMin: done.reduce((a, w) => a + w.min, 0), doneKcal: done.reduce((a, w) => a + w.kcal, 0), weighIns: inWeek.length, change, last, avgK, avgP, logged, target: t.kcal, protein: t.protein,
      waterAvg: waterDays ? water / waterDays : null, waterGoal: t.water, walked, walkGoal: p.walk || 0, actK, stepsAvg: stepDays ? Math.round(steps / stepDays) : null, stepGoal: p.stepGoal || 8000, rate: t.rate, finished: end <= td };
    const f2 = x => x.toFixed(1).replace('.', ',');
    let tip;
    if (!R.weighIns) tip = 'Bu hafta hiç tartılmadın; önümüzdeki hafta en az iki sabah aç karnına tartıl ki gidişatı görebilelim.';
    else if (plannedSoFar >= 2 && R.done < plannedSoFar * 0.6) tip = 'Planlanan ' + plannedSoFar + ' antrenmanın ' + R.done + ' tanesini yaptın; önümüzdeki hafta ilk antrenmanı sabit bir saate bağla, gerekirse süreyi Profil\'den kısalt.';
    else if (avgK != null && logged >= 3 && avgK > t.kcal * 1.1) tip = 'Kayıtlı günlerde ortalaman hedefin ' + Math.round(avgK - t.kcal) + ' kcal üstünde; önümüzdeki hafta liste dışı yediklerini bir öğünle sınırla.';
    else if (change != null && change < -Math.max(1.2, (last || 80) * 0.013)) tip = 'Bu hafta ' + f2(-change) + ' kg ile hızlı gittin; kas kaybetmemek için protein hedefini tuttur ve kaloriyi daha fazla kısma.';
    else if (change != null && change > -0.15 && R.done >= plannedSoFar * 0.8) tip = 'Tartı bu hafta yerinde saydı; önümüzdeki hafta her güne 20-30 dakika tempolu yürüyüş ekle ve porsiyonları tartarak hazırla.';
    else if (avgP != null && logged >= 3 && avgP < t.protein * 0.75) tip = 'Proteinin hedefin altında kaldı (ortalama ' + Math.round(avgP) + ' g); önümüzdeki hafta her öğüne yumurta, yoğurt, tavuk ya da bakliyat ekle.';
    else if (R.stepsAvg != null && R.stepsAvg < R.stepGoal * 0.6) tip = 'Günlük adım ortalaman ' + R.stepsAvg.toLocaleString('tr-TR') + '; önümüzdeki hafta her gün 15 dakikalık iki kısa yürüyüş ekleyerek ' + R.stepGoal.toLocaleString('tr-TR') + ' hedefine yaklaş.';
    else if (R.waterAvg != null && R.waterAvg < t.water * 0.6) tip = 'Su ortalaman ' + f2(R.waterAvg) + ' bardakta kaldı; önümüzdeki hafta her öğünden önce bir bardak iç.';
    else if (logged < 3) tip = 'Yediklerini yalnızca ' + logged + ' gün işaretledin; önümüzdeki hafta her gün işaretlersen kalori ortalamanı ve nerede kaçırdığını görebiliriz.';
    else tip = 'Plan yolunda gidiyor; önümüzdeki hafta aynı düzeni koru, zorlanmadığın harekette bir üst dambıla geç.';
    R.tip = tip; return R;
  }

  /* Hatırlatma takvimi: yerel bildirimler için */
  function reminders(p, cfg) {
    const out = [], toMin = x => { const a = (x || '07:00').split(':'); return +a[0] * 60 + +a[1]; }, hm = x => ({ h: Math.floor(x / 60) % 24, m: Math.round(x % 60) });
    const w = toMin(p.wake), sl = toMin(p.sleep) <= w ? toMin(p.sleep) + 1440 : toMin(p.sleep);
    if (cfg.w) { const tm = toMin(cfg.wt || '19:00'), sch = schedule(p); sch.forEach((ty, i) => { if (ty) out.push(Object.assign({ id: 100 + i, dow: i, title: 'Antrenman zamanı, ' + p.name, body: TYPES[ty].title + ', ' + p.week[i].min + ' dk. Hazırsan başlayalım.' }, hm(tm))); }); }
    if (cfg.water) { let k = 0; for (let x = w + 120; x <= sl - 120 && k < 7; x += 120) out.push(Object.assign({ id: 200 + k++, dow: -1, title: 'Su molası', body: 'Bir bardak su iç ve uygulamada işaretle.' }, hm(x))); }
    if (cfg.weigh) [0, 3].forEach(d => out.push(Object.assign({ id: 300 + d, dow: d, title: 'Tartı günü', body: 'Aç karnına tartıl ve kilonu uygulamaya gir.' }, hm(w + 10))));
    if (cfg.walk && p.walk) out.push(Object.assign({ id: 400, dow: -1, title: 'Günlük yürüyüş', body: p.walk + ' dakikalık tempolu yürüyüşünü yaptın mı?' }, hm(toMin(cfg.walkT || '18:00'))));
    return out;
  }

  /* Öğün saatleri: uyanma ve yatma saatine göre */
  function mealTimes(p) {
    const toMin = x => { const a = (x || '07:00').split(':'); return +a[0] * 60 + +a[1]; };
    const fm = x => pad(Math.floor(x / 60) % 24) + ':' + pad(Math.round(x % 60 / 5) * 5 % 60);
    const w = toMin(p.wake), sl = toMin(p.sleep) <= w ? toMin(p.sleep) + 1440 : toMin(p.sleep);
    const a = Math.max(w + 6 * 60, Math.min(sl - 180, w + 45 + 12 * 60));
    const T = { a };
    if (p.mains === 'oa') T.o = Math.min(a - 5 * 60, w + 5 * 60);
    else { T.k = w + 45; if (p.mains !== 'ka') T.o = T.k + (a - T.k) * 0.45; }
    const sn = p.snacks === 0 ? 0 : p.snacks === 2 ? 2 : 1;
    if (p.mains !== 'ka' && p.mains !== 'oa') { if (sn === 1) T.s1 = (T.o + a) / 2; if (sn === 2) { T.s1 = (T.k + T.o) / 2; T.s2 = (T.o + a) / 2; } }
    else { const f = T.k != null ? T.k : T.o; for (let i = 1; i <= sn; i++) T['s' + i] = f + (a - f) * i / (sn + 1); }
    const out = {}; Object.keys(T).forEach(k => out[k] = fm(T[k])); return out;
  }

  return { iso, today, parse, addDays, dow, monday, daysBetween, DAYS, DAYS_S, fmtDate, targets, bmi, bmiLabel, bodyFat, trend, advice, lastWeight, age,
    TYPES, PHASES, schedule, workout, steps, advance, progress, cycle, ladder, dayEaten, weekCheat, weekNo, loadFor, ACTS, actKcal, dayBudget, alternatives, weekSummary, reminders, FOOD, MEALS, EXCL, dayPlan, shopping, shopAmount, amount, mealTimes, nut, scaleMeal, pick, slotsFor };
})();
if (typeof module !== 'undefined') module.exports = LOGIC;
