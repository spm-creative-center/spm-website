/* =====================================================================
   SPM CREATIVE CENTER — admin.js
   Dashboard admin: login (Supabase Auth), kelola konten (tambah, edit,
   hapus, draft/terbit, unggah foto ke Storage), pesan, dan pengaturan.
   Semua teks dari database ditulis lewat textContent (aman dari XSS).
   ===================================================================== */
(function () {
  "use strict";
  var db = window.SPMDB;
  var app = document.getElementById("app");

  /* ------------------------------------------------------------ pembantu DOM */
  function h(tag, attr) {
    var e = document.createElement(tag);
    if (attr) for (var k in attr) {
      if (k === "class") e.className = attr[k];
      else if (k === "text") e.textContent = attr[k];
      else if (k.indexOf("on") === 0) e.addEventListener(k.slice(2), attr[k]);
      else if (attr[k] !== false && attr[k] != null) e.setAttribute(k, attr[k] === true ? "" : attr[k]);
    }
    for (var i = 2; i < arguments.length; i++) {
      var c = arguments[i]; if (c == null || c === false) continue;
      e.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
    }
    return e;
  }
  function kosongkan(n) { while (n.firstChild) n.removeChild(n.firstChild); return n; }
  function tgl(s) { try { return new Date(s).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }); } catch (e) { return s || ""; } }
  function tglWaktu(s) { try { return new Date(s).toLocaleString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }); } catch (e) { return s || ""; } }
  function aman(u) { return /^https:\/\//i.test(u || "") ? u : ""; }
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
  function pesanGalat(err) { return (err && err.message) || "Terjadi kesalahan."; }

  /* ------------------------------------------------------------ definisi konten */
  var KAT = {
    karya: [["lukisan", "Lukisan"],["tari", "Tari"],["lainnya", "Karya seni lainnya"]],    batik: [["kain", "Kain batik"], ["busana-batik", "Busana batik"], ["aksesori-batik", "Aksesori & suvenir"]],
    busana: [["desain-busana", "Busana & pakaian"], ["kostum-tari", "Kostum tari"], ["kostum-tradisional", "Kostum tradisional"], ["kostum-karnaval", "Kostum karnaval"], ["persewaan", "Persewaan kostum"]],
    kriya: [["kriya", "Produk kriya"], ["aksesori", "Aksesori"], ["kristik", "Kristik"], ["kerajinan", "Kerajinan tangan"]],
    dokumentasi: [["kegiatan-sanggar", "Kegiatan sanggar"], ["pelatihan", "Pelatihan"], ["pkl", "PKL"], ["pertunjukan", "Pertunjukan"], ["kolaborasi", "Kolaborasi"], ["pemberdayaan-umkm", "Pemberdayaan & UMKM"], ["pemasaran-digital", "Pemasaran digital"], ["tenaga-kerja", "Calon tenaga kerja"], ["lainnya", "Lainnya"]],
    program: [["pendidikan-pelatihan", "Pendidikan & pelatihan keterampilan"], ["seni-tari-budaya", "Seni tari & budaya"], ["pkl", "Program PKL & pengembangan siswa"], ["pemberdayaan-umkm", "Pemberdayaan masyarakat & UMKM"], ["pemasaran-digital", "Pemasaran digital & kewirausahaan"], ["tenaga-kerja", "Pengembangan calon tenaga kerja"]],
    kemitraan: [["jejaring", "Jejaring"], ["pendidikan", "Kerja sama pendidikan"], ["industri", "Industri & dunia usaha"], ["pemerintah-komunitas", "Pemerintah & komunitas"], ["csr", "CSR & pemberdayaan"]],
    legalitas: [["akta", "Akta & badan hukum"], ["izin", "Perizinan usaha (NIB, dll.)"], ["haki", "HAKI / merek / motif"], ["sertifikat", "Sertifikat lembaga"], ["lainnya", "Lainnya"]],
    pencapaian: [["penghargaan", "Penghargaan & prestasi"], ["pertunjukan", "Pertunjukan & pameran"], ["pelatihan", "Pelatihan & peserta"], ["media", "Liputan media"], ["lainnya", "Lainnya"]],
    tim: [["pengelola", "Pengelola"], ["produksi", "Tim produksi"], ["instruktur", "Instruktur"], ["marketing", "Marketing"], ["pendiri", "Pendiri (profil utama)"]],
    fasilitas: [["ruang", "Ruang & tempat"], ["perlengkapan", "Perlengkapan & peralatan"], ["sdm", "Sumber daya manusia"]],
    kuba: [["makanan", "Makanan & minuman"], ["fashion", "Fashion & tekstil"], ["kriya", "Kriya & kerajinan"], ["perawatan", "Kecantikan & perawatan"], ["jasa", "Jasa"], ["lainnya", "Lainnya"]],
    repertoar: [["karya-tari", "Karya tari"], ["tari-tradisional", "Tari tradisional"], ["tari-kreasi", "Tari kreasi"]],
    kontak: [["whatsapp", "WhatsApp"], ["telepon", "Telepon"], ["email", "Email"], ["instagram", "Instagram"], ["facebook", "Facebook"], ["tiktok", "TikTok"], ["youtube", "YouTube"], ["telegram", "Telegram"], ["website", "Website"], ["lainnya", "Lainnya"]]
  };
  var BERURUTAN = { tim: 1, kontak: 1, fasilitas: 1, repertoar: 1 }; // tampil sesuai nomor urutan, bukan tanggal
  var JENIS = {
    batik: ["Kain batik", "Busana jadi", "Aksesori"],
    busana: ["Busana", "Kostum tari", "Kostum tradisional", "Kostum karnaval", "Sewa kostum", "Aksesori"],
    kriya: ["Produk kriya", "Aksesori", "Kristik", "Produk kreatif lainnya"]
  };
  var KATALOG = { batik: 1, busana: 1, kriya: 1 };
  var TIPE = {
    karya: { label: "Galeri Karya", satu: "karya", nama: "Judul karya", foto: "Foto karya", galeri: "Foto dokumentasi proses pembuatan", pembuat: "Nama pembuat / seniman" },
    batik: { label: "Katalog Batik", satu: "produk batik", nama: "Nama produk", foto: "Foto utama produk (kain)", galeri: "Foto tambahan (berbagai sudut)", pembuat: "Nama pembuat / pengrajin", inspirasi: "Foto inspirasi pemakaian (kain yang sudah dijadikan pakaian)" },
    busana: { label: "Katalog Kostum", satu: "produk kostum", nama: "Nama produk", foto: "Foto utama produk", galeri: "Foto tambahan (berbagai sudut)", pembuat: "Nama pembuat / pengrajin", inspirasi: "Foto contoh penggunaan (produk saat dipakai)" },
    kriya: { label: "Kriya & Aksesori", satu: "produk kriya / aksesori", nama: "Nama produk", foto: "Foto utama produk", galeri: "Foto tambahan (berbagai sudut)", pembuat: "Nama pembuat / pengrajin", inspirasi: "Foto contoh penggunaan" },
    dokumentasi: { label: "Dokumentasi Kegiatan", satu: "dokumentasi", nama: "Judul kegiatan", foto: "Foto utama kegiatan", galeri: "Foto tambahan kegiatan" },
    program: { label: "Program & Pelatihan", satu: "program", nama: "Nama program", foto: "Foto program" },
    kemitraan: { label: "Kemitraan", satu: "mitra", nama: "Nama mitra / lembaga", foto: "Logo / foto mitra" },
    legalitas: { label: "Legalitas", satu: "dokumen legalitas", nama: "Nama dokumen / sertifikat", foto: "Foto atau scan dokumen", fotoCatatan: "Pastikan tulisan terbaca jelas. Foto mendatar atau tegak boleh. Sembunyikan data pribadi yang tidak perlu dipublikasikan.", deskripsi: "Keterangan singkat" },
    pencapaian: { label: "Pencapaian", satu: "pencapaian", nama: "Nama penghargaan / capaian", foto: "Foto sertifikat, piala, atau kegiatan", fotoCatatan: "Foto sertifikat atau dokumentasi saat menerima penghargaan.", galeri: "Foto tambahan (opsional)", deskripsi: "Keterangan singkat" },
    tim: { label: "Pengelola & Tim", satu: "anggota tim", nama: "Nama lengkap", foto: "Foto (opsional)", fotoCatatan: "Boleh dikosongkan. Foto persegi atau tegak paling rapi.", deskripsi: "Profil singkat (opsional)" },
    fasilitas: { label: "Fasilitas & Sumber Daya", satu: "fasilitas / sumber daya", nama: "Nama fasilitas / sumber daya", foto: "Foto utama", fotoCatatan: "Disarankan foto mendatar (4:3).", galeri: "Foto tambahan (opsional)", deskripsi: "Deskripsi" },
    kuba: { label: "Produk UMKM KUBA", satu: "produk KUBA", nama: "Nama produk", foto: "Foto utama produk", fotoCatatan: "Disarankan foto tegak (4:5), minimal 1000 px.", galeri: "Foto tambahan (berbagai sudut)", pembuat: "Nama UMKM / pelaku usaha", pfotoLabel: "Logo atau foto UMKM / pelaku usaha", deskripsi: "Deskripsi produk" },
    repertoar: { label: "Repertoar Sanggar", satu: "repertoar tari", nama: "Nama tari / karya tari", foto: "Foto pertunjukan (opsional)", fotoCatatan: "Boleh dikosongkan. Foto mendatar (4:3) paling rapi.", deskripsi: "Latar belakang, makna, dan karakteristik tari" },
    kontak: { label: "Info Kontak", satu: "kontak", nama: "Nama / label", deskripsi: "Keterangan (opsional)" }
  };
  var URUT = ["legalitas", "pencapaian", "tim", "fasilitas", "repertoar", "karya", "batik", "busana", "kriya", "dokumentasi", "program", "kemitraan", "kuba", "kontak"];
  var GRUP_MENU = [["Profil SPM", ["legalitas", "pencapaian", "tim", "fasilitas"]], ["Sanggar Tari", ["repertoar"]], ["Karya & katalog", ["karya", "batik", "busana", "kriya"]], ["Kegiatan & mitra", ["dokumentasi", "program", "kemitraan"]], ["UKM KUBA", ["kuba"]], ["Website", ["kontak"]]];
  var WARNA = { karya: "var(--burgundy)", batik: "var(--olive)", busana: "var(--rose)", kriya: "var(--plum)", dokumentasi: "var(--blue)", program: "var(--olive)", kemitraan: "var(--blue)", legalitas: "var(--burgundy)", pencapaian: "var(--rose)", tim: "var(--olive)", fasilitas: "var(--plum)", kuba: "var(--blue)", repertoar: "var(--burgundy)", kontak: "var(--olive)" };
  var NAMA_KONTAK = { whatsapp: "WhatsApp", telepon: "Telepon", email: "Email", instagram: "Instagram", facebook: "Facebook", tiktok: "TikTok", youtube: "YouTube", telegram: "Telegram", website: "Website", lainnya: "Lainnya" };

  /* ------------------------------------------------------------ gambar: ubah ukuran + unggah */
  var BARU = []; // path yang diunggah pada form yang sedang terbuka
  function ubahUkuran(file, png) {
    return new Promise(function (ok, gagal) {
      if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return gagal(new Error("Format gambar harus JPG, PNG, atau WEBP."));
      if (file.size > 15 * 1024 * 1024) return gagal(new Error("Ukuran gambar terlalu besar (maks. 15 MB)."));
      var url = URL.createObjectURL(file), im = new Image();
      im.onload = function () {
        var maks = 1600, r = Math.min(1, maks / Math.max(im.naturalWidth, im.naturalHeight));
        var c = document.createElement("canvas"); c.width = Math.max(1, Math.round(im.naturalWidth * r)); c.height = Math.max(1, Math.round(im.naturalHeight * r));
        var x = c.getContext("2d");
        if (!png) { x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); }
        x.drawImage(im, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        c.toBlob(function (b) { b ? ok({ blob: b, type: png ? "image/png" : "image/jpeg", ext: png ? "png" : "jpg" }) : gagal(new Error("Gagal memproses gambar.")); }, png ? "image/png" : "image/jpeg", 0.86);
      };
      im.onerror = function () { URL.revokeObjectURL(url); gagal(new Error("Berkas bukan gambar yang valid.")); };
      im.src = url;
    });
  }
  async function unggahGambar(file, tipe) {
    var png = file.type === "image/png" && tipe === "kemitraan";
    var o = await ubahUkuran(file, png);
    var d = new Date(), bln = d.getFullYear() + String(d.getMonth() + 1).padStart(2, "0");
    var path = tipe + "/" + bln + "/" + Date.now() + "-" + Math.random().toString(36).slice(2, 8) + "." + o.ext;
    var url = await db.unggah(path, o.blob, o.type);
    BARU.push(path);
    return { url: url, path: path };
  }
  async function unggahVideo(file, tipe) {
  if (!/^video\/(mp4|webm)$/.test(file.type)) {
    throw new Error("Format video harus MP4 atau WEBM.");
  }

  if (file.size > 50 * 1024 * 1024) {
    throw new Error("Ukuran video maksimal 50 MB.");
  }

  var d = new Date();
  var bln = d.getFullYear() + String(d.getMonth() + 1).padStart(2, "0");
  var ext = file.type === "video/webm" ? "webm" : "mp4";
  var path = tipe + "/" + bln + "/" + Date.now() + "-" +
    Math.random().toString(36).slice(2, 8) + "." + ext;

  var url = await db.unggah(path, file, file.type);
  BARU.push(path);

  return {
    url: url,
    path: path,
    media_type: "video"
  };
}

  /* komponen unggah foto: satu foto atau banyak foto. Mengembalikan {el, nilai(), } */
 
function bidangFoto(judul, awal, banyak, tipe, catatan, izinkanVideo) {
  var daftar = Array.isArray(awal) ? awal.slice() : (awal && awal.url ? [awal] : []);
  var wadah = h("div", { class: "a-foto__daftar" });
  var status = h("p", { class: "a-prog", "aria-live": "polite" });

  var input = h("input", {
    type: "file",
    accept: izinkanVideo
      ? "image/jpeg,image/png,image/webp,video/mp4,video/webm"
      : "image/jpeg,image/png,image/webp",
    multiple: banyak,
    "aria-label": judul
  });

  function gambarUlang() {
    kosongkan(wadah);

    daftar.forEach(function (f, i) {
      var u = aman(f.url);
      var video = f.media_type === "video";

      var media = video
        ? h("video", {
            src: u,
            controls: true,
            preload: "metadata",
            style: "width:100%;max-height:180px;background:#000"
          })
        : (u ? h("img", { src: u, alt: "" }) : null);

      wadah.appendChild(
        h("div", { class: "a-foto__item" },
          media,
          h("button", {
            type: "button",
            "aria-label": video ? "Hapus video" : "Hapus foto",
            onclick: function () {
              daftar.splice(i, 1);
              gambarUlang();
            }
          }, "✕")
        )
      );
    });
  }

  input.addEventListener("change", async function () {
    var files = Array.prototype.slice.call(input.files || []);
    if (!files.length) return;
    if (!banyak) files = files.slice(0, 1);

    status.textContent = "Mengunggah…";

    try {
      for (var i = 0; i < files.length; i++) {
        var file = files[i];
        status.textContent = "Mengunggah " + (i + 1) + " dari " + files.length + "…";

        var hasil;

        if (file.type.indexOf("video/") === 0) {
          if (!izinkanVideo) {
            throw new Error("Video hanya bisa ditambahkan pada dokumentasi kegiatan.");
          }
          hasil = await unggahVideo(file, tipe);
        } else {
          hasil = await unggahGambar(file, tipe);
          hasil.media_type = "image";
        }

        if (banyak) daftar.push(hasil);
        else daftar = [hasil];
      }

      status.textContent = "Foto/video berhasil diunggah.";
    } catch (err) {
      status.textContent = "";
      status.appendChild(
        h("span", { class: "a-galat", text: pesanGalat(err) })
      );
    }

    input.value = "";
    gambarUlang();
  });

  gambarUlang();

  var el = h("div", { class: "a-foto" },
    h("strong", { text: judul }),
    catatan ? h("small", { text: catatan }) : null,
    wadah,
    input,
    status
  );

  return {
    el: el,
    nilai: function () {
      return banyak ? daftar : (daftar[0] || null);
    }
  };
}


  /* ------------------------------------------------------------ pembangun form */
  function field(label, kontrol, kecil) { return h("label", { class: "a-f" }, label, kontrol, kecil ? h("small", { text: kecil }) : null); }
  function opsi(arr, nilai, kosong) {
    var s = h("select");
    if (kosong) s.appendChild(h("option", { value: "", text: kosong }));
    arr.forEach(function (o) { s.appendChild(h("option", { value: o[0], text: o[1] })); });
    s.value = nilai || (kosong ? "" : arr[0][0]);
    return s;
  }
  function dariTanggal(v) { return v ? String(v).slice(0, 10) : ""; }

  var KELAS_BATIK = [["1", "Kelas 1 — Eksklusif (Rp750.000–Rp10.000.000)"], ["2", "Kelas 2 — Batik Tulis Pesanan (Rp250.000–Rp1.500.000)"], ["3", "Kelas 3 — Batik Cap (mulai Rp75.000)"]];

  /* Editor deskripsi berformat: tebal, subjudul, daftar poin. Tersimpan sebagai teks ringan (lihat js/teks.js). */
  function editorTeks(awal) {
    var akar = h("div", { class: "a-f a-rte" });
    akar.appendChild(h("span", { text: "Deskripsi" }));
    var bar = h("div", { class: "a-rte__bar", role: "toolbar", "aria-label": "Format teks" });
    var area = h("div", { class: "a-rte__area", contenteditable: "true", role: "textbox", "aria-multiline": "true", "aria-label": "Deskripsi" });
    area.appendChild(window.SPMTeks.render(awal));
    function perintah(nama, arg) { area.focus(); try { document.execCommand(nama, false, arg || null); } catch (e) {} hitung(); }
    function subjudul() {
      area.focus();
      var sel = window.getSelection(), n = sel && sel.anchorNode, ada = false;
      while (n && n !== area) { if (n.nodeType === 1 && n.tagName === "H4") { ada = true; break; } n = n.parentNode; }
      perintah("formatBlock", ada ? "p" : "h4");
    }
    function tombol(teks, judul, fn, cls) {
      var b = h("button", { type: "button", class: "a-btn a-btn--garis a-btn--kecil " + (cls || ""), title: judul, "aria-label": judul }, teks);
      b.addEventListener("mousedown", function (e) { e.preventDefault(); });
      b.addEventListener("click", fn); bar.appendChild(b);
    }
    tombol("B", "Tebal", function () { perintah("bold"); }, "a-rte__b");
    tombol("Subjudul", "Jadikan subjudul", subjudul);
    tombol("• Daftar", "Daftar poin", function () { perintah("insertUnorderedList"); });
    tombol("Hapus format", "Hapus format pada teks terpilih", function () { perintah("removeFormat"); });
    var info = h("small", { class: "a-rte__info", "aria-live": "polite" });
    function hitung() { var n = window.SPMTeks.dariEditor(area).length; info.textContent = n + " / 4000 karakter"; info.classList.toggle("a-galat", n > 4000); }
    area.addEventListener("input", hitung);
    // tempel: selalu sebagai teks biasa (penanda **, ##, - dikenali), tanpa gaya dari situs/dokumen lain
    area.addEventListener("paste", function (e) {
      e.preventDefault();
      var t = (e.clipboardData || window.clipboardData).getData("text/plain") || "";
      var tmp = document.createElement("div"); tmp.appendChild(window.SPMTeks.render(t));
      try { document.execCommand("insertHTML", false, tmp.innerHTML); } catch (x) { document.execCommand("insertText", false, t); }
      hitung();
    });
    akar.appendChild(bar); akar.appendChild(area);
    akar.appendChild(h("small", { text: "Blok teks lalu klik B untuk huruf tebal. Klik Subjudul pada baris judul bagian. Klik Daftar untuk butir poin. Tidak perlu mengetik simbol apa pun." }));
    akar.appendChild(info); hitung();
    return { el: akar, get value() { return window.SPMTeks.dariEditor(area); } };
  }

  function bukaForm(tipe, item, selesai) {
    var T = TIPE[tipe], baru = !item; item = item || { tipe: tipe, status: "draft", extra: {}, galeri: [], inspirasi: [] };
    var ex = item.extra || {};
    BARU = [];
    var dlg = h("dialog", { class: "a-modal", "aria-label": (baru ? "Tambah " : "Edit ") + T.satu });
    var galat = h("p", { class: "a-galat", hidden: true, role: "alert" });
    var f = {};
    f.judul = h("input", { type: "text", required: true, maxlength: "200", value: item.judul || "" });
    f.kategori = opsi(KAT[tipe], item.kategori);
    var isi = h("div", { class: "a-modal__isi" });
    isi.appendChild(galat);
    isi.appendChild(field(T.nama + " *", f.judul));
    isi.appendChild(f.kategori && field({ kontak: "Jenis kontak", tim: "Kelompok", fasilitas: "Jenis" }[tipe] || "Kategori", f.kategori, tipe === "tim" ? "Pendiri = profil besar di bagian atas halaman Pengelola & Tim (hanya satu yang tampil)." : null));
    if (tipe === "batik") {
      f.kelas = opsi(KELAS_BATIK, ex.kelas, "Belum diklasifikasikan");
      isi.appendChild(field("Kelas batik", f.kelas, "Menentukan label kelas dan kisaran harga yang tampil di katalog publik. Kosong = tidak ada label kelas."));
    }
    if (KATALOG[tipe]) {
      var dl = h("datalist", { id: "jenis-" + tipe }); JENIS[tipe].forEach(function (j) { dl.appendChild(h("option", { value: j })); });
      f.jenis = h("input", { type: "text", list: "jenis-" + tipe, maxlength: "80", value: item.jenis || "" });
      isi.appendChild(field("Jenis produk", f.jenis, "Pilih dari saran atau ketik sendiri.")); isi.appendChild(dl);
    }
    if (T.foto) {
      f.gambar = bidangFoto(T.foto, item.gambar_url ? { url: item.gambar_url, path: item.gambar_path } : null, false, tipe, T.fotoCatatan || "Disarankan foto tegak (4:5), minimal 1000 px.");
      isi.appendChild(f.gambar.el);
    }
   if (T.galeri) {
  f.galeri = bidangFoto(
    T.galeri,
    item.galeri || [],
    true,
    tipe,
    tipe === "dokumentasi" ? "Bisa memilih foto JPG/PNG/WEBP dan video MP4/WEBM. Maksimal video 50 MB." : "",
    tipe === "dokumentasi"
  );

  isi.appendChild(f.galeri.el);
}
    if (T.pembuat) {
      isi.appendChild(h("p", { class: "a-seksi", text: tipe === "kuba" ? "Pelaku usaha (UMKM)" : "Pembuat" }));
      f.pembuat = h("input", { type: "text", maxlength: "160", value: item.pembuat || "" });
      isi.appendChild(field(T.pembuat, f.pembuat, "Dikosongkan jika belum diketahui. Bagian pembuat tidak ditampilkan bila kosong."));
      f.pfoto = bidangFoto(T.pfotoLabel || "Foto profil pembuat", item.pembuat_foto_url ? { url: item.pembuat_foto_url, path: item.pembuat_foto_path } : null, false, tipe);
      isi.appendChild(f.pfoto.el);
    }
   
isi.appendChild(h("p", { class: "a-seksi", text: "Keterangan" }));
if (tipe === "batik" && window.SPMTeks) {
  var ed = editorTeks(item.deskripsi || "");
  f.deskripsi = ed;
  isi.appendChild(ed.el);
} else {
f.deskripsi = h("textarea", { maxlength: "4000" });
f.deskripsi.value = item.deskripsi || "";

isi.appendChild(field(
  tipe === "karya" ? "Deskripsi / cerita karya" : (T.deskripsi || "Deskripsi"),
  f.deskripsi,
  tipe === "karya"
    ? "Inspirasi, konsep, teknik, dan makna karya."
    : tipe === "batik"
      ? "Jelaskan kelas batik, kisaran harga, pilihan jenis kain, serta ketentuan pemesanan busana."
      : ""
));
}
// Input tautan video YouTube
if (tipe === "dokumentasi" || tipe === "repertoar") {
  f.youtube_url = h("input", {
    type: "url",
    placeholder: "https://youtu.be/xxxxxxxx"
  });
  f.youtube_url.value = (item.extra || {}).youtube_url || "";

  isi.appendChild(field(
    "Tautan video YouTube (opsional)",
    f.youtube_url,
    tipe === "repertoar"
      ? "Tempel tautan video pertunjukan tari dari YouTube. Kosong = bagian video tidak ditampilkan."
      : "Tempel tautan video YouTube kegiatan di sini."
  ));
}

if (tipe === "karya") {
  f.mulai = h("input", { type: "date", value: dariTanggal(item.tanggal_mulai) });
  f.selesai = h("input", { type: "date", value: dariTanggal(item.tanggal_selesai) });
  isi.appendChild(h("div", { class: "a-dua" }, field("Tanggal mulai pembuatan", f.mulai), field("Tanggal selesai pembuatan", f.selesai)));
}

    if (KATALOG[tipe]) {
  // Kolom bahan dan harga tidak digunakan pada katalog batik
  if (tipe !== "batik") {
    f.bahan = h("textarea", { maxlength: "1000" });
    f.bahan.value = item.bahan || "";
    f.bahan.style.minHeight = "5rem";
    isi.appendChild(field("Bahan dan teknik pembuatan", f.bahan));

    f.harga = h("input", {
      type: "text",
      maxlength: "120",
      value: item.harga || "",
      placeholder: "Contoh: Rp350.000"
    });

    isi.appendChild(field("Harga", f.harga,
      "Boleh berupa kisaran harga."
    ));
  }

  f.inspirasi = bidangFoto(
    T.inspirasi,
    item.inspirasi || [],
    true,
    tipe,
    tipe === "batik"
      ? "Foto kain batik yang sudah dijadikan pakaian."
      : ""
  );

  isi.appendChild(f.inspirasi.el);
}
    if (tipe === "legalitas") {
      f.nomor = h("input", { type: "text", maxlength: "160", value: ex.nomor || "" }); f.penerbit = h("input", { type: "text", maxlength: "160", value: ex.penerbit || "" });
      f.berlaku = h("input", { type: "text", maxlength: "80", value: ex.berlaku || "", placeholder: "Contoh: 2030 / seumur hidup" });
      isi.appendChild(h("div", { class: "a-dua" }, field("Nomor dokumen", f.nomor, "Kosongkan bila tidak ingin ditampilkan."), field("Diterbitkan oleh", f.penerbit)));
      isi.appendChild(field("Berlaku sampai", f.berlaku));
    }
    if (tipe === "pencapaian") {
      f.penyelenggara = h("input", { type: "text", maxlength: "200", value: ex.penyelenggara || "" });
      isi.appendChild(field("Penyelenggara / pemberi penghargaan", f.penyelenggara));
    }
    if (tipe === "tim") {
      f.peran = h("input", { type: "text", maxlength: "80", value: ex.peran || "", placeholder: "Contoh: Sekretaris, Batik, Jahit, Tari" });
      isi.appendChild(field("Jabatan / bagian", f.peran, "Pengelola: tulis jabatan (Owner, Sekretaris…). Tim produksi & instruktur: tulis bagian (Batik, Jahit, Tari…); yang bagiannya sama otomatis dikelompokkan."));
    }
    if (tipe === "fasilitas") {
      f.kapasitas = h("input", { type: "text", maxlength: "160", value: ex.kapasitas || "", placeholder: "Contoh: 30 orang / 12 mesin jahit" });
      isi.appendChild(field("Kapasitas / jumlah (opsional)", f.kapasitas));
    }
    if (tipe === "kuba") {
      f.harga = h("input", { type: "text", maxlength: "120", value: item.harga || "", placeholder: "Contoh: Rp25.000 atau Rp20.000–Rp50.000" });
      isi.appendChild(field("Harga", f.harga, "Boleh berupa kisaran harga."));
      f.wa = h("input", { type: "text", maxlength: "40", value: ex.wa || "", placeholder: "Contoh: 0812 3456 7890" });
      isi.appendChild(field("WhatsApp penjual (opsional)", f.wa, "Bila diisi, tombol pesan di website langsung terhubung ke penjual. Kosong = lewat WhatsApp SPM."));
    }
    if (tipe === "kontak") {
      f.nilai = h("input", { type: "text", maxlength: "300", value: ex.nilai || "", required: true });
      isi.appendChild(field("Nomor / alamat email / tautan *", f.nilai, "WhatsApp & telepon: tulis nomor. Email: alamat email. Media sosial & website: tautan lengkap diawali https://"));
      f.utama = h("input", { type: "checkbox" }); f.utama.checked = !!ex.utama;
      isi.appendChild(h("label", { class: "a-f", style: "grid-template-columns:auto 1fr;align-items:center;gap:.6rem;font-weight:500" }, f.utama, "Jadikan WhatsApp utama (dipakai tombol “Hubungi kami” di seluruh website)"));
    }
    if (BERURUTAN[tipe]) {
      f.urutan = h("input", { type: "number", min: "0", max: "9999", step: "1", value: ex.urutan != null ? ex.urutan : "" });
      isi.appendChild(field("Urutan tampil", f.urutan, "Angka kecil tampil lebih dulu. Boleh dikosongkan (akan tampil di bagian akhir)."));
    }
    if (tipe === "legalitas" || tipe === "pencapaian") {
      f.tanggal = h("input", { type: "date", value: dariTanggal(item.tanggal) || new Date().toISOString().slice(0, 10) });
      isi.appendChild(field(tipe === "legalitas" ? "Tanggal terbit" : "Tanggal perolehan / pelaksanaan", f.tanggal, "Dipakai untuk mengurutkan: yang terbaru tampil lebih dulu."));
    }
    if (tipe === "dokumentasi" || tipe === "program") {
      f.tanggal = h("input", { type: "date", value: dariTanggal(item.tanggal) || new Date().toISOString().slice(0, 10) });
      isi.appendChild(field(tipe === "dokumentasi" ? "Tanggal kegiatan" : "Tanggal program / unggah", f.tanggal));
    }
    if (tipe === "program") {
      f.jadwal = h("input", { type: "text", maxlength: "200", value: ex.jadwal || "" }); f.sasaran = h("input", { type: "text", maxlength: "200", value: ex.sasaran || "" });
      isi.appendChild(h("div", { class: "a-dua" }, field("Jadwal", f.jadwal), field("Sasaran peserta", f.sasaran)));
    }
    if (tipe === "kemitraan") {
      f.mstatus = opsi([["sudah-bermitra", "Sudah pernah / sedang bekerja sama"], ["peluang", "Sasaran / peluang (belum bermitra)"]], ex.status || "sudah-bermitra");
      f.bentuk = h("input", { type: "text", maxlength: "200", value: ex.bentuk || "" }); f.tahun = h("input", { type: "text", maxlength: "40", value: ex.tahun || "" });
      isi.appendChild(field("Status kemitraan", f.mstatus, "Hanya yang berstatus “sudah bermitra” tampil sebagai mitra di website."));
      isi.appendChild(h("div", { class: "a-dua" }, field("Bentuk kerja sama", f.bentuk), field("Tahun", f.tahun)));
    }
    if (!baru) isi.appendChild(h("p", { class: "a-meta", text: "Diunggah: " + tglWaktu(item.dibuat) + (item.diubah ? " · Diubah: " + tglWaktu(item.diubah) : "") }));

    var kepala = h("div", { class: "a-modal__kepala" }, h("h2", { text: (baru ? "Tambah " : "Edit ") + T.satu }),
      h("button", { type: "button", class: "a-btn a-btn--garis a-btn--kecil", onclick: function () { batal(); } }, "Tutup"));
    var btnDraft = h("button", { type: "button", class: "a-btn a-btn--garis" }, "Simpan sebagai draft");
    var btnTerbit = h("button", { type: "button", class: "a-btn" }, item.status === "terbit" ? "Simpan (tetap terbit)" : "Simpan & publikasikan");
    var kaki = h("div", { class: "a-modal__kaki" }, h("button", { type: "button", class: "a-btn a-btn--garis", onclick: function () { batal(); } }, "Batal"), btnDraft, btnTerbit);
    dlg.appendChild(kepala); dlg.appendChild(isi); dlg.appendChild(kaki);
    document.body.appendChild(dlg); dlg.showModal();

    function tampilGalat(t) { galat.textContent = t; galat.hidden = false; isi.scrollTop = 0; }
    function tutup() { if (dlg.open) dlg.close(); dlg.remove(); }
    async function batal() {
      // hapus berkas yang terlanjur diunggah tetapi tidak disimpan
      var yangDipakai = pathDipakai(item);
      for (var i = 0; i < BARU.length; i++) if (yangDipakai.indexOf(BARU[i]) < 0) { try { await db.hapusGambar(BARU[i]); } catch (e) {} }
      BARU = []; tutup();
    }
    dlg.addEventListener("cancel", function (e) { e.preventDefault(); batal(); });

    async function simpan(status) {
      galat.hidden = true;
      var judul = f.judul.value.trim();
      if (!judul) { tampilGalat(T.nama + " wajib diisi."); f.judul.focus(); return; }
      if (f.mulai && f.selesai && f.mulai.value && f.selesai.value && f.mulai.value > f.selesai.value) { tampilGalat("Tanggal mulai tidak boleh setelah tanggal selesai."); return; }
      var g = f.gambar ? f.gambar.nilai() : null, pf = f.pfoto ? f.pfoto.nilai() : null;
      var baris = {
        tipe: tipe, kategori: f.kategori.value, judul: judul, deskripsi: f.deskripsi.value.trim(), status: status,
        gambar_url: g ? g.url : "", gambar_path: g ? g.path : "",
        pembuat: f.pembuat ? f.pembuat.value.trim() : "", pembuat_foto_url: pf ? pf.url : "", pembuat_foto_path: pf ? pf.path : "",
        jenis: f.jenis ? f.jenis.value.trim() : "",
bahan: f.bahan ? f.bahan.value.trim() : (item.bahan || ""),
harga: f.harga ? f.harga.value.trim() : (item.harga || ""),
        galeri: f.galeri ? f.galeri.nilai() : [], inspirasi: f.inspirasi ? f.inspirasi.nilai() : [],
        tanggal_mulai: f.mulai && f.mulai.value ? f.mulai.value : null, tanggal_selesai: f.selesai && f.selesai.value ? f.selesai.value : null,
        extra: Object.assign({}, ex)
      };
      if (tipe === "batik") {
        if (baris.deskripsi.length > 4000) { tampilGalat("Deskripsi terlalu panjang (" + baris.deskripsi.length + " dari 4000 karakter). Persingkat teksnya."); return; }
        if (f.kelas && f.kelas.value) baris.extra.kelas = f.kelas.value; else delete baris.extra.kelas;
      }
      if (tipe === "dokumentasi") {
  baris.extra.youtube_url = f.youtube_url.value.trim();
}
      if (tipe === "repertoar") {
        var yt = f.youtube_url.value.trim();
        if (yt && !idYoutube(yt)) { tampilGalat("Tautan YouTube tidak dikenali. Contoh: https://youtu.be/xxxxxxxxxxx atau https://www.youtube.com/watch?v=xxxxxxxxxxx"); f.youtube_url.focus(); return; }
        baris.extra.youtube_url = yt;
      }
      if (tipe === "legalitas") { baris.extra.nomor = f.nomor.value.trim(); baris.extra.penerbit = f.penerbit.value.trim(); baris.extra.berlaku = f.berlaku.value.trim(); }
      if (tipe === "pencapaian") baris.extra.penyelenggara = f.penyelenggara.value.trim();
      if (tipe === "tim") baris.extra.peran = f.peran.value.trim();
      if (tipe === "fasilitas") baris.extra.kapasitas = f.kapasitas.value.trim();
      if (tipe === "kuba") {
        var wk = f.wa.value.trim();
        if (wk) { var dk = wk.replace(/\D/g, ""); if (dk.charAt(0) === "0") dk = "62" + dk.slice(1); if (dk.length < 9 || dk.length > 15) { tampilGalat("Nomor WhatsApp penjual tidak valid."); return; } }
        baris.extra.wa = wk;
      }
      if (tipe === "kontak") {
        var jenis = f.kategori.value, nv = f.nilai.value.trim(), dg = nv.replace(/\D/g, "");
        if (!nv) { tampilGalat("Nomor / alamat / tautan wajib diisi."); f.nilai.focus(); return; }
        if ((jenis === "whatsapp" || jenis === "telepon") && (dg.length < 6 || dg.length > 16)) { tampilGalat("Nomor " + NAMA_KONTAK[jenis] + " tidak valid."); f.nilai.focus(); return; }
        if (jenis === "email" && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(nv)) { tampilGalat("Format email tidak valid."); f.nilai.focus(); return; }
        if (["instagram", "facebook", "tiktok", "youtube", "telegram", "website"].indexOf(jenis) > -1 && !/^https:\/\/[^\s]+$/i.test(nv)) { tampilGalat("Tautan harus diawali https:// (contoh: https://instagram.com/akun)."); f.nilai.focus(); return; }
        if (jenis === "lainnya" && /^https?:/i.test(nv) && !/^https:\/\/[^\s]+$/i.test(nv)) { tampilGalat("Tautan harus diawali https://"); return; }
        baris.extra.nilai = nv;
        if (jenis === "whatsapp" && f.utama.checked) baris.extra.utama = true; else delete baris.extra.utama;
      }
      if (f.urutan) { var un = f.urutan.value.trim(); if (un === "") delete baris.extra.urutan; else baris.extra.urutan = Math.max(0, Math.min(9999, parseInt(un, 10) || 0)); }
      if (f.tanggal && f.tanggal.value) baris.tanggal = f.tanggal.value;
      if (tipe === "program") { baris.extra.jadwal = f.jadwal.value.trim(); baris.extra.sasaran = f.sasaran.value.trim(); }
      if (tipe === "kemitraan") { baris.extra.status = f.mstatus.value; baris.extra.bentuk = f.bentuk.value.trim(); baris.extra.tahun = f.tahun.value.trim(); }
      btnDraft.disabled = btnTerbit.disabled = true;
      try {
        var lama = pathDipakai(item);
        if (baru) await db.tambah("konten", baris, true); else await db.ubah("konten", item.id, baris);
        var kini = pathDipakai(baris);
        for (var i = 0; i < lama.length; i++) if (kini.indexOf(lama[i]) < 0) { try { await db.hapusGambar(lama[i]); } catch (e) {} }
        BARU = []; tutup(); selesai(status === "terbit" ? "Tersimpan dan dipublikasikan." : "Tersimpan sebagai draft.");
      } catch (err) { btnDraft.disabled = btnTerbit.disabled = false; if (err.status === 401) return keluarPaksa(); tampilGalat("Gagal menyimpan: " + pesanGalat(err)); }
    }
    btnDraft.addEventListener("click", function () { simpan("draft"); });
    btnTerbit.addEventListener("click", function () { simpan("terbit"); });
    f.judul.focus();
  }

  function pathDipakai(it) {
    var p = [];
    if (it.gambar_path) p.push(it.gambar_path);
    if (it.pembuat_foto_path) p.push(it.pembuat_foto_path);
    (it.galeri || []).forEach(function (g) { if (g && g.path) p.push(g.path); });
    (it.inspirasi || []).forEach(function (g) { if (g && g.path) p.push(g.path); });
    return p;
  }

  /* ------------------------------------------------------------ tampilan: login */
  function tampilLogin(pesan) {
    kosongkan(app);
    var k = h("div", { class: "a-kartu" }, h("img", { class: "a-logo", src: "../images/logo/logo-spm-trim-560.png", alt: "Logo SPM Creative Center" }), h("h1", { text: "Masuk admin" }));
    if (!db.ready) {
      k.appendChild(h("div", { class: "a-info" }, h("strong", { text: "Backend belum dikonfigurasi." }),
        h("p", { text: "Dashboard ini memerlukan Supabase. Selesaikan langkah berikut (rincian di SETUP-BACKEND.md):" }),
        (function () { var o = h("ol"); ["Buat proyek Supabase (gratis).", "Jalankan supabase/schema.sql di SQL Editor.", "Buat akun admin di Authentication > Users, lalu daftarkan emailnya.", "Isi url dan anonKey di js/supabase-config.js."].forEach(function (t) { o.appendChild(h("li", { text: t })); }); return o; })()));
      k.appendChild(h("a", { class: "a-btn a-btn--garis", href: "../index.html" }, "← Kembali ke website"));
      app.appendChild(h("div", { class: "a-login" }, k)); return;
    }
    var galat = h("p", { class: "a-galat", role: "alert", hidden: !pesan }, pesan || "");
    var em = h("input", { type: "email", required: true, autocomplete: "username" }), pw = h("input", { type: "password", required: true, autocomplete: "current-password" });
    var btn = h("button", { class: "a-btn", type: "submit" }, "Masuk");
    var form = h("form", { class: "a-dua", style: "grid-template-columns:1fr;display:grid;gap:1rem", novalidate: true }, galat, field("Email", em), field("Kata sandi", pw), btn);
    form.addEventListener("submit", async function (e) {
      e.preventDefault(); galat.hidden = true;
      if (!em.value.trim() || !pw.value) { galat.textContent = "Isi email dan kata sandi."; galat.hidden = false; return; }
      btn.disabled = true; btn.textContent = "Memeriksa…";
      try {
        await db.login(em.value.trim(), pw.value);
        if (!(await db.adalahAdmin())) { await db.logout(); throw new Error("Akun ini bukan admin SPM."); }
        mulaiApp();
      } catch (err) { galat.textContent = pesanGalat(err); galat.hidden = false; btn.disabled = false; btn.textContent = "Masuk"; }
    });
    k.appendChild(form);
    k.appendChild(h("a", { class: "link-panah", href: "../index.html" }, "← Kembali ke website"));
    app.appendChild(h("div", { class: "a-login" }, k));
    em.focus();
  }
  function keluarPaksa() { db.logout().then(function () { tampilLogin("Sesi berakhir. Silakan masuk kembali."); }); }

  /* ------------------------------------------------------------ cangkang aplikasi */
  var utama, menuEl, pesanBaru = 0;
  function mulaiApp() {
    kosongkan(app);
    menuEl = h("nav", { class: "a-menu", "aria-label": "Menu admin" });
    var s = db.sesi();
    var side = h("aside", { class: "a-side" }, h("h2", { text: "SPM Admin" }), menuEl,
      h("div", { class: "a-pengguna" }, h("span", { text: (s && s.email) || "" }),
        h("a", { class: "a-btn a-btn--garis a-btn--kecil", href: "../index.html", target: "_blank", rel: "noopener" }, "Lihat website"),
        h("button", { class: "a-btn a-btn--garis a-btn--kecil", type: "button", onclick: function () { db.logout().then(function () { tampilLogin(); }); } }, "Keluar")));
    utama = h("main", { class: "a-utama", id: "utama", tabindex: "-1" });
    app.appendChild(h("div", { class: "a-app" }, side, utama));
    window.onhashchange = rute;
    rute();
  }
  function gambarMenu(aktif) {
    kosongkan(menuEl);
    function tautan(m) {
      var a = h("a", { href: "#/" + m[0], "aria-current": m[0] === aktif ? "page" : false }, m[1]);
      if (m[0] === "pesan" && pesanBaru) a.appendChild(h("span", { class: "a-badge", text: String(pesanBaru) }));
      menuEl.appendChild(a);
    }
    tautan(["ringkasan", "Ringkasan"]);
    GRUP_MENU.forEach(function (g) {
      menuEl.appendChild(h("p", { class: "a-menu__grup", text: g[0] }));
      g[1].forEach(function (t) { tautan([t, TIPE[t].label]); });
    });
    menuEl.appendChild(h("p", { class: "a-menu__grup", text: "Lainnya" }));
    tautan(["pesan", "Pesan & kerja sama"]); tautan(["pengaturan", "Pengaturan"]);
  }
  function rute() {
    var r = (location.hash.replace(/^#\//, "") || "ringkasan");
    gambarMenu(r);
    kosongkan(utama);
    var p;
    if (r === "ringkasan") p = vRingkasan();
    else if (TIPE[r]) p = vKonten(r);
    else if (r === "pesan") p = vPesan();
    else if (r === "pengaturan") p = vPengaturan();
    else p = vRingkasan();
    p.catch(function (err) { if (err && err.status === 401) return keluarPaksa(); utama.appendChild(h("p", { class: "a-galat", text: "Gagal memuat: " + pesanGalat(err) })); });
  }

  /* ------------------------------------------------------------ ringkasan */
  async function vRingkasan() {
    utama.appendChild(h("div", { class: "a-atas" }, h("h1", { text: "Ringkasan" })));
    var konten = await db.pilih("konten", "select=tipe,status,judul,dibuat&order=dibuat.desc&limit=1000", true);
    var pesan = await db.pilih("pesan", "select=status", true);
    pesanBaru = pesan.filter(function (x) { return x.status === "baru"; }).length; gambarMenu("ringkasan");
    var grid = h("div", { class: "a-grid" });
    URUT.forEach(function (t) {
      var l = konten.filter(function (x) { return x.tipe === t; });
      var a = h("a", { class: "a-stat", href: "#/" + t, style: "--c:" + WARNA[t] }, h("strong", { text: String(l.length) }), h("span", { text: TIPE[t].label }),
        h("span", { text: l.filter(function (x) { return x.status === "terbit"; }).length + " terbit · " + l.filter(function (x) { return x.status === "draft"; }).length + " draft" }));
      grid.appendChild(a);
    });
    grid.appendChild(h("a", { class: "a-stat", href: "#/pesan", style: "--c:var(--rose)" }, h("strong", { text: String(pesanBaru) }), h("span", { text: "Pesan baru" }), h("span", { text: pesan.length + " pesan total" })));
    utama.appendChild(grid);
    var pn = h("div", { class: "a-panel" }, h("h2", { text: "Terakhir ditambahkan" }));
    var ul = h("ul", { class: "a-daftar" });
    konten.slice(0, 6).forEach(function (x) { ul.appendChild(h("li", { class: "a-baris", style: "grid-template-columns:1fr" }, h("div", { class: "a-info-baris" }, h("strong", { text: x.judul }), h("span", { class: "a-meta", text: TIPE[x.tipe].label + " · " + tglWaktu(x.dibuat) + " · " + (x.status === "terbit" ? "Terbit" : "Draft") })))); });
    if (!konten.length) ul.appendChild(h("li", { class: "a-kosong", text: "Belum ada konten. Mulai dari menu di samping." }));
    pn.appendChild(ul); utama.appendChild(pn);
  }

  /* ------------------------------------------------------------ daftar + kelola konten */
  var pesanStatus = "";
  async function vKonten(tipe) {
    var T = TIPE[tipe];
    var tombolTambah = h("button", { class: "a-btn", type: "button", onclick: function () { bukaForm(tipe, null, selesai); } }, "+ Tambah " + T.satu);
    utama.appendChild(h("div", { class: "a-atas" }, h("h1", { text: T.label }), tombolTambah));
    if (pesanStatus) { utama.appendChild(h("p", { class: "a-sukses", role: "status", text: pesanStatus })); pesanStatus = ""; }
    var rows = await db.pilih("konten", "tipe=eq." + tipe + "&order=dibuat.desc&limit=500", true);
    if (BERURUTAN[tipe]) {
      var iKat = {}; KAT[tipe].forEach(function (k, i) { iKat[k[0]] = i; });
      var no = function (x) { var u = x.extra && x.extra.urutan; return u == null || u === "" ? 99999 : Number(u); };
      rows.sort(function (a, b) { return (tipe === "repertoar" ? 0 : ((iKat[a.kategori] || 0) - (iKat[b.kategori] || 0))) || (no(a) - no(b)) || (String(a.dibuat) < String(b.dibuat) ? -1 : 1); });
    }
    var cari = h("input", { type: "search", placeholder: "Cari judul…", "aria-label": "Cari judul" });
    var fs = h("select", { "aria-label": "Saring status" }, h("option", { value: "", text: "Semua status" }), h("option", { value: "terbit", text: "Terbit" }), h("option", { value: "draft", text: "Draft" }));
    var fk = h("select", { "aria-label": "Saring kategori" }, h("option", { value: "", text: "Semua kategori" }));
    KAT[tipe].forEach(function (k) { fk.appendChild(h("option", { value: k[0], text: k[1] })); });
    var daftar = h("ul", { class: "a-daftar" });
    var panel = h("div", { class: "a-panel" }, h("div", { class: "a-alat" }, cari, fs, fk, h("span", { class: "a-spasi" }), h("span", { class: "a-meta", id: "jumlah" })), daftar);
    utama.appendChild(panel);
    var namaKat = {}; KAT[tipe].forEach(function (k) { namaKat[k[0]] = k[1]; });
    function gambar() {
      kosongkan(daftar);
      var q = cari.value.trim().toLowerCase();
      var l = rows.filter(function (x) { return (!q || x.judul.toLowerCase().indexOf(q) > -1) && (!fs.value || x.status === fs.value) && (!fk.value || x.kategori === fk.value); });
      panel.querySelector("#jumlah").textContent = l.length + " dari " + rows.length;
      if (!l.length) daftar.appendChild(h("li", { class: "a-kosong", text: rows.length ? "Tidak ada yang cocok." : "Belum ada data. Klik “+ Tambah” untuk memulai." }));
      l.forEach(function (x) {
        var u = aman(x.gambar_url);
        var th = u ? h("img", { class: "a-thumb", src: u, alt: "" }) : h("span", { class: "a-thumb", text: tipe === "kontak" ? (NAMA_KONTAK[x.kategori] || "Kontak") : "Tanpa foto" });
        var xe = x.extra || {};
        var meta = [namaKat[x.kategori] || x.kategori, xe.peran, xe.nilai, xe.nomor ? "No. " + xe.nomor : "", xe.penyelenggara, x.pembuat ? "oleh " + x.pembuat : "", x.harga, tipe === "tim" || tipe === "kontak" || tipe === "fasilitas" ? "" : "Diunggah " + tgl(x.dibuat)].filter(Boolean).join(" · ");
        var info = h("div", { class: "a-info-baris" }, h("span", null, h("span", { class: "a-status a-status--" + x.status, text: x.status === "terbit" ? "Terbit" : "Draft" })), h("strong", { text: x.judul }), h("span", { class: "a-meta", text: meta }));
        var aksi = h("div", { class: "a-aksi" },
          h("button", { class: "a-btn a-btn--garis a-btn--kecil", type: "button", onclick: function () { bukaForm(tipe, x, selesai); } }, "Edit"),
          h("button", { class: "a-btn a-btn--garis a-btn--kecil", type: "button", "data-aksi": "toggle", onclick: async function (e) {
            e.target.disabled = true;
            try { await db.ubah("konten", x.id, { status: x.status === "terbit" ? "draft" : "terbit" }); selesai(x.status === "terbit" ? "Konten disembunyikan (draft)." : "Konten dipublikasikan."); }
            catch (err) { if (err.status === 401) return keluarPaksa(); e.target.disabled = false; alert("Gagal: " + pesanGalat(err)); }
          } }, x.status === "terbit" ? "Sembunyikan" : "Publikasikan"),
          h("button", { class: "a-btn a-btn--bahaya a-btn--kecil", type: "button", "data-aksi": "hapus", onclick: function () { konfirmasiHapus(x, tipe); } }, "Hapus"));
        daftar.appendChild(h("li", { class: "a-baris" }, th, info, aksi));
      });
    }
    [cari, fs, fk].forEach(function (c) { c.addEventListener("input", gambar); });
    gambar();
  }
  function selesai(pesan) { pesanStatus = pesan || ""; rute(); }

  function konfirmasiHapus(x, tipe) {
    var dlg = h("dialog", { class: "a-modal", style: "height:auto;width:min(100vw,30rem)", "aria-label": "Konfirmasi hapus" });
    var btn = h("button", { class: "a-btn a-btn--bahaya", type: "button", "data-aksi": "hapus-ya" }, "Ya, hapus permanen");
    dlg.appendChild(h("div", { class: "a-modal__isi" }, h("h2", { text: "Hapus “" + x.judul + "”?" }), h("p", { text: "Data dan semua fotonya akan dihapus permanen dan tidak dapat dikembalikan. Jika hanya ingin menyembunyikan dari website, gunakan “Sembunyikan”." })));
    dlg.appendChild(h("div", { class: "a-modal__kaki" }, h("button", { class: "a-btn a-btn--garis", type: "button", onclick: function () { dlg.close(); dlg.remove(); } }, "Batal"), btn));
    document.body.appendChild(dlg); dlg.showModal();
    btn.addEventListener("click", async function () {
      btn.disabled = true;
      try {
        await db.hapus("konten", x.id);
        var p = pathDipakai(x); for (var i = 0; i < p.length; i++) { try { await db.hapusGambar(p[i]); } catch (e) {} }
        dlg.close(); dlg.remove(); selesai("Data dihapus.");
      } catch (err) { dlg.close(); dlg.remove(); if (err.status === 401) return keluarPaksa(); alert("Gagal menghapus: " + pesanGalat(err)); }
    });
  }

  /* ------------------------------------------------------------ pesan */
  async function vPesan() {
    utama.appendChild(h("div", { class: "a-atas" }, h("h1", { text: "Pesan & permintaan kerja sama" })));
    var rows = await db.pilih("pesan", "order=dibuat.desc&limit=300", true);
    pesanBaru = rows.filter(function (x) { return x.status === "baru"; }).length; gambarMenu("pesan");
    var panel = h("div", { class: "a-panel" });
    if (!rows.length) panel.appendChild(h("p", { class: "a-kosong", text: "Belum ada pesan." }));
    rows.forEach(function (x) {
      var st = h("select", { "aria-label": "Status pesan" });
      [["baru", "Baru"], ["dibaca", "Sudah dibaca"], ["ditindaklanjuti", "Ditindaklanjuti"]].forEach(function (o) { st.appendChild(h("option", { value: o[0], text: o[1] })); });
      st.value = x.status;
      st.addEventListener("change", async function () { try { await db.ubah("pesan", x.id, { status: st.value }); } catch (e) { alert("Gagal: " + pesanGalat(e)); } });
      var kont = String(x.kontak || ""), balas = null;
      var digit = kont.replace(/\D/g, "");
      if (/^[^@\s]+@[^@\s]+$/.test(kont)) balas = h("a", { class: "a-btn a-btn--garis a-btn--kecil", href: "mailto:" + kont, text: "Balas lewat email" });
      else if (digit.length >= 8) balas = h("a", { class: "a-btn a-btn--garis a-btn--kecil", target: "_blank", rel: "noopener", href: "https://wa.me/" + (digit.charAt(0) === "0" ? "62" + digit.slice(1) : digit), text: "Balas lewat WhatsApp" });
      var hapus = h("button", { class: "a-btn a-btn--bahaya a-btn--kecil", type: "button", onclick: async function () { if (!confirm("Hapus pesan ini?")) return; try { await db.hapus("pesan", x.id); rute(); } catch (e) { alert("Gagal: " + pesanGalat(e)); } } }, "Hapus");
      panel.appendChild(h("article", { class: "a-pesan" + (x.status === "baru" ? " a-pesan--baru" : "") },
        h("strong", { text: x.nama + (x.keperluan ? " — " + x.keperluan : "") }),
        h("span", { class: "a-meta", text: tglWaktu(x.dibuat) + " · dari: " + x.sumber + (kont ? " · kontak: " + kont : "") }),
        h("p", { class: "a-pesan__isi", text: x.isi }),
        h("div", { class: "a-alat" }, st, balas, hapus)));
    });
    utama.appendChild(panel);
  }

  /* ------------------------------------------------------------ pengaturan */
  var DEF_CATATAN = "Harga yang tercantum merupakan harga kain batik. Untuk pemesanan dalam bentuk pakaian atau busana jadi, silakan hubungi kami melalui WhatsApp.";
  var DEF_BUSANA = "Dapat dipesan sesuai kebutuhan melalui konsultasi dengan pihak SPM.";
  async function vPengaturan() {
    utama.appendChild(h("div", { class: "a-atas" }, h("h1", { text: "Pengaturan website" })));
    var rows = await db.pilih("pengaturan", "select=kunci,nilai", true), v = {};
    rows.forEach(function (r) { v[r.kunci] = r.nilai; });
    var n = {};
    function input(k, label, ph, kecil, area) {
      var el = area ? h("textarea", { maxlength: "500", placeholder: ph || "" }) : h("input", { type: "text", maxlength: "500", placeholder: ph || "" });
      el.value = v[k] || ""; n[k] = el; if (area) el.style.minHeight = "6rem";
      return field(label, el, kecil);
    }
    var info = h("p", { class: "a-sukses", role: "status", hidden: true }), galat = h("p", { class: "a-galat", role: "alert", hidden: true });
    var form = h("form", { class: "a-panel", novalidate: true },
      info, galat,
      h("h2", { text: "Kontak" }),
      input("whatsapp", "Nomor WhatsApp resmi SPM", "Contoh: 0812xxxxxxx atau 62812xxxxxxx", "Hanya angka. Awalan 0 otomatis diubah ke 62. Kosongkan bila belum dikonfirmasi: tombol WhatsApp akan tampil “segera hadir”."),
      input("email", "Email SPM", "nama@contoh.id"),
      input("pesanWhatsApp", "Pesan awal WhatsApp", "Halo SPM Creative Center, saya ingin bertanya…"),
      h("h2", { text: "Media sosial" }),
      input("instagram", "Instagram", "https://instagram.com/…"), input("facebook", "Facebook", "https://facebook.com/…"),
      input("tiktok", "TikTok", "https://tiktok.com/@…"), input("youtube", "YouTube", "https://youtube.com/@…"),
      input("tautanPeta", "Tautan Google Maps resmi (opsional)", "https://maps.app.goo.gl/…"),
      h("h2", { text: "Katalog Batik Segiri" }),
      input("batik_catatan_harga", "Keterangan harga kain", DEF_CATATAN, "Catatan yang tampil jelas di setiap detail produk batik. Kosong = memakai kalimat bawaan.", true),
      input("batik_busana_jadi", "Pilihan pemesanan busana jadi", DEF_BUSANA, "Kosong = memakai kalimat bawaan.", true),
      input("batik_wa_link", "Tautan WhatsApp pemesanan busana (opsional)", "https://wa.me/62…", "Kosong = memakai nomor WhatsApp resmi di atas dengan pesan otomatis."),
      h("div", { class: "a-alat" }, h("button", { class: "a-btn", type: "submit" }, "Simpan pengaturan")));
    form.addEventListener("submit", async function (e) {
      e.preventDefault(); info.hidden = galat.hidden = true;
      var out = {}, g = [];
      Object.keys(n).forEach(function (k) { out[k] = n[k].value.trim(); });
      if (out.whatsapp) { var d = out.whatsapp.replace(/\D/g, ""); if (d.charAt(0) === "0") d = "62" + d.slice(1); if (d.length < 9 || d.length > 15) g.push("Nomor WhatsApp tidak valid."); else out.whatsapp = d; }
      if (out.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(out.email)) g.push("Format email tidak valid.");
      ["instagram", "facebook", "tiktok", "youtube", "tautanPeta"].forEach(function (k) { if (out[k] && !/^https:\/\//i.test(out[k])) g.push(k + ": alamat harus diawali https://"); });
      if (out.batik_wa_link && !/^https:\/\/(wa\.me|api\.whatsapp\.com)\//i.test(out.batik_wa_link)) g.push("Tautan WhatsApp pemesanan harus berawalan https://wa.me/ atau https://api.whatsapp.com/");
      if (g.length) { galat.textContent = g.join(" "); galat.hidden = false; return; }
      try { for (var k in out) await db.simpanPengaturan(k, out[k]); info.textContent = "Pengaturan tersimpan. Website memakai nilai ini pada pemuatan halaman berikutnya."; info.hidden = false; n.whatsapp.value = out.whatsapp; }
      catch (err) { if (err.status === 401) return keluarPaksa(); galat.textContent = "Gagal menyimpan: " + pesanGalat(err); galat.hidden = false; }
    });
    utama.appendChild(form);
  }

  /* ------------------------------------------------------------ mulai */
  async function awal() {
    if (!db.ready) return tampilLogin();
    if (db.sesi() && (await db.adalahAdmin())) return mulaiApp();
    if (db.sesi()) await db.logout();
    tampilLogin();
  }
  awal();
})();
