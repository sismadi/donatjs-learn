-- Tabel Unduhan (template, latar meeting, panduan). Jalankan sekali pada D1 yang sudah berjalan:
--   npx wrangler d1 execute learn --remote --file=unduhan.sql
-- Aman diulang (IF NOT EXISTS, INSERT OR REPLACE/IGNORE). Setelahnya admin mengelola baris lewat menu Unduhan.

CREATE TABLE IF NOT EXISTS unduhan (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  "nama" TEXT NOT NULL DEFAULT '',
  "jenis" TEXT NOT NULL DEFAULT '',
  "berkas" TEXT NOT NULL DEFAULT '',
  "keterangan" TEXT NOT NULL DEFAULT ''
);

-- definisi kolom (tipe form DonatJS)
INSERT OR REPLACE INTO _kolom VALUES ('unduhan', 0, 'id', 'hidden', '', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('unduhan', 1, 'nama', 'text', '', '1', 0);
INSERT OR REPLACE INTO _kolom VALUES ('unduhan', 2, 'jenis', 'option', 'Template,Latar,Panduan', '0', 0);
INSERT OR REPLACE INTO _kolom VALUES ('unduhan', 3, 'berkas', 'text', '', '1', 0);
INSERT OR REPLACE INTO _kolom VALUES ('unduhan', 4, 'keterangan', 'textarea', '', '0', 0);

INSERT OR IGNORE INTO unduhan ("id", "nama", "jenis", "berkas", "keterangan") VALUES (1, 'Template PPT IPWIJA', 'Template', '/unduh/template/template-ppt-ipwija.pptx', '8 slide bertema biru dan emas dengan motif bar dan donut chart, siap diedit.');
INSERT OR IGNORE INTO unduhan ("id", "nama", "jenis", "berkas", "keterangan") VALUES (2, 'Latar Meeting 1', 'Latar', '/unduh/latar/latar-1.png', 'PNG 1920x1080 untuk Zoom atau Google Meet. Biru gradasi dengan donut dan bar chart.');
INSERT OR IGNORE INTO unduhan ("id", "nama", "jenis", "berkas", "keterangan") VALUES (3, 'Latar Meeting 2', 'Latar', '/unduh/latar/latar-2.png', 'PNG 1920x1080 untuk Zoom atau Google Meet. Navy gelap dengan donut besar di sisi kanan.');
INSERT OR IGNORE INTO unduhan ("id", "nama", "jenis", "berkas", "keterangan") VALUES (4, 'Latar Meeting 3', 'Latar', '/unduh/latar/latar-3.png', 'PNG 1920x1080 untuk Zoom atau Google Meet. Putih kebiruan dengan donut dan bar biru muda.');
INSERT OR IGNORE INTO unduhan ("id", "nama", "jenis", "berkas", "keterangan") VALUES (5, 'Latar Meeting 4', 'Latar', '/unduh/latar/latar-4.png', 'PNG 1920x1080 untuk Zoom atau Google Meet. Navy dengan donut dan bar beraksen emas.');
INSERT OR IGNORE INTO unduhan ("id", "nama", "jenis", "berkas", "keterangan") VALUES (6, 'Latar Meeting 5', 'Latar', '/unduh/latar/latar-5.png', 'PNG 1920x1080 untuk Zoom atau Google Meet. Biru dengan donut tiga warna dan bar chart.');
INSERT OR IGNORE INTO unduhan ("id", "nama", "jenis", "berkas", "keterangan") VALUES (7, 'Panduan Admin', 'Panduan', '/unduh/manual/manual-admin.pdf', 'PDF. Pengaturan awal, pengguna, kursus, delegasi, sertifikat, dan laporan.');
INSERT OR IGNORE INTO unduhan ("id", "nama", "jenis", "berkas", "keterangan") VALUES (8, 'Panduan Dosen', 'Panduan', '/unduh/manual/manual-dosen.pdf', 'PDF. Menyusun kursus, materi, bank soal, memantau peserta, dan siaran pesan.');
INSERT OR IGNORE INTO unduhan ("id", "nama", "jenis", "berkas", "keterangan") VALUES (9, 'Panduan Mahasiswa', 'Panduan', '/unduh/manual/manual-mahasiswa.pdf', 'PDF. Daftar akun, ikut kursus, ujian, sertifikat, dan verifikasi.');
