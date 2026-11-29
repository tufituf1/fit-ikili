# Fit İkili

İki kişilik (sen + eşin) kilo verme uygulaması: haftalık antrenman programı, animasyonlu hareket anlatımları,
beslenme planı, alışveriş listesi, kilo ve ölçü takibi. Tüm veriler telefonda kalır, internet gerekmez.

## APK üretmek

**Android Studio:** Bu klasörü aç (File > Open) > Build > Build App Bundle(s)/APK(s) > Build APK(s).
Çıktı: `app/build/outputs/apk/debug/app-debug.apk`

**Komut satırı:** Android SDK kuruluyken `gradle assembleRelease`
Çıktı: `app/build/outputs/apk/release/app-release.apk`

**GitHub Actions:** Klasörü bir GitHub deposuna gönder. `.github/workflows/apk.yml` her gönderimde APK'yı derler;
Actions sekmesinde ilgili çalışmanın altındaki "FitIkili-apk" dosyasını indir.

APK `app/fitikili.keystore` ile imzalanır. Bu dosyayı saklarsan sonraki sürümleri verileri silmeden
eskisinin üstüne kurabilirsin.

## Uygulamayı değiştirmek

Uygulamanın tamamı tek dosyadır: `app/src/main/assets/index.html` (kaynakları `web/src` altında, `python3 build.py` ile birleşir).
Tarayıcıda da açılıp denenebilir.

- `web/src/exercises.js` — hareketler, pozlar, anlatımlar
- `web/src/logic.js` — kalori hesabı, program şablonları, yemekler
- `web/src/foods.js` — liste dışı yiyecekler için besin veritabanı
- `web/src/rig.js` — animasyon motoru
- `web/src/app.js`, `style.css` — arayüz
