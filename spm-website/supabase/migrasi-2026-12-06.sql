-- =====================================================================
-- MIGRASI 2026-12-06 — jenis konten baru untuk dashboard admin:
--   legalitas, pencapaian, tim, fasilitas, kuba (produk UMKM KUBA), kontak
-- Cara pakai: Supabase > SQL Editor > New query > tempel seluruh berkas ini > Run.
-- Aman dijalankan ulang (data awal hanya diisi jika jenisnya masih kosong).
-- Tidak menghapus atau mengubah data yang sudah ada.
-- =====================================================================

-- 1. Izinkan jenis konten baru
alter table public.konten drop constraint if exists konten_tipe_check;
alter table public.konten add constraint konten_tipe_check
  check (tipe in ('karya','batik','busana','kriya','dokumentasi','program','kemitraan',
                  'legalitas','pencapaian','tim','fasilitas','kuba','kontak'));

-- 2. Data awal KONTAK (sama dengan yang tampil di website sekarang; ubah lewat admin)
insert into public.konten (tipe, kategori, judul, status, extra)
select 'kontak', v.jenis, v.label, 'terbit', v.ex
from (values
  ('whatsapp', 'Siti Sa''adah', jsonb_build_object('nilai','0823 3152 9160','urutan',1,'utama',true)),
  ('whatsapp', 'Siti Sa''adah', jsonb_build_object('nilai','0881 0260 86432','urutan',2)),
  ('whatsapp', 'Chinthia',      jsonb_build_object('nilai','0881 0261 75997','urutan',3)),
  ('email',    'Email SPM',     jsonb_build_object('nilai','sanggarspm@gmail.com','urutan',4))
) as v(jenis, label, ex)
where not exists (select 1 from public.konten where tipe = 'kontak');

-- 3. Data awal PENGELOLA & TIM (sama dengan halaman Pengelola & Tim sekarang)
insert into public.konten (tipe, kategori, judul, status, extra)
select 'tim', v.grup, v.nama, 'terbit', jsonb_build_object('peran', v.peran, 'urutan', v.urut)
from (values
  ('pengelola', 'Siti Sa''adah (Bu Heru)',        'Owner',      1),
  ('pengelola', 'Chinthia Ayu Ferlita',           'Sekretaris', 2),
  ('pengelola', 'Paramashyeila Yudha Oktavia',    'Bendahara',  3),
  ('produksi',  'Khusnul Khotimah', 'Batik', 1), ('produksi', 'Lismiyati', 'Batik', 2), ('produksi', 'Fitri Hasana', 'Batik', 3),
  ('produksi',  'Eni Masturo', 'Jahit', 4), ('produksi', 'Ernawati', 'Jahit', 5), ('produksi', 'Anisa', 'Jahit', 6),
  ('produksi',  'Nike', 'Payet', 7), ('produksi', 'Satumi', 'Payet', 8), ('produksi', 'Nasucha', 'Payet', 9),
  ('produksi',  'Mulyono', 'Bordir', 10),
  ('instruktur','Siti Sa''adah', 'Tari', 1), ('instruktur', 'Chinthia Ayu Ferlita', 'Tari', 2),
  ('instruktur','Siti Sa''adah', 'Design', 3), ('instruktur', 'Paramashyeila Yudha Oktavia', 'Design', 4),
  ('marketing', 'Chinthia Ayu Ferlita', 'Tim marketing', 1), ('marketing', 'Paramashyeila Yudha Oktavia', 'Tim marketing', 2),
  ('marketing', 'Oktavia Whise Anggina', 'Tim marketing', 3), ('marketing', 'Salma Aini', 'Tim marketing', 4)
) as v(grup, nama, peran, urut)
where not exists (select 1 from public.konten where tipe = 'tim');

-- 4. Data awal FASILITAS (foto diunggah lewat admin)
insert into public.konten (tipe, kategori, judul, deskripsi, status, extra)
select 'fasilitas', v.kat, v.judul, v.ket, 'terbit', jsonb_build_object('urutan', v.urut)
from (values
  ('ruang', 'Ruang sanggar tari', 'Tempat latihan dan pendidikan tari.', 1),
  ('ruang', 'Ruang produksi batik', 'Tempat membatik dan pewarnaan.', 2),
  ('perlengkapan', 'Koleksi kostum', 'Kostum tari, tradisional, dan karnaval untuk disewa.', 3),
  ('ruang', 'Ruang jahit, bordir & payet', 'Tempat produksi busana dan kostum.', 4),
  ('ruang', 'Ruang pelatihan', 'Tempat pelatihan keterampilan dan pertemuan.', 5),
  ('sdm', 'Sumber daya manusia', 'Pendiri, pengelola, instruktur, dan pengrajin.', 6)
) as v(kat, judul, ket, urut)
where not exists (select 1 from public.konten where tipe = 'fasilitas');
