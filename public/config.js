/* Konfigurasi LMS CBT dan Ujian Online (data saja). Dibaca kit jalur /lms/.
   appAkses = peran, menu per peran, kepemilikan data, delegasi. appLms = alur belajar. profilPublik = profil ber-slug. */
var appInfo = {
  "nama": "DonatJS Learn",
  "organisasi": "DonatJS Learn",
  "deskripsi": "Kursus, ujian, dan sertifikat untuk admin, dosen, dan mahasiswa.",
  "prefix": "cbtlms",
  "login": true,
  "kop": {"logo": "", "kota": "Jakarta", "alamat": ["Jl. Sawo No. 34, Jakarta", "Telp 087885073237 | learn@donat.id"]},
  "profil": {"nama": "Tamu", "jabatan": "", "peran": "Tamu", "unit": "Lembaga Contoh", "email": "", "telepon": "", "bio": ""},
  "warna": {"Draf": "#8a8f98", "Belajar": "#2b9fc9", "Lulus": "#2e9e5b", "Berlaku": "#2e9e5b", "Dicabut": "#d64545", "Terbit": "#2e9e5b", "Belum dibaca": "#e08a1e", "Dibaca": "#8a8f98"}
};

var appAkses = {
  "tb": "pengguna", "email": "email", "peran": "peran", "bawaan": "mahasiswa", "admin": "admin",
  "bebas": ["beranda/beranda", "lms/katalog", "lms/kursus", "lms/verifikasi", "m_unduhan/m_unduhan"],
  "aturan": {
    "admin": {"menu": "*"},
    "dosen": {"menu": ["beranda", "dashboard", "profil", "katalog", "verifikasi", "m_kursus-m_kursus", "m_materi-m_materi", "m_soal-m_soal", "m_peserta-m_peserta", "kinerja", "pesan", "m_unduhan-m_unduhan"],
      "milik": {"kursus": "pengguna_id", "materi": "kursus_id.pengguna_id", "soal": "kursus_id.pengguna_id"},
      "lihat": {"peserta": "kursus_id.pengguna_id", "sertifikat": "kursus_id.pengguna_id"}},
    "mahasiswa": {"menu": ["beranda", "dashboard", "profil", "katalog", "verifikasi", "belajar", "sertifikat", "pesan", "m_unduhan-m_unduhan"],
      "lihat": {"peserta": "pengguna_id", "sertifikat": "pengguna_id"}}
  },
  "delegasi": {"tb": "delegasi", "akun": "pengguna_id", "izin": "izin", "sampai": "sampai", "untuk": "dosen", "peta": {
    "Pengguna": {"menu": ["m_pengguna-m_pengguna"], "tabel": ["pengguna"], "syarat": {"pengguna": {"peran": "mahasiswa"}}},
    "Peserta": {"menu": ["m_peserta-m_peserta"], "tabel": ["peserta"]},
    "Kursus": {"menu": ["m_kursus-m_kursus", "m_materi-m_materi"], "tabel": ["kursus", "materi"]},
    "Soal": {"menu": ["m_soal-m_soal"], "tabel": ["soal"]},
    "Sertifikat": {"menu": ["m_sertifikat-m_sertifikat"], "tabel": ["sertifikat"]}
  }}
};
var appAksen = {
  ilustrasi: { benda: "aksen", latar: ["#0b1f5c", "#2f6bdb"], lapisan: 1, bulat: true, kilau: true },
  objek: {
    // objek lama dimatikan; digantikan aturan "latar" di bawah (objek gen.js)
    donatLatar: false, barLatar: false, cincinHero: false, chipKartu: false, cincinKartu: false, barKartu: false,
    barHero: { lebar: 300, tinggi: 200, jumlah: 8, nilai: [.3, .9, .5, .7],
               warna: ["#fff", "emas"], posisi: { kanan: 60, bawah: 0 }, opasitas: 0.5 },
    gen: { props: ["b-lap", "b-mon", "b-cht"], ukuran: 40 }
  },
  // latar dari gen.js: pada = "body" atau selector; gen = "b-xxx" (prop) atau "slug/varian/mode" (scene); daftar = bergilir per elemen
  latar: [
    { pada: "body",        gen: "b-pie", ukuran: 380, posisi: { kanan: -120, atas: -120 }, opasitas: 0.14, putar: 160 },
    { pada: "body",        gen: "b-pie", ukuran: 120, posisi: { kanan: "6%", bawah: "8%" }, opasitas: 0.14 },
    { pada: ".lp-slider",  gen: "b-pie", ukuran: 230, posisi: { kanan: -70, atas: -70 }, opasitas: 0.4 },
    { pada: ".card.aksen", gen: ["b-gra", "b-cht", "b-lap"], ukuran: 40, posisi: { kanan: 14, bawah: 8 }, opasitas: 0.55 }
  ]
};
var profilPublik = {
  "slug": "slug", "status": "profil", "terbuka": "Publik", "tertutup": "Privat", "bio": "bio", "tampil": ["bio"], "peserta": "id",
  "pesan": "terima_pesan",
  "kontak": [
    {"k": "email_publik", "label": "Email kontak", "jenis": "email", "contoh": "nama@domain.com"},
    {"k": "telepon", "label": "Telepon / WhatsApp", "jenis": "telepon", "contoh": "0812 3456 7890"},
    {"k": "website", "label": "Website", "jenis": "url", "contoh": "https://situsanda.com"},
    {"k": "instagram", "label": "Instagram", "jenis": "sosial", "basis": "https://instagram.com/", "contoh": "username atau tautan"},
    {"k": "facebook", "label": "Facebook", "jenis": "sosial", "basis": "https://facebook.com/", "contoh": "username atau tautan"},
    {"k": "x", "label": "X (Twitter)", "jenis": "sosial", "basis": "https://x.com/", "contoh": "username atau tautan"},
    {"k": "linkedin", "label": "LinkedIn", "jenis": "sosial", "basis": "https://linkedin.com/in/", "contoh": "username atau tautan"},
    {"k": "youtube", "label": "YouTube", "jenis": "sosial", "basis": "https://youtube.com/@", "contoh": "nama kanal atau tautan"},
    {"k": "tiktok", "label": "TikTok", "jenis": "sosial", "basis": "https://tiktok.com/@", "contoh": "username atau tautan"},
    {"k": "github", "label": "GitHub", "jenis": "sosial", "basis": "https://github.com/", "contoh": "username atau tautan"}
  ],
  "rincian": {
    "dosen": {"judul": "Kursus yang diampu", "tb": "kursus", "fk": "pengguna_id", "saring": {"status": "Terbit"}, "kolom": ["kode", "nama"]},
    "mahasiswa": {"judul": "Sertifikat", "tb": "sertifikat", "fk": "pengguna_id", "saring": {"status": "Berlaku"}, "kolom": ["nomor", "kursus_id", "tgl"]}
  }
};

