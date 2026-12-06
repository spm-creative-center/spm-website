-- =====================================================================
-- SPM CREATIVE CENTER — skema database Supabase
-- Cara pakai: Supabase Dashboard > SQL Editor > New query > tempel seluruh
-- isi berkas ini > Run. Aman dijalankan ulang.
-- SETELAH itu, daftarkan email admin Anda (lihat paling bawah).
-- =====================================================================

-- ---------- 1. Daftar admin ----------
create table if not exists public.admin_emails (
  email text primary key
);
alter table public.admin_emails enable row level security;
-- tidak ada policy: tabel ini hanya dibaca oleh fungsi is_admin() di bawah

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_emails
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------- 2. Konten (karya, katalog, dokumentasi, program, kemitraan) ----------
create table if not exists public.konten (
  id          uuid primary key default gen_random_uuid(),
  tipe        text not null check (tipe in ('karya','batik','busana','kriya','dokumentasi','program','kemitraan','legalitas','pencapaian','tim','fasilitas','kuba','kontak','repertoar')),
  kategori    text not null default '',
  judul       text not null check (char_length(judul) between 1 and 200),
  deskripsi   text not null default '' check (char_length(deskripsi) <= 4000),
  gambar_url  text not null default '',
  gambar_path text not null default '',
  status      text not null default 'draft' check (status in ('draft','terbit')),
  tanggal     date not null default current_date,
  extra       jsonb not null default '{}'::jsonb,
  dibuat      timestamptz not null default now(),
  diubah      timestamptz not null default now()
);
-- Kolom detail (galeri karya & katalog produk). Aman dijalankan ulang.
alter table public.konten add column if not exists pembuat           text not null default '' check (char_length(pembuat) <= 160);
alter table public.konten add column if not exists pembuat_foto_url  text not null default '';
alter table public.konten add column if not exists pembuat_foto_path text not null default '';
alter table public.konten add column if not exists tanggal_mulai     date;
alter table public.konten add column if not exists tanggal_selesai   date;
alter table public.konten add column if not exists harga             text not null default '' check (char_length(harga) <= 120);
alter table public.konten add column if not exists bahan             text not null default '' check (char_length(bahan) <= 1000);
alter table public.konten add column if not exists jenis             text not null default '' check (char_length(jenis) <= 80);
alter table public.konten add column if not exists galeri            jsonb not null default '[]'::jsonb;     -- foto tambahan / dokumentasi proses: [{url,path}]
alter table public.konten add column if not exists inspirasi         jsonb not null default '[]'::jsonb;     -- foto inspirasi pemakaian: [{url,path}]

create index if not exists konten_tipe_status_idx on public.konten (tipe, status, tanggal desc);

create or replace function public.set_diubah() returns trigger language plpgsql as $$
begin new.diubah = now(); return new; end $$;
drop trigger if exists konten_diubah on public.konten;
create trigger konten_diubah before update on public.konten for each row execute function public.set_diubah();

alter table public.konten enable row level security;
drop policy if exists "konten publik hanya terbit" on public.konten;
create policy "konten publik hanya terbit" on public.konten for select to anon, authenticated
  using (status = 'terbit' or public.is_admin());
drop policy if exists "konten admin tambah" on public.konten;
create policy "konten admin tambah" on public.konten for insert to authenticated with check (public.is_admin());
drop policy if exists "konten admin ubah" on public.konten;
create policy "konten admin ubah" on public.konten for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "konten admin hapus" on public.konten;
create policy "konten admin hapus" on public.konten for delete to authenticated using (public.is_admin());

-- ---------- 3. Pesan & permintaan kerja sama (dikirim pengunjung) ----------
create table if not exists public.pesan (
  id        uuid primary key default gen_random_uuid(),
  nama      text not null check (char_length(nama) between 1 and 120),
  kontak    text not null default '' check (char_length(kontak) <= 160),
  keperluan text not null default '' check (char_length(keperluan) <= 160),
  isi       text not null check (char_length(isi) between 1 and 4000),
  sumber    text not null default 'kontak' check (char_length(sumber) <= 60),
  status    text not null default 'baru' check (status in ('baru','dibaca','ditindaklanjuti')),
  dibuat    timestamptz not null default now()
);
alter table public.pesan enable row level security;
drop policy if exists "pesan pengunjung kirim" on public.pesan;
create policy "pesan pengunjung kirim" on public.pesan for insert to anon, authenticated
  with check (status = 'baru');
