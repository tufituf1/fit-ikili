/* Fit İkili — arayüz */
(() => {
  const L = LOGIC, $ = s => document.querySelector(s), KEY = 'fitikili.v1';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const tr = (n, d) => (+n).toFixed(d == null ? 1 : d).replace('.', ',');
  const numIn = v => { const x = parseFloat(String(v).replace(',', '.')); return isFinite(x) ? x : null; };
  const NATIVE = typeof Android !== 'undefined';
  const mem = {};
  const store = { get() { try { return localStorage.getItem(KEY); } catch (e) { return mem.v || null; } }, set(v) { try { localStorage.setItem(KEY, v); } catch (e) { mem.v = v; } } };

  let S = { v: 1, active: 0, profiles: [null, null], house: { excl: [], swaps: {}, shop: {}, myFoods: [] } };
  function norm(o) {
    o = o && typeof o === 'object' ? o : {};
    const ps = Array.isArray(o.profiles) ? o.profiles : [];
    const out = { v: 1, active: o.active === 1 ? 1 : 0, house: Object.assign({ excl: [], swaps: {}, shop: {} }, o.house || {}), profiles: [0, 1].map(i => {
      const p = ps[i]; if (!p || typeof p !== 'object' || !p.name || !(p.height > 0)) return null;
      const q = Object.assign({ sex: 'm', birth: 1990, job: 'masa', level: 'baslangic', pace: 'dengeli', wake: '07:00', sleep: '23:30', snacks: 1, walk: 0, eatBack: 0.5, mains: 'koa', calAdj: 0, diff: 0, startDate: L.today() }, p);
      ['weights', 'meas', 'workouts'].forEach(k => { if (!Array.isArray(q[k])) q[k] = []; });
      ['water', 'eaten', 'walked', 'extra', 'acts', 'swapEx', 'stepLog'].forEach(k => { if (!q[k] || typeof q[k] !== 'object') q[k] = {}; });
      if (!Array.isArray(q.week) || q.week.length !== 7) q.week = [1, 0, 1, 0, 1, 0, 0].map(on => ({ on: !!on, min: 30 }));
      if (!(q.startWeight > 0)) q.startWeight = q.weights.length ? q.weights[0].kg : 80;
      if (!(q.target > 0)) q.target = q.startWeight;
      return q;
    }) };
    if (!Array.isArray(out.house.excl)) out.house.excl = [];
    if (!Array.isArray(out.house.myFoods)) out.house.myFoods = [];
    if (!out.house.rem || typeof out.house.rem !== 'object') out.house.rem = {};
    if (!out.profiles[out.active] && out.profiles[1 - out.active]) out.active = 1 - out.active;
    return out;
  }
  try { const raw = store.get(); if (raw) S = norm(JSON.parse(raw)); } catch (e) { }
  const save = () => store.set(JSON.stringify(S));
  let ui = { pose: 'on', tab: 'bugun', sheet: null, day: L.today(), form: null, speed: 1, player: null, lib: 'alt', measKey: 'bel' };
  const P = () => S.profiles[S.active];
  const sexNow = () => (P() ? P().sex : (ui.form ? ui.form.sex : 'm'));
  const EMO = { k1: '🍳', k2: '🍅', k3: '🥣', k4: '🍓', k5: '🥬', k6: '🥪', k7: '🍯', a1: '🍗', a2: '🐟', a3: '🥒', a4: '🥗', a5: '🍲', a6: '🍖', a7: '🍛', a8: '🥘', a9: '🥗', a10: '🐠', a11: '🥦', a12: '🍝', a13: '🍆', a14: '🍲', a15: '🌯', a16: '🍄', s1: '🍏', s2: '🥛', s3: '🍌', s4: '🌰', s5: '🍨', s6: '🥚', s7: '🧀', s8: '🍑', s9: '🥜', s10: '🥤' };

  /* ---------- ilerleme fotoğrafları (IndexedDB) ---------- */
  const PH = { db: null, list: [], ok: true,
    open(cb) { try { const r = indexedDB.open('fitikili', 1); r.onupgradeneeded = () => r.result.createObjectStore('photos', { keyPath: 'id' }); r.onsuccess = () => { PH.db = r.result; PH.load(cb); }; r.onerror = () => { PH.ok = false; cb && cb(); }; } catch (e) { PH.ok = false; cb && cb(); } },
    load(cb) { try { const rq = PH.db.transaction('photos').objectStore('photos').getAll(); rq.onsuccess = () => { PH.list = rq.result || []; cb && cb(); }; rq.onerror = () => cb && cb(); } catch (e) { cb && cb(); } },
    put(o, cb) { try { const tx = PH.db.transaction('photos', 'readwrite'); tx.objectStore('photos').put(o); tx.oncomplete = () => PH.load(cb); tx.onerror = () => cb && cb(true); } catch (e) { cb && cb(true); } },
    del(id, cb) { try { const tx = PH.db.transaction('photos', 'readwrite'); tx.objectStore('photos').delete(id); tx.oncomplete = () => PH.load(cb); } catch (e) { cb && cb(); } },
    of(pose) { return PH.list.filter(x => x.pi === S.active && x.pose === pose).sort((a, b) => a.d < b.d ? -1 : 1); } };
  function shrink(file, cb) {
    const fr = new FileReader();
    fr.onload = () => { const im = new Image(); im.onload = () => { const m = 1100, k = Math.min(1, m / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); cb(c.toDataURL('image/jpeg', 0.82)); }; im.onerror = () => cb(null); im.src = fr.result; };
    fr.onerror = () => cb(null); fr.readAsDataURL(file);
  }
  const weightAt = (p, d) => { const w = p.weights.filter(x => x.d <= d); return w.length ? w[w.length - 1].kg : p.startWeight; };
  const fmtN = n => Math.round(n).toLocaleString('tr-TR');
  const stepsNative = () => { try { return NATIVE && Android.stepsAvailable && Android.stepsAvailable(); } catch (e) { return false; } };
  /* Telefonun adım sayarından gelen veriyi, otomatik sayımı açık olan profile işle */
  window.__steps = j => { try { const o = typeof j === 'string' ? JSON.parse(j) : j; let ch = false;
    S.profiles.forEach(p => { if (!p || !p.stepsOn) return; p.stepLog = p.stepLog || {}; Object.keys(o.days || {}).forEach(d => { if (d >= (p.stepsFrom || '0') && p.stepLog[d] !== o.days[d]) { p.stepLog[d] = o.days[d]; ch = true; } }); });
    if (ch) { save(); if (ui.tab === 'bugun' && !ui.form && !ui.sheet && !ui.player) keepScroll(render); } } catch (e) { } };
  window.__stepsPerm = ok => { const p = P(); if (!p) return; if (!ok) { p.stepsOn = false; save(); render(); openSheet({ type: 'msg', title: 'İzin verilmedi', body: 'Adımları otomatik saymak için "Fiziksel aktivite" iznine ihtiyaç var. Telefon ayarlarından Fit İkili için bu izni açıp tekrar deneyebilir ya da adımını elle girebilirsin.' }); } else render(); };
  function syncRem() {
    try { if (!NATIVE || !Android.setReminders) return; const p = P(), cfg = S.house.rem || {}; Android.setReminders(JSON.stringify(p && (cfg.w || cfg.water || cfg.weigh || cfg.walk) ? L.reminders(p, cfg) : [])); } catch (e) { }
  }

  /* ---------- ses / titreşim ---------- */
  let actx;
  function beep(f, ms) {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const o = actx.createOscillator(), g = actx.createGain();
      o.frequency.value = f; o.connect(g); g.connect(actx.destination);
      g.gain.setValueAtTime(0.18, actx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, actx.currentTime + ms / 1000);
      o.start(); o.stop(actx.currentTime + ms / 1000);
    } catch (e) { }
  }
  const buzz = ms => { try { NATIVE ? Android.vibrate(ms) : navigator.vibrate && navigator.vibrate(ms); } catch (e) { } };
  const awake = on => { try { NATIVE && Android.keepAwake(on); } catch (e) { } };

  /* ---------- sesli koç ---------- */
  const NUM = ['sıfır', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz', 'on', 'on bir', 'on iki', 'on üç', 'on dört', 'on beş', 'on altı', 'on yedi', 'on sekiz', 'on dokuz', 'yirmi', 'yirmi bir', 'yirmi iki', 'yirmi üç', 'yirmi dört', 'yirmi beş'];
  // İngilizce hareket adları Türkçe seslendirici için okunuşuyla
  const SAY = { squat: 'Skuat', goblet: 'Goblet skuat', bandsquat: 'Bantlı skuat', sumo: 'Sumo skuat', rdl: 'Romen dedlift', lunge: 'Geri lanç', pushup: 'Şınav', floorpress: 'Yerde göğüs pres', kickback: 'Trayseps kikbek', row: 'Eğilerek rov', curl: 'Baysıps körl', plank: 'Plenk', crunch: 'Mekik', deadbug: 'Ded bag', birddog: 'Börd dog', superman: 'Süpermen', jack: 'Camping cek', burpee: 'Börpi', thruster: 'Trastır' };
  const spk = ex => SAY[ex.id] || ex.name;
  const voice = () => (S.house.voice = S.house.voice || {});
  function say(text, flush, quick) {
    if (voice().off || !text) return;
    if (EL.on()) return EL.speak(text, flush, quick);
    sayLocal(text, flush);
  }
  function sayLocal(text, flush) {
    try {
      if (NATIVE && Android.speak) { Android.speak(text, !!flush); return; }
      if (window.speechSynthesis) { if (flush) speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'tr-TR'; u.rate = 1.05; speechSynthesis.speak(u); }
    } catch (e) { }
  }
  function hush() { EL.stop(); try { if (NATIVE && Android.stopSpeak) Android.stopSpeak(); else if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) { } }
  const ttsState = () => { try { return NATIVE && Android.ttsStatus ? Android.ttsStatus() : (window.speechSynthesis ? 1 : 3); } catch (e) { return 3; } };
  /* ElevenLabs: cümleler senin anahtarınla bir kez üretilir, telefonda saklanır, sonra internetsiz çalınır */
  const VOICES = [['Dp0YAknMdanx2IOVuLYL', 'Mehmet', 'genç, enerjik'], ['uxXY4QvpsdWFe6Yigtlq', 'Mustafa', 'güçlü, net'], ['W3uaElFBxHYNIC54Z4ty', 'Enes', 'canlı, samimi'], ['D2dHiTSPRx6l2bhKGmyJ', 'Dilara', 'kadın, sıcak']];
  const EL = (() => {
    const mem = new Map(), pend = new Map(), q = []; let db = null, dbTried = false, tok = 0, cur = null, err = '', model = 'eleven_v3';
    const conf = () => (S.house.el = S.house.el || {});
    const vid = () => conf().voice || VOICES[0][0];
    const key = t => vid() + '|' + t;
    const on = () => !!conf().key && !conf().dead;
    const waiters = [];
    function open(cb) {
      if (db || dbTried === 2) return cb(db); waiters.push(cb); if (dbTried) return; dbTried = 1;
      const fin = d => { db = d; dbTried = 2; waiters.splice(0).forEach(f => f(d)); };
      try { const r = indexedDB.open('fitikili-ses', 1); r.onupgradeneeded = () => r.result.createObjectStore('c'); r.onsuccess = () => fin(r.result); r.onerror = () => fin(null); } catch (e) { fin(null); }
    }
    const idbGet = k => new Promise(res => open(d => { if (!d) return res(null); try { const r = d.transaction('c').objectStore('c').get(k); r.onsuccess = () => res(r.result || null); r.onerror = () => res(null); } catch (e) { res(null); } }));
    const idbPut = (k, b) => open(d => { if (d) try { d.transaction('c', 'readwrite').objectStore('c').put(b, k); } catch (e) { } });
    function fetchOne(text, m) {
      const body = { text, model_id: m }; if (m === 'eleven_v3') body.language_code = 'tr';
      return fetch('https://api.elevenlabs.io/v1/text-to-speech/' + vid() + '?output_format=mp3_44100_128', { method: 'POST', headers: { 'xi-api-key': conf().key, 'Content-Type': 'application/json', 'Accept': 'audio/mpeg' }, body: JSON.stringify(body) });
    }
    function make(text) {
      return fetchOne(text, model).then(r => (!r.ok && (r.status === 400 || r.status === 422) && model === 'eleven_v3') ? (model = 'eleven_multilingual_v2', fetchOne(text, model)) : r).then(r => {
        if (!r.ok) { err = r.status === 401 ? 'Anahtar geçersiz ya da Text to Speech izni yok.' : r.status === 429 ? 'ElevenLabs şu an çok istek aldı, biraz sonra tekrar dener.' : r.status === 402 || r.status === 403 ? 'ElevenLabs hesabında kredi ya da yetki yetmiyor.' : 'ElevenLabs hata verdi (' + r.status + ').'; if (r.status === 401) { conf().dead = true; save(); } return null; }
        err = ''; return r.blob();
      }).catch(() => { err = 'İnternet yok; kayıtlı cümleler çalınır, yenileri üretilemez.'; return null; });
    }
    function get(text) {
      const k = key(text); if (mem.has(k)) return Promise.resolve(mem.get(k)); if (pend.has(k)) return pend.get(k);
      const pr = idbGet(k).then(b => b || make(text).then(nb => { if (nb) idbPut(k, nb); return nb; })).then(b => { pend.delete(k); if (!b) return null; const u = URL.createObjectURL(b); mem.set(k, u); return u; });
      pend.set(k, pr); return pr;
    }
    function next() { if (cur || !q.length) return; const a = cur = new Audio(q.shift()); const done = () => { if (cur === a) { cur = null; next(); } }; a.onended = a.onerror = done; const pr = a.play(); if (pr && pr.catch) pr.catch(done); }
    function stop() { tok++; q.length = 0; if (cur) { try { cur.pause(); } catch (e) { } cur = null; } }
    /* quick: sayım gibi anlık şeyler; hazır değilse sessiz geçilir, kısa bip yeter */
    function speak(text, flush, quick) {
      if (flush) stop(); const my = tok, u = mem.get(key(text));
      if (u) { q.push(u); return next(); }
      if (quick) { get(text); return beep(520, 60); }
      const t0 = Date.now(); get(text).then(url => { if (url && my === tok && Date.now() - t0 < 5000) { q.push(url); next(); } });
    }
    /* Antrenmanın bütün cümlelerini sırayla hazırla (aynı anda en çok 2 istek) */
    function warm(list) {
      const todo = list.filter((t, i) => t && list.indexOf(t) === i); let i = 0;
      const run = () => { if (i >= todo.length || !on()) return; get(todo[i++]).then(run); }; run(); run();
    }
    return { on, speak, stop, get, warm, conf, vid, err: () => err, reset: () => { conf().dead = false; err = ''; model = 'eleven_v3'; } };
  })();
  const TESTLINE = () => 'Merhaba ' + P().name + '. Bugünkü antrenmana hazır mısın?';
  /* Yedek metnine anahtar girmez */
  const dump = () => JSON.stringify(S, (k, v) => k === 'el' && v && v.key ? { voice: v.voice } : v);

  /* Bir adımın sözle tarifi: "12 tekrar, 10 kiloluk tek dambıl" */
  function describe(st) {
    if (!st) return '';
    let t = st.reps ? st.reps + ' tekrar' + (st.each ? ', her taraf' : '') : st.sec + ' saniye';
    if (st.tempo) t += st.tempo === 1 ? ', üç saniyede yavaş in' : ', yavaş in, altta bir saniye bekle';
    if (st.load) t += ', ' + (st.load.n === 1 ? 'tek ' : 'çift ') + st.load.kg + ' kiloluk dambıl';
    return t;
  }
  function tipFor(ex, n) {
    if (voice().noTips) return '';
    const errs = ex.err || [], hows = (ex.how || []).slice(1);
    const pick = n % 2 === 0 && hows.length ? hows[(n >> 1) % hows.length] : (errs.length ? 'Dikkat: ' + errs[(n >> 1) % errs.length].replace(/\s*\(.*?\)/g, '').toLocaleLowerCase('tr') + ' olmasın' : '');
    return pick ? ' ' + pick : '';
  }
  /* Tempo modu: figürün her döngüsü bir tekrardır */
  const BOTH = { deadbug: 1, birddog: 1 };   // tek döngüde iki tarafı da yapan hareketler
  const tempoOn = () => !S.house.tempoOff;
  function tempoInfo(st) { const perSide = st.each && !BOTH[st.id]; return { total: st.reps * (perSide ? 2 : 1), perSide }; }

  const TSC = [1, 0.72, 0.6];
  const use3d = () => window.RIG3 && RIG3.ok && !S.house.flat;
  const DRAW = (c, ex, t, w, h, o) => use3d() ? RIG3.draw(c, ex, t, w, h, Object.assign({ yaw: ui.yaw || 0 }, o)) : RIG.draw(c, ex, t, w, h, o);
  /* ---------- animasyon döngüsü ---------- */
  const t0 = performance.now(); let animT = 0, lastNow = t0;
  function sizeCanvas(c) { const w = c.clientWidth || 300, d = Math.min(2.5, window.devicePixelRatio || 1); const W = Math.round(w * d), H = Math.round(W * 0.75); if (c.width !== W) { c.width = W; c.height = H; } }
  let stillQ = [];
  function drawStills() {
    stillQ = [];
    document.querySelectorAll('canvas[data-still]').forEach(c => { const ex = EX.get(c.dataset.still); if (!ex) return; sizeCanvas(c); const o = { still: +c.dataset.f || 0, noTrace: 1, sex: sexNow() };
      if (use3d()) stillQ.push([c, ex, o]); else RIG.draw(c.getContext('2d'), ex, 0, c.width, c.height, o); });
    if (stillQ.length) { const vis = c => { const r = c.getBoundingClientRect(); return r.bottom > -50 && r.top < innerHeight + 300; }; stillQ.sort((a, b) => vis(b[0]) - vis(a[0])); stillQ.forEach(([c, ex, o]) => { if (!vis(c)) RIG.draw(c.getContext('2d'), ex, 0, c.width, c.height, o); }); }
  }
  function pumpStills() { const t0 = performance.now(); while (stillQ.length && performance.now() - t0 < 14) { const [c, ex, o] = stillQ.shift(); if (c.isConnected) RIG3.draw(c.getContext('2d'), ex, 0, c.width, c.height, o); } }
  function loop(now) {
    const dt = Math.min(0.1, (now - lastNow) / 1000); lastNow = now;
    const paused = ui.player && ui.player.paused;
    if (!paused) animT += dt * ui.speed;
    document.querySelectorAll('canvas[data-ex]').forEach(c => {
      const ex = EX.get(c.dataset.ex); if (!ex) return; if (ui.player && !c.closest('#player')) return;
      { const r = c.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight || !r.width) return; }
      sizeCanvas(c);
      const st = DRAW(c.getContext('2d'), ex, (animT - (+c.dataset.t0 || 0)) * (+c.dataset.sc || 1), c.width, c.height, { sex: sexNow() });
      const cue = c.parentNode.querySelector('.cue'); if (cue && cue.dataset.i !== String(st.i)) {
        cue.dataset.i = st.i; const b = st.f.br;
        cue.innerHTML = '<span class="br ' + (b || '') + '">' + (b === 'in' ? 'Nefes al' : b === 'out' ? 'Nefes ver' : 'Tut') + '</span><span>' + esc(st.f.cue || '') + '</span>';
      }
    });
    const pl = ui.player;
    if (pl && !pl.done && !pl.paused && pl.tempo) {
      const st = pl.steps[pl.i], ex = EX.get(st.id), T = RIG.total(ex) / TSC[st.tempo || 0], el = animT - pl.t0 - pl.lead, inf = pl.tempo;
      const done = Math.max(0, Math.floor(el / T)), ph = el < 0 ? 0 : (el % T) / T;
      const bar = $('#pphase'); if (bar) bar.style.width = (ph * 100) + '%';
      if (done !== pl.rep) {
        pl.rep = done;
        if (done >= inf.total) { say('Tamam.', true); setStep(pl.i + 1); }
        else {
          const side2 = inf.perSide && done >= st.reps, shown = inf.perSide ? (side2 ? done - st.reps : done) : done;
          const num = $('#prep'); if (num) { num.textContent = shown; num.classList.remove('tick'); void num.offsetWidth; num.classList.add('tick'); }
          const sd = $('#pside'); if (sd && inf.perSide) sd.textContent = side2 ? '2. taraf' : '1. taraf';
          if (done > 0) { if (inf.perSide && done === st.reps) say('Taraf değiştir.', true); else if (!voice().noCount) say(cnt(shown), true, true); else beep(520, 60); }
        }
      }
    }
    if (stillQ.length) pumpStills();
    requestAnimationFrame(loop);
  }

  /* ---------- simge seti: çam yeşili çizgi + mezura sarısı dolgu ---------- */
  const svg = d => '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>';
  const IC = {
    k: svg('<circle class="fl" cx="12" cy="12" r="3.3"/><path d="M12 3.5c4.8 0 8.5 3.2 8.5 8S17 20.5 12 20.5 3.5 17 3.5 12 7 3.5 12 3.5z"/><circle cx="12" cy="12" r="3.3"/>'),
    o: svg('<path class="fl" d="M3.5 12h17a8.5 8.5 0 0 1-17 0z"/><path d="M3.5 12h17a8.5 8.5 0 0 1-17 0zM9 8.5c0-1.800 1.200-1.800 1.200-3.600M14 8.5c0-1.800 1.200-1.800 1.200-3.600"/>'),
    a: svg('<circle class="fl" cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="4"/><path d="M2 6v12M22 6v12"/>'),
    s: svg('<path class="fl" d="M12 8.5c-2.200-1.700-6.500-1-6.500 4 0 4.500 3.300 8 6.500 8s6.500-3.500 6.500-8c0-5-4.300-5.700-6.500-4z"/><path d="M12 8.5c-2.200-1.700-6.500-1-6.500 4 0 4.500 3.300 8 6.500 8s6.500-3.500 6.500-8c0-5-4.300-5.700-6.500-4zM12 8.5c0-2.200 1.200-3.800 3.300-4.500"/>'),
    x: svg('<circle class="fl" cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="8.5"/><path d="M12 8v8M8 12h8"/>'),
    su: svg('<path class="fl" d="M12 3.5c3.600 4.600 6 7.600 6 11a6 6 0 0 1-12 0c0-3.400 2.400-6.400 6-11z"/><path d="M12 3.5c3.600 4.600 6 7.600 6 11a6 6 0 0 1-12 0c0-3.400 2.400-6.400 6-11z"/>'),
    adim: svg('<path class="fl" d="M2.5 16h19v3h-19z"/><path d="M2.5 19v-8l4 1.500 3-4.500 4.500 5.500 5 1.500c1.700.5 2.500 1.500 2.500 4zM2.5 16h19M11 10.500l1.500-1M12.800 12.700l1.500-1"/>'),
    akt: svg('<path class="fl" d="M13.5 3L5 13.500h6L9.5 21 19 10.500h-6z"/><path d="M13.5 3L5 13.500h6L9.5 21 19 10.500h-6z"/>'),
    kilo: svg('<path class="fl" d="M7.5 10a4.500 4.500 0 0 1 9 0z"/><rect x="3.5" y="3.5" width="17" height="17" rx="3.5"/><path d="M7.5 10a4.500 4.500 0 0 1 9 0zM12 10l1.800-2.500"/>'),
    yuru: svg('<circle class="fl" cx="13" cy="4.5" r="2.200"/><circle cx="13" cy="4.5" r="2.200"/><path d="M12.500 9l-3 4.500 3.500 2.500.5 5M9.500 13.500L7.500 21M12.500 9l3.500 3 3 .5"/>'),
    ozet: svg('<path class="fl" d="M10.500 8h3.500v12h-3.500z"/><path d="M4 13h3.500v7H4zM10.500 8H14v12h-3.500zM17 4h3.500v16H17zM2.500 20h19"/>'),
    fullA: svg('<path class="fl" d="M5 8h3v8H5zM16 8h3v8h-3z"/><path d="M5 8h3v8H5zM16 8h3v8h-3zM8 12h8M2.500 10v4M21.500 10v4"/>'),
    upper: svg('<path class="fl" d="M8 13c1.500-2.500 5-2.800 6.500-.5L12 16z"/><path d="M5.500 20c-1-3-.5-6 2-8l2-7.500 3.500.5-1 6.500c1.500-2 5-2 6.500.5 1.200 2 1 5 .5 8z"/>'),
    lower: svg('<path class="fl" d="M13.500 17h7v3.500h-7z"/><path d="M8 3.500v6.500l5.500 4.500v6h7V17h-2.500v-4L12 8V3.500z"/>'),
    hiit: svg('<path class="fl" d="M12 20.500c-3.500 0-6-2.500-6-6 0-3 2-4.700 3-7.200.5 2 1.500 3.200 2.700 3.700C11.200 8 12.200 5.500 14 3c.6 3.600 4 6.200 4 11.500 0 3.800-2.500 6-6 6z"/><path d="M12 20.500c-3.500 0-6-2.500-6-6 0-3 2-4.700 3-7.200.5 2 1.500 3.200 2.700 3.700C11.200 8 12.200 5.500 14 3c.6 3.600 4 6.200 4 11.500 0 3.800-2.500 6-6 6z"/>'),
    cardio: svg('<path class="fl" d="M4.500 3h3v6h-3zM16.500 3h3v6h-3z"/><path d="M4.500 3h3v6h-3zM16.500 3h3v6h-3zM6 9c0 8 3 11.500 6 11.500S18 17 18 9"/>'),
    dinlen: svg('<path class="fl" d="M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10z"/><path d="M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10z"/>')
  };
  IC.ses = svg('<path class="fl" d="M4 9.5h3.500L12 5.500v13L7.500 14.500H4z"/><path d="M4 9.5h3.500L12 5.500v13L7.500 14.500H4zM15.500 9a4 4 0 0 1 0 6M18 6.500a7.500 7.500 0 0 1 0 11"/>');
  IC.sessiz = svg('<path d="M4 9.5h3.500L12 5.500v13L7.500 14.500H4zM16 9.500l5 5M21 9.500l-5 5"/>');
  IC.kacamak = svg('<path class="fl" d="M4 20l8-15 8 15z"/><path d="M4 20l8-15 8 15zM8 12.500c1.500 1 2.500-1 4 0s2.500 1.500 4 0M10.500 17h.01M14 16h.01"/>');
  IC.fullB = IC.fullA; IC.s1 = IC.s; IC.s2 = IC.s;
  const tile = (name, tone) => '<div class="it ' + (tone || '') + '">' + (IC[name] || '') + '</div>';
  const prefersStill = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  /* Çizimden sonra: cetveller önceki değerden yenisine kayar, büyük rakamlar sayar */
  const prev = {};
  function animateIn() {
    const still = prefersStill();
    document.querySelectorAll('[data-w]').forEach(el => { const k = el.dataset.k, to = +el.dataset.w; if (still || !k) { el.style.width = to + '%'; return; } el.style.width = (prev[k] == null ? 0 : prev[k]) + '%'; prev[k] = to; requestAnimationFrame(() => requestAnimationFrame(() => { el.style.width = to + '%'; })); });
    document.querySelectorAll('[data-n]').forEach(el => { const k = el.dataset.k, to = +el.dataset.n, from = prev[k] == null ? to : prev[k]; prev[k] = to; if (still || from === to) { el.textContent = fmtN(to); return; }
      const t0 = performance.now(), step = now => { const u = Math.min(1, (now - t0) / 520), e = 1 - Math.pow(1 - u, 3); el.textContent = fmtN(from + (to - from) * e); if (u < 1 && el.isConnected) requestAnimationFrame(step); }; requestAnimationFrame(step); });
  }

  /* ---------- parçalar ---------- */
  const ICON = {
    bugun: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.500 17.5L5 19"/></svg>',
    antrenman: '<svg viewBox="0 0 24 24"><path d="M6 7v10M3 9.500v5M18 7v10M21 9.500v5M6 12h12"/></svg>',
    beslenme: '<svg viewBox="0 0 24 24"><path d="M7 3v8a2 2 0 0 0 2 2v8M5 3v5M9 3v5M16 21v-7c-2 0-3-2-3-5s1.500-6 3-6z"/></svg>',
    takip: '<svg viewBox="0 0 24 24"><path d="M3 20h18M5 16l4-5 4 3 6-8"/></svg>',
    profil: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/></svg>'
  };
  const TABS = [['bugun', 'Bugün'], ['antrenman', 'Antrenman'], ['beslenme', 'Beslenme'], ['takip', 'Takip'], ['profil', 'Profil']];
  const SHORT = { fullA: 'Tüm A', fullB: 'Tüm B', upper: 'Üst', lower: 'Alt', hiit: 'HIIT', cardio: 'İp' };
  const whoSwitch = () => '<div class="who">' + S.profiles.map((p, i) => '<button class="' + (i === S.active ? 'on' : '') + '" data-a="who" data-v="' + i + '">' + (p ? esc(p.name) : '+ Eşim') + '</button>').join('') + '</div>';
  const top = (title, sub) => '<div class="top"><div><div class="date">' + esc(sub) + '</div><h1>' + esc(title) + '</h1></div>' + whoSwitch() + '</div>';
  const doneOn = (p, d) => p.workouts.find(w => w.d === d);
  const prettyDay = d => L.DAYS[L.dow(d)] + ', ' + L.fmtDate(d);

  function weekStrip(p, selDay, act) {
    const sch = L.schedule(p), mon = L.monday(selDay || L.today()), td = L.today();
    return '<div class="week">' + sch.map((t, i) => {
      const tc = t ? ' w-' + t : '';
      const d = L.addDays(mon, i), dn = doneOn(p, d);
      return '<button data-a="' + act + '" data-v="' + d + '" class="' + (d === td ? 'today ' : '') + (selDay === d && act === 'day' ? 'sel ' : '') + (dn ? 'done ' : '') + (t ? '' : 'off') + tc + '"><div class="d">' + L.DAYS_S[i] + '</div><div class="t">' + (dn ? '✓' : t ? SHORT[t] : '–') + '</div></button>';
    }).join('') + '</div>';
  }
  const partMin = list => Math.max(1, Math.round(list.reduce((t, x) => t + x.sec + 6, 0) / 60));
  const PART = { warm: ['Bölüm 1', 'isinma'], main: ['Bölüm 2', 'kuvvet'], cool: ['Bölüm 3', 'esneme'] };
  const secHead = (k, t, list, sub) => '<div class="parthd ' + k + '"><span class="pn">' + PART[k][0] + '</span><div class="grow"><b>' + t + '</b><div class="tiny mute">' + sub + '</div></div>' + (list ? '<span class="pill">~' + partMin(list) + ' dk</span>' : '') + '</div>';
  function exRow(b, i, swap) {
    const ex = EX.get(b.id);
    if (swap === true && b.orig) { const amt2 = b.sets && !b.circuit ? (b.sets + ' × ' + (b.reps ? b.reps + (b.each ? ' (her taraf)' : '') + ' tekrar' : b.sec + ' sn')) : (b.sec + ' sn');
      return '<div class="exl" style="padding:0"><button class="exl grow" style="border:0" data-a="ex" data-v="' + ex.id + '"><canvas data-still="' + ex.id + '" data-f="' + (ex.frames.length > 1 ? 1 : 0) + '"></canvas><div class="grow"><div class="nm">' + esc(ex.name) + (b.id !== b.orig ? ' <span class="pill p1">değiştirildi</span>' : b.chg ? ' <span class="pill ' + (b.chg === 'hafif hafta' ? '' : 'acc') + '">' + b.chg + '</span>' : '') + '</div><div class="small mute">' + amt2 + (b.load ? ', ' + b.load.txt : '') + (b.tTxt ? ', ' + b.tTxt.toLocaleLowerCase('tr') : '') + '</div></div></button><button class="swapb" data-a="swapex" data-v="' + b.orig + '" aria-label="Hareketi değiştir">⇄</button></div>'; }
    const amt = b.sets ? (b.sets + ' × ' + (b.reps ? b.reps + (b.each ? ' (her taraf)' : '') + ' tekrar' : b.sec + ' sn')) : (b.sec + ' sn');
    return '<button class="exl" data-a="ex" data-v="' + ex.id + '"><canvas data-still="' + ex.id + '" data-f="' + (ex.frames.length > 1 ? 1 : 0) + '"></canvas><div class="grow"><div class="nm">' + esc(ex.name) + '</div><div class="small mute">' + amt + (b.load ? ', ' + b.load.txt : '') + (b.note ? ', ' + esc(b.note) : '') + (b.fin ? ', bitiriş' : '') + '</div></div><span class="chev"><span class="cv"></span></span></button>';
  }
  function mealRow(p, date, r, open) {
    const eaten = (p.eaten[date] || {})[r.slot], tm = L.mealTimes(p)[r.slot] || '';
    let h = '<div class="meal ' + (eaten ? 'eaten ' : '') + (open ? 'open' : '') + '"><div class="mt">' + (IC[r.slot] || IC.s) + '<b>' + tm + '</b><span>' + esc(r.label) + '</span></div><div class="grow"><div class="row between" style="align-items:flex-start"><div class="nm">' + esc(r.meal.name) + '</div><span class="small num" style="white-space:nowrap">' + Math.round(r.n.k) + ' kcal</span></div>';
    if (open) {
      h += '<ul class="ing">' + r.ing.map(([id, g]) => '<li><span>' + esc(L.FOOD[id][0]) + '</span><span>' + L.amount(id, g) + '</span></li>').join('') + '</ul>';
      if (r.meal.how) h += '<p class="small mute" style="margin-top:8px">' + esc(r.meal.how) + '</p>';
      h += '<div class="row between" style="margin-top:8px"><span class="tiny mute">P ' + Math.round(r.n.p) + ' g, K ' + Math.round(r.n.c) + ' g, Y ' + Math.round(r.n.f) + ' g</span><button class="btn ghost sm" data-a="swap" data-v="' + date + '|' + r.slot + '">Değiştir ↻</button></div>';
    }
    return h + '</div><button class="chk ' + (eaten ? 'on' : '') + (ui.pop === date + '|' + r.slot ? ' pop' : '') + '" data-a="eat" data-v="' + date + '|' + r.slot + '" aria-label="Yedim"></button></div>';
  }
  const extrasOf = (p, d) => (p.extra && p.extra[d]) || [];
  const myFoods = () => (S.house.myFoods = S.house.myFoods || []);
  const foodCalc = (x, g) => ({ k: x.k * g / 100, p: x.p * g / 100, c: x.c * g / 100, f: x.f * g / 100 });
  const unitTxt = (x, g) => { const q = Math.round(g / x.g * 10) / 10; return String(q).replace('.', ',') + ' ' + x.u + (x.custom ? '' : ' (' + Math.round(g) + ' g)'); };
  function extraRows(p, date) {
    return extrasOf(p, date).map((e, i) => '<div class="meal"><div class="mt">' + IC.x + '<b>+</b><span>Ekstra</span></div><div class="grow"><div class="row between" style="align-items:flex-start"><div class="nm">' + esc(e.n) + '</div><span class="small num" style="white-space:nowrap">' + Math.round(e.k) + ' kcal</span></div><div class="tiny mute">' + esc(e.a) + ', P ' + Math.round(e.p) + ' g, K ' + Math.round(e.c) + ' g, Y ' + Math.round(e.f) + ' g</div></div><button class="mute" style="padding:8px" data-a="xdel" data-v="' + date + '|' + i + '" aria-label="Sil">✕</button></div>').join('') +
      '<div class="meal" style="justify-content:center"><button class="btn ghost sm" data-a="xadd" data-v="' + date + '">+ Liste dışı bir şey yedim</button></div>';
  }
  function kcalCard(p, date) {
    const plan = L.dayPlan(p, date, S.house), e = p.eaten[date] || {};
    const ex = extrasOf(p, date), exK = ex.reduce((s, x) => s + x.k, 0);
    const eat = plan.rows.filter(r => e[r.slot]).map(r => r.n).concat(ex).reduce((s, r) => ({ k: s.k + r.k, p: s.p + r.p, c: s.c + r.c, f: s.f + r.f }), { k: 0, p: 0, c: 0, f: 0 });
    const B = L.dayBudget(p, date), t = { kcal: B.kcal, protein: B.protein, carb: B.carb, fat: B.fat }, fr = Math.min(1, eat.k / t.kcal), C = 2 * Math.PI * 44;
    const mac = (n, v, tg, col) => '<div class="macro"><span>' + n + '</span><div class="bar"><i data-k="m' + n[0] + '" data-w="' + Math.min(100, v / tg * 100) + '" style="width:0;background:' + col + '"></i></div><span class="num">' + Math.round(v) + ' / ' + tg + ' g</span></div>';
    const over = eat.k > t.kcal + 5, left = Math.abs(Math.round(t.kcal - eat.k));
    const wc = over && B.t.cheatWeek ? L.weekCheat(p, date, S.house) : null, covered = wc && wc.left >= 0;
    return '<div class="card"><div class="kline' + (over && !covered ? ' over' : '') + '"><b data-k="kcal" data-n="' + left + '">' + fmtN(left) + '</b><span>' + (over ? (covered ? 'kcal fazla, kaçamak bütçenden karşılandı' : 'kcal fazla') : 'kcal kaldı') + '</span></div>' +
      '<div class="ruler' + (over && !covered ? ' over' : '') + '"><i data-k="ruler" data-w="' + (fr * 100) + '" style="width:0"></i></div><div class="rscale"><span>0</span><span>' + fmtN(t.kcal / 2) + '</span><span>' + fmtN(t.kcal) + ' kcal</span></div>' +
      mac('Protein', eat.p, t.protein, 'var(--pine)') + mac('Karbonhidrat', eat.c, t.carb, 'var(--tape-d)') + mac('Yağ', eat.f, t.fat, 'var(--water)') +
      '<p class="tiny mute" style="margin-top:10px">Hedef ' + fmtN(B.t.kcal) + ' kcal' + (B.burned ? ', aktiviteden +' + B.add + ' kcal' : '') + '. Bugünkü plan ' + fmtN(plan.sum.k) + ' kcal ve ' + Math.round(plan.sum.p) + ' g protein' + (exK ? ', liste dışı ' + Math.round(exK) + ' kcal' : '') + '.</p></div>';
  }

  /* ---------- sekmeler ---------- */
  function vBugun() {
    const p = P(), td = L.today(), sch = L.schedule(p), type = sch[L.dow(td)], dn = doneOn(p, td), t = L.targets(p);
    let h = top('Merhaba, ' + p.name, prettyDay(td));
    { const dw = L.dow(td); if (dw === 6 || dw === 0) { const mon = dw === 0 ? L.addDays(L.monday(td), -7) : L.monday(td); if (p.startDate <= L.addDays(mon, 6) && (p.workouts.length || p.weights.length > 1)) h += '<button class="card" style="width:100%;text-align:left" data-a="week" data-v="' + mon + '"><div class="row between"><div class="row">' + tile('ozet', 'y') + '<div><div class="eyebrow" style="margin:0">' + (dw === 0 ? 'Geçen hafta' : 'Bu hafta') + '</div><div class="h2">Haftalık özetin hazır</div></div></div><span class="chev" style="font-size:22px;color:var(--mute)"><span class="cv"></span></span></div></button>'; } }
    const adv = L.advice(p);
    if (adv) h += '<div class="note"><b>Plan ayarı önerisi</b><br>' + esc(adv.msg) + '<div class="row" style="margin-top:10px"><button class="btn sm" data-a="adj" data-v="' + adv.delta + '">Uygula</button><button class="btn sm sec2" data-a="adj" data-v="0">Şimdilik kalsın</button></div></div>';
    if (type) {
      const w = L.workout(p, type, p.week[L.dow(td)].min, { d: td });
      h += '<div class="card hero t-' + type + '"><div class="in"><div class="eyebrow row" style="gap:7px">' + IC[type] + 'Bugünkü antrenman, ' + w.phaseName.toLocaleLowerCase('tr') + ' haftası</div><div class="h2">' + w.title + '</div><div class="meta">' + w.min + ' dk, ~' + w.kcal + ' kcal, ' + w.focus + '</div>' +
        (dn ? '<span class="pill grn">✓ Tamamlandı</span> <button class="btn sm" style="margin-left:6px" data-a="wk" data-v="' + td + '">Tekrar</button>' : '<button class="btn" data-a="wk" data-v="' + td + '">Antrenmanı aç</button><button class="btn ghost sm" style="display:flex;margin-top:6px;padding:0" data-a="quick">Bugün 10 dakikam var</button>') + '</div><canvas data-ex="' + w.blocks[0].id + '"></canvas></div>';
    } else {
      h += '<div class="card hero rest"><div class="in"><div class="eyebrow row" style="gap:7px">' + IC.dinlen + 'Bugün dinlenme günü</div><div class="h2">Kaslar dinlenirken büyür</div><div class="meta">' + (p.walk ? 'Bugün yalnızca ' + p.walk + ' dakikalık günlük yürüyüşün var.' : '30 dk tempolu yürüyüş ya da 8.000 adım hedefle.') + ' İstersen serbest antrenman da açabilirsin.</div><button class="btn" data-a="free">Serbest antrenman</button></div></div>';
    }
    h += weekStrip(p, td, 'wk');
    h += kcalCard(p, td);
    const plan = L.dayPlan(p, td, S.house);
    h += '<div class="card flush">' + plan.rows.map(r => mealRow(p, td, r, false)).join('') + extraRows(p, td) + '</div>';
    const wt = p.water[td] || 0;
    h += '<div class="card"><div class="row between"><div class="row">' + tile('su', 'b') + '<div><div class="eyebrow">Su</div><div class="h2 num">' + String(Math.round(wt * 25) / 100).replace('.', ',') + ' / ' + tr(t.water * 0.25, 1) + ' L</div></div></div><span class="pill">' + wt + ' / ' + t.water + ' bardak</span></div><div class="water">' +
      Array.from({ length: Math.max(t.water, wt) }, (_, i) => '<button class="' + (i < wt ? 'on' : '') + (ui.pop === 'w' + (i + 1) ? ' fill' : '') + '" data-a="water" data-v="' + (i + 1) + '" aria-label="' + (i + 1) + '. bardak"></button>').join('') + '</div></div>';
    if (t.cheatWeek) { const wc = L.weekCheat(p, td, S.house), neg = wc.left < 0;
      h += '<div class="card"><div class="row between"><div class="row">' + tile('kacamak', 'r') + '<div><div class="eyebrow">Bu haftanın kaçamak bütçesi</div><div class="h2 num"' + (neg ? ' style="color:var(--red)"' : '') + '>' + fmtN(Math.abs(wc.left)) + ' kcal ' + (neg ? 'aşıldı' : 'kaldı') + '</div></div></div><span class="pill">' + fmtN(wc.pool) + ' kcal</span></div><div class="ruler sm' + (neg ? ' over' : '') + '"><i data-k="cheat" data-w="' + Math.min(100, wc.used / wc.pool * 100) + '" style="width:0"></i></div><p class="tiny mute" style="margin-top:8px">Günlük hakkını aştığın her kalori buradan düşer; pazartesi yenilenir. Bütçe içinde kaldıkça planın bozulmaz.</p></div>'; }
    { const n = (p.stepLog || {})[td] || 0, goal = p.stepGoal || 8000, nat = stepsNative();
      h += '<div class="card"><div class="row between"><div class="row">' + tile('adim', 'y') + '<div><div class="eyebrow" style="margin:0">Adım</div><div class="h2 num">' + fmtN(n) + ' <span class="mute" style="font-weight:600;font-size:14px">/ ' + fmtN(goal) + '</span></div></div></div><button class="btn sec2 sm" data-a="stepman">Elle gir</button></div>' +
        '<div class="ruler sm"><i data-k="steps" data-w="' + Math.min(100, n / goal * 100) + '" style="width:0"></i></div>' +
        (nat ? '<div class="row between" style="margin-top:10px"><span class="small mute">' + (p.stepsOn ? 'Telefonun adım sayarından otomatik alınıyor' : 'Telefonun adım sayarından otomatik al') + '</span><button class="tog ' + (p.stepsOn ? 'on' : '') + '" data-a="stepauto" aria-label="Otomatik adım"><i></i></button></div>' : (NATIVE ? '<div class="tiny mute" style="margin-top:8px">Bu telefonda adım sensörü bulunamadı; adımını elle girebilirsin.</div>' : '')) + '</div>'; }
    { const acts = (p.acts || {})[td] || [];
      h += '<div class="card"><div class="row between"><div class="row">' + tile('akt', 'r') + '<div><div class="eyebrow">Program dışı aktivite</div><div class="h2 num">' + acts.reduce((a, x) => a + x.k, 0) + ' kcal</div></div></div><button class="btn sec2 sm" data-a="actadd">+ Aktivite</button></div>' +
        acts.map((x, i) => '<div class="row between small" style="padding:8px 0 0;margin-top:8px;border-top:1px solid var(--line)"><span><b>' + esc(x.n) + '</b>' + (x.min ? ', ' + x.min + ' dk' : '') + '</span><span class="row" style="gap:6px"><span class="num">' + x.k + ' kcal</span><button class="mute" style="padding:4px 6px" data-a="actdel" data-v="' + i + '" aria-label="Sil">✕</button></span></div>').join('') +
        (acts.length ? '' : '<div class="small mute" style="margin-top:6px">Koşu, halı saha, masa tenisi gibi program dışı hareketlerini buraya ekle.</div>') + '</div>'; }
    if (p.walk) { const wd = (p.walked || {})[td]; h += '<div class="card"><div class="row between"><div class="row">' + tile('yuru', 'g') + '<div><div class="eyebrow" style="margin:0">Günlük yürüyüş</div><div class="h2">' + p.walk + ' dk tempolu</div><div class="small mute">~' + t.walkKcal + ' kcal, konuşabildiğin ama şarkı söyleyemediğin tempo</div></div></div><button class="chk ' + (wd ? 'on' : '') + '" data-a="walk" aria-label="Yürüdüm"></button></div></div>'; }
    const lw = p.weights[p.weights.length - 1];
    h += '<div class="card"><div class="row between"><div class="row">' + tile('kilo', 'g') + '<div><div class="eyebrow">Kilo</div><div class="h2 num">' + tr(t.w) + ' kg</div><div class="small mute">' + (lw ? 'Son tartı ' + L.fmtDate(lw.d) : 'Başlangıç') + ', hedef ' + tr(p.target) + ' kg</div></div></div><button class="btn sec2 sm" data-a="addw">Tartı gir</button></div></div>';
    return h;
  }

  function vAntrenman() {
    const p = P(), sch = L.schedule(p), mon = L.monday(L.today()), td = L.today();
    const cy = L.cycle(p), PH = L.PHASES;
    let h = top('Antrenman', 'Blok ' + (cy.block + 1) + ', hafta ' + (cy.ph + 1) + '/4');
    h += '<div class="card"><div class="eyebrow">' + (cy.wk + 1) + '. hafta</div><div class="h2">' + PH[cy.ph].n + ' haftası</div>' +
      '<div class="blocks">' + PH.map((x, i) => '<div class="bk' + (i < cy.ph ? ' done' : i === cy.ph ? ' on' : '') + '"><i></i><span>' + x.n + '</span></div>').join('') + '</div>' +
      '<p class="small mute" style="margin-top:10px">' + PH[cy.ph].d + '</p><p class="tiny mute" style="margin-top:6px">Ana hareketler 4 haftada bir değişir; yardımcı hareketler, ısınma ve esneme her hafta döner. Ağırlık ve tekrarlar, antrenman sonunda verdiğin cevaba göre her hareket için ayrı ilerler.</p></div>';
    h += '<div class="card flush">';
    sch.forEach((t, i) => {
      const d = L.addDays(mon, i), dn = doneOn(p, d);
      if (!t) { h += '<div class="exl"><div style="width:44px;text-align:center" class="small mute"><b>' + L.DAYS_S[i] + '</b></div><div class="grow mute small">Dinlenme, yürüyüş</div></div>'; return; }
      const w = L.workout(p, t, p.week[i].min, { d });
      h += '<button class="exl" data-a="wk" data-v="' + d + '"><div class="daybadge t-' + t + '"><b>' + L.DAYS_S[i] + '</b>' + (d === td ? '<div class="tiny">bugün</div>' : '') + '</div><div class="grow"><div class="nm row" style="gap:7px">' + IC[t] + w.title + '</div><div class="small mute">' + w.min + ' dk, ~' + w.kcal + ' kcal, ' + w.focus + '</div></div>' + (dn ? '<span class="pill grn">✓</span>' : '<span class="chev"><span class="cv"></span></span>') + '</button>';
    });
    h += '</div>';
    { const pr = L.progress(p).slice(0, 6), fp = o => (o.kg ? o.kg + ' kg × ' : '') + (o.reps ? o.reps + ' tekrar' : o.sec + ' sn') + (o.t === 1 ? ', yavaş iniş' : o.t === 2 ? ', yavaş + bekleme' : '');
      h += '<div class="sec">Gelişim</div><div class="card flush">' + (pr.length ? pr.map(x => { const e = EX.get(x.id); return '<button class="exl" data-a="ex" data-v="' + x.id + '"><canvas data-still="' + x.id + '" data-f="' + (e.frames.length > 1 ? 1 : 0) + '"></canvas><div class="grow"><div class="nm">' + esc(x.name) + '</div><div class="small mute">' + fp(x.first) + ' <span class="arr">→</span> <b class="ink">' + fp(x.now) + '</b></div></div><span class="pill">' + x.n + ' kez</span></button>'; }).join('') : '<p class="small mute" style="padding:14px 16px">İlk antrenmanını bitirince her hareketin başlangıç ve şimdiki ağırlığı/tekrarı burada görünür.</p>') + '</div>'; }
    h += '<div class="card"><div class="eyebrow">Evdeki ekipman</div><div style="display:flex;flex-wrap:wrap;gap:6px"><span class="pill">2 × 10 kg dambıl</span><span class="pill">2 × 5 kg dambıl</span><span class="pill">2 × 2 kg dambıl</span><span class="pill">Direnç bandı</span><span class="pill">Atlama ipi</span></div><p class="small mute" style="margin-top:8px">Ağırlığı ve tekrarı uygulama ayarlıyor: antrenman sonunda \u201cKolaydı / Tam kıvamında / Çok zordu\u201d cevabına göre her hareket ayrı ilerler. Bulgar split squat, kalça itişi, tek kol row ve dips için sağlam bir koltuk ya da sandalye yeter.</p></div>';
    h += '<div class="sec">Hareket kütüphanesi</div><div class="seg wrap" style="margin-bottom:10px">' + Object.keys(EX.CATS).map(c => '<button class="' + (ui.lib === c ? 'on' : '') + '" data-a="lib" data-v="' + c + '">' + EX.CATS[c] + '</button>').join('') + '</div>';
    h += '<div class="card flush">' + EX.list.filter(e => e.cat === ui.lib).map(ex => '<button class="exl" data-a="ex" data-v="' + ex.id + '"><canvas data-still="' + ex.id + '" data-f="' + (ex.frames.length > 1 ? 1 : 0) + '"></canvas><div class="grow"><div class="nm">' + esc(ex.name) + '</div><div class="small mute">' + esc(ex.musTxt) + '</div></div><span class="chev"><span class="cv"></span></span></button>').join('') + '</div>';
    return h;
  }

  function vBeslenme() {
    const p = P(), d = ui.day, plan = L.dayPlan(p, d, S.house), t = plan.t;
    let h = top('Beslenme', prettyDay(d));
    h += weekStrip(p, d, 'day').replace(/<div class="t">[^<]*<\/div>/g, '');
    h += kcalCard(p, d);
    h += '<div class="card flush">' + plan.rows.map(r => mealRow(p, d, r, true)).join('') + extraRows(p, d) + '</div>';
    h += '<button class="btn grn wide" data-a="shop">Haftalık alışveriş listesi</button>';
    h += '<p class="small mute" style="margin:12px 2px 0">Yemekler ikiniz için ortaktır, porsiyonlar kişiye göre hesaplanır. Gramajlar çiğ ağırlıktır. Çay, kahve (şekersiz), su ve çiğ yeşillik serbesttir.</p>';
    return h;
  }

  function vTakip() {
    const p = P(), t = L.targets(p), lost = p.startWeight - t.w, lm = p.meas[p.meas.length - 1], bf = L.bodyFat(p, lm);
    const trd = L.trend(p);
    let h = top('Takip', 'Kilo ve ölçüler');
    h += '<button class="btn grn wide" style="margin-bottom:12px" data-a="week">Haftalık özeti gör</button>';
    h += '<div class="stats"><div class="stat"><b>' + tr(t.w) + '</b><span>şu an (kg)</span></div><div class="stat"><b class="' + (lost > 0 ? 'down' : '') + '">' + (lost > 0 ? '−' : lost < 0 ? '+' : '') + tr(Math.abs(lost)) + '</b><span>toplam değişim</span></div><div class="stat"><b>' + tr(Math.max(0, t.w - p.target)) + '</b><span>hedefe kalan</span></div>' +
      '<div class="stat"><b>' + tr(t.bmi) + '</b><span>VKİ, ' + L.bmiLabel(t.bmi) + '</span></div><div class="stat"><b>' + (bf ? '%' + tr(bf, 0) : '–') + '</b><span>yağ oranı (tahmini)</span></div><div class="stat"><b>' + (trd != null ? (trd > 0 ? '+' : '−') + tr(Math.abs(trd), 2) : '–') + '</b><span>kg / hafta</span></div></div>';
    h += '<div class="card"><div class="row between" style="margin-bottom:8px"><div class="h2">Kilo</div><button class="btn sm" data-a="addw">+ Tartı</button></div>' +
      (p.weights.length ? '<canvas class="chart" id="chW"></canvas>' : '<div class="empty">İlk tartını gir; grafik burada oluşacak.<br>Her sabah aynı saatte, aç karnına tartılmak en tutarlı sonucu verir.</div>') +
      (t.eta ? '<div class="small mute" style="margin-top:8px">Bu tempoda hedefe tahmini varış: <b style="color:var(--ink)">' + L.fmtDate(t.eta) + ' ' + L.parse(t.eta).getFullYear() + '</b> (haftada ~' + tr(t.rate, 2) + ' kg)</div>' : '') + '</div>';
    if (p.weights.length) h += '<div class="card flush"><div class="scrollx"><table class="tbl" style="margin:4px 10px;width:calc(100% - 20px)"><tr><th>Tarih</th><th>Kilo</th><th>Fark</th><th></th></tr>' + p.weights.slice().reverse().slice(0, 8).map((x, i, a) => { const pr = a[i + 1], df = pr ? x.kg - pr.kg : x.kg - p.startWeight; return '<tr><td>' + L.fmtDate(x.d) + '</td><td class="num">' + tr(x.kg) + '</td><td class="' + (df < 0 ? 'down' : df > 0 ? 'up' : '') + '">' + (df > 0 ? '+' : df < 0 ? '−' : '') + tr(Math.abs(df)) + '</td><td><button class="mute" data-a="delw" data-v="' + x.d + '" aria-label="Sil">✕</button></td></tr>'; }).join('') + '</table></div></div>';
    const MK = [['bel', 'Bel'], ['kalca', 'Kalça'], ['gogus', 'Göğüs'], ['kol', 'Kol'], ['bacak', 'Bacak'], ['boyun', 'Boyun']];
    h += '<div class="card"><div class="row between" style="margin-bottom:10px"><div class="h2">Ölçüler</div><button class="btn sm" data-a="addm">+ Ölçü</button></div>';
    if (p.meas.length) {
      const f = p.meas[0];
      h += bodyMap(p);
      h += '<div class="seg wrap" style="margin-bottom:10px;display:none">' + MK.map(([k, n]) => '<button class="' + (ui.measKey === k ? 'on' : '') + '" data-a="mk" data-v="' + k + '" style="min-height:36px;font-size:13px">' + n + '</button>').join('') + '</div><canvas class="chart" id="chM" style="height:150px"></canvas>';
      h += '<div class="scrollx"><table class="tbl" style="margin-top:8px"><tr><th>Bölge</th><th>İlk</th><th>Son</th><th>Fark</th></tr>' + MK.map(([k, n]) => { const a = firstVal(p, k), b = lm[k] || lastVal(p, k); if (a == null) return ''; const df = b - a; return '<tr><td>' + n + '</td><td>' + tr(a) + '</td><td class="num">' + tr(b) + '</td><td class="' + (df < 0 ? 'down' : df > 0 ? 'up' : '') + '">' + (df > 0 ? '+' : df < 0 ? '−' : '') + tr(Math.abs(df)) + ' cm</td></tr>'; }).join('') + '</table></div><div class="tiny mute" style="margin-top:8px">Son ölçüm ' + L.fmtDate(lm.d) + ', ' + p.meas.length + ' kayıt <button class="mute" data-a="delm" style="text-decoration:underline;margin-left:6px">son kaydı sil</button></div>';
    } else h += '<div class="empty">Tartı her şeyi göstermez. İki haftada bir mezurayla bel, kalça, göğüs, kol ve bacak ölç; incelmeyi buradan izle.</div>';
    h += '</div>';
    { const POSES = [['on', 'Önden'], ['yan', 'Yandan'], ['arka', 'Arkadan']], ph = PH.of(ui.pose);
      h += '<div class="card"><div class="row between" style="margin-bottom:10px"><div class="h2">İlerleme fotoğrafları</div>' + (PH.ok ? '<label class="btn sm">+ Fotoğraf<input type="file" accept="image/*" id="phin" style="display:none"></label>' : '') + '</div>' +
        '<div class="seg" style="margin-bottom:10px">' + POSES.map(x => '<button class="' + (ui.pose === x[0] ? 'on' : '') + '" data-a="pose" data-v="' + x[0] + '" style="min-height:38px;font-size:13px">' + x[1] + '</button>').join('') + '</div>';
      if (!PH.ok) h += '<div class="empty">Bu cihazda fotoğraf saklama alanı açılamadı.</div>';
      else if (!ph.length) h += '<div class="empty">Henüz fotoğraf yok. İki haftada bir aynı yerde, aynı ışıkta, aynı mesafeden ve aynı kıyafetle çek; telefonu hep aynı yüksekliğe koy.</div>';
      else {
        if (ph.length >= 2) { const a = ph.find(x => x.id === ui.cmpA) || ph[0], b = ph.find(x => x.id === ui.cmpB) || ph[ph.length - 1], opt = sel => ph.map(x => '<option value="' + esc(x.id) + '"' + (x.id === sel.id ? ' selected' : '') + '>' + L.fmtDate(x.d) + ' ' + L.parse(x.d).getFullYear() + '</option>').join(''), df = weightAt(p, b.d) - weightAt(p, a.d);
          h += '<div class="g2" style="gap:8px">' + [[a, 'a', 'Önce'], [b, 'b', 'Sonra']].map(q => '<div><select class="inp" data-cmp="' + q[1] + '" style="height:40px;font-size:13px;margin-bottom:6px">' + opt(q[0]) + '</select><img src="' + q[0].data + '" style="width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:12px;display:block"><div class="tiny mute" style="margin-top:4px">' + q[2] + ', ' + tr(weightAt(p, q[0].d)) + ' kg</div></div>').join('') + '</div><div class="small" style="margin:8px 0 12px"><b>' + L.daysBetween(a.d, b.d) + ' gün</b> arayla, kilo farkı <b class="' + (df < 0 ? 'down' : df > 0 ? 'up' : '') + '">' + (df > 0 ? '+' : df < 0 ? '−' : '') + tr(Math.abs(df)) + ' kg</b></div>'; }
        h += '<div class="scrollx"><div style="display:flex;gap:8px">' + ph.slice().reverse().map(x => '<button data-a="phview" data-v="' + esc(x.id) + '" style="flex:none;text-align:center"><img src="' + x.data + '" style="width:78px;height:104px;object-fit:cover;border-radius:10px;display:block"><span class="tiny mute">' + L.fmtDate(x.d) + '</span></button>').join('') + '</div></div>';
      }
      h += '<p class="tiny mute" style="margin-top:10px">Fotoğraflar yalnızca bu telefonda saklanır ve metin yedeğine dahil değildir.</p></div>'; }
    const ws = p.workouts.slice().reverse();
    { const from = L.addDays(L.today(), -6); let tot = 0, cnt = 0; const rows = [];
      Object.keys(p.acts || {}).sort().reverse().forEach(d => (p.acts[d] || []).forEach(x => { if (d >= from) { tot += x.k; cnt++; } if (rows.length < 6) rows.push('<div class="row between small" style="padding:7px 0;border-top:1px solid var(--line)"><span><b>' + esc(x.n) + '</b>, ' + L.fmtDate(d) + '</span><span class="mute">' + (x.min ? x.min + ' dk, ' : '') + x.k + ' kcal</span></div>'); }));
      if (rows.length) h += '<div class="card"><div class="h2" style="margin-bottom:8px">Program dışı aktiviteler</div><div class="small mute" style="margin-bottom:6px">Son 7 gün: ' + cnt + ' kayıt, ' + tot + ' kcal</div>' + rows.join('') + '</div>'; }
    h += '<div class="card"><div class="h2" style="margin-bottom:8px">Antrenman geçmişi</div>' + (ws.length ? '<div class="small mute" style="margin-bottom:6px">Toplam ' + ws.length + ' antrenman, ' + ws.reduce((s, w) => s + w.min, 0) + ' dk, ' + ws.reduce((s, w) => s + w.kcal, 0) + ' kcal</div>' + ws.slice(0, 6).map(w => '<div class="row between small" style="padding:7px 0;border-top:1px solid var(--line)"><span><b>' + esc(w.title) + '</b>, ' + L.fmtDate(w.d) + '</span><span class="mute">' + w.min + ' dk, ' + w.kcal + ' kcal</span></div>').join('') : '<div class="empty">Henüz tamamlanan antrenman yok.</div>') + '</div>';
    return h;
  }
  /* Beden haritası: her ölçü, siluetin o hizasına sarılmış bir mezura parçası */
  function bodyMap(p) {
    const Z = [['boyun', 'Boyun', 61, 104, 136], ['gogus', 'Göğüs', 98, 76, 164], ['kol', 'Kol', 138, 168, 190], ['bel', 'Bel', 166, 86, 154], ['kalca', 'Kalça', 204, 78, 162], ['bacak', 'Bacak', 252, 122, 156]];
    let g = '';
    Z.forEach(([k, n, y, x0, x1]) => {
      const a = firstVal(p, k), b = lastVal(p, k), has = b != null, df = has && a != null ? b - a : 0, sel = ui.measKey === k;
      const col = !has ? '#C9D1C8' : df > 0.05 ? '#E5412D' : '#FFD338';
      g += '<g data-a="mk" data-v="' + k + '" style="cursor:pointer"><rect x="' + x0 + '" y="' + (y - 6) + '" width="' + (x1 - x0) + '" height="12" rx="2" fill="' + col + '" stroke="#0E3B2E" stroke-width="' + (sel ? 2.5 : 1.2) + '"/>';
      for (let x = x0 + 5; x < x1 - 2; x += 6) g += '<path d="M' + x + ' ' + (y + 6) + 'v-' + ((x - x0 - 5) % 18 === 0 ? 6 : 3.5) + '" stroke="#0E3B2E" stroke-width="1"/>';
      g += '<path d="M' + x1 + ' ' + y + 'H206" stroke="#0E3B2E" stroke-width="1" stroke-dasharray="2 3"/>' +
        '<text x="212" y="' + (y - 2) + '" class="bm-n' + (sel ? ' sel' : '') + '">' + n + '</text><text x="212" y="' + (y + 13) + '" class="bm-v">' + (has ? tr(b) + ' cm' : 'ölçü yok') + '</text>' +
        (has && Math.abs(df) > 0.05 ? '<text x="318" y="' + (y + 6) + '" text-anchor="end" class="bm-d" fill="' + (df < 0 ? '#1C5644' : '#E5412D') + '">' + (df < 0 ? '−' : '+') + tr(Math.abs(df)) + '</text>' : '') +
        '<rect x="200" y="' + (y - 16) + '" width="120" height="34" fill="transparent"/></g>';
    });
    return '<svg class="bodymap" viewBox="0 0 320 372" role="img" aria-label="Beden haritası"><g fill="#DDE4DB">' +
      '<circle cx="120" cy="34" r="22"/><rect x="109" y="52" width="22" height="18" rx="6"/>' +
      '<path d="M72 80Q120 64 168 80L164 122Q150 164 153 172 166 196 162 214L151 300 147 362H127L122 232H118L113 362H93L89 300 78 214Q74 196 87 172 90 164 76 122Z"/>' +
      '<path d="M70 82Q52 88 50 122L44 200Q50 208 60 202L70 132Z"/><path d="M170 82Q188 88 190 122L196 200Q190 208 180 202L170 132Z"/></g>' + g + '</svg>' +
      '<p class="tiny mute" style="margin:2px 0 10px">Sarı şerit ölçtüğün bölgeler; sağdaki sayı ilk ölçümden bu yana fark. Bir bölgeye dokununca grafiği aşağıda açılır.</p>';
  }
  const firstVal = (p, k) => { const m = p.meas.find(x => x[k]); return m ? m[k] : null; };
  const lastVal = (p, k) => { const m = p.meas.slice().reverse().find(x => x[k]); return m ? m[k] : null; };

  function vProfil() {
    const p = P(), t = L.targets(p);
    let h = top('Profil', p.name);
    h += '<div class="card"><div class="eyebrow">Hesaplanan plan</div><table class="tbl"><tr><td>Bazal metabolizma</td><td class="num">' + t.bmr + ' kcal</td></tr><tr><td>Günlük harcama (iş + antrenman)</td><td class="num">' + t.tdee + ' kcal</td></tr><tr><td>Günlük hedef</td><td class="num">' + t.kcal + ' kcal</td></tr><tr><td>Beklenen tempo</td><td class="num">' + tr(t.rate, 2) + ' kg/hafta</td></tr><tr><td>Protein / Karb. / Yağ</td><td class="num">' + t.protein + ' / ' + t.carb + ' / ' + t.fat + ' g</td></tr></table>' +
      (t.walkKcal ? '<p class="small mute" style="margin-top:8px">Günlük ' + p.walk + ' dk yürüyüş harcamaya ~' + t.walkKcal + ' kcal ekliyor.</p>' : '') +
      (t.short ? '<div class="note" style="margin:10px 0 0">' + (p.pace === 'azami' ? 'Azami hız: güvenli sınırlar içinde ulaşılabilen en yüksek tempo <b>haftada ~' + tr(t.rate, 2) + ' kg</b>.' : 'Seçtiğin hız haftada ' + tr(t.wantRate, 2) + ' kg; güvenli sınırlar içinde ulaşılabilen <b>~' + tr(t.rate, 2) + ' kg</b>.') + ' Kalori ' + (t.floored ? 'alt sınırda (' + t.kcal + ' kcal)' : 'açığı günlük harcamanın belli bir oranıyla sınırlı') + '. Daha hızlısı için daha az yemek yerine günlük yürüyüşü ya da antrenman süresini artır.' + (t.rate >= 0.7 ? ' İlk 1-2 haftada su kaybı nedeniyle tartıda bundan fazlasını görmen olağandır.' : '') + '</div>' : '') +
      (p.calAdj ? '<p class="small mute" style="margin-top:8px">Gidişata göre ' + (p.calAdj > 0 ? '+' : '') + p.calAdj + ' kcal ayar uygulanıyor. <button data-a="adjreset" style="text-decoration:underline">Sıfırla</button></p>' : '') + '</div>';
    h += '<button class="btn wide sec2" data-a="edit" style="margin-bottom:10px">Bilgilerimi ve haftalık rutini düzenle</button>';
    { const r = S.house.rem || {}, sw = (k, t, d, extra) => '<div class="row between" style="padding:10px 0;border-top:1px solid var(--line)"><div class="grow"><b>' + t + '</b><div class="small mute">' + d + '</div>' + (extra || '') + '</div><button class="tog ' + (r[k] ? 'on' : '') + '" data-a="rem" data-v="' + k + '" aria-label="' + t + '"><i></i></button></div>';
      const mt = L.mealTimes(p), rl = L.reminders(p, { water: 1 });
      { const v = voice(), stt = ttsState(), sw2 = (k, t, d, on) => '<div class="row between" style="padding:10px 0;border-top:1px solid var(--line)"><div class="grow"><b>' + t + '</b><div class="small mute">' + d + '</div></div><button class="tog ' + (on ? 'on' : '') + '" data-a="vset" data-v="' + k + '" aria-label="' + t + '"><i></i></button></div>';
        h += '<div class="sec">Sesli koç</div><div class="card" style="padding-top:6px">' +
          sw2('off', 'Sesli anlatım', 'Hareketin adını, süreyi, ağırlığı ve sıradakini söyler', !v.off).replace('border-top:1px solid var(--line)', 'border-top:0') +
          sw2('noCount', 'Tekrar sayımı', 'Tempo modunda her tekrarı sesli sayar', !v.noCount) +
          sw2('noTips', 'Form ipuçları', 'Dinlenirken sıradaki hareket için bir ipucu ya da sık yapılan hatayı hatırlatır', !v.noTips) +
          sw2('tempoOff2', 'Tempo modu', 'Figür tekrarın hızını belirler, sen ona uyarsın; set kendiliğinden biter', tempoOn()) +
          (EL.on() || EL.conf().key ? '' : (stt === 2 ? '<div class="note" style="margin:10px 0 0">Telefonunda Türkçe konuşma sesi yüklü değil. Ayarlar > Erişilebilirlik > Metin okuma bölümünden Türkçe sesi indir.</div>' : stt === 3 ? '<p class="tiny mute" style="margin-top:8px">Bu cihazda konuşma motoru bulunamadı; uyarı sesleri çalışmaya devam eder.</p>' : '') ) + '</div>'; }
      if (window.RIG3 && RIG3.ok) h += '<div class="sec">Animasyonlar</div><div class="card" style="padding-top:6px"><div class="row between" style="padding:10px 0"><div class="grow"><b>3 boyutlu figür</b><div class="small mute">Işıklı, gölgeli manken; parmağınla kaydırıp çevirebilirsin. Telefon yavaşlarsa kapat, düz çizime döner.</div></div><button class="tog ' + (S.house.flat ? '' : 'on') + '" data-a="flat" aria-label="3 boyutlu figür"><i></i></button></div></div>';
      { const c = EL.conf(), has = !!c.key, e = EL.err();
        h += '<div class="sec">Profesyonel ses</div><div class="card"><div class="row">' + tile('ses', 'y') + '<div class="grow"><b>ElevenLabs sesi</b><div class="small mute">' + (has ? (c.dead ? 'Anahtar reddedildi' : 'Bağlı, anahtarın sonu ' + esc(c.key.slice(-4))) : 'Bağlı değil, telefonun kendi sesi kullanılıyor') + '</div></div></div>';
        if (has) {
          h += '<div class="f" style="margin-top:14px"><label>Koçun sesi</label><div class="seg wrap">' + VOICES.map(v => '<button class="' + (EL.vid() === v[0] ? 'on' : '') + '" data-a="elvoice" data-v="' + v[0] + '">' + v[1] + '<small>' + v[2] + '</small></button>').join('') + '</div></div>' +
            '<div class="row" style="margin-top:12px"><button class="btn sm grow" data-a="eltest">Sesi dene</button><button class="btn sm sec2" data-a="eldel">Anahtarı kaldır</button></div>' +
            '<div class="small" id="elmsg" style="margin-top:10px;' + (e ? 'color:var(--red)' : 'color:var(--mute)') + '">' + esc(e || 'Her cümle bir kez üretilip bu telefona kaydedilir; aynı cümle için bir daha kredi harcanmaz ve internetsiz çalınır.') + '</div>';
        } else {
          h += '<p class="small mute" style="margin:12px 0 10px">Koç gerçek bir seslendirmen sesiyle konuşur. elevenlabs.io hesabında Developers bölümünden bir API anahtarı oluştur (Text to Speech izni yeterli) ve buraya yapıştır.</p>' +
            '<input class="inp" id="elkey" type="password" autocomplete="off" placeholder="sk_...">' +
            '<button class="btn sm" style="margin-top:10px;width:100%" data-a="elsave">Bağlan ve dene</button><div class="small" id="elmsg" style="margin-top:10px;color:var(--red)"></div>' +
            '<p class="tiny mute" style="margin-top:8px">Anahtar yalnızca bu telefonda durur, yedek metnine yazılmaz.</p>';
        }
        h += '</div>'; }
      h += '<div class="sec">Hatırlatmalar</div><div class="card" style="padding-top:6px">' +
        sw('w', 'Antrenman', 'Antrenman günlerinde seçtiğin saatte', r.w ? '<input class="inp" type="time" data-rem="wt" value="' + esc(r.wt || '19:00') + '" style="height:40px;width:130px;margin-top:6px">' : '').replace('border-top:1px solid var(--line)', 'border-top:0') +
        sw('water', 'Su', 'Gün içinde 2 saatte bir' + (rl.length ? ' (' + String(rl[0].h).padStart(2, '0') + ':' + String(rl[0].m).padStart(2, '0') + ' – ' + String(rl[rl.length - 1].h).padStart(2, '0') + ':' + String(rl[rl.length - 1].m).padStart(2, '0') + ')' : '')) +
        sw('weigh', 'Tartı', 'Pazartesi ve perşembe sabahı, uyandıktan 10 dk sonra') +
        (p.walk ? sw('walk', 'Günlük yürüyüş', 'Her gün seçtiğin saatte', r.walk ? '<input class="inp" type="time" data-rem="walkT" value="' + esc(r.walkT || '18:00') + '" style="height:40px;width:130px;margin-top:6px">' : '') : '') +
        (NATIVE ? '<p class="tiny mute" style="margin-top:8px">Bildirim gelmiyorsa telefon ayarlarından Fit İkili için bildirimlere izin ver ve pil tasarrufu kısıtlamasını kapat. Saatler birkaç dakika sapabilir. Hatırlatmalar o an seçili profile göre kurulur.</p>' : '<p class="tiny mute" style="margin-top:8px">Bildirimler yalnızca telefona kurulu uygulamada çalışır; tarayıcı önizlemesinde gelmez.</p>') + '</div>'; }
    h += '<div class="sec">Yedekleme</div><div class="card"><p class="small mute" style="margin-bottom:10px">Tüm veriler yalnızca bu telefonda durur. Telefon değiştirmeden ya da uygulamayı silmeden önce yedek al.</p><div class="row"><button class="btn sm sec2 grow" data-a="export">Yedek al</button><button class="btn sm sec2 grow" data-a="import">Yedekten yükle</button></div></div>';
    h += '<div class="card"><p class="small mute">Bu uygulama genel sağlıklı yaşam rehberidir, tıbbi tavsiye değildir. Kronik rahatsızlık, hamilelik ya da ilaç kullanımı varsa programa başlamadan önce hekime danış. Antrenmanda keskin ağrı, baş dönmesi ya da göğüste sıkışma olursa hemen bırak.</p></div>';
    h += '<button class="btn ghost wide" data-a="wipe">Bu profili sil</button>';
    return h;
  }

  /* ---------- kurulum / düzenleme formu ---------- */
  function blankForm(p) {
    return p ? JSON.parse(JSON.stringify({ name: p.name, sex: p.sex, birth: p.birth, height: p.height, weight: L.lastWeight(p), target: p.target, job: p.job, level: p.level, pace: p.pace, week: p.week, wake: p.wake, sleep: p.sleep, snacks: p.snacks, walk: p.walk || 0, eatBack: p.eatBack == null ? 0.5 : p.eatBack, cheat: p.cheat || 0, mains: p.mains || 'koa', excl: S.house.excl, edit: 1 })) :
      { name: '', sex: S.profiles[1 - S.active] ? (S.profiles[1 - S.active].sex === 'm' ? 'f' : 'm') : 'm', birth: '', height: '', weight: '', target: '', job: 'masa', level: 'baslangic', pace: 'dengeli',
        week: [1, 0, 1, 0, 1, 0, 0].map(on => ({ on: !!on, min: 30 })), wake: '07:00', sleep: '23:30', snacks: 1, walk: 0, eatBack: 0.5, cheat: 0, mains: 'koa', excl: (S.house.excl || []).slice() };
  }
  function vForm() {
    const f = ui.form, first = !S.profiles[0] && !S.profiles[1];
    const seg = (key, opts) => '<div class="seg">' + opts.map(o => '<button type="button" class="' + (f[key] === o[0] ? 'on' : '') + '" data-a="fs" data-k="' + key + '" data-v="' + o[0] + '">' + o[1] + (o[2] ? '<small>' + o[2] + '</small>' : '') + '</button>').join('') + '</div>';
    const inp = (key, ph, mode) => '<input class="inp" data-f="' + key + '" value="' + esc(f[key]) + '" placeholder="' + ph + '" ' + (mode ? 'inputmode="' + mode + '"' : '') + ' autocomplete="off">';
    let h = '<div class="onb">' + (f.edit ? '<div class="row between"><h1>Bilgilerim</h1><button class="x" data-a="fcancel">×</button></div>' :
      '<div class="row between"><div class="eyebrow">' + (first ? 'Fit İkili, kurulum' : 'Yeni profil') + '</div>' + (first ? '' : '<button class="x" data-a="fcancel">×</button>') + '</div><h1>' + (first ? 'Önce seni tanıyalım' : 'Eşini ekle') + '</h1><p class="mute" style="margin-bottom:20px">Program, kalori ve porsiyonlar bu bilgilere göre hesaplanır. Hepsi telefonunda kalır, sonradan değiştirebilirsin.</p>');
    h += '<div style="height:10px"></div><div class="f"><label>Ad</label>' + inp('name', 'Adın') + '</div>';
    h += '<div class="f"><label>Cinsiyet</label>' + seg('sex', [['m', 'Erkek'], ['f', 'Kadın']]) + '</div>';
    h += '<div class="g2"><div class="f"><label>Doğum yılı</label>' + inp('birth', '1990', 'numeric') + '</div><div class="f"><label>Boy (cm)</label>' + inp('height', '175', 'decimal') + '</div></div>';
    h += '<div class="g2"><div class="f"><label>' + (f.edit ? 'Güncel kilo (kg)' : 'Kilo (kg)') + '</label>' + inp('weight', '85', 'decimal') + '</div><div class="f"><label>Hedef kilo (kg)</label>' + inp('target', '75', 'decimal') + '</div></div>';
    h += '<div class="f"><label>Gün içindeki tempon</label>' + seg('job', [['masa', 'Masa başı', 'çoğunlukla oturarak'], ['ayakta', 'Ayakta', 'gün boyu hareketli'], ['fiziksel', 'Fiziksel', 'bedenen ağır iş']]) + '</div>';
    h += '<div class="f"><label>Spor geçmişin</label>' + seg('level', [['baslangic', 'Yeni', 'başlıyorum'], ['orta', 'Orta', 'ara ara yapıyorum'], ['ileri', 'İleri', 'düzenli yapıyorum']]) + '</div>';
    h += '<div class="f"><label>Kilo verme hızı</label>' + seg('pace', [['yavas', 'Sakin', '0,25 kg/hafta'], ['dengeli', 'Dengeli', '0,5 kg/hafta'], ['hizli', 'Hızlı', '0,75 kg/hafta']]) + '<div style="height:6px"></div>' + seg('pace', [['cokhizli', 'Çok hızlı', '1 kg/hafta'], ['azami', 'Azami', 'güvenli sınırın izin verdiği kadar']]) + '<div class="hint">Dengeli tempo çoğu kişi için en sürdürülebilir olanıdır. Çok hızlı ve Azami seçeneklerinde protein artırılır; kalori yine de güvenli alt sınırın (erkek 1500, kadın 1200 kcal) altına inmez. Gerçekleşecek hızı Profil ekranında görürsün.</div></div>';
    h += '<div class="f"><label>Ek hızlandırıcı: günlük tempolu yürüyüş</label>' + seg('walk', [[0, 'Yok'], [30, '30 dk'], [45, '45 dk'], [60, '60 dk'], [90, '90 dk']]) + '<div class="hint">Antrenmanlara ek olarak her gün yapılır. Daha az yemek yerine daha çok yakarak hızı artırmanın en güvenli yolu.</div></div>';
    h += '<div class="f"><label>Haftalık rutin: hangi gün kaç dakika ayırabilirsin?</label>' + f.week.map((d, i) => '<div class="dayrow"><span class="dn">' + L.DAYS[i] + '</span><div class="seg">' + [[0, 'Yok'], [20, '20'], [30, '30'], [45, '45'], [60, '60']].map(o => '<button type="button" class="' + ((d.on ? d.min : 0) === o[0] ? 'on' : '') + '" data-a="fw" data-k="' + i + '" data-v="' + o[0] + '">' + o[1] + '</button>').join('') + '</div></div>').join('') + '<div class="hint">Haftada 3-4 gün ideal bir başlangıçtır. Program seçtiğin günlere göre bölünür.</div></div>';
    h += '<div class="f"><label>Program dışı aktivitede yaktığın kalori günlük hakkına eklensin mi?</label>' + seg('eatBack', [[0, 'Hayır', 'daha hızlı kilo'], [0.5, 'Yarısı', 'dengeli'], [1, 'Tamamı', 'hız değişmez']]) + '<div class="hint">Koşu, halı saha gibi kayıtların için. Saatler yakılan kaloriyi çoğu zaman yüksek gösterdiğinden "Yarısı" güvenli bir orta yoldur.</div></div>';
    h += '<div class="g2"><div class="f"><label>Uyanma saati</label><input class="inp" type="time" data-f="wake" value="' + esc(f.wake) + '"></div><div class="f"><label>Yatma saati</label><input class="inp" type="time" data-f="sleep" value="' + esc(f.sleep) + '"></div></div>';
    h += '<div class="f"><label>Günde kaç ana öğün yiyorsun?</label>' + seg('mains', [['koa', '3 öğün', 'kahvaltı, öğle, akşam'], ['ka', '2 öğün', 'kahvaltı + akşam'], ['oa', '2 öğün', 'öğle + akşam']]) + '<div class="hint">Günlük kalori ve protein aynı kalır; seçtiğin öğünlere bölünür.</div></div>';
    h += '<div class="f"><label>Haftalık kaçamak bütçesi</label>' + seg('cheat', [[0, 'Yok'], [0.05, 'Küçük', 'haftada ~1 tatlı'], [0.1, 'Orta', 'haftada ~1 öğün']]) + '<div class="hint">Günlük hedefinden küçük bir pay ayrılıp haftalık bir havuzda birikir. Dışarıda yemek ya da tatlı için kullanırsın; toplam kalorin ve kilo verme hızın değişmez.</div></div>';
    h += '<div class="f"><label>Ara öğün</label>' + seg('snacks', [[0, 'Yok'], [1, '1 ara öğün'], [2, '2 ara öğün']]) + '</div>';
    h += '<div class="f"><label>Evde yenmeyenler (ikiniz için ortak)</label><div class="seg wrap">' + Object.keys(L.EXCL).map(k => '<button type="button" class="' + (f.excl.indexOf(k) >= 0 ? 'on' : '') + '" data-a="fx" data-v="' + k + '">' + L.EXCL[k] + '</button>').join('') + '</div><div class="hint">Seçtiklerini içeren yemekler plana girmez.</div></div>';
    h += '<div id="ferr" class="note" style="display:none"></div><button class="btn wide" data-a="fsave">' + (f.edit ? 'Kaydet' : 'Programımı oluştur') + '</button><div style="height:30px"></div></div>';
    return h;
  }
  function readForm() { document.querySelectorAll('[data-f]').forEach(el => ui.form[el.dataset.f] = el.value); }
  function saveForm() {
    readForm(); const f = ui.form, yr = new Date().getFullYear();
    const birth = parseInt(f.birth, 10), height = numIn(f.height), weight = numIn(f.weight), target = numIn(f.target);
    const err = !String(f.name).trim() ? 'Adını yaz.' : !(birth >= 1930 && birth <= yr - 14) ? 'Doğum yılını 4 haneli gir (ör. 1990).' : !(height >= 130 && height <= 220) ? 'Boyu cm olarak gir (130-220).' : !(weight >= 35 && weight <= 250) ? 'Kiloyu kg olarak gir.' : !(target >= 35 && target <= 250) ? 'Hedef kiloyu gir.' : !f.week.some(d => d.on) ? 'En az bir antrenman günü seç.' : null;
    if (err) { const e = $('#ferr'); e.textContent = err; e.style.display = 'block'; e.scrollIntoView({ block: 'center' }); return; }
    const lowBmi = L.bmi(target, height) < 18.5;
    const cur = f.edit ? P() : null, td = L.today();
    const p = cur || { weights: [], meas: [], workouts: [], water: {}, eaten: {}, walked: {}, extra: {}, acts: {}, calAdj: 0, diff: 0, startDate: td, startWeight: weight };
    Object.assign(p, { name: String(f.name).trim().slice(0, 20), sex: f.sex, birth, height, target, job: f.job, level: f.level, pace: f.pace, week: f.week, wake: f.wake || '07:00', sleep: f.sleep || '23:30', snacks: +f.snacks, walk: +f.walk || 0, eatBack: +f.eatBack, cheat: +f.cheat || 0, mains: f.mains || 'koa' });
    if (!cur) p.weights.push({ d: td, kg: weight });
    else if (Math.abs(weight - L.lastWeight(p)) > 0.04) setWeight(p, td, weight);
    S.house.excl = f.excl; S.profiles[S.active] = p; ui.form = null; ui.tab = 'bugun'; save(); syncRem(); render(); window.scrollTo(0, 0);
    if (lowBmi) openSheet({ type: 'msg', title: 'Hedef kilo düşük görünüyor', body: 'Girdiğin hedef kilo, boyuna göre sağlıklı aralığın (VKİ 18,5) altında kalıyor. Hedefini Profil ekranından güncellemeni öneririm.' });
  }
  function setWeight(p, d, kg) { p.weights = p.weights.filter(x => x.d !== d); p.weights.push({ d, kg }); p.weights.sort((a, b) => a.d < b.d ? -1 : 1); }

  /* ---------- alt sayfalar ---------- */
  function openSheet(s) { ui.sheet = s; renderSheet(); }
  function closeSheet() { ui.sheet = null; renderSheet(); }
  function renderSheet() {
    const el = $('#sheet'), s = ui.sheet;
    if (!s) { el.innerHTML = ''; return; }
    const p = P(); let title = '', body = '';
    if (s.type === 'ex') {
      const ex = EX.get(s.id); title = ex.name;
      body = '<div class="stage"><canvas data-ex="' + ex.id + '"></canvas><button class="spd" data-a="spd">' + (ui.speed === 1 ? 'Hız 1×' : 'Yavaş 0,5×') + '</button><div class="cue"></div></div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:6px;margin:12px 0 4px"><span class="pill acc">' + esc(ex.musTxt) + '</span>' + (ex.sub ? '<span class="pill">' + esc(ex.sub) + '</span>' : '') + (p && L.loadFor(ex, p) ? '<span class="pill">Önerilen: ' + L.loadFor(ex, p).txt + '</span>' : '') + '</div>' +
        '<p class="tiny mute">Sarı parlayan bölgeler çalışan kasları, noktalı çizgi hareketin izlediği yolu gösterir.</p>' +
        '<div class="sec">Nasıl yapılır</div><ol class="steps">' + ex.how.map(x => '<li>' + esc(x) + '</li>').join('') + '</ol>' +
        '<div class="sec">Sık yapılan hatalar</div><ul class="errs">' + ex.err.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' +
        (ex.tip ? '<div class="tip"><b>İpucu:</b> ' + esc(ex.tip) + '</div>' : '');
    } else if (s.type === 'wk') {
      const w = s.w; title = w.title;
      body = '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px"><span class="pill acc">' + w.min + ' dk</span><span class="pill">~' + w.kcal + ' kcal</span><span class="pill">' + prettyDay(s.d) + '</span>' + (w.circuit ? '<span class="pill">' + w.rounds + ' tur, ' + w.work + ' sn çalış / ' + w.rest + ' sn dinlen</span>' : '') + '</div>' +
        (w.quick ? '' : '<div class="note" style="margin:0 0 12px"><b>' + w.phaseName + ' haftası.</b> ' + w.phaseTxt + '</div>') +
        '<button class="btn wide" data-a="start">Antrenmana başla</button>' +
        secHead('warm', 'Isınma', w.warm, 'Nabzı yükselt, eklemleri hazırla') + '<div class="card flush part warm">' + w.warm.map(exRow).join('') + '</div>' +
        secHead('main', 'Ana bölüm' + (w.circuit ? ', devre' : ''), null, w.circuit ? w.rounds + ' tur, ' + w.work + ' sn çalış / ' + w.rest + ' sn dinlen' : 'Setler arası dinlenme oynatıcıda sayılır') + '<div class="card flush part main">' + w.blocks.map(b => exRow(b, 0, true)).join('') + '</div>' +
        secHead('cool', 'Soğuma', w.cool, 'Nabzı indir, çalışan kasları esnet') + '<div class="card flush part cool">' + w.cool.map(exRow).join('') + '</div>';
    } else if (s.type === 'free') {
      title = 'Serbest antrenman';
      body = '<div class="f"><label>Süre</label><div class="seg">' + [20, 30, 45].map(m => '<button class="' + (s.min === m ? 'on' : '') + '" data-a="freemin" data-v="' + m + '">' + m + ' dk</button>').join('') + '</div></div><div class="card flush">' +
        Object.keys(L.TYPES).map(k => '<button class="exl" data-a="freego" data-v="' + k + '"><div class="grow"><div class="nm">' + L.TYPES[k].title + '</div><div class="small mute">' + L.TYPES[k].focus + '</div></div><span class="chev"><span class="cv"></span></span></button>').join('') + '</div>';
    } else if (s.type === 'addw') {
      title = 'Tartı gir';
      body = '<div class="g2"><div class="f"><label>Kilo (kg)</label><input class="inp" id="iw" inputmode="decimal" placeholder="' + tr(L.lastWeight(p)) + '"></div><div class="f"><label>Tarih</label><input class="inp" id="id" type="date" value="' + L.today() + '" max="' + L.today() + '"></div></div><button class="btn wide" data-a="savew">Kaydet</button>';
    } else if (s.type === 'addm') {
      title = 'Ölçü gir (cm)'; const lm = p.meas[p.meas.length - 1] || {};
      const fi = (k, n) => '<div class="f"><label>' + n + '</label><input class="inp" data-m="' + k + '" inputmode="decimal" placeholder="' + (lm[k] ? tr(lm[k]) : '–') + '"></div>';
      body = '<div class="g3">' + fi('bel', 'Bel') + fi('kalca', 'Kalça') + fi('gogus', 'Göğüs') + fi('kol', 'Kol') + fi('bacak', 'Bacak') + fi('boyun', 'Boyun') + '</div><p class="small mute" style="margin-bottom:14px">Bel: göbek deliği hizası. Kalça: en geniş yer. Kol ve bacak: en kalın yer, kas gevşekken. Boş bıraktıkların kaydedilmez. Bel ve boyun (kadınlarda kalça da) girilirse yağ oranı tahmin edilir.</p><button class="btn wide" data-a="savem">Kaydet</button>';
    } else if (s.type === 'shop') {
      const wkk = L.monday(ui.day), ps = S.profiles.filter(Boolean), g = L.shopping(ps, wkk, S.house), ck = S.house.shop[wkk] || {};
      title = 'Alışveriş listesi';
      body = '<p class="small mute" style="margin-bottom:6px">' + L.fmtDate(wkk) + ' – ' + L.fmtDate(L.addDays(wkk, 6)) + ' haftası, ' + ps.map(x => esc(x.name)).join(' + ') + ' için toplam</p>' +
        Object.keys(g).sort((a, b) => a.localeCompare(b, 'tr')).map(k => '<div class="sec">' + k + '</div><div class="card flush">' + g[k].map(it => '<div class="meal" style="padding:10px 14px;align-items:center"><button class="chk ' + (ck[it.id] ? 'on' : '') + '" data-a="shopck" data-v="' + it.id + '"></button><div class="grow row between"><span style="' + (ck[it.id] ? 'text-decoration:line-through;color:var(--mute)' : 'font-weight:600') + '">' + esc(it.name) + '</span><span class="small mute">' + L.shopAmount(it.id, it.g) + '</span></div></div>').join('') + '</div>').join('');
    } else if (s.type === 'steps') {
      title = 'Bugünkü adım';
      body = '<div class="f"><label>Adım sayısı</label><input class="inp" id="stn" inputmode="numeric" placeholder="ör. 7500" value="' + (((p.stepLog || {})[L.today()]) || '') + '"></div><div class="f"><label>Günlük hedef</label><div class="seg">' + [6000, 8000, 10000, 12000].map(g => '<button class="' + ((p.stepGoal || 8000) === g ? 'on' : '') + '" data-a="stepgoal" data-v="' + g + '">' + fmtN(g) + '</button>').join('') + '</div></div>' + (p.stepsOn ? '<p class="small mute" style="margin-bottom:12px">Otomatik sayım açık; elle yazdığın değer bir sonraki ölçümde güncellenir.</p>' : '') + '<button class="btn wide" data-a="stepsave">Kaydet</button>';
    } else if (s.type === 'swapex') {
      const cur = EX.get(s.cur), alts = L.alternatives(s.orig).concat(s.cur !== s.orig ? [s.orig] : []).filter((x, i, a) => x !== s.cur && a.indexOf(x) === i && (x === s.orig || s.used.indexOf(x) < 0));
      title = 'Hareketi değiştir';
      body = '<p class="small mute" style="margin-bottom:10px"><b style="color:var(--ink)">' + esc(cur.name) + '</b> yerine aynı bölgeyi çalıştıran bir hareket seç. Seçimin sonraki antrenmanlarda da geçerli olur; istediğin zaman geri alabilirsin.</p><div class="card flush">' +
        (alts.length ? alts.map(id => { const ex = EX.get(id), ld = L.loadFor(ex, p); return '<button class="exl" data-a="swapto" data-v="' + id + '"><canvas data-still="' + id + '" data-f="' + (ex.frames.length > 1 ? 1 : 0) + '"></canvas><div class="grow"><div class="nm">' + esc(ex.name) + (id === s.orig ? ' <span class="pill p4">varsayılan</span>' : '') + '</div><div class="small mute">' + esc(ex.musTxt) + (ld ? ', ' + ld.txt : ', ekipmansız') + '</div></div><span class="chev"><span class="cv"></span></span></button>'; }).join('') : '<div class="empty">Bu antrenmanda kullanılmayan başka alternatif kalmadı.</div>') + '</div>';
    } else if (s.type === 'week') {
      const W = L.weekSummary(p, s.mon, S.house), cur = s.mon === L.monday(L.today());
      title = 'Haftalık özet';
      const st = (v, l) => '<div class="stat"><b>' + v + '</b><span>' + l + '</span></div>';
      body = '<div class="row between" style="margin-bottom:12px"><button class="round" style="width:40px;height:40px" data-a="weeknav" data-v="-7"><span class="cv l"></span></button><div style="text-align:center"><b>' + L.fmtDate(W.mon) + ' – ' + L.fmtDate(W.end) + '</b><div class="tiny mute">' + (cur ? (W.finished ? 'bu hafta' : 'bu hafta, devam ediyor') : 'geçmiş hafta') + '</div></div><button class="round" style="width:40px;height:40px;' + (cur ? 'opacity:.3' : '') + '" data-a="weeknav" data-v="7"><span class="cv"></span></button></div>' +
        '<div class="stats">' + st(W.change == null ? '–' : (W.change > 0 ? '+' : W.change < 0 ? '−' : '') + tr(Math.abs(W.change)) + ' kg', 'kilo değişimi') + st(W.done + ' / ' + W.plannedAll, 'antrenman') + st(W.doneMin + ' dk', 'antrenman süresi') +
        st(W.avgK == null ? '–' : Math.round(W.avgK), 'ort. kalori, hedef ' + W.target) + st(W.avgP == null ? '–' : Math.round(W.avgP) + ' g', 'ort. protein, hedef ' + W.protein) + st(W.waterAvg == null ? '–' : tr(W.waterAvg, 1), 'ort. su (bardak), hedef ' + W.waterGoal) +
        st(W.stepsAvg == null ? (W.doneKcal + W.actK) : fmtN(W.stepsAvg), W.stepsAvg == null ? 'yakılan kcal (antrenman + ekstra)' : 'ort. adım, hedef ' + fmtN(W.stepGoal)) + st(W.weighIns, 'tartı sayısı') + st(W.walkGoal ? W.walked + ' / 7' : (W.logged + ' / 7'), W.walkGoal ? 'yürüyüş günü' : 'kayıtlı gün') + '</div>' +
        '<div class="tip"><b>Önümüzdeki hafta için:</b> ' + esc(W.tip) + '</div>' +
        (W.avgK != null ? '<p class="tiny mute" style="margin-top:10px">Kalori ve protein ortalaması, yediğini işaretlediğin ' + W.logged + ' günden hesaplandı.</p>' : '');
    } else if (s.type === 'photo') {
      const ph = PH.list.find(x => x.id === s.id); title = ph ? L.fmtDate(ph.d) + ' ' + L.parse(ph.d).getFullYear() : 'Fotoğraf';
      body = ph ? '<img src="' + ph.data + '" style="width:100%;border-radius:14px;display:block"><div class="row between" style="margin-top:10px"><span class="small mute">' + tr(weightAt(p, ph.d)) + ' kg</span><button class="btn ghost sm" data-a="phdel" data-v="' + esc(ph.id) + '">Fotoğrafı sil</button></div>' : '';
    } else if (s.type === 'act') {
      title = 'Program dışı aktivite';
      const est = L.actKcal(L.ACTS[s.i][1], L.lastWeight(p), s.min || 0);
      body = '<div class="f"><label>Ne yaptın?</label><div class="seg wrap">' + L.ACTS.map((a, i) => '<button class="' + (s.i === i ? 'on' : '') + '" data-a="actsel" data-v="' + i + '" style="min-height:38px;font-size:13px">' + esc(a[0]) + '</button>').join('') + '</div></div>' +
        (L.ACTS[s.i][0] === 'Diğer' ? '<div class="f"><label>Adı</label><input class="inp" id="an" placeholder="ör. Kürek antrenmanı" value="' + esc(s.name || '') + '"></div>' : '') +
        '<div class="g2"><div class="f"><label>Süre (dk)</label><input class="inp" id="am" inputmode="numeric" value="' + (s.min || '') + '" placeholder="60"></div><div class="f"><label>Yakılan (kcal)</label><input class="inp" id="ak" inputmode="numeric" value="' + (s.manual ? s.k : '') + '" placeholder="' + est + '"></div></div>' +
        '<p class="small mute" style="margin-bottom:14px">Saatin gösterdiği kaloriyi biliyorsan sağdaki kutuya yaz. Boş bırakırsan kilona ve süreye göre tahmin kullanılır: <b id="aest">' + est + '</b> kcal.</p><button class="btn wide" data-a="actsave">Bugüne ekle</button>';
    } else if (s.type === 'food') {
      title = s.sel ? s.sel.n : s.custom ? 'Kendi yiyeceğim' : 'Ne yedin?';
      if (s.sel) {
        const x = s.sel, v = foodCalc(x, s.g);
        body = '<button class="btn ghost sm" data-a="xback" style="padding:0;margin-bottom:6px">Listeye dön</button>' +
          '<div class="row" style="justify-content:center;gap:18px;margin:8px 0 14px"><button class="round" data-a="xstep" data-v="-0.5">−</button><div style="text-align:center;min-width:150px"><div class="big" style="font-size:44px" id="xq">' + String(Math.round(s.g / x.g * 10) / 10).replace('.', ',') + '</div><div class="small mute">' + esc(x.u) + '</div></div><button class="round" data-a="xstep" data-v="0.5">+</button></div>' +
          (x.custom ? '' : '<div class="f"><label>ya da gram olarak</label><input class="inp" id="fg" inputmode="decimal" value="' + Math.round(s.g) + '"><div class="hint">1 ' + esc(x.u) + ' ≈ ' + x.g + ' g</div></div>') +
          '<div class="stats" style="grid-template-columns:repeat(4,1fr)" id="xsum"><div class="stat"><b>' + Math.round(v.k) + '</b><span>kcal</span></div><div class="stat"><b>' + Math.round(v.p) + '</b><span>protein</span></div><div class="stat"><b>' + Math.round(v.c) + '</b><span>karb.</span></div><div class="stat"><b>' + Math.round(v.f) + '</b><span>yağ</span></div></div>' +
          '<button class="btn wide" data-a="xsave">Bugüne ekle</button><p class="tiny mute" style="margin-top:10px">' + (x.custom ? 'Senin girdiğin değerler.' : x.src ? 'Kaynak: ABD Tarım Bakanlığı (USDA) besin veritabanı, kayıt ' + esc(x.src.slice(1)) + '. 100 g için ' + tr(x.k, 0) + ' kcal, ' + tr(x.p, 1) + ' g protein, ' + tr(x.c, 1) + ' g karbonhidrat, ' + tr(x.f, 1) + ' g yağ.' : 'Tahmini değer: bu yemek resmi veritabanında yok, tarif ortalamasına göre hesaplandı. Pişirene ve porsiyona göre değişir.') + '</p>';
      } else if (s.custom) {
        const fi = (k, n, ph, mode) => '<div class="f"><label>' + n + '</label><input class="inp" data-c="' + k + '" placeholder="' + ph + '" ' + (mode ? 'inputmode="decimal"' : '') + '></div>';
        body = '<button class="btn ghost sm" data-a="xback" style="padding:0;margin-bottom:6px">Listeye dön</button><p class="small mute" style="margin-bottom:12px">Paketin üstündeki ya da bildiğin değerleri <b>bir porsiyon</b> için yaz. Kaydedilir, sonra aramada çıkar.</p>' +
          fi('n', 'Adı', 'ör. Annemin böreği') + '<div class="g2">' + fi('k', 'Kalori (kcal)', '250', 1) + fi('p', 'Protein (g)', '10', 1) + fi('c', 'Karbonhidrat (g)', '30', 1) + fi('f', 'Yağ (g)', '9', 1) + '</div><div id="cerr" class="note" style="display:none"></div><button class="btn wide" data-a="xcsave">Kaydet ve devam et</button>';
      } else {
        body = '<input class="inp" id="fq" placeholder="Ara: lahmacun, baklava, döner..." autocomplete="off" value="' + esc(s.q || '') + '"><div id="fres" style="margin-top:10px">' + foodResults() + '</div>';
      }
    } else if (s.type === 'export') {
      title = 'Yedek al';
      body = '<p class="small mute" style="margin-bottom:10px">Aşağıdaki metin tüm verilerinizi içerir. Paylaş ile kendine e-posta/WhatsApp at ya da kopyalayıp bir nota yapıştır.</p><textarea class="inp" id="bk" readonly>' + esc(dump()) + '</textarea><div class="row" style="margin-top:10px"><button class="btn sm grow" data-a="share">Paylaş / kaydet</button><button class="btn sm sec2 grow" data-a="copy">Kopyala</button></div>';
    } else if (s.type === 'import') {
      title = 'Yedekten yükle';
      body = '<p class="small mute" style="margin-bottom:10px">Yedek metnini aşağıya yapıştır. Mevcut verilerin yerine yedektekiler geçer.</p><textarea class="inp" id="bk" placeholder="{ ... }"></textarea><div id="ierr" class="note" style="display:none;margin-top:10px"></div><button class="btn wide" style="margin-top:10px" data-a="doimport">Yükle</button>';
    } else if (s.type === 'confirm') {
      title = s.title; body = '<p style="margin-bottom:16px">' + esc(s.body) + '</p><div class="row"><button class="btn sec2 grow" data-a="close">Vazgeç</button><button class="btn grow" data-a="yes">' + esc(s.yes) + '</button></div>';
    } else if (s.type === 'msg') { title = s.title; body = '<p style="margin-bottom:16px">' + esc(s.body) + '</p><button class="btn wide" data-a="close">Tamam</button>'; }
    el.innerHTML = '<div class="scrim" data-a="scrim"><div class="sheet"><div class="hd"><h2>' + esc(title) + '</h2><button class="x" data-a="close" aria-label="Kapat">×</button></div><div class="bd">' + body + '</div></div></div>';
    drawStills();
  }

  function readAct() {
    const s = ui.sheet, m = $('#am'), k = $('#ak'), n = $('#an');
    if (m) { const x = numIn(m.value); s.min = x > 0 && x <= 1440 ? Math.round(x) : 0; }
    if (k) { const x = numIn(k.value); s.manual = x > 0; s.k = x > 0 ? Math.round(x) : 0; }
    if (n) s.name = String(n.value).trim().slice(0, 30);
  }
  function foodResults() {
    const s = ui.sheet, p = P(), q = (s.q || '').trim();
    const row = x => '<button class="exl" data-a="xsel" data-v="' + esc(x.n) + '"><div class="grow"><div class="nm">' + esc(x.n) + (x.custom ? ' <span class="pill p1">benim</span>' : '') + '</div><div class="small mute">1 ' + esc(x.u) + (x.custom ? '' : ' (' + x.g + ' g)') + ', ' + Math.round(x.k * x.g / 100) + ' kcal, P ' + Math.round(x.p * x.g / 100) + ' g' + (x.custom || x.src ? '' : ', tahmini') + '</div></div><span class="chev"><span class="cv"></span></span></button>';
    const own = '<button class="exl" data-a="xcustom"><div class="grow"><div class="nm" style="color:var(--vio)">Bulamadım, kendim gireceğim</div><div class="small mute">Kalori ve makroyu elle yaz</div></div><span class="chev"><span class="cv"></span></span></button>';
    if (q) { const r = FOODDB.search(q, myFoods()); return '<div class="card flush">' + (r.length ? r.map(row).join('') : '<div class="empty">"' + esc(q) + '" için sonuç yok.</div>') + own + '</div>'; }
    if (s.cat) return '<button class="btn ghost sm" data-a="xcat" data-v="" style="padding:0;margin-bottom:6px">Tüm kategoriler</button><div class="card flush">' + FOODDB.byCat(s.cat).map(row).join('') + '</div>';
    const rec = (p.recent || []).map(n => myFoods().find(x => x.n === n) || FOODDB.list.find(x => x.n === n)).filter(Boolean);
    return (rec.length ? '<div class="sec" style="margin-top:6px">Son eklediklerin</div><div class="card flush">' + rec.map(row).join('') + '</div>' : '') +
      (myFoods().length ? '<div class="sec">Kendi yiyeceklerim</div><div class="card flush">' + myFoods().map(row).join('') + '</div>' : '') +
      '<div class="sec"' + (rec.length ? '' : ' style="margin-top:6px"') + '>Kategoriler</div><div class="seg wrap">' + FOODDB.cats().map(c => '<button data-a="xcat" data-v="' + esc(c) + '" style="min-height:38px;font-size:13px">' + esc(c) + '</button>').join('') + '</div><div class="card flush" style="margin-top:12px">' + own + '</div>';
  }

  /* ---------- oynatıcı ---------- */
  function startPlayer(w, d) {
    ui.sheet = null; renderSheet();
    ui.player = { w, d, steps: L.steps(w), i: 0, left: 0, paused: false, began: Date.now(), last: Date.now(), done: false, lastBeep: 99 };
    warmVoice(); setStep(0); awake(true);
  }
  function lineFor(pl, i) {
    const st = pl.steps[i];
    if (st.kind === 'work') {
      const ex = EX.get(st.id), last = st.sets > 1 && st.set === st.sets, tempo = !st.sec && tempoOn();
      return (last ? 'Son set. ' : '') + spk(ex) + '. ' + (st.sec ? st.sec + ' saniye. Başla.' : (tempo ? 'Figürle aynı tempoda. Başla.' : describe(st) + '. Başla.'));
    }
    const ex = EX.get(st.next), nx = pl.steps[i + 1];
    if (st.section === 'warm') return 'Hazırlan. Önce ısınma, yaklaşık ' + st.mins + ' dakika. İlk hareket: ' + spk(ex) + ', ' + describe(nx) + '.';
    if (st.section === 'main') return 'Isınma bitti. Ana bölüm' + (pl.w.phaseName && !pl.w.quick ? ', ' + pl.w.phaseName.toLocaleLowerCase('tr') + ' haftası' : '') + '. ' + st.items.length + ' hareket. İlk hareket: ' + spk(ex) + ', ' + describe(nx) + '.';
    if (st.section === 'cool') return 'Ana bölüm bitti, harika iş. Şimdi soğuma: nabzını indirip esneyeceğiz. İlk hareket: ' + spk(ex) + '.';
    if (st.sect) return 'Sıradaki: ' + spk(ex) + '.';
    return (i === 0 ? 'Hazırlan. İlk hareket: ' : st.sec + ' saniye dinlen. Sıradaki: ') + spk(ex) + ', ' + describe(nx) + '.' + (nx && nx.reps ? tipFor(ex, i) : '');
  }
  const cnt = n => { const w = NUM[n] || String(n); return w[0].toLocaleUpperCase('tr') + w.slice(1) + '.'; };
  const byeLine = () => 'Antrenman bitti. Eline sağlık, ' + P().name + '.';
  function warmVoice() {
    const pl = ui.player; if (!pl || !EL.on() || voice().off) return;
    const out = []; let mx = 0;
    pl.steps.forEach((st, i) => { out.push(lineFor(pl, i)); if (st.kind === 'work') { if (st.reps) mx = Math.max(mx, st.reps); else if (st.sec >= 20) out.push(tipFor(EX.get(st.id), i).trim()); } });
    out.splice(2, 0, 'Tamam.', 'Taraf değiştir.');
    if (tempoOn() && !voice().noCount) for (let n = 1; n < mx; n++) out.splice(3 + n, 0, cnt(n));
    out.push('Yarısı bitti.', 'Son on saniye.', byeLine());
    EL.warm(out);
  }
  function setStep(i) {
    const pl = ui.player; if (i >= pl.steps.length) { pl.done = true; pl.tempo = null; awake(false); beep(880, 500); buzz(400); say(byeLine(), true); renderPlayer(); return; }
    pl.i = Math.max(0, i); const st = pl.steps[pl.i]; pl.left = st.sec || 0; pl.last = Date.now(); pl.lastBeep = 99; pl.info = false;
    pl.t0 = animT; pl.rep = -1; pl.half = pl.ten = false; pl.tipAt = 0; pl.tempo = null; pl.lead = 0;
    if (st.kind === 'work') {
      beep(660, 180); buzz(80);
      const ex = EX.get(st.id), last = st.sets > 1 && st.set === st.sets;
      if (!st.sec && tempoOn()) { pl.tempo = tempoInfo(st); pl.lead = EL.on() ? 3.4 : 2.2; }   // "başla" dedikten sonra saymaya geç
      say(lineFor(pl, pl.i), true);
      if (st.sec && st.sec >= 20) pl.tipAt = Date.now() + 5000;
    } else {
      say(lineFor(pl, pl.i), true);
    }
    renderPlayer();
  }
  function tick() {
    const pl = ui.player; if (!pl || pl.done) return;
    const now = Date.now(), dt = (now - pl.last) / 1000; pl.last = now;
    if (pl.paused) return;
    const st = pl.steps[pl.i]; if (!st.sec) return;
    pl.left -= dt;
    const sh = Math.ceil(pl.left), el = $('#pleft');
    if (el) { el.textContent = Math.max(0, sh); el.classList.toggle('warn', sh <= 3 && sh >= 1); }
    if (sh <= 3 && sh >= 1 && sh < pl.lastBeep) { pl.lastBeep = sh; beep(440, 110); }
    if (st.kind === 'work') {
      if (pl.tipAt && now > pl.tipAt) { pl.tipAt = 0; say(tipFor(EX.get(st.id), pl.i).trim(), false); }
      if (st.sec >= 30 && !pl.half && pl.left <= st.sec / 2) { pl.half = true; say('Yarısı bitti.', false); }
      if (st.sec >= 40 && !pl.ten && pl.left <= 10.3) { pl.ten = true; say('Son on saniye.', true); }
    }
    if (pl.left <= 0) setStep(pl.i + 1);
  }
  function renderPlayer() {
    const el = $('#player'), pl = ui.player;
    if (!pl) { el.innerHTML = ''; return; }
    if (pl.done) {
      const min = Math.max(1, Math.round((Date.now() - pl.began) / 60000));
      el.innerHTML = '<div class="player"><div class="pb" style="display:flex;flex-direction:column;justify-content:center;text-align:center;padding:24px"><svg class="okmark" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29"/><path d="M19 33l9 9 17-19"/></svg><div class="donetape"><i></i></div><div class="eyebrow">Antrenman bitti</div><h1 style="font-size:34px;font-weight:800;letter-spacing:-.03em;line-height:1.1;margin-bottom:6px">Eline sağlık, ' + esc(P().name) + '</h1><p class="mute" style="margin-bottom:22px">' + esc(pl.w.title) + '</p><div class="stats" style="grid-template-columns:1fr 1fr"><div class="stat"><b>' + min + ' dk</b><span>süre</span></div><div class="stat"><b>~' + Math.round(pl.w.kcal * Math.min(1.3, Math.max(0.4, min / pl.w.min))) + '</b><span>kcal</span></div></div><div class="sec" style="text-align:center">Nasıl geçti?</div><div class="seg"><button data-a="feel" data-v="1">Kolaydı<small>biraz artır</small></button><button data-a="feel" data-v="0">Tam kıvamında<small>böyle devam</small></button><button data-a="feel" data-v="-1">Çok zordu<small>biraz azalt</small></button></div></div></div>';
      return;
    }
    const st = pl.steps[pl.i], rest = st.kind === 'rest', ex = EX.get(rest ? st.next : st.id);
    // bölüm sınırları: ısınma | ana bölüm | soğuma
    const sIdx = k => pl.steps.findIndex(x => x.section === k), b1 = sIdx('main'), b2 = sIdx('cool'), N = pl.steps.length;
    const part = pl.i >= b2 ? 'cool' : pl.i >= b1 ? 'main' : 'warm';
    const seg = (a, b) => '<div class="pseg" style="flex:' + (b - a) + '"><i style="width:' + Math.max(0, Math.min(100, (pl.i - a) / (b - a) * 100)) + '%"></i></div>';
    let h = '<div class="player in-' + part + (rest ? ' rest-bg' : '') + (st.section ? ' intro' : '') + '"><div class="pt"><button class="x" data-a="pquit" aria-label="Çık">×</button><button class="x" data-a="voicetog" aria-label="Sesli koç">' + (voice().off ? IC.sessiz : IC.ses) + '</button><div class="psegs">' + seg(0, b1) + seg(b1, b2) + seg(b2, N) + '</div><span class="tiny mute num">' + (pl.i + 1) + '/' + N + '</span></div><div class="pb">';
    if (st.section) {
      const T3 = { warm: ['Bölüm 1/3', 'Isınma', 'Nabzı yavaşça yükselt, eklemleri hazırla. Acele yok; hareketler geniş ve rahat.'], main: ['Bölüm 2/3', 'Ana bölüm', (pl.w.quick ? 'Kısa antrenman: ' : pl.w.phaseName + ' haftası. ') + (pl.w.circuit ? pl.w.rounds + ' tur devre.' : 'Setler arası dinlenme otomatik sayılır.')], cool: ['Bölüm 3/3', 'Soğuma', 'Nabzını indir, bugün çalışan kasları esnet. Her pozda derin nefes al.'] }[st.section];
      h += '<div class="pintro"><div class="eyebrow">' + T3[0] + '</div><h1>' + T3[1] + '</h1><p class="mute">' + T3[2] + '</p><div class="pl-info" style="margin:14px 0"><div><div class="big" id="pleft">' + Math.ceil(pl.left) + '</div><div class="small mute">saniye sonra başlıyor, ~' + st.mins + ' dk</div></div></div>' +
        '<div class="plist">' + st.items.map((id, k) => { const e = EX.get(id); return '<div class="pli' + (k === 0 ? ' first' : '') + '"><canvas data-still="' + id + '" data-f="' + (e.frames.length > 1 ? 1 : 0) + '"></canvas><span>' + esc(e.name) + '</span></div>'; }).join('') + '</div></div>';
    } else if (rest) {
      h += '<div class="pl-info"><div><div class="eyebrow" style="color:#AEB6C8">' + (st.sect ? 'Sıradaki harekete geç' : 'Dinlen') + '</div><div class="big" id="pleft">' + Math.ceil(pl.left) + '</div></div><button class="btn sm sec2" data-a="padd">+15 sn</button></div>' +
        '<div class="eyebrow" style="color:#AEB6C8;margin-top:14px">Sıradaki</div><div class="h2" style="margin-bottom:10px">' + esc(ex.name) + '</div><div class="stage"><canvas data-ex="' + ex.id + '"></canvas><div class="cue"></div></div>' +
        '<p class="small mute" style="margin-top:10px">' + esc(ex.how[0]) + '</p>';
    } else {
      h += '<div class="eyebrow">' + esc(st.phase) + ', ' + esc(st.label) + '</div><div class="row between"><div class="h2" style="font-size:23px">' + esc(ex.name) + '</div><span class="row" style="gap:0">' + (st.orig ? '<button class="btn ghost sm" data-a="swapex">Değiştir</button>' : '') + '<button class="btn ghost sm" data-a="pinfo">' + (pl.info ? 'Gizle' : 'Nasıl?') + '</button></span></div>' +
        '<div class="stage" style="margin-top:8px"><canvas data-ex="' + ex.id + '" data-sc="' + TSC[st.tempo || 0] + '" data-t0="' + (pl.t0 + (pl.tempo ? pl.lead : 0)) + '"></canvas><div class="cue"></div>' + (pl.tempo ? '<div class="ruler sm" style="margin:0;border-radius:0"><i id="pphase" style="width:0;transition:none"></i></div>' : '') + '</div>' +
        '<div class="pl-info"><div>' + (st.sec ? '<div class="big" id="pleft">' + Math.ceil(pl.left) + '</div><div class="small mute">saniye</div>' : pl.tempo ? '<div class="big"><span id="prep">0</span><span class="of"> / ' + st.reps + '</span></div><div class="small mute">tekrar' + (pl.tempo.perSide ? ', <span id="pside">1. taraf</span>' : '') + '</div>' : '<div class="big">' + st.reps + '</div><div class="small mute">tekrar' + (st.each ? ', her taraf' : '') + '</div>') + '</div><div style="text-align:right">' + (st.load ? '<span class="pill acc">' + st.load.txt + '</span>' : '') + (st.note ? '<div class="small mute" style="margin-top:4px">' + esc(st.note) + '</div>' : '') + (!st.sec ? '<div><button class="btn ghost sm" data-a="tempotog">Tempo ' + (tempoOn() ? 'açık' : 'kapalı') + '</button></div>' : '') + '</div></div>' +
        (pl.info ? '<ol class="steps" style="margin-top:8px">' + ex.how.map(x => '<li>' + esc(x) + '</li>').join('') + '</ol><ul class="errs">' + ex.err.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' : '<p class="small mute">' + esc(ex.tip || '') + '</p>');
    }
    h += '</div><div class="pf"><button class="round" data-a="pprev" aria-label="Önceki"><span class="cv l"></span></button>' +
      (st.section ? '<button class="btn grow" data-a="pnext">' + (st.section === 'cool' ? 'Esnemeye başla' : 'Başla') + '</button>' : st.sec ? '<button class="btn sec2 grow" data-a="ppause">' + (pl.paused ? 'Devam et' : 'Duraklat') + '</button><button class="btn grow" data-a="pnext">' + (rest ? 'Hazırım' : 'Geç') + '</button>' : (pl.tempo ? '<button class="btn sec2 grow" data-a="ppause">' + (pl.paused ? 'Devam et' : 'Duraklat') + '</button>' : '') + '<button class="btn grow" data-a="pnext">Set tamam</button>') + '</div></div>';
    el.innerHTML = h; if (st.section) setTimeout(drawStills, 0);
  }
  function finishWorkout(feel) {
    const pl = ui.player, p = P(), min = Math.max(1, Math.round((Date.now() - pl.began) / 60000));
    p.workouts.push({ d: pl.d <= L.today() ? pl.d : L.today(), type: pl.w.type, title: pl.w.title, min, kcal: Math.round(pl.w.kcal * Math.min(1.3, Math.max(0.4, min / pl.w.min))), feel });
    L.advance(p, pl.w, feel, pl.d <= L.today() ? pl.d : L.today());
    p.diff = Math.max(-2, Math.min(3, (p.diff || 0) + feel));
    ui.player = null; save(); renderPlayer(); render();
  }

  /* ---------- grafik ---------- */
  function chart(id, pts, opt) {
    const c = document.getElementById(id); if (!c || !pts.length) return;
    const d = Math.min(2.5, window.devicePixelRatio || 1), W = c.clientWidth, H = c.clientHeight; c.width = W * d; c.height = H * d;
    const x = c.getContext('2d'); x.scale(d, d);
    const vals = pts.map(p => p.v).concat(opt.target != null ? [opt.target] : []).concat(opt.start != null ? [opt.start] : []);
    let lo = Math.min.apply(0, vals), hi = Math.max.apply(0, vals); const padv = Math.max(0.6, (hi - lo) * 0.12); lo -= padv; hi += padv;
    const d0 = pts[0].d, span = Math.max(7, L.daysBetween(d0, pts[pts.length - 1].d)), l = 36, r = 10, tp = 10, b = 22;
    const X = dd => l + (W - l - r) * L.daysBetween(d0, dd) / span, Y = v => tp + (H - tp - b) * (1 - (v - lo) / (hi - lo));
    x.font = '600 12px Bricolage, system-ui'; x.fillStyle = '#56685F'; x.strokeStyle = '#D5DBD2'; x.lineWidth = 1;
    for (let i = 0; i <= 3; i++) { const v = lo + (hi - lo) * i / 3, y = Y(v); x.beginPath(); x.moveTo(l, y); x.lineTo(W - r, y); x.stroke(); x.textAlign = 'right'; x.fillText(tr(v, 1), l - 6, y + 4); }
    x.textAlign = 'left'; x.fillText(L.fmtDate(d0), l, H - 5); x.textAlign = 'right'; x.fillText(L.fmtDate(L.addDays(d0, span)), W - r, H - 5);
    if (opt.target != null) { const y = Y(opt.target); x.strokeStyle = '#E5412D'; x.setLineDash([5, 5]); x.beginPath(); x.moveTo(l, y); x.lineTo(W - r, y); x.stroke(); x.setLineDash([]); x.fillStyle = '#E5412D'; x.textAlign = 'right'; x.fillText('hedef ' + tr(opt.target), W - r, y - 5); }
    x.strokeStyle = opt.col; x.lineWidth = 2.5; x.lineJoin = 'round'; x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(X(p.d), Y(p.v)) : x.moveTo(X(p.d), Y(p.v))); x.stroke();
    x.lineTo(X(pts[pts.length - 1].d), H - b); x.lineTo(X(d0), H - b); x.closePath(); x.globalAlpha = 0.45; x.fillStyle = '#FFD338'; x.fill(); x.globalAlpha = 1;
    pts.forEach((p, i) => { x.fillStyle = '#FFD338'; x.strokeStyle = opt.col; x.lineWidth = 2; x.beginPath(); x.arc(X(p.d), Y(p.v), i === pts.length - 1 ? 4.5 : 3, 0, 7); x.fill(); x.stroke(); });
  }
  function drawCharts() {
    const p = P(); if (!p || ui.tab !== 'takip') return;
    chart('chW', p.weights.map(w => ({ d: w.d, v: w.kg })), { col: '#0E3B2E', target: p.target });
    chart('chM', p.meas.filter(m => m[ui.measKey]).map(m => ({ d: m.d, v: m[ui.measKey] })), { col: '#0E3B2E' });
  }

  /* ---------- çizim ---------- */
  function render() {
    const app = $('#app'), nav = $('#nav');
    if (ui.form) { app.innerHTML = vForm(); nav.style.display = 'none'; return; }
    if (!P()) { ui.form = blankForm(null); app.innerHTML = vForm(); nav.style.display = 'none'; return; }
    nav.style.display = 'flex';
    nav.innerHTML = TABS.map(t => '<button class="' + (ui.tab === t[0] ? 'on' : '') + '" data-a="tab" data-v="' + t[0] + '">' + ICON[t[0]] + t[1] + '</button>').join('');
    app.innerHTML = ({ bugun: vBugun, antrenman: vAntrenman, beslenme: vBeslenme, takip: vTakip, profil: vProfil })[ui.tab]();
    drawStills(); drawCharts(); animateIn();
  }
  const keepScroll = fn => { const y = window.scrollY; fn(); window.scrollTo(0, y); };

  /* ---------- olaylar ---------- */
  const A = {
    tab: v => { const ch = ui.tab !== v; ui.tab = v; ui.day = L.today(); render(); window.scrollTo(0, 0); if (ch) { [$('#app'), $('#nav')].forEach(el => { el.classList.remove('enter'); void el.offsetWidth; el.classList.add('enter'); }); } },
    who: v => { S.active = +v; save(); ui.form = null; ui.cmpA = ui.cmpB = null; syncRem(); render(); window.scrollTo(0, 0); },
    wk: v => { const p = P(), t = L.schedule(p)[L.dow(v)]; if (!t) { openSheet({ type: 'free', min: 30, d: L.today() }); return; } openSheet({ type: 'wk', d: v, wtype: t, min: p.week[L.dow(v)].min, w: L.workout(p, t, p.week[L.dow(v)].min, { d: v }) }); },
    free: () => openSheet({ type: 'free', min: 30, d: L.today() }),
    freemin: v => { ui.sheet.min = +v; renderSheet(); },
    freego: v => openSheet({ type: 'wk', d: L.today(), wtype: v, min: ui.sheet.min, w: L.workout(P(), v, ui.sheet.min, { d: L.today() }) }),
    start: () => startPlayer(ui.sheet.w, ui.sheet.d),
    ex: v => { if (ui.sheet && ui.sheet.type === 'wk') ui.back = ui.sheet; openSheet({ type: 'ex', id: v }); },
    lib: v => { ui.lib = v; keepScroll(render); },
    spd: () => { ui.speed = ui.speed === 1 ? 0.5 : 1; document.querySelector('.spd').textContent = ui.speed === 1 ? 'Hız 1×' : 'Yavaş 0,5×'; },
    swapex: v => { const pl = ui.player, cur = ui.sheet && ui.sheet.type === 'wk' ? ui.sheet : null;
      if (pl && !pl.done) { const st = pl.steps[pl.i]; ui.back = null; openSheet({ type: 'swapex', orig: st.orig, cur: st.id, from: 'player', used: pl.steps.map(x => x.id || x.next) }); }
      else if (cur) { const b = cur.w.blocks.find(x => x.orig === v); ui.back = cur; openSheet({ type: 'swapex', orig: v, cur: b ? b.id : v, from: 'wk', used: cur.w.blocks.map(x => x.id) }); } },
    swapto: v => { const s = ui.sheet, p = P(), orig = s.orig; p.swapEx = p.swapEx || {}; if (v === orig) delete p.swapEx[orig]; else p.swapEx[orig] = v; save();
      if (s.from === 'player') { const pl = ui.player, ex = EX.get(v);
        pl.steps.forEach(st => { if (st.orig !== orig) return; if (st.kind === 'rest') { st.next = v; return; } st.id = v; st.load = L.loadFor(ex, p);
          if (!st.circuit) { if (ex.type === 'time') { if (!st.sec) { st.sec = 30; delete st.reps; } } else { if (!st.reps) { st.reps = 12; delete st.sec; } st.each = !!ex.each; } } });
        ui.sheet = null; renderSheet(); setStep(pl.i); }
      else { const b = ui.back; ui.back = null; openSheet({ type: 'wk', d: b.d, wtype: b.wtype, min: b.min, w: L.workout(p, b.wtype, b.min, { d: b.d }) }); } },
    stepman: () => { openSheet({ type: 'steps' }); setTimeout(() => { const i = $('#stn'); i && i.focus(); }, 250); },
    stepgoal: v => { const p = P(); p.stepGoal = +v; save(); const cur = $('#stn').value; renderSheet(); $('#stn').value = cur; },
    stepsave: () => { const p = P(), x = numIn($('#stn').value); if (x != null && x >= 0 && x <= 100000) { p.stepLog = p.stepLog || {}; p.stepLog[L.today()] = Math.round(x); } save(); closeSheet(); keepScroll(render); },
    stepauto: () => { const p = P(); p.stepsOn = !p.stepsOn; if (p.stepsOn) p.stepsFrom = L.today(); save(); keepScroll(render); try { if (p.stepsOn) Android.stepsEnable(); else if (!S.profiles.some(q => q && q.stepsOn)) Android.stepsDisable(); } catch (e) { } },
    week: v => openSheet({ type: 'week', mon: v || L.monday(L.today()) }),
    weeknav: v => { const m = L.addDays(ui.sheet.mon, +v); if (m <= L.monday(L.today())) { ui.sheet.mon = m; renderSheet(); } },
    pose: v => { ui.pose = v; ui.cmpA = ui.cmpB = null; keepScroll(render); },
    phview: v => openSheet({ type: 'photo', id: v }),
    phdel: v => { PH.del(v, () => { closeSheet(); ui.cmpA = ui.cmpB = null; keepScroll(render); }); },
    rem: v => { const r = S.house.rem = S.house.rem || {}; r[v] = !r[v]; save(); if (r[v]) { try { NATIVE && Android.askNotify && Android.askNotify(); } catch (e) { } } syncRem(); keepScroll(render); },
    close: () => { if (ui.sheet && (ui.sheet.type === 'ex' || ui.sheet.type === 'swapex') && ui.back) { const b = ui.back; ui.back = null; ui.speed = 1; openSheet(b); } else { ui.back = null; ui.speed = 1; closeSheet(); } },
    scrim: (v, e) => { if (e.target.classList.contains('scrim')) A.close(); },
    day: v => { ui.day = v; keepScroll(render); },
    eat: v => { const [d, s] = v.split('|'), p = P(); p.eaten[d] = p.eaten[d] || {}; p.eaten[d][s] = !p.eaten[d][s]; save(); ui.pop = p.eaten[d][s] ? v : null; if (p.eaten[d][s]) buzz(15); keepScroll(render); ui.pop = null; },
    swap: v => { const [d, s] = v.split('|'), k = L.monday(d) + '|' + L.dow(d) + '|' + s; S.house.swaps[k] = (S.house.swaps[k] || 0) + 1; save(); keepScroll(render); },
    water: v => { const p = P(), td = L.today(), was = p.water[td] || 0; p.water[td] = was === +v ? +v - 1 : +v; save(); ui.pop = p.water[td] > was ? 'w' + p.water[td] : null; keepScroll(render); ui.pop = null; },
    walk: () => { const p = P(), td = L.today(); p.walked = p.walked || {}; p.walked[td] = !p.walked[td]; save(); keepScroll(render); },
    actadd: () => openSheet({ type: 'act', i: 0, min: 45, manual: false, k: 0 }),
    actsel: v => { const s = ui.sheet; readAct(); s.i = +v; renderSheet(); },
    actsave: () => { const s = ui.sheet; readAct(); const p = P(), td = L.today(), a = L.ACTS[s.i]; const k = s.manual ? s.k : L.actKcal(a[1], L.lastWeight(p), s.min || 0);
      if (!(k > 0 && k <= 6000)) { $('#am').style.borderColor = 'var(--acc)'; return; }
      p.acts = p.acts || {}; (p.acts[td] = p.acts[td] || []).push({ n: a[0] === 'Diğer' && s.name ? s.name : a[0], min: s.min || 0, k: Math.round(k) }); save(); closeSheet(); keepScroll(render); },
    actdel: v => { const p = P(), td = L.today(); if (p.acts && p.acts[td]) { p.acts[td].splice(+v, 1); save(); keepScroll(render); } },
    xadd: v => { openSheet({ type: 'food', d: v, q: '' }); setTimeout(() => { const i = $('#fq'); i && i.focus(); }, 250); },
    xcat: v => { ui.sheet.cat = v || null; $('#fres').innerHTML = foodResults(); document.querySelector('.sheet .bd').scrollTop = 0; },
    xsel: v => { const x = myFoods().find(f => f.n === v) || FOODDB.list.find(f => f.n === v); if (!x) return; ui.sheet.sel = x; ui.sheet.g = x.g; renderSheet(); },
    xback: () => { ui.sheet.sel = null; ui.sheet.custom = false; renderSheet(); },
    xcustom: () => { ui.sheet.custom = true; renderSheet(); },
    xstep: v => { const s = ui.sheet, x = s.sel; const q = Math.max(0.5, Math.round((s.g / x.g + (+v)) * 2) / 2); s.g = q * x.g; renderSheet(); },
    xcsave: () => { const g = k => document.querySelector('[data-c="' + k + '"]').value, n = String(g('n')).trim().slice(0, 40), k = numIn(g('k')); const er = $('#cerr');
      if (!n || !(k >= 0 && k <= 5000)) { er.textContent = 'Ad ve kalori gerekli.'; er.style.display = 'block'; return; }
      const x = { n, k, p: numIn(g('p')) || 0, c: numIn(g('c')) || 0, f: numIn(g('f')) || 0, u: 'porsiyon', g: 100, custom: 1 };
      const L2 = myFoods(), i = L2.findIndex(f => f.n === n); if (i >= 0) L2[i] = x; else L2.unshift(x); save(); ui.sheet.custom = false; ui.sheet.sel = x; ui.sheet.g = 100; renderSheet(); },
    xsave: () => { const s = ui.sheet, x = s.sel, p = P(), v = foodCalc(x, s.g); p.extra = p.extra || {}; (p.extra[s.d] = p.extra[s.d] || []).push({ n: x.n, a: unitTxt(x, s.g), k: Math.round(v.k), p: Math.round(v.p * 10) / 10, c: Math.round(v.c * 10) / 10, f: Math.round(v.f * 10) / 10 });
      p.recent = [x.n].concat((p.recent || []).filter(n => n !== x.n)).slice(0, 8); save(); closeSheet(); keepScroll(render); },
    xdel: v => { const [d, i] = v.split('|'), p = P(); if (p.extra && p.extra[d]) { p.extra[d].splice(+i, 1); save(); keepScroll(render); } },
    shop: () => openSheet({ type: 'shop' }),
    shopck: v => { const k = L.monday(ui.day); S.house.shop[k] = S.house.shop[k] || {}; S.house.shop[k][v] = !S.house.shop[k][v]; save(); const bd = document.querySelector('.sheet .bd'), y = bd.scrollTop; renderSheet(); document.querySelector('.sheet .bd').scrollTop = y; },
    addw: () => { openSheet({ type: 'addw' }); setTimeout(() => { const i = $('#iw'); i && i.focus(); }, 250); },
    savew: () => { const kg = numIn($('#iw').value), d = $('#id').value || L.today(); if (!(kg >= 30 && kg <= 300)) { $('#iw').style.borderColor = 'var(--acc)'; return; } setWeight(P(), d, Math.round(kg * 10) / 10); save(); closeSheet(); render(); },
    delw: v => { const p = P(); if (p.weights.length < 2) return; p.weights = p.weights.filter(x => x.d !== v); save(); keepScroll(render); },
    addm: () => openSheet({ type: 'addm' }),
    savem: () => { const m = { d: L.today() }; let n = 0; document.querySelectorAll('[data-m]').forEach(el => { const x = numIn(el.value); if (x >= 10 && x <= 250) { m[el.dataset.m] = Math.round(x * 10) / 10; n++; } }); if (!n) return; const p = P(), old = p.meas.find(x => x.d === m.d); if (old) Object.assign(old, m); else p.meas.push(m); save(); closeSheet(); render(); },
    delm: () => { P().meas.pop(); save(); keepScroll(render); },
    mk: v => { ui.measKey = v; keepScroll(render); },
    adj: v => { const p = P(); p.calAdj = (p.calAdj || 0) + (+v); p.adjDate = L.today(); save(); render(); },
    adjreset: () => { const p = P(); p.calAdj = 0; p.adjDate = null; save(); render(); },
    edit: () => { ui.form = blankForm(P()); render(); window.scrollTo(0, 0); },
    fs: (v, e, el) => { readForm(); ui.form[el.dataset.k] = el.dataset.k === 'snacks' || el.dataset.k === 'walk' || el.dataset.k === 'eatBack' || el.dataset.k === 'cheat' ? +v : v; keepScroll(render); },
    fw: (v, e, el) => { readForm(); const d = ui.form.week[+el.dataset.k]; d.on = +v > 0; if (+v) d.min = +v; keepScroll(render); },
    fx: v => { readForm(); const a = ui.form.excl, i = a.indexOf(v); i >= 0 ? a.splice(i, 1) : a.push(v); keepScroll(render); },
    fsave: saveForm,
    fcancel: () => { ui.form = null; if (!P()) S.active = S.profiles[0] ? 0 : 1; render(); },
    export: () => openSheet({ type: 'export' }),
    import: () => openSheet({ type: 'import' }),
    share: () => { const t = dump(); if (NATIVE) Android.share(t); else if (navigator.share) navigator.share({ text: t }).catch(() => { }); else A.copy(); },
    copy: () => { const b = $('#bk'); b.select(); try { document.execCommand('copy'); } catch (e) { } },
    doimport: () => { try { const o = JSON.parse($('#bk').value.trim()); if (!o || !Array.isArray(o.profiles)) throw 0; const n = norm(o); if (!n.profiles[0] && !n.profiles[1]) throw 0; const k0 = (S.house.el || {}).key; S = n; if (k0) { S.house.el = S.house.el || {}; S.house.el.key = k0; } save(); closeSheet(); ui.tab = 'bugun'; render(); } catch (e) { const er = $('#ierr'); er.textContent = 'Bu metin geçerli bir yedek değil. Tamamını kopyaladığından emin ol.'; er.style.display = 'block'; } },
    wipe: () => openSheet({ type: 'confirm', title: 'Profili sil', body: P().name + ' profilinin tüm verileri (tartılar, ölçüler, antrenman geçmişi) kalıcı olarak silinecek.', yes: 'Sil', fn: () => { PH.list.filter(x => x.pi === S.active).forEach(x => PH.del(x.id)); S.profiles[S.active] = null; if (S.profiles[1 - S.active]) S.active = 1 - S.active; save(); ui.tab = 'bugun'; render(); } }),
    yes: () => { const f = ui.sheet.fn; closeSheet(); f && f(); },
    pnext: () => setStep(ui.player.i + 1),
    pprev: () => setStep(ui.player.i - (ui.player.steps[ui.player.i].kind === 'work' ? 2 : 1)),
    ppause: () => { const pl = ui.player; pl.paused = !pl.paused; if (pl.paused) hush(); renderPlayer(); },
    padd: () => { ui.player.left += 15; },
    pinfo: () => { ui.player.info = !ui.player.info; renderPlayer(); },
    pquit: () => openSheet({ type: 'confirm', title: 'Antrenmandan çık', body: 'Antrenman yarıda kalacak ve kaydedilmeyecek.', yes: 'Çık', fn: () => { ui.player = null; awake(false); hush(); renderPlayer(); } }),
    elsave: () => { const k = ($('#elkey').value || '').trim(), m = $('#elmsg'); if (k.length < 20) { m.textContent = 'Anahtarın tamamını yapıştır.'; return; }
      const c = EL.conf(); c.key = k; EL.reset(); voice().off = false; save(); m.style.color = 'var(--mute)'; m.textContent = 'Deneniyor...';
      EL.get(TESTLINE()).then(u => { if (u) { EL.speak(TESTLINE(), true); keepScroll(render); } else { const er = EL.err(); delete c.key; c.dead = false; save(); m.style.color = 'var(--red)'; m.textContent = er || 'Bağlanılamadı.'; } }); },
    eltest: () => { const m = $('#elmsg'); EL.reset(); save(); m.style.color = 'var(--mute)'; m.textContent = 'Hazırlanıyor...'; EL.get(TESTLINE()).then(u => { if (u) { EL.speak(TESTLINE(), true); m.textContent = 'Çalıyor.'; } else { m.style.color = 'var(--red)'; m.textContent = EL.err() || 'Ses alınamadı.'; } }); },
    elvoice: v => { EL.conf().voice = v; save(); keepScroll(render); A.eltest(); },
    eldel: () => openSheet({ type: 'confirm', title: 'Anahtarı kaldır', body: 'ElevenLabs bağlantısı kesilir, koç telefonun kendi sesine döner. Kaydedilmiş cümleler telefonda kalır.', yes: 'Kaldır', fn: () => { EL.stop(); S.house.el = { voice: EL.vid() }; save(); render(); } }),
    flat: () => { S.house.flat = !S.house.flat; save(); keepScroll(render); },
    voicetog: () => { const v = voice(); v.off = !v.off; save(); if (v.off) hush(); else say('Sesli koç açık', true); renderPlayer(); },
    tempotog: () => { S.house.tempoOff = !S.house.tempoOff; save(); warmVoice(); setStep(ui.player.i); },
    vset: v => { if (v === 'tempoOff2') { S.house.tempoOff = !S.house.tempoOff; save(); keepScroll(render); return; } const o = voice(); o[v] = !o[v]; save(); if (v === 'off' && !o.off) say('Sesli koç açık. Antrenmanda hareketleri, süreleri ve tekrarları söyleyeceğim.', true); keepScroll(render); },
    quick: () => { const p = P(), td = L.today(), t = L.schedule(p)[L.dow(td)] || 'fullA'; startPlayer(L.workout(p, t, 10, { quick: true, d: td }), td); },
    feel: v => finishWorkout(+v)
  };
  document.addEventListener('change', e => {
    const t = e.target;
    if (t.id === 'phin' && t.files && t.files[0]) { const pose = ui.pose, pi = S.active, d = L.today(); shrink(t.files[0], data => { if (!data) { openSheet({ type: 'msg', title: 'Fotoğraf açılamadı', body: 'Bu dosya okunamadı. Başka bir fotoğraf seçmeyi dene.' }); return; } PH.put({ id: pi + '|' + d + '|' + pose, pi, d, pose, data }, err => { if (err) openSheet({ type: 'msg', title: 'Kaydedilemedi', body: 'Fotoğraf saklanamadı; telefonda boş alan kalmamış olabilir.' }); ui.cmpA = ui.cmpB = null; keepScroll(render); }); }); }
    if (t.dataset && t.dataset.cmp) { ui['cmp' + t.dataset.cmp.toUpperCase()] = t.value; keepScroll(render); }
    if (t.dataset && t.dataset.rem) { (S.house.rem = S.house.rem || {})[t.dataset.rem] = t.value; save(); syncRem(); }
  });
  document.addEventListener('input', e => {
    const s0 = ui.sheet; if (s0 && s0.type === 'act' && e.target.id === 'am') { const x = numIn(e.target.value) || 0, est = L.actKcal(L.ACTS[s0.i][1], L.lastWeight(P()), x); $('#aest').textContent = est; $('#ak').placeholder = est; }
    const s = ui.sheet; if (!s || s.type !== 'food') return;
    if (e.target.id === 'fq') { s.q = e.target.value; s.cat = null; $('#fres').innerHTML = foodResults(); }
    if (e.target.id === 'fg' && s.sel) { const g = numIn(e.target.value); if (g > 0 && g <= 5000) { s.g = g; const v = foodCalc(s.sel, g); $('#xq').textContent = String(Math.round(g / s.sel.g * 10) / 10).replace('.', ','); const b = document.querySelectorAll('#xsum b'); [v.k, v.p, v.c, v.f].forEach((n, i) => b[i].textContent = Math.round(n)); } }
  });
  document.addEventListener('click', e => { const el = e.target.closest('[data-a]'); if (!el) return; const fn = A[el.dataset.a]; if (fn) fn(el.dataset.v, e, el); });
  window.__back = () => {
    if (ui.sheet) { A.close(); return true; }
    if (ui.player) { ui.player.done ? finishWorkout(0) : A.pquit(); return true; }
    if (ui.form && P()) { ui.form = null; render(); return true; }
    if (ui.tab !== 'bugun' && P()) { A.tab('bugun'); return true; }
    return false;
  };
  setInterval(tick, 200);
  { let dx0 = null;
    document.addEventListener('pointerdown', e => { if (e.target.matches && e.target.matches('canvas[data-ex]') && use3d()) { dx0 = e.clientX; } });
    document.addEventListener('pointermove', e => { if (dx0 == null) return; ui.yaw = Math.max(-1.4, Math.min(1.4, (ui.yaw || 0) + (e.clientX - dx0) * 0.01)); dx0 = e.clientX; });
    const up = () => { dx0 = null; }; document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
    document.addEventListener('dblclick', e => { if (e.target.matches && e.target.matches('canvas[data-ex]')) ui.yaw = 0; }); }
  render(); requestAnimationFrame(loop);
  try { if (NATIVE && Android.stepsRead && S.profiles.some(q => q && q.stepsOn)) Android.stepsRead(); } catch (e) { }
  PH.open(() => { if (ui.tab === 'takip' && !ui.form && !ui.sheet) keepScroll(render); });
  syncRem();
  window.addEventListener('resize', () => { drawStills(); drawCharts(); });
  // uygulama arka plandan dönünce (ör. gece yarısından sonra) günü yenile
  let shownDay = L.today();
  document.addEventListener('visibilitychange', () => { if (!document.hidden && L.today() !== shownDay) { shownDay = L.today(); ui.day = shownDay; if (!ui.form && !ui.player && !ui.sheet) render(); } });
  window.__state = () => S; window.__ui = ui; window.__render = render;
})();
