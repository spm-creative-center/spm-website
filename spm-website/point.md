# point.md — progres terakhir SPM Creative Center

Diperbarui: 2026-12-01

## Sudah selesai
- **35 halaman publik** + dashboard admin (`admin/index.html`). Navigasi 7 tab (Beranda, Profil SPM, Bidang Kreatif, Program & Pelatihan, Karya & Katalog, Kemitraan, Kontak); tiap submenu punya halaman sendiri; halaman induk berisi kartu pengelompokan. Daftar menu hanya di `js/nav.js`; header, dropdown (desktop + mobile), breadcrumb, pager, dan footer "kontak singkat" dibuat `js/layout.js`.
- **Warna**: 7 warna resmi (`css/base.css`), warna tetap per bidang.
- **Backend Supabase tanpa library** (`js/supabase-lite.js`): login, REST, Storage. Skema + keamanan RLS di `supabase/schema.sql`. Konfigurasi di `js/supabase-config.js` (kosong: perlu diisi pemilik).
- **Konten dinamis** (`js/data.js`): konten berstatus *terbit* tampil otomatis di Galeri, Katalog (batik/busana/kriya), Dokumentasi, Program, Kemitraan, Beranda. Tanpa backend / tanpa konten: placeholder bawaan.
- **Detail interaktif** karya & produk (dialog): foto utama + galeri, pembuat + foto, deskripsi, periode pembuatan, bahan/teknik, harga, inspirasi pemakaian, deep-link `#item=ID`. Batik Segiri: panel "Pilihan Pembelian", catatan harga kain, tombol "Hubungi Kami untuk Pemesanan Busana" (WhatsApp).
- **Dashboard admin**: ringkasan, CRUD tiap jenis konten, unggah foto (diubah ukuran, disimpan di Storage), draft/publikasi/sembunyikan, hapus (foto ikut terhapus), pesan & kerja sama, pengaturan (WhatsApp, email, sosial, pengaturan khusus batik).
- **Pengujian** (server Supabase tiruan, Playwright): 38 skenario alur admin → database → halaman publik semuanya lulus; crawl 35 halaman desktop + HP.

## Belum / perlu tindakan pemilik
1. Buat proyek Supabase, jalankan `supabase/schema.sql`, buat user admin, daftarkan email di `admin_emails`, isi `js/supabase-config.js` (lihat `SETUP-BACKEND.md`). Belum diuji terhadap Supabase asli (aturan RLS ditulis tetapi hanya diuji lewat tiruan).
2. Nomor WhatsApp **sengaja kosong** sampai dikonfirmasi (isi lewat admin > Pengaturan atau `js/config.js`).
3. Semua penanda `[PERLU DIKONFIRMASI]` (visi/misi, pengelola, legalitas, fasilitas, rincian program, mitra) — cari dengan Ctrl+Shift+F.
4. Foto asli: lihat `SHOT-LIST.md`; konten karya/katalog diunggah lewat admin.

## Pekerjaan berikutnya
- (Selesai) overflow 1 px HP diperbaiki; README ditulis ulang.
- Screenshot & tinjau visual tiap halaman di desktop/tablet/HP; rapikan detail layout.
- Uji dengan Supabase asli setelah dikonfigurasi.

## Pembaruan 2026-12-03 — Katalog Batik
- Dasar: ZIP terbaru dari pengguna (berisi perubahan pengguna: video dokumentasi, bidang/profil, config Supabase, dll.). Generator Python lama TIDAK dipakai lagi; edit langsung file HTML.
- Admin Katalog Batik: editor deskripsi berformat (Tebal, Subjudul, Daftar poin; tempel sebagai teks), pilihan **Kelas batik** (disimpan di `extra.kelas`, tanpa ubah skema database). Harga/bahan lama tidak lagi terhapus saat produk batik diedit.
- Publik: `js/teks.js` (baru) merender deskripsi tanpa simbol mentah; halaman `karya/katalog-batik.html` memiliki bagian Klasifikasi 3 kelas, penyaring kelas, label kelas pada kartu dan detail.
- Catatan: `bidang/batik.html` masih memuat teks lama "Rp75 ribu hingga jutaan" (di luar ruang lingkup).