var appLms = {"kursus": "kursus", "materi": "materi", "soal": "soal", "peserta": "peserta", "sertifikat": "sertifikat", "terbit": "Terbit", "pelajar": "mahasiswa", "awalan": "LMS-"};

var appModul = {
  "m_pengguna": {"tb": "pengguna", "judul": "Pengguna", "sub": "Akun dan peran", "cols": ["nama", "email", "peran", "status"]},
  "m_peserta": {"tb": "peserta", "judul": "Peserta", "sub": "Pendaftaran kursus", "cols": ["pengguna_id", "kursus_id", "tgl", "nilai", "status"], "alur": ["Belajar", "Lulus"]},
  "m_delegasi": {"tb": "delegasi", "judul": "Delegasi", "sub": "Tugas admin yang diberikan ke dosen sampai tanggal tertentu", "cols": ["pengguna_id", "izin", "sampai"]},
  "m_kursus": {"tb": "kursus", "judul": "Kursus", "sub": "Data kursus", "cols": ["kode", "nama", "pengguna_id", "periode", "#n_materi", "#n_soal", "status"]},
  "m_materi": {"tb": "materi", "judul": "Materi", "sub": "Isi belajar per kursus", "cols": ["kursus_id", "urut", "nama"]},
  "m_soal": {"tb": "soal", "judul": "Soal", "sub": "Bank soal pilihan ganda", "cols": ["kursus_id", "nama", "kunci"]},
  "m_unduhan": {"tb": "unduhan", "judul": "Unduhan", "sub": "Template, latar meeting, dan panduan pengguna", "cols": ["nama", "jenis", "berkas", "keterangan"]},
  "m_sertifikat": {"tb": "sertifikat", "judul": "Sertifikat", "sub": "Sertifikat terbit; ubah status untuk mencabut", "cols": ["nomor", "nama", "kursus_id", "tgl", "status"]}
};