drop policy if exists "pesan admin baca" on public.pesan;
create policy "pesan admin baca" on public.pesan for select to authenticated using (public.is_admin());
drop policy if exists "pesan admin ubah" on public.pesan;
create policy "pesan admin ubah" on public.pesan for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "pesan admin hapus" on public.pesan;
create policy "pesan admin hapus" on public.pesan for delete to authenticated using (public.is_admin());

-- ---------- 4. Pengaturan website (kontak, media sosial, pengaturan katalog batik) ----------
-- (jika tabel sudah ada dari versi lama, jalankan juga: alter table public.pengaturan drop constraint if exists pengaturan_kunci_check;
--  lalu tambahkan constraint baru seperti di bawah)
create table if not exists public.pengaturan (
  kunci text primary key check (kunci in ('whatsapp','email','instagram','facebook','tiktok','youtube','tautanPeta','pesanWhatsApp','batik_catatan_harga','batik_busana_jadi','batik_wa_link')),
  nilai text not null default '' check (char_length(nilai) <= 500)
);
alter table public.pengaturan enable row level security;
drop policy if exists "pengaturan publik baca" on public.pengaturan;
create policy "pengaturan publik baca" on public.pengaturan for select to anon, authenticated using (true);
drop policy if exists "pengaturan admin tambah" on public.pengaturan;
create policy "pengaturan admin tambah" on public.pengaturan for insert to authenticated with check (public.is_admin());
drop policy if exists "pengaturan admin ubah" on public.pengaturan;
create policy "pengaturan admin ubah" on public.pengaturan for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "pengaturan admin hapus" on public.pengaturan;
create policy "pengaturan admin hapus" on public.pengaturan for delete to authenticated using (public.is_admin());

-- ---------- 5. Penyimpanan gambar (bucket "media", publik untuk dibaca) ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = true, file_size_limit = 5242880, allowed_mime_types = array['image/jpeg','image/png','image/webp'];

drop policy if exists "media admin unggah" on storage.objects;
create policy "media admin unggah" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and public.is_admin());
drop policy if exists "media admin ubah" on storage.objects;
create policy "media admin ubah" on storage.objects for update to authenticated
  using (bucket_id = 'media' and public.is_admin());
drop policy if exists "media admin hapus" on storage.objects;
create policy "media admin hapus" on storage.objects for delete to authenticated
  using (bucket_id = 'media' and public.is_admin());

-- ---------- 6. DAFTARKAN ADMIN (ganti email, lalu jalankan baris ini) ----------
-- insert into public.admin_emails (email) values ('email-admin-anda@contoh.com');

insert into public.admin_emails (email)
values ('sanggarspm@gmail.com');

-- Jika tabel pengaturan dibuat dari versi lama skema ini, perbarui daftar kunci yang diizinkan:
alter table public.pengaturan drop constraint if exists pengaturan_kunci_check;
alter table public.pengaturan add constraint pengaturan_kunci_check
  check (kunci in ('whatsapp','email','instagram','facebook','tiktok','youtube','tautanPeta','pesanWhatsApp','batik_catatan_harga','batik_busana_jadi','batik_wa_link'));

-- ---------- 7. Jenis konten baru (2026-12-06): legalitas, pencapaian, tim, fasilitas, kuba, kontak ----------
-- (sama dengan supabase/migrasi-2026-12-06.sql; bagi yang database-nya sudah ada, jalankan berkas migrasi itu saja)
-- 1. Izinkan jenis konten baru
alter table public.konten drop constraint if exists konten_tipe_check;
alter table public.konten add constraint konten_tipe_check
  check (tipe in ('karya','batik','busana','kriya','dokumentasi','program','kemitraan',
                  'legalitas','pencapaian','tim','fasilitas','kuba','kontak','repertoar'));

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

-- ---------- 8. Jenis konten baru (2026-12-07): repertoar (Repertoar Sanggar Tari) ----------
-- Data awal REPERTOAR SANGGAR (sama dengan halaman Sanggar Tari sekarang; ubah lewat admin)
insert into public.konten (tipe, kategori, judul, deskripsi, status, extra)
select 'repertoar', 'karya-tari', v.judul, v.ket, 'terbit', v.ex
from (values
  ('Tari Sasmita Aji', 'Tari Sasmita Aji berkaitan dengan identitas, sejarah, dan budaya Pasuruan. Karya ini menjadi salah satu bagian dari repertoar Sanggar Shyeilah.', jsonb_build_object('youtube_url','https://youtu.be/weDwZS4YYPs','urutan',1)),
  ('Tari Lambau', '', jsonb_build_object('urutan',2)),
  ('Tari Goyang Pasuruan', '', jsonb_build_object('urutan',3))
) as v(judul, ket, ex)
where not exists (select 1 from public.konten where tipe = 'repertoar');
