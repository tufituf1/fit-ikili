/* Liste dışı yenenler için besin veritabanı. Değerler 100 g (içeceklerde 100 ml) içindir ve yaklaşık ortalamalardır.
   Satır biçimi: Ad;kcal;protein;karbonhidrat;yağ;porsiyon birimi;porsiyon gramı */
const FOODDB = (() => {
  const RAW = `
#Ekmek & hamur işi
Beyaz ekmek;265;8.5;51;2;dilim;30
Tam buğday ekmeği;247;13;41;3.4;dilim;30
Çavdar ekmeği;259;8.5;48;3.3;dilim;30
Mısır ekmeği;250;6;45;5;dilim;50
Sandviç ekmeği;270;9;50;3.5;adet;60
Hamburger ekmeği;270;9;49;4;adet;55
Bazlama;270;8;55;1.5;adet;120
Lavaş;275;9;56;1.5;adet;60
Yufka;290;9;60;1.2;adet;80
Simit;295;9.5;56;4;adet;110
Poğaça (sade);390;7;44;21;adet;70
Poğaça (peynirli);370;9;40;20;adet;80
Açma;380;8;48;17;adet;90
Kruvasan;406;8;46;21;adet;60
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
Pizza (karışık);266;11;30;11;dilim;110
Pizza (margarita);250;10;31;9.5;dilim;100
Tost (kaşarlı);290;13;30;13;adet;130
Tost (karışık);300;14;28;15;adet;150
Galeta;400;11;74;6;adet;8
Grissini;410;12;70;9;adet;6
Mantı (yoğurtlu);180;8;22;6.5;porsiyon;250
Pankek;230;6.5;30;9.5;adet;40
Krep (sade);200;7;26;7.5;adet;60
#Pilav, makarna, patates
Pirinç pilavı;165;3;30;3.5;porsiyon;180
Bulgur pilavı;140;3.5;25;3;porsiyon;180
Şehriyeli pilav;170;3.5;31;3.5;porsiyon;180
Nohutlu pilav;170;4.5;30;3.5;porsiyon;200
İç pilav;190;4;30;6;porsiyon;180
Tavuklu pilav;170;8;24;4.5;porsiyon;250
Pilav üstü kuru fasulye;140;5;22;3.5;porsiyon;400
Kısır;160;3.5;27;4.5;porsiyon;150
Kuskus;150;4.5;28;2;porsiyon;180
Kinoa (pişmiş);120;4.4;21;1.9;porsiyon;150
Makarna (sade, haşlanmış);158;5.8;31;0.9;porsiyon;200
Makarna (domates soslu);140;4.5;25;2.5;porsiyon;250
Makarna (kıymalı, bolonez);165;7.5;22;5;porsiyon;280
Makarna (kremalı tavuklu);190;8;22;8;porsiyon;280
Makarna (peynirli, fırın);200;8;24;8;porsiyon;250
Erişte (pişmiş);140;5;27;1.5;porsiyon;180
Hazır noodle (kuru paket);440;9;60;18;paket;75
Ramen;90;4.5;11;3;kase;500
Tavuklu noodle (Çin usulü);140;7;18;4.5;porsiyon;300
Patates kızartması;312;3.4;41;15;porsiyon;120
Patates püresi;110;2;16;4.5;porsiyon;200
Haşlanmış patates;87;1.9;20;0.1;orta boy;150
Fırın patates;130;2.5;22;4;porsiyon;200
Kumpir (karışık);170;4;20;8;adet;450
Pirinç (çiğ);360;7;79;0.6;yemek kaşığı;15
Bulgur (çiğ);342;12;76;1.3;yemek kaşığı;15
Makarna (çiğ);355;12;72;1.5;porsiyon;80
Un;364;10;76;1;yemek kaşığı;10
#Kahvaltılık
Yumurta (haşlanmış);155;13;1.1;11;adet;50
Yumurta (sahanda, yağda);196;14;0.8;15;adet;55
Omlet (sade);180;12;1;14;porsiyon;120
Omlet (peynirli);220;14;1.5;17;porsiyon;140
Menemen;110;5.5;5;8;porsiyon;250
Sucuklu yumurta;270;14;1.5;23;porsiyon;150
Sucuk;450;20;2;40;dilim;8
Pastırma;250;30;1;14;dilim;10
Salam;280;13;3;24;dilim;15
Sosis;270;12;3;23;adet;45
Hindi füme;105;18;2;2.5;dilim;15
Beyaz peynir (tam yağlı);264;14;4;21;dilim;30
Beyaz peynir (light);180;18;3;11;dilim;30
Kaşar peyniri;350;25;2;27;dilim;20
Eski kaşar;390;28;2;30;dilim;20
Tulum peyniri;330;22;2;26;porsiyon;30
Lor peyniri;100;13;3;4;porsiyon;50
Çökelek;120;18;3;4;porsiyon;50
Labne;230;6;4;21;yemek kaşığı;20
Krem peynir;300;6;4;29;yemek kaşığı;20
Hellim;320;22;2;25;dilim;30
Dil peyniri;280;24;2;20;porsiyon;30
Örgü peyniri;300;24;2;22;porsiyon;30
Zeytin (siyah);200;1.5;4;20;adet;4
Zeytin (yeşil);145;1;4;15;adet;4
Tereyağı;717;0.9;0.1;81;tatlı kaşığı;5
Margarin;717;0.2;0.7;80;tatlı kaşığı;5
Kaymak;580;2.5;3;62;yemek kaşığı;20
Bal;304;0.3;82;0;tatlı kaşığı;7
Reçel;260;0.4;65;0.1;tatlı kaşığı;10
Pekmez;293;0;73;0;tatlı kaşığı;8
Tahin;595;17;21;54;tatlı kaşığı;7
Tahin pekmez;440;8.5;47;27;yemek kaşığı;20
Tahin helvası;520;12;55;30;dilim;40
Fıstık ezmesi;588;25;20;50;tatlı kaşığı;8
Çikolatalı fındık kreması;540;6;57;31;tatlı kaşığı;10
Acuka;300;5;15;25;yemek kaşığı;20
Yulaf ezmesi (kuru);379;13;67;7;yemek kaşığı;10
Müsli;370;10;66;7;yemek kaşığı;12
Granola;450;10;64;17;yemek kaşığı;12
Mısır gevreği;378;7;84;0.9;kase;30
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
Kuzu pirzola (ızgara);290;24;0;21;adet;50
Dana antrikot (ızgara);250;26;0;16;porsiyon;150
Dana bonfile (ızgara);200;28;0;9.5;porsiyon;150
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
Dana kıyma (çiğ);240;18;0;18;porsiyon;100
#Tavuk & hindi
Tavuk göğsü (ızgara);165;31;0;3.6;porsiyon;150
Tavuk göğsü (çiğ);120;22.5;0;2.6;porsiyon;150
Tavuk but (fırın, derili);215;24;0;13;adet;120
Tavuk kanat (ızgara);250;22;0;18;adet;35
Tavuk şiş;170;26;2;6.5;porsiyon;150
Tavuk sote;120;14;4.5;5;porsiyon;200
Tavuk haşlama;150;25;0;5.5;porsiyon;150
Tavuk çevirme;190;25;0;10;porsiyon;150
Tavuk döner (porsiyon);190;22;2;10;porsiyon;100
Tavuk şnitzel;270;17;15;16;porsiyon;150
Tavuk nugget;290;15;17;18;adet;18
Çıtır tavuk (kızarmış);280;18;12;18;parça;80
Tavuk köri;140;13;5;7.5;porsiyon;220
Tavuklu salata;110;10;4;6;porsiyon;300
Hindi göğsü (ızgara);135;29;0;1.5;porsiyon;150
#Balık & deniz ürünleri
Levrek (ızgara);125;23;0;3.5;porsiyon;180
Çipura (ızgara);135;23;0;4.5;porsiyon;180
Somon (ızgara);206;22;0;13;porsiyon;150
Alabalık (ızgara);150;21;0;7;porsiyon;180
Hamsi tava;230;20;8;13;porsiyon;150
Hamsi buğulama;150;20;0;7.5;porsiyon;150
İstavrit tava;220;20;7;12.5;porsiyon;150
Mezgit tava;180;18;8;8.5;porsiyon;150
Palamut (ızgara);170;24;0;8;porsiyon;150
Lüfer (ızgara);160;21;0;8;porsiyon;150
Sardalya (ızgara);200;25;0;11;porsiyon;150
Uskumru (ızgara);240;22;0;17;porsiyon;150
Ton balığı (yağlı konserve);190;26;0;9;kutu;80
Ton balığı (suda konserve);116;26;0;1;kutu;80
Karides (ızgara, haşlama);100;21;1;1.5;porsiyon;120
Karides güveç;130;11;4;8;porsiyon;200
Kalamar tava;230;12;18;12;porsiyon;150
Midye dolma;170;5;25;5.5;adet;25
Midye tava;250;11;18;15;porsiyon;150
Balık kroket;230;12;20;11;adet;25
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
Domates;18;0.9;3.9;0.2;orta boy;120
Salatalık;15;0.7;3.6;0.1;adet;120
Havuç;41;0.9;10;0.2;adet;70
Biber (çiğ);25;1;5;0.2;adet;40
Marul, yeşillik;15;1.4;2.9;0.2;porsiyon;80
Haşlanmış mısır;96;3.4;21;1.5;koçan;150
Bezelye;81;5.4;14;0.4;porsiyon;100
Konserve mısır;80;2.5;16;1;yemek kaşığı;20
#Bakliyat
Kuru fasulye (etsiz);115;6.5;16;3;porsiyon;250
Nohut yemeği (etsiz);125;6.5;18;3.5;porsiyon;250
Yeşil mercimek yemeği;105;6.5;15;2.5;porsiyon;250
Barbunya pilaki;130;6;17;4.5;porsiyon;200
Fasulye piyazı;130;6;15;5.5;porsiyon;150
Mercimek köftesi;170;7;27;4;adet;35
Humus;170;8;14;10;yemek kaşığı;15
Falafel;330;13;32;18;adet;20
Börülce salatası;110;5.5;13;4.5;porsiyon;150
Haşlanmış nohut;164;8.9;27;2.6;porsiyon;100
Tofu;76;8;1.9;4.8;porsiyon;100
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
Coleslaw;150;1;12;11;porsiyon;100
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
Hamburger;250;13;24;11.5;adet;200
Cheeseburger;265;14;23;13.5;adet;210
Tavuk burger;245;12;25;11;adet;180
Islak hamburger;260;10;30;11;adet;120
Köfte ekmek;260;13;28;11;adet;230
Sucuk ekmek;330;13;30;18;adet;180
Sosisli sandviç;270;10;25;15;adet;130
Balık ekmek;210;11;24;7.5;adet;220
Kokoreç (yarım ekmek);270;13;22;15;adet;200
Kumru;270;12;26;13;adet;220
Patso;300;5;40;13;adet;200
Burrito;200;9;24;7.5;adet;250
Taco;220;9;20;11.5;adet;90
Nachos (soslu);310;7;34;16;porsiyon;150
Soğan halkası;330;4.5;38;18;adet;10
Mozzarella çubuğu;300;13;24;17;adet;25
#Süt ürünleri
Süt (tam yağlı);61;3.2;4.7;3.3;su bardağı;200
Süt (yarım yağlı);47;3.3;4.8;1.6;su bardağı;200
Süt (yağsız);35;3.4;5;0.1;su bardağı;200
Proteinli süt;62;8;4.7;1.2;şişe;250
Yoğurt (tam yağlı);66;3.5;4.7;3.6;kase;200
Yoğurt (yarım yağlı);50;3.8;5;1.6;kase;200
Süzme yoğurt;97;9;4;5;yemek kaşığı;30
Proteinli yoğurt (skyr);60;10;4;0.2;kutu;150
Meyveli yoğurt;95;3.5;15;2.3;kutu;125
Ayran;38;1.9;2.6;1.9;bardak;250
Kefir;58;3.3;4.5;2.8;bardak;250
Badem sütü (şekersiz);15;0.5;0.3;1.2;su bardağı;200
Yulaf sütü;45;1;7;1.5;su bardağı;200
Soya sütü (şekersiz);40;3.3;1.8;1.9;su bardağı;200
Krema;300;2.5;3.5;30;yemek kaşığı;15
#Tatlı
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
Puding;130;3;21;3.8;kase;130
Profiterol;250;4.5;28;13.5;porsiyon;150
Magnolia;220;4;26;11;kase;150
Tiramisu;290;5;30;16.5;dilim;120
Cheesecake;320;5.5;27;21.5;dilim;120
San Sebastian cheesecake;340;6;22;25.5;dilim;120
Yaş pasta;320;4.5;40;16;dilim;120
Çikolatalı pasta;370;5;45;19;dilim;120
Kek (sade);350;6;50;14;dilim;60
Kek (kakaolu);380;5.5;50;18;dilim;60
Islak kek, brownie;400;5;50;20;dilim;70
Muffin;380;5;50;18;adet;80
Donut;420;5;50;23;adet;60
Churros, halka tatlı;360;4;48;17;adet;50
Waffle (çikolatalı meyveli);280;4.5;38;12.5;adet;250
Krep (çikolatalı);260;5.5;35;11;adet;150
Dondurma (sütlü);200;3.5;24;10;top;50
Dondurma (Maraş);180;4;25;7;top;50
Kurabiye (tereyağlı);480;6;62;23;adet;15
Un kurabiyesi;500;5.5;60;27;adet;20
Kestane şekeri;290;1.5;70;0.6;adet;20
Pişmaniye;480;5;68;21;adet;15
Cezerye;350;3;75;4.5;adet;20
Pestil;310;2.5;72;1.5;dilim;20
Şeker (küp, toz);400;0;100;0;küp;4
#Atıştırmalık
Bisküvi (petibör);440;7;75;12;adet;6
Bisküvi (kremalı);480;5.5;68;21;adet;12
Bisküvi (yulaflı);460;7;64;19;adet;12
Gofret (çikolatalı);530;7;60;29;adet;35
Çikolata (sütlü);535;7.5;59;30;kare;5
Çikolata (bitter);580;8;40;42;kare;5
Çikolata (fındıklı);560;8.5;51;36;kare;5
Çikolata bar (karamelli);480;4.5;65;23;adet;45
Kraker;470;9;65;19;adet;4
Çubuk kraker;400;10;76;6;avuç;25
Cips (patates);540;6;52;34;küçük paket;40
Mısır cipsi;500;6.5;60;25;küçük paket;40
Patlamış mısır (yağlı);480;8;55;25;kase;30
Patlamış mısır (yağsız);380;12;74;4.5;kase;20
Protein bar;370;30;35;12;adet;50
Granola bar;400;6;65;12;adet;25
Leblebi;370;20;58;6;avuç;30
#Meyve
Elma;52;0.3;14;0.2;orta boy;170
Armut;57;0.4;15;0.1;orta boy;170
Muz;89;1.1;23;0.3;orta boy;110
Portakal;47;0.9;12;0.1;orta boy;180
Mandalina;53;0.8;13;0.3;adet;80
Greyfurt;42;0.8;11;0.1;yarım;150
Çilek;32;0.7;7.7;0.3;adet;15
Kiraz;63;1.1;16;0.2;adet;8
Vişne;50;1;12;0.3;adet;6
Üzüm;69;0.7;18;0.2;küçük salkım;100
Karpuz;30;0.6;7.6;0.2;dilim;250
Kavun;34;0.8;8;0.2;dilim;200
Şeftali;39;0.9;10;0.3;orta boy;150
Kayısı;48;1.4;11;0.4;adet;35
Erik;46;0.7;11;0.3;adet;30
İncir (taze);74;0.8;19;0.3;adet;50
Nar;83;1.7;19;1.2;yarım;140
Kivi;61;1.1;15;0.5;adet;75
Ananas;50;0.5;13;0.1;dilim;90
Mango;60;0.8;15;0.4;yarım;150
Avokado;160;2;9;15;yarım;80
Ayva;57;0.4;15;0.1;orta boy;200
Dut;43;1.4;10;0.4;avuç;60
Böğürtlen, ahududu;45;1.3;10;0.6;avuç;60
Yaban mersini;57;0.7;14;0.3;avuç;60
Trabzon hurması;70;0.6;19;0.2;adet;150
Limon;29;1.1;9;0.3;adet;60
Hurma (kuru);282;2.5;75;0.4;adet;8
Kuru kayısı;241;3.4;63;0.5;adet;8
Kuru incir;249;3.3;64;0.9;adet;20
Kuru üzüm;299;3.1;79;0.5;yemek kaşığı;15
Kuru erik;240;2.2;64;0.4;adet;8
Kuru dut;325;10;70;3;avuç;25
#Kuruyemiş & tohum
Ceviz;654;15;14;65;tam adet;8
Badem;579;21;22;50;adet;1.2
Fındık;628;15;17;61;adet;1.3
Antep fıstığı (içi);560;20;28;45;avuç;25
Yer fıstığı;567;26;16;49;avuç;30
Kaju;553;18;30;44;adet;1.6
Ay çekirdeği (içi);584;21;20;51;avuç;25
Kabak çekirdeği (içi);559;30;11;49;avuç;25
Karışık kuruyemiş;600;18;20;52;avuç;30
Kestane (közde);245;3.2;53;2.2;adet;10
Chia tohumu;486;17;42;31;tatlı kaşığı;5
Keten tohumu;534;18;29;42;tatlı kaşığı;5
Susam;573;18;23;50;tatlı kaşığı;4
#İçecek
Çay (şekersiz);1;0;0.2;0;bardak;100
Çay (1 şekerli);14;0;3.4;0;bardak;120
Türk kahvesi (sade);4;0.2;0.5;0.1;fincan;65
Türk kahvesi (orta şekerli);25;0.2;6;0.1;fincan;65
Filtre kahve, Americano (sade);2;0.1;0;0;fincan;200
Latte, sütlü kahve;45;2.5;4;2;bardak;300
Cappuccino;40;2.2;3.5;1.8;bardak;250
Mocha, aromalı sütlü kahve;85;2.5;12;3;bardak;300
Hazır kahve (3'ü 1 arada);420;2;75;12;paket;18
Soğuk kahve (şekerli, hazır);65;2;10;1.8;kutu;250
Sıcak çikolata;85;3;12;2.8;bardak;250
Salep;95;3;16;2.2;bardak;200
Kola, gazlı içecek;42;0;10.6;0;kutu;330
Kola (şekersiz);0.4;0;0;0;kutu;330
Gazoz;40;0;10;0;şişe;250
Meyveli soda;30;0;7.5;0;şişe;200
Sade soda, maden suyu;0;0;0;0;şişe;200
Ice tea;30;0;7.3;0;kutu;330
Meyve suyu (hazır);46;0.3;11;0.1;bardak;200
Taze portakal suyu;45;0.7;10.4;0.2;bardak;200
Limonata;45;0.1;11;0;bardak;250
Şalgam suyu;10;0.4;2;0;bardak;250
Boza;85;1;19;0.3;bardak;250
Enerji içeceği;45;0;11;0;kutu;250
Smoothie (meyveli);60;1;13;0.4;bardak;300
Milkshake;110;3.2;17;3.2;bardak;300
Protein tozu (whey);390;78;8;6;ölçek;30
Bira;43;0.5;3.6;0;şişe;500
Şarap;83;0.1;2.6;0;kadeh;150
Rakı;250;0;0;0;duble;70
Viski, votka, cin;230;0;0;0;tek;40
Kokteyl (şekerli);150;0;15;0;bardak;200
#Yağ & sos
Zeytinyağı;884;0;0;100;tatlı kaşığı;4.5
Ayçiçek yağı;884;0;0;100;tatlı kaşığı;4.5
Mayonez;680;1;1;75;yemek kaşığı;15
Ketçap;110;1.2;26;0.1;yemek kaşığı;15
Hardal;70;4;5;4;tatlı kaşığı;5
Nar ekşisi;270;0.5;65;0;tatlı kaşığı;7
Sarımsaklı sos, ranch;400;1.5;6;41;yemek kaşığı;15
Barbekü sos;170;1;40;0.5;yemek kaşığı;15
Salça;82;4.3;19;0.5;tatlı kaşığı;10
`;
  const fold = s => String(s).toLocaleLowerCase('tr').replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ş/g, 's').replace(/ü/g, 'u').replace(/â/g, 'a').replace(/î/g, 'i');
  const list = []; let cat = '';
  RAW.split('\n').forEach(l => {
    l = l.trim(); if (!l) return;
    if (l[0] === '#') { cat = l.slice(1); return; }
    const a = l.split(';');
    list.push({ n: a[0], k: +a[1], p: +a[2], c: +a[3], f: +a[4], u: a[5], g: +a[6], cat, key: fold(a[0]) });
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
