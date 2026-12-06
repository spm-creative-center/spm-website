-- =====================================================================
-- MIGRASI 2026-12-07 — jenis konten baru untuk dashboard admin: repertoar (Repertoar Sanggar Tari)
-- Cara pakai: Supabase > SQL Editor > New query > tempel seluruh berkas ini > Run.
-- Aman dijalankan ulang (data awal hanya diisi jika jenis "repertoar" masih kosong).
-- Tidak menghapus atau mengubah data yang sudah ada.
-- Prasyarat: migrasi-2026-12-06.sql sudah dijalankan (atau schema.sql terbaru untuk instalasi baru).
-- =====================================================================

-- 1. Izinkan jenis konten baru
alter table public.konten drop constraint if exists konten_tipe_check;
alter table public.konten add constraint konten_tipe_check
  check (tipe in ('karya','batik','busana','kriya','dokumentasi','program','kemitraan',
                  'legalitas','pencapaian','tim','fasilitas','kuba','kontak','repertoar'));

-- Data awal REPERTOAR SANGGAR (sama dengan halaman Sanggar Tari sekarang; ubah lewat admin)
insert into public.konten (tipe, kategori, judul, deskripsi, status, extra)
select 'repertoar', 'karya-tari', v.judul, v.ket, 'terbit', v.ex
from (values
  ('Tari Sasmita Aji', 'Tari Sasmita Aji berkaitan dengan identitas, sejarah, dan budaya Pasuruan. Karya ini menjadi salah satu bagian dari repertoar Sanggar Shyeilah.', jsonb_build_object('youtube_url','https://youtu.be/weDwZS4YYPs','urutan',1)),
  ('Tari Lambau', '', jsonb_build_object('urutan',2)),
  ('Tari Goyang Pasuruan', '', jsonb_build_object('urutan',3))
) as v(judul, ket, ex)
where not exists (select 1 from public.konten where tipe = 'repertoar');
