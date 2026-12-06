/* =====================================================================
   SPM CREATIVE CENTER — layout.js
   Membuat header + menu dropdown, breadcrumb, kartu halaman induk,
   navigasi sebelumnya/berikutnya, dan footer di SEMUA halaman.
   Daftar menu ada di js/nav.js (satu-satunya tempat mengubah menu).
   ===================================================================== */
(function () {
  "use strict";
  var cfg = window.SPM_CONFIG || {};
  var NAV = window.SPM_NAV || [];
  var body = document.body;
  var root = body.getAttribute("data-root") || "";
  var cur = body.getAttribute("data-halaman") || "index.html";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var H = function (h) { return root + h; };

  var CHEV = '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 4l4 4 4-4"/></svg>';
  var ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  function grupAktif() {
    for (var i = 0; i < NAV.length; i++) {
      var g = NAV[i];
      if (g.href === cur) return { g: g, anak: null };
      for (var j = 0; j < (g.children || []).length; j++) if (g.children[j].href === cur) return { g: g, anak: g.children[j], idx: j };
    }
    return null;
  }
  var aktif = grupAktif();

  /* ---------------------------------------------------------- HEADER */
  function buatHeader() {
    var slot = $("#header-slot"); if (!slot) return;
    var items = NAV.map(function (g, i) {
      var adaAnak = g.children && g.children.length;
      var sedangDi = aktif && aktif.g === g;
      var exact = g.href === cur;
      var aria = exact ? ' aria-current="page"' : "";
      var kls = "nav__link" + (sedangDi && !exact ? " is-group" : "");
      if (g.cta) return '<li class="nav__item nav__item--cta"><a class="nav__cta" href="' + H(g.href) + '"' + aria + '>' + esc(g.label) + '</a></li>';
      if (!adaAnak) return '<li class="nav__item"><a class="' + kls + '" href="' + H(g.href) + '"' + aria + '>' + esc(g.label) + '</a></li>';
      var sub = g.children.map(function (c, n) {
        var a = c.href === cur ? ' aria-current="page"' : "";
        return '<a href="' + H(c.href) + '"' + a + '><span class="subnav__no">0' + (n + 1) + '</span><span class="subnav__nama">' + esc(c.label) + '</span><span class="subnav__ket">' + esc(c.desc || "") + '</span></a>';
      }).join("");
      return '<li class="nav__item has-sub"><a class="' + kls + '" href="' + H(g.href) + '"' + aria + '>' + esc(g.label) + '</a>' +
        '<button class="nav__sub-btn" type="button" aria-expanded="false" aria-controls="sub-' + g.id + '" aria-label="Buka submenu ' + esc(g.label) + '">' + CHEV + '</button>' +
        '<div class="subnav' + (i >= 3 ? " subnav--kanan" : "") + '" id="sub-' + g.id + '">' + sub + '</div></li>';
    }).join("");
    slot.outerHTML = '<a class="skip-link" href="#isi">Lewati ke konten</a><header class="site-header"><div class="container-lebar site-header__bar">' +
      '<a class="brand" href="' + H("index.html") + '" aria-label="' + esc(cfg.nama || "SPM") + ' — Beranda"><img src="' + H("images/logo/logo-spm-trim-560.png") + '" alt="Logo SPM Creative Center" width="560" height="236"></a>' +
      '<button class="nav-toggle" type="button" aria-expanded="false" aria-controls="menu-utama"><span class="nav-toggle__label">Menu</span><span class="nav-toggle__bars" aria-hidden="true"></span></button>' +
      '<nav class="nav" id="menu-utama" aria-label="Navigasi utama"><ul class="nav__list">' + items + '</ul></nav></div></header>';
  }

  /* ---------------------------------------------------------- BREADCRUMB */
  function buatCrumb() {
    $$("[data-crumb]").forEach(function (el) {
      var h = '<ol><li><a href="' + H("index.html") + '">Beranda</a></li>';
      if (aktif && aktif.g.href !== "index.html") {
        if (aktif.anak) { h += '<li><a href="' + H(aktif.g.href) + '">' + esc(aktif.g.label) + '</a></li><li aria-current="page">' + esc(aktif.anak.label) + '</li>'; }
        else h += '<li aria-current="page">' + esc(aktif.g.label) + '</li>';
      }
      el.setAttribute("aria-label", "Breadcrumb");
      el.innerHTML = h + "</ol>";
    });
  }

  /* ---------------------------------------------------------- KARTU HALAMAN INDUK */
  function buatHub() {
    $$("[data-hub]").forEach(function (el) {
      var g = NAV.filter(function (x) { return x.id === el.getAttribute("data-hub"); })[0];
      if (!g) return;
      var warna = (g.warna || ["f-tari", "f-batik", "f-kuba", "f-fashion", "f-lukis", "f-tari"]);
      el.innerHTML = g.children.map(function (c, i) {
        return '<a class="kartu ' + warna[i % warna.length] + ' reveal" href="' + H(c.href) + '" style="--delay:' + (i * 0.05).toFixed(2) + 's"><span class="kartu__isi"><span class="kartu__no">0' + (i + 1) + '</span><h3>' + esc(c.label) + '</h3><p>' + esc(c.desc || "") + '</p></span><span class="kartu__lihat">Buka halaman ' + ARROW + '</span></a>';
      }).join("");
    });
  }

  /* ---------------------------------------------------------- PAGER (sebelumnya / berikutnya) */
  function buatPager() {
    $$("[data-pager]").forEach(function (el) {
      if (!aktif || !aktif.anak) return;
      var a = aktif.g.children, i = aktif.idx;
      var prev = a[(i - 1 + a.length) % a.length], next = a[(i + 1) % a.length];
      el.innerHTML = '<a class="pager__link" href="' + H(prev.href) + '"><span class="pager__arah">← Sebelumnya</span><span class="pager__nama">' + esc(prev.label) + '</span></a>' +
        '<a class="pager__link pager__link--next" href="' + H(next.href) + '"><span class="pager__arah">Berikutnya →</span><span class="pager__nama">' + esc(next.label) + '</span></a>';
    });
  }

  /* ---------------------------------------------------------- FOOTER (kontak singkat) */
  function buatFooter() {
    var slot = $("#footer-slot"); if (!slot) return;
    var menu = NAV.map(function (g) { return '<li><a href="' + H(g.href) + '">' + esc(g.label) + '</a></li>'; }).join("");
    slot.outerHTML = '<footer class="footer"><div class="container footer__grid">' +
      '<div><a class="footer__logo" href="' + H("index.html") + '" aria-label="Beranda"><img src="' + H("images/logo/logo-spm-trim-560.png") + '" alt="Logo SPM Creative Center" width="560" height="236" loading="lazy"></a>' +
      '<p class="footer__nama">' + esc(cfg.nama) + '</p><p class="footer__tag">' + esc(cfg.slogan) + '</p></div>' +
      '<div class="footer__kontak"><h2 class="footer__judul">Kontak singkat</h2>' +
      '<address data-alamat>' + esc(cfg.alamat) + '</address>' +
      '<ul class="footer__daftar" data-kontak-footer>' +
'<li><span>WhatsApp Siti Sa’adah</span> <a class="footer__wa" href="https://wa.me/6282331529160?text=Halo%20SPM%20Creative%20Center%2C%20saya%20ingin%20mengetahui%20informasi%20tentang%20SPM%20Creative%20Center." target="_blank" rel="noopener">0823 3152 9160</a></li>' +
'<li><span>WhatsApp Siti Sa’adah</span> <a class="footer__wa" href="https://wa.me/62881026086432?text=Halo%20SPM%20Creative%20Center%2C%20saya%20ingin%20mengetahui%20informasi%20tentang%20SPM%20Creative%20Center." target="_blank" rel="noopener">0881 0260 86432</a></li>' +
'<li><span>WhatsApp Chinthia</span> <a class="footer__wa" href="https://wa.me/62881026175997?text=Halo%20SPM%20Creative%20Center%2C%20saya%20ingin%20mengetahui%20informasi%20tentang%20SPM%20Creative%20Center." target="_blank" rel="noopener">0881 0261 75997</a></li>' +
'<li><span>Email</span> <a href="mailto:sanggarspm@gmail.com">sanggarspm@gmail.com</a></li>' +
'</ul>' +
      '<ul class="socials" data-socials hidden></ul></div>' +
      '<div><h2 class="footer__judul">Jelajahi</h2><ul class="footer__menu">' + menu + '</ul></div></div>' +
      '<div class="container footer__bawah"><span>© <span id="tahun">2026</span> ' + esc(cfg.nama) + '. Seluruh hak cipta dilindungi.</span><a href="#isi">Kembali ke atas ↑</a></div></footer>';
  }

  /* ---------------------------------------------------------- INTERAKSI MENU */
  function interaksiNav() {
    var toggle = $(".nav-toggle"), nav = $("#menu-utama");
    if (!toggle || !nav) return;
    var mobile = window.matchMedia("(max-width: 1099px)");
    var grup = $$(".has-sub", nav).map(function (li) { return { li: li, btn: $(".nav__sub-btn", li), timer: 0 }; });

    function setMenu(buka) {
      toggle.setAttribute("aria-expanded", String(buka));
      $(".nav-toggle__label", toggle).textContent = buka ? "Tutup" : "Menu";
      nav.classList.toggle("is-open", buka);
      body.classList.toggle("menu-open", buka);
      if (buka && mobile.matches) grup.forEach(function (g) { if (g.li.querySelector('[aria-current="page"]')) setSub(g, true); });
    }
    function setSub(g, buka) { g.li.classList.toggle("is-open", buka); g.btn.setAttribute("aria-expanded", String(buka)); }
    function tutupSemua(kecuali) { grup.forEach(function (g) { if (g !== kecuali) setSub(g, false); }); }

    toggle.addEventListener("click", function () { setMenu(toggle.getAttribute("aria-expanded") !== "true"); });
    grup.forEach(function (g) {
      g.btn.addEventListener("click", function (e) { e.stopPropagation(); var b = !g.li.classList.contains("is-open"); if (!mobile.matches) tutupSemua(g); setSub(g, b); });
      g.li.addEventListener("mouseenter", function () { if (mobile.matches) return; clearTimeout(g.timer); tutupSemua(g); setSub(g, true); });
      g.li.addEventListener("mouseleave", function () { if (mobile.matches) return; g.timer = setTimeout(function () { setSub(g, false); }, 180); });
      g.li.addEventListener("focusout", function (e) { if (!mobile.matches && !g.li.contains(e.relatedTarget)) setSub(g, false); });
    });
    document.addEventListener("click", function (e) { if (!mobile.matches && !e.target.closest(".has-sub")) tutupSemua(); });
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape") return;
      var buka = grup.filter(function (g) { return g.li.classList.contains("is-open"); })[0];
      if (buka && !mobile.matches) { setSub(buka, false); buka.btn.focus(); }
      if (toggle.getAttribute("aria-expanded") === "true") { setMenu(false); toggle.focus(); }
    });
    mobile.addEventListener("change", function () { setMenu(false); tutupSemua(); });
  }

  buatHeader(); buatCrumb(); buatHub(); buatPager(); buatFooter(); interaksiNav();
  window.SPM = window.SPM || {};
})();
