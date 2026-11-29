/* Egzersiz kütüphanesi: pozlar + anlatım. Koordinatlar 400x300 sahne, zemin y=250. */
const EX = (() => {
  const T0 = { t: [202, 244], b: 1 };
  const F = (p, d, cue, br, eff, e) => ({ p, d, cue, br, eff: eff ? 1 : 0, e });
  const CAMF = [52, 72, 268];   // yer hareketleri için yakın kadraj
  const L = [];
  const def = o => { L.push(o); };

  /* ---------- ALT VÜCUT ---------- */
  (() => {
    const top = { hip: [200, 156], torso: 177, hd: 178, aN: [12, 25], lN: T0 };
    const bot = { hip: [176, 206], torso: 142, hd: 166, aN: [78, 84], lN: T0 };
    def({ id: 'squat', name: 'Squat', sub: 'Vücut ağırlığı', cat: 'alt', view: 'side', mus: ['quads', 'glutes'], musTxt: 'Ön bacak, kalça', trace: 'hip', type: 'reps', load: null, k: 1,
      frames: [F(top, 1.1, 'Topuklardan iterek kalk', 'out', 1), F(bot, 1.6, 'Kalçayı geriye vererek in', 'in'), F(bot, 0.35, 'Altta kısa dur', 'hold')],
      how: ['Ayaklar omuz genişliğinde, parmak uçları hafif dışa baksın.', 'Sandalyeye oturur gibi kalçanı geriye ver, dizlerini bük.', 'Uylukların yere paralel olana kadar in; göğsün dik, bakışın karşıda.', 'Topuklarından güç alarak kalk, üstte kalçanı sık.'],
      err: ['Dizlerin içe çökmesi (dizler ayak parmak yönünü izlemeli)', 'Topukların yerden kalkması', 'Sırtın kamburlaşması'],
      tip: 'Zor geliyorsa arkana bir sandalye koy, hafifçe dokunup kalk.' });
    const gt = { hip: [200, 156], torso: 177, hd: 178, aN: [18, 152], lN: T0 };
    const gb = { hip: [176, 206], torso: 148, hd: 166, aN: [36, 158], lN: T0 };
    def({ id: 'goblet', name: 'Goblet Squat', sub: 'Tek dambıl göğüste', cat: 'alt', view: 'side', mus: ['quads', 'glutes'], musTxt: 'Ön bacak, kalça, karın', props: { db: 'one', dbRot: 'v' }, trace: 'hip', type: 'reps', load: [10, 10, 10, 5, 5, 10], dbn: 1, k: 1.15,
      frames: [F(gt, 1.1, 'Topuklardan iterek kalk', 'out', 1), F(gb, 1.7, 'Kontrollü in, dirsekler dizlerin içinde', 'in'), F(gb, 0.35, 'Altta kısa dur', 'hold')],
      how: ['Dambılı dik tutup iki elinle bir ucundan kavra, göğsüne yasla.', 'Ayaklar omuzdan biraz geniş. Kalçanı geriye-aşağı indir.', 'Altta dirseklerin dizlerinin iç tarafına gelsin, göğüs dik kalsın.', 'Nefes vererek topuklarından it ve kalk.'],
      err: ['Dambılın göğüsten uzaklaşıp öne düşmesi', 'Dizlerin içe kapanması', 'Yarım inmek'],
      tip: 'Ağırlık göğsünde olduğu için dik durmak kolaylaşır; squat tekniğini öğrenmek için en iyi hareket.' });
    const bt = { hip: [200, 156], torso: 177, hd: 178, aN: [14, 166], lN: T0 };
    const bb = { hip: [176, 206], torso: 148, hd: 166, aN: [32, 164], lN: T0 };
    def({ id: 'bandsquat', name: 'Bantlı Squat', sub: 'Direnç bandı', cat: 'alt', view: 'side', mus: ['quads', 'glutes'], musTxt: 'Ön bacak, kalça', props: { band: [['footN', 'haN']] }, trace: 'hip', type: 'reps', load: null, k: 1.1,
      frames: [F(bt, 1.2, 'Banda karşı iterek kalk', 'out', 1), F(bb, 1.6, 'Kontrollü in', 'in'), F(bb, 0.3, 'Altta kısa dur', 'hold')],
      how: ['Bandın ortasına iki ayağınla bas, uçlarını omuz hizasında tut.', 'Dirsekler önde, eller omuzlarda sabit.', 'Kalçanı geriye vererek in.', 'Kalkarken bant gerilir; üstte kalçanı sık.'],
      err: ['Ellerin aşağı düşmesi', 'Bandın ayak altından kayması (ayak ortasına bas)'],
      tip: 'Bant üstte en zor olur; kalkışın son kısmında hızlanma, kontrollü bitir.' });
    const su = { hip: [200, 158], torso: 180, aN: { t: [204, 160], b: 1 }, lN: { t: [236, 244], b: 1 } };
    const sd = { hip: [200, 200], torso: 180, aN: { t: [204, 204], b: 1 }, lN: { t: [236, 244], b: 1 } };
    def({ id: 'sumo', name: 'Sumo Squat', sub: 'Geniş duruş, dambıl', cat: 'alt', view: 'front', mus: ['quads', 'glutes'], musTxt: 'İç bacak, kalça, ön bacak', props: { db: 'one', dbRot: 'v' }, type: 'reps', load: [10, 10, 10, 5, 10, 10], dbn: 1, k: 1.1,
      frames: [F(su, 1.1, 'Topuklardan it, kalçayı sık', 'out', 1), F(sd, 1.6, 'Dizleri dışa açarak in', 'in'), F(sd, 0.3, 'Altta kısa dur', 'hold')],
      how: ['Ayakları omuzdan belirgin geniş aç, parmak uçları 45° dışa.', 'Dambılı iki elinle bacaklarının arasında sarkıt.', 'Sırt dik, dizler ayak parmak yönünde dışa açılarak in.', 'Kalkarken iç bacak ve kalçanı sık.'],
      err: ['Dizlerin içe düşmesi', 'Gövdenin öne eğilmesi'],
      tip: 'İç bacağı klasik squattan daha çok çalıştırır.' });
    const rt = { hip: [200, 156], torso: 178, hd: 178, aN: [2, 4], lN: T0 };
    const rb = { hip: [184, 160], torso: 105, hd: 122, aN: [-24, -24], lN: T0 };
    def({ id: 'rdl', name: 'Romanian Deadlift', sub: 'Dambıl', cat: 'alt', view: 'side', mus: ['hams', 'glutes', 'lowback'], musTxt: 'Arka bacak, kalça, bel', props: { db: 'both', dbRot: 'h' }, trace: 'haN', type: 'reps', load: [10, 10, 10, 5, 10, 10], dbn: 2, k: 1.1,
      frames: [F(rt, 1.2, 'Kalçayı öne iterek doğrul', 'out', 1), F(rb, 2.0, 'Kalçayı geriye it, dambıllar bacaklara yakın insin', 'in'), F(rb, 0.3, 'Arka bacakta gerginliği hisset', 'hold')],
      how: ['Dambıllar uylukların önünde, dizler hafif bükülü ve öyle kalır.', 'Belini bükmeden kalçanı arkadaki duvara değdirecekmiş gibi geriye it.', 'Dambıllar bacaklarına yakın kayarak kaval kemiği ortasına kadar insin.', 'Kalçanı öne iterek doğrul. Hareket belden değil kalçadan gelir.'],
      err: ['Sırtın yuvarlanması (en önemli hata)', 'Dizleri squat gibi fazla bükmek', 'Dambılların bacaktan uzaklaşması'],
      tip: 'Sırtın düz kalamıyorsa daha az in. Menzil esnedikçe artar.' });
    const ls = { hip: [226, 156], torso: 178, aN: [2, 5], lN: { t: [232, 244], b: 1 }, lF: { t: [226, 244], b: 1 }, fF: 90 };
    const lb = { hip: [196, 196], torso: 175, aN: [2, 5], lN: { t: [232, 244], b: 1 }, lF: { t: [138, 238], b: 1 }, fF: 20 };
    def({ id: 'lunge', name: 'Geri Lunge', sub: 'Dambıl (isteğe bağlı)', cat: 'alt', view: 'side', mus: ['quads', 'glutes'], musTxt: 'Ön bacak, kalça, denge', props: { db: 'both', dbRot: 'h' }, trace: 'hip', type: 'reps', each: 1, load: [5, 10, 10, 0, 5, 5], dbn: 2, k: 1.2,
      frames: [F(ls, 1.1, 'Öndeki topuktan iterek başa dön', 'out', 1), F(lb, 1.5, 'Geriye büyük adım at, arka diz yere yaklaşsın', 'in'), F(lb, 0.3, 'Altta dengeni koru', 'hold')],
      how: ['Dik dur, dambıllar yanlarda.', 'Bir ayağınla geriye büyük bir adım at.', 'İki diz de yaklaşık 90° olana kadar dümdüz aşağı in; arka diz yere değmeden dur.', 'Öndeki ayağın topuğundan iterek başlangıca dön. Tekrarları bitirip bacak değiştir.'],
      err: ['Ön dizin içe kaçması', 'Gövdenin öne yıkılması', 'Adımı kısa atmak (ön topuk kalkar)'],
      tip: 'Geri lunge diz dostudur. Denge zorsa duvara hafifçe tutun.' });
    const bd = { hip: [182, 238], sh: [122, 238], hd: 270, aN: [90, 90], lN: { t: [236, 244], b: 1 } };
    const bu = { hip: [174, 208], sh: [122, 238], hd: 270, aN: [90, 90], lN: { t: [236, 244], b: 1 } };
    def({ id: 'bridge', name: 'Kalça Köprüsü', sub: 'Glute Bridge', cat: 'alt', view: 'side', cam: CAMF, mus: ['glutes', 'hams'], musTxt: 'Kalça, arka bacak', props: { mat: [80, 190] }, trace: 'hip', type: 'reps', load: [10, 10, 10, 0, 5, 10], dbn: 1, k: 0.8,
      frames: [F(bu, 1.0, 'Topuklardan it, kalçayı kaldır', 'out', 1), F(bu, 0.8, 'Üstte kalçayı 1 sn sık', 'hold', 1), F(bd, 1.5, 'Omurga omurga yavaşça in', 'in')],
      how: ['Sırtüstü yat, dizler bükülü, ayaklar kalçaya yakın ve yere tam basılı.', 'Karnını hafif sık, topuklarından iterek kalçanı kaldır.', 'Omuz-kalça-diz tek çizgi olunca dur, kalçanı 1 saniye sık.', 'Yavaşça in. Ağırlık kullanıyorsan dambılı kasık üstüne koyup elinle tut.'],
      err: ['Belden aşırı kavis yapmak', 'Ayak parmaklarından itmek', 'Üstte kalçayı sıkmadan hemen inmek'],
      tip: 'Kalçayı hissetmiyorsan ayaklarını biraz daha kalçana yaklaştır.' });
    const cd = { hip: [200, 156], torso: 178, aN: [2, 5], lN: { t: [200, 244], b: 1 }, fN: 90 };
    const cu = { hip: [202, 146], torso: 178, aN: [2, 5], lN: { t: [203, 234], b: 1 }, fN: 38 };
    def({ id: 'calf', name: 'Baldır Kaldırma', sub: 'Calf Raise', cat: 'alt', view: 'side', mus: ['calves'], musTxt: 'Baldır', props: { db: 'both', dbRot: 'h' }, type: 'reps', load: [10, 10, 10, 5, 10, 10], dbn: 2, k: 0.7,
      frames: [F(cu, 0.9, 'Parmak uçlarında yüksel', 'out', 1), F(cu, 0.6, 'Tepede 1 sn sık', 'hold', 1), F(cd, 1.4, 'Yavaşça in', 'in')],
      how: ['Dik dur, dambıllar yanlarda.', 'Parmak uçlarına olabildiğince yüksel.', 'Tepede 1 saniye bekle.', 'Topuklarını yavaşça indir.'],
      err: ['Hızlı zıplar gibi yapmak', 'Dizleri bükmek'],
      tip: 'Bir basamağın kenarında yaparsan hareket açıklığı artar.' });
  })();

  /* ---------- ÜST VÜCUT ---------- */
  (() => {
    const pt = { hip: [199.7, 202.7], sh: [256, 182], hd: 105, aN: { t: [256, 246], b: -1 }, lN: { t: [112, 235], b: 1 }, fN: 0 };
    const pb = { hip: [202.2, 228.4], sh: [262, 224], hd: 100, aN: { t: [256, 246], b: -1 }, lN: { t: [112, 235], b: 1 }, fN: 0 };
    def({ id: 'pushup', name: 'Şınav', sub: 'Push-up', cat: 'ust', view: 'side', cam: [66, 72, 268], mus: ['chest', 'triceps', 'shoulders'], musTxt: 'Göğüs, arka kol, omuz', trace: 'S', type: 'reps', load: null, k: 1.1,
      frames: [F(pt, 1.0, 'Yeri iterek kalk', 'out', 1), F(pb, 1.6, 'Vücut tek parça, göğsü yere yaklaştır', 'in'), F(pb, 0.25, 'Altta kısa dur', 'hold')],
      how: ['Eller omuzlardan biraz geniş, omuz hizasının altında.', 'Baştan topuğa dümdüz bir çizgi: karın ve kalça sıkı.', 'Dirsekler gövdeye yaklaşık 45° açıyla bükülerek in.', 'Göğüs yere yaklaşınca yeri iterek kalk.'],
      err: ['Belin çökmesi ya da kalçanın havaya kalkması', 'Dirseklerin yana 90° açılması', 'Başın öne düşmesi', 'Yarım tekrar'],
      tip: 'Tam şınav henüz zorsa diz üstü şınavla başla; 12 temiz tekrar yapınca tam şınava geç.' });
    const kt = { hip: [204.3, 212.4], sh: [256, 182], hd: 105, aN: { t: [262, 246], b: -1 }, lN: [-60, -150], fN: -150 };
    const kb = { hip: [210.3, 231.7], sh: [270, 226], hd: 100, aN: { t: [262, 246], b: -1 }, lN: [-85, -160], fN: -160 };
    def({ id: 'kneepush', name: 'Diz Üstü Şınav', sub: 'Başlangıç', cat: 'ust', view: 'side', cam: [76, 72, 268], mus: ['chest', 'triceps', 'shoulders'], musTxt: 'Göğüs, arka kol, omuz', props: { mat: [110, 120] }, trace: 'S', type: 'reps', load: null, k: 0.85,
      frames: [F(kt, 1.0, 'Yeri iterek kalk', 'out', 1), F(kb, 1.6, 'Omuz-kalça-diz düz, göğsü indir', 'in'), F(kb, 0.25, 'Altta kısa dur', 'hold')],
      how: ['Dizlerin yerde (altına havlu/mat koy), eller omuzdan biraz geniş.', 'Omuzdan dize düz bir çizgi oluştur, kalçanı geride bırakma.', 'Dirsekleri 45° açıyla bükerek göğsünü yere yaklaştır.', 'İterek kalk.'],
      err: ['Kalçanın geride kalması (yalnızca baş inip kalkar)', 'Belin çökmesi'],
      tip: 'Göğsün ellerinin arasına insin, başın değil.' });
    const sb = { hip: [200, 156], torso: 180, aN: [78, 176], lN: { t: [212, 244], b: 1 } };
    const stp = { hip: [200, 156], torso: 180, aN: [163, 176], lN: { t: [212, 244], b: 1 } };
    def({ id: 'ohp', name: 'Omuz Pres', sub: 'Dambıl, ayakta', cat: 'ust', view: 'front', cam: [40, 16, 320], mus: ['shoulders', 'triceps'], musTxt: 'Omuz, arka kol', props: { db: 'both', dbRot: 'h' }, trace: 'haN', type: 'reps', load: [5, 10, 10, 2, 5, 5], dbn: 2, k: 1,
      frames: [F(stp, 1.0, 'Dambılları baş üstüne it', 'out', 1), F(sb, 1.6, 'Kulak hizasına kontrollü indir', 'in'), F(sb, 0.2, '', 'hold')],
      how: ['Dambılları omuz hizasında tut, avuçlar karşıya, dirsekler bileklerin altında.', 'Karnını ve kalçanı sık; belden geriye yaslanma.', 'Dambılları baş üstünde kollar neredeyse düz olana kadar it.', 'Kulak hizasına kadar yavaşça indir.'],
      err: ['Belden geriye kavis yapmak', 'Dirseklerin fazla arkaya açılması', 'Bacaklardan hız almak'],
      tip: 'Bel kavisin artıyorsa hareketi oturarak yap.' });
    const fb = { hip: [182, 238], sh: [122, 238], hd: 270, aN: [96, 180], lN: { t: [236, 244], b: 1 } };
    const ft = { hip: [182, 238], sh: [122, 238], hd: 270, aN: [177, 180], lN: { t: [236, 244], b: 1 } };
    def({ id: 'floorpress', name: 'Yerde Göğüs Pres', sub: 'Dambıl, floor press', cat: 'ust', view: 'side', cam: CAMF, mus: ['chest', 'triceps'], musTxt: 'Göğüs, arka kol, ön omuz', props: { db: 'both', dbRot: 'h', mat: [80, 190] }, trace: 'haN', type: 'reps', load: [10, 10, 10, 5, 5, 10], dbn: 2, k: 0.9,
      frames: [F(ft, 1.0, 'Dambılları göğsün üstüne it', 'out', 1), F(fb, 1.7, 'Dirsekler yere hafifçe değene kadar indir', 'in'), F(fb, 0.3, 'Yerde kısa dur', 'hold')],
      how: ['Sırtüstü yat, dizler bükülü. Dambıllar göğüs hizasında, dirsekler gövdeye 45°.', 'Dambılları göğsünün üstünde kollar düzleşene kadar it.', 'Yavaşça indir; üst kolun yere hafifçe değsin.', 'Yerde 1 an durup tekrar it. Zeminin durdurması omzunu korur.'],
      err: ['Dirsekleri yere çarpmak', 'Dirseklerin omuz hizasına açılması', 'Bileklerin geriye kırılması'],
      tip: 'Sehpa olmadan göğüs çalıştırmanın en güvenli yolu.' });
    const ld = { hip: [200, 156], torso: 180, aN: [8, 10], lN: { t: [212, 244], b: 1 } };
    const lu = { hip: [200, 156], torso: 180, aN: [86, 91], lN: { t: [212, 244], b: 1 } };
    def({ id: 'lateral', name: 'Yana Açış', sub: 'Lateral Raise', cat: 'ust', view: 'front', mus: ['shoulders'], musTxt: 'Yan omuz', props: { db: 'both', dbRot: 'h' }, trace: 'haN', type: 'reps', load: [2, 5, 5, 2, 2, 5], dbn: 2, k: 0.8,
      frames: [F(lu, 1.1, 'Kolları omuz hizasına kadar yana aç', 'out', 1), F(lu, 0.4, 'Üstte kısa dur', 'hold', 1), F(ld, 1.8, 'Yavaşça indir', 'in')],
      how: ['Dambıllar yanlarda, dirsekler çok hafif bükülü.', 'Kollarını yana doğru omuz hizasına kadar kaldır.', 'Üstte dirsek bilekten biraz yüksek olsun; omuzlarını kulaklarına çekme.', 'İnişi 2-3 saniyede yap.'],
      err: ['Gövdeyi sallayıp hız almak', 'Omuz hizasının üstüne çıkmak', 'Omuzları kulaklara çekmek'],
      tip: 'Bu harekette hafif ağırlık + yavaş tempo, ağır ağırlıktan daha etkilidir.' });
    const k1 = { hip: [186, 160], torso: 112, hd: 126, aN: [-68, 4], lN: T0 };
    const k2 = { hip: [186, 160], torso: 112, hd: 126, aN: [-68, -70], lN: T0 };
    def({ id: 'kickback', name: 'Triceps Kickback', sub: 'Dambıl', cat: 'ust', view: 'side', mus: ['triceps'], musTxt: 'Arka kol', props: { db: 'both', dbRot: 'arm' }, trace: 'haN', type: 'reps', load: [2, 5, 5, 2, 2, 5], dbn: 2, k: 0.75,
      frames: [F(k2, 1.0, 'Ön kolu geriye düzleştir', 'out', 1), F(k2, 0.5, 'Arka kolu 1 sn sık', 'hold', 1), F(k1, 1.5, 'Yavaşça başa dön', 'in')],
      how: ['Kalçadan öne eğil, sırt düz, dizler hafif bükülü.', 'Üst kollarını gövdene paralel kaldır ve orada sabitle.', 'Yalnızca ön kolunu hareket ettirerek dambılı geriye doğru düzleştir.', 'Arka kolu sıkıp yavaşça dön.'],
      err: ['Üst kolun sallanması', 'Sırtın yuvarlanması'],
      tip: 'Üst kol hiç oynamamalı; menteşe sadece dirsek.' });
    const r1 = { hip: [186, 160], torso: 112, hd: 126, aN: [0, 0], lN: T0 };
    const r2 = { hip: [186, 160], torso: 112, hd: 126, aN: [-72, 8], lN: T0 };
    def({ id: 'row', name: 'Eğilerek Row', sub: 'Dambıl', cat: 'ust', view: 'side', mus: ['back', 'biceps'], musTxt: 'Sırt, arka omuz, ön kol', props: { db: 'both', dbRot: 'h' }, trace: 'haN', type: 'reps', load: [5, 10, 10, 5, 5, 10], dbn: 2, k: 1,
      frames: [F(r2, 1.0, 'Dirsekleri geriye çek, kürekleri sık', 'out', 1), F(r2, 0.4, 'Üstte 1 sn sık', 'hold', 1), F(r1, 1.6, 'Kolları yavaşça uzat', 'in')],
      how: ['Kalçadan öne eğil (yaklaşık 45-60°), sırt düz, dizler hafif bükülü.', 'Dambıllar omuzların altında sarksın.', 'Dirseklerini gövdene yakın tutarak bel hizasına doğru geriye çek.', 'Kürek kemiklerini sık, sonra yavaşça indir.'],
      err: ['Sırtın yuvarlanması', 'Gövdeyi kaldırıp indirerek hız almak', 'Omuzları kulaklara çekmek'],
      tip: 'Elini değil dirseğini çektiğini düşün; sırtı daha iyi hissedersin.' });
    const s1 = { hip: [170, 238], torso: 170, hd: 176, aN: [68, 82], lN: { t: [256, 240], b: 1 }, fN: 172 };
    const s2 = { hip: [170, 238], torso: 185, hd: 182, aN: [-42, 84], lN: { t: [256, 240], b: 1 }, fN: 172 };
    def({ id: 'bandrow', name: 'Bantla Oturarak Çekiş', sub: 'Seated Row, direnç bandı', cat: 'ust', view: 'side', cam: [70, 72, 268], mus: ['back', 'biceps'], musTxt: 'Sırt, arka omuz, ön kol', props: { band: [['soleN', 'haN']], mat: [120, 170] }, trace: 'haN', type: 'reps', load: null, k: 0.9,
      frames: [F(s2, 1.0, 'Dirsekleri geriye çek, göğsü aç', 'out', 1), F(s2, 0.5, 'Kürekleri 1 sn sık', 'hold', 1), F(s1, 1.6, 'Kontrollü uzat, sırtı yuvarlama', 'in')],
      how: ['Yere otur, bacaklar önde hafif bükülü. Bandı ayak tabanlarına dola, uçlarını tut.', 'Sırt dik, omuzlar aşağıda.', 'Dirsekleri gövdene yakın tutarak ellerini belinin yanına çek.', 'Kürek kemiklerini birbirine yaklaştırıp sık, yavaşça uzat.'],
      err: ['Geriye yatarak çekmek', 'Uzatırken sırtı kamburlaştırmak', 'Bandı gevşek tutmak (başta da hafif gergin olmalı)'],
      tip: 'Kolaylaşınca bandı eline bir tur daha dolayıp kısalt.' });
    const c1 = { hip: [200, 156], torso: 178, aN: [3, 8], lN: T0 };
    const c2 = { hip: [200, 156], torso: 178, aN: [6, 152], lN: T0 };
    def({ id: 'curl', name: 'Biceps Curl', sub: 'Dambıl', cat: 'ust', view: 'side', mus: ['biceps'], musTxt: 'Ön kol (pazı)', props: { db: 'both', dbRot: 'arm' }, trace: 'haN', type: 'reps', load: [5, 5, 10, 2, 5, 5], dbn: 2, k: 0.75,
      frames: [F(c2, 1.0, 'Dirsek sabit, dambılı omuza kıvır', 'out', 1), F(c2, 0.3, 'Üstte sık', 'hold', 1), F(c1, 1.7, 'Yavaşça tam aç', 'in')],
      how: ['Dik dur, dambıllar yanlarda, avuçlar karşıya.', 'Dirseklerini gövdene yapıştır ve orada tut.', 'Dambılları omuzlarına doğru kıvır.', 'İnişi 2-3 saniyede yap, kolu tam aç.'],
      err: ['Belden sallanarak kaldırmak', 'Dirseklerin öne kayması', 'Yarım indirmek'],
      tip: 'Avuçlar birbirine bakarsa (çekiç curl) ön kol ve bilek de güçlenir.' });
  })();

  /* ---------- KARIN / CORE ---------- */
  (() => {
    const pa = { hip: [191.2, 218.7], sh: [250, 207], hd: 100, aN: [0, 90], lN: { t: [104, 236], b: 1 }, fN: 0 };
    const pb = { hip: [191.2, 217.2], sh: [250, 206.4], hd: 100, aN: [0, 90], lN: { t: [104, 236], b: 1 }, fN: 0 };
    def({ id: 'plank', name: 'Plank', sub: 'Ön kol üzerinde', cat: 'core', view: 'side', cam: [58, 72, 268], mus: ['abs', 'shoulders'], musTxt: 'Karın, bel çevresi, omuz', props: { mat: [90, 210] }, type: 'time', load: null, k: 0.9,
      frames: [F(pa, 2.2, 'Nefes ver, karnı içeri çek', 'out', 1), F(pb, 2.2, 'Burundan nefes al, çizgiyi bozma', 'in', 1)],
      how: ['Dirsekler omuzların tam altında, ön kollar yerde paralel.', 'Ayak parmak uçlarına kalk; baştan topuğa düz bir çizgi ol.', 'Kalçanı ve karnını sık, kuyruk sokumunu hafif içeri al.', 'Nefesini tutma; düzenli nefes alıp ver.'],
      err: ['Belin çökmesi', 'Kalçanın havaya kalkması', 'Nefesi tutmak', 'Başı yukarı kaldırmak'],
      tip: 'Form bozulduğu an bırak; 20 saniye temiz plank, 60 saniye çökük planktan iyidir.' });
    const cd = { hip: [182, 238], sh: [122, 238], hd: 270, aN: [90, 90], lN: { t: [236, 244], b: 1 } };
    const cu = { hip: [182, 238], sh: [125.6, 217.5], hd: 292, aN: [76, 78], lN: { t: [236, 244], b: 1 } };
    def({ id: 'crunch', name: 'Mekik', sub: 'Crunch', cat: 'core', view: 'side', cam: CAMF, mus: ['abs'], musTxt: 'Üst karın', props: { mat: [80, 190] }, type: 'reps', load: null, k: 0.7,
      frames: [F(cu, 1.0, 'Kürekleri yerden kaldır, eller dizlere kaysın', 'out', 1), F(cu, 0.4, 'Karnı sık', 'hold', 1), F(cd, 1.4, 'Yavaşça in', 'in')],
      how: ['Sırtüstü yat, dizler bükülü, ayaklar yerde.', 'Ellerini uyluklarının üstüne koy.', 'Çeneni göğsüne yapıştırmadan kürek kemiklerini yerden kaldır; eller dizlere doğru kayar.', 'Bel yerde kalır. Yavaşça in.'],
      err: ['Boyundan çekmek', 'Tam oturuşa kadar kalkmak (bel yorulur)', 'Hızlı ve sektirerek yapmak'],
      tip: 'Küçük ama kontrollü hareket: kaburgaları kalçaya yaklaştırdığını düşün.' });
    const d0 = { hip: [182, 238], sh: [122, 238], hd: 270, aN: [180, 180], aF: [180, 180], lN: [180, 90], lF: [180, 90] };
    const dA = { hip: [182, 238], sh: [122, 238], hd: 270, aN: [262, 264], aF: [180, 180], lN: [180, 90], lF: [100, 98] };
    const dB = { hip: [182, 238], sh: [122, 238], hd: 270, aN: [180, 180], aF: [262, 264], lN: [100, 98], lF: [180, 90] };
    def({ id: 'deadbug', name: 'Dead Bug', sub: 'Çapraz kol-bacak', cat: 'core', view: 'side', cam: CAMF, mus: ['abs'], musTxt: 'Derin karın, bel stabilitesi', props: { mat: [80, 190] }, type: 'reps', each: 1, load: null, k: 0.7,
      frames: [F(d0, 1.2, 'Merkeze dön', 'in'), F(dA, 1.6, 'Sağ kol + sol bacağı uzat, bel yerde', 'out', 1), F(d0, 1.2, 'Merkeze dön', 'in'), F(dB, 1.6, 'Sol kol + sağ bacağı uzat', 'out', 1)],
      how: ['Sırtüstü yat. Kollar tavana, dizler kalçanın üstünde 90°.', 'Belini yere bastır; hareket boyunca belinle yer arasına el girmemeli.', 'Bir kolunu başının arkasına, çapraz bacağını ileri doğru yere yaklaştırarak uzat.', 'Merkeze dön, diğer çaprazla tekrarla.'],
      err: ['Belin yerden kalkması', 'Hızlı yapmak', 'Nefesi tutmak'],
      tip: 'Bel kalkıyorsa bacağını daha az uzat. Bel ağrısına karşı en güvenli karın hareketlerinden.' });
    const mA = { hip: [200, 200], sh: [256, 182], hd: 105, aN: { t: [256, 246], b: -1 }, lN: { t: [222, 240], b: 1 }, lF: { t: [112, 235], b: 1 }, fN: 0, fF: 0 };
    const mB = { hip: [200, 200], sh: [256, 182], hd: 105, aN: { t: [256, 246], b: -1 }, lN: { t: [112, 235], b: 1 }, lF: { t: [222, 240], b: 1 }, fN: 0, fF: 0 };
    def({ id: 'climber', name: 'Dağ Tırmanışı', sub: 'Mountain Climber', cat: 'kardiyo', view: 'side', cam: [66, 72, 268], mus: ['abs', 'shoulders', 'quads'], musTxt: 'Karın, omuz, kalp-dolaşım', type: 'time', load: null, k: 1.5,
      frames: [F(mA, 0.34, 'Dizi göğse çek', 'out', 1), F(mB, 0.34, 'Bacak değiştir', 'in', 1)],
      how: ['Şınav pozisyonu al: eller omuz altında, vücut düz.', 'Bir dizini göğsüne doğru çek.', 'Bacakları hızla değiştir; koşar gibi.', 'Kalçan omuz hizasında kalsın, eller yerden kaymasın.'],
      err: ['Kalçanın havaya kalkması', 'Omuzların ellerin gerisine kaçması', 'Ayakları yere çarpmak'],
      tip: 'Başlangıçta yavaş, adım adım yap; hız formdan sonra gelir.' });
    const l1 = { hip: [170, 238], sh: [110, 238], hd: 270, aN: [90, 90], lN: [96, 96] };
    const l2 = { hip: [170, 238], sh: [110, 238], hd: 270, aN: [90, 90], lN: [176, 182] };
    def({ id: 'legraise', name: 'Bacak Kaldırma', sub: 'Leg Raise', cat: 'core', view: 'side', cam: [40, 60, 290], mus: ['abs'], musTxt: 'Alt karın, kalça bükücüler', props: { mat: [70, 200] }, trace: 'anN', type: 'reps', load: null, k: 0.8,
      frames: [F(l2, 1.2, 'Bacakları dik konuma kaldır', 'out', 1), F(l1, 2.2, 'Yavaşça indir, yere değdirme', 'in', 1)],
      how: ['Sırtüstü yat, eller kalçanın yanında ya da altında.', 'Belini yere bastır.', 'Bacaklarını düz (ya da hafif bükülü) tutarak dik konuma kaldır.', 'Çok yavaş indir; topuklar yere değmeden tekrar kaldır.'],
      err: ['İnerken belin yerden kalkması', 'Bacakları düşürmek', 'Hız almak'],
      tip: 'Bel kalkıyorsa dizlerini bük ya da bacakları yalnızca yarıya kadar indir.' });
    const b0 = { hip: [192, 192], sh: [251.2, 182.1], hd: 100, aN: [0, 0], aF: [0, 0], lN: [0, -90], lF: [0, -90] };
    const bA = { hip: [192, 192], sh: [251.2, 182.1], hd: 100, aN: [96, 96], aF: [0, 0], lN: [0, -90], lF: [-86, -88] };
    const bB = { hip: [192, 192], sh: [251.2, 182.1], hd: 100, aN: [0, 0], aF: [96, 96], lN: [-86, -88], lF: [0, -90] };
    def({ id: 'birddog', name: 'Bird-Dog', sub: 'Çapraz uzanma', cat: 'core', view: 'side', cam: [66, 72, 268], mus: ['lowback', 'glutes', 'abs'], musTxt: 'Bel, kalça, denge', props: { mat: [120, 160] }, type: 'reps', each: 1, load: null, k: 0.6,
      frames: [F(b0, 1.2, 'Başa dön', 'in'), F(bA, 1.4, 'Sağ kol ileri, sol bacak geri', 'out', 1), F(bA, 0.8, '2 sn tut, kalça düz', 'hold', 1), F(b0, 1.2, 'Başa dön', 'in'), F(bB, 1.4, 'Sol kol ileri, sağ bacak geri', 'out', 1), F(bB, 0.8, '2 sn tut', 'hold', 1)],
      how: ['Dört ayak üzerine gel: eller omuz, dizler kalça altında.', 'Sırtın masa gibi düz, karın hafif sıkı.', 'Bir kolunu ileri, çapraz bacağını geriye yere paralel uzat.', '2 saniye tut, kalçanı yana döndürme; başa dönüp taraf değiştir.'],
      err: ['Belin çukurlaşması', 'Kalçanın yana açılması', 'Bacağı kalça hizasından yukarı savurmak'],
      tip: 'Belinde bir bardak su taşıdığını hayal et.' });
    const u1 = { hip: [170, 238], sh: [230, 238], hd: 92, aN: [90, 90], lN: [-90, -90], fN: -90 };
    const u2 = { hip: [170, 238], sh: [228, 223], hd: 104, aN: [103, 105], lN: [-99, -101], fN: -100 };
    def({ id: 'superman', name: 'Superman', sub: 'Sırt ekstansiyonu', cat: 'core', view: 'side', cam: [52, 72, 268], mus: ['lowback', 'glutes', 'back'], musTxt: 'Bel, sırt, kalça', props: { mat: [80, 210] }, type: 'reps', load: null, k: 0.6,
      frames: [F(u2, 1.1, 'Göğüs ve bacakları yerden kaldır', 'out', 1), F(u2, 0.9, '2 sn tut', 'hold', 1), F(u1, 1.5, 'Yavaşça in', 'in')],
      how: ['Yüzüstü yat, kollar ileri uzanmış.', 'Kalçanı sık.', 'Göğsünü, kollarını ve bacaklarını aynı anda birkaç santim kaldır.', 'Bakış yerde, boyun uzun. 2 saniye tutup in.'],
      err: ['Başı geriye atmak', 'Çok yükseğe kalkmaya çalışmak', 'Sektirmek'],
      tip: 'Masa başı çalışmanın yuvarlattığı sırta iyi gelir.' });
  })();

  /* ---------- KARDİYO ---------- */
  (() => {
    const j = (y, fy, r) => ({ hip: [200, y], torso: 180, aN: [22, 72], lN: { t: [209, fy], b: 1 }, rope: r });
    def({ id: 'rope', name: 'İp Atlama', sub: 'Temel sıçrama', cat: 'kardiyo', view: 'front', cam: [34, 12, 332], mus: ['calves', 'shoulders'], musTxt: 'Baldır, omuz, kalp-dolaşım', props: { rope: 1 }, type: 'time', load: null, k: 2.0,
      frames: [F(j(158, 244, 0), 0, 'Bilekten çevir', 'in', 1, 'lin'), F(j(154, 244, 110), 0.2, 'Bilekten çevir', 'in', 1, 'lin'), F(j(142, 232, 185), 0.14, 'Alçak sıçra', 'out', 1, 'lin'), F(j(154, 244, 262), 0.14, 'Parmak ucuna yumuşak in', 'out', 1, 'lin'), F(j(158, 244, 360), 0.18, 'Bilekten çevir', 'in', 1, 'lin')],
      how: ['İp boyu: ortasına basınca saplar koltuk altına gelmeli.', 'Dirsekler gövdeye yakın; ipi kollarınla değil bileklerinle çevir.', 'Yerden yalnızca 2-3 cm, parmak uçlarında alçak sıçra.', 'Dizler hafif yumuşak, gövde dik, bakış karşıda.'],
      err: ['Çok yükseğe zıplamak (çabuk yorar, dizi zorlar)', 'Kolları büyük daireler çizerek çevirmek', 'Topuklara sert inmek'],
      tip: 'Takılırsan dert etme, kaldığın yerden devam. Sert zeminde mat ya da spor ayakkabı kullan.' });
    const ja = { hip: [200, 156], torso: 180, aN: [8, 8], lN: { t: [207, 244], b: 1 } };
    const jm = { hip: [200, 146], torso: 180, aN: [84, 88], lN: { t: [225, 238], b: 1 } };
    const jb = { hip: [200, 160], torso: 180, aN: [158, 168], lN: { t: [240, 244], b: 1 } };
    def({ id: 'jack', name: 'Jumping Jack', sub: 'Aç-kapa zıplama', cat: 'kardiyo', view: 'front', cam: [34, 12, 332], mus: ['shoulders', 'calves'], musTxt: 'Tüm vücut, kalp-dolaşım', type: 'time', load: null, k: 1.5,
      frames: [F(ja, 0.24, 'Kapat', 'in', 1, 'out'), F(jm, 0.2, 'Zıpla', 'out', 1, 'in'), F(jb, 0.24, 'Bacaklar açık, eller yukarıda', 'out', 1, 'out'), F(jm, 0.2, 'Zıpla', 'in', 1, 'in')],
      how: ['Ayaklar bitişik, kollar yanda başla.', 'Zıplayıp bacaklarını omuzdan geniş aç, kollarını baş üstünde birleştir.', 'Tekrar zıplayıp başlangıca dön.', 'Parmak uçlarına yumuşak in, ritmi sabit tut.'],
      err: ['Topuklara sert inmek', 'Dizleri kilitlemek'],
      tip: 'Zıplamak istemezsen adımlayarak yap: bir ayağı yana aç, kapat.' });
    const hA = { hip: [200, 153], torso: 176, aN: [-38, 45], aF: [42, 130], lN: [84, 4], lF: [2, -3] };
    const hB = { hip: [200, 153], torso: 176, aN: [42, 130], aF: [-38, 45], lN: [2, -3], lF: [84, 4] };
    def({ id: 'highknee', name: 'Yüksek Diz', sub: 'Yerinde koşu', cat: 'kardiyo', view: 'side', mus: ['quads', 'abs', 'calves'], musTxt: 'Bacak, karın, kalp-dolaşım', type: 'time', load: null, k: 1.6,
      frames: [F(hA, 0.3, 'Diz kalça hizasına', 'out', 1), F(hB, 0.3, 'Değiştir', 'in', 1)],
      how: ['Dik dur, karın sıkı.', 'Yerinde koşarak dizlerini sırayla kalça hizasına çek.', 'Kollar koşu ritminde çapraz sallanır.', 'Parmak uçlarına yumuşak bas.'],
      err: ['Geriye yaslanmak', 'Dizleri yeterince kaldırmamak'],
      tip: 'Isınmada yavaş yürüyüş temposunda, HIIT\'te hızlı yap.' });
    const b1 = { hip: [190, 156], torso: 178, aN: { t: [196, 158], b: -1 }, lN: { t: [192, 244], b: 1 }, fN: 90 };
    const b2 = { hip: [176, 212], torso: 120, aN: { t: [236, 246], b: -1 }, lN: { t: [192, 244], b: 1 }, fN: 90 };
    const b3 = { hip: [180, 202.7], torso: 110, aN: { t: [236, 246], b: -1 }, lN: { t: [92, 235], b: 1 }, fN: 0 };
    const b5 = { hip: [190, 128], torso: 180, aN: { t: [197, 8], b: -1 }, lN: { t: [192, 222], b: 1 }, fN: 30 };
    def({ id: 'burpee', name: 'Burpee', sub: 'Tüm vücut', cat: 'kardiyo', view: 'side', cam: [0, -14, 372], mus: ['quads', 'chest', 'abs', 'shoulders'], musTxt: 'Tüm vücut, kalp-dolaşım', type: 'time', load: null, k: 2.0,
      frames: [F(b1, 0.3, 'Yumuşak in', 'in', 0, 'in'), F(b2, 0.55, 'Çömel, elleri yere koy', 'in', 1), F(b3, 0.4, 'Ayakları geriye at: düz plank', 'out', 1), F(b3, 0.25, 'Vücut düz', 'hold', 1), F(b2, 0.4, 'Ayakları ellere doğru çek', 'in', 1), F(b5, 0.4, 'Yukarı zıpla, kollar havada', 'out', 1, 'out')],
      how: ['Ayakta başla, çömelip ellerini ayaklarının önüne yere koy.', 'Ayaklarını geriye atarak düz bir plank pozisyonuna geç.', 'Ayaklarını tekrar ellerine doğru çek.', 'Dikey zıpla, kollar baş üstünde; yumuşak in ve tekrarla.'],
      err: ['Plankta belin çökmesi', 'Dizler kilitli sert iniş', 'Nefesi tutmak'],
      tip: 'Kolay sürüm: ayakları atmak yerine tek tek geriye adımla, zıplamayı parmak ucuna yükselme yap.' });
    const tS = { hip: [200, 156], torso: 177, hd: 178, aN: [14, 168], lN: T0 };
    const tB = { hip: [176, 206], torso: 148, hd: 166, aN: [34, 166], lN: T0 };
    const tP = { hip: [200, 155], torso: 179, hd: 178, aN: [172, 178], lN: T0 };
    def({ id: 'thruster', name: 'Thruster', sub: 'Squat + omuz pres', cat: 'kardiyo', view: 'side', cam: [40, 16, 320], mus: ['quads', 'glutes', 'shoulders'], musTxt: 'Bacak, kalça, omuz', props: { db: 'both', dbRot: 'h' }, trace: 'haN', type: 'reps', load: [5, 5, 10, 2, 5, 5], dbn: 2, k: 1.7,
      frames: [F(tS, 0.8, 'Dambılları omuza indir', 'in'), F(tB, 1.2, 'Squat: kalça geriye', 'in'), F(tS, 0.7, 'Hızla kalk', 'out', 1), F(tP, 0.6, 'Kalkış hızıyla baş üstüne it', 'out', 1)],
      how: ['Dambıllar omuzlarında, dirsekler önde.', 'Tam squat yap.', 'Kalkarken bacaklarının gücünü kullanarak tek akışta dambılları baş üstüne it.', 'Dambılları omuza indirirken yeni squata geç.'],
      err: ['Squat ile presi iki ayrı hareket gibi kesmek', 'Topukların kalkması', 'Belden geriye yaslanmak'],
      tip: 'Az ağırlıkla bile nabzı hızla yükseltir; yağ yakımı için çok verimli.' });
  })();

  /* ---------- ESNEME ---------- */
  (() => {
    const st = (id, name, sub, a, b, o) => def(Object.assign({ id, name, sub, cat: 'esneme', view: 'side', type: 'time', load: null, k: 0.3,
      frames: [F(a, 2.6, 'Burundan nefes al', 'in'), F(b, 3.2, 'Nefes verirken biraz daha gevşe', 'out')] }, o));
    st('fold', 'Öne Eğilme', 'Arka bacak esnetme',
      { hip: [186, 158], torso: 62, hd: 44, aN: [-12, -22], lN: { t: [198, 244], b: 1 } },
      { hip: [185, 158], torso: 56, hd: 38, aN: [-14, -28], lN: { t: [198, 244], b: 1 } },
      { mus: ['hams'], musTxt: 'Arka bacak, bel', how: ['Ayaklar kalça genişliğinde, dizler hafif yumuşak.', 'Kalçadan katlanarak öne sarkın.', 'Baş ve kollar ağır, omuzlar gevşek.', 'Her nefes verişte biraz daha bırak. Zorlamadan 30 sn.'], err: ['Sallanarak zorlamak', 'Dizleri kilitlemek'], tip: 'Ellerin yere değmesi şart değil.' });
    st('child', 'Çocuk Pozu', 'Bel ve sırt gevşetme',
      { hip: [170, 222], torso: 100, hd: 100, aN: [88, 89], lN: [68, -90], fN: -90 },
      { hip: [169, 223], torso: 98, hd: 99, aN: [89, 90], lN: [67, -90], fN: -90 },
      { cam: [70, 72, 268], props: { mat: [110, 200] }, mus: ['lowback', 'back'], musTxt: 'Bel, sırt, omuz', how: ['Dizlerinin üzerine otur, kalçan topuklarına yaklaşsın.', 'Gövdeni öne katlayıp alnını yere yaklaştır.', 'Kollarını ileri uzat.', 'Sırtına doğru derin nefes al, 30-40 sn kal.'], err: ['Omuzları kasmak'], tip: 'Dizin rahatsızsa kalçanla topukların arasına yastık koy.' });
    st('cobra', 'Kobra', 'Karın ve göğüs açma',
      { hip: [170, 238], torso: 124, hd: 150, aN: { t: [224, 246], b: -1 }, lN: [-90, -90], fN: -90 },
      { hip: [170, 238], torso: 129, hd: 156, aN: { t: [224, 246], b: -1 }, lN: [-90, -90], fN: -90 },
      { cam: [52, 72, 268], props: { mat: [80, 200] }, mus: ['abs'], musTxt: 'Karın, göğüs, bel', how: ['Yüzüstü yat, eller omuzların altında.', 'Kalça yerde kalacak şekilde göğsünü kaldır.', 'Omuzlar kulaklardan uzak, dirsekler hafif bükülü.', 'Belinde sıkışma hissedersen daha az kalk.'], err: ['Omuzları kulaklara çekmek', 'Kalçayı kaldırmak'], tip: 'Karın çalışmalarından sonra iyi gelir.' });
    st('hipflex', 'Kalça Önü Esnetme', 'Diz üstü lunge',
      { hip: [196, 198], torso: 182, aN: [176, 180], lN: { t: [232, 244], b: 1 }, lF: { t: [132, 240], b: 1 }, fF: -60 },
      { hip: [201, 200], torso: 184, aN: [178, 182], lN: { t: [232, 244], b: 1 }, lF: { t: [132, 240], b: 1 }, fF: -60 },
      { props: { mat: [100, 170] }, mus: ['quads'], musTxt: 'Kalça önü, ön bacak', how: ['Bir dizini yere koy, diğer ayağın önde 90°.', 'Kalçanı öne doğru it, arka bacağın kasık bölgesinde gerilme hisset.', 'Kollarını yukarı uzat, kuyruk sokumunu içeri al.', 'Her taraf 30 sn.'], err: ['Belden aşırı kavis', 'Ön dizin ayak parmağını çok geçmesi'], tip: 'Uzun süre oturanlar için en değerli esneme.' });
  })();

  const M = {}; L.forEach(e => M[e.id] = e);
  const CATS = { alt: 'Bacak & Kalça', ust: 'Üst Vücut', core: 'Karın & Bel', kardiyo: 'Kardiyo', esneme: 'Esneme' };
  return { list: L, get: id => M[id], CATS };
})();
if (typeof module !== 'undefined') module.exports = EX;
