# Website Shyeilah Puspita Mandiri – Creative Center

Website multi-halaman (HTML + CSS + JavaScript biasa) dengan dashboard admin berbasis Supabase. Tanpa framework berbayar.

## 1. Struktur
```
index.html, kontak.html
profil/      Tentang Kami, Sejarah, Visi/Misi/Tujuan, Pengelola, Legalitas, Fasilitas
bidang/      Tari, Batik Segiri, UKM KUBA, Fashion & Kostum, Lukis & Kriya
program/     6 program & pelatihan
karya/       Galeri, Katalog Batik, Katalog Kostum, Katalog Kriya, Dokumentasi
kemitraan/   Jejaring, Pendidikan, Industri, Pemerintah, CSR, Penawaran
admin/       Dashboard admin (tidak ada di menu pengunjung)
css/         base.css (7 warna), components.css, pages.css
js/          nav.js (SATU-SATUNYA daftar menu), layout.js (header, footer, breadcrumb),
             config.js (WhatsApp/email/sosial), supabase-config.js, supabase-lite.js,
             data.js (konten dinamis), main.js
supabase/    schema.sql
images/      logo, placeholder, folder foto asli
```

## 2. Menjalankan
Buka folder di VS Code → ekstensi **Live Server** → klik kanan `index.html` → *Open with Live Server*.

## 3. Mengaktifkan admin dan penyimpanan
Ikuti **SETUP-BACKEND.md**. Tanpa itu, website tampil dengan konten bawaan dan admin menyatakan backend belum terhubung.

## 4. Mengganti foto statis
Lihat `SHOT-LIST.md`: simpan foto dengan nama persis di folder yang tertera (jpg/jpeg/png/webp); placeholder otomatis berganti. Karya dan katalog diunggah lewat admin.

## 5. Konten yang dikelola dari admin
Legalitas, Pencapaian, Pengelola & Tim, Fasilitas & Sumber Daya, Produk UMKM KUBA, dan Info Kontak (WhatsApp, telepon, email, sosial media) ditambah/diubah di dashboard admin; website langsung mengikuti.
**Repertoar Sanggar** (halaman Sanggar Tari: nama tari, deskripsi, foto, video YouTube, urutan) juga dikelola di admin, menu *Sanggar Tari > Repertoar Sanggar*. Karya lukis di halaman **Lukis & Kriya** diambil dari *Galeri Karya* (kategori Lukisan; maksimal 4 tampil, selebihnya lewat tautan ke Galeri Karya). Lukis tidak memiliki katalog; hanya Kriya yang memakai Katalog.

## 5b. WhatsApp, email, sosial (cara lama)
Isi lewat admin → Pengaturan, atau `js/config.js`. Selama kosong, tombol WhatsApp nonaktif dan tidak ada nomor yang ditampilkan.

## 6. Mengubah menu
Ubah hanya di `js/nav.js` (menu, dropdown, breadcrumb, footer ikut berubah). Halaman baru perlu berkas HTML dengan `data-root` dan `data-halaman` seperti halaman lain.

## 7. Teks yang perlu dikonfirmasi
Cari `PERLU DIKONFIRMASI` (Ctrl+Shift+F), lengkapi, lalu hapus penandanya sebelum publikasi. Ejaan resmi: **Shyeilah**. Masih perlu dikonfirmasi: nama sanggar pada repertoar tari (Shyeilah/Selapuspita) dan harga batik "Rp75 ribu hingga jutaan".

## 8. Publikasi
Unggah seluruh folder ke hosting statis (GitHub Pages, Netlify, dll). `robots.txt` meminta mesin pencari tidak mengindeks /admin/ (bukan pengamanan; keamanan ada pada login Supabase + RLS).