var appHitung = {
  "n_materi": {"tb": "kursus", "t": "Materi", "fmt": "angka", "n": "materi"},
  "n_soal": {"tb": "kursus", "t": "Soal", "fmt": "angka", "n": "soal"},
  "n_peserta": {"tb": "kursus", "t": "Peserta", "fmt": "angka", "n": "peserta"}
};

var appCetak = {
  "sertifikat": {"judul": "Sertifikat Kelulusan", "tb": "sertifikat", "nomor": "nomor", "tanggal": "tgl", "meta": ["nama", "kursus_id", "nilai", "status"],
    "catatan": ["Keaslian dapat diperiksa di menu Verifikasi dengan nomor sertifikat."], "ttd": [["Pimpinan Lembaga", "", ""]]}
};

var appLaporan = {
  "bulanan": {"judul": "Pendaftaran per Bulan", "sub": "Chip memilih status", "tb": "peserta", "per": "tgl", "pJudul": "Bulan", "kolom": [["Jumlah"]], "chip": "status"},
  "rekap": {"judul": "Peserta per Kursus", "sub": "Jumlah peserta per kursus", "tb": "peserta", "per": "kursus_id", "kolom": [["Jumlah"]], "chip": "status"}
};

var appBeranda = {
  "istilah": "Pendaftaran", "tunggu": "Belajar", "tungguTeks": "sedang belajar",
  /* Kunci landing (dibaca landing.js lewat beranda.js): tema, hero, gerak, ikon*, logo, detik, nav, footer, slides, bagian.
     Tanpa "bagian", beranda memakai susunan bawaan: angka (kpi), kelompok menu, alur, ajakan. Isi per peran: appBeranda.peran. */
  "tema": {"palet": "laut", "font": "sans", "sudut": "bulat", "kartu": "bayangan"},
  "hero": {"layout": "foto", "gen": "perpustakaan/0/scene", "gelap": 0.6, "tinggi": 460, "tinggiPonsel": 560},
  "gerak": {"hero": "geser", "kartu": "angkat"},
  "ikonOpasitas": 0.12, "logo": "donat", "detik": 7,
  "slides": [],
  "kpi": [{"nama": "Kursus", "icon": "buku", "tb": "kursus"}],
  "kpi2": [],
  "bar": {"judul": "Peserta per Kursus", "tb": "kursus", "per": "nama", "jumlah": "#n_peserta", "bagi": 1, "satuan": "peserta"},
  "terbaru": {"tb": "peserta", "tgl": "tgl", "kolom": ["tgl", "pengguna_id", "kursus_id", "status"]},
  "alur": {"judul": "Dari katalog ke sertifikat", "teks": "Daftar, pelajari materi, ikuti ujian, lalu dapatkan sertifikat yang bisa diverifikasi.",
    "langkah": [["Daftar", "Pilih kursus di katalog."], ["Belajar", "Selesaikan semua materi."], ["Ujian", "Pilihan ganda berwaktu."], ["Sertifikat", "Cetak dan verifikasi."]]},
  "peran": {
    "tamu": {"slides": [{"kelas": "v0", "art": "edu", "judul": "Belajar dan ujian online", "teks": "Lihat katalog, daftar kursus, dan raih sertifikat.", "tombol": [["Katalog", "katalog"], ["Verifikasi", "verifikasi"]]},
      {"kelas": "v1", "art": "buku", "pill": "Kursus", "judul": "Materi, ujian, lalu sertifikat", "teks": "Selesaikan semua materi, ikuti ujian pilihan ganda berwaktu, dan cetak sertifikat.", "tombol": [["Lihat katalog", "katalog"]]},
      {"kelas": "v2", "art": "check", "pill": "Verifikasi", "judul": "Sertifikat yang bisa dicek keasliannya", "teks": "Masukkan nomor sertifikat untuk memeriksa keabsahannya.", "tombol": [["Verifikasi", "verifikasi"]]}],
      "kpi": [{"nama": "Kursus Terbit", "icon": "buku", "tb": "kursus", "saring": {"status": "Terbit"}}]},
    "mahasiswa": {"slides": [{"kelas": "v1", "art": "edu", "judul": "Lanjutkan belajar", "teks": "Selesaikan materi, ikuti ujian, kumpulkan sertifikat.", "tombol": [["Belajar", "belajar"], ["Katalog", "katalog"]]},
      {"kelas": "v2", "art": "struk", "pill": "Sertifikat", "judul": "Sertifikat Anda", "teks": "Lihat dan cetak sertifikat dari kursus yang sudah lulus.", "tombol": [["Sertifikat saya", "sertifikat"]]}],
      "kpi": [{"nama": "Kursus Diikuti", "icon": "buku", "tb": "peserta"}, {"nama": "Sedang Belajar", "icon": "process", "tb": "peserta", "saring": {"status": "Belajar"}}, {"nama": "Lulus", "icon": "check", "tb": "peserta", "saring": {"status": "Lulus"}}, {"nama": "Sertifikat", "icon": "struk", "tb": "sertifikat", "saring": {"status": "Berlaku"}}],
      "bar": {"judul": "Nilai per Kursus", "tb": "peserta", "per": "kursus_id", "jumlah": "nilai", "bagi": 1, "satuan": "nilai"}},
    "dosen": {"cetak": {"teks": "Cetak Laporan Kinerja", "menu": "kinerja"}, "slides": [{"kelas": "v2", "art": "edu", "judul": "Ruang mengajar", "teks": "Susun kursus, materi, dan soal; pantau peserta.", "tombol": [["Kursus Saya", "m_kursus-m_kursus"], ["Bank Soal", "m_soal-m_soal"]]}],
      "kpi": [{"nama": "Kursus Saya", "icon": "buku", "tb": "kursus"}, {"nama": "Materi", "icon": "database", "tb": "materi"}, {"nama": "Soal", "icon": "pen", "tb": "soal"}, {"nama": "Peserta", "icon": "person", "tb": "peserta"}]},
    "admin": {"cetak": {"teks": "Cetak Laporan Kinerja", "menu": "kinerja"}, "slides": [{"kelas": "v0", "art": "laporan", "judul": "Pusat kendali LMS", "teks": "Kelola pengguna, peserta, delegasi, soal, kursus, dan sertifikat.", "tombol": [["Dashboard", "dashboard"], ["Pengguna", "m_pengguna-m_pengguna"]]}],
      "kpi": [{"nama": "Pengguna", "icon": "person", "tb": "pengguna"}, {"nama": "Kursus", "icon": "buku", "tb": "kursus"}, {"nama": "Peserta", "icon": "process", "tb": "peserta"}, {"nama": "Sertifikat", "icon": "struk", "tb": "sertifikat"}]}
  }
};

