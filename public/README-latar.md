# Manual `latar: []` (aksen.js)

`latar` menempatkan objek dari **gen.js** sebagai hiasan latar di mana saja: body, hero, kartu, menu, dst.
Satu aturan = satu objek di satu tempat. Konsepnya sama dengan `hero.gen`: `"slug/varian/mode"`.

Tulis di `config.js`:

```js
var appAksen = {
  latar: [
    { pada: "body", gen: "b-don", ukuran: 380, posisi: { kanan: -120, atas: -120 }, opasitas: 0.14, putar: 160 }
  ]
};
```

Urutan rujukan pengaturan: bawaan `aksen.js` < `appAksen` di `config.js` < `aksen.init({...})`. `latar` yang ditulis menggantikan seluruh daftar sebelumnya (tidak digabung per aturan).

## Sifat sebuah aturan

| Sifat | Isi | Keterangan |
|---|---|---|
| `pada` | `"body"` atau selector CSS | Bawaan `"body"`. Selector: setiap elemen yang cocok mendapat satu objek. |
| `gen` | teks, atau daftar teks | Wajib. Prop (`"b-don"`) atau scene (`"perpustakaan/2/scene"`). Daftar = bergilir per elemen. |
| `ukuran` | angka (px) | Lebar objek. Prop berbentuk persegi, scene berbentuk 3:2. Tanpa `ukuran`, scene memenuhi targetnya. |
| `posisi` | `{ kiri, kanan, atas, bawah }` | Angka = px, teks = satuan CSS (`"6%"`, `"2rem"`), negatif = keluar dari tepi. Diabaikan bila scene memenuhi target. |
| `opasitas` | 0 sampai 1 | Bawaan 0.14. |
| `putar` | detik | Satu putaran penuh, animasi pelan. Kosong = diam. Mati otomatis bila pengguna memilih kurangi gerakan. |
| `depan` | `true` | Objek tampil di depan isi target. Bawaan: di belakang isi. |
| `warna` | `"tema"` | Pakai warna tema, bukan palet aksen. Bawaan: palet aksen (hanya untuk prop). |
| `ponsel` | `false` | Sembunyikan di layar 900px ke bawah. |
| `aktif` | `false` | Matikan aturan tanpa menghapusnya. |

## Isi `gen`

Jenisnya dikenali otomatis dari `gen.data.js`.

**Prop**: satu benda 100x100 tanpa latar. Warnanya diganti palet aksen (urutan lewat `urutan`, warna lewat `warna` di level atas `appAksen`). Prop yang cocok untuk latar:

| Nama | Bentuk |
|---|---|
| `b-don` | donut chart (cincin berongga, 4 irisan) |
| `b-pie` | pie chart |
| `b-gra` | grafik bar |
| `b-mon`, `b-lap` | monitor, laptop |
| `b-cht` | gelembung chat (bukan chart) |

Daftar lengkap (sekitar 130 prop) ada di `https://kit.donat.id/svg/gen.html`, atau di konsol browser: `Object.keys(genData.props)`.

**Scene**: ilustrasi gen.js `"slug/varian/mode"`, sama seperti `hero.gen`. Varian 0 adalah bawaan, varian 1 sampai 17 mengacak benda, cermin, dan warna latar. Tanpa `ukuran`, scene memenuhi kotak targetnya dan dipotong (cover). Warna scene mengikuti tema, bukan palet aksen.

## Target `pada`

- **`"body"`**: objek menempel di layar (tidak ikut gulir) dan berada di belakang seluruh halaman. Untuk beberapa objek di body, tulis beberapa aturan. Bila `gen` berupa daftar, hanya item pertama yang dipakai.
- **Selector**: objek dipasang di dalam elemen itu. Elemen otomatis diberi `isolation:isolate`, dan `position:relative` bila sebelumnya `static`. Bawaan objek ada di belakang isi elemen tetapi di atas latar elemen itu sendiri.
- **Hero**: gunakan `".lp-slider"` dengan `depan: true`. Tanpa `depan`, objek tertutup latar slide yang penuh.
- **Jangan menarget elemen di dalam slide yang memakai `hero.gen`** (misalnya `".lp-slide .sesuatu"`). gen.js menyembunyikan svg polos di sana.

## Varian: satu aturan, banyak bentuk

