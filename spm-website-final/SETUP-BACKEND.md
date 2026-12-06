# Menghubungkan backend Supabase (gratis)

Website tetap berjalan tanpa langkah ini (memakai tampilan bawaan). Langkah ini mengaktifkan dashboard admin, penyimpanan data, unggah foto, dan penerimaan pesan.

1. **Buat proyek**: daftar di https://supabase.com → New project. Catat *Project URL* dan *anon public key* (Project Settings → API).
2. **Buat database**: menu *SQL Editor* → New query → tempel seluruh isi `supabase/schema.sql` → Run.
3. **Buat akun admin**: *Authentication → Users → Add user* (email + kata sandi, centang Auto Confirm). Lalu *Authentication → Providers → Email*: matikan **Allow new users to sign up** (supaya orang lain tidak bisa mendaftar).
4. **Daftarkan email admin**: di SQL Editor jalankan
   `insert into public.admin_emails (email) values ('email-admin@anda.com');`
5. **Isi konfigurasi**: buka `js/supabase-config.js`, isi `url` dan `anonKey`. (anon key aman dipublikasikan; **jangan pernah** memasukkan service_role key.)
6. Buka `admin/index.html` (lewat Live Server atau hosting) dan masuk.
7. Di menu **Pengaturan** isi WhatsApp resmi (setelah dikonfirmasi), email, dan media sosial.

Keamanan: akses data dijaga aturan RLS di `schema.sql`. Pengunjung hanya dapat membaca konten berstatus *terbit* dan mengirim pesan; hanya email yang ada di `admin_emails` yang dapat mengelola konten dan membaca pesan.

## Sudah punya database dari versi lama?
Jalankan `supabase/migrasi-2026-12-06.sql` di SQL Editor (sekali saja). Ini menambah menu admin Legalitas, Pencapaian, Pengelola & Tim, Fasilitas, Produk KUBA, dan Info Kontak, beserta data awalnya.
Setelah itu jalankan juga `supabase/migrasi-2026-12-07.sql` (sekali saja). Ini menambah menu admin **Repertoar Sanggar** (halaman Sanggar Tari) dan mengisi tiga repertoar awal: Tari Sasmita Aji (dengan video), Tari Lambau, dan Tari Goyang Pasuruan.