var menuData = {
  "rute": {"beranda": "beranda/beranda/1", "dashboard": "beranda/dashboard/1", "profil": "beranda/profil/1", "katalog": "lms/katalog/1", "belajar": "lms/belajar/saya", "sertifikat": "lms/sertifikat/1", "verifikasi": "lms/verifikasi/1", "akun": "lms/akun/1",
    "m_pengguna-m_pengguna": "m_pengguna/m_pengguna/1", "m_peserta-m_peserta": "m_peserta/m_peserta/1", "m_delegasi-m_delegasi": "m_delegasi/m_delegasi/1", "m_kursus-m_kursus": "m_kursus/m_kursus/1", "m_materi-m_materi": "m_materi/m_materi/1", "m_soal-m_soal": "m_soal/m_soal/1", "m_sertifikat-m_sertifikat": "m_sertifikat/m_sertifikat/1",
    "m_unduhan-m_unduhan": "m_unduhan/m_unduhan/1", "kinerja": "kinerja/semester/1", "pesan": "pesan/kotak/masuk", "lap-bulanan": "lap/bulanan/semua", "lap-rekap": "lap/rekap/semua"},
  "nav": [
    {"id":1,"parent_id":0,"slot":1,"nama":"Beranda","singkat":"Beranda","deskripsi":"","ikon":"house","url":"beranda"},
    {"id":2,"parent_id":0,"slot":2,"nama":"Dashboard","singkat":"Dashboard","deskripsi":"Ringkasan","ikon":"menu","url":"dashboard"},
    {"id":3,"parent_id":0,"slot":3,"nama":"Belajar","singkat":"Belajar","deskripsi":"","ikon":"edu","url":""},
    {"id":31,"parent_id":3,"nama":"Katalog","singkat":"Katalog","deskripsi":"","ikon":"","url":"katalog"},
    {"id":32,"parent_id":3,"nama":"Kursus Diikuti","singkat":"Belajar","deskripsi":"","ikon":"","url":"belajar"},
    {"id":33,"parent_id":3,"nama":"Sertifikat Saya","singkat":"Sertifikat","deskripsi":"","ikon":"","url":"sertifikat"},
    {"id":34,"parent_id":3,"nama":"Verifikasi","singkat":"Verifikasi","deskripsi":"","ikon":"","url":"verifikasi"},
    {"id":4,"parent_id":0,"slot":4,"nama":"Kursus","singkat":"Kursus","deskripsi":"","ikon":"buku","url":""},
    {"id":41,"parent_id":4,"nama":"Kursus","singkat":"Kursus","deskripsi":"","ikon":"","url":"m_kursus-m_kursus"},
    {"id":42,"parent_id":4,"nama":"Materi","singkat":"Materi","deskripsi":"","ikon":"","url":"m_materi-m_materi"},
    {"id":43,"parent_id":4,"nama":"Soal","singkat":"Soal","deskripsi":"","ikon":"","url":"m_soal-m_soal"},
    {"id":44,"parent_id":4,"nama":"Sertifikat","singkat":"Sertifikat","deskripsi":"","ikon":"","url":"m_sertifikat-m_sertifikat"},
    {"id":45,"parent_id":4,"nama":"Laporan Kinerja","singkat":"Kinerja","deskripsi":"","ikon":"","url":"kinerja"},
    {"id":5,"parent_id":0,"slot":4,"nama":"Kelola","singkat":"Kelola","deskripsi":"","ikon":"database","url":""},
    {"id":51,"parent_id":5,"nama":"Pengguna","singkat":"Pengguna","deskripsi":"","ikon":"","url":"m_pengguna-m_pengguna"},
    {"id":52,"parent_id":5,"nama":"Peserta","singkat":"Peserta","deskripsi":"","ikon":"","url":"m_peserta-m_peserta"},
    {"id":53,"parent_id":5,"nama":"Delegasi","singkat":"Delegasi","deskripsi":"","ikon":"","url":"m_delegasi-m_delegasi"},
    {"id":54,"parent_id":5,"nama":"Sandi Akun","singkat":"Sandi","deskripsi":"","ikon":"","url":"akun"},
    {"id":55,"parent_id":5,"nama":"Laporan per Bulan","singkat":"Bulan","deskripsi":"","ikon":"","url":"lap-bulanan"},
    {"id":56,"parent_id":5,"nama":"Laporan per Kursus","singkat":"Rekap","deskripsi":"","ikon":"","url":"lap-rekap"},
    {"id":8,"parent_id":0,"slot":4,"nama":"Unduhan","singkat":"Unduhan","deskripsi":"Template, latar meeting, panduan","ikon":"struk","url":""},
    {"id":81,"parent_id":8,"nama":"Berkas Unduhan","singkat":"Unduhan","deskripsi":"","ikon":"","url":"m_unduhan-m_unduhan"},
    {"id":7,"parent_id":0,"slot":4,"nama":"Pesan","singkat":"Pesan","deskripsi":"Pesan internal","ikon":"envelope","url":"pesan"},
    {"id":6,"parent_id":0,"slot":5,"nama":"Profil","singkat":"Profil","deskripsi":"Akun","ikon":"person","url":"profil"}
  ]
};
