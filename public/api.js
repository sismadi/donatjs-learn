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
    });

    // ---- foto profil: dikecilkan di peramban lalu disimpan di D1 (maks. 100 KB), bukan di localStorage ----
    // pengguna.foto berisi kode; alamat gambarnya /api/foto/<kode>. window.fotoUrl(baris) mengembalikan alamat itu.
    var FOTO_MAKS = 100 * 1024, FOTO_ASAL_MAKS = 8 * 1024 * 1024;
    window.fotoUrl = function(r) { return r && r.foto ? '/api/foto/' + r.foto : ''; };
    var kecilkan = function(file) {
        return new Promise(function(ok, tidak) {
            if (!file || !/^image\/(jpeg|png|webp|gif)$/.test(file.type)) { return tidak(new Error('Pilih gambar JPEG, PNG, atau WebP')); }
            if (file.size > FOTO_ASAL_MAKS) { return tidak(new Error('Berkas terlalu besar (maksimum 8 MB)')); }
            var url = URL.createObjectURL(file), im = new Image();
            im.onerror = function() { URL.revokeObjectURL(url); tidak(new Error('Gambar tidak dapat dibaca')); };
            im.onload = function() {
                URL.revokeObjectURL(url);
                var w = im.naturalWidth, h = im.naturalHeight, s = Math.min(w, h), hasil = null;
                // dipotong persegi dari tengah, lalu dicoba bertahap sampai muat di batas
                [400, 300, 200].some(function(sisi) {
                    var cv = document.createElement('canvas'), cx = cv.getContext('2d');
                    cv.width = cv.height = sisi;
                    cx.fillStyle = '#fff'; cx.fillRect(0, 0, sisi, sisi);
                    cx.drawImage(im, (w - s) / 2, (h - s) / 2, s, s, 0, 0, sisi, sisi);
                    return [0.85, 0.75, 0.65, 0.55, 0.45].some(function(q) {
                        var g = cv.toDataURL('image/jpeg', q);
                        if (Math.floor((g.length - g.indexOf(',') - 1) * 3 / 4) <= FOTO_MAKS) { hasil = g; return true; }
                        return false;
                    });
                });
                if (hasil) { ok(hasil); } else { tidak(new Error('Foto tidak dapat dikecilkan sampai ' + FOTO_MAKS / 1024 + ' KB, coba gambar lain')); }
            };
            im.src = url;
        });
    };
    window.foto = {
        pilih: function(file) { return kecilkan(file).then(function(g) { return post({ mod: 'foto_simpan', data: { gambar: g } }); }).then(muat); },
        hapus: function() { return post({ mod: 'foto_simpan', data: { gambar: '' } }).then(muat); }
    };
    var kosong = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" fill="#c9ced6"/><circle cx="48" cy="38" r="17" fill="#fff"/><path d="M14 96c2-22 16-32 34-32s32 10 34 32z" fill="#fff"/></svg>');
    // kartu "Foto profil" di halaman profil (beranda/profil)
    var kartu = function() {
        var c = document.getElementById('content');
        if (!c || !c.firstChild || !/^\?beranda\/profil(\/|$)/.test(location.search) || document.getElementById('foto-profil')) { return; }
        var a = window.auth && auth.akun && auth.akun();
        var r = a && a.id && dataset.pengguna && dataset.pengguna.data.filter(function(x) { return x.id === a.id; })[0];
        if (!r) { return; }
        var el = document.createElement('div'), img = new Image(), kolom = document.createElement('div'), st = document.createElement('div');
        var inp = document.createElement('input'), hapus = document.createElement('button'), judul = document.createElement('strong'), ket = document.createElement('div');
        el.id = 'foto-profil';
        el.style.cssText = 'display:flex;gap:16px;align-items:center;flex-wrap:wrap;margin:0 0 16px;padding:16px;border:1px solid rgba(128,128,128,.3);border-radius:12px';
        img.alt = 'Foto profil'; img.width = img.height = 96; img.style.cssText = 'border-radius:50%;object-fit:cover;background:#c9ced6';
        img.src = window.fotoUrl(r) || kosong;
        judul.textContent = 'Foto profil';
        ket.style.cssText = 'font-size:.85em;opacity:.7;margin:2px 0 8px';
        ket.textContent = 'JPEG, PNG, atau WebP. Dipotong persegi dan dikecilkan otomatis; maksimum ' + FOTO_MAKS / 1024 + ' KB.';
        inp.type = 'file'; inp.accept = 'image/jpeg,image/png,image/webp';
        hapus.type = 'button'; hapus.textContent = 'Hapus foto'; hapus.style.marginLeft = '8px'; hapus.hidden = !r.foto;
        st.style.cssText = 'font-size:.85em;margin-top:6px;min-height:1.2em';
        var kerja = function(janji, pesan) {
            inp.disabled = hapus.disabled = true; st.textContent = 'Menyimpan…';
            janji.then(function() { d.info(pesan); el.remove(); kartu(); })
                .catch(function(e) { st.textContent = e.message; d.info(e.message); inp.disabled = hapus.disabled = false; inp.value = ''; });
        };
        inp.onchange = function() { if (inp.files[0]) { kerja(foto.pilih(inp.files[0]), 'Foto tersimpan'); } };
        hapus.onclick = function() { kerja(foto.hapus(), 'Foto dihapus'); };
        kolom.appendChild(judul); kolom.appendChild(ket); kolom.appendChild(inp); kolom.appendChild(hapus); kolom.appendChild(st);
        el.appendChild(img); el.appendChild(kolom);
        c.insertBefore(el, c.firstChild);
    };

    // ---- profil publik (?auth/publik/<slug>): bila pemiliknya punya foto, foto menggantikan logo ----
    // logo = gambar di .logo (kop menu) dan gambar ?donat/... di dalam #content; logo asli dipulihkan saat keluar dari halaman itu
    var fotoSlug = {};   // slug -> kode foto ('' bila tidak ada); diisi dari profil_publik bila pemilik tidak ada di dataset
    var logoPublik = function() {
        var m = /^\?auth\/publik\/([^/&#]+)/.exec(location.search), slug = '';
        try { slug = m ? decodeURIComponent(m[1]) : ''; } catch (e) { slug = ''; }
        var gambar = [].slice.call(document.querySelectorAll('.logo img, #content img[data-src^="?donat/"]'));
        if (!slug) {
            gambar.filter(function(g) { return g.hasAttribute('data-asli'); }).forEach(function(g) {
                var o = JSON.parse(g.getAttribute('data-asli'));
                g.removeAttribute('data-asli'); g.style.cssText = o.gaya; g.alt = o.alt;
                if (o.ds !== null) { g.setAttribute('data-src', o.ds); } else { g.removeAttribute('data-src'); }
                if (o.src !== null) { g.setAttribute('src', o.src); } else { g.removeAttribute('src'); }
            });
            return;
        }
        var baris = dataset.pengguna && dataset.pengguna.data.filter(function(x) { return x.slug === slug && x.profil === 'Publik'; })[0];
        var kode = baris ? baris.foto : fotoSlug[slug];
        if (!baris && fotoSlug[slug] === undefined) {
            fotoSlug[slug] = '';
            post({ mod: 'profil_publik', data: { slug: slug } }).then(function(j) { fotoSlug[slug] = j.data.foto || ''; logoPublik(); }, function() {});
            return;
        }
        if (!kode) { return; }
        gambar.filter(function(g) { return !g.hasAttribute('data-asli') && !g.closest('#footer'); }).forEach(function(g) {
            g.setAttribute('data-asli', JSON.stringify({ src: g.getAttribute('src'), ds: g.getAttribute('data-src'), alt: g.alt, gaya: g.style.cssText }));
            g.removeAttribute('data-src');                       // supaya kit tidak menimpa dengan logo lagi
            g.alt = baris ? baris.nama : 'Foto profil';
            g.style.cssText = 'width:80px;height:80px;object-fit:cover;border-radius:50%';
            g.setAttribute('src', '/api/foto/' + kode);
        });
    };
    document.addEventListener('DOMContentLoaded', function() {
        var cek = function() { kartu(); logoPublik(); };
        new MutationObserver(cek).observe(document.body, { childList: true, subtree: true });
        window.addEventListener('popstate', cek); cek();
    });
})();
