/* =====================================================================
   SPM CREATIVE CENTER — supabase-config.js
   Sambungan ke backend Supabase (database, login admin, penyimpanan gambar).
   Isi dua nilai di bawah SETELAH proyek Supabase dibuat
   (lihat SETUP-BACKEND.md, langkah 1-3).

   AMAN dipublikasikan: "anon key" memang dirancang publik; akses data
   dijaga oleh aturan keamanan (RLS) di supabase/schema.sql.
   JANGAN PERNAH menaruh "service_role key" di berkas ini.

   Selama kosong, website tetap tampil normal (memakai konten bawaan) dan
   dashboard admin menampilkan petunjuk konfigurasi.
   ===================================================================== */
window.SPM_SUPABASE = {
  url: "https://nhqdlsawsnmvimojmytp.supabase.co",      
  anonKey: "sb_publishable_EVNtYrGgnXaSxu6pK3fd7g_JrdYSljl"   
};