## Pembaruan 2026-12-03 (2) — Kontak WhatsApp & nama katalog
- WhatsApp utama di `js/config.js` = 6282331529160 (nomor Siti Sa'adah yang sudah ada di halaman Kontak); pesan otomatis per konteks (umum, batik, kostum, kemitraan). Tidak ada "Segera hadir" lagi.
- "Katalog Busana dan Kostum" → "Katalog Kostum" (nav.js, katalog-busana.html, admin.js, data.js, bidang/fashion.html, README, SHOT-LIST). Nama berkas URL tetap `katalog-busana.html`.

## Pembaruan 2026-12-05 — Pengelola & Tim
- `profil/pengelola.html`: tiga bagian baru (Tim Produksi: Batik/Jahit/Payet/Bordir; Instruktur: Tari/Design; Marketing) dengan nama dari pengguna. Ejaan "Oktavia" diseragamkan.
- Dasar kerja: ZIP terbaru dari pengguna. Perubahan Dokumentasi↔Program (penyaring dokumentasi, bagian "Program ini dalam foto") tidak ada di ZIP tersebut dan tidak diterapkan ulang.

## Pembaruan 2026-12-06 — Konten profil/KUBA/kontak kini dikelola dari admin
**Permintaan pengguna**: legalitas & pencapaian seperti dokumentasi (foto, judul, deskripsi, tanggal, sertifikat); pengelola & tim, fasilitas & sumber daya, produk KUBA, dan info kontak bisa ditambah/diubah berkala lewat dashboard admin.

**Keputusan & implementasi**
- 6 jenis konten baru di tabel `konten` (tanpa tabel baru): `legalitas`, `pencapaian`, `tim`, `fasilitas`, `kuba`, `kontak`. Detail tambahan disimpan di kolom `extra` (nomor, penerbit, penyelenggara, peran, urutan, kapasitas, wa, nilai, utama).
- **WAJIB dijalankan pemilik**: `supabase/migrasi-2026-12-06.sql` di Supabase SQL Editor (memperluas constraint `konten_tipe_check` + mengisi data awal kontak, tim, fasilitas dari isi website sekarang; aman dijalankan ulang). `schema.sql` juga sudah diperbarui untuk instalasi baru.
- Admin (`admin/admin.js`): menu dikelompokkan (Profil SPM, Karya & katalog, Kegiatan & mitra, UKM KUBA, Website, Lainnya); form khusus tiap jenis; kolom "Urutan tampil" untuk tim/kontak/fasilitas; validasi kontak (nomor, email, tautan https).
- Publik (`js/data.js`): legalitas & pencapaian = kartu dokumen + detail (nomor, penerbit, tanggal); Pengelola & Tim: pendiri (opsional, kategori "Pendiri"), pengelola, produksi, instruktur, marketing dikelompokkan per bagian; fasilitas; katalog Produk UMKM KUBA di `bidang/kuba.html` (bagian tersembunyi sampai ada produk; tombol pesan langsung ke WhatsApp penjual + via admin SPM); kontak di halaman Kontak dan footer dibangun dari daftar admin; WhatsApp bertanda "utama" menjadi nomor tombol pesan seluruh website.
- Tanpa database / tanpa data terbit: tampilan statis lama tetap dipakai (fallback). Untuk tim: bila sudah ada data tim, kelompok yang kosong disembunyikan.
- Nama file: `profil/legalitas.html` memuat legalitas + pencapaian; selebihnya halaman lama.

**Pengujian**: Playwright + Supabase tiruan, 49 skenario lulus (alur admin → publik, fallback tanpa database, HP tanpa gulir horizontal, tanpa galat konsol). Belum diuji pada Supabase asli.

**Catatan penting untuk pemilik**
- Setelah migrasi, penanda `[PERLU DIKONFIRMASI]` pada nama pengelola/tim tidak tampil lagi (data awal berstatus terbit). Cek ulang jabatan di admin > Pengelola & Tim.
- Legalitas/pencapaian/produk KUBA belum ada isi: tambahkan lewat admin. Foto maksimal 5 MB, format JPG/PNG/WEBP (scan PDF perlu diubah jadi gambar).
- Orang yang punya dua peran (mis. Siti Sa'adah di Tari dan Design) = dua baris di admin.

## Pekerjaan berikutnya
- Jalankan migrasi SQL, uji dengan Supabase asli, isi legalitas/pencapaian/produk KUBA.
- Screenshot tinjau visual halaman baru dengan foto asli; rapikan bila perlu.