Beri `gen` berupa daftar. Elemen ke-1 memakai item pertama, elemen ke-2 item kedua, dan seterusnya, lalu berulang. Warna prop juga bergeser per elemen.

```js
{ pada: ".card.aksen", gen: ["b-gra", "b-don", "b-pie"], ukuran: 40, posisi: { kanan: 14, bawah: 8 }, opasitas: 0.55 }
```

Varian scene sama saja:

```js
{ pada: ".card.aksen", gen: ["perpustakaan/1/scene", "perpustakaan/2/scene"], opasitas: 0.12 }
```

## Contoh

**Body: donut chart besar berputar pelan dan satu kecil**

```js
{ pada: "body", gen: "b-don", ukuran: 380, posisi: { kanan: -120, atas: -120 }, opasitas: 0.14, putar: 160 },
{ pada: "body", gen: "b-don", ukuran: 120, posisi: { kanan: "6%", bawah: "8%" }, opasitas: 0.14 }
```

**Hero: cincin donut chart di sudut dan bar di kanan bawah**

```js
{ pada: ".lp-slider", gen: "b-don", ukuran: 230, posisi: { kanan: -70, atas: -70 }, opasitas: 0.4, depan: true },
{ pada: ".lp-slider", gen: "b-gra", ukuran: 200, posisi: { kanan: 60, bawah: 0 }, opasitas: 0.5, depan: true }
```

**Kartu angka: bentuk bergilir**

```js
{ pada: ".card.aksen", gen: ["b-gra", "b-don", "b-pie"], ukuran: 40, posisi: { kanan: 14, bawah: 8 }, opasitas: 0.55 }
```

**Body: ilustrasi scene memenuhi layar, sangat tipis**

```js
{ pada: "body", gen: "perpustakaan/2/scene", opasitas: 0.05 }
```

**Sidebar (contoh, belum diuji di tata letak learn)**

```js
{ pada: "#menu", gen: "b-mon", ukuran: 40, posisi: { kiri: 12, bawah: 12 }, opasitas: 0.5 }
```

## Mematikan

- Satu aturan: `aktif: false`.
- Semua aksen sementara: tambahkan `?polos` di alamat halaman.
- Lewat kode: `aksen.destroy()` membersihkan semua yang dipasang dan mengembalikan style asli elemen.

## Pengganti objek lama

| Dulu | Sekarang |
|---|---|
| `objek.donatLatar` | aturan `pada: "body"`, `gen: "b-don"` (irisan tetap, 4 warna palet) |
| `objek.barLatar` | aturan `pada: "body"`, `gen: "b-gra"` |
| `objek.cincinHero` | aturan `pada: ".lp-slider"`, `gen: "b-don"`, `depan: true` |
| `objek.barHero` | aturan `pada: ".lp-slider"`, `gen: "b-gra"`, `depan: true` (tanpa nilai, jumlah, dan warna per batang) |
| `objek.barKartu` | aturan `pada: ".card.aksen"`, `gen: "b-gra"` |
| `objek.cincinKartu`, `objek.chipKartu`, `objek.gen` (sidebar) | dihapus, tanpa padanan langsung |
| saklar `dekor`, `bar`, `hero`, `ikon`, `gen` | dihapus |

Kunci lama yang masih tertulis di `config.js` diabaikan tanpa pesan error.

## Bila objek tidak tampil

1. **Nama salah**: konsol browser menampilkan peringatan `aksen.js: latar "..." tidak ada di gen.data.js`. Cek dengan `Object.keys(genData.props)` atau `gen.slugs()`.
2. **`b-don` tidak ada**: prop ini ditambahkan di `gen.data.js` terbaru. Unggah file itu ke `kit.donat.id/svg/` (sumbernya `kit/svg/gen.data.js`) dan naikkan `?v=` pada pemanggilnya di `index.html`.
3. **Tertutup elemen**: untuk hero dan target yang punya latar solid, tambahkan `depan: true`. Untuk body, coba `opasitas: 1` dulu untuk memastikan objeknya ada.
4. **`config.js` lama masih termuat**: lakukan hard refresh (Ctrl+Shift+R) atau naikkan `?v=`.
5. **gen.js atau gen.data.js belum selesai dimuat** saat `aksen.js` berjalan: pasang `aksen.js` setelah kedua script itu.
