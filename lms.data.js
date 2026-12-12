// lms.data.js - skema dan data contoh LMS. Naikkan datasetVersi bila skema berubah.
// pengguna berisi 3 record (satu per peran); tabel lain mode develop.
var datasetVersi = "2026-12-12d";

var dataset = {
  pengguna: _T("nama|email|peran:option:mahasiswa,dosen,admin|slug|bio:textarea|profil:option:Privat,Publik", [
    ["Admin Utama","admin@contoh.id","admin","admin-utama","Pengelola LMS.","Privat"],
    ["Rina Wijaya","dosen@contoh.id","dosen","rina-wijaya","Dosen pemrograman web.","Publik"],
    ["Budi Santoso","mahasiswa@contoh.id","mahasiswa","budi-santoso","Mahasiswa informatika.","Publik"],
    ["Sari Dewi","sari@contoh.id","mahasiswa","sari-dewi","Mahasiswa informatika.","Privat"],
    ["Andi Pratama","andi@contoh.id","mahasiswa","andi-pratama","Mahasiswa informatika.","Privat"]]),
  kursus: _T("kode|nama|slug|pengguna_id:ref:pengguna|deskripsi:textarea|lulus:number|durasi:number|status:option:Draf,Terbit|periode:option:Semester Ganjil 2026/2027,Semester Genap 2026/2027,Semester Ganjil 2027/2028,Semester Genap 2027/2028", [
    ["WEB1","Dasar Pemrograman Web","dasar-web",2,"HTML dan CSS dari nol.",70,15,"Terbit","Semester Ganjil 2026/2027"],
    ["BD1","Pengantar Basis Data","basis-data",2,"Tabel, relasi, dan kunci.",60,20,"Draf","Semester Ganjil 2026/2027"]]),
  materi: _T("kursus_id:ref:kursus|nama|urut:number|isi:textarea|pdf|youtube", [
    [1,"Mengenal HTML",1,"HTML menyusun struktur halaman memakai elemen seperti judul, paragraf, dan tautan.","https://www.w3.org/TR/html52/html52.pdf","https://www.youtube.com/watch?v=UB1O30fR-EE"],
    [1,"Gaya dengan CSS",2,"CSS mengatur tampilan: warna, jarak, dan tata letak.","",""]]),
  soal: _T("kursus_id:ref:kursus|nama|a|b|c|d|kunci:option:A,B,C,D|pdf|youtube", [
    [1,"Elemen HTML untuk judul tingkat pertama adalah","p","h1","div","title","B","",""],
    [1,"Properti CSS untuk warna teks adalah","color","font","background","margin","A","",""]]),
  peserta: _T("pengguna_id:ref:pengguna|kursus_id:ref:kursus|tgl:date|selesai|nilai:number|status:option:Belajar,Lulus", [
    [3,1,"2026-09-01","1,2",85,"Lulus"],
    [4,1,"2026-09-05","1,2",55,"Belajar"],
    [5,1,"2026-09-10","1","","Belajar"]]),
  sertifikat: _T("nomor|nama|pengguna_id:ref:pengguna|kursus_id:ref:kursus|tgl:date|nilai:number|status:option:Berlaku,Dicabut", [
    ["LMS-A1B2C3D4E5","Budi Santoso",3,1,"2026-09-20",85,"Berlaku"]]),
  pesan: _T("pengirim_id:ref:pengguna|penerima_id:ref:pengguna|nama|isi:textarea|tgl:date|jam|status:option:Belum dibaca,Dibaca", [
    [2,3,"Selamat, Anda lulus","Selamat Budi, Anda lulus kursus Dasar Pemrograman Web dengan nilai 85. Sertifikat sudah tersedia di menu Sertifikat Saya.","2026-09-20","10:15","Dibaca"],
    [2,4,"Remedial ujian","Sari, nilai ujian Anda belum mencapai batas lulus. Silakan ulangi materi lalu ikuti ujian lagi.","2026-09-21","08:30","Belum dibaca"],
    [1,2,"Pengumuman periode","Bu Rina, laporan kinerja semester ganjil dapat dicetak dari Dashboard.","2026-12-10","09:00","Belum dibaca"]]),
  delegasi: _T("pengguna_id:ref:pengguna|izin:option:Pengguna,Peserta,Kursus,Soal,Sertifikat|sampai:date", [])
};
