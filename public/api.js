/* api.js: menghubungkan kit DonatJS ke Worker + D1 (/api), pengganti lms.data.js. Kit tidak diubah.
   Data dimuat sekali saat halaman dibuka, dimuat ulang setelah setiap perubahan; tidak disimpan di localStorage. */
var dataset = {};
(function() {
    var K = appInfo.prefix + '.';
    var simpan = function(k, v) { if (v === null) { localStorage.removeItem(K + k); } else { localStorage.setItem(K + k, v); } };
    var token = function() { return localStorage.getItem(K + 'token'); };
    var hasil = function(status, teks) {
        var j; try { j = JSON.parse(teks); } catch (x) { j = { status: false, msg: 'Server tidak dapat dihubungi' }; }
        if (status !== 200 || !j.status) { var e = new Error(j.msg || 'Permintaan gagal'); e.kode = status; throw e; }
        return j;
    };
    var post = function(body) {
        var h = { 'Content-Type': 'application/json' };
        if (token()) { h.Authorization = 'Bearer ' + token(); }
        return fetch('/api', { method: 'POST', headers: h, body: JSON.stringify(body) }).then(function(r) { return r.text().then(function(t) { return hasil(r.status, t); }); });
    };
    var pasang = function(j) {
        dataset = j.dataset;
        simpan('auth_session', j.user ? JSON.stringify({ email: String(j.user.email).toLowerCase(), name: j.user.nama, at: Date.now() }) : null);
        if (!j.user) { simpan('token', null); }
    };
    var muat = function() { return post({ mod: 'boot' }).then(pasang); };
    var gagal = function(e) { d.info(e.message); if (e.kode === 401) { keluar(); } };
    var ke = function(rute) { window.location.href = window.location.pathname + '?' + rute; };
    var keluar = function() {
        var selesai = function() { simpan('token', null); simpan('auth_session', null); ke('beranda/beranda/1'); };
        post({ mod: 'logout' }).then(selesai, selesai);
    };

    // muatan awal sinkron: skrip berikutnya (auth.js, menu.js) langsung memakai dataset
    var awal = function() {
        var x = new XMLHttpRequest();
        x.open('POST', '/api', false);
        x.setRequestHeader('Content-Type', 'application/json');
        if (token()) { x.setRequestHeader('Authorization', 'Bearer ' + token()); }
        x.send(JSON.stringify({ mod: 'boot' }));
        pasang(hasil(x.status, x.responseText));
    };
    try {
        try { awal(); } catch (e) { if (e.kode !== 401) { throw e; } simpan('token', null); simpan('auth_session', null); awal(); }
    } catch (e) {
        document.getElementById('content').textContent = 'Data gagal dimuat: ' + e.message;
        throw e;
    }

    // satu pintu data DonatJS: baca dari dataset, tulis ke server
    d.service.loaded = true;
    d.service.req = function(p, cb) {
        var tb = p.mod === 'table' ? p.nama : p.t;
        var balas = function() { var t = dataset[tb] || { data: [] }; cb(JSON.stringify({ status: true, tb: tb, tipe: t.tipe, data: t.data })); };
        if (!/^(create|update|delete)$/.test(p.mod)) { setTimeout(balas, 0); return; }
        var ids = p.mod === 'delete' ? String(p.id).split(',') : [p.id];
        ids.reduce(function(antre, id) { return antre.then(function() { return post({ t: tb, mod: p.mod, id: id, data: p.data }); }); }, Promise.resolve())
            .then(muat).then(balas).catch(function(e) { gagal(e); muat(); });
    };

    // ganti bagian yang semula hanya jalan di peramban (terpasang sebelum script.js membuka halaman)
    document.addEventListener('DOMContentLoaded', function() {
        var nilai = function(id) { return d.gebi(id).value; };

        auth.login = function(ev) {
            ev.preventDefault();
            if (!auth.checkCap()) { return false; }
            post({ mod: 'login', data: { email: nilai('au-email').trim(), password: nilai('au-pw') } })
                .then(function(j) { simpan('token', j.token); ke(auth.rute.setelah); })
                .catch(function(e) { auth.msg(e.message); auth.refreshCap(); });
            return false;
        };
        auth.logout = keluar;
        auth.register = function(ev) {
            ev.preventDefault();
            var o = { nama: nilai('au-name').trim(), email: nilai('au-email').trim(), password: nilai('au-pw') };
            if (!auth.cekPw(o.password, nilai('au-pw2')) || !auth.checkCap()) { return false; }
            post({ mod: 'register', data: o })
                .then(function() { auth.flash = 'Akun berhasil dibuat. Silakan masuk.'; navigate('auth/login/1'); })
                .catch(function(e) { auth.msg(e.message); auth.refreshCap(); });
            return false;
        };
        auth.forgot = function(ev) { ev.preventDefault(); auth.msg('Untuk mengganti kata sandi, hubungi admin.', 'ok'); return false; };

        if (window.lms) {
            var c = lms.controller, aksi = function(body, sesudah) { post(body).then(function(j) { return muat().then(function() { sesudah(j); }); }).catch(gagal); };
            c.ikut = function(kid) { aksi({ mod: 'daftar', data: { kursus_id: kid } }, function() { navigate('lms/belajar/' + kid); }); };
            c.tandai = function(kid, mid) { aksi({ mod: 'tandai', data: { kursus_id: kid, materi_id: mid } }, function() { c.belajar(String(kid)); }); };
            c.kumpul = function(kid) {
                clearInterval(lms._t);
                var p = lms.model.daftar(kid), st = p && c.ambil(p);
                if (!st) { return; }
                aksi({ mod: 'ujian', data: { kursus_id: kid, jawaban: st.jawab } }, function(j) {
                    c.simpan(p, null);
                    if (j.lulus) { d.info('Lulus dengan nilai ' + j.nilai); navigate('lms/sertifikat/1'); }
                    else { d.info('Nilai ' + j.nilai + ', belum lulus. Anda dapat mengulang.'); c.ujian(String(kid)); }
                });
            };
            c.setel = function(ev) {
                ev.preventDefault();
                var f = ev.target, id = Number(f.u.value), body = { mod: 'password', id: id, data: { password: f.p.value } };
                // admin mengganti sandinya sendiri: server meminta sandi lama
                if (id === auth.akun().id) { body.data.lama = window.prompt('Kata sandi lama Anda:') || ''; }
                post(body).then(function() { f.p.value = ''; d.info('Sandi tersimpan'); if (id === auth.akun().id) { keluar(); } }).catch(function(e) { d.info(e.message); });
                return false;
            };
            var verifikasi = c.verifikasi;
            c.verifikasi = function(kode) {
                if (!kode || kode === '1') { return verifikasi(kode); }
                post({ mod: 'verifikasi', data: { nomor: kode } }).then(function(j) {
                    var t = dataset.sertifikat.data;
                    if (j.data && !t.some(function(r) { return r.id === j.data.id; })) { t.push(j.data); }
                    else if (j.data) { Object.assign(t.filter(function(r) { return r.id === j.data.id; })[0], j.data); }
                    verifikasi(kode);
                }).catch(gagal);
            };
        }
        if (window.pesan) {
            var kirim = pesan.controller.kirim;
            pesan.controller.kirim = function(ev) {
                var f = ev.target, k = /^k(\d+)$/.exec(f.elements.k.value);
                if (!k) { return kirim(ev); }
                ev.preventDefault();
                post({ mod: 'siaran', data: { kursus_id: Number(k[1]), nama: f.elements.n.value, isi: f.elements.i.value } })
                    .then(function(j) { return muat().then(function() { d.info('Pesan terkirim ke ' + j.jumlah + ' penerima'); navigate('pesan/kotak/keluar'); }); }).catch(gagal);
                return false;
            };
        }

        // foto profil: pemilihan dan pengecilan memakai ui.pilihFoto milik kit; hanya tempat simpannya yang diganti, dari localStorage ke D1.
        // pengguna.foto berisi kode, gambarnya di /api/foto/<kode>; server menolak berkas di atas 100 KB.
        var alamatFoto = function(r) { return r && r.foto ? '/api/foto/' + r.foto : ''; };
        if (window.beranda) {
            var ubahFoto = function(gambar, pesan) {
                post({ mod: 'foto_simpan', data: { gambar: gambar } }).then(muat).then(function() { d.info(pesan); beranda.view.profil(); }).catch(gagal);
            };
            beranda.model.foto = function() { return alamatFoto(window.auth && auth.akun()); };      // dibaca chip kepala halaman, kartu profil, dan kelengkapan profil
            beranda.controller.foto = function() { ui.pilihFoto(function(img) { ubahFoto(img, 'Foto profil diganti'); }, 256); };
            beranda.controller.hapusFoto = function() { ubahFoto('', 'Foto profil dihapus, memakai inisial'); };
        }
        // profil publik (?auth/publik/<slug>): foto pemilik menggantikan logo pada kartu auth.shell bila ada
        if (window.auth && window.profilPublik) {
            var fotoPublik = '', publik = auth.controller.publik, shell = auth.shell;
            auth.controller.publik = function(slug) {
                var P = profilPublik, A = appAkses, s = String(slug || '').toLowerCase();
                fotoPublik = alamatFoto(ui.baris(A.tb).filter(function(r) { return String(r[P.slug]).toLowerCase() === s && r[P.status] === P.terbuka; })[0]);
                try { publik(slug); } finally { fotoPublik = ''; }
            };
            auth.shell = function() {
                shell.apply(auth, arguments);
                var im = fotoPublik && document.querySelector('.au-logo img');
                if (im) { im.removeAttribute('data-src'); im.width = im.height = 72; im.style.cssText = 'border-radius:50%;object-fit:cover'; im.src = fotoPublik; }
            };
        }
    });

    // halaman Unduhan (?m_unduhan/...): admin memakai tabel kit untuk mengubah data; semua orang lainnya (tamu, mahasiswa, dosen)
    // melihat daftar yang hanya bisa diunduh. Server tetap menolak tulis selain admin, jadi ini hanya soal tampilan.
    document.addEventListener('DOMContentLoaded', function() {
        var isi = document.getElementById('content');
        if (!isi) { return; }
        var admin = function() {
            var a = window.auth && auth.akun && auth.akun();
            var r = a && dataset.pengguna && dataset.pengguna.data.filter(function(p) { return p.id === a.id; })[0];
            return !!(r && r.peran === 'admin') || !!(a && a.peran === 'admin');
        };
        var el = function(t, c, x) { var e = document.createElement(t); if (c) { e.className = c; } if (x != null) { e.textContent = x; } return e; };
        var gaya = '.unduhan-lihat{max-width:1000px}.unduhan-lihat h2{margin:0 0 4px}.unduhan-lihat .sub{margin:0 0 16px;opacity:.75}' +
            '.unduhan-lihat h3{margin:22px 0 10px;font-size:15px;text-transform:uppercase;letter-spacing:.06em;opacity:.7}' +
            '.unduhan-lihat .kisi{display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(260px,1fr))}' +
            '.unduhan-lihat .kartu{border:1px solid var(--u-garis,rgba(120,140,190,.35));border-radius:12px;padding:14px 16px;display:flex;flex-direction:column;gap:6px}' +
            '.unduhan-lihat .kartu b{font-size:15px}.unduhan-lihat .kartu p{margin:0;font-size:13px;opacity:.8;flex:1}' +
            '.unduhan-lihat .ekst{align-self:flex-start;background:var(--u-lencana,#F2B544);color:var(--u-teks-lencana,#0A1A4A);font-size:11px;font-weight:bold;border-radius:6px;padding:2px 8px}' +
            '.unduhan-lihat a.unduh{margin-top:6px;display:inline-block;text-align:center;background:var(--u-primer,#164391);color:var(--u-di-primer,#fff);text-decoration:none;border-radius:9px;padding:9px 12px;font-weight:bold;font-size:14px}' +
            '.unduhan-lihat a.unduh:hover{background:var(--u-primer-tua,#0A1A4A)}' +
            '.unduhan-lihat .kartu{padding:0;overflow:hidden}.unduhan-lihat .isi{padding:12px 16px 16px;display:flex;flex-direction:column;gap:6px;flex:1}' +
            '.unduhan-lihat .thumb{display:block;position:relative;aspect-ratio:16/9;background:var(--u-tipis,#EAF0FF);overflow:hidden}' +
            '.unduhan-lihat .thumb img{display:block;width:100%;height:100%;object-fit:cover}' +
            '.unduhan-lihat .thumb .ubin{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;color:#fff;background:linear-gradient(135deg,var(--u-primer-tua,#0A1A4A),var(--u-primer-muda,#2F6FD0))}' +
            '.unduhan-lihat .thumb .ubin svg{width:44px;height:44px;opacity:.9}.unduhan-lihat .thumb .ubin span{font-weight:bold;font-size:20px;letter-spacing:.08em;color:#fff}';
        // warna mengikuti tema aplikasi: diturunkan dari sidebar (cadangan: meta theme-color), terang atau gelap sesuai latar halaman
        var rgb = function(s) { var m = /rgba?\(([^)]+)\)/.exec(s || ''), p = m && m[1].split(/[ ,\/]+/).map(parseFloat); return p ? { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 } : null; };
        var hex = function(s) { var m = /^#?([0-9a-f]{6})$/i.exec(String(s).trim()); return m ? { r: parseInt(m[1].substr(0, 2), 16), g: parseInt(m[1].substr(2, 2), 16), b: parseInt(m[1].substr(4, 2), 16), a: 1 } : null; };
        var lum = function(c) { return (0.299 * c.r + 0.587 * c.g + 0.114 * c.b) / 255; };
        var campur = function(c, k, t) { return { r: c.r + (k.r - c.r) * t, g: c.g + (k.g - c.g) * t, b: c.b + (k.b - c.b) * t, a: 1 }; };
        var css = function(c, a) { return 'rgba(' + Math.round(c.r) + ',' + Math.round(c.g) + ',' + Math.round(c.b) + ',' + (a == null ? 1 : a) + ')'; };
        var putih = { r: 255, g: 255, b: 255 }, hitam = { r: 0, g: 0, b: 0 };
        var latarDari = function(e) {
            for (; e && e.nodeType === 1; e = e.parentNode) { var c = rgb(getComputedStyle(e).backgroundColor); if (c && c.a > 0.5) { return c; } }
            return putih;
        };
        var warnaTema = function() {
            var gelap = lum(latarDari(isi)) < 0.5, dasar = null, sb = document.getElementById('menu'), meta = document.querySelector('meta[name="theme-color"]');
            var hdr = sb && sb.querySelector('.sidebar-header');
            [hdr, sb].forEach(function(e) { var c = e && rgb(getComputedStyle(e).backgroundColor); if (!dasar && c && c.a > 0.5) { dasar = c; } });
            dasar = dasar || (meta && hex(meta.content)) || hex('#164391');
            var p = dasar, i;
            for (i = 0; gelap && lum(p) < 0.35 && i < 8; i++) { p = campur(p, putih, 0.15); }
            for (i = 0; !gelap && lum(p) > 0.5 && i < 8; i++) { p = campur(p, hitam, 0.15); }
            var tua = campur(p, hitam, 0.3);
            return {
                '--u-primer': css(p), '--u-primer-tua': css(tua), '--u-primer-muda': css(campur(p, putih, 0.15)),
                '--u-di-primer': lum(p) > 0.6 ? '#0b1220' : '#fff',
                '--u-tipis': css(p, gelap ? 0.2 : 0.12), '--u-garis': css(p, 0.35),
                '--u-lencana': css(p, gelap ? 0.28 : 0.16), '--u-teks-lencana': css(gelap ? campur(p, putih, 0.55) : campur(p, hitam, 0.25))
            };
        };
        var gambar = function() {
            var t = dataset.unduhan && dataset.unduhan.data || [];
            var w = el('div', 'unduhan-lihat'); w.id = 'unduhan-lihat';
            var tema = warnaTema(); Object.keys(tema).forEach(function(k) { w.style.setProperty(k, tema[k]); });
            var s = el('style', null, gaya); w.appendChild(s);
            w.appendChild(el('h2', null, 'Unduhan'));
            w.appendChild(el('p', 'sub', 'Klik Unduh untuk menyimpan berkas ke perangkat Anda.'));
            if (!t.length) { w.appendChild(el('p', null, 'Belum ada berkas.')); return w; }
            var urut = [], per = {};
            t.forEach(function(r) { var j = r.jenis || 'Lainnya'; if (!per[j]) { per[j] = []; urut.push(j); } per[j].push(r); });
            urut.forEach(function(j) {
                w.appendChild(el('h3', null, j));
                var k = el('div', 'kisi');
                per[j].forEach(function(r) {
                    var c = el('div', 'kartu'), e = /\.([a-z0-9]+)(?:\?|$)/i.exec(r.berkas || ''), ekst = e ? e[1].toUpperCase() : 'BERKAS';
                    var t = el('a', 'thumb'); t.href = r.berkas; t.setAttribute('download', ''); t.setAttribute('aria-label', 'Unduh ' + r.nama); t.tabIndex = -1;
                    var ubin = function() {   // berkas bukan gambar (PPTX, PDF, dll.): ubin bertema berisi ikon dan tipe berkas
                        var u = el('div', 'ubin'); u.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/></svg>';
                        u.appendChild(el('span', null, ekst)); t.textContent = ''; t.appendChild(u);
                    };
                    if (/^(png|jpe?g|gif|webp|svg|avif)$/i.test(ekst)) {
                        var im = el('img'); im.src = r.berkas; im.alt = 'Pratinjau ' + r.nama; im.loading = 'lazy'; im.onerror = ubin; t.appendChild(im);
                    } else { ubin(); }
                    c.appendChild(t);
                    var b = el('div', 'isi');
                    b.appendChild(el('span', 'ekst', ekst));
                    b.appendChild(el('b', null, r.nama));
                    b.appendChild(el('p', null, r.keterangan || ''));
                    var a = el('a', 'unduh', 'Unduh'); a.href = r.berkas; a.setAttribute('download', '');
                    b.appendChild(a); c.appendChild(b); k.appendChild(c);
                });
                w.appendChild(k);
            });
            return w;
        };
        var sedang = false, pasangLihat = function() {
            if (sedang || !/^\?m_unduhan(\/|$)/.test(location.search) || admin() || document.getElementById('unduhan-lihat')) { return; }
            sedang = true;
            try { isi.textContent = ''; isi.appendChild(gambar()); } finally { sedang = false; }
        };
        new MutationObserver(function() { pasangLihat(); }).observe(isi, { childList: true });
        pasangLihat();
    });
})();
