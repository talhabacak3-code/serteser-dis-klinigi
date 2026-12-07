/* ===========================================================
   Dt. Murat Serteser Diş Kliniği — main.js
   Mobil menü, video facade (tıkla-oynat), galeri lightbox, scroll animasyon
   =========================================================== */
(function () {
  "use strict";

  /* ---------- Mobil menü ---------- */
  var hamburger = document.querySelector(".hamburger");
  var menu = document.querySelector(".nav-menu");
  if (hamburger && menu) {
    hamburger.addEventListener("click", function () {
      hamburger.classList.toggle("acik");
      menu.classList.toggle("acik");
      var acik = menu.classList.contains("acik");
      hamburger.setAttribute("aria-expanded", acik ? "true" : "false");
    });
    // Menü linkine tıklayınca kapat
    menu.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        hamburger.classList.remove("acik");
        menu.classList.remove("acik");
      });
    });
  }

  /* ---------- Video facade: tıkla → YouTube iframe yükle ----------
     Kullanım:
     <div class="video-cerceve" data-video="YOUTUBE_ID">
       <img src="thumbnail.jpg" alt="...">
       <div class="oynat-tus"><span></span></div>
     </div>
  ------------------------------------------------------------------ */
  document.querySelectorAll(".video-cerceve").forEach(function (cerceve) {
    cerceve.addEventListener("click", function () {
      var id = cerceve.getAttribute("data-video");
      if (!id || cerceve.querySelector("iframe")) return;
      var iframe = document.createElement("iframe");
      iframe.setAttribute(
        "src",
        "https://www.youtube.com/embed/" + id + "?autoplay=1&rel=0"
      );
      iframe.setAttribute("title", cerceve.getAttribute("data-baslik") || "Tanıtım videosu");
      iframe.setAttribute("allow", "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture");
      iframe.setAttribute("allowfullscreen", "");
      cerceve.appendChild(iframe);
    });
    // Klavye erişilebilirliği
    cerceve.setAttribute("tabindex", "0");
    cerceve.setAttribute("role", "button");
    cerceve.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); cerceve.click(); }
    });
  });

  /* ---------- Galeri Lightbox (ileri/geri geçişli) ---------- */
  var galeriResimler = document.querySelectorAll(".galeri-grid img");
  if (galeriResimler.length) {
    var galeriListe = Array.prototype.map.call(galeriResimler, function (img) {
      return { src: img.getAttribute("data-buyuk") || img.src, alt: img.alt };
    });
    var aktifIndex = 0;

    var lightbox = document.createElement("div");
    lightbox.className = "lightbox";
    lightbox.innerHTML =
      '<span class="kapat" aria-label="Kapat">&times;</span>' +
      '<button class="lb-ok lb-onceki" type="button" aria-label="Önceki görsel">&#8249;</button>' +
      '<img src="" alt="Galeri görseli">' +
      '<button class="lb-ok lb-sonraki" type="button" aria-label="Sonraki görsel">&#8250;</button>';
    document.body.appendChild(lightbox);
    var buyukResim = lightbox.querySelector("img");

    function goster(index) {
      aktifIndex = (index + galeriListe.length) % galeriListe.length;
      buyukResim.src = galeriListe[aktifIndex].src;
      buyukResim.alt = galeriListe[aktifIndex].alt;
    }
    function ac(index) { goster(index); lightbox.classList.add("acik"); }
    function kapat() { lightbox.classList.remove("acik"); }
    function onceki() { goster(aktifIndex - 1); }
    function sonraki() { goster(aktifIndex + 1); }

    galeriResimler.forEach(function (img, i) {
      img.parentElement.addEventListener("click", function () { ac(i); });
    });
    lightbox.querySelector(".kapat").addEventListener("click", kapat);
    lightbox.querySelector(".lb-onceki").addEventListener("click", function (e) { e.stopPropagation(); onceki(); });
    lightbox.querySelector(".lb-sonraki").addEventListener("click", function (e) { e.stopPropagation(); sonraki(); });
    lightbox.addEventListener("click", function (e) { if (e.target === lightbox) kapat(); });
    document.addEventListener("keydown", function (e) {
      if (!lightbox.classList.contains("acik")) return;
      if (e.key === "Escape") kapat();
      else if (e.key === "ArrowLeft") onceki();
      else if (e.key === "ArrowRight") sonraki();
    });

    // Mobil: parmakla kaydırarak geçiş
    var dokunX = null;
    lightbox.addEventListener("touchstart", function (e) { dokunX = e.changedTouches[0].clientX; }, { passive: true });
    lightbox.addEventListener("touchend", function (e) {
      if (dokunX === null) return;
      var fark = e.changedTouches[0].clientX - dokunX;
      if (Math.abs(fark) > 45) { if (fark < 0) sonraki(); else onceki(); }
      dokunX = null;
    }, { passive: true });
  }

  /* ---------- Scroll ile görünüm animasyonu ---------- */
  var gizliler = document.querySelectorAll(".gizli");
  if (gizliler.length && "IntersectionObserver" in window) {
    var gozlemci = new IntersectionObserver(function (girisler) {
      girisler.forEach(function (giris) {
        if (giris.isIntersecting) {
          giris.target.classList.add("gorundu");
          gozlemci.unobserve(giris.target);
        }
      });
    }, { threshold: 0.12 });
    gizliler.forEach(function (el) { gozlemci.observe(el); });
  } else {
    gizliler.forEach(function (el) { el.classList.add("gorundu"); });
  }

  /* ---------- Aktif menü linki (sayfaya göre) ---------- */
  var simdiki = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-menu a").forEach(function (a) {
    var href = a.getAttribute("href");
    if (href === simdiki) a.classList.add("aktif");
  });

  /* ---------- İş yeri slider (otomatik kayan slayt) ---------- */
  document.querySelectorAll(".slider").forEach(function (slider) {
    var track = slider.querySelector(".slider-track");
    var toplam = track.children.length;
    var noktaWrap = slider.querySelector(".slider-nokta");
    var i = 0, timer;
    if (toplam < 2) return;

    for (var d = 0; d < toplam; d++) {
      var s = document.createElement("span");
      if (d === 0) s.className = "aktif";
      (function (idx) { s.addEventListener("click", function () { gecis(idx); }); })(d);
      noktaWrap.appendChild(s);
    }
    var noktalar = noktaWrap.children;

    function gecis(n) {
      i = (n + toplam) % toplam;
      track.style.transform = "translateX(" + (-i * 100) + "%)";
      for (var k = 0; k < noktalar.length; k++) noktalar[k].className = (k === i ? "aktif" : "");
      baslat();
    }
    function sonraki() { gecis(i + 1); }
    function onceki() { gecis(i - 1); }
    function baslat() { clearInterval(timer); timer = setInterval(sonraki, 4000); }

    slider.querySelector(".sag").addEventListener("click", sonraki);
    slider.querySelector(".sol").addEventListener("click", onceki);
    slider.addEventListener("mouseenter", function () { clearInterval(timer); });
    slider.addEventListener("mouseleave", baslat);
    baslat();
  });

  /* ---------- Logo: tam logo (images/logo.png) yüklenince yazıyı gizle ----------
     Gerçek logo (yazıyı içeren) eklenmişse yanındaki yazı tekrarını gizleriz.
     Dosya yoksa svg ikonuna düşer ve yazı görünür kalır. */
  function logoYaziGizle() {
    document.querySelectorAll(".logo .logo-yazi").forEach(function (e) { e.style.display = "none"; });
  }
  document.querySelectorAll(".logo img").forEach(function (img) {
    function kontrol() {
      if (img.naturalWidth > 0 && /logo\.png(\?|$)/.test(img.currentSrc || img.src)) logoYaziGizle();
    }
    if (img.complete) kontrol();
    img.addEventListener("load", kontrol);
  });

  /* ---------- Sabit buton: Yukarı çık ---------- */
  var aks = document.createElement("div");
  aks.className = "aksiyon-butonlar";
  aks.innerHTML =
    '<button class="btn-yukari" type="button" aria-label="Yukarı çık" title="Yukarı çık">↑</button>';
  document.body.appendChild(aks);
  var yukariBtn = aks.querySelector(".btn-yukari");
  yukariBtn.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  window.addEventListener("scroll", function () {
    if (window.scrollY > 400) yukariBtn.classList.add("goster");
    else yukariBtn.classList.remove("goster");
  });

  var azalt = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Scroll ilerleme çubuğu + header 'scrolled' durumu ---------- */
  var ilerleme = document.createElement("div");
  ilerleme.className = "scroll-ilerleme";
  document.body.appendChild(ilerleme);
  var header = document.querySelector(".site-header");
  var tick = false;
  function scrollGuncelle() {
    var st = window.scrollY || document.documentElement.scrollTop;
    var h = document.documentElement.scrollHeight - window.innerHeight;
    ilerleme.style.width = (h > 0 ? (st / h) * 100 : 0) + "%";
    if (header) { if (st > 10) header.classList.add("scrolled"); else header.classList.remove("scrolled"); }
    tick = false;
  }
  window.addEventListener("scroll", function () {
    if (!tick) { window.requestAnimationFrame(scrollGuncelle); tick = true; }
  }, { passive: true });
  scrollGuncelle();

  /* ---------- Reveal stagger: grup içindeki kartlara kademeli gecikme ---------- */
  document.querySelectorAll(".kartlar, .ozellik-grid, .blog-grid").forEach(function (grup) {
    var i = 0;
    grup.querySelectorAll(".gizli").forEach(function (el) { el.style.transitionDelay = (i++ * 0.08) + "s"; });
  });

  /* ---------- İstatistik sayaç animasyonu (görünürken) ---------- */
  function sayacBaslat(el) {
    var m = el.textContent.trim().match(/([^\d]*)([\d.]+)(.*)/);
    if (!m) return;
    var onEk = m[1], son = m[3];
    var binli = m[2].indexOf(".") > -1;
    var hedef = parseInt(m[2].replace(/\./g, ""), 10);
    if (isNaN(hedef)) return;
    function fmt(n) { return binli ? n.toLocaleString("tr-TR") : String(n); }
    if (azalt) { el.textContent = onEk + fmt(hedef) + son; return; }
    var sure = 1400, bas = null;
    function adim(t) {
      if (!bas) bas = t;
      var p = Math.min((t - bas) / sure, 1);
      var e = 1 - Math.pow(1 - p, 3);
      el.textContent = onEk + fmt(Math.round(hedef * e)) + son;
      if (p < 1) requestAnimationFrame(adim);
      else el.textContent = onEk + fmt(hedef) + son;
    }
    requestAnimationFrame(adim);
  }
  var sayilar = document.querySelectorAll(".istatistik .sayi");
  if (sayilar.length && "IntersectionObserver" in window) {
    var sObs = new IntersectionObserver(function (girisler) {
      girisler.forEach(function (g) {
        if (g.isIntersecting) { sayacBaslat(g.target); sObs.unobserve(g.target); }
      });
    }, { threshold: 0.4 });
    sayilar.forEach(function (s) { sObs.observe(s); });
  }

  /* ---------- Manyetik butonlar (yalnızca hover'lı cihazlar) ---------- */
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches && !azalt) {
    document.querySelectorAll(".btn-kirmizi, .btn-lacivert, .nav-cta").forEach(function (btn) {
      btn.addEventListener("mousemove", function (e) {
        var r = btn.getBoundingClientRect();
        var x = e.clientX - r.left - r.width / 2;
        var y = e.clientY - r.top - r.height / 2;
        btn.style.transform = "translate(" + (x * 0.16) + "px," + (y * 0.26 - 3) + "px)";
      });
      btn.addEventListener("mouseleave", function () { btn.style.transform = ""; });
    });
  }

  /* ---------- Serteser AI — kurallı sohbet asistanı ---------- */
  (function () {
    var WA = "https://wa.me/905555997244?text=" + encodeURIComponent("Merhaba, bilgi almak istiyorum.");
    var robotIkon =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<rect x="4" y="8" width="16" height="11" rx="3"/><path d="M12 4.5V8M8.5 13h.01M15.5 13h.01M9.5 16h5"/><circle cx="12" cy="3.4" r="1.2"/></svg>';

    // Konu kartları: buton metni, kullanıcı sorusu, asistan cevabı
    var konular = [
      { c: "Tedaviler", q: "Hangi tedavileri yapıyorsunuz?",
        a: "İmplant, ortodonti (diş teli), diş beyazlatma, zirkonyum & estetik diş, kanal tedavisi, diş eti tedavisi, çocuk diş hekimliği ve ağız-diş cerrahisi dahil tüm tedavileri sunuyoruz. Detaylar için <a href=\"hizmetler.html\">Hizmetler</a> sayfamıza göz atabilirsiniz." },
      { c: "Çalışma Saatleri", q: "Çalışma saatleriniz nedir?",
        a: "Cuma ve Pazar hariç her gün <b>12:00 – 17:00</b> arası hizmet veriyoruz. Cuma ve Pazar günleri kapalıyız." },
      { c: "Adres / Konum", q: "Adresiniz neresi?",
        a: "📍 Dumlupınar Mah. 2. Dumlupınar Cad. Acar İşhanı Kat: 2 No: 18-19, 03200 Afyonkarahisar Merkez. Konum için <a href=\"iletisim.html\">İletişim</a> sayfamızdaki haritayı kullanabilirsiniz." },
      { c: "İletişim / Randevu", q: "Size nasıl ulaşabilirim?",
        a: "Bize <a href=\"tel:+902722154436\">0272 215 44 36</a> veya <a href=\"tel:+905555997244\">0555 599 72 44</a> numaralarından ulaşabilir, WhatsApp'tan yazabilirsiniz. Muayenehanemizde hizmet almak için bizi arayıp uygun bir saatte gelebilirsiniz." },
      { c: "İmplant", q: "İmplant hakkında bilgi alabilir miyim?",
        a: "İmplant, eksik dişlerin yerine çene kemiğine yerleştirilen titanyum vidalarla kalıcı ve doğal görünümlü dişler kazandırır; komşu dişlere zarar vermez. Uygunluk, ağız içi muayene ve röntgenle belirlenir." },
      { c: "Fiyat Bilgisi", q: "Fiyat bilgisi alabilir miyim?",
        a: "Tedavi ücretleri; ağız muayenesi ve röntgen sonrası kişiye ve vakaya özel belirlenir. Net bilgi için lütfen bizi arayın veya WhatsApp'tan yazın." }
    ];

    // Serbest metin için anahtar kelime eşleşmesi
    // Semptom/sağlık cevaplarının sonuna eklenen muayene yönlendirmesi
    var muayeneSon = " Net teşhis ancak muayeneyle konur; en doğrusu diş hekimimiz Murat Serteser'in sizi değerlendirmesidir. Bizi arayabilir (<a href=\"tel:+902722154436\">0272 215 44 36</a> · <a href=\"tel:+905555997244\">0555 599 72 44</a>) veya WhatsApp'tan <a href=\"" + WA + "\" target=\"_blank\" rel=\"noopener\">0555 599 72 44</a> numarasına yazabilirsiniz.";

    var kurallar = [
      /* --- Semptom / sağlık soruları (doktora sorulur gibi), m:muayene yönlendirmesi ekle --- */
      { m: 1, k: ["hassas", "soğuk", "sıcak", "üşüt", "kamaş", "sızla"],
        a: "Soğuk/sıcakta hissedilen bu tür hassasiyet genellikle mine aşınması, diş eti çekilmesi, çürük ya da dolgu kenarındaki mikro açıklıklardan kaynaklanır. Çoğu zaman hassasiyet giderici diş macunu ve basit tedavilerle rahatlar; ancak nedenini netleştirmek gerekir." },
      { m: 1, k: ["ağrı", "ağrıyor", "ağrısı", "zonk", "ne iyi gelir", "acıyor", "sızı"],
        a: "Diş ağrısının birçok nedeni olabilir (çürük, enfeksiyon, diş eti sorunları, hassasiyet vb.). Geçici olarak ılık tuzlu su ile gargara ve doktor önerisiyle basit ağrı kesiciler rahatlatabilir; fakat ağrının kaynağı mutlaka bulunmalıdır." },
      { m: 1, k: ["şiş", "apse", "abse", "iltihap", "irin", "cerahat"],
        a: "Şişlik ve iltihap çoğunlukla bir enfeksiyon belirtisidir ve kendiliğinden geçmez; tedavi mutlaka hekim kontrolünde planlanmalıdır." },
      { m: 1, k: ["kırıl", "kırık", "koptu", "kopan", "düştü", "çatla"],
        a: "Kırılan/çatlayan dişte varsa parçayı saklayın. Çoğu vakada diş; dolgu, kaplama ya da uygun yöntemlerle onarılabilir, bu yüzden geç kalmamak önemli." },
      { m: 1, k: ["çürük", "çürü"],
        a: "Çürükler erken dönemde dolguyla; ilerlediyse kanal tedavisiyle çözülebilir. Erken müdahale dişi korur ve daha büyük işlemleri önler." },
      /* --- Tedavi süreleri / bilgileri (çalışma saatiyle karışmasın) --- */
      { k: ["kanal"],
        a: "Kanal tedavisi genellikle 1-2 seansta tamamlanır (vakaya göre değişebilir). İşlem lokal anestezi altında ağrısızdır ve dişinizi çekmeden kurtarmayı hedefler." },
      { k: ["beyazlat", "beyazlık"],
        a: "Klinik tipi ve ev tipi beyazlatma yöntemleriyle dişlerinizi güvenle birkaç ton açıyoruz; mine dostu ve genellikle tek seansta görünür sonuç verir." },
      { k: ["ortodonti", "diş teli", "tel tak", "plak", "aligner", "çapraşık"],
        a: "Ortodonti (diş teli) tedavisi ortalama 12-24 ay sürer; süre, bozukluğun derecesine ve yaşa göre değişir. Metal/şeffaf tel ve şeffaf plak seçenekleri mevcuttur." },
      { k: ["zirkonyum", "kaplama", "lamine", "gülüş tasar", "estetik diş"],
        a: "Zirkonyum kuronlar ve lamine porselenlerle doğal görünümlü, dayanıklı estetik gülüş tasarımı yapıyoruz." },
      { k: ["implant", "vida"],
        a: "İmplant, eksik dişlerin yerine çene kemiğine yerleştirilen titanyum vidalarla kalıcı diş kazandırır. Vida yerleştirildikten sonra kemiğe kaynaması için ortalama 2-3 ay beklenir; ardından kalıcı diş yapılır. Uygunluk muayene ve röntgenle belirlenir." },
      { k: ["çocuk", "cocuk", "süt diş", "pedodonti", "bebek diş"],
        a: "Çocuklarımıza korkutmadan, eğlenceli bir yaklaşımla; flor ve fissür örtücü gibi koruyucu uygulamalar ve süt dişi tedavileri sunuyoruz." },
      { k: ["diş eti", "dis eti", "kanama", "kanıyor", "periodont", "diş taşı", "detertraj"],
        a: "Diş eti kanaması çoğu zaman diş taşı ve iltihabın habercisidir. Diş taşı temizliği (detertraj) ve periodontal tedavilerle sağlıklı diş etlerine kavuşabilirsiniz." },
      { k: ["20 yaş", "yirmi yaş", "çekil", "çekim", "cerrahi", "gömülü"],
        a: "Gömülü 20 yaş dişleri, zorlu çekimler ve küçük cerrahi işlemleri konforlu ve güvenli şekilde yapıyoruz. Ağrısız ve kontrollü bir süreçtir." },
      { k: ["ağız koku", "nefes koku", "koku"],
        a: "Ağız kokusu çoğunlukla diş taşı, diş eti sorunları veya ağız hijyeniyle ilgilidir. Diş taşı temizliği ve düzenli bakımla büyük ölçüde giderilir." },
      /* --- Pratik bilgiler --- */
      { k: ["çalışma saat", "kaçta açık", "kaçta kapal", "açık mısınız", "açıksınız", "mesai", "saat kaçta", "ne zaman açık", "pazar açık", "cumartesi açık", "hangi saat", "hangi gün", "kaça kadar"],
        a: konular[1].a },
      { k: ["adres", "konum", "nerede", "neresi", "harita", "nasıl gel", "yol tarif", "nerdesiniz"], a: konular[2].a },
      { k: ["randevu", "ulaş", "telefon", "numara", "arama", "iletişim"], a: konular[3].a },
      { k: ["fiyat", "ücret", "kaç para", "kaç lira", "kaça", "maliyet", "ne kadar tut", "ücretli"], a: konular[5].a },
      { k: ["whatsapp", "wp"], a: "Tabii! Aşağıdaki \"WhatsApp'tan bize ulaşın\" bağlantısına dokunarak hemen yazabilirsiniz." },
      { k: ["teşekkür", "sağol", "sağ ol", "eyvallah", "teşekkurler"], a: "Rica ederiz! 🦷 Başka bir sorunuz olursa buradayım. Sağlıklı gülüşler!" }
    ];

    var selamRe = /^(selam(lar)?|merhabalar|merhaba|mrb|slm|iyi\s*günler|iyi\s*akşamlar|günaydın|hey)\b[\s!.,]*/;

    function cevapBul(metin) {
      var t = (metin || "").toLocaleLowerCase("tr").trim();
      // Sadece selamlamaysa karşılama ver
      if (/^(selam(lar)?|merhabalar|merhaba|mrb|slm|iyi\s*günler|iyi\s*akşamlar|günaydın|hey)[\s!.,]*$/.test(t)) {
        return "Merhaba! 👋 Size nasıl yardımcı olabilirim? Aşağıdaki başlıklardan birini seçebilir veya sorunuzu yazabilirsiniz.";
      }
      // Baştaki selamlamayı at, gerçek soruya odaklan
      t = t.replace(selamRe, "");
      for (var i = 0; i < kurallar.length; i++) {
        for (var j = 0; j < kurallar[i].k.length; j++) {
          if (t.indexOf(kurallar[i].k[j]) > -1) {
            return kurallar[i].a + (kurallar[i].m ? muayeneSon : "");
          }
        }
      }
      // Genel ("yuvarlak") cevap
      return "Sorunuzu tam olarak anlayamadım ama yardımcı olmak isterim 🦷 Diş sağlığınızla ilgili şikâyetlerde en doğru yol, muayenedir." + muayeneSon;
    }

    // --- Launcher ---
    var ac = document.createElement("button");
    ac.className = "sai-ac";
    ac.type = "button";
    ac.setAttribute("aria-label", "Serteser AI asistanını aç");
    ac.innerHTML = robotIkon + '<span>Serteser AI</span>';
    document.body.appendChild(ac);

    // --- Panel ---
    var panel = document.createElement("div");
    panel.className = "sai-panel";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "Serteser AI sohbet");
    panel.innerHTML =
      '<div class="sai-bas">' +
        '<div class="sai-avatar">' + robotIkon + '</div>' +
        '<div class="sai-bas-metin"><b>Serteser AI</b><small><i class="sai-nokta"></i> Çevrimiçi · anında yanıt</small></div>' +
        '<button class="sai-kapat" type="button" aria-label="Kapat">&times;</button>' +
      '</div>' +
      '<div class="sai-govde" aria-live="polite"></div>' +
      '<div class="sai-cipler"></div>' +
      '<form class="sai-giris" autocomplete="off">' +
        '<input type="text" name="soru" placeholder="Sorunuzu yazın..." aria-label="Sorunuzu yazın" maxlength="200">' +
        '<button type="submit" aria-label="Gönder"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7z"/></svg></button>' +
      '</form>' +
      '<a class="sai-wa" href="' + WA + '" target="_blank" rel="noopener">WhatsApp\'tan bize ulaşın →</a>';
    document.body.appendChild(panel);

    var govde = panel.querySelector(".sai-govde");
    var cipler = panel.querySelector(".sai-cipler");
    var form = panel.querySelector(".sai-giris");
    var input = form.querySelector("input");
    var acildi = false;

    function kaydir() { govde.scrollTop = govde.scrollHeight; }
    function balonEkle(metin, kim) {
      var d = document.createElement("div");
      d.className = "sai-mesaj sai-" + kim;
      d.innerHTML = metin;
      govde.appendChild(d);
      kaydir();
      return d;
    }
    function botYanit(metin) {
      if (azalt) { balonEkle(metin, "bot"); return; }
      var yaz = balonEkle('<span class="sai-yaziyor"><i></i><i></i><i></i></span>', "bot");
      setTimeout(function () { yaz.innerHTML = metin; kaydir(); }, 650);
    }
    function cipleriKur() {
      cipler.innerHTML = "";
      konular.forEach(function (k) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "sai-cip";
        b.textContent = k.c;
        b.addEventListener("click", function () { balonEkle(k.q, "ben"); botYanit(k.a); });
        cipler.appendChild(b);
      });
    }

    var baslatildi = false;
    function ilkMesaj() {
      if (baslatildi) return;
      baslatildi = true;
      balonEkle("Merhaba! 👋 Ben <b>Serteser AI</b>, Diş Hekimi Murat Serteser muayenehanesinin yapay zeka asistanıyım. Size nasıl yardımcı olabilirim?", "bot");
      cipleriKur();
    }

    function panelAc(odakla) {
      panel.classList.add("acik");
      ac.classList.add("gizli");
      acildi = true;
      ilkMesaj();
      if (odakla) setTimeout(function () { input.focus(); }, 120);
    }
    function panelKapat() {
      panel.classList.remove("acik"); ac.classList.remove("gizli"); acildi = false;
      try { sessionStorage.setItem("saiKapandi", "1"); } catch (e) {}
    }

    ac.addEventListener("click", function () { panelAc(true); });
    panel.querySelector(".sai-kapat").addEventListener("click", panelKapat);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && acildi) panelKapat(); });

    // Sayfa açılınca otomatik aç (kullanıcı bu oturumda kapatmadıysa)
    var kapandi = false;
    try { kapandi = sessionStorage.getItem("saiKapandi") === "1"; } catch (e) {}
    if (!kapandi) { setTimeout(function () { if (!acildi) panelAc(false); }, 1200); }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = input.value.trim();
      if (!v) return;
      balonEkle(v, "ben");
      input.value = "";
      botYanit(cevapBul(v));
    });
  })();

})();
