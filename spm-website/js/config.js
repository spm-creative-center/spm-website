/* =====================================================================
   SPM CREATIVE CENTER — config.js
   Tempat mengisi identitas, kontak, dan media sosial.
   WhatsApp utama = nomor Siti Sa'adah (sama dengan yang tertulis di halaman Kontak).
   Bila WhatsApp dikosongkan (""), tombol WhatsApp otomatis nonaktif.

   CATATAN: setelah backend Supabase dihubungkan, nilai di dashboard admin
   (menu "Pengaturan") akan menggantikan nilai kontak di bawah ini.
   ===================================================================== */
window.SPM_CONFIG = {
  nama: "Shyeilah Puspita Mandiri – Creative Center",
  singkatan: "SPM Creative Center",
  slogan: "Endless Creativity",
  deskripsi: "Pusat Pengembangan SDM, Kreativitas, Seni Budaya, Keterampilan, dan Ekonomi Kreatif Berbasis Masyarakat.",
  alamat: "Perumahan Griya Inti Permata H22, Martopuro, Purwosari, Kabupaten Pasuruan, Jawa Timur 67162",

  /* Nomor WhatsApp: kode negara, TANPA tanda + / spasi / strip. Contoh: "62812xxxxxxx"
     (angka 0 di depan diganti 62). Isi hanya setelah nomornya Anda konfirmasi. */
  whatsapp: "6282331529160",
  pesanWhatsApp: "Halo SPM Creative Center, saya ingin mengetahui informasi tentang SPM Creative Center.",

  /* Email (opsional). Contoh: "halo@contoh.id" */
  email: "",

  /* Media sosial: alamat lengkap (https://...). Yang "" tidak ditampilkan. */
  sosial: { instagram: "", facebook: "", tiktok: "", youtube: "" },

  /* Tautan Google Maps resmi (opsional). Kosong = pencarian otomatis dari alamat. */
  tautanPeta: ""
};
