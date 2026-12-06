/* =====================================================================
   SPM CREATIVE CENTER — main.js  (JavaScript vanilla, tanpa library)
   Dipakai semua halaman. Setiap fungsi hanya bekerja jika elemennya ada.
   (Menu, breadcrumb, dan footer ada di layout.js; konten dari admin di data.js)
   1 Kontak dari config   2 Foto asli   3 Reveal   4 Tab alur
   5 Loncat bidang   6 Galeri (filter + lightbox)   7 Formulir
   ===================================================================== */
(function () {
  "use strict";

  var cfg = window.SPM_CONFIG || {};
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var nomorWA = function () { return String(cfg.whatsapp || "").replace(/\D/g, ""); };

  /* ------------------------------------------------------------ 1. KONTAK */
  function initKontak() {
    var nomor = nomorWA();
    $$("[data-wa]").forEach(function (el) {
      if (!nomor) return;
      el.setAttribute("href", "https://wa.me/" + nomor + (function (p) { return p ? "?text=" + encodeURIComponent(p) : ""; })(el.getAttribute("data-pesan") || cfg.pesanWhatsApp));
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener");
      el.removeAttribute("aria-disabled");
      el.classList.remove("is-disabled");
      el.textContent = el.getAttribute("data-label-on") || "WhatsApp";
    });

    // WhatsApp tertulis di halaman kontak hanya setelah diisi
    if (nomor) { $$(".kontak__isi").forEach(function (el) { if (el.textContent.trim() === "Segera hadir" && el.previousElementSibling && /whatsapp/i.test(el.previousElementSibling.textContent)) el.textContent = "Chat langsung lewat tombol di bawah"; }); }

    // email
    $$("[data-email]").forEach(function (el) {
      if (cfg.email && /^[^@\s]+@[^@\s]+$/.test(cfg.email)) {
        var a = document.createElement("a");
        a.href = "mailto:" + cfg.email; a.textContent = cfg.email;
        el.textContent = ""; el.appendChild(a);
      }
    });

    // media sosial: hanya yang terisi
    var nama = { instagram: "Instagram", facebook: "Facebook", tiktok: "TikTok", youtube: "YouTube" };
    $$("[data-socials]").forEach(function (daftar) {
      daftar.innerHTML = "";
      Object.keys(nama).forEach(function (k) {
        var u = cfg.sosial && cfg.sosial[k];
        if (u && /^https?:\/\//i.test(u)) {
          var li = document.createElement("li"), a = document.createElement("a");
          a.href = u; a.target = "_blank"; a.rel = "noopener"; a.textContent = nama[k];
          li.appendChild(a); daftar.appendChild(li);
        }
      });
      if (daftar.children.length) {
        daftar.hidden = false;
        var kosong = daftar.parentNode.querySelector("[data-socials-kosong]");
        if (kosong) kosong.hidden = true;
      }
    });

    var peta = $("#tautan-peta");
    if (peta && cfg.tautanPeta) peta.href = cfg.tautanPeta;
    $$("[data-alamat]").forEach(function (a) { a.textContent = cfg.alamat || ""; });

    var th = $("#tahun");
    if (th) th.textContent = new Date().getFullYear();
  }

  /* ------------------------------------------------------------ 2. FOTO ASLI
     <figure data-photo="images/folder/nama"> : dicoba .jpg .jpeg .png .webp.
     Bila ada, ilustrasi placeholder diganti foto asli. */
  function initFoto() {
    var ekstensi = [".jpg", ".jpeg", ".png", ".webp"];
    function muat(fig) {
      var dasar = fig.getAttribute("data-photo");
      var media = $(".foto__media", fig);
      if (!media || fig.getAttribute("data-dicoba")) return;
      fig.setAttribute("data-dicoba", "1");
      (function coba(i) {
        if (i >= ekstensi.length) return;
        var img = new Image();
        img.onload = function () {
          img.className = "foto__img";
          img.alt = fig.getAttribute("data-alt") || "";
          img.decoding = "async";
          media.insertBefore(img, media.firstChild);
          var ph = $(".ph", media);
          if (ph) ph.remove();
          fig.classList.add("foto--asli");
        };
        img.onerror = function () { coba(i + 1); };
        img.src = dasar + ekstensi[i];
      })(0);
    }
    var figs = $$("figure[data-photo]");
    // dicoba hanya saat mendekati layar, supaya tidak banyak permintaan sia-sia
    if (!("IntersectionObserver" in window)) { figs.forEach(muat); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (x) { if (x.isIntersecting) { io.unobserve(x.target); muat(x.target); } });
    }, { rootMargin: "600px 0px" });
    figs.forEach(function (f) { io.observe(f); });
  }

  /* ------------------------------------------------------------ 4. REVEAL */
  function initReveal() {
    var els = $$(".reveal");
    if (!("IntersectionObserver" in window) || reduceMotion) {
      els.forEach(function (x) { x.classList.add("is-in"); });
      return;
    }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("is-in"); io.unobserve(x.target); } });
    }, { threshold: 0.08, rootMargin: "0px 0px -4% 0px" });
    els.forEach(function (x) { io.observe(x); });
    // jaring pengaman: jika observer tidak jalan, tampilkan semua
    setTimeout(function () { els.forEach(function (x) { if (!x.classList.contains("is-in")) { var r = x.getBoundingClientRect(); if (r.top < window.innerHeight) x.classList.add("is-in"); } }); }, 1200);
  }

  /* ------------------------------------------------------------ 5. TAB ALUR */
  function initTabs() {
    $$("[data-tabs]").forEach(function (root) {
      var tabs = $$("[role='tab']", root);
      if (!tabs.length) return;
      var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute("aria-controls")); });
      var daftar = tabs[0].parentNode;
      function pilih(i, fokus, geser) {
        tabs.forEach(function (t, n) {
          t.setAttribute("aria-selected", String(n === i));
          t.tabIndex = n === i ? 0 : -1;
          t.classList.toggle("is-done", n <= i);
          panels[n].hidden = n !== i;
        });
        if (fokus) tabs[i].focus({ preventScroll: true });
        if (geser && daftar.scrollWidth > daftar.clientWidth) daftar.scrollTo({ left: tabs[i].offsetLeft - 8, behavior: reduceMotion ? "auto" : "smooth" });
      }
      tabs.forEach(function (t, i) {
        t.addEventListener("click", function () { pilih(i, false, true); });
        t.addEventListener("keydown", function (e) {
          var n = tabs.length, k = e.key;
          if (k === "ArrowRight" || k === "ArrowDown") { e.preventDefault(); pilih((i + 1) % n, true, true); }
          else if (k === "ArrowLeft" || k === "ArrowUp") { e.preventDefault(); pilih((i - 1 + n) % n, true, true); }
          else if (k === "Home") { e.preventDefault(); pilih(0, true, true); }
          else if (k === "End") { e.preventDefault(); pilih(n - 1, true, true); }
        });
      });
      pilih(0);
    });
  }

  /* ------------------------------------------------------------ 6. LONCAT BIDANG (sorot chip) */
  function initLoncat() {
    var links = $$(".loncat a");
    if (!links.length || !("IntersectionObserver" in window)) return;
    var peta = {};
    links.forEach(function (a) { peta[a.getAttribute("href").slice(1)] = a; });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (x) {
        var a = peta[x.target.id];
        if (a && x.isIntersecting) { links.forEach(function (l) { l.classList.remove("is-active"); }); a.classList.add("is-active"); }
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    Object.keys(peta).forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
  }

  /* ------------------------------------------------------------ 6. GALERI */
  function initGaleri() {
    var galeri = $("#galeri");
    if (!galeri) return;
    var figs = function () { return $$("figure[data-kategori]", galeri); };
    var tombol = $$(".filter button");
    var info = $("#filter-info");
    var aktifKat = "semua";

    function saring(kat, ubahUrl) {
      aktifKat = kat;
      var n = 0;
      figs().forEach(function (f) {
        var tampil = kat === "semua" || f.getAttribute("data-kategori") === kat;
        f.hidden = !tampil; if (tampil) n++;
      });
      var nama = "";
      tombol.forEach(function (b) {
        var on = b.getAttribute("data-filter") === kat;
        if (on) nama = b.textContent;
        b.setAttribute("aria-pressed", String(on));
      });
      if (info) info.textContent = kat === "semua" ? "Menampilkan semua karya (" + n + ")." : "Menampilkan " + n + " karya: " + nama + ".";
      if (ubahUrl && window.history && history.replaceState) history.replaceState(null, "", kat === "semua" ? location.pathname : "?kat=" + kat);
    }
    window.SPM.terapkanFilter = function () { saring(aktifKat, false); };
    tombol.forEach(function (b) { b.addEventListener("click", function () { saring(b.getAttribute("data-filter"), true); }); });
    var awal = new URLSearchParams(location.search).get("kat");
    var valid = tombol.some(function (b) { return b.getAttribute("data-filter") === awal; });
    saring(valid ? awal : "semua", false);

    // lightbox
    var dlg = $("#lightbox");
    if (!dlg || typeof dlg.showModal !== "function") return;
    var img = $("#lightbox-img"), no = $("#lightbox-no"), jd = $("#lightbox-judul"), kt = $("#lightbox-ket");
    var daftar = [], idx = 0, pemicu = null;
    function tampilkan() {
      var f = daftar[idx];
      var s = $(".foto__img, .ph__art", f);
      img.src = s ? s.currentSrc || s.src : "";
      img.alt = f.getAttribute("data-alt") || "";
      jd.textContent = ($(".foto__judul", f) || {}).textContent || "";
      kt.textContent = ($(".foto__ket", f) || {}).textContent || "";
      no.textContent = (idx + 1) + " / " + daftar.length;
    }
    function geser(d) { idx = (idx + d + daftar.length) % daftar.length; tampilkan(); }
    galeri.addEventListener("click", function (e) {
      var b = e.target.closest(".foto__buka");
      if (!b || b.closest("figure[data-id]")) return; // item dari database memakai halaman detail (data.js)
      pemicu = b;
      daftar = figs().filter(function (f) { return !f.hidden; });
      idx = Math.max(0, daftar.indexOf(b.closest("figure")));
      tampilkan(); dlg.showModal();
    });
    $(".lightbox__tutup", dlg).addEventListener("click", function () { dlg.close(); });
    $(".lightbox__sebelum", dlg).addEventListener("click", function () { geser(-1); });
    $(".lightbox__berikut", dlg).addEventListener("click", function () { geser(1); });
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft") geser(-1); else if (e.key === "ArrowRight") geser(1); });
    dlg.addEventListener("close", function () { if (pemicu) pemicu.focus({ preventScroll: true }); });
  }

  /* ------------------------------------------------------------ 7. FORMULIR
     Setiap <form data-form-pesan data-sumber="..."> :
     - backend Supabase aktif  -> pesan disimpan ke dashboard admin
     - WhatsApp terisi         -> tersedia tautan kirim lewat WhatsApp
     - hanya email terisi      -> membuka aplikasi email
     - semuanya kosong         -> pemberitahuan jujur bahwa belum bisa dikirim */
  function initForm() {
    $$("form[data-form-pesan]").forEach(function (form) {
      var status = $(".form__status", form);
      var sumber = form.getAttribute("data-sumber") || "kontak";
      function pesan(t) { status.textContent = t; status.hidden = false; }
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        if (form.situs && form.situs.value) return; // jebakan spam
        var nama = form.nama.value.trim(), isi = form.pesan.value.trim();
        var perlu = form.keperluan ? form.keperluan.value : "";
        var kontak = form.kontak ? form.kontak.value.trim() : "";
        if (!nama || !isi) { pesan("Mohon isi nama dan pesan terlebih dahulu."); (nama ? form.pesan : form.nama).focus(); return; }
        var teks = "Halo SPM Creative Center, saya " + nama + ".\nKeperluan: " + perlu + (kontak ? "\nKontak: " + kontak : "") + "\n\n" + isi;
        var nomor = nomorWA();
        var tombol = $("button[type=submit]", form);
        if (window.SPMDB && window.SPMDB.ready) {
          tombol.disabled = true;
          window.SPMDB.tambah("pesan", { nama: nama, kontak: kontak, keperluan: perlu, isi: isi, sumber: sumber }, false).then(function () {
            form.reset(); pesan("Terima kasih, pesan Anda sudah kami terima." + (nomor ? " Untuk respons lebih cepat Anda juga bisa menghubungi lewat WhatsApp." : ""));
            if (nomor) { var a = document.createElement("a"); a.href = "https://wa.me/" + nomor + "?text=" + encodeURIComponent(teks); a.target = "_blank"; a.rel = "noopener"; a.textContent = " Buka WhatsApp"; status.appendChild(a); }
          }).catch(function () { pesan("Maaf, pesan belum terkirim. Silakan coba lagi beberapa saat."); }).then(function () { tombol.disabled = false; });
        } else if (nomor) {
          window.open("https://wa.me/" + nomor + "?text=" + encodeURIComponent(teks), "_blank", "noopener");
          pesan("Membuka WhatsApp dengan pesan Anda.");
        } else if (cfg.email) {
          location.href = "mailto:" + cfg.email + "?subject=" + encodeURIComponent("Pesan dari website: " + perlu) + "&body=" + encodeURIComponent(teks);
          pesan("Membuka aplikasi email Anda.");
        } else {
          pesan("Kontak WhatsApp dan email SPM belum diaktifkan, jadi pesan belum bisa dikirim dari sini. Silakan kembali lagi segera.");
        }
      });
    });
  }

  function mulai() {
    window.SPM = window.SPM || {};
    window.SPM.kontakUlang = initKontak;
    initKontak(); initFoto(); initReveal(); initTabs(); initLoncat(); initGaleri(); initForm();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mulai);
  else mulai();
})();
