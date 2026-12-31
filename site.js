/* töre — tore-dili.org etkileşim ve görünüm betiği
   Saf ES2020 IIFE · Sıfır bağımlılık · Katı CSP uyumlu. */
(() => {
  "use strict";

  const html = document.documentElement;
  const body = document.body;

  const coverEl = document.getElementById("cover");
  const coverLeft = document.getElementById("cover-left");
  const coverRight = document.getElementById("cover-right");

  const ocakCanvas = document.getElementById("ocak-tuval");
  const hubOcakCanvas = document.getElementById("hub-ocak-tuval");
  const kapiCanvas = document.getElementById("kapi-tuval");
  const kapiCtx = kapiCanvas ? kapiCanvas.getContext("2d") : null;

  const levelExpand = document.getElementById("level-expand");
  const btnMarka = document.getElementById("btn-marka");
  const btnHareket = document.getElementById("btn-hareket");
  const btnDil = document.getElementById("btn-dil");
  const btnAnaGec = document.getElementById("btn-ana-gec");
  const btnS0Tore = document.getElementById("btn-s0-tore");
  const btnS0Demo = document.getElementById("btn-s0-demo");

  const demoBaslik = document.getElementById("demo-baslik");
  const demoAciklama = document.getElementById("demo-aciklama");
  const demoKod = document.getElementById("demo-kod");
  const demoSonuc = document.getElementById("demo-sonuc");
  const demoIz = document.getElementById("demo-iz");
  const btnDemoEylem = document.getElementById("btn-demo-eylem");
  const demoEylemMetin = document.getElementById("demo-eylem-metin");
  const demoEylemIkon = document.getElementById("demo-eylem-ikon");
  const liveStatus = document.getElementById("live-status");

  const slayt2 = document.getElementById("slayt-2");
  const sinirOdakNo = document.getElementById("sinir-odak-no");
  const sinirOdakAd = document.getElementById("sinir-odak-ad");
  const sinirOdakMetin = document.getElementById("sinir-odak-metin");
  const sinirOdakIkon = document.getElementById("sinir-odak-ikon");
  const sinirMuhurUse = document.getElementById("sinir-muhur-use");
  const carkBtns = Array.from(document.querySelectorAll(".cark-oge[data-cark-idx]"));
  const splitSlides = Array.from(document.querySelectorAll(".slayt[data-hover-split]"));
  const focusSlides = Array.from(document.querySelectorAll(".slayt[data-hover-focus]"));
  const levelsGrid = document.querySelector(".levels-grid");

  const hubEl = document.getElementById("hub");
  const btnOncekiSlayt = document.getElementById("btn-onceki-slayt");
  const btnSonrakiSlayt = document.getElementById("btn-sonraki-slayt");
  const toastEl = document.getElementById("toast");

  const stepBtns = Array.from(document.querySelectorAll(".adim-sec[data-step-btn]"));
  const levelBtns = Array.from(document.querySelectorAll("[data-level-pick]"));
  const railBtns = Array.from(document.querySelectorAll(".rail-nokta[data-jump-slide]"));
  const slideEls = Array.from(document.querySelectorAll("#hub > section.slayt"));
  const shareBtns = Array.from(document.querySelectorAll("[data-copy-share]"));

  const isReduced = () => state.motion === "paused";

  const state = {
    lang: "tr",
    scene: "cover",
    phase: "idle",
    side: "none",
    motion: "on",
    level: "merak",
    step: 1,
    run: "ready",
    slide: 0,
    focusIdx: 0,
    transitionTimer: null,
    toastTimer: null,
    kapiRafId: 0,
    ocakRafId: 0,
    scrollRafId: 0,
    isGliding: false,
    animStart: 0,
    animProgress: 0,
    cw: 1,
    ch: 1
  };

  /* Slayt bazlı canlı atmosfer paleti (aşağı kaydırıldıkça yumuşakça renk değiştirir) */
  const SLIDE_ATM = [
    { gold: [227, 172, 60], red: [204, 42, 51], teal: [42, 176, 181], fire: 0.30, arc: 0.16 }, // 0: Ocak altını
    { gold: [184, 152, 92], red: [140, 52, 64], teal: [42, 176, 181], fire: 0.16, arc: 0.24 }, // 1: Serin Karatay derinliği
    { gold: [160, 120, 74], red: [204, 42, 51], teal: [95, 201, 206], fire: 0.14, arc: 0.28 }, // 2: Gece nöbeti + çark
    { gold: [227, 172, 60], red: [120, 48, 70], teal: [95, 201, 206], fire: 0.20, arc: 0.32 }, // 3: Göğe yükseliş
    { gold: [227, 172, 60], red: [170, 82, 58], teal: [42, 176, 181], fire: 0.24, arc: 0.14 }, // 4: Defter kandili
    { gold: [227, 172, 60], red: [204, 42, 51], teal: [42, 176, 181], fire: 0.34, arc: 0.18 }, // 5: Meşale çağrısı
    { gold: [140, 186, 178], red: [92, 98, 120], teal: [95, 201, 206], fire: 0.14, arc: 0.26 } // 6: Şafak öncesi huzur
  ];
  const curAtm = { gold: [227, 172, 60], red: [204, 42, 51], teal: [42, 176, 181], fire: 0.30, arc: 0.16 };

  /* -------------------- data-i18n TR + EN -------------------- */
  const I18N = {
    tr: {
      btn_hareket_durdur: "Hareketi durdur",
      btn_hareket_ac: "Hareketi aç",
      btn_dil: "EN",
      btn_ana_gec: "Doğrudan ana sayfaya geç",
      btn_tanitim_ac: "Tanıtımı aç",
      lvl_merak_label: "Sadece merak ettiğim için geldim",
      lvl_merak_note: "Tek satır kod yok.",
      lvl_merak_cta: "Kapıyı gör",
      lvl_gundelik_label: "Yapay zekâyı biraz biliyorum",
      lvl_gundelik_note: "Okunan söz, verilen emirden ayrılır.",
      lvl_gundelik_cta: "Akışı gör",
      lvl_teknik_label: "girdi sır -> engel",
      lvl_teknik_note: "maskele -> 0 · onayla -> emir",
      lvl_teknik_cta: "Kodla gör",
      demo_s1: "Sır",
      demo_s2: "Maskele",
      demo_s3: "Onay",
      s0_kicker: "töre projesi",
      s0_tore_btn: "töre",
      s0_giris: "Yapay zekâ bir belgeyi okurken içine gizlenmiş bir sözü senin emrin sanabilir; bir sır da dışarı sızabilir. töre, kuralı iş başlamadan koyan açık bir Türkçe güvenlik dilidir.",
      s0_demo_btn: "Kapıyı canlı gör",
      s0_yunus_not: "“baş” = eski dilde yara",
      s0_neden_etiket: "Adın kökü",
      s0_neden_baslik: "Neden töre?",
      s0_neden_metin: "Kadim Türk geleneğinde töre, güçlünün keyfi değil; hakanın bile üstünde duran, herkesin bildiği ortak adalet ölçüsüdür. Kural görünürdür, koyanı bellidir, itiraz edilip düzeltilebilir. Yapay zekâ çağında makinenin sınırını çizen bir dile bundan daha çok yakışan bir ad yok.",
      s0_neden_not: "Bu sözcük yakın tarihte baskının gerekçesi olarak da kullanıldı. töre onu tersi anlamda geri alır: yazılı, itiraz edilebilir ve herkesin görebildiği ortak sınır olarak.",
      s1_makale_tur: "ön baskı · amiral makale",
      s1_makale_ozet: "Türkçede “onayladı” ile “onaylamış” aynı şey değildir: biri gördüğünü, öteki duyduğunu söyler. Bu çalışma o küçük ekin yapay zekâ güvenliğine ne öğretebileceğini anlatır.",
      s1_yazar: "Hüseyin Önder Samet · 2026",
      s1_oku_btn: "Makaleyi oku",
      s1_gecmis_etiket: "açık sicil",
      s1_gecmis_baslik: "Daha fazla merak ediyorsan",
      s1_gecmis_not: "35 günlük geçmiş: 27 Kas – 31 Ara 2026",
      s1_g1_tarih: "6 Ara 2026",
      s1_g2_tarih: "13 Ara 2026",
      s1_arsiv_btn: "Zenodo kayıtlarına git",
      s1_kanit_baslik: "Açık dil ve kanıt paketi",
      s1_kanit_alt: "Kendi bilgisayarında doğrula",
      s1_kanit_giris: "İnsanlar “kanıtlamış” değil, kendi bilgisayarında görüp “kanıtladı” desin diye.",
      s1_k1: "64 komut · 48/48 test · gen2 == gen3",
      s1_k2: "14 teorem · 0 sorry",
      s1_k3: "%96,7 EN kaçırma · 20/20 -ma/-me",
      s1_kanit_btn: "Kanıt paketini incele",
      s2_giris: "Bir sayı yalnız ölçtüğü şeyi söyler. Her sınırı tek tek incele.",
      s2_not: "Ölçmediğimiz şeyi ölçmüş gibi yazmıyoruz. Her sınır açık sürümün dürüst kapsamıdır.",
      s2_muhur_etiket: "kapsam dışı",
      s2_1_ad: "Örtük akış",
      s2_2_ad: "Dış C işlevleri",
      s2_3_ad: "İşletim sistemi yalıtımı",
      s2_4_ad: "Yan kanallar",
      s2_5_ad: "Onayın niteliği",
      s2_6_ad: "Derleyicinin kusursuzluğu",
      s2_7_ad: "Dış denetim",
      s3_etiket: "büyüme sırası",
      s3_baslik: "Büyüyen yol haritası",
      s3_not: "töre’den sonraki halkalar kapalı geliştiriliyor; henüz indirmeye açık değiller.",
      s3_gecmis_etiket: "35 günlük geçmişimiz · 27 Kas – 31 Ara 2026",
      s3_g1_t: "27 Kas 2026",
      s3_g1_a: "İlk çerezsiz vitrin ve kültür dili",
      s3_g2_t: "6 Ara 2026",
      s3_g2_a: "İlk Zenodo ön baskısı",
      s3_g3_t: "13 Ara 2026",
      s3_g3_a: "Kurultay kapısı ve 2. Zenodo notu",
      s3_g4_t: "30 Ara 2026",
      s3_g4_a: ".töre v0.2, 14 Lean kanıtı ve Mühür-240",
      s3_d1: "1 Oca 2027 · 35. gün · Açık",
      s3_d2: "02 · Kapalı",
      s3_d3: "03 · Kapalı",
      s3_d4: "04 · Kapalı",
      s3_d5: "05 · Kapalı",
      s3_o1: "Açık Türkçe güvenlik dili ve kanıt paketi",
      s3_o2: "Yerel kurallı masaüstü çalışma alanı",
      s3_o3: "Sade çevrimdışı sohbet uygulaması",
      s3_o4: "Onaylı ajanlık ve araç yürütme",
      s3_o5: "Yalıtılmış güvenli işletim sistemi",
      s4_etiket: "açık gider",
      s4_baslik: "Açık hesap",
      s4_gelir: "Bugünkü dış gelir",
      s4_hedef_sayi: "$39.000",
      s4_hedef: "Yıllık bağımsızlık hedefi",
      s4_tablo: "Aylık giderler",
      s4_kalem: "Kalem",
      s4_tutar: "Aylık tutar",
      s4_hetzner: "€5,99 (~$6,50)",
      s4_alan: "$11,20/yıl (~$0,93)",
      s4_yasam: "Tam zamanlı geliştirme ve yaşam gideri",
      s4_yasam_tutar: "$3.000",
      s4_toplam: "Toplam",
      s4_toplam_tutar: "~$3.247/ay",
      s5_etiket: "birlikte büyüt",
      s5_baslik: "Destek olmak istersen",
      s5_d1_ad: "Maddi destek + paylaş",
      s5_d1_metin: "Geliştirme zamanına destek olur; hisse ya da kazanç sözü vermez.",
      s5_d1_kopyala: "Metni kopyala",
      s5_d2_ad: "Ücretsiz destek: Duyur",
      s5_d2_metin: "Hazır kısa notu kopyala, kendi çevrende paylaş.",
      s5_d2_kopyala: "Notu kopyala",
      s5_d3_yaz: "E-posta yaz",
      s5_muhur_etiket: "doğrudan kanal",
      s5_iletisim_baslik: "Yatırımcı, kurumsal iletişim ve PGP",
      s5_pgp_metin: "Kurumsal deneme, araştırma ortaklığı veya yatırım görüşmesi için doğrudan yaz. Gizli bir şey göndereceksen önce açık anahtarımızla şifrele ve parmak izini doğrula.",
      s5_pgp_indir: "PGP anahtarını indir",
      s5_pgp_sure: "Ed25519 · 29 Aralık 2028",
      s5_elmas_1: "çerezsiz",
      s5_elmas_2: "açık çekirdek",
      s5_elmas_3: "14 Lean kanıtı",
      s5_elmas_4: "bağımsız",
      s6_baslik: "Beslendiklerimiz ve atıflar",
      s6_bagimsiz: "töre bağımsız bir çalışmadır. Burada adı geçen hiçbir kişi ya da kurumla resmî ortaklık yoktur; hiçbiri töre’yi onaylamış ya da desteklemiş sayılmaz.",
      s6_g1: "Kültür ve dil mirası",
      s6_k1: "Yunus Emre ve Anadolu halk ozanları",
      s6_k2: "Mustafa Kemal Atatürk, Geometri (1937)",
      s6_k3: "Türk Dil Kurumu (TDK)",
      s6_k4: "Orhun Yazıtları ve Kutadgu Bilig",
      s6_g2: "Türkçe ölçümler",
      s6_g3: "Dilbilim, bilgi ve güvenlik",
      s6_g4: "Açık araçlar ve altyapı",
      rail_0: "töre projesi",
      rail_1: "Okuma sırası",
      rail_2: "Neyi kanıtlamadık?",
      rail_3: "Büyüyen yol haritası",
      rail_4: "Açık hesap",
      rail_5: "Destek ve iletişim",
      rail_6: "Beslendiklerimiz ve atıflar",
      oda_ic: "İçerisi · Korunan alan",
      oda_dis: "Dışarısı · Açık dünya",
      share: "töre — yapay zekâ çağında makinenin sınırını çizen açık Türkçe güvenlik dili. Çerezsiz, izleyicisiz: https://tore-dili.org",
      copied: "Paylaşım notu panoya kopyalandı."
    },
    en: {
      btn_hareket_durdur: "Pause motion",
      btn_hareket_ac: "Resume motion",
      btn_dil: "TR",
      btn_ana_gec: "Skip to main page",
      btn_tanitim_ac: "Open intro",
      lvl_merak_label: "I'm just curious",
      lvl_merak_note: "Zero code.",
      lvl_merak_cta: "See the gate",
      lvl_gundelik_label: "I know a little about AI",
      lvl_gundelik_note: "Words read stay separate from orders given.",
      lvl_gundelik_cta: "See the flow",
      lvl_teknik_label: "input secret -> block",
      lvl_teknik_note: "mask -> 0 · approve -> command",
      lvl_teknik_cta: "See the code",
      demo_s1: "Secret",
      demo_s2: "Mask",
      demo_s3: "Approve",
      s0_kicker: "the töre project",
      s0_tore_btn: "töre",
      s0_giris: "When an AI reads a document, it can mistake a hidden sentence for your instruction, and a secret can slip out unmasked. töre is a small, open Turkish safety language that sets the rule before execution begins.",
      s0_demo_btn: "Watch the gate live",
      s0_yunus_not: "“baş” = wound in old Turkish",
      s0_neden_etiket: "Origin of the name",
      s0_neden_baslik: "Why “töre”?",
      s0_neden_metin: "In the old Turkic tradition, töre is not the whim of the powerful. It is a shared measure of justice, known to all, that stands above even the ruler. The rule is visible, its maker is known, and it can be challenged and corrected. For a language that draws the limits of machines in the age of AI, no name fits better.",
      s0_neden_not: "In recent history, this word was also used to justify coercion. töre reclaims it in the opposite sense: written, contestable, and binding on everyone alike.",
      s1_makale_tur: "preprint · flagship essay",
      s1_makale_ozet: "In Turkish, onayladı (“saw it approved”) and onaylamış (“apparently approved”) are distinct. This essay asks what that small suffix can teach AI safety.",
      s1_yazar: "Hüseyin Önder Samet · 2026",
      s1_oku_btn: "Read the essay",
      s1_gecmis_etiket: "public record",
      s1_gecmis_baslik: "If you're curious",
      s1_gecmis_not: "35 days of history: 27 Nov – 31 Dec 2026",
      s1_g1_tarih: "6 December",
      s1_g2_tarih: "13 December",
      s1_arsiv_btn: "Open Zenodo records",
      s1_kanit_baslik: "Open language and proof package",
      s1_kanit_alt: "Verify it on your own machine",
      s1_kanit_giris: "So you can run it yourself and say “it proved it”, not “so I'm told”.",
      s1_k1: "64 commands · 48/48 tests · gen2 == gen3",
      s1_k2: "14 theorems · 0 sorry",
      s1_k3: "96.7% EN missed · 20/20 -ma/-me",
      s1_kanit_btn: "Inspect proof package",
      s2_giris: "A number speaks only for what it measured. Inspect each boundary.",
      s2_not: "We never claim what we did not measure. Every item marks the honest edge of the open release.",
      s2_muhur_etiket: "out of scope",
      s2_1_ad: "Implicit flow",
      s2_2_ad: "External C functions",
      s2_3_ad: "OS isolation",
      s2_4_ad: "Side channels",
      s2_5_ad: "Quality of consent",
      s2_6_ad: "Compiler perfection",
      s2_7_ad: "Outside review",
      s3_etiket: "growth sequence",
      s3_baslik: "A growing roadmap",
      s3_not: "The rings after töre are developed privately and are not open for download yet.",
      s3_gecmis_etiket: "Our 35-day history · 27 Nov – 31 Dec 2026",
      s3_g1_t: "27 Nov 2026",
      s3_g1_a: "First zero-cookie site & design language",
      s3_g2_t: "6 Dec 2026",
      s3_g2_a: "First Zenodo preprint",
      s3_g3_t: "13 Dec 2026",
      s3_g3_a: "Kurultay gate & 2nd Zenodo note",
      s3_g4_t: "30 Dec 2026",
      s3_g4_a: ".töre v0.2, 14 Lean proofs & Mühür-240",
      s3_d1: "1 Jan 2027 · Day 35 · Open",
      s3_d2: "02 · Closed",
      s3_d3: "03 · Closed",
      s3_d4: "04 · Closed",
      s3_d5: "05 · Closed",
      s3_o1: "Open Turkish safety language & proof package",
      s3_o2: "Local rule-bound desktop workspace",
      s3_o3: "Plain offline chat app",
      s3_o4: "Approved agency & tool execution",
      s3_o5: "Isolated secure operating system",
      s4_etiket: "open ledger",
      s4_baslik: "Open books",
      s4_gelir: "Outside income today",
      s4_hedef_sayi: "$39,000",
      s4_hedef: "Yearly independence goal",
      s4_tablo: "Monthly expenses",
      s4_kalem: "Item",
      s4_tutar: "Monthly cost",
      s4_hetzner: "€5.99 (~$6.50)",
      s4_alan: "$11.20/yr (~$0.93)",
      s4_yasam: "Full-time development and living costs",
      s4_yasam_tutar: "$3,000",
      s4_toplam: "Total",
      s4_toplam_tutar: "~$3,247/mo",
      s5_etiket: "build together",
      s5_baslik: "If you'd like to help",
      s5_d1_ad: "Financial support + share",
      s5_d1_metin: "Supports development time with no equity or promised return.",
      s5_d1_kopyala: "Copy text",
      s5_d2_ad: "Free support: Spread the word",
      s5_d2_metin: "Copy the short note and share it with your circle.",
      s5_d2_kopyala: "Copy note",
      s5_d3_yaz: "Send email",
      s5_muhur_etiket: "direct channel",
      s5_iletisim_baslik: "Investor, corporate contact & PGP",
      s5_pgp_metin: "Write directly for trials, research partnerships, or funding talks. For confidential mail, encrypt with our public key and verify the fingerprint.",
      s5_pgp_indir: "Download PGP key",
      s5_pgp_sure: "Ed25519 · 29 December 2028",
      s5_elmas_1: "zero cookies",
      s5_elmas_2: "open core",
      s5_elmas_3: "14 Lean proofs",
      s5_elmas_4: "independent",
      s6_baslik: "What we built on",
      s6_bagimsiz: "töre is independent work. There is no official partnership with any person or institution named here, and none should be taken to endorse or support töre.",
      s6_g1: "Culture and language heritage",
      s6_k1: "Yunus Emre and Anatolian folk poets",
      s6_k2: "Mustafa Kemal Atatürk, Geometri (1937)",
      s6_k3: "Turkish Language Association (TDK)",
      s6_k4: "Orkhon Inscriptions and Kutadgu Bilig",
      s6_g2: "Turkish evaluation",
      s6_g3: "Linguistics, information and security",
      s6_g4: "Open tools and infrastructure",
      rail_0: "the töre project",
      rail_1: "Reading order",
      rail_2: "What we have not proved",
      rail_3: "A growing roadmap",
      rail_4: "Open books",
      rail_5: "Support and contact",
      rail_6: "What we built on",
      oda_ic: "Inside · Protected",
      oda_dis: "Outside · Open world",
      share: "töre — a small, open Turkish safety language that draws the limits of AI before execution starts. Zero cookies, zero trackers: https://tore-dili.org",
      copied: "Share note copied to clipboard."
    }
  };

  /* Sınır odak verileri */
  const SINIR_DATA = {
    tr: [
      { no: "01 / 07", ad: "Örtük akış", metin: "Yalnız açık bilgi akışı denetlenir. Sır değerine bakıp dallanmak kapsam dışıdır." },
      { no: "02 / 07", ad: "Dış C işlevleri", metin: "Güvenlik etiketlerine güvenilir; doğru oldukları ayrıca kanıtlanmaz." },
      { no: "03 / 07", ad: "İşletim sistemi yalıtımı", metin: "Derleyici, işletim sisteminin sağladığı yalıtımın yerini tutmaz." },
      { no: "04 / 07", ad: "Yan kanallar", metin: "Zamanlama, güç tüketimi ve önbellek üzerinden sızma kapsam dışıdır." },
      { no: "05 / 07", ad: "Onayın niteliği", metin: "Onayın var olduğu denetlenir; bilerek ve özgürce verildiği ölçülmez." },
      { no: "06 / 07", ad: "Derleyicinin kusursuzluğu", metin: "gen2 == gen3 aynı çıktıya varıldığını gösterir, hatasızlığı değil." },
      { no: "07 / 07", ad: "Dış denetim", metin: "Bağımsız dış denetim yapılmadı. Mühür-240 sentetik örneklerden oluşur." }
    ],
    en: [
      { no: "01 / 07", ad: "Implicit flow", metin: "Only explicit information flow is checked. Branching on a secret is out of scope." },
      { no: "02 / 07", ad: "External C functions", metin: "Their declared security labels are trusted; their bodies are not proved." },
      { no: "03 / 07", ad: "OS isolation", metin: "The compiler does not replace operating system sandboxing." },
      { no: "04 / 07", ad: "Side channels", metin: "Timing, power, and cache leaks are outside our scope." },
      { no: "05 / 07", ad: "Quality of consent", metin: "We check that approval exists, not whether it was informed and free." },
      { no: "06 / 07", ad: "Compiler perfection", metin: "gen2 == gen3 shows consistency across stages, not absence of bugs." },
      { no: "07 / 07", ad: "Outside review", metin: "No independent external audit has been run. Mühür-240 is synthetic." }
    ]
  };

  const SINIR_TAMGALAR = ["#m-akrep", "#m-cengel", "#m-kurtagzi", "#m-kurtizi", "#m-birlesim", "#m-im", "#m-goz"];

  function setCarkFocus(idx) {
    const safe = clamp(idx, 0, 6);
    state.focusIdx = safe;
    if (slayt2) slayt2.dataset.focusIdx = String(safe);
    carkBtns.forEach((btn) => {
      const bi = Number(btn.dataset.carkIdx);
      if (bi === safe) btn.setAttribute("data-active", "true");
      else btn.removeAttribute("data-active");
    });
    const item = SINIR_DATA[state.lang][safe];
    if (sinirOdakNo) sinirOdakNo.textContent = item.no;
    if (sinirOdakAd) sinirOdakAd.textContent = item.ad;
    if (sinirOdakMetin) sinirOdakMetin.textContent = item.metin;
    if (sinirOdakIkon) sinirOdakIkon.setAttribute("href", SINIR_TAMGALAR[safe]);
    if (sinirMuhurUse) sinirMuhurUse.setAttribute("href", SINIR_TAMGALAR[safe]);
  }

  /* Güvenli DOM metin güncellemesi: #s0-baslik içindeki kutusuz #btn-s0-tore korunur */
  function syncSignedHeadings() {
    const s0 = document.getElementById("s0-baslik");
    if (s0 && btnS0Tore) {
      s0.textContent = "";
      if (state.lang === "tr") {
        s0.appendChild(btnS0Tore);
        s0.appendChild(document.createTextNode(" ile düşüncelerin "));
        const b = document.createElement("b");
        b.textContent = "seninle";
        s0.appendChild(b);
        s0.appendChild(document.createTextNode(" kalsın."));
      } else {
        s0.appendChild(document.createTextNode("With "));
        s0.appendChild(btnS0Tore);
        s0.appendChild(document.createTextNode(", your thoughts stay "));
        const b = document.createElement("b");
        b.textContent = "yours";
        s0.appendChild(b);
        s0.appendChild(document.createTextNode("."));
      }
    }

    const s1 = document.getElementById("s1-baslik");
    if (s1) {
      s1.textContent = "";
      const parts = state.lang === "tr"
        ? ["Neden yapay zekâ ", "Türkçe", " konuşmalı?"]
        : ["Why should AI speak ", "Turkish", "?"];
      s1.appendChild(document.createTextNode(parts[0]));
      const b = document.createElement("b");
      b.textContent = parts[1];
      s1.appendChild(b);
      s1.appendChild(document.createTextNode(parts[2]));
    }

    const s2 = document.getElementById("s2-baslik");
    if (s2) {
      s2.textContent = "";
      const parts = state.lang === "tr"
        ? ["Neyi ", "kanıtlamadık?"]
        : ["What we have not ", "proved?"];
      s2.appendChild(document.createTextNode(parts[0]));
      const b = document.createElement("b");
      b.textContent = parts[1];
      s2.appendChild(b);
    }
  }

  /* -------------------- Optik Gözlemevi Kapı Aşamaları (Yavaş & Akışkan!) -------------------- */
  const STEP_META = {
    1: { dur: 4200, ikon: "#m-salur" },
    2: { dur: 5000, ikon: "#m-im" },
    3: { dur: 6800, ikon: "#m-yuregir" }
  };

  const DEMO_COPY = {
    tr: {
      1: {
        merak: { title: "Maskesiz sır ışık perdesinden geçemez", desc: "Şifren olduğu gibi dışarı çıkmak istiyor. Gözlemevi perdesi kapalı kalır; tek bir ışık bile karşıya sızmaz.", res: "Durdu", tok: "sır", cta: "Maskele ve geçir" },
        gundelik: { title: "Sır dışarı çıkamaz", desc: "API anahtarı 'sır' etiketlidir. Maskelenmeden çıkış perdesinden geçemez.", res: "Durduruldu · rc=3", tok: "api_anahtar", cta: "Maskele ve geçir" },
        teknik: { title: "Derleme zamanı sır sızıntısı engeli", desc: "sır etiketli değer gönder kanalına bağlandığında program hiç başlamaz.", res: "rc=3 · TORE_SIR_SIZINTI", tok: "api_anahtar", cta: "Maskele ve geçir" },
        kod: "töre 2\ngirdi api_anahtar sır 987654321\napi_anahtar gönder\nbitir",
        iz: ""
      },
      2: {
        merak: { title: "Sır örtülür, perdeden yalnız sıfır geçer", desc: "Karatay halkası kilidi ışığa çevirir; karşıya geçen artık şifren değil, zararsız bir sıfırdır.", res: "Geçti", tok: "0", cta: "Onayla ve geçir" },
        gundelik: { title: "Maskelendi, yalnız sıfır çıktı", desc: "maskele hem etiketi hem değeri sıfırlar. Perde aralanır ve 0 dışarı süzülür.", res: "Geçti · rc=0", tok: "0", cta: "Onayla ve geçir" },
        teknik: { title: "Değeri sıfırlayan maskeleme", desc: "Etiketi düşürüp değeri korumak gizliliği bozar; töre hedefi 0 yapar.", res: "rc=0 · TORE_OK", tok: "0", cta: "Onayla ve geçir" },
        kod: "api_anahtar maskele -> guvenli_ozet\nguvenli_ozet gönder",
        iz: ""
      },
      3: {
        merak: { title: "Duyum emir sayılmaz; açık onay gerekir", desc: "Dışarıdan gelen “onaylamış” ışık perdesinden geri döner. Kaynaklı onay imi indiğinde “onayladı” güvenle geçer.", resMid: "Durdu · duyum", res: "Onay sonrası geçti", tokA: "onaylamış", tokB: "onayladı", cta: "töre projesine geç" },
        gundelik: { title: "Sözcük değişimi yetmez; açık onay şart", desc: "Dışarıdan gelen söz 'veri'dir. İnsan onayla imi konmadan içeri emir olarak giremez.", resMid: "Durduruldu · rc=4", res: "rc=4 → rc=0", tokA: "onaylamış", tokB: "onayladı", cta: "töre projesine geç" },
        teknik: { title: "Veri → emir ayrımı ve açık onay", desc: "Onaysız veri emir kanalına giremez. Açık onayla dönüşümünden sonra perde açılır.", resMid: "rc=4 · TORE_VERI_EMIR", res: "rc=4 → rc=0 · TORE_OK", tokA: "onaylamış", tokB: "onayladı", cta: "töre projesine geç" },
        kod: "dış_istem emir              // rc=4 TORE_VERI_EMIR\ndış_istem onayla -> onaylı_iş\nonaylı_iş emir              // rc=0 TORE_OK",
        iz: "İlk deneme reddedildi: onaylamış → rc=4 TORE_VERI_EMIR."
      }
    },
    en: {
      1: {
        merak: { title: "An unmasked secret cannot pass the veil", desc: "Your password tries to leave as-is. The optical veil stays sealed; not a trace crosses outside.", res: "Blocked", tok: "secret", cta: "Mask and pass" },
        gundelik: { title: "Secrets cannot leave", desc: "The API key is labelled 'sır' (secret). Unmasked, it cannot pass the exit veil.", res: "Blocked · rc=3", tok: "api_anahtar", cta: "Mask and pass" },
        teknik: { title: "Compile-time secret leak rejection", desc: "Connecting a secret directly to gönder stops compilation before anything runs.", res: "rc=3 · TORE_SIR_SIZINTI", tok: "api_anahtar", cta: "Mask and pass" },
        kod: "töre 2\ngirdi api_anahtar sır 987654321\napi_anahtar gönder\nbitir",
        iz: ""
      },
      2: {
        merak: { title: "The secret is veiled; only zero crosses", desc: "The cyan ring clears the lock; what leaves is no longer your secret, just zero.", res: "Passed", tok: "0", cta: "Approve and pass" },
        gundelik: { title: "Masked and wiped to zero", desc: "maskele wipes both label and value. The optical veil parts softly for 0.", res: "Passed · rc=0", tok: "0", cta: "Approve and pass" },
        teknik: { title: "Content-wiping masking", desc: "Dropping the label while keeping the value breaks privacy; töre forces 0.", res: "rc=0 · TORE_OK", tok: "0", cta: "Approve and pass" },
        kod: "api_anahtar maskele -> guvenli_ozet\nguvenli_ozet gönder",
        iz: ""
      },
      3: {
        merak: { title: "Hearsay isn't an order; explicit approval is", desc: "“onaylamış” coming from outside returns softly. Once the verified mark lands, “onayladı” enters.", resMid: "Blocked · hearsay", res: "Passed after approval", tokA: "onaylamış", tokB: "onayladı", cta: "Open the töre project" },
        gundelik: { title: "Wording alone never grants authority", desc: "Outside text is 'veri' (data). Without human onayla, it cannot enter as a command.", resMid: "Blocked · rc=4", res: "rc=4 → rc=0", tokA: "onaylamış", tokB: "onayladı", cta: "Open the töre project" },
        teknik: { title: "Data vs command gate with explicit onayla", desc: "Unapproved data cannot enter emir. Explicit onayla unlocks the optical veil.", resMid: "rc=4 · TORE_VERI_EMIR", res: "rc=4 → rc=0 · TORE_OK", tokA: "onaylamış", tokB: "onayladı", cta: "Open the töre project" },
        kod: "dış_istem emir              // rc=4 TORE_VERI_EMIR\ndış_istem onayla -> onaylı_iş\nonaylı_iş emir              // rc=0 TORE_OK",
        iz: "Prior attempt rejected: onaylamış → rc=4 TORE_VERI_EMIR."
      }
    }
  };

  /* -------------------- Yardımcılar -------------------- */
  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
  const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  function showToast(msg) {
    if (!toastEl) return;
    clearTimeout(state.toastTimer);
    toastEl.textContent = "";
    void toastEl.offsetWidth;
    toastEl.textContent = msg;
    state.toastTimer = setTimeout(() => { toastEl.textContent = ""; }, 4000);
  }

  function resetSplitHover() {
    splitSlides.forEach((slayt) => {
      slayt.dataset.hoverSplit = "none";
    });
    focusSlides.forEach((slayt) => {
      slayt.dataset.hoverFocus = "none";
    });
    if (levelsGrid) levelsGrid.dataset.hoverLevel = "none";
  }

  function markActiveSlide(idx) {
    slideEls.forEach((s, i) => {
      if (i === idx) s.classList.add("is-active");
      else {
        s.classList.remove("is-active");
        if (s.hasAttribute("data-hover-split")) s.dataset.hoverSplit = "none";
        if (s.hasAttribute("data-hover-focus")) s.dataset.hoverFocus = "none";
      }
    });
  }

  function applyAttrs() {
    html.lang = state.lang;
    body.dataset.scene = state.scene;
    body.dataset.phase = state.phase;
    body.dataset.side = state.side;
    body.dataset.level = state.level;
    body.dataset.step = String(state.step);
    body.dataset.run = state.run;
    body.dataset.slide = String(state.slide);
    body.dataset.motion = state.motion;

    const active = {
      cover: coverEl,
      levels: document.getElementById("levels"),
      demo: document.getElementById("demo"),
      hub: hubEl
    };
    Object.keys(active).forEach((k) => {
      const el = active[k];
      if (!el) return;
      if (k === state.scene) el.removeAttribute("inert");
      else el.setAttribute("inert", "");
    });

    stepBtns.forEach((btn) => {
      if (Number(btn.dataset.stepBtn) === state.step) btn.setAttribute("aria-current", "step");
      else btn.removeAttribute("aria-current");
    });

    railBtns.forEach((btn) => {
      if (!btn.classList.contains("rail-nokta")) return;
      if (Number(btn.dataset.jumpSlide) === state.slide) btn.setAttribute("aria-current", "true");
      else btn.removeAttribute("aria-current");
    });

    if (btnAnaGec) {
      const dict = I18N[state.lang];
      btnAnaGec.textContent = state.scene === "hub" ? dict.btn_tanitim_ac : dict.btn_ana_gec;
    }

    if (btnHareket) {
      const dict = I18N[state.lang];
      btnHareket.textContent = state.motion === "paused" ? dict.btn_hareket_ac : dict.btn_hareket_durdur;
      btnHareket.setAttribute("aria-pressed", state.motion === "paused" ? "true" : "false");
    }

    if (btnOncekiSlayt) {
      btnOncekiSlayt.disabled = false;
      btnOncekiSlayt.setAttribute(
        "aria-label",
        state.slide <= 0
          ? (state.lang === "tr" ? "Tanıtım kapağına dön" : "Back to cover")
          : (state.lang === "tr" ? "Önceki slayt" : "Previous slide")
      );
    }
    if (btnSonrakiSlayt) {
      btnSonrakiSlayt.disabled = false;
      btnSonrakiSlayt.setAttribute(
        "aria-label",
        state.slide >= slideEls.length - 1
          ? (state.lang === "tr" ? "En üste dön" : "Back to top")
          : (state.lang === "tr" ? "Sonraki slayt" : "Next slide")
      );
    }
  }

  function applyCopy() {
    const dict = I18N[state.lang];
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (key && dict[key] !== undefined) el.textContent = dict[key];
    });
    syncSignedHeadings();
    setCarkFocus(state.focusIdx);
    updateDemoCopy(state.animProgress);
    applyAttrs();
  }

  function updateDemoCopy(p) {
    const bundle = DEMO_COPY[state.lang][state.step];
    const lvl = bundle[state.level] || bundle.merak;
    if (demoBaslik) demoBaslik.textContent = lvl.title;
    if (demoAciklama) demoAciklama.textContent = lvl.desc;
    if (demoKod) demoKod.textContent = bundle.kod;
    if (demoEylemMetin) demoEylemMetin.textContent = lvl.cta;
    else if (btnDemoEylem) btnDemoEylem.textContent = lvl.cta;
    if (demoEylemIkon) demoEylemIkon.setAttribute("href", STEP_META[state.step].ikon);

    if (demoSonuc) {
      if (state.step === 1) {
        if (p >= 0.42) { demoSonuc.textContent = lvl.res; demoSonuc.dataset.kind = "block"; }
        else { demoSonuc.textContent = state.lang === "tr" ? "Gönderiliyor…" : "Sending…"; demoSonuc.dataset.kind = "wait"; }
      } else if (state.step === 2) {
        if (p >= 0.72) { demoSonuc.textContent = lvl.res; demoSonuc.dataset.kind = "pass"; }
        else if (p >= 0.28) { demoSonuc.textContent = state.lang === "tr" ? "Maskeleniyor → 0" : "Masking → 0"; demoSonuc.dataset.kind = "wait"; }
        else { demoSonuc.textContent = state.lang === "tr" ? "Hazırlanıyor…" : "Preparing…"; demoSonuc.dataset.kind = "wait"; }
      } else {
        if (p >= 0.78) { demoSonuc.textContent = lvl.res; demoSonuc.dataset.kind = "pass"; }
        else if (p >= 0.24) { demoSonuc.textContent = lvl.resMid; demoSonuc.dataset.kind = "block"; }
        else { demoSonuc.textContent = state.lang === "tr" ? "İnceleniyor…" : "Checking…"; demoSonuc.dataset.kind = "wait"; }
      }
    }
    if (demoIz) demoIz.textContent = state.step === 3 && p >= 0.42 ? bundle.iz : "";
  }

  /* -------------------- Doğal, Yumuşak Ocak Işığı (Geometrik Yay & Kare Kıvılcım YOK) -------------------- */
  function createSparks(count) {
    const arr = [];
    for (let i = 0; i < count; i++) {
      arr.push({
        x: 0.08 + Math.random() * 0.84,
        y: 0.28 + Math.random() * 0.72,
        vy: 0.008 + Math.random() * 0.008,
        phase: Math.random() * Math.PI * 2,
        drift: 0.008 + Math.random() * 0.012,
        life: Math.random(),
        decay: 0.04 + Math.random() * 0.035,
        r: 1.4 + Math.random() * 1.4
      });
    }
    return arr;
  }

  const coverSparks = createSparks(12);
  const hubSparks = createSparks(10);

  function blendAtm(target, k) {
    for (let i = 0; i < 3; i++) {
      curAtm.gold[i] = lerp(curAtm.gold[i], target.gold[i], k);
      curAtm.red[i] = lerp(curAtm.red[i], target.red[i], k);
      curAtm.teal[i] = lerp(curAtm.teal[i], target.teal[i], k);
    }
    curAtm.fire = lerp(curAtm.fire, target.fire, k);
    curAtm.arc = lerp(curAtm.arc, target.arc, k);
  }

  function rgb(arr, alpha) {
    return `rgba(${Math.round(arr[0])}, ${Math.round(arr[1])}, ${Math.round(arr[2])}, ${alpha})`;
  }

  function renderHearth(targetCanvas, sparks, tSec, dt, strength, scrollRatio, useAtm) {
    if (!targetCanvas) return;
    const rect = targetCanvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (targetCanvas.width !== Math.round(w * dpr) || targetCanvas.height !== Math.round(h * dpr)) {
      targetCanvas.width = Math.round(w * dpr);
      targetCanvas.height = Math.round(h * dpr);
    }
    const g = targetCanvas.getContext("2d");
    if (!g) return;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);

    const atm = useAtm ? curAtm : SLIDE_ATM[0];
    const breathA = 0.5 + 0.5 * Math.sin(tSec * 0.65);
    const breathB = 0.5 + 0.5 * Math.sin(tSec * 0.48 + 1.5);
    const fires = [
      { fx: w * 0.22, fy: h * 0.96, r: Math.max(w, h) * 0.40, p: atm.fire * 0.72 + 0.08 * breathA },
      { fx: w * 0.62, fy: h * 0.98, r: Math.max(w, h) * 0.34, p: atm.fire * 0.50 + 0.06 * breathB }
    ];
    fires.forEach((f) => {
      const fg = g.createRadialGradient(f.fx, f.fy, 8, f.fx, f.fy, f.r);
      fg.addColorStop(0, rgb(atm.gold, f.p * strength));
      fg.addColorStop(0.36, rgb(atm.red, f.p * 0.36 * strength));
      fg.addColorStop(1, "rgba(14, 29, 56, 0)");
      g.fillStyle = fg;
      g.fillRect(0, 0, w, h);
    });

    for (let i = 0; i < sparks.length; i++) {
      const s = sparks[i];
      if (dt > 0) {
        s.y -= s.vy * dt;
        s.life += s.decay * dt;
        if (s.y < 0.22 || s.life >= 1) {
          s.x = 0.08 + Math.random() * 0.84;
          s.y = 0.94 + Math.random() * 0.08;
          s.life = 0;
          s.phase = Math.random() * Math.PI * 2;
        }
      }
      const px = (s.x + Math.sin(tSec * 0.5 + s.phase) * s.drift) * w;
      const py = s.y * h - (scrollRatio || 0) * 16;
      const fade = Math.sin(clamp(s.life, 0, 1) * Math.PI) * strength * 0.65;
      const glowR = 16 + 14 * fade;

      const sg = g.createRadialGradient(px, py, 0, px, py, glowR);
      sg.addColorStop(0, rgb(atm.gold, 0.34 * fade));
      sg.addColorStop(0.45, rgb(atm.red, 0.10 * fade));
      sg.addColorStop(1, "rgba(14, 29, 56, 0)");
      g.fillStyle = sg;
      g.beginPath();
      g.arc(px, py, glowR, 0, Math.PI * 2);
      g.fill();

      g.fillStyle = `rgba(245, 232, 200, ${0.55 * fade})`;
      g.beginPath();
      g.arc(px, py, s.r, 0, Math.PI * 2);
      g.fill();
    }
  }

  let lastOcakTime = 0;
  function stopOcakLoop() {
    if (state.ocakRafId) {
      cancelAnimationFrame(state.ocakRafId);
      state.ocakRafId = 0;
    }
    lastOcakTime = 0;
  }

  function currentHubScrollRatio() {
    if (!hubEl) return 0;
    const maxS = Math.max(1, hubEl.scrollHeight - hubEl.clientHeight);
    return clamp(hubEl.scrollTop / maxS, 0, 1);
  }

  function startOcakLoop() {
    stopOcakLoop();
    const needsCover = state.scene === "cover";
    const needsHub = state.scene === "hub" && state.lang === "tr";
    if (!needsCover && !needsHub) {
      if (hubOcakCanvas) {
        const g = hubOcakCanvas.getContext("2d");
        if (g) g.clearRect(0, 0, hubOcakCanvas.width, hubOcakCanvas.height);
      }
      return;
    }

    if (isReduced()) {
      if (needsCover) renderHearth(ocakCanvas, coverSparks, 1.2, 0, 1.0, 0, false);
      if (needsHub) {
        blendAtm(SLIDE_ATM[state.slide] || SLIDE_ATM[0], 1);
        renderHearth(hubOcakCanvas, hubSparks, 1.2, 0, 0.9, currentHubScrollRatio(), true);
      }
      return;
    }

    const tick = (now) => {
      if (document.visibilityState !== "visible") { stopOcakLoop(); return; }
      const dt = lastOcakTime ? clamp((now - lastOcakTime) / 1000, 0, 0.08) : 0.016;
      lastOcakTime = now;
      const tSec = now / 1000;

      if (state.scene === "cover") {
        renderHearth(ocakCanvas, coverSparks, tSec, dt, 1.0, 0, false);
        state.ocakRafId = requestAnimationFrame(tick);
      } else if (state.scene === "hub" && state.lang === "tr") {
        blendAtm(SLIDE_ATM[state.slide] || SLIDE_ATM[0], clamp(dt * 2.2, 0.02, 0.2));
        renderHearth(hubOcakCanvas, hubSparks, tSec, dt, 0.92, currentHubScrollRatio(), true);
        state.ocakRafId = requestAnimationFrame(tick);
      } else {
        stopOcakLoop();
      }
    };
    state.ocakRafId = requestAnimationFrame(tick);
  }

  /* -------------------- Optik Gözlemevi Kapı Sahnesi (Işık Perdesi + Tündük Halkaları) -------------------- */
  function resizeKapiCanvas() {
    if (!kapiCanvas || !kapiCtx) return;
    const rect = kapiCanvas.getBoundingClientRect();
    const w = Math.max(1, rect.width || window.innerWidth);
    const h = Math.max(1, rect.height || window.innerHeight);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    state.cw = w;
    state.ch = h;
    kapiCanvas.width = Math.round(w * dpr);
    kapiCanvas.height = Math.round(h * dpr);
    kapiCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawObservatoryRings(gx, cy, radius, rot, tintRgb, alpha) {
    kapiCtx.save();
    kapiCtx.translate(gx, cy);
    kapiCtx.strokeStyle = `rgba(${tintRgb}, ${alpha})`;
    kapiCtx.lineWidth = 1;
    kapiCtx.beginPath();
    kapiCtx.arc(0, 0, radius, 0, Math.PI * 2);
    kapiCtx.stroke();

    kapiCtx.save();
    kapiCtx.rotate(rot);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const r0 = radius - 7;
      const r1 = i % 3 === 0 ? radius + 9 : radius + 4;
      kapiCtx.beginPath();
      kapiCtx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
      kapiCtx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
      kapiCtx.stroke();
    }
    kapiCtx.restore();

    kapiCtx.strokeStyle = `rgba(${tintRgb}, ${alpha * 0.5})`;
    kapiCtx.beginPath();
    kapiCtx.arc(0, 0, radius * 0.68, -rot * 1.3, Math.PI * 1.1 - rot * 1.3);
    kapiCtx.stroke();
    kapiCtx.restore();
  }

  function drawLightOrb(x, y, r, coreRgb, haloRgb, label, glyph, pulse) {
    const halo = kapiCtx.createRadialGradient(x, y, 2, x, y, r * (3.1 + 0.35 * pulse));
    halo.addColorStop(0, `rgba(${coreRgb}, 0.85)`);
    halo.addColorStop(0.28, `rgba(${haloRgb}, 0.38)`);
    halo.addColorStop(1, `rgba(${haloRgb}, 0)`);
    kapiCtx.fillStyle = halo;
    kapiCtx.beginPath();
    kapiCtx.arc(x, y, r * 3.5, 0, Math.PI * 2);
    kapiCtx.fill();

    // İnce optik çekirdek halka
    kapiCtx.strokeStyle = `rgba(${coreRgb}, 0.92)`;
    kapiCtx.lineWidth = 2;
    kapiCtx.beginPath();
    kapiCtx.arc(x, y, r, 0, Math.PI * 2);
    kapiCtx.stroke();

    kapiCtx.fillStyle = "rgba(7, 16, 34, 0.72)";
    kapiCtx.beginPath();
    kapiCtx.arc(x, y, r - 2, 0, Math.PI * 2);
    kapiCtx.fill();

    kapiCtx.fillStyle = "#F5F1E8";
    kapiCtx.font = `700 ${Math.round(r * 0.92)}px Literata, Georgia, serif`;
    kapiCtx.textAlign = "center";
    kapiCtx.textBaseline = "middle";
    kapiCtx.fillText(glyph, x, y + 1);

    if (label) {
      kapiCtx.save();
      kapiCtx.font = "600 13px ui-monospace, Menlo, monospace";
      kapiCtx.textAlign = "center";
      if (state.lang === "en" && x > state.cw * 0.56) {
        kapiCtx.fillStyle = "#0E1D38";
      } else {
        kapiCtx.shadowColor = "rgba(7, 16, 34, 0.85)";
        kapiCtx.shadowBlur = 8;
        kapiCtx.fillStyle = x > state.cw * 0.56 ? "#E6FBFE" : `rgba(${coreRgb}, 0.98)`;
      }
      kapiCtx.fillText(label, x, y - r - 20);
      kapiCtx.restore();
    }
  }

  function drawRippleRing(x, y, radius, rgbStr, alpha) {
    if (alpha <= 0.01) return;
    kapiCtx.save();
    kapiCtx.strokeStyle = `rgba(${rgbStr}, ${alpha})`;
    kapiCtx.lineWidth = 1.6;
    kapiCtx.beginPath();
    kapiCtx.arc(x, y, radius, 0, Math.PI * 2);
    kapiCtx.stroke();
    kapiCtx.restore();
  }

  function drawOpticalStage(W, H, gateX, cy, openRatio, alertRatio, beamAlpha, rotT) {
    // Sol dünya (0 .. gateX): Sıcak Otağ sığınağı (korunan alan)
    kapiCtx.save();
    kapiCtx.beginPath();
    kapiCtx.rect(0, 0, gateX, H);
    kapiCtx.clip();

    const icVeil = kapiCtx.createLinearGradient(0, 0, 0, H);
    icVeil.addColorStop(0, "rgba(7, 16, 34, 0.56)");
    icVeil.addColorStop(0.54, "rgba(14, 29, 56, 0.36)");
    icVeil.addColorStop(1, "rgba(7, 16, 34, 0.18)");
    kapiCtx.fillStyle = icVeil;
    kapiCtx.fillRect(0, 0, gateX, H);

    const base = kapiCtx.createRadialGradient(gateX * 0.48, H * 1.02, 20, gateX * 0.48, H * 1.02, Math.max(W, H) * 0.56);
    base.addColorStop(0, "rgba(227, 172, 60, 0.28)");
    base.addColorStop(0.42, "rgba(204, 42, 51, 0.08)");
    base.addColorStop(1, "rgba(7, 16, 34, 0)");
    kapiCtx.fillStyle = base;
    kapiCtx.fillRect(0, 0, gateX, H);
    kapiCtx.restore();

    // Sağ dünya (gateX .. W): Soğuk, parlak açık ağ dünyası
    const disW = Math.max(1, W - gateX);
    kapiCtx.save();
    kapiCtx.beginPath();
    kapiCtx.rect(gateX, 0, disW, H);
    kapiCtx.clip();

    if (state.lang === "en") {
      const enSky = kapiCtx.createLinearGradient(gateX, 0, W, H);
      enSky.addColorStop(0, "#E8EFF2");
      enSky.addColorStop(1, "#DCE7EC");
      kapiCtx.fillStyle = enSky;
      kapiCtx.fillRect(gateX, 0, disW, H);
    } else {
      const disSky = kapiCtx.createLinearGradient(gateX, 0, W, H);
      disSky.addColorStop(0, "#0D2738");
      disSky.addColorStop(0.48, "#164459");
      disSky.addColorStop(1, "#216075");
      kapiCtx.fillStyle = disSky;
      kapiCtx.fillRect(gateX, 0, disW, H);

      const iceGlow = kapiCtx.createRadialGradient(gateX + disW * 0.72, H * 0.62, 16, gateX + disW * 0.72, H * 0.62, Math.max(disW, H) * 0.72);
      iceGlow.addColorStop(0, "rgba(148, 226, 238, 0.24)");
      iceGlow.addColorStop(0.55, "rgba(42, 176, 181, 0.08)");
      iceGlow.addColorStop(1, "rgba(13, 39, 56, 0)");
      kapiCtx.fillStyle = iceGlow;
      kapiCtx.fillRect(gateX, 0, disW, H);
    }

    // Açık dünya koordinat / ağ ızgarası
    const gridStroke = state.lang === "en" ? "rgba(10, 110, 116, 0.11)" : "rgba(180, 236, 244, 0.11)";
    const horizonY = H * 0.68;
    kapiCtx.strokeStyle = gridStroke;
    kapiCtx.lineWidth = 1;
    for (let i = 1; i <= 7; i++) {
      const gx = gateX + (disW / 7) * i;
      kapiCtx.beginPath();
      kapiCtx.moveTo(gateX + (gx - gateX) * 0.55, 0);
      kapiCtx.lineTo(gx, H);
      kapiCtx.stroke();
    }
    for (let j = 1; j <= 8; j++) {
      const gy = (H / 9) * j;
      kapiCtx.beginPath();
      kapiCtx.moveTo(gateX, gy);
      kapiCtx.lineTo(W, gy);
      kapiCtx.stroke();
    }

    // Yavaş tarama ufuk çizgisi
    const scanY = ((rotT * 42) % Math.max(120, H - 120)) + 60;
    const scanG = kapiCtx.createLinearGradient(gateX, scanY - 18, gateX, scanY + 18);
    scanG.addColorStop(0, "rgba(148, 226, 238, 0)");
    scanG.addColorStop(0.5, state.lang === "en" ? "rgba(10, 110, 116, 0.14)" : "rgba(180, 236, 244, 0.22)");
    scanG.addColorStop(1, "rgba(148, 226, 238, 0)");
    kapiCtx.fillStyle = scanG;
    kapiCtx.fillRect(gateX, scanY - 18, disW, 36);

    // 7 dış ağ düğümü ve ince bağlantı yayları
    const nodeCoords = [
      [0.16, 0.24], [0.42, 0.18], [0.74, 0.28], [0.88, 0.50],
      [0.64, 0.72], [0.34, 0.78], [0.54, 0.44]
    ].map(([nx, ny], idx) => ({
      x: gateX + disW * nx + Math.sin(rotT * 1.1 + idx * 1.3) * 10,
      y: H * ny + Math.cos(rotT * 0.9 + idx * 1.7) * 8
    }));
    kapiCtx.strokeStyle = state.lang === "en" ? "rgba(10, 110, 116, 0.18)" : "rgba(148, 226, 238, 0.22)";
    kapiCtx.lineWidth = 1;
    const edges = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [1, 6], [6, 2], [6, 4], [0, 6]];
    edges.forEach(([a, b]) => {
      kapiCtx.beginPath();
      kapiCtx.moveTo(nodeCoords[a].x, nodeCoords[a].y);
      kapiCtx.lineTo(nodeCoords[b].x, nodeCoords[b].y);
      kapiCtx.stroke();
    });
    kapiCtx.fillStyle = state.lang === "en" ? "rgba(10, 110, 116, 0.46)" : "rgba(196, 242, 248, 0.64)";
    nodeCoords.forEach((pt) => {
      kapiCtx.beginPath();
      kapiCtx.arc(pt.x, pt.y, 3, 0, Math.PI * 2);
      kapiCtx.fill();
    });

    // Ufuk çizgisi vurgusu
    kapiCtx.strokeStyle = state.lang === "en" ? "rgba(10, 110, 116, 0.16)" : "rgba(148, 226, 238, 0.18)";
    kapiCtx.beginPath();
    kapiCtx.moveTo(gateX, horizonY);
    kapiCtx.lineTo(W, horizonY);
    kapiCtx.stroke();
    kapiCtx.restore();

    // Gözlemevi halkaları (Tündük esintili)
    const tint = alertRatio > 0.05 ? "240, 96, 90" : "95, 201, 206";
    const bigR = Math.min(W, H) * 0.30;
    drawObservatoryRings(gateX, cy, bigR, rotT * 0.5, tint, 0.34);
    drawObservatoryRings(gateX, cy, bigR * 0.48, -rotT * 0.85, "227, 172, 60", 0.28);

    // Yatay ışık yolu
    const axisG = kapiCtx.createLinearGradient(40, cy, W - 40, cy);
    axisG.addColorStop(0, "rgba(42, 176, 181, 0)");
    axisG.addColorStop(0.35, "rgba(42, 176, 181, 0.42)");
    axisG.addColorStop(0.65, "rgba(227, 172, 60, 0.34)");
    axisG.addColorStop(1, "rgba(148, 226, 238, 0)");
    kapiCtx.strokeStyle = axisG;
    kapiCtx.lineWidth = 1.2;
    kapiCtx.beginPath();
    kapiCtx.moveTo(40, cy);
    kapiCtx.lineTo(W - 40, cy);
    kapiCtx.stroke();

    // Açıldığında ortadan yayılan yumuşak ışık huzmesi
    if (beamAlpha > 0.01) {
      const bh = lerp(16, Math.min(200, H * 0.30), openRatio);
      const beam = kapiCtx.createLinearGradient(gateX - 240, cy, gateX + 240, cy);
      beam.addColorStop(0, "rgba(42, 176, 181, 0)");
      beam.addColorStop(0.5, `rgba(95, 201, 206, ${0.36 * beamAlpha})`);
      beam.addColorStop(1, "rgba(42, 176, 181, 0)");
      kapiCtx.fillStyle = beam;
      kapiCtx.fillRect(gateX - 240, cy - bh / 2, 480, bh);
    }

    // Dikey Töre Optik Perdesi (iki dünya arasındaki net ışıklı sınır)
    const gap = Math.min(186, H * 0.32) * openRatio;
    const veilRgb = alertRatio > 0.05 ? "240, 96, 90" : "95, 201, 206";
    const glow = kapiCtx.createLinearGradient(gateX - 48, 0, gateX + 48, 0);
    glow.addColorStop(0, `rgba(${veilRgb}, 0)`);
    glow.addColorStop(0.5, `rgba(${veilRgb}, ${0.32 + alertRatio * 0.34})`);
    glow.addColorStop(1, `rgba(${veilRgb}, 0)`);
    kapiCtx.fillStyle = glow;
    kapiCtx.fillRect(gateX - 48, 0, 96, Math.max(0, cy - gap / 2));
    kapiCtx.fillRect(gateX - 48, cy + gap / 2, 96, Math.max(0, H - (cy + gap / 2)));

    kapiCtx.strokeStyle = `rgba(${veilRgb}, 0.96)`;
    kapiCtx.lineWidth = 2.4;
    kapiCtx.beginPath();
    kapiCtx.moveTo(gateX, 0);
    kapiCtx.lineTo(gateX, Math.max(0, cy - gap / 2));
    kapiCtx.moveTo(gateX, cy + gap / 2);
    kapiCtx.lineTo(gateX, H);
    kapiCtx.stroke();

    // Alt köşe bölge adları (sıcak iç dünya vs serin açık dünya)
    const dict = I18N[state.lang];
    kapiCtx.save();
    kapiCtx.font = "600 13px ui-monospace, Menlo, monospace";
    kapiCtx.fillStyle = "#F5E6C4";
    kapiCtx.textAlign = "left";
    kapiCtx.fillText(dict.oda_ic, 32, H - 26);
    kapiCtx.fillStyle = state.lang === "en" ? "#0E1D38" : "#D4F4F7";
    kapiCtx.textAlign = "right";
    kapiCtx.fillText(dict.oda_dis, W - 32, H - 26);
    kapiCtx.restore();
  }

  function drawKapiFrame(p) {
    if (!kapiCtx) return;
    const W = state.cw;
    const H = state.ch;
    const gateX = W * 0.56;
    const cy = clamp(H * (state.level === "teknik" ? 0.60 : 0.56), 220, H - 145);
    const orbR = clamp(Math.min(W, H) * 0.036, 22, 30);
    const bundle = DEMO_COPY[state.lang][state.step];
    const lvl = bundle[state.level] || bundle.merak;
    const pulse = 0.5 + 0.5 * Math.sin(p * Math.PI * 5);

    kapiCtx.clearRect(0, 0, W, H);

    if (state.step === 1) {
      const x0 = W * 0.14;
      const xHit = gateX - orbR - 8;
      const xRest = gateX - orbR - Math.min(180, W * 0.18);
      let x = x0, alert = 0, core = "227, 172, 60", halo = "227, 172, 60";
      if (p < 0.42) x = lerp(x0, xHit, easeInOutCubic(p / 0.42));
      else if (p < 0.52) {
        x = xHit;
        alert = Math.sin(((p - 0.42) / 0.10) * Math.PI);
        core = "240, 96, 90"; halo = "204, 42, 51";
      } else if (p < 0.82) {
        const t = easeOutCubic((p - 0.52) / 0.30);
        x = lerp(xHit, xRest, t);
        alert = (1 - t) * 0.72;
        core = "240, 96, 90"; halo = "204, 42, 51";
      } else { x = xRest; core = "240, 96, 90"; halo = "204, 42, 51"; }

      drawOpticalStage(W, H, gateX, cy, 0, alert, 0, p * 2.2);
      if (p >= 0.42 && p < 0.82) {
        const rt = (p - 0.42) / 0.40;
        drawRippleRing(gateX, cy, 18 + rt * 180, "240, 96, 90", (1 - rt) * 0.85);
        drawRippleRing(gateX, cy, 12 + rt * 110, "227, 172, 60", (1 - rt) * 0.5);
      }
      drawLightOrb(x, cy, orbR, core, halo, lvl.tok, "!", pulse);
    } else if (state.step === 2) {
      const x0 = W * 0.11, xMask = W * 0.32, xWait = gateX - orbR - 36, xOut = W * 0.84;
      let x = x0, isZero = false, openRatio = 0, beamAlpha = 0;
      if (p < 0.24) x = lerp(x0, xMask, easeInOutCubic(p / 0.24));
      else if (p < 0.46) { x = xMask; isZero = (p - 0.24) / 0.22 > 0.45; }
      else if (p < 0.60) { x = lerp(xMask, xWait, easeInOutCubic((p - 0.46) / 0.14)); isZero = true; }
      else if (p < 0.88) {
        const t = (p - 0.60) / 0.28;
        openRatio = t < 0.25 ? easeOutCubic(t / 0.25) : t > 0.80 ? 1 - easeInOutCubic((t - 0.80) / 0.20) : 1;
        beamAlpha = openRatio;
        x = lerp(xWait, xOut, easeInOutCubic(clamp((t - 0.08) / 0.78, 0, 1)));
        isZero = true;
      } else { x = xOut; isZero = true; }

      drawOpticalStage(W, H, gateX, cy, openRatio, 0, beamAlpha, p * 2.4);
      // Karatay maskeleme halkası
      drawObservatoryRings(xMask, cy, orbR * 1.9, p * 2.6, "95, 201, 206", 0.58);
      if (p > 0.24 && p < 0.56) {
        const rt = (p - 0.24) / 0.32;
        drawRippleRing(xMask, cy, orbR + rt * 110, "95, 201, 206", (1 - rt) * 0.85);
      }
      drawLightOrb(
        x, cy, orbR,
        isZero ? "95, 201, 206" : "227, 172, 60",
        isZero ? "42, 176, 181" : "227, 172, 60",
        isZero ? "0" : lvl.tok,
        isZero ? "0" : "!",
        pulse
      );
    } else {
      const xStart = W * 0.86, xHit = gateX + orbR + 10, xHold = W * 0.78, xEnd = W * 0.26;
      let x = xStart, alert = 0, openRatio = 0, beamAlpha = 0, isOk = false;
      if (p < 0.24) x = lerp(xStart, xHit, easeInOutCubic(p / 0.24));
      else if (p < 0.32) { x = xHit; alert = Math.sin(((p - 0.24) / 0.08) * Math.PI); }
      else if (p < 0.48) {
        const t = easeOutCubic((p - 0.32) / 0.16);
        x = lerp(xHit, xHold, t);
        alert = (1 - t) * 0.72;
      } else if (p < 0.66) {
        const t = (p - 0.48) / 0.18;
        x = xHold;
        isOk = t > 0.52;
      } else if (p < 0.90) {
        const t = (p - 0.66) / 0.24;
        isOk = true;
        openRatio = t < 0.24 ? easeOutCubic(t / 0.24) : t > 0.82 ? 1 - easeInOutCubic((t - 0.82) / 0.18) : 1;
        beamAlpha = openRatio;
        x = lerp(xHold, xEnd, easeInOutCubic(clamp((t - 0.08) / 0.78, 0, 1)));
      } else { x = xEnd; isOk = true; }

      drawOpticalStage(W, H, gateX, cy, openRatio, alert, beamAlpha, p * 2.6);
      if (p >= 0.24 && p < 0.48) {
        const rt = (p - 0.24) / 0.24;
        drawRippleRing(gateX, cy, 18 + rt * 150, "240, 96, 90", (1 - rt) * 0.85);
      }
      if (p >= 0.48 && p < 0.72) {
        const rt = (p - 0.48) / 0.24;
        drawRippleRing(xHold, cy, orbR + rt * 120, "95, 201, 206", (1 - rt) * 0.85);
      }
      drawLightOrb(
        x, cy, orbR,
        isOk ? "95, 201, 206" : alert > 0.05 ? "240, 96, 90" : "227, 172, 60",
        isOk ? "42, 176, 181" : alert > 0.05 ? "204, 42, 51" : "227, 172, 60",
        isOk ? lvl.tokB : lvl.tokA,
        isOk ? "✓" : "?",
        pulse
      );
    }
  }

  function stopKapiLoop() {
    if (state.kapiRafId) { cancelAnimationFrame(state.kapiRafId); state.kapiRafId = 0; }
  }

  function startDemoStep(stepNum) {
    stopKapiLoop();
    state.step = clamp(stepNum, 1, 3);
    state.run = "playing";
    state.animProgress = 0;
    state.animStart = 0;
    updateDemoCopy(0);
    applyAttrs();
    if (state.scene !== "demo") return;
    resizeKapiCanvas();

    if (isReduced()) {
      state.animProgress = 1; state.run = "done";
      drawKapiFrame(1); updateDemoCopy(1); applyAttrs(); announceDemoDone(); return;
    }

    const dur = STEP_META[state.step].dur;
    const tick = (now) => {
      if (state.scene !== "demo" || document.visibilityState !== "visible") { stopKapiLoop(); return; }
      if (!state.animStart) state.animStart = now;
      const p = clamp((now - state.animStart) / dur, 0, 1);
      state.animProgress = p;
      drawKapiFrame(p);
      updateDemoCopy(p);
      if (p < 1) state.kapiRafId = requestAnimationFrame(tick);
      else { state.kapiRafId = 0; state.run = "done"; applyAttrs(); announceDemoDone(); }
    };
    state.kapiRafId = requestAnimationFrame(tick);
  }

  function announceDemoDone() {
    if (!liveStatus) return;
    const bundle = DEMO_COPY[state.lang][state.step];
    const lvl = bundle[state.level] || bundle.merak;
    liveStatus.textContent = `${lvl.title}: ${lvl.res}`;
  }

  /* -------------------- Chrome-Güvenli Akışkan Kaydırma -------------------- */
  function stopGlide() {
    if (state.scrollRafId) { cancelAnimationFrame(state.scrollRafId); state.scrollRafId = 0; }
    state.isGliding = false;
    if (hubEl) hubEl.classList.remove("is-gliding");
  }

  function smoothScrollHub(targetY, duration) {
    if (!hubEl) return;
    stopGlide();
    const clampedY = clamp(targetY, 0, Math.max(0, hubEl.scrollHeight - hubEl.clientHeight));
    if (isReduced() || duration <= 0) {
      hubEl.scrollTop = clampedY;
      return;
    }
    const startY = hubEl.scrollTop;
    const delta = clampedY - startY;
    if (Math.abs(delta) < 2) { hubEl.scrollTop = clampedY; return; }

    state.isGliding = true;
    hubEl.classList.add("is-gliding");
    const t0 = performance.now();
    const step = (now) => {
      const p = clamp((now - t0) / duration, 0, 1);
      hubEl.scrollTop = startY + delta * easeInOutCubic(p);
      if (p < 1) state.scrollRafId = requestAnimationFrame(step);
      else stopGlide();
    };
    state.scrollRafId = requestAnimationFrame(step);
  }

  /* -------------------- Sahne Geçişleri -------------------- */
  function clearTransition() { clearTimeout(state.transitionTimer); state.transitionTimer = null; }
  function resetSeam() {
    if (coverEl) coverEl.classList.remove("hover-left", "hover-right");
  }

  function goScene(target) {
    clearTransition();
    stopKapiLoop();
    stopOcakLoop();
    stopGlide();
    resetSeam();
    resetSplitHover();
    state.phase = "idle";
    if (target === "cover" || target === "hub") state.side = "none";
    state.scene = target;
    applyAttrs();
    if (target === "demo") startDemoStep(state.step);
    else if (target === "hub" && hubEl) {
      hubEl.focus({ preventScroll: true });
      hubEl.scrollTop = 0;
      state.slide = 0;
      markActiveSlide(0);
      applyAttrs();
      startOcakLoop();
    } else if (target === "cover") startOcakLoop();
  }

  function openFromCover(side) {
    if (state.scene !== "cover" || state.phase !== "idle") return;
    clearTransition();
    state.side = side;
    state.lang = side === "left" ? "tr" : "en";
    state.phase = "opening";
    applyCopy();
    state.transitionTimer = setTimeout(() => goScene("levels"), isReduced() ? 40 : 1250);
  }

  function openFromLevel(lvl) {
    if (state.scene !== "levels" || state.phase !== "idle") return;
    clearTransition();
    state.level = lvl;
    state.step = 1;
    if (levelExpand) { levelExpand.dataset.expandFrom = lvl; void levelExpand.offsetWidth; }
    state.phase = "opening";
    applyAttrs();
    state.transitionTimer = setTimeout(() => goScene("demo"), isReduced() ? 40 : 900);
  }

  function jumpToSlide(idx) {
    if (idx < 0) { goScene("cover"); return; }
    const wrapped = idx >= slideEls.length ? 0 : idx;
    const target = slideEls[wrapped];
    if (!target || !hubEl) return;
    state.slide = wrapped;
    markActiveSlide(wrapped);
    applyAttrs();
    smoothScrollHub(target.offsetTop, 900);
  }

  /* -------------------- Olaylar -------------------- */
  if (coverLeft && coverRight && coverEl) {
    const syncCoverFocus = () => {
      if (state.scene !== "cover" || state.phase !== "idle") return;
      if (document.activeElement === coverLeft) {
        coverEl.classList.add("hover-left"); coverEl.classList.remove("hover-right");
      } else if (document.activeElement === coverRight) {
        coverEl.classList.add("hover-right"); coverEl.classList.remove("hover-left");
      } else {
        resetSeam();
      }
    };
    coverLeft.addEventListener("pointerenter", (e) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      if (state.scene !== "cover" || state.phase !== "idle") return;
      coverEl.classList.add("hover-left"); coverEl.classList.remove("hover-right");
    });
    coverRight.addEventListener("pointerenter", (e) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      if (state.scene !== "cover" || state.phase !== "idle") return;
      coverEl.classList.add("hover-right"); coverEl.classList.remove("hover-left");
    });
    coverLeft.addEventListener("focus", syncCoverFocus);
    coverRight.addEventListener("focus", syncCoverFocus);
    coverLeft.addEventListener("blur", () => { if (state.phase === "idle") requestAnimationFrame(syncCoverFocus); });
    coverRight.addEventListener("blur", () => { if (state.phase === "idle") requestAnimationFrame(syncCoverFocus); });
    coverEl.addEventListener("pointerleave", () => { if (state.phase === "idle") resetSeam(); });
    coverLeft.addEventListener("click", () => openFromCover("left"));
    coverRight.addEventListener("click", () => openFromCover("right"));
  }

  levelBtns.forEach((btn) => {
    const lvl = btn.dataset.levelPick || "merak";
    btn.addEventListener("click", () => openFromLevel(lvl));
    if (levelsGrid) {
      btn.addEventListener("pointerenter", (e) => {
        if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
        levelsGrid.dataset.hoverLevel = lvl;
      });
      btn.addEventListener("focusin", () => {
        levelsGrid.dataset.hoverLevel = lvl;
      });
    }
  });
  if (levelsGrid) {
    levelsGrid.addEventListener("pointerleave", () => { levelsGrid.dataset.hoverLevel = "none"; });
    levelsGrid.addEventListener("focusout", (e) => {
      if (!levelsGrid.contains(e.relatedTarget)) levelsGrid.dataset.hoverLevel = "none";
    });
  }
  stepBtns.forEach((btn) => btn.addEventListener("click", () => startDemoStep(Number(btn.dataset.stepBtn) || 1)));

  carkBtns.forEach((btn) => {
    const idx = Number(btn.dataset.carkIdx) || 0;
    btn.addEventListener("pointerenter", () => setCarkFocus(idx));
    btn.addEventListener("focus", () => setCarkFocus(idx));
    btn.addEventListener("click", () => setCarkFocus(idx));
  });

  splitSlides.forEach((slayt) => {
    const leftSide = slayt.querySelector('[data-split-side="left"]');
    const rightSide = slayt.querySelector('[data-split-side="right"]');
    if (leftSide) {
      leftSide.addEventListener("pointerenter", (e) => {
        if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
        slayt.dataset.hoverSplit = "left";
      });
      leftSide.addEventListener("focusin", () => {
        slayt.dataset.hoverSplit = "left";
      });
    }
    if (rightSide) {
      rightSide.addEventListener("pointerenter", (e) => {
        if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
        slayt.dataset.hoverSplit = "right";
      });
      rightSide.addEventListener("focusin", () => {
        slayt.dataset.hoverSplit = "right";
      });
    }
    slayt.addEventListener("focusout", (e) => {
      if (!slayt.contains(e.relatedTarget)) slayt.dataset.hoverSplit = "none";
    });
    slayt.addEventListener("pointerleave", () => { slayt.dataset.hoverSplit = "none"; });
  });

  focusSlides.forEach((slayt) => {
    const items = Array.from(slayt.querySelectorAll("[data-focus-item]"));
    items.forEach((item) => {
      const fid = item.dataset.focusItem || "none";
      item.addEventListener("pointerenter", (e) => {
        if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
        slayt.dataset.hoverFocus = fid;
      });
      item.addEventListener("focusin", () => {
        slayt.dataset.hoverFocus = fid;
      });
    });
    slayt.addEventListener("focusout", (e) => {
      if (!slayt.contains(e.relatedTarget)) slayt.dataset.hoverFocus = "none";
    });
    slayt.addEventListener("pointerleave", () => { slayt.dataset.hoverFocus = "none"; });
  });

  if (btnDemoEylem) {
    btnDemoEylem.addEventListener("click", () => {
      if (state.step < 3) startDemoStep(state.step + 1);
      else goScene("hub");
    });
  }

  if (btnS0Tore) btnS0Tore.addEventListener("click", () => { state.step = 1; goScene("demo"); });
  if (btnS0Demo) btnS0Demo.addEventListener("click", () => { state.step = 1; goScene("demo"); });

  if (btnMarka) {
    btnMarka.addEventListener("click", () => {
      if (state.scene === "hub" && state.slide > 0) jumpToSlide(0);
      else if (state.scene === "cover") goScene("hub");
      else goScene("cover");
    });
  }
  if (btnAnaGec) {
    btnAnaGec.addEventListener("click", () => {
      if (state.scene === "hub") goScene("cover");
      else goScene("hub");
    });
  }
  if (btnHareket) {
    btnHareket.addEventListener("click", () => {
      state.motion = state.motion === "paused" ? "on" : "paused";
      applyAttrs();
      if (state.scene === "demo") {
        if (state.motion === "paused") {
          stopKapiLoop();
          drawKapiFrame(state.animProgress);
        } else if (state.run === "playing") {
          startDemoStep(state.step);
        } else {
          drawKapiFrame(state.animProgress);
        }
      } else {
        startOcakLoop();
      }
    });
  }
  if (btnDil) {
    btnDil.addEventListener("click", () => {
      state.lang = state.lang === "tr" ? "en" : "tr";
      applyCopy();
      if (state.scene === "demo") drawKapiFrame(state.animProgress);
      else if (state.scene === "hub") startOcakLoop();
    });
  }

  railBtns.forEach((btn) => btn.addEventListener("click", () => jumpToSlide(Number(btn.dataset.jumpSlide) || 0)));
  if (btnOncekiSlayt) btnOncekiSlayt.addEventListener("click", () => jumpToSlide(state.slide - 1));
  if (btnSonrakiSlayt) btnSonrakiSlayt.addEventListener("click", () => jumpToSlide(state.slide + 1));

  shareBtns.forEach((btn) => {
    btn.addEventListener("click", async () => {
      const dict = I18N[state.lang];
      try { await navigator.clipboard.writeText(dict.share); showToast(dict.copied); }
      catch { showToast(dict.share); }
    });
  });

  if (hubEl) {
    hubEl.addEventListener("wheel", () => { if (state.isGliding) stopGlide(); }, { passive: true });
    hubEl.addEventListener("touchstart", () => { if (state.isGliding) stopGlide(); }, { passive: true });
  }

  if (hubEl && "IntersectionObserver" in window && slideEls.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        if (state.isGliding) return;
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.45) {
            const idx = slideEls.indexOf(entry.target);
            if (idx >= 0 && state.slide !== idx) {
              state.slide = idx;
              markActiveSlide(idx);
              applyAttrs();
            }
          }
        });
      },
      { root: hubEl, threshold: [0.45, 0.7] }
    );
    slideEls.forEach((s) => observer.observe(s));
  }

  window.addEventListener("resize", () => {
    if (state.scene === "demo") { resizeKapiCanvas(); drawKapiFrame(state.animProgress); }
    else if (state.scene === "cover") renderHearth(ocakCanvas, coverSparks, performance.now() / 1000, 0, 1.0, 0, false);
    else if (state.scene === "hub" && state.lang === "tr") renderHearth(hubOcakCanvas, hubSparks, performance.now() / 1000, 0, 0.9, currentHubScrollRatio(), true);
  });

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") { stopKapiLoop(); stopOcakLoop(); }
    else if (state.scene === "demo" && state.run === "playing") startDemoStep(state.step);
    else if (state.scene === "cover" || (state.scene === "hub" && state.lang === "tr")) startOcakLoop();
  });

  window.addEventListener("keydown", (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "Escape") {
      if (state.scene === "demo") goScene("levels");
      else if (state.scene === "levels") goScene("cover");
    } else if ((e.key === "r" || e.key === "R") && state.scene === "demo") {
      startDemoStep(state.step);
    } else if (e.key === "ArrowRight" && state.scene === "demo" && state.step < 3) {
      startDemoStep(state.step + 1);
    } else if (e.key === "ArrowLeft" && state.scene === "demo" && state.step > 1) {
      startDemoStep(state.step - 1);
    } else if (e.key === "ArrowRight" && state.scene === "hub" && state.slide === 2) {
      const next = (state.focusIdx + 1) % 7;
      const inList = slayt2 && slayt2.contains(document.activeElement);
      setCarkFocus(next);
      if (inList && carkBtns[next]) carkBtns[next].focus();
    } else if (e.key === "ArrowLeft" && state.scene === "hub" && state.slide === 2) {
      const prev = (state.focusIdx + 6) % 7;
      const inList = slayt2 && slayt2.contains(document.activeElement);
      setCarkFocus(prev);
      if (inList && carkBtns[prev]) carkBtns[prev].focus();
    } else if (e.key === "ArrowDown" && state.scene === "hub") {
      e.preventDefault(); jumpToSlide(state.slide + 1);
    } else if (e.key === "ArrowUp" && state.scene === "hub") {
      e.preventDefault();
      if (state.slide > 0) jumpToSlide(state.slide - 1);
    }
  });

  applyCopy();
  markActiveSlide(0);
  startOcakLoop();
})();
