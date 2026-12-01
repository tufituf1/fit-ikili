/* Liste dışı yenenler için besin veritabanı. Değerler 100 g (içeceklerde 100 ml) içindir.
   Satır biçimi: Ad;kcal;protein;karbonhidrat;yağ;porsiyon birimi;porsiyon gramı;kaynak
   Kaynak "U12345": ABD Tarım Bakanlığı (USDA) Standart Referans Veritabanı, 28. sürüm, o numaralı kayıt (kamu malı).
   Kaynağı boş olanlar Türk mutfağına özgü yemeklerdir; USDA'da karşılıkları yoktur, değerleri tarif ortalamasına dayalı tahmindir. */
const FOODDB = (() => {
  const RAW = `
#Tahıl, ekmek, makarna
Pirinç patlağı (sade);387;8.2;81.5;2.8;adet;9;U19816
Pirinç patlağı (mısırlı);385;8.4;81.2;3.2;adet;9;U19413
Pirinç patlağı (çok tahıllı);387;8.5;80.1;3.5;adet;9;U19414
Pirinç patlağı (karabuğdaylı);380;9;80.1;3.5;adet;9;U19052
Pirinç patlağı (susamlı);392;7.6;81.5;3.8;adet;9;U19053
Mısır patlağı;387;8.1;83.4;2.4;adet;9;U19419
Beyaz pirinç (haşlanmış);130;2.69;28.17;0.28;porsiyon;160;U20045
Beyaz pirinç (çiğ);365;7.13;79.95;0.66;yemek kaşığı;15;U20044
Esmer pirinç (haşlanmış);123;2.74;25.58;0.97;porsiyon;160;U20037
Esmer pirinç (çiğ);367;7.54;76.25;3.2;yemek kaşığı;15;U20036
Yabani pirinç (pişmiş);101;3.99;21.34;0.34;porsiyon;160;U20089
Bulgur (haşlanmış);83;3.08;18.58;0.24;porsiyon;180;U20013
Bulgur (çiğ);342;12.29;75.87;1.33;yemek kaşığı;15;U20012
Kuskus (pişmiş);112;3.79;23.22;0.16;porsiyon;160;U20029
Kinoa (pişmiş);120;4.4;21.3;1.92;porsiyon;150;U20137
Kinoa (çiğ);368;14.12;64.16;6.07;yemek kaşığı;12;U20035
Karabuğday (pişmiş);92;3.38;19.94;0.62;porsiyon;150;U20010
Darı (pişmiş);119;3.51;23.67;1;porsiyon;150;U20032
Arpa (pişmiş);123;2.26;28.22;0.44;porsiyon;150;U20006
Yulaf ezmesi (kuru);379;13.15;67.7;6.52;yemek kaşığı;10;U08120
Yulaf lapası (suyla pişmiş);71;2.54;12;1.52;kase;230;U08121
Yulaf kepeği;246;17.3;66.22;7.03;yemek kaşığı;6;U20033
Buğday kepeği;216;15.55;64.51;4.25;yemek kaşığı;4;U20077
Buğday ruşeymi;360;23.15;51.8;9.72;yemek kaşığı;7;U20078
Makarna (haşlanmış);158;5.8;30.86;0.93;porsiyon;200;U20121
Makarna (çiğ);371;13.04;74.67;1.51;porsiyon;80;U20120
Tam buğday makarna (haşlanmış);149;5.99;30.07;1.71;porsiyon;200;U20125
Yumurtalı erişte (haşlanmış);138;4.54;25.16;2.07;porsiyon;160;U20110
Pirinç eriştesi (pişmiş);108;1.79;24.01;0.2;porsiyon;175;U20134
Buğday unu (beyaz);364;10.33;76.31;0.98;yemek kaşığı;8;U20081
Tam buğday unu;340;13.21;71.97;2.5;yemek kaşığı;8;U20080
Mısır unu;361;6.93;76.85;3.86;yemek kaşığı;7;U20016
Pirinç unu;366;5.95;80.13;1.42;yemek kaşığı;10;U20061
Mısır nişastası;381;0.26;91.27;0.05;yemek kaşığı;8;U20027
İrmik;360;12.68;72.83;1.05;yemek kaşığı;10;U20066
Galeta unu;395;13.35;71.98;5.3;yemek kaşığı;7;U18079
Beyaz ekmek;266;8.85;49.42;3.33;dilim;30;U18069
Tam buğday ekmeği;252;12.45;42.71;3.5;dilim;30;U18075
Çavdar ekmeği;259;8.5;48.3;3.3;dilim;30;U18060
Çok tahıllı ekmek;265;13.36;43.34;4.23;dilim;30;U28397
Yulaflı ekmek;269;8.4;48.5;4.4;dilim;30;U18039
Kepekli ekmek;248;8.8;47.8;3.4;dilim;30;U18066
Pide ekmeği, pita (beyaz);275;9.1;55.7;1.2;adet;60;U18041
Pita (tam buğday);262;9.8;55.89;1.71;adet;64;U18042
Baget, Fransız ekmeği;272;10.75;51.88;2.42;dilim;30;U18029
İtalyan ekmeği;271;8.8;50.1;3.5;dilim;30;U18033
Un tortilla (lavaş benzeri);306;8.2;49.38;7.99;adet;45;U18364
Mısır tortilla;218;5.7;44.64;2.85;adet;26;U18363
Hamburger, sandviç ekmeği;279;9.77;50.12;3.91;adet;45;U18350
Bagel (sade);264;10.56;52.38;1.32;adet;100;U18001
Kruvasan (tereyağlı);406;8.2;45.8;21;adet;57;U18239
İngiliz muffin;227;8.87;44.17;1.69;adet;57;U18258
Tuzlu kraker;418;9.46;74.05;8.64;adet;3;U18228
Tam buğday kraker;427;10.58;69.55;14.13;adet;4;U18235
Melba, galeta;390;12.1;76.6;3.2;adet;5;U18220
Peksimet;407;13.5;72.3;7.2;adet;10;U18224
Çavdar gevreği (wasa tipi);334;9.6;80.4;0.9;adet;11;U18226
Waffle (sade);285;6.47;42.98;9.7;adet;35;U18365
Pankek;227;6.4;28.3;9.7;adet;38;U18293
Mısır gevreği (corn flakes);357;7.5;84.1;0.4;kase;30;U08020
Müsli (hazır, meyveli);355;8.6;74.9;5.4;kase;45;U08286
Granola;489;13.67;53.88;24.31;yemek kaşığı;12;U08037
Buğday patlağı;364;14.7;79.6;1.2;kase;15;U08157
Pirinç patlağı gevreği;402;6.3;89.8;0.5;kase;15;U08156
Kepekli gevrek (all bran);259;13.14;74.24;4.9;kase;30;U08001
Patlamış mısır (yağsız);387;12.94;77.78;4.54;kase;8;U19034
Patlamış mısır (yağda);583;7.29;45.06;43.55;kase;11;U19035
#Bakliyat
Kırmızı mercimek (kuru);358;23.91;63.1;2.17;yemek kaşığı;12;U16144
Mercimek (kuru);352;24.63;63.35;1.06;yemek kaşığı;12;U16069
Yeşil mercimek (haşlanmış);116;9.02;20.13;0.38;porsiyon;200;U16070
Nohut (haşlanmış);164;8.86;27.42;2.59;porsiyon;160;U16057
Nohut (kuru);378;20.47;62.95;6.04;yemek kaşığı;12;U16056
Nohut (konserve);139;7.05;22.53;2.77;porsiyon;130;U16358
Kuru fasulye (haşlanmış);139;9.73;25.09;0.35;porsiyon;180;U16050
Kuru fasulye (kuru);333;23.36;60.27;0.85;yemek kaşığı;13;U16049
Barbunya (haşlanmış);136;9.34;24.46;0.46;porsiyon;180;U16020
Kırmızı barbunya, meksika fasulyesi (haşlanmış);127;8.67;22.8;0.5;porsiyon;180;U16033
Siyah fasulye (haşlanmış);132;8.86;23.71;0.54;porsiyon;170;U16015
Börülce (haşlanmış);116;7.73;20.76;0.53;porsiyon;170;U16063
Bakla (haşlanmış);110;7.6;19.65;0.4;porsiyon;170;U16053
Maş fasulyesi (haşlanmış);105;7.02;19.15;0.38;porsiyon;200;U16081
Soya fasulyesi (haşlanmış);172;18.21;8.36;8.97;porsiyon;170;U16109
Edamame;121;11.91;8.91;5.2;porsiyon;155;U11212
Tofu (sert);144;17.27;2.78;8.72;porsiyon;100;U16426
Humus;166;7.9;14.29;9.6;yemek kaşığı;15;U16158
Falafel;333;13.31;31.84;17.8;adet;17;U16138
Fıstık ezmesi;598;22.21;22.31;51.36;tatlı kaşığı;8;U16098
#Et
Dana kıyma, %10 yağlı (çiğ);176;20;0;10;porsiyon;100;U23562
Dana kıyma, %10 yağlı (tavada pişmiş);204;25.21;0;10.68;porsiyon;100;U23564
Dana kıyma, %20 yağlı (çiğ);254;17.17;0;20;porsiyon;100;U23572
Dana kıyma, %20 yağlı (tavada pişmiş);246;24.04;0;15.94;porsiyon;100;U23574
Dana bonfile (ızgara);200;29.04;0;8.39;porsiyon;150;U23600
Dana antrikot (ızgara);207;27.97;0;10.57;porsiyon;150;U23100
Dana biftek, sirloin (ızgara);178;29.42;0;5.84;porsiyon;150;U23610
Dana haşlama, tencere eti;214;34.66;0;7.36;porsiyon;120;U23602
Dana kuşbaşı, but (tencerede pişmiş);207;36.12;0;5.8;porsiyon;120;U13436
Dana ciğer (tavada);175;26.52;5.16;4.68;porsiyon;100;U13327
Dana dil (haşlanmış);284;19.29;0;22.3;porsiyon;100;U13340
Dana işkembe (pişmiş);94;11.71;1.99;4.05;porsiyon;100;U23640
Dana böbrek (pişmiş);158;27.27;0;4.65;porsiyon;100;U13324
Kuru et (jerky);410;33.2;11;25.6;porsiyon;30;U19002
Kuzu pirzola (ızgara);216;29.99;0;9.73;adet;45;U17027
Kuzu but (fırın);191;28.3;0;7.74;porsiyon;120;U17014
Kuzu kol (fırın);204;24.94;0;10.77;porsiyon;120;U17042
Kuzu incik (haşlama);187;31.01;0;6.02;porsiyon;120;U17010
Kuzu kıyma (pişmiş);283;24.75;0;19.65;porsiyon;100;U17225
Kuzu ciğer (tavada);238;25.53;3.78;12.65;porsiyon;100;U17201
Dana salam;261;12.6;1.9;22.2;dilim;15;U07068
Dana sosis;316;11.16;3.36;28.3;adet;45;U07022
Hindi jambon;124;19.6;2.93;3.8;dilim;15;U42128
Hindi göğüs füme (dilim);100;16.33;2.34;2.37;dilim;15;U07081
Pastrami (yağsız dana);95;19.6;1.54;1.16;dilim;10;U07925
#Tavuk ve hindi
Tavuk göğsü (çiğ);120;22.5;0;2.62;porsiyon;150;U05062
Tavuk göğsü (ızgara, fırın);165;31.02;0;3.57;porsiyon;150;U05064
Tavuk göğsü, derili (fırın);197;29.8;0;7.78;porsiyon;150;U05060
Tavuk göğsü (haşlanmış);151;28.98;0;3.03;porsiyon;150;U05065
Tavuk but, derisiz (fırın);179;24.76;0;8.15;adet;90;U05098
Tavuk but, derili (fırın);232;23.26;0;14.71;adet;110;U05094
Tavuk baget, derisiz (fırın);155;24.24;0;5.7;adet;60;U05073
Tavuk baget, derili (fırın);191;23.35;0;10.15;adet;75;U05069
Tavuk kanat, derili (fırın);254;23.79;0;16.87;adet;35;U05103
Tavuk kanat (unlu kızartma);321;26.11;2.39;22.16;adet;32;U05102
Tavuk göğsü (unlu kızartma);222;31.84;1.64;8.87;porsiyon;100;U05059
Tavuk ciğeri (tavada);172;25.78;1.11;6.43;porsiyon;100;U05661
Tavuk taşlık (haşlanmış);154;30.39;0;2.68;porsiyon;100;U05024
Tavuk yürek (haşlanmış);185;26.41;0.1;7.92;porsiyon;100;U05026
Tavuk kıyma (pişmiş);189;23.28;0;10.92;porsiyon;100;U05333
Hindi göğsü (fırın);136;29.51;0;1.97;porsiyon;150;U05711
Hindi but eti (fırın);173;27.71;0;6.04;porsiyon;120;U05188
Hindi kıyma (pişmiş);203;27.37;0;10.4;porsiyon;100;U05306
Ördek (fırın, derisiz);201;23.48;0;11.2;porsiyon;120;U05142
Bıldırcın (pişmiş);227;25.1;0;14.1;adet;75;U43282
Tavşan (pişmiş);197;29.06;0;8.05;porsiyon;120;U17178
#Balık ve deniz ürünleri
Somon, çiftlik (pişmiş);206;22.1;0;12.35;porsiyon;150;U15237
Somon, çiftlik (çiğ);208;20.42;0;13.42;porsiyon;150;U15236
Somon füme;117;18.28;0;4.32;dilim;20;U15077
Levrek (pişmiş);124;23.63;0;2.56;porsiyon;150;U15092
Alabalık, çiftlik (pişmiş);168;23.8;0;7.38;porsiyon;150;U15241
Hamsi (çiğ);131;20.35;0;4.84;porsiyon;150;U15001
Hamsi, ançüez (yağda konserve);210;28.89;0;9.71;adet;4;U15002
Sardalya (yağda konserve);208;24.62;0;11.45;kutu;90;U15088
Uskumru (pişmiş);262;23.85;0;17.81;porsiyon;150;U15047
Uskumru, Pasifik ve istavrit türleri (pişmiş);201;25.73;0;10.12;porsiyon;150;U15201
Ton balığı (taze, pişmiş);130;29.15;0;0.59;porsiyon;150;U15221
Ton balığı (suda konserve);86;19.44;0;0.96;kutu;80;U15121
Ton balığı (yağda konserve);198;29.13;0;8.21;kutu;80;U15119
Mezgit (pişmiş);116;23.48;0;1.69;porsiyon;150;U15133
Morina (pişmiş);105;22.83;0;0.86;porsiyon;150;U15016
Dil balığı, pisi (pişmiş);86;15.24;0;2.37;porsiyon;150;U15029
Lüfer (pişmiş);159;25.69;0;5.44;porsiyon;150;U15189
Kefal (pişmiş);150;24.81;0;4.86;porsiyon;150;U15056
Sazan (pişmiş);162;22.86;0;7.17;porsiyon;150;U15009
Kalkan (pişmiş);122;20.58;0;3.78;porsiyon;150;U15222
Kılıç balığı (pişmiş);172;23.45;0;7.93;porsiyon;150;U15111
Tilapia (pişmiş);128;26.15;0;2.65;porsiyon;150;U15262
Yayın balığı (pişmiş);144;18.44;0;7.19;porsiyon;150;U15235
Ringa (pişmiş);203;23.03;0;11.59;porsiyon;150;U15040
Karides (pişmiş);99;23.98;0.2;0.28;porsiyon;120;U15271
Kalamar (kızartma);175;17.94;7.79;7.48;porsiyon;150;U15176
Midye (pişmiş);172;23.8;7.39;4.48;porsiyon;100;U15165
Ahtapot (pişmiş);164;29.82;4.4;2.08;porsiyon;100;U15230
Yengeç (pişmiş);83;17.88;0;0.74;porsiyon;100;U15140
Istakoz (pişmiş);89;19;0;0.86;porsiyon;120;U15148
İstiridye (çiğ);51;5.71;2.72;1.71;adet;14;U15167
Balık kroket (dondurulmuş, pişmiş);277;11.01;21.66;16.23;adet;28;U15027
Havyar;264;24.6;4;17.9;tatlı kaşığı;8;U15012
#Süt ürünleri ve yumurta
Süt (tam yağlı);61;3.15;4.8;3.25;su bardağı;200;U01077
Süt (yarım yağlı, %2);50;3.3;4.8;1.98;su bardağı;200;U01079
Süt (az yağlı, %1);42;3.37;4.99;0.97;su bardağı;200;U01082
Süt (yağsız);34;3.37;4.96;0.08;su bardağı;200;U01085
Keçi sütü;69;3.56;4.45;4.14;su bardağı;200;U01106
Koyun sütü;108;5.98;5.36;7;su bardağı;200;U01109
Çikolatalı süt;83;3.17;10.34;3.39;kutu;200;U01102
Süt tozu (tam yağlı);496;26.32;38.42;26.71;yemek kaşığı;8;U01090
Yoğurt (tam yağlı);61;3.47;4.66;3.25;kase;200;U01116
Yoğurt (az yağlı);63;5.25;7.04;1.55;kase;200;U01117
Yoğurt (yağsız);56;5.73;7.68;0.18;kase;200;U01118
Süzme yoğurt (tam yağlı);97;9;3.98;5;yemek kaşığı;30;U01293
Süzme yoğurt (az yağlı);73;9.95;3.94;1.92;yemek kaşığı;30;U01287
Süzme yoğurt (yağsız);59;10.19;3.6;0.39;yemek kaşığı;30;U01256
Meyveli yoğurt (az yağlı);102;4.37;19.05;1.08;kutu;125;U01121
Kefir (az yağlı, sade);41;3.79;4.48;0.93;bardak;250;U01289
Tereyağı;717;0.85;0.06;81.11;tatlı kaşığı;5;U01001
Krema (yağlı);340;2.84;2.74;36.08;yemek kaşığı;15;U01053
Krema (yarım yağlı);191;2.96;2.82;19.1;yemek kaşığı;15;U01050
Ekşi krema;198;2.44;4.63;19.35;yemek kaşığı;12;U01056
Krem şanti (hazır);257;3.2;12.49;22.22;yemek kaşığı;4;U01054
Krem peynir;350;6.15;5.52;34.44;yemek kaşığı;15;U01017
Beyaz peynir, feta;264;14.21;4.09;21.28;dilim;30;U01019
Mozzarella (tam yağlı);300;22.17;2.19;22.35;dilim;28;U01026
Mozzarella (yarım yağlı);254;24.26;2.77;15.92;dilim;28;U01028
Cheddar;404;22.87;3.09;33.31;dilim;20;U01009
Parmesan;392;35.75;3.22;25.83;yemek kaşığı;5;U01033
Gouda;356;24.94;2.22;27.44;dilim;20;U01022
Edam;357;24.99;1.43;27.8;dilim;20;U01018
Gravyer;413;29.81;0.36;32.34;dilim;20;U01023
Rokfor, mavi peynir;353;21.4;2.34;28.74;porsiyon;28;U01004
Keçi peyniri (yumuşak);264;18.52;0;21.08;porsiyon;28;U01159
Ricotta (yarım yağlı);138;11.39;5.14;7.91;yemek kaşığı;15;U01037
Cottage, lor benzeri (%2 yağlı);81;10.45;4.76;2.27;porsiyon;100;U01015
Dilim peynir, tost peyniri (işlenmiş);366;18.13;4.78;30.71;dilim;20;U01042
Dondurma (vanilyalı);207;3.5;23.6;11;top;66;U19095
Dondurma (çikolatalı);216;3.8;28.2;11;top;66;U19270
Dondurma (çilekli);192;3.2;27.6;8.4;top;66;U19271
Yumurta (çiğ);143;12.56;0.72;9.51;adet;50;U01123
Yumurta (haşlanmış);155;12.58;1.12;10.61;adet;50;U01129
Yumurta (yağda, sahanda);196;13.61;0.83;14.84;adet;46;U01128
Omlet (sade);154;10.57;0.64;11.66;adet (1 yumurtalık);61;U01130
Çırpılmış yumurta;149;9.99;1.61;10.98;adet (1 yumurtalık);61;U01132
Yumurta akı;52;10.9;0.73;0.17;adet;33;U01124
Yumurta sarısı;322;15.86;3.59;26.54;adet;17;U01125
Bıldırcın yumurtası;158;13.05;0.41;11.09;adet;9;U01140
Proteinli süt;62;8;4.7;1.2;şişe;250
Proteinli yoğurt (skyr);60;10;4;0.2;kutu;150
Ayran;38;1.9;2.6;1.9;bardak;250
Yulaf sütü;45;1;7;1.5;su bardağı;200
#Sebze
Domates;18;0.88;3.89;0.2;orta boy;120;U11529
Kurutulmuş domates;258;14.11;55.76;2.97;adet;2;U11955
Domates (konserve);16;0.79;3.47;0.25;porsiyon;120;U11531
Domates salçası;82;4.32;18.91;0.47;tatlı kaşığı;10;U11546
Domates püresi, sosu;24;1.2;5.31;0.3;yemek kaşığı;15;U11549
Salatalık (kabuklu);15;0.65;3.63;0.11;adet;120;U11205
Havuç;41;0.93;9.58;0.24;adet;70;U11124
Havuç (haşlanmış);35;0.76;8.22;0.18;porsiyon;80;U11125
Kuru soğan;40;1.1;9.34;0.1;orta boy;110;U11282
Taze soğan;32;1.83;7.34;0.19;dal;15;U11291
Sarımsak;149;6.36;33.06;0.5;diş;3;U11215
Patates (çiğ);77;2.05;17.49;0.09;orta boy;170;U11352
Patates (haşlanmış);87;1.87;20.13;0.1;orta boy;135;U11365
Patates (fırın, kabuklu);93;2.5;21.15;0.13;orta boy;170;U11674
Patates püresi (sütlü, tereyağlı);113;1.86;16.81;4.22;porsiyon;200;U11934
Tatlı patates (fırın);90;2.01;20.71;0.15;orta boy;115;U11508
Yeşil biber;20;0.86;4.64;0.17;adet;40;U11333
Kırmızı biber (kapya);31;0.99;6.03;0.3;adet;100;U11821
Acı biber;40;2;9.46;0.2;adet;10;U11670
Patlıcan (çiğ);25;0.98;5.88;0.18;orta boy;250;U11209
Patlıcan (haşlanmış);35;0.83;8.73;0.23;porsiyon;100;U11210
Kabak (çiğ);17;1.21;3.11;0.32;orta boy;200;U11477
Kabak (haşlanmış);15;1.14;2.69;0.36;porsiyon;180;U11478
Balkabağı (pişmiş);20;0.72;4.9;0.07;porsiyon;120;U11423
Ispanak (çiğ);23;2.86;3.63;0.39;porsiyon;60;U11457
Ispanak (haşlanmış);23;2.97;3.75;0.26;porsiyon;180;U11458
Marul (kıvırcık, yeşil yaprak);15;1.36;2.87;0.15;porsiyon;50;U11253
Marul (göbek, iceberg);14;0.9;2.97;0.14;porsiyon;70;U11252
Marul (romaine);17;1.23;3.29;0.3;porsiyon;50;U11251
Roka;25;2.58;3.65;0.66;porsiyon;20;U11959
Maydanoz;36;2.97;6.33;0.79;yemek kaşığı;4;U11297
Dereotu;43;3.46;7.02;1.12;yemek kaşığı;1;U02045
Nane (taze);44;3.29;8.41;0.73;yemek kaşığı;6;U02065
Fesleğen (taze);23;3.15;2.65;0.64;yemek kaşığı;3;U02044
Beyaz lahana;25;1.28;5.8;0.1;porsiyon;90;U11109
Kırmızı lahana;31;1.43;7.37;0.16;porsiyon;90;U11112
Karnabahar (çiğ);25;1.92;4.97;0.28;porsiyon;100;U11135
Karnabahar (haşlanmış);23;1.84;4.11;0.45;porsiyon;120;U11136
Brokoli (çiğ);34;2.82;6.64;0.37;porsiyon;90;U11090
Brokoli (haşlanmış);35;2.38;7.18;0.41;porsiyon;150;U11091
Brüksel lahanası (haşlanmış);36;2.55;7.1;0.5;porsiyon;150;U11099
Kereviz sapı;16;0.69;2.97;0.17;sap;40;U11143
Kereviz (kök);42;1.5;9.2;0.3;porsiyon;100;U11141
Pırasa (çiğ);61;1.5;14.15;0.3;adet;90;U11246
Pırasa (haşlanmış);31;0.81;7.62;0.2;porsiyon;120;U11247
Turp;16;0.68;3.4;0.1;adet;5;U11429
Pancar (haşlanmış);44;1.68;9.96;0.18;porsiyon;85;U11081
Bamya (haşlanmış);22;1.87;4.51;0.21;porsiyon;80;U11279
Taze fasulye (çiğ);31;1.83;6.97;0.22;porsiyon;100;U11052
Taze fasulye (haşlanmış);35;1.89;7.88;0.28;porsiyon;125;U11053
Bezelye (haşlanmış);84;5.36;15.63;0.22;porsiyon;80;U11305
Bezelye (konserve);68;4.47;11.36;0.8;yemek kaşığı;15;U11308
Mısır (haşlanmış);96;3.41;20.98;1.5;koçan;100;U11168
Mısır (konserve);67;2.29;14.34;1.22;yemek kaşığı;15;U11172
Mantar (çiğ);22;3.09;3.26;0.34;porsiyon;70;U11260
Mantar (soteleme);26;3.58;4.04;0.33;porsiyon;100;U11263
Enginar (haşlanmış);53;2.89;11.95;0.34;adet;120;U11008
Kuşkonmaz (haşlanmış);22;2.4;4.11;0.22;porsiyon;90;U11012
Semizotu;20;2.03;3.39;0.36;porsiyon;45;U11427
Pazı (haşlanmış);20;1.88;4.13;0.08;porsiyon;175;U11148
Kara lahana (haşlanmış);28;1.9;5.63;0.4;porsiyon;130;U11234
Şalgam (haşlanmış);22;0.71;5.06;0.08;porsiyon;150;U11565
Zencefil (taze);80;1.82;17.77;0.75;tatlı kaşığı;2;U11216
Avokado;160;2;8.53;14.66;yarım;100;U09037
Siyah zeytin;115;0.84;6.26;10.68;adet;4;U09193
Yeşil zeytin;145;1.03;3.84;15.32;adet;3;U09195
Salatalık turşusu;11;0.33;2.26;0.2;adet;35;U11941
Lahana turşusu;19;0.91;4.28;0.14;porsiyon;70;U11439
#Meyve
Elma;52;0.26;13.81;0.17;orta boy;180;U09003
Armut;57;0.36;15.23;0.14;orta boy;180;U09252
Muz;89;1.09;22.84;0.33;orta boy;118;U09040
Portakal;47;0.94;11.75;0.12;orta boy;130;U09200
Mandalina;53;0.81;13.34;0.31;adet;88;U09218
Greyfurt;42;0.77;10.66;0.14;yarım;125;U09112
Limon;29;1.1;9.32;0.3;adet;58;U09150
Çilek;32;0.67;7.68;0.3;adet;12;U09316
Kiraz;63;1.06;16.01;0.2;adet;8;U09070
Vişne;50;1;12.18;0.3;adet;8;U09063
Üzüm;69;0.72;18.1;0.16;küçük salkım;100;U09132
Karpuz;30;0.61;7.55;0.15;dilim;280;U09326
Kavun;34;0.84;8.16;0.19;dilim;160;U09181
Kavun (bal kavunu);36;0.54;9.09;0.14;dilim;160;U09184
Şeftali;39;0.91;9.54;0.25;orta boy;150;U09236
Nektarin;44;1.06;10.55;0.32;orta boy;140;U09191
Kayısı;48;1.4;11.12;0.39;adet;35;U09021
Erik;46;0.7;11.42;0.28;adet;66;U09279
İncir (taze);74;0.75;19.18;0.3;adet;50;U09089
Nar;83;1.67;18.7;1.17;yarım;140;U09286
Kivi;61;1.14;14.66;0.52;adet;70;U09148
Ananas;50;0.54;13.12;0.12;dilim;85;U09266
Mango;60;0.82;14.98;0.38;yarım;165;U09176
Papaya;43;0.47;10.82;0.26;porsiyon;145;U09226
Ayva;57;0.4;15.3;0.1;orta boy;92;U09296
Dut;43;1.44;9.8;0.39;avuç;70;U09190
Böğürtlen;43;1.39;9.61;0.49;avuç;70;U09042
Ahududu;52;1.2;11.94;0.65;avuç;60;U09302
Yaban mersini;57;0.74;14.49;0.33;avuç;70;U09050
Kızılcık, cranberry (taze);46;0.46;11.97;0.13;avuç;50;U09078
Trabzon hurması;70;0.58;18.59;0.19;adet;168;U09263
Yenidünya (malta eriği);47;0.43;12.14;0.2;adet;16;U09174
Hindistancevizi (taze);354;3.33;15.23;33.49;parça;45;U12104
Hurma (kuru);282;2.45;75.03;0.39;adet;7;U09087
Hurma (medjool);277;1.81;74.97;0.15;adet;24;U09421
Kuru kayısı;241;3.39;62.64;0.51;adet;8;U09032
Kuru incir;249;3.3;63.87;0.93;adet;8;U09094
Kuru üzüm;299;3.07;79.18;0.46;yemek kaşığı;9;U09298
Kuru erik;240;2.18;63.88;0.38;adet;9.5;U09291
Kuru elma;243;0.93;65.89;0.32;avuç;20;U09011
Kuru kızılcık (şekerli);308;0.17;82.8;1.09;yemek kaşığı;8;U09079
Kestane (közde);245;3.17;52.96;2.2;adet;8.4;U12167
#Kuruyemiş ve tohum
Ceviz;654;15.23;13.71;65.21;tam adet;8;U12155
Badem (çiğ);579;21.15;21.55;49.93;adet;1.2;U12061
Badem (kavrulmuş, tuzlu);598;20.96;21.01;52.54;adet;1.2;U12563
Fındık;628;14.95;16.7;60.75;adet;1.4;U12120
Fındık (kavrulmuş);646;15.03;17.6;62.4;adet;1.4;U12122
Antep fıstığı (çiğ);560;20.16;27.17;45.32;avuç (içi);25;U12151
Antep fıstığı (kavrulmuş, tuzlu);569;21.05;27.55;45.82;avuç (içi);25;U12652
Yer fıstığı (çiğ);567;25.8;16.13;49.24;avuç;30;U16087
Yer fıstığı (kavrulmuş, tuzlu);587;24.35;21.26;49.66;avuç;30;U16090
Kaju (çiğ);553;18.22;30.19;43.85;adet;1.6;U12087
Kaju (kavrulmuş, tuzlu);574;15.31;32.69;46.35;adet;1.6;U12585
Ay çekirdeği içi (çiğ);584;20.78;20;51.46;avuç;25;U12036
Ay çekirdeği içi (kavrulmuş, tuzlu);582;19.33;24.07;49.8;avuç;25;U12537
Kabak çekirdeği içi (çiğ);559;30.23;10.71;49.05;avuç;25;U12014
Kabak çekirdeği içi (kavrulmuş, tuzlu);574;29.84;14.71;49.05;avuç;25;U12516
Kabak çekirdeği, kabuklu (kavrulmuş, tuzlu);446;18.55;53.75;19.4;avuç;30;U12663
Çam fıstığı;673;13.69;13.08;68.37;yemek kaşığı;8.6;U12147
Pekan cevizi;691;9.17;13.86;71.97;adet (yarım);1.5;U12142
Macadamia;718;7.91;13.82;75.77;adet;2.6;U12131
Brezilya cevizi;659;14.32;11.74;67.1;adet;5;U12078
Karışık kuruyemiş (tuzlu);594;17.3;25.35;51.45;avuç;30;U12635
Susam;573;17.73;23.45;49.67;tatlı kaşığı;3;U12023
Chia tohumu;486;16.54;42.12;30.74;tatlı kaşığı;5;U12006
Keten tohumu;534;18.29;28.88;42.16;tatlı kaşığı;3.5;U12220
Haşhaş tohumu;525;17.99;28.13;41.56;tatlı kaşığı;3;U02033
Hindistancevizi (kuru, şekersiz);660;6.88;23.65;64.53;yemek kaşığı;5;U12108
Badem ezmesi;614;20.96;18.82;55.5;tatlı kaşığı;8;U12195
Tahin;595;17;21.19;53.76;tatlı kaşığı;7;U12166
Fındıklı kakaolu krema;541;5.41;62.16;29.73;tatlı kaşığı;10;U19125
#Yağ, sos, tatlandırıcı
Zeytinyağı;884;0;0;100;tatlı kaşığı;4.5;U04053
Ayçiçek yağı;884;0;0;100;tatlı kaşığı;4.5;U04506
Mısırözü yağı;900;0;0;100;tatlı kaşığı;4.5;U04518
Kanola yağı;884;0;0;100;tatlı kaşığı;4.5;U04582
Hindistancevizi yağı;892;0;0;99.06;tatlı kaşığı;4.5;U04047
Susam yağı;884;0;0;100;tatlı kaşığı;4.5;U04058
Margarin;717;0.16;0.7;80.71;tatlı kaşığı;5;U04610
Mayonez;680;0.96;0.57;74.85;yemek kaşığı;14;U04025
Mayonez (light);238;0.37;9.23;22.22;yemek kaşığı;15;U04641
Ketçap;101;1.04;27.4;0.1;yemek kaşığı;17;U11935
Hardal;60;3.74;5.83;3.34;tatlı kaşığı;5;U02046
Soya sosu;53;8.14;4.93;0.57;yemek kaşığı;16;U16123
Barbekü sos;172;0.82;40.77;0.63;yemek kaşığı;17;U06150
Acı sos;93;1.93;19.16;0.93;tatlı kaşığı;6.5;U06631
Salsa sos;29;1.52;6.64;0.17;yemek kaşığı;16;U06164
Ranch sos;430;1.32;5.9;44.54;yemek kaşığı;15;U04639
Sezar sos;542;2.17;3.3;57.85;yemek kaşığı;15;U43015
Bin ada sos;379;1.09;14.64;35.06;yemek kaşığı;16;U04017
Pesto sos;418;9.83;10.09;37.6;yemek kaşığı;16;U06626
Makarna sosu (domatesli, hazır);50;1.39;7.43;1.61;porsiyon;125;U06931
Elma sirkesi;21;0;0.93;0;yemek kaşığı;15;U02048
Balzamik sirke;88;0.49;17.03;0;yemek kaşığı;16;U02069
Bal;304;0.3;82.4;0;tatlı kaşığı;7;U19296
Reçel;278;0.37;68.86;0.07;tatlı kaşığı;7;U19297
Melas;290;0;74.73;0.1;tatlı kaşığı;7;U19304
Akçaağaç şurubu;260;0.04;67.04;0.06;yemek kaşığı;20;U19353
Çikolata sosu;350;4.6;62.9;8.9;yemek kaşığı;19;U19348
Toz şeker;387;0;99.98;0;küp, tatlı kaşığı;4;U19335
Esmer şeker;380;0.12;98.09;0;tatlı kaşığı;4.6;U19334
Pudra şekeri;389;0;99.77;0;yemek kaşığı;8;U19336
Kakao (şekersiz toz);228;19.6;57.9;13.7;yemek kaşığı;5;U19165
Nar ekşisi;270;0.5;65;0;tatlı kaşığı;7
#İçecek
Kola;42;0;10.36;0.25;kutu;330;U14148
Kola (şekersiz);2;0.11;0.29;0.03;kutu;330;U14416
Gazoz (limonlu);41;0.09;10.42;0;kutu;330;U14144
Portakallı gazlı içecek;48;0;12.3;0;kutu;330;U14150
Tonik;34;0;8.8;0;kutu;250;U14155
Sade soda, maden suyu;0;0;0;0;şişe;200;U14121
Portakal suyu (taze sıkılmış);45;0.7;10.4;0.2;bardak;200;U09206
Portakal suyu (hazır);49;0.68;11.54;0.12;bardak;200;U09209
Elma suyu;46;0.1;11.3;0.13;bardak;200;U09016
Üzüm suyu;60;0.37;14.77;0.13;bardak;200;U09135
Nar suyu;54;0.15;13.13;0.29;bardak;200;U09442
Domates suyu;17;0.85;3.53;0.29;bardak;200;U11886
Havuç suyu;40;0.95;9.28;0.15;bardak;200;U11655
Limonata;40;0.07;10.42;0.04;bardak;250;U14293
Soğuk çay, ice tea (limonlu, hazır);45;0;10.8;0.22;kutu;330;U14199
Çay (demlenmiş, şekersiz);1;0;0.3;0;bardak;100;U14355
Yeşil çay (demlenmiş);1;0.22;0;0;fincan;200;U14278
Bitki çayı (papatya);1;0;0.2;0;fincan;200;U14545
Kahve (demlenmiş, sade);1;0.12;0;0.02;fincan;200;U14209
Espresso;9;0.12;1.67;0.18;fincan;30;U14210
Hazır kahve (toz);353;12.2;75.4;0.5;tatlı kaşığı;2;U14214
Sıcak çikolata (suyla hazırlanmış);55;0.92;11.54;0.55;bardak;200;U14194
Enerji içeceği;43;0.46;10.23;0;kutu;250;U14154
Enerji içeceği (şekersiz);5;0.25;0.7;0.08;kutu;250;U14156
Spor içeceği;26;0;6.43;0;şişe;500;U14460
Soya sütü (şekersiz);33;2.86;1.74;1.61;su bardağı;200;U16222
Badem sütü (şekersiz);15;0.59;0.58;1.1;su bardağı;200;U14091
Pirinç sütü;47;0.28;9.17;0.97;su bardağı;200;U14639
Hindistancevizi suyu;19;0.72;3.71;0.2;su bardağı;200;U12119
Hindistancevizi sütü (konserve);197;2.02;2.81;21.33;yemek kaşığı;15;U12118
Whey protein tozu (izole);359;58.14;29.07;1.16;ölçek;30;U14058
Bira;43;0.46;3.55;0;şişe;500;U14003
Bira (light);29;0.24;1.64;0;şişe;500;U14006
Kırmızı şarap;85;0.07;2.61;0;kadeh;150;U14096
Beyaz şarap;82;0.07;2.6;0;kadeh;150;U14106
Viski, votka, cin (%40 alkol);231;0;0;0;tek;40;U14037
Likör (kahveli);336;0.1;46.8;0.3;tek;40;U14414
Çay (1 şekerli);14;0;3.4;0;bardak;120
Türk kahvesi (sade);4;0.2;0.5;0.1;fincan;65
Türk kahvesi (orta şekerli);25;0.2;6;0.1;fincan;65
Latte, sütlü kahve;45;2.5;4;2;bardak;300
Cappuccino;40;2.2;3.5;1.8;bardak;250
Mocha, aromalı sütlü kahve;85;2.5;12;3;bardak;300
Hazır kahve (3'ü 1 arada);420;2;75;12;paket;18
Soğuk kahve (şekerli, hazır);65;2;10;1.8;kutu;250
Salep;95;3;16;2.2;bardak;200
Meyveli soda;30;0;7.5;0;şişe;200
Şalgam suyu;10;0.4;2;0;bardak;250
Boza;85;1;19;0.3;bardak;250
Smoothie (meyveli);60;1;13;0.4;bardak;300
Rakı;250;0;0;0;duble;70
Kokteyl (şekerli);150;0;15;0;bardak;200
#Atıştırmalık ve tatlı
Patates cipsi (sade, tuzlu);532;6.39;53.83;33.98;küçük paket;40;U19411
Patates cipsi (kalıp, kutu cips);545;4.62;55.38;35.28;küçük paket;40;U19410
Mısır cipsi (tortilla, sade);472;7.1;67.78;20.68;küçük paket;40;U19056
Peynirli mısır çerezi;560;5.85;53.53;36.01;küçük paket;40;U19008
Çubuk kraker (pretzel);384;10.04;80.39;2.93;avuç;25;U19047
Granola bar (sade, sert);471;10.1;64.4;19.8;adet;24;U19015
Granola bar (yumuşak, çikolatalı);418;5.65;70.2;16.57;adet;28;U19404
Sütlü çikolata;535;7.65;59.4;29.66;kare;5;U19120
Bitter çikolata (%70-85 kakao);598;7.79;45.9;42.63;kare;5;U19904
Bitter çikolata (%45-59 kakao);546;4.88;61.17;31.28;kare;5;U19902
Beyaz çikolata;539;5.87;59.24;32.09;kare;5;U19087
Bademli sütlü çikolata;526;9;53.4;34.4;kare;5;U19132
Karamel şekerleme;382;4.6;77;8.1;adet;10;U19074
Sert şeker;394;0;98;0.2;adet;6;U19107
Jelibon;396;0;98.9;0;adet;4;U19106
Marshmallow;318;1.8;81.3;0.2;adet;7;U19116
Tahin helvası;469;12.49;60.49;21.52;dilim;40;U19117
Sakız (şekerli);360;0;96.7;0.3;adet;3;U19163
Tereyağlı bisküvi;467;6.1;68.9;18.8;adet;5;U18155
Çikolata parçalı kurabiye;492;5.1;65.36;24.72;adet;10;U18159
Yulaflı kurabiye;450;6.2;68.7;18.1;adet;18;U18178
Kakaolu kremalı bisküvi;464;5.21;71;19.14;adet;11;U18166
Vanilyalı gofret bisküvi;455;4.9;72.6;16.41;adet;6;U18213
Kedidili;365;10.6;59.7;9.1;adet;11;U18175
Graham bisküvi;430;6.69;77.66;10.6;adet;7;U18173
Sade kek (pound);353;5;53.64;13.96;dilim;60;U18120
Pandispanya;290;5.4;61;2.7;dilim;38;U18133
Kremalı pasta (çikolata kaplı);379;3.16;55.36;17.75;dilim;64;U18140
Cheesecake;321;5.5;25.5;22.5;dilim;80;U18147
Meyveli kek;324;2.9;61.6;9.1;dilim;43;U18110
Brownie;405;4.8;63.9;16.3;adet;56;U18151
Muffin (yaban mersinli);375;4.49;53;16.07;adet;57;U18274
Donut (şekerli glazürlü);421;6.14;47.93;22.7;adet;60;U18255
Donut (sade);434;5.31;47.06;24.93;adet;47;U18248
Tarçınlı çörek;372;6.2;50.9;16.4;adet;60;U18356
Elmalı turta;237;1.9;34;11;dilim;125;U18301
Milföy hamuru (pişmiş);558;7.4;45.7;38.5;porsiyon;40;U18211
Yufka, baklavalık (phyllo);299;7.1;52.6;6;yaprak;19;U18338
Çikolatalı puding (hazır);142;2.09;23.01;4.6;kase;110;U19183
Sütlaç (paketli, hazır);108;3.23;18.39;2.15;kase;113;U19193
Jöle;62;1.22;14.19;0;kase;135;U19173
Krem karamel;145;4.53;22.78;4.03;kase;150;U19094
Sorbe;144;1.1;30.4;2;top;74;U19097
Dondurma külahı;417;8.1;79;6.9;adet;4;U18271
Bisküvi (petibör);440;7;75;12;adet;6
Bisküvi (yulaflı);460;7;64;19;adet;12
Gofret (çikolatalı);530;7;60;29;adet;35
Çikolata (fındıklı);560;8.5;51;36;kare;5
Çikolata bar (karamelli);480;4.5;65;23;adet;45
Protein bar;370;30;35;12;adet;50
Leblebi;370;20;58;6;avuç;30
#Fast food
Hamburger (tek köfte, soslu);263;13.3;29.57;10.18;adet;106;U21108
Cheeseburger (tek köfte, soslu);270;13.49;25.46;12.9;adet;127;U21090
Hamburger (büyük, sebzeli);226;11.34;17.33;12.37;adet;259;U21390
Çift katlı cheeseburger;282;16.24;17.97;16.18;adet;155;U21395
Tavuk burger;250;16.28;20.89;11.19;adet;182;U21102
Balık burger;279;11.26;26.39;14.64;adet;183;U21106
Tavuk nugget (fast food);307;15.92;14.93;20.36;adet;16;U21229
Kızarmış tavuk göğsü (fast food);230;23.51;6.03;12.44;adet;170;U21469
Kızarmış tavuk but (fast food);274;19.23;8.68;18.07;adet;140;U21471
Kızarmış tavuk kanat (fast food);310;21.14;11.19;20.09;adet;60;U21472
Patates kızartması (fast food);312;3.43;41.44;14.73;orta boy;117;U21138
Soğan halkası (fast food);411;3.86;43.58;25.23;porsiyon;117;U21130
Pizza, peynirli (normal hamur);266;11.39;33.33;9.69;dilim;107;U21299
Pizza, peynirli (ince hamur);302;12.85;31.2;13.95;dilim;83;U21301
Pizza, peynirli (kalın hamur);271;10.81;33.17;10.54;dilim;118;U21300
Pizza, sucuklu-pepperoni (normal hamur);282;11.74;31.98;11.91;dilim;111;U21302
Pizza, etli sebzeli (normal hamur);244;11.02;25.38;10.9;dilim;136;U21304
Sosisli sandviç (sade);247;10.6;18.4;14.84;adet;98;U21118
Taco (etli, peynirli);226;8.86;19.85;12.7;adet;69;U21082
Burrito (fasulyeli, peynirli);205;7.35;31.23;6.05;adet;93;U21061
Nachos (peynirli);343;4.32;34.91;21.5;porsiyon;80;U21078
Mozzarella çubukları (kızarmış);325;14.75;25.14;18.33;adet;30;U36012
Lahana salatası (coleslaw);153;0.95;14.89;9.91;porsiyon;100;U21127
Milkshake (vanilyalı);148;3.37;19.59;6.52;bardak;330;U14347
Milkshake (çikolatalı, koyu);119;3.05;21.15;2.7;bardak;330;U01110
Sundae (çikolata soslu);180;3.57;30.17;5.46;adet;158;U21033
Kızarmış meyveli turta;316;3;42.6;16.1;adet;85;U18319
Soğuk sandviç (hindi, rozbif, jambon);146;10.66;20.36;2.42;adet (15 cm);225;U21153
#Hamur işi (börek, pide, simit)
Bazlama;270;8;55;1.5;adet;120
Lavaş;275;9;56;1.5;adet;60
Yufka;290;9;60;1.2;adet;80
Simit;295;9.5;56;4;adet;110
Poğaça (sade);390;7;44;21;adet;70
Poğaça (peynirli);370;9;40;20;adet;80
Açma;380;8;48;17;adet;90
Pişi;330;7;45;14;adet;60
Su böreği (peynirli);260;9;25;14;dilim;150
Kol böreği (kıymalı);280;10;26;15;dilim;150
Kol böreği (patatesli);250;6;32;11;dilim;150
Sigara böreği;320;10;28;19;adet;35
Çiğ börek;300;8;30;16.5;adet;90
Gözleme (peynirli);250;9;32;9.5;adet;200
Gözleme (kıymalı);265;11;30;11;adet;200
Gözleme (patatesli);230;5.5;36;7.5;adet;200
Lahmacun;220;10;28;7.5;adet;130
Pide (kıymalı);250;11;31;9;porsiyon;300
Pide (kaşarlı);275;12;32;11;porsiyon;280
Pide (kuşbaşılı);245;13;29;8.5;porsiyon;300
Etli ekmek;245;12;30;8.5;porsiyon;250
Tost (kaşarlı);290;13;30;13;adet;130
Tost (karışık);300;14;28;15;adet;150
Grissini;410;12;70;9;adet;6
Mantı (yoğurtlu);180;8;22;6.5;porsiyon;250
Krep (sade);200;7;26;7.5;adet;60
#Pilav ve makarna yemekleri
Pirinç pilavı;165;3;30;3.5;porsiyon;180
Bulgur pilavı;140;3.5;25;3;porsiyon;180
Şehriyeli pilav;170;3.5;31;3.5;porsiyon;180
Nohutlu pilav;170;4.5;30;3.5;porsiyon;200
İç pilav;190;4;30;6;porsiyon;180
Tavuklu pilav;170;8;24;4.5;porsiyon;250
Pilav üstü kuru fasulye;140;5;22;3.5;porsiyon;400
Kısır;160;3.5;27;4.5;porsiyon;150
Makarna (domates soslu);140;4.5;25;2.5;porsiyon;250
Makarna (kıymalı, bolonez);165;7.5;22;5;porsiyon;280
Makarna (kremalı tavuklu);190;8;22;8;porsiyon;280
Makarna (peynirli, fırın);200;8;24;8;porsiyon;250
Erişte (pişmiş);140;5;27;1.5;porsiyon;180
Hazır noodle (kuru paket);440;9;60;18;paket;75
Ramen;90;4.5;11;3;kase;500
Tavuklu noodle (Çin usulü);140;7;18;4.5;porsiyon;300
Kumpir (karışık);170;4;20;8;adet;450
#Kahvaltılık
Omlet (peynirli);220;14;1.5;17;porsiyon;140
Menemen;110;5.5;5;8;porsiyon;250
Sucuklu yumurta;270;14;1.5;23;porsiyon;150
Sucuk;450;20;2;40;dilim;8
Pastırma;250;30;1;14;dilim;10
Salam;280;13;3;24;dilim;15
Sosis;270;12;3;23;adet;45
Hindi füme;105;18;2;2.5;dilim;15
Beyaz peynir (light);180;18;3;11;dilim;30
Kaşar peyniri;350;25;2;27;dilim;20
Eski kaşar;390;28;2;30;dilim;20
Tulum peyniri;330;22;2;26;porsiyon;30
Lor peyniri;100;13;3;4;porsiyon;50
Çökelek;120;18;3;4;porsiyon;50
Labne;230;6;4;21;yemek kaşığı;20
Hellim;320;22;2;25;dilim;30
Dil peyniri;280;24;2;20;porsiyon;30
Örgü peyniri;300;24;2;22;porsiyon;30
Kaymak;580;2.5;3;62;yemek kaşığı;20
Pekmez;293;0;73;0;tatlı kaşığı;8
Tahin pekmez;440;8.5;47;27;yemek kaşığı;20
Acuka;300;5;15;25;yemek kaşığı;20
Çikolatalı gevrek;390;6;80;4;kase;30
#Çorba
Mercimek çorbası;56;3.2;8;1.4;kase;250
Ezogelin çorbası;55;2.5;8.5;1.3;kase;250
Yayla çorbası;55;2.5;6;2.4;kase;250
Tarhana çorbası;55;2;8.5;1.5;kase;250
Domates çorbası;45;1.2;6.5;1.7;kase;250
Tavuk suyu çorbası;45;3;5;1.5;kase;250
Şehriye çorbası;40;1.2;7;0.9;kase;250
İşkembe çorbası;60;5;2.5;3.5;kase;250
Kelle paça çorbası;90;8;1;6;kase;250
Düğün çorbası;70;4.5;4.5;3.8;kase;250
Sebze çorbası;35;1.2;5.5;1;kase;250
Mantar çorbası (kremalı);65;1.8;5.5;4;kase;250
Brokoli çorbası;45;2;5;2;kase;250
Balık çorbası;55;6;3.5;2;kase;250
#Et yemekleri
Izgara köfte;230;18;6;15;adet;35
Kasap köfte (tavada);260;17;7;18;adet;35
İnegöl köfte;250;18;3;19;adet;30
Kadınbudu köfte;250;12;14;16;adet;60
Sulu köfte;110;6;7;6.5;porsiyon;250
İzmir köfte;150;8;10;8.5;porsiyon;250
İçli köfte;230;9;25;10;adet;80
Çiğ köfte (etsiz);180;5;33;3;porsiyon;100
Adana kebap;260;17;1.5;21;porsiyon;150
Urfa kebap;250;17;1.5;20;porsiyon;150
Kuzu şiş;220;23;0;14;porsiyon;150
Çöp şiş;240;22;0;17;porsiyon;120
Beyti sarma;270;13;20;15;porsiyon;300
İskender kebap;190;11;12;11;porsiyon;350
Et döner (porsiyon);220;20;1;15;porsiyon;100
Biftek (ızgara);215;27;0;11.5;porsiyon;150
Kuzu tandır;260;24;0;18;porsiyon;150
Kavurma;300;24;0;23;porsiyon;100
Et sote;160;15;4;9.5;porsiyon;200
Kuşbaşılı güveç;130;10;6;7.5;porsiyon;250
Tas kebabı;140;11;6;8;porsiyon;250
Hünkar beğendi;150;8.5;7;10;porsiyon;300
Ali Nazik;140;9;5;9.5;porsiyon;300
Karnıyarık;135;5.5;8;9.5;adet;250
Musakka;110;5;7;7;porsiyon;250
Etli biber dolma;110;4.5;12;5;adet;120
Etli yaprak sarma;140;5;14;7;adet;25
Etli lahana sarma;110;5;11;5.5;adet;40
Etli kuru fasulye;120;7;14;4;porsiyon;250
Etli nohut;130;7;15;4.5;porsiyon;250
Etli taze fasulye;80;4.5;6;4.5;porsiyon;250
Etli bamya;70;4;6;3.5;porsiyon;250
Etli türlü;85;4.5;7;4.5;porsiyon;250
Etli patates yemeği;100;4.5;11;4.5;porsiyon;250
Kıymalı ıspanak;75;4.5;4.5;4.5;porsiyon;250
Kıymalı kabak;70;4;5;4;porsiyon;250
Kıymalı karnabahar;75;4.5;5;4.3;porsiyon;250
Ciğer tava;190;21;6;9;porsiyon;150
Arnavut ciğeri;230;19;10;13;porsiyon;150
#Tavuk yemekleri
Tavuk şiş;170;26;2;6.5;porsiyon;150
Tavuk sote;120;14;4.5;5;porsiyon;200
Tavuk haşlama;150;25;0;5.5;porsiyon;150
Tavuk çevirme;190;25;0;10;porsiyon;150
Tavuk döner (porsiyon);190;22;2;10;porsiyon;100
Tavuk şnitzel;270;17;15;16;porsiyon;150
Çıtır tavuk (kızarmış);280;18;12;18;parça;80
Tavuk köri;140;13;5;7.5;porsiyon;220
Tavuklu salata;110;10;4;6;porsiyon;300
#Balık yemekleri
Çipura (ızgara);135;23;0;4.5;porsiyon;180
Hamsi tava;230;20;8;13;porsiyon;150
Hamsi buğulama;150;20;0;7.5;porsiyon;150
İstavrit tava;220;20;7;12.5;porsiyon;150
Mezgit tava;180;18;8;8.5;porsiyon;150
Palamut (ızgara);170;24;0;8;porsiyon;150
Karides güveç;130;11;4;8;porsiyon;200
Midye dolma;170;5;25;5.5;adet;25
Midye tava;250;11;18;15;porsiyon;150
Suşi (maki);150;5;28;1.5;adet;25
Lakerda;200;23;0;12;dilim;25
#Sebze yemekleri & zeytinyağlılar
Zeytinyağlı taze fasulye;70;1.6;7;4;porsiyon;200
Zeytinyağlı barbunya;130;6;17;4.5;porsiyon;200
Zeytinyağlı yaprak sarma;170;2.5;25;6.5;adet;20
Zeytinyağlı biber dolma;140;2.5;22;5;adet;110
Zeytinyağlı enginar;80;2;8;4.5;adet;150
Zeytinyağlı pırasa;65;1.3;7.5;3.5;porsiyon;200
Zeytinyağlı kereviz;60;1;7;3.5;porsiyon;200
Zeytinyağlı bakla;90;4;9;4.5;porsiyon;200
Zeytinyağlı bamya;55;1.8;6.5;2.8;porsiyon;200
İmam bayıldı;120;1.5;9;9;adet;200
Şakşuka;110;1.5;8;8.5;porsiyon;150
Patlıcan kızartması;180;1.5;9;16;porsiyon;150
Kabak kızartması;150;2;10;11.5;porsiyon;150
Biber kızartması;130;1.5;7;11;porsiyon;100
Karnabahar kızartması;170;4.5;13;11.5;porsiyon;150
Karışık kızartma (yoğurtlu);150;2.5;10;11.5;porsiyon;200
Mücver;190;6;14;12.5;adet;40
Ispanak yemeği;55;2.5;5.5;2.8;porsiyon;250
Yumurtalı ıspanak;90;5.5;4;6;porsiyon;200
Kabak yemeği;45;1.3;5;2.3;porsiyon;250
Türlü (etsiz);55;1.5;7;2.5;porsiyon;250
Kapuska;60;2.5;6.5;3;porsiyon;250
Fırın sebze;70;2;9;3.2;porsiyon;200
Buharda brokoli;35;2.8;7;0.4;porsiyon;150
Haşlanmış sebze (karışık);45;2;8;0.5;porsiyon;200
Mantar sote;70;3;4.5;4.8;porsiyon;150
Közlenmiş patlıcan;35;1;7;0.5;porsiyon;150
Közlenmiş biber;40;1.2;8;0.5;adet;60
Yoğurtlu semizotu;55;2.5;4;3.3;porsiyon;150
#Bakliyat yemekleri
Kuru fasulye (etsiz);115;6.5;16;3;porsiyon;250
Nohut yemeği (etsiz);125;6.5;18;3.5;porsiyon;250
Yeşil mercimek yemeği;105;6.5;15;2.5;porsiyon;250
Barbunya pilaki;130;6;17;4.5;porsiyon;200
Fasulye piyazı;130;6;15;5.5;porsiyon;150
Mercimek köftesi;170;7;27;4;adet;35
Börülce salatası;110;5.5;13;4.5;porsiyon;150
#Salata & meze
Çoban salata (yağlı);60;1;4.5;4.5;porsiyon;200
Mevsim salata (yağsız);20;1.2;4;0.2;porsiyon;200
Mevsim salata (zeytinyağlı);55;1.2;4;4;porsiyon;200
Sezar salata (tavuklu);150;9;6;10;porsiyon;300
Ton balıklı salata;90;8;3.5;5;porsiyon;300
Roka salatası;50;2;3;3.5;porsiyon;120
Gavurdağı salatası;110;2;6;9;porsiyon;180
Patates salatası;120;2;16;5.5;porsiyon;200
Rus salatası;250;2.5;10;22;yemek kaşığı;30
Cacık;45;2.5;3;2.6;kase;200
Haydari;150;5;4;13;yemek kaşığı;25
Acılı ezme;80;1.5;8;5;yemek kaşığı;25
Babagannuş;90;1.5;6;7;yemek kaşığı;25
Patlıcan salatası;80;1.2;6;6;porsiyon;120
Atom (yoğurtlu meze);120;4;4;10;yemek kaşığı;25
Tarama;400;5;10;38;yemek kaşığı;20
Turşu;20;0.8;3.5;0.2;porsiyon;50
#Dürüm, burger, sokak lezzetleri
Et döner dürüm;230;11;24;10;adet;250
Et döner ekmek arası;245;12;27;10;adet;220
Pilav üstü et döner;185;9;19;8;porsiyon;350
Tavuk döner dürüm;215;12;24;8;adet;250
Tavuk döner ekmek arası;225;12;27;7.5;adet;220
Pilav üstü tavuk döner;170;9.5;19;6;porsiyon;350
Zurna dürüm (tavuk);220;12;24;8.5;adet;350
Adana dürüm;240;11;24;11;adet;260
Tantuni dürüm;220;11;23;9;adet;180
Çiğ köfte dürüm;210;5.5;38;4;adet;200
Tavuk wrap;210;11;22;8.5;adet;230
Islak hamburger;260;10;30;11;adet;120
Köfte ekmek;260;13;28;11;adet;230
Sucuk ekmek;330;13;30;18;adet;180
Balık ekmek;210;11;24;7.5;adet;220
Kokoreç (yarım ekmek);270;13;22;15;adet;200
Kumru;270;12;26;13;adet;220
Patso;300;5;40;13;adet;200
#Türk tatlıları ve pastane
Baklava (cevizli);430;6.5;50;23;dilim;40
Baklava (fıstıklı);440;7;48;25;dilim;40
Şöbiyet;420;6;48;23;adet;60
Künefe;360;8;42;18;porsiyon;150
Kadayıf (cevizli);380;5.5;52;17;dilim;60
Revani;310;4.5;52;9.5;dilim;80
Şekerpare;380;5;58;14.5;adet;40
Tulumba;330;3.5;52;12;adet;25
Lokma;340;4;50;14;adet;15
Trileçe;240;5.5;34;9;dilim;130
Kemalpaşa;250;6;45;5;adet;30
Güllaç;150;4;26;3.5;dilim;150
Aşure;160;3;34;1.5;kase;200
İrmik helvası;380;5;52;17;porsiyon;80
Un helvası;460;5;52;26;porsiyon;60
Lokum;330;0.2;82;0.2;adet;15
Sütlaç;130;3.5;22;3;kase;200
Kazandibi;170;4;28;4.5;porsiyon;150
Muhallebi;120;3;20;3;kase;150
Tavuk göğsü tatlısı;165;4.5;27;4.5;porsiyon;150
Keşkül;140;3.5;21;4.5;kase;150
Supangle;170;4;26;5.5;kase;150
Profiterol;250;4.5;28;13.5;porsiyon;150
Magnolia;220;4;26;11;kase;150
Tiramisu;290;5;30;16.5;dilim;120
San Sebastian cheesecake;340;6;22;25.5;dilim;120
Yaş pasta;320;4.5;40;16;dilim;120
Çikolatalı pasta;370;5;45;19;dilim;120
Kek (sade);350;6;50;14;dilim;60
Kek (kakaolu);380;5.5;50;18;dilim;60
Islak kek, brownie;400;5;50;20;dilim;70
Churros, halka tatlı;360;4;48;17;adet;50
Waffle (çikolatalı meyveli);280;4.5;38;12.5;adet;250
Krep (çikolatalı);260;5.5;35;11;adet;150
Dondurma (Maraş);180;4;25;7;top;50
Kurabiye (tereyağlı);480;6;62;23;adet;15
Un kurabiyesi;500;5.5;60;27;adet;20
Kestane şekeri;290;1.5;70;0.6;adet;20
Pişmaniye;480;5;68;21;adet;15
Cezerye;350;3;75;4.5;adet;20
Pestil;310;2.5;72;1.5;dilim;20
`;
  const fold = s => String(s).toLocaleLowerCase('tr').replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ş/g, 's').replace(/ü/g, 'u').replace(/â/g, 'a').replace(/î/g, 'i');
  const list = []; let cat = '';
  RAW.split('\n').forEach(l => {
    l = l.trim(); if (!l) return;
    if (l[0] === '#') { cat = l.slice(1); return; }
    const a = l.split(';');
    list.push({ n: a[0], k: +a[1], p: +a[2], c: +a[3], f: +a[4], u: a[5], g: +a[6], src: a[7] || '', cat, key: fold(a[0]) });
  });
  /* Arama: tüm kelimeler geçmeli; adın başında eşleşenler önce */
  function search(q, extra) {
    const toks = fold(q).split(/\s+/).filter(Boolean);
    const all = (extra || []).concat(list);
    if (!toks.length) return [];
    return all.map(x => {
      const key = x.key || fold(x.n); let score = 0;
      for (const t of toks) { const i = key.indexOf(t); if (i < 0) return null; score += i === 0 ? 0 : key[i - 1] === ' ' || key[i - 1] === '(' ? 1 : 3; }
      return { x, score: score + key.length / 100 };
    }).filter(Boolean).sort((a, b) => a.score - b.score).slice(0, 40).map(r => r.x);
  }
  const cats = () => list.reduce((a, x) => (a.indexOf(x.cat) < 0 && a.push(x.cat), a), []);
  return { list, search, fold, cats, byCat: c => list.filter(x => x.cat === c) };
})();
if (typeof module !== 'undefined') module.exports = FOODDB;
