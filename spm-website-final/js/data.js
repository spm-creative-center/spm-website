/* =====================================================================
   SPM CREATIVE CENTER — data.js
   Menampilkan konten yang DIPUBLIKASIKAN dari dashboard admin (Supabase)
   pada halaman website yang sesuai. Jika backend belum dikonfigurasi,
   atau belum ada konten terbit, tampilan bawaan (placeholder) tetap dipakai.

   Pemakaian di HTML:
   <div data-konten="karya" data-kategori="tari" data-limit="4" data-mode="galeri">
     ...isi bawaan (data-fallback)...
   </div>
   ===================================================================== */
(function () {
  "use strict";
  var cfg = window.SPM_CONFIG || {};
  var db = window.SPMDB;
  var root = document.body.getAttribute("data-root") || "";
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  window.SPM = window.SPM || {};

  var LABEL = {
    tari: "Tari", batik: "Batik", lukisan: "Lukisan", "batik-tekstil": "Batik & tekstil", "desain-busana": "Desain busana", kostum: "Kostum", busana: "Kostum", lukis: "Lukis", kriya: "Kriya", dokumentasi: "Dokumentasi",
    kain: "Kain batik", "busana-batik": "Busana batik", "aksesori-batik": "Aksesori & suvenir",
    "kostum-tari": "Kostum tari", "kostum-tradisional": "Kostum tradisional", "kostum-karnaval": "Kostum karnaval", persewaan: "Persewaan kostum",
    aksesori: "Aksesori", kristik: "Kristik", kerajinan: "Kerajinan tangan",
    "kegiatan-sanggar": "Kegiatan sanggar", pelatihan: "Pelatihan", pkl: "PKL", pertunjukan: "Pertunjukan", kolaborasi: "Kolaborasi", "pemberdayaan-umkm": "Pemberdayaan & UMKM", "pemasaran-digital": "Pemasaran digital", "tenaga-kerja": "Calon tenaga kerja",
    "pendidikan-pelatihan": "Pendidikan & pelatihan", "seni-tari-budaya": "Seni tari & budaya", "pemberdayaan-umkm": "Pemberdayaan & UMKM",
    "pemasaran-digital": "Pemasaran digital", "tenaga-kerja": "Calon tenaga kerja",
    jejaring: "Jejaring", pendidikan: "Pendidikan", industri: "Industri & dunia usaha", "pemerintah-komunitas": "Pemerintah & komunitas", csr: "CSR & pemberdayaan",
    ruang: "Ruang & tempat", perlengkapan: "Perlengkapan", sdm: "Sumber daya manusia",
    akta: "Akta & badan hukum", izin: "Perizinan usaha", haki: "HAKI / merek / motif", sertifikat: "Sertifikat",
    penghargaan: "Penghargaan & prestasi", media: "Liputan media",
    makanan: "Makanan & minuman", fashion: "Fashion & tekstil", perawatan: "Kecantikan & perawatan", jasa: "Jasa",
    "karya-tari": "Karya tari", "tari-tradisional": "Tari tradisional", "tari-kreasi": "Tari kreasi",
    lainnya: "Lainnya"
  };
  var NAMA_KONTAK = { whatsapp: "WhatsApp", telepon: "Telepon", email: "Email", instagram: "Instagram", facebook: "Facebook", tiktok: "TikTok", youtube: "YouTube", telegram: "Telegram", website: "Website", lainnya: "Lainnya" };
  var SOSMED = ["instagram", "facebook", "tiktok", "youtube", "telegram", "website"];
  var BERURUT = { tim: 1, kontak: 1, fasilitas: 1, repertoar: 1 };
  var ART = { karya: "tari", batik: "batik", busana: "fashion", kriya: "kriya", dokumentasi: "dokumentasi", program: "komunitas", kemitraan: "komunitas", legalitas: "dokumentasi", pencapaian: "dokumentasi", fasilitas: "komunitas", kuba: "komunitas", tim: "potret", repertoar: "tari" };
  var cache = {}, ITEM = {};
  // Klasifikasi Katalog Batik (disimpan pada produk sebagai extra.kelas = "1" | "2" | "3")
  var KELAS = {
    "1": { no: "Kelas 1", nama: "Eksklusif", harga: "Rp750.000–Rp10.000.000" },
    "2": { no: "Kelas 2", nama: "Batik Tulis Pesanan", harga: "Rp250.000–Rp1.500.000" },
    "3": { no: "Kelas 3", nama: "Batik Cap", harga: "Mulai Rp75.000" }
  };
  function kelasDari(it) { return it && it.tipe === "batik" && it.extra && KELAS[it.extra.kelas] ? KELAS[it.extra.kelas] : null; }
  // teks.js (deskripsi berformat) dimuat otomatis bila halaman belum memuatnya
  if (!window.SPMTeks) { var st = document.createElement("script"); st.src = root + "js/teks.js"; document.head.appendChild(st); }
  function polos(s) { return window.SPMTeks ? window.SPMTeks.polos(s) : String(s || "").replace(/\*\*/g, "").replace(/^\s*(#{1,6}|[-*•])\s+/gm, ""); }

  function el(tag, cls, teks) { var e = document.createElement(tag); if (cls) e.className = cls; if (teks != null) e.textContent = teks; return e; }
  function label(k) { return LABEL[k] || k || ""; }
  function tgl(s) { try { return new Date(s + "T00:00:00").toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }); } catch (e) { return s; } }
  function aman(u) { return /^https:\/\//i.test(u || "") ? u : ""; }
  function potong(s, n) { s = String(s || ""); return s.length > n ? s.slice(0, n - 1).trim() + "…" : s; }

  function noUrut(r) { var u = r.extra && r.extra.urutan; return u == null || u === "" ? 99999 : Number(u); }
  function ambil(tipe) {
    if (!cache[tipe]) cache[tipe] = db.pilih("konten", "tipe=eq." + encodeURIComponent(tipe) + "&status=eq.terbit&order=tanggal.desc,dibuat.desc&limit=300").then(function (rows) {
      return rows && BERURUT[tipe] ? rows.slice().sort(function (a, b) { return (noUrut(a) - noUrut(b)) || (String(a.dibuat) < String(b.dibuat) ? -1 : 1); }) : rows;
    }).catch(function () { return null; });
    return cache[tipe];
  }
  function digitWA(v) { var d = String(v || "").replace(/\D/g, ""); if (d.charAt(0) === "0") d = "62" + d.slice(1); return d; }

  function nomorWA() { return String(cfg.whatsapp || "").replace(/\D/g, ""); }
  function tautanTanya(judul) {
    var n = nomorWA();
    if (n) return { href: "https://wa.me/" + n + "?text=" + encodeURIComponent("Halo SPM Creative Center, saya ingin bertanya tentang: " + judul), teks: "Tanya via WhatsApp", luar: true };
    return { href: root + "kontak.html", teks: "Tanya lewat halaman Kontak", luar: false };
  }

  var KLIK = { galeri: 1, kartu: 1, katalog: 1, terbaru: 1, dokumen: 1, fasilitas: 1 };
  function gambar(it, mode) {
    var rasio = mode === "mitra" ? "1 / 1" : (mode === "terbaru" || mode === "dokumen" || mode === "fasilitas" ? "4 / 3" : "4 / 5");
    var fig = el("figure", "foto reveal is-in" + (mode === "dokumen" ? " foto--dokumen" : ""));
    fig.style.setProperty("--rasio", rasio);
    var box = el("div", "foto__box"), media = el("div", "foto__media");
    var u = aman(it.gambar_url);
    if (u) { var im = el("img", "foto__img"); im.src = u; im.alt = it.judul || ""; im.loading = "lazy"; im.decoding = "async"; media.appendChild(im); }
    else {
      var ph = el("div", "ph"), a = el("img", "ph__art"); a.src = root + "images/placeholder/" + (ART[it.tipe] || "tari") + ".svg"; a.alt = "";
      ph.appendChild(a); ph.appendChild(el("span", "ph__tag", "Foto belum diunggah")); media.appendChild(ph);
    }
    if (KLIK[mode]) {
      var b = el("button", "foto__buka"); b.type = "button"; b.setAttribute("aria-label", "Lihat detail: " + it.judul);
      media.appendChild(b); fig.classList.add("foto--klik");
    }
    box.appendChild(media); fig.appendChild(box);
    return fig;
  }

  function kartu(it, mode) {
    var fig = gambar(it, mode);
    fig.setAttribute("data-kategori", it.kategori || "");
    fig.setAttribute("data-alt", it.judul || "");
    if (it.id) fig.setAttribute("data-id", it.id);
    var cap = el("figcaption");
    if (it.kategori) cap.appendChild(el("span", "foto__kat", label(it.kategori)));
    var kl = kelasDari(it);
    if (kl && mode === "katalog") { fig.setAttribute("data-kelas", it.extra.kelas); cap.appendChild(el("span", "foto__kelas kelas-" + it.extra.kelas, kl.no + " · " + kl.nama)); }
    cap.appendChild(el("span", "foto__judul", it.judul));
    var ex = it.extra || {};
    if (it.pembuat && (mode === "galeri" || mode === "katalog")) cap.appendChild(el("span", "foto__ket", "oleh " + it.pembuat));
    else if (it.deskripsi) cap.appendChild(el("span", "foto__ket", potong(polos(it.deskripsi), mode === "galeri" ? 90 : 200)));
    if (mode === "terbaru" || mode === "program") cap.appendChild(el("span", "foto__ket foto__tgl", tgl(it.tanggal)));
    if (it.harga && mode === "katalog") cap.appendChild(el("span", "foto__harga", it.harga));
    else if (kl && mode === "katalog") cap.appendChild(el("span", "foto__kisaran", kl.harga));
    if (mode === "program") {
      if (ex.jadwal) cap.appendChild(el("span", "foto__ket", "Jadwal: " + ex.jadwal));
      if (ex.sasaran) cap.appendChild(el("span", "foto__ket", "Sasaran: " + ex.sasaran));
    }
    if (mode === "dokumen") {
      var infoD = [ex.penerbit || ex.penyelenggara, it.tanggal ? tgl(it.tanggal) : ""].filter(Boolean).join(" · ");
      if (infoD) cap.appendChild(el("span", "foto__ket foto__tgl", infoD));
      if (ex.nomor) cap.appendChild(el("span", "foto__ket", "No. " + ex.nomor));
    }
    if (mode === "fasilitas" && ex.kapasitas) cap.appendChild(el("span", "foto__ket foto__tgl", ex.kapasitas));
    if (mode === "mitra") {
      var info = [ex.bentuk, ex.tahun].filter(Boolean).join(" · ");
      if (info) cap.appendChild(el("span", "foto__ket", info));
    }
    if (it.tipe === "dokumentasi" && TAUTAN_PROGRAM[it.kategori]) {
      var rel = el("a", "link-panah dokumentasi__program", "Lihat programnya: " + TAUTAN_PROGRAM[it.kategori][1]);
      rel.href = root + TAUTAN_PROGRAM[it.kategori][0].replace(/^\.\.\//, ""); cap.appendChild(rel);
    }
    fig.appendChild(cap);
    return fig;
  }

  var TAUTAN_PROGRAM = {
    "kegiatan-sanggar": ["../program/seni-tari-budaya.html", "Seni Tari & Budaya"],
    "pertunjukan": ["../program/seni-tari-budaya.html", "Seni Tari & Budaya"],
    "pelatihan": ["../program/pendidikan-pelatihan.html", "Pendidikan & Pelatihan"],
    "pkl": ["../program/pkl.html", "PKL"],
    "pemberdayaan-umkm": ["../program/pemberdayaan-umkm.html", "Pemberdayaan & UMKM"],
    "pemasaran-digital": ["../program/pemasaran-digital.html", "Pemasaran Digital"],
    "tenaga-kerja": ["../program/tenaga-kerja.html", "Calon Tenaga Kerja"],
    "lainnya": ["../program/index.html", "Program & Pelatihan"],
    "kolaborasi": ["../program/index.html", "Program & Pelatihan"]
  };
  function pasangFilterDokumentasi(wadah, rows) {
    if (wadah.getAttribute("data-mode") !== "terbaru" || wadah.getAttribute("data-konten") !== "dokumentasi") return;
    var lama = wadah.parentNode.querySelector(".filter-dokumentasi"); if (lama) lama.remove();
    var bar = el("div", "filter-dokumentasi"); bar.setAttribute("role", "group"); bar.setAttribute("aria-label", "Saring jenis kegiatan");
    var opsi = [["", "Semua"], ["kegiatan-sanggar", "Kegiatan sanggar"], ["pelatihan", "Pelatihan"], ["pkl", "PKL"], ["pertunjukan", "Pertunjukan"], ["kolaborasi", "Kolaborasi"], ["lainnya", "Lainnya"], ["pemberdayaan-umkm", "Pemberdayaan & UMKM"], ["pemasaran-digital", "Pemasaran digital"], ["tenaga-kerja", "Calon tenaga kerja"]];
    opsi.forEach(function (o) {
      var b = el("button", "filter-dokumentasi__tombol", o[1]); b.type = "button"; b.setAttribute("aria-pressed", o[0] === "" ? "true" : "false");
      b.addEventListener("click", function () { $$(".filter-dokumentasi__tombol", bar).forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); }); $$(".foto[data-id]", wadah).forEach(function (fig) { fig.hidden = !!o[0] && fig.getAttribute("data-kategori") !== o[0]; }); });
      bar.appendChild(b);
    });
    wadah.parentNode.insertBefore(bar, wadah);
    var intro = wadah.parentNode.querySelector(".sec-head");
    if (intro && !intro.querySelector(".tautan-program-atas")) { var p = el("p", "tautan-program-atas"); var a = el("a", "link-panah", "Lihat Program & Pelatihan"); a.href = "../program/index.html"; p.appendChild(a); intro.appendChild(p); }
  }
  function render(wadah) {
    var tipe = wadah.getAttribute("data-konten");
    var kat = (wadah.getAttribute("data-kategori") || "").split(",").map(function (x) { return x.trim(); }).filter(Boolean);
    var batas = parseInt(wadah.getAttribute("data-limit") || "0", 10);
    var mode = wadah.getAttribute("data-mode") || "kartu";
    var sudah = wadah.getAttribute("data-mitra") === "sudah";
    return ambil(tipe).then(function (rows) {
      if (!rows) return;
      if (tipe === "tim") return renderTim(wadah, rows);
      if (tipe === "repertoar") return renderRepertoar(wadah, rows);
      var l = rows.filter(function (r) {
        if (kat.length && kat.indexOf(r.kategori) < 0) return false;
        if (sudah && !(r.extra && r.extra.status === "sudah-bermitra")) return false;
        return true;
      });
      if (batas) l = l.slice(0, batas);
      if (!l.length) {
        if (wadah.hasAttribute("data-hide-empty")) { var sectionKosong = wadah.closest("section"); if (sectionKosong) sectionKosong.hidden = true; }
        return;
      }
      if (wadah.hasAttribute("data-hide-empty")) { var sectionAda = wadah.closest("section"); if (sectionAda) sectionAda.hidden = false; }
      $$("[data-fallback]", wadah).forEach(function (n) { n.remove(); });
      $$("[data-hapus-bila-dinamis]", wadah.parentNode).forEach(function (n) { n.remove(); });
      l.forEach(function (it) { wadah.appendChild(kartu(it, mode)); ITEM[it.id] = it; });
      if (tipe === "dokumentasi") pasangFilterDokumentasi(wadah, l);
      wadah.classList.add("is-dinamis");
      if (window.SPM.terapkanFilter) window.SPM.terapkanFilter();
      if (window.SPM.saringKelas && tipe === "batik") window.SPM.saringKelas();
    });
  }

  /* ------------------------------------------------------------ PENGELOLA & TIM */
  function paragrafTeks(teks) {
    if (window.SPMTeks) return window.SPMTeks.render(teks);
    var f = document.createDocumentFragment();
    String(teks || "").split(/\n\s*\n/).forEach(function (p) { if (p.trim()) f.appendChild(el("p", "", p.trim())); });
    return f;
  }
  function renderTim(wadah, rows) {
    var mode = wadah.getAttribute("data-mode"), kat = wadah.getAttribute("data-kategori");
    var l = rows.filter(function (r) { return r.kategori === kat; });
    var seksi = wadah.closest("section");
    if (!l.length) { if (seksi && rows.length && !wadah.hasAttribute("data-opsional")) seksi.hidden = true; return; }
    if (seksi) seksi.hidden = false;
    $$("[data-fallback]", wadah).forEach(function (n) { n.remove(); });
    if (mode === "pendiri") {
      var it = l[0]; ITEM[it.id] = it;
      wadah.textContent = "";
      var utama = el("div", "orang__utama reveal is-in");
      var fig = gambar(it, "pendiri");
      fig.className += " foto--arch foto--blok blok-rose foto--tanpa-cap"; fig.style.setProperty("--rasio", "4 / 5");
      var cap = el("figcaption"); cap.appendChild(el("span", "foto__judul", it.judul)); fig.appendChild(cap);
      var tk = el("div", "orang__teks");
      tk.appendChild(el("p", "orang__peran", (it.extra && it.extra.peran) || "Pendiri"));
      tk.appendChild(el("p", "orang__nama", it.judul));
      if (it.deskripsi) { var dv = el("div", "teks-kaya"); dv.appendChild(paragrafTeks(it.deskripsi)); tk.appendChild(dv); }
      utama.appendChild(fig); utama.appendChild(tk); wadah.appendChild(utama);
      return;
    }
    var judulGrup = { pengelola: "Pengelola" }[kat] || "";
    if (mode === "tim-grup") {
      var warna = wadah.getAttribute("data-warna") || "olive", def = wadah.getAttribute("data-peran-default") || "", grup = {}, urut = [];
      l.forEach(function (it) { var k = ((it.extra && it.extra.peran) || def).trim(); if (!grup[k]) { grup[k] = []; urut.push(k); } grup[k].push(it); });
      urut.forEach(function (k) {
        var li = el("li", "tim__kartu tim__kartu--" + warna + " reveal is-in");
        if (k) li.appendChild(el("span", "orang__peran", k));
        var ul = el("ul", "tim__nama");
        grup[k].forEach(function (it) {
          var x = el("li"); ITEM[it.id] = it;
          if (aman(it.gambar_url)) { var im = el("img", "tim__avatar"); im.src = it.gambar_url; im.alt = ""; im.loading = "lazy"; x.appendChild(im); }
          x.appendChild(el("span", "", it.judul)); ul.appendChild(x);
        });
        li.appendChild(ul); wadah.appendChild(li);
      });
    } else {
      l.forEach(function (it) {
        var li = el("li", "tim__kartu reveal is-in");
        if (aman(it.gambar_url)) { var im = el("img", "tim__foto"); im.src = it.gambar_url; im.alt = "Foto " + it.judul; im.loading = "lazy"; li.appendChild(im); }
        li.appendChild(el("span", "orang__peran", judulGrup || label(kat)));
        li.appendChild(el("strong", "", it.judul));
        if (it.extra && it.extra.peran) li.appendChild(el("span", "", it.extra.peran));
        if (it.deskripsi) li.appendChild(el("span", "tim__ket", potong(polos(it.deskripsi), 160)));
        wadah.appendChild(li);
      });
    }
    wadah.classList.add("is-dinamis");
  }

  /* ------------------------------------------------------------ REPERTOAR SANGGAR (dari admin) */
  function idYoutube(u) {
    try {
      var x = new URL(u), id = "";
      if (x.hostname === "youtu.be") id = x.pathname.slice(1);
      else if (/^(www\.|m\.)?youtube\.com$/.test(x.hostname)) {
        id = x.searchParams.get("v") || "";
        if (!id) { var m = x.pathname.match(/^\/(?:embed|shorts)\/([A-Za-z0-9_-]{11})/); if (m) id = m[1]; }
      }
      return /^[A-Za-z0-9_-]{11}$/.test(id) ? id : "";
    } catch (e) { return ""; }
  }
  function renderRepertoar(wadah, rows) {
    if (!rows.length) return;
    $$("[data-fallback]", wadah).forEach(function (n) { n.remove(); });
    rows.forEach(function (it, i) {
      var ex = it.extra || {};
      var d = el("details", "repertoar-item"); d.setAttribute("name", "repertoar");
      var sm = el("summary");
      sm.appendChild(el("b", "", String(i + 1).padStart(2, "0")));
      sm.appendChild(el("strong", "", it.judul));
      sm.appendChild(el("span", "repertoar-icon", "+"));
      d.appendChild(sm);
      var dt = el("div", "repertoar-detail");
      dt.appendChild(el("p", "repertoar-label", label(it.kategori) || "Karya tari"));
      dt.appendChild(el("h3", "", it.judul));
      if (aman(it.gambar_url)) {
        var fw = el("div", "repertoar-foto"), im = el("img"); im.src = it.gambar_url; im.alt = "Pertunjukan " + it.judul; im.loading = "lazy"; im.decoding = "async";
        fw.appendChild(im); dt.appendChild(fw);
      }
      var vid = idYoutube(ex.youtube_url || "");
      if (it.deskripsi) dt.appendChild(paragrafTeks(it.deskripsi));
      else if (!vid && !aman(it.gambar_url)) dt.appendChild(el("p", "teks-lembut", "Informasi karya ini akan segera dilengkapi."));
      if (vid) {
        dt.appendChild(el("h4", "", "Dokumentasi pertunjukan"));
        var bv = el("div", "repertoar-video"), fr = el("iframe");
        fr.src = "https://www.youtube-nocookie.com/embed/" + vid;
        fr.title = "Pertunjukan " + it.judul; fr.loading = "lazy"; fr.referrerPolicy = "strict-origin-when-cross-origin";
        fr.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"; fr.allowFullscreen = true;
        bv.appendChild(fr); dt.appendChild(bv);
      }
      d.appendChild(dt); wadah.appendChild(d);
    });
    wadah.classList.add("is-dinamis");
  }

  /* ------------------------------------------------------------ KONTAK (daftar dari admin) */
  function tautKontak(r) {
    var v = String((r.extra || {}).nilai || "").trim(), j = r.kategori;
    if (j === "whatsapp") { var d = digitWA(v); return d ? "https://wa.me/" + d + (cfg.pesanWhatsApp ? "?text=" + encodeURIComponent(cfg.pesanWhatsApp) : "") : ""; }
    if (j === "telepon") { var t = v.replace(/[^\d+]/g, ""); return t ? "tel:" + t : ""; }
    if (j === "email") return /^[^@\s]+@[^@\s]+$/.test(v) ? "mailto:" + v : "";
    return aman(v);
  }
  function tampilKontak(r) { var v = String((r.extra || {}).nilai || ""); return SOSMED.indexOf(r.kategori) > -1 ? r.judul : v; }
  function muatKontak() {
    return ambil("kontak").then(function (rows) {
      if (!rows || !rows.length) return;
      var utama = rows.filter(function (r) { return r.kategori === "whatsapp" && r.extra && r.extra.utama; })[0];
      if (utama) cfg.whatsapp = digitWA(utama.extra.nilai);
      var em = rows.filter(function (r) { return r.kategori === "email" && tautKontak(r); })[0];
      if (em) cfg.email = em.extra.nilai;

      var wadah = document.querySelector("[data-kontak-daftar]");
      if (wadah) {
        wadah.textContent = "";
        [["whatsapp", "WhatsApp"], ["telepon", "Telepon"], ["email", "Email"], ["sosial", "Media sosial & website"], ["lainnya", "Lainnya"]].forEach(function (g) {
          var l = rows.filter(function (r) { return (SOSMED.indexOf(r.kategori) > -1 ? "sosial" : r.kategori) === g[0]; });
          if (!l.length) return;
          var baris = el("div", "kontak__baris"), isi = el("div", "kontak__isi"), terakhir = "";
          baris.appendChild(el("span", "kontak__label", g[1]));
          l.forEach(function (r) {
            if (g[0] !== "sosial" && r.judul && r.judul !== terakhir) { var pj = el("p"); pj.appendChild(el("strong", "", r.judul)); isi.appendChild(pj); terakhir = r.judul; }
            var p = el("p"), href = tautKontak(r), teks = tampilKontak(r);
            if (href) { var a = el("a", "", teks); a.href = href; if (/^https?:/.test(href)) { a.target = "_blank"; a.rel = "noopener"; } p.appendChild(a); } else p.textContent = teks;
            isi.appendChild(p);
            if (r.deskripsi) isi.appendChild(el("p", "kontak__ket", r.deskripsi));
          });
          baris.appendChild(isi); wadah.appendChild(baris);
        });
      }

      var ul = document.querySelector("[data-kontak-footer]");
      if (ul) {
        ul.textContent = "";
        rows.filter(function (r) { return ["whatsapp", "telepon", "email"].indexOf(r.kategori) > -1 && tautKontak(r); }).forEach(function (r) {
          var nm = NAMA_KONTAK[r.kategori], li = el("li");
          li.appendChild(el("span", "", r.judul && r.judul.toLowerCase().indexOf(nm.toLowerCase()) > -1 ? r.judul : nm + (r.judul ? " " + r.judul : "")));
          li.appendChild(document.createTextNode(" "));
          var a = el("a", r.kategori === "whatsapp" ? "footer__wa" : "", r.extra.nilai); a.href = tautKontak(r);
          if (/^https?:/.test(a.href)) { a.target = "_blank"; a.rel = "noopener"; }
          li.appendChild(a); ul.appendChild(li);
        });
      }
      var so = rows.filter(function (r) { return SOSMED.indexOf(r.kategori) > -1 && tautKontak(r); });
      var sul = document.querySelector(".footer [data-socials]");
      if (sul && so.length) {
        sul.textContent = ""; sul.removeAttribute("data-socials");
        so.forEach(function (r) { var li = el("li"), a = el("a", "", r.judul || NAMA_KONTAK[r.kategori]); a.href = tautKontak(r); a.target = "_blank"; a.rel = "noopener"; li.appendChild(a); sul.appendChild(li); });
        sul.hidden = false;
      }
      if (window.SPM.kontakUlang) window.SPM.kontakUlang();
    });
  }

  function muatPengaturan() {
    if (!db.ready) return Promise.resolve();
    return db.pilih("pengaturan", "select=kunci,nilai").then(function (rows) {
      (rows || []).forEach(function (r) {
        if (!r.nilai) return;
        if (["instagram", "facebook", "tiktok", "youtube"].indexOf(r.kunci) > -1) { cfg.sosial = cfg.sosial || {}; cfg.sosial[r.kunci] = r.nilai; }
        else cfg[r.kunci] = r.nilai;
      });
      if (window.SPM.kontakUlang) window.SPM.kontakUlang();
    }).catch(function () {});
  }

  /* ------------------------------------------------------------ DETAIL KARYA / PRODUK (dialog) */
  var DEFAULT_CATATAN = "Harga yang tercantum merupakan harga kain batik. Untuk pemesanan dalam bentuk pakaian atau busana jadi, silakan hubungi kami melalui WhatsApp.";
  var DEFAULT_BUSANA = "Dapat dipesan sesuai kebutuhan melalui konsultasi dengan pihak SPM.";
  var dlg, kini = null, daftarKini = [], idxKini = 0, wadahKini = null;

  function bangunDialog() {
    if (dlg) return dlg;
    dlg = el("dialog", "detail"); dlg.id = "detail"; dlg.setAttribute("aria-label", "Detail");
    document.body.appendChild(dlg);
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener("close", function () {
      if (history.replaceState && /item=/.test(location.hash)) history.replaceState(null, "", location.pathname + location.search);
      if (wadahKini) { var b = wadahKini.querySelector(".foto__buka[data-terakhir]"); if (b) { b.removeAttribute("data-terakhir"); b.focus({ preventScroll: true }); } }
    });
    dlg.addEventListener("keydown", function (e) { if (e.key === "ArrowLeft") geser(-1); else if (e.key === "ArrowRight") geser(1); });
    return dlg;
  }

  function pasangGambar(wadah, url, alt, art) {
    wadah.textContent = "";
    var u = aman(url);
    if (u) { var im = el("img"); im.src = u; im.alt = alt || ""; wadah.appendChild(im); }
    else { var a = el("img"); a.src = root + "images/placeholder/" + (art || "tari") + ".svg"; a.alt = ""; wadah.appendChild(a); wadah.appendChild(el("span", "ph__tag", "Foto belum diunggah")); }
  }

  function tombolWA(teks, pesan) {
    var n = nomorWA(), a = el("a", "btn");
    a.textContent = teks;
    if (n) { a.href = "https://wa.me/" + n + "?text=" + encodeURIComponent(pesan); a.target = "_blank"; a.rel = "noopener"; }
    else { a.classList.add("is-disabled"); a.setAttribute("aria-disabled", "true"); a.textContent = teks + " (WhatsApp segera hadir)"; }
    return a;
  }

  function isiDetail(it, fallback) {
    var ex = it.extra || {};
    var batik = it.tipe === "batik";
    var katalog = ["batik", "busana", "kriya", "kuba"].indexOf(it.tipe) > -1;
    var dokumen = ["legalitas", "pencapaian", "fasilitas"].indexOf(it.tipe) > -1;
    var karya = it.tipe === "karya";
    var kembaliKe = karya ? "galeri karya" : (katalog ? "katalog" : "daftar");
    dlg.textContent = "";
    // bar
    var bar = el("div", "detail__bar");
    var kb = el("button", "detail__kembali", "← Kembali ke " + kembaliKe); kb.type = "button"; kb.addEventListener("click", function () { dlg.close(); });
    var nav = el("div", "detail__nav");
    var pb = el("button", "", "←"); pb.type = "button"; pb.setAttribute("aria-label", "Sebelumnya"); pb.addEventListener("click", function () { geser(-1); });
    var nb = el("button", "", "→"); nb.type = "button"; nb.setAttribute("aria-label", "Berikutnya"); nb.addEventListener("click", function () { geser(1); });
    if (daftarKini.length > 1) { nav.appendChild(pb); nav.appendChild(nb); }
    bar.appendChild(kb); bar.appendChild(nav); dlg.appendChild(bar);

    var isi = el("div", "detail__isi");
    // media
    var media = el("div", "detail__media");
    var utama = el("div", "detail__utama"); media.appendChild(utama);
    var art = ART[it.tipe] || "tari";
    var foto = [];
    if (aman(it.gambar_url)) foto.push({ url: it.gambar_url, ket: "Foto utama" });
    (Array.isArray(it.galeri) ? it.galeri : []).forEach(function (g) { if (g && aman(g.url)) foto.push({ url: g.url, ket: karya ? "Proses pembuatan" : "Foto tambahan" }); });
    var insp = (Array.isArray(it.inspirasi) ? it.inspirasi : []).filter(function (g) { return g && aman(g.url); });
    function tampil(i) {
      pasangGambar(utama, foto[i] ? foto[i].url : "", it.judul, art);
      $$(".detail__thumbs button", media).forEach(function (b, n) { b.setAttribute("aria-current", String(n === i)); });
    }
    if (foto.length > 1) {
      var th = el("div", "detail__thumbs"); th.setAttribute("role", "group"); th.setAttribute("aria-label", "Foto lainnya");
      foto.forEach(function (f, i) {
        var b = el("button"); b.type = "button"; b.setAttribute("aria-label", "Tampilkan foto " + (i + 1) + " dari " + foto.length);
        var im = el("img"); im.src = f.url; im.alt = ""; im.loading = "lazy"; b.appendChild(im);
        b.addEventListener("click", function () { tampil(i); }); th.appendChild(b);
      });
      media.appendChild(el("p", "detail__label", karya ? "Foto karya & dokumentasi proses" : (katalog ? "Foto produk" : "Foto lainnya")));
      media.appendChild(th);
    }
    isi.appendChild(media);
    tampil(0);

    // teks
    var t = el("div", "detail__teks");
    if (it.kategori) t.appendChild(el("p", "detail__kat", label(it.kategori) + (it.jenis ? " · " + it.jenis : "")));
    t.appendChild(el("h2", "detail__judul", it.judul));
    if (fallback) t.appendChild(el("p", "catatan", "Ini contoh tampilan. Informasi lengkap (pembuat, deskripsi, harga, dan foto) tampil di sini setelah dipublikasikan lewat dashboard admin."));
    var kd = kelasDari(it);
    if (kd) {
      var kb2 = el("div", "kelas-box kelas-" + it.extra.kelas);
      kb2.appendChild(el("p", "kelas-box__no", kd.no + " · " + kd.nama));
      kb2.appendChild(el("p", "kelas-box__harga", "Kisaran harga kelas ini: " + kd.harga));
      t.appendChild(kb2);
    }
    if (it.harga) { var h = el("p", "detail__harga"); if (batik) h.appendChild(el("small", "", "Harga kain batik")); else h.appendChild(el("small", "", "Harga")); h.appendChild(document.createTextNode(it.harga)); t.appendChild(h); }
    if (it.pembuat) {
      var pm = el("div", "pembuat");
      if (aman(it.pembuat_foto_url)) { var pi = el("img"); pi.src = it.pembuat_foto_url; pi.alt = "Foto " + it.pembuat; pm.appendChild(pi); }
      var pt = el("div"); pt.appendChild(el("p", "pembuat__peran", karya ? "Pembuat karya" : (it.tipe === "kuba" ? "Pelaku usaha (UMKM KUBA)" : "Pembuat / pengrajin"))); pt.appendChild(el("p", "pembuat__nama", it.pembuat));
      pm.appendChild(pt); t.appendChild(pm);
    }
    if (it.deskripsi) {
      if (batik && window.SPMTeks) { var dk = el("div", "detail__desk teks-kaya"); dk.appendChild(window.SPMTeks.render(it.deskripsi)); t.appendChild(dk); }
      else t.appendChild(el("p", "detail__desk", batik ? polos(it.deskripsi) : it.deskripsi));
    }
    // Video YouTube dokumentasi
if (it.tipe === "dokumentasi" && ex.youtube_url) {
  var videoId = "";

  try {
    var urlVideo = new URL(ex.youtube_url);
    if (urlVideo.hostname === "youtu.be") {
      videoId = urlVideo.pathname.slice(1);
    } else if (
      urlVideo.hostname === "www.youtube.com" ||
      urlVideo.hostname === "youtube.com" ||
      urlVideo.hostname === "m.youtube.com"
    ) {
      videoId = urlVideo.searchParams.get("v") || "";
      if (!videoId) {
        var cocok = urlVideo.pathname.match(/^\/(?:embed|shorts)\/([A-Za-z0-9_-]{11})/);
        if (cocok) videoId = cocok[1];
      }
    }
  } catch (e) {}

  if (/^[A-Za-z0-9_-]{11}$/.test(videoId)) {
    var wadahVideo = el("div", "detail__video");
    wadahVideo.appendChild(el("h3", "", "Video Kegiatan"));

    var bingkai = el("div", "detail__video-bingkai");
    var iframe = el("iframe");
    iframe.src = "https://www.youtube-nocookie.com/embed/" + videoId;
    iframe.title = "Video dokumentasi " + (it.judul || "kegiatan");
    iframe.loading = "lazy";
    iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = "strict-origin-when-cross-origin";

    bingkai.appendChild(iframe);
    wadahVideo.appendChild(bingkai);
    t.appendChild(wadahVideo);
  }
}
    var meta = el("dl", "detail__meta");
    function baris(k, v) { if (!v) return; var d = el("div"); d.appendChild(el("dt", "", k)); d.appendChild(el("dd", "", v)); meta.appendChild(d); }
    if (karya && (it.tanggal_mulai || it.tanggal_selesai)) {
      var per = it.tanggal_mulai && it.tanggal_selesai ? tgl(it.tanggal_mulai) + " – " + tgl(it.tanggal_selesai) : (it.tanggal_mulai ? "Mulai " + tgl(it.tanggal_mulai) : "Selesai " + tgl(it.tanggal_selesai));
      baris("Periode pembuatan", per);
    }
    if (!karya && it.tipe === "dokumentasi" && it.tanggal) baris("Tanggal kegiatan", tgl(it.tanggal));
    baris("Bahan & teknik", it.bahan);
    if (dokumen) {
      baris("Nomor dokumen", ex.nomor); baris("Diterbitkan oleh", ex.penerbit); baris("Penyelenggara", ex.penyelenggara); baris("Kapasitas / jumlah", ex.kapasitas);
      if (it.tipe !== "fasilitas" && it.tanggal) baris(it.tipe === "legalitas" ? "Tanggal terbit" : "Tanggal", tgl(it.tanggal));
      baris("Berlaku sampai", ex.berlaku);
    }
    if (meta.children.length) t.appendChild(meta);

    if (batik) {
     var bx = el("section", "beli");bx.appendChild(el("h3", "", "Informasi Pemesanan"));
      var ul = el("ul");
      var l1 = el("li");l1.appendChild(el("strong", "", "Kain Batik: "));l1.appendChild(document.createTextNode(
  it.harga
    ? "Tersedia sebagai kain dengan harga " + it.harga + "."
    : (kd
        ? "Harga mengikuti kelas " + kd.no + " (" + kd.harga + "), serta jenis kain dan detail pengerjaan."
        : "Harga menyesuaikan kelas, jenis kain, dan detail pengerjaan.")
));
     var l2 = el("li");l2.appendChild(el("strong", "", "Busana Batik: "));l2.appendChild(document.createTextNode(
  "Kain batik dapat dipesan menjadi busana dengan model dan ukuran sesuai kebutuhan. Harga dihitung dari harga kain ditambah biaya jasa jahit."
));
      ul.appendChild(l1); ul.appendChild(l2); bx.appendChild(ul);
      bx.appendChild(el("p", "beli__catatan", cfg.batik_catatan_harga || DEFAULT_CATATAN));
      var wa;
      var custom = String(cfg.batik_wa_link || "");
      if (/^https:\/\/(wa\.me|api\.whatsapp\.com)\//i.test(custom)) { wa = el("a", "btn", "Hubungi Kami untuk Pemesanan Busana"); wa.href = custom; wa.target = "_blank"; wa.rel = "noopener"; }
      else wa = tombolWA("Hubungi Kami untuk Pemesanan", "Halo SPM Creative Center, saya ingin memesan busana dari kain batik: " + it.judul);
      bx.appendChild(wa);
      var tanyaB = tombolWA("Tanya atau Pesan Kain Ini", "Halo SPM Creative Center, saya ingin bertanya atau memesan produk batik: " + it.judul); tanyaB.classList.add("btn--garis"); bx.appendChild(tanyaB);
      if (!nomorWA() && !/^https:\/\//i.test(custom)) { var kl = el("a", "link-panah", "Atau buka halaman Kontak"); kl.href = root + "kontak.html"; bx.appendChild(kl); }
      t.appendChild(bx);
    } else if (it.tipe === "kuba") {
      var wk = digitWA(ex.wa), nm = it.pembuat || "penjual";
      if (wk) {
        var pj = el("a", "btn", "Pesan langsung ke " + nm);
        pj.href = "https://wa.me/" + wk + "?text=" + encodeURIComponent("Halo " + nm + ", saya melihat produk " + it.judul + " di website SPM Creative Center (UKM KUBA). Saya ingin bertanya atau memesan."); pj.target = "_blank"; pj.rel = "noopener";
        t.appendChild(pj);
        var tl = tombolWA("Tanya lewat admin SPM", "Halo SPM Creative Center, saya ingin bertanya tentang produk UKM KUBA: " + it.judul); tl.classList.add("btn--garis"); t.appendChild(tl);
      } else t.appendChild(tombolWA("Tanya atau pesan via WhatsApp", "Halo SPM Creative Center, saya ingin bertanya atau memesan produk UKM KUBA: " + it.judul));
    } else if (katalog) {
      var pesanKat = it.tipe === "busana" ? "Halo SPM Creative Center, saya ingin bertanya atau menyewa kostum: " + it.judul
        : it.tipe === "batik" ? "Halo SPM Creative Center, saya ingin bertanya atau memesan produk batik: " + it.judul
        : "Halo SPM Creative Center, saya ingin bertanya tentang produk: " + it.judul;
      t.appendChild(tombolWA("Tanya produk ini via WhatsApp", pesanKat));
    }
    isi.appendChild(t);

    // inspirasi pemakaian
    if (insp.length) {
      var sk = el("section", "detail__inspirasi");
      sk.appendChild(el("h3", "", batik ? "Inspirasi Pemakaian" : "Contoh penggunaan"));
      if (batik) sk.appendChild(el("p", "teks-lembut", "Contoh kain batik ketika sudah dijadikan pakaian."));
      var gr = el("div", "detail__inspirasi-grid");
      insp.forEach(function (g, i) {
        var b = el("button"); b.type = "button"; b.setAttribute("aria-label", "Lihat foto inspirasi " + (i + 1));
        var im = el("img"); im.src = g.url; im.alt = "Inspirasi pemakaian " + it.judul; im.loading = "lazy"; b.appendChild(im);
        b.addEventListener("click", function () { pasangGambar(utama, g.url, "Inspirasi pemakaian " + it.judul, art); $$(".detail__thumbs button", media).forEach(function (x) { x.setAttribute("aria-current", "false"); }); media.scrollIntoView({ behavior: "smooth", block: "start" }); });
        gr.appendChild(b);
      });
      sk.appendChild(gr); isi.appendChild(sk);
    }
    dlg.appendChild(isi);
    isi.scrollTop = 0;
  }

  function buka(it, daftar, i, wadah, fallback) {
    bangunDialog();
    kini = it; daftarKini = daftar || [it]; idxKini = i || 0; wadahKini = wadah || null;
    isiDetail(it, fallback);
    if (!dlg.open) dlg.showModal();
    if (it.id && history.replaceState) history.replaceState(null, "", "#item=" + encodeURIComponent(it.id));
  }
  function geser(d) {
    if (!dlg || daftarKini.length < 2) return;
    idxKini = (idxKini + d + daftarKini.length) % daftarKini.length;
    kini = daftarKini[idxKini]; isiDetail(kini, !!kini.__fallback);
    if (kini.id && history.replaceState) history.replaceState(null, "", "#item=" + encodeURIComponent(kini.id));
  }

  function daftarDari(wadah) {
    return $$("figure[data-id]", wadah).filter(function (f) { return !f.hidden; }).map(function (f) { return ITEM[f.getAttribute("data-id")]; }).filter(Boolean);
  }

  function pasangKlik() {
    document.addEventListener("click", function (e) {
      var fig = e.target.closest("figure[data-id]");
      if (!fig || e.target.closest("a")) return;
      var wadah = fig.closest("[data-konten]"); if (!wadah) return;
      var it = ITEM[fig.getAttribute("data-id")]; if (!it) return;
      var b = fig.querySelector(".foto__buka"); if (b) b.setAttribute("data-terakhir", "1");
      var d = daftarDari(wadah);
      buka(it, d, Math.max(0, d.indexOf(it)), wadah, false);
    });
    // kartu cadangan (tanpa backend) pada katalog: tetap bisa diklik, dengan keterangan jujur
    $$('[data-konten][data-mode="katalog"] [data-fallback]').forEach(function (fig, n) {
      var wadah = fig.closest("[data-konten]"), tipe = wadah.getAttribute("data-konten");
      var it = { id: "", tipe: tipe, kategori: "", judul: (fig.querySelector(".foto__judul") || {}).textContent || "Produk", deskripsi: "", harga: "", extra: {}, galeri: [], inspirasi: [], __fallback: true };
      var media = fig.querySelector(".foto__media");
      var b = el("button", "foto__buka"); b.type = "button"; b.setAttribute("aria-label", "Lihat detail contoh: " + it.judul);
      media.appendChild(b); fig.classList.add("foto--klik");
      b.addEventListener("click", function () { buka(it, [it], 0, wadah, true); });
    });
  }

  function bukaDariHash() {
    var m = /item=([^&]+)/.exec(location.hash); if (!m) return;
    var id = decodeURIComponent(m[1]), it = ITEM[id]; if (!it) return;
    var fig = document.querySelector('figure[data-id="' + id + '"]'), wadah = fig && fig.closest("[data-konten]");
    var d = wadah ? daftarDari(wadah) : [it];
    buka(it, d, Math.max(0, d.indexOf(it)), wadah, false);
  }

  /* Penyaring kelas batik: tombol [data-kelas-filter="1|2|3|semua"] pada halaman Katalog Batik */
  function pasangFilterKelas() {
    var tombol = $$("[data-kelas-filter]"); if (!tombol.length) return;
    var info = document.querySelector("[data-kelas-info]");
    function saring(k, gulir) {
      var wadah = document.querySelector('[data-konten="batik"]'); if (!wadah) return;
      var n = 0;
      $$("figure[data-id]", wadah).forEach(function (f) { var cocok = k === "semua" || f.getAttribute("data-kelas") === k; f.hidden = !cocok; if (cocok) n++; });
      tombol.forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-kelas-filter") === k)); });
      if (info) info.textContent = !wadah.classList.contains("is-dinamis") ? "" : (n ? "Menampilkan " + n + " produk" + (k === "semua" ? "." : " " + KELAS[k].no + ".") : "Belum ada produk yang dipublikasikan pada " + KELAS[k].no + ".");
      if (gulir) { var t = document.getElementById("koleksi"); if (t) t.scrollIntoView({ behavior: "smooth", block: "start" }); }
    }
    window.SPM.saringKelas = function () { var a = tombol.filter(function (b) { return b.getAttribute("aria-pressed") === "true"; })[0]; saring(a ? a.getAttribute("data-kelas-filter") : "semua", false); };
    tombol.forEach(function (b) { b.addEventListener("click", function () { saring(b.getAttribute("data-kelas-filter"), b.hasAttribute("data-kelas-gulir")); }); });
  }

  function mulai() {
    pasangKlik();
    pasangFilterKelas();
    window.addEventListener("hashchange", bukaDariHash);
    if (!db || !db.ready) return;
    var tugas = $$("[data-konten]").map(render);
    var pengaturan = muatPengaturan().then(muatKontak);
    Promise.all(tugas.concat([pengaturan])).then(bukaDariHash);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mulai); else mulai();
})();
