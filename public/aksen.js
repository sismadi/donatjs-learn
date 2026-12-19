/*!
 * aksen.js: modul warna aksen untuk DonatJS Learn (learn.donat.id)
 * Menambah warna emas, biru langit, hijau, dan indigo (palet latar IPWIJA/DonatJS) di atas tema kit,
 * tanpa mengubah --pColor dan tanpa menyentuh logika aplikasi.
 *
 * Pasang (setelah semua script kit, di akhir <body>):
 *   <script type="module" src="aksen.js"></script>
 * Atur / matikan:
 *   import { aksen } from "./aksen.js";  aksen.init({ dekor: false });  aksen.destroy();
 * Cepat dimatikan tanpa mengubah kode: tambahkan ?polos pada alamat halaman.
 */

const PALET_BAWAAN = { navy: "#0b1f5c", biru: "#2f6bdb", emas: "#f2b544", langit: "#29a0e8", hijau: "#3aa06e", indigo: "#4f52c4" };
const PALET = { ...PALET_BAWAAN };
const URUTAN_BAWAAN = ["emas", "langit", "hijau", "indigo"];
let SIKLUS = URUTAN_BAWAAN.map((k) => PALET[k]); // warna bergilir kartu, bar, dan chip

const DEFAULTS = {
  dekor: true,      // cincin donut di latar halaman
  kartu: true,      // garis atas berwarna pada kartu angka (.kpi-val), memakai .card.aksen milik kit
  hero: true,       // cincin donut di sudut slider hero
  tombol: true,     // tombol utama .lp-btn-solid berwarna emas
  menu: true,       // penanda emas pada menu aktif
  bar: true,        // objek grafik bar: di hero, di latar kanan bawah, dan mini di kartu
  ikon: true,       // chip ikon svg.js (bar, pie, chart, laporan) pada kartu angka
  gen: true,        // ilustrasi prop gen.js (grafik dan pie) berwarna aksen di sidebar

  // ---- warna ----
  warna: {},        // ganti warna palet: { emas: "#e8a93b", langit: "#38bdf8", hijau, indigo, biru, navy }
  urutan: URUTAN_BAWAAN, // urutan warna bergilir (nama dari palet): ["emas", "langit", "hijau", "indigo"]
  ilustrasi: {      // ilustrasi hero (gen.js) dan lapisannya
    lapisan: 1,     // lapisan gelap transparan di atas ilustrasi: false = hilang, 0..1 = kekuatan (1 = asli)
    bulat: true,    // false = sembunyikan bulatan besar transparan di latar ilustrasi (dan .lp-hero-bg)
    kilau: true,    // false = sembunyikan titik kilau kecil
    latar: null,    // ["#atas", "#bawah"] = ganti gradien latar ilustrasi
    benda: null,    // null = warna tema; "aksen" = pakai palet aksen; atau { 1: "#f2b544", 2: "#29a0e8", ... } per nomor tone 0..8
  },

  // ---- objek dekorasi: warna, jumlah, posisi, ukuran ----
  // posisi : { kiri, kanan, atas, bawah }  angka = px, teks = satuan CSS ("6%", "2rem"); negatif = keluar dari tepi
  // warna  : nama palet ("emas"), kode warna ("#f2b544"), atau daftar warna (bergilir); null = urutan warna aksen
  // nilai  : tinggi tiap batang 0..1 (jumlah batang = panjang daftar); jumlah: N = ulangi/potong daftar nilai jadi N batang
  // irisan : [[persen, warna], ...] untuk cincin donut; opasitas 0..1; false = matikan objek itu
  objek: {
    donatLatar: [   // cincin donut di latar halaman (daftar: tambah/hapus/ubah isinya)
      { ukuran: 380, tebal: 56, posisi: { kanan: -120, atas: -120 }, irisan: [[45, "emas"], [27, "hijau"], [23, "langit"]], opasitas: 0.14 },
      { ukuran: 300, tebal: 48, posisi: { kiri: -100, bawah: -110 }, irisan: [[60, "indigo"], [25, "biru"]], opasitas: 0.14 },
      { ukuran: 110, tebal: 18, posisi: { kanan: "6%", bawah: "8%" }, irisan: [[50, "emas"], [30, "langit"]], opasitas: 0.14 },
    ],
    barLatar: { lebar: 230, tinggi: 190, nilai: [0.38, 0.72, 0.5, 1, 0.68], warna: null, posisi: { kanan: 26, bawah: 0 }, opasitas: 0.14 }, // bar di latar kanan bawah
    barHero: { lebar: 190, tinggi: 150, nilai: [0.4, 0.7, 0.5, 1, 0.72], warna: null, posisi: { kanan: 16, bawah: 0 }, opasitas: 0.38 },    // bar di pojok hero
    cincinHero: { ukuran: 230, tebal: 30, posisi: { kanan: -70, atas: -70 }, irisan: [[42, "emas"], [26, "hijau"], [26, "langit"]], opasitas: 0.4 }, // donut di hero
    barKartu: { lebar: 34, tinggi: 26, nilai: null, jumlah: 3, warna: null, posisi: { kanan: 14, bawah: 8 }, opasitas: 0.55 },        // bar mini di kartu angka (nilai null = pola bawaan)
    cincinKartu: { ukuran: 64, tebal: 9, posisi: { kanan: -16, atas: -16 }, persen: 70, opasitas: 0.2 },                            // busur di sudut kartu (warna = warna kartu)
    chipKartu: { ukuran: 30, ikon: ["bar", "pie", "chart", "laporan"], posisi: { kanan: 12, atas: 10 } },                          // chip ikon svg.js di kartu
    gen: { props: ["b-gra", "b-pie"], ukuran: 64 },                                                                                 // prop gen.js di sidebar (nama: lihat gen.data.js)
  },
};
// Pengaturan juga boleh ditulis di config.js:  var appAksen = { ilustrasi: { lapisan: false }, warna: { emas: "#e8a93b" } };
// Urutan rujukan: DEFAULTS < appAksen < argumen aksen.init({...}). Objek bersarang (warna, ilustrasi) digabung per kunci.

const ID_CSS = "aksen-css";
const ID_DEKOR = "aksen-dekor";
let obs = null, opts = null, timer = 0;

/** nama palet / kode warna -> warna */
const wr = (x) => PALET[x] || x;
/** warna objek: null = SIKLUS, string = satu warna, array = bergilir */
const daftarWarna = (w) => (w == null ? SIKLUS : [].concat(w).map(wr));
/** { kiri, kanan, atas, bawah } -> "left:..;top:.." (angka = px) */
const posCss = (p = {}) => Object.entries({ kiri: "left", kanan: "right", atas: "top", bawah: "bottom" })
  .filter(([k]) => p[k] != null).map(([k, c]) => `${c}:${typeof p[k] === "number" ? p[k] + "px" : p[k]}`).join(";");
/** objek aktif? (false = mati; dipengaruhi saklar utama dekor/bar/hero) */
const ada = (k) => opts.objek[k] && opts.objek[k] !== false;
/** conic-gradient dari irisan [[persen, warna],...] dengan celah kecil */
const conic = (irisan) => {
  let a = 0;
  const p = irisan.map(([n, w]) => { const s = `${wr(w)} ${a}% ${a + n - 0.6}%`; a += n; return s; });
  return `conic-gradient(${p.join(",")},transparent ${a - 0.6}%)`;
};

function cssCincinKartu() {
  if (!ada("cincinKartu")) return "";
  const o = opts.objek.cincinKartu;
  return `html.aksen .card.aksen::after{content:"";position:absolute;${posCss(o.posisi)};width:${o.ukuran}px;height:${o.ukuran}px;border-radius:50%;
  border:${o.tebal}px solid var(--aksen,var(--aksen-emas));opacity:${o.opasitas};pointer-events:none;
  -webkit-mask:conic-gradient(#000 0 ${o.persen}%,transparent ${o.persen}% 100%);mask:conic-gradient(#000 0 ${o.persen}%,transparent ${o.persen}% 100%)}`;
}
function cssCincinHero() {
  if (!opts.hero || !ada("cincinHero")) return "";
  const o = opts.objek.cincinHero;
  return `html.aksen .lp-slider::after{content:"";position:absolute;${posCss(o.posisi)};width:${o.ukuran}px;height:${o.ukuran}px;border-radius:50%;z-index:3;
  border:${o.tebal}px solid transparent;opacity:${o.opasitas};pointer-events:none;background:${conic(o.irisan)} border-box;
  -webkit-mask:linear-gradient(#000 0 0) padding-box exclude,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude}`;
}
function cssChipGen() {
  const c = opts.objek.chipKartu, g = opts.objek.gen, r = [];
  if (c) r.push(`html.aksen .card.aksen .aksen-chip{position:absolute;${posCss(c.posisi)};width:${c.ukuran}px;height:${c.ukuran}px;border-radius:50%;z-index:1;
  display:flex;align-items:center;justify-content:center;pointer-events:none;background:color-mix(in srgb,var(--aksen,var(--aksen-emas)) 16%,#fff)}
html.aksen .card.aksen .aksen-chip svg{width:${Math.round(c.ukuran * 0.6)}px;height:${Math.round(c.ukuran * 0.6)}px}`);
  r.push("html.aksen .card.aksen .aksen-mini{position:absolute;pointer-events:none;line-height:0}");
  if (g) r.push(`.aksen-gen{display:flex;gap:6px;justify-content:center;padding:10px 8px 0;pointer-events:none}
.aksen-gen svg{width:${g.ukuran}px;height:auto;filter:drop-shadow(0 4px 8px rgba(0,0,0,.18))}`);
  return r.join("\n");
}

function cssIlustrasi() {
  const il = opts.ilustrasi, r = [];
  const l = il.lapisan;
  if (l === false || l === 0) r.push("html.aksen .lp-hero-gelap,html.aksen .lp-slide.lh-foto::before{display:none!important}");
  else if (typeof l === "number" && l !== 1) r.push(`html.aksen .lp-hero-gelap,html.aksen .lp-slide.lh-foto::before{opacity:${Math.max(0, Math.min(1, l))}}`);
  if (il.bulat === false) r.push("html.aksen .lp-hero-bg{display:none!important}");
  return r.join("\n");
}

const css = () => `
html.aksen{
  --aksen-navy:${PALET.navy};--aksen-biru:${PALET.biru};--aksen-emas:${PALET.emas};
  --aksen-langit:${PALET.langit};--aksen-hijau:${PALET.hijau};--aksen-indigo:${PALET.indigo};
  --aksen-tinta:#1a2a5c;
}
/* kartu angka: kit sudah punya .card.aksen (garis atas var(--aksen)); di sini ditambah titik cincin donut */
html.aksen .card.aksen{position:relative;overflow:hidden}
${cssCincinKartu()}
html.aksen .card.aksen .kpi-val{color:var(--aksen,inherit)}
/* tombol utama */
html.aksen.aksen-tombol .lp-btn-solid{
  background:linear-gradient(135deg,color-mix(in srgb,var(--aksen-emas) 78%,#fff),var(--aksen-emas));color:var(--aksen-tinta);
  box-shadow:0 6px 16px -6px color-mix(in srgb,var(--aksen-emas) 70%,transparent);transition:transform .15s,box-shadow .15s,filter .2s;
}
html.aksen.aksen-tombol .lp-btn-solid:hover{transform:translateY(-1px);box-shadow:0 10px 20px -8px color-mix(in srgb,var(--aksen-emas) 90%,transparent)}
/* menu aktif dan lencana */
html.aksen.aksen-menu .menu li.active{box-shadow:inset 4px 0 0 var(--aksen-emas)}
html.aksen.aksen-menu .dt-menu li.active{border-left-color:var(--aksen-emas)}
html.aksen .nf-badge{background:var(--aksen-emas);color:var(--aksen-tinta)}
/* label kecil di hero */
html.aksen .lp-slide .lp-pill{background:var(--aksen-emas);color:var(--aksen-tinta)}
html.aksen .lp-slide-text h1 em{color:var(--aksen-emas)}
/* hero: cincin donut warna-warni di sudut kanan atas */
${cssCincinHero()}
${cssIlustrasi()}
/* objek bar (hero, latar) dan chip ikon kartu */
.aksen-bar{position:absolute;z-index:3;pointer-events:none;line-height:0}
.aksen-bar rect,#${ID_DEKOR} .aksen-bars rect{transform-box:fill-box;transform-origin:50% 100%}
@media (prefers-reduced-motion:no-preference){
  .aksen-bar rect,#${ID_DEKOR} .aksen-bars rect{animation:aksen-naik .9s cubic-bezier(.2,.8,.2,1) both}
  .aksen-bar rect:nth-child(2),#${ID_DEKOR} .aksen-bars rect:nth-child(2){animation-delay:.08s}
  .aksen-bar rect:nth-child(3),#${ID_DEKOR} .aksen-bars rect:nth-child(3){animation-delay:.16s}
  .aksen-bar rect:nth-child(4),#${ID_DEKOR} .aksen-bars rect:nth-child(4){animation-delay:.24s}
  .aksen-bar rect:nth-child(5),#${ID_DEKOR} .aksen-bars rect:nth-child(5){animation-delay:.32s}
}
@keyframes aksen-naik{from{transform:scaleY(0)}to{transform:scaleY(1)}}
${cssChipGen()}
@media (max-width:900px){.aksen-gen{display:none}}
/* fokus, teks terpilih, progress */
html.aksen :focus-visible{outline-color:var(--aksen-emas)}
html.aksen ::selection{background:var(--aksen-emas);color:var(--aksen-tinta)}
html.aksen progress,html.aksen [role="progressbar"]{accent-color:var(--aksen-emas)}
/* cincin latar */
#${ID_DEKOR}{position:fixed;inset:0;z-index:-1;pointer-events:none;overflow:hidden}
#${ID_DEKOR} svg{position:absolute;opacity:.14}
#${ID_DEKOR} svg.aksen-bars{animation:none!important}
@media (prefers-reduced-motion:no-preference){#${ID_DEKOR} svg{animation:aksen-putar 160s linear infinite}}
@keyframes aksen-putar{to{transform:rotate(360deg)}}
@media print{#${ID_DEKOR}{display:none}html.aksen .card.aksen::after,html.aksen .lp-slider::after,.aksen-bar,.aksen-gen{display:none}}
`;

/** Cincin donut SVG dari irisan [[persen, warna], ...] */
function donut(o) {
  const { ukuran, tebal, irisan, opasitas, posisi } = o;
  const r = (ukuran - tebal) / 2, k = 2 * Math.PI * r, gap = 6, c = ukuran / 2;
  let off = 0;
  const arcs = irisan.map(([p, w]) => {
    const len = Math.max(0, (p / 100) * k - gap);
    const el = `<circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="${wr(w)}" stroke-width="${tebal}" stroke-dasharray="${len} ${k - len}" stroke-dashoffset="${-off}" transform="rotate(-90 ${c} ${c})"/>`;
    off += (p / 100) * k;
    return el;
  });
  return `<svg style="position:absolute;${posCss(posisi)};opacity:${opasitas ?? 0.14}" width="${ukuran}" height="${ukuran}" viewBox="0 0 ${ukuran} ${ukuran}" aria-hidden="true">${arcs.join("")}</svg>`;
}

/** Grafik bar dari { lebar, tinggi, nilai[0..1], jumlah, warna } */
function bars(o, kelas, gaya) {
  const w = o.lebar, h = o.tinggi;
  let nilai = o.nilai && o.nilai.length ? o.nilai : [0.5, 0.9, 0.65];
  if (o.jumlah) nilai = Array.from({ length: o.jumlah }, (_, i) => nilai[i % nilai.length]);
  const cols = daftarWarna(o.warna);
  const n = nilai.length, gap = Math.round(w / n * 0.28), bw = (w - gap * (n - 1)) / n;
  const r = nilai.map((t, i) => {
    const bh = Math.max(6, t * h);
    return `<rect x="${(i * (bw + gap)).toFixed(1)}" y="${(h - bh).toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="${Math.min(8, bw / 3).toFixed(1)}" fill="${cols[i % cols.length]}"/>`;
  }).join("");
  return `<svg class="${kelas || ""}" style="${gaya || ""}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${r}</svg>`;
}

/** Prop gen.js (kotak 100x100) dengan warna tema diganti warna aksen */
function propAksen(nama) {
  if (!window.gen || !(typeof genData !== "undefined" && genData.props?.[nama])) return "";
  let i = 0;
  return window.gen.prop(nama)
    .replace(/fill:var\(--pColor\)/g, () => `fill:${SIKLUS[i++ % SIKLUS.length]}`)
    .replace(/fill:color-mix\(in srgb, var\(--pColor\) (?:84|72)%, white\)/g, `fill:${PALET.langit}`)
    .replace(/fill:color-mix\(in srgb, var\(--pColor\) 55%, white\)/g, `fill:${PALET.emas}`);
}

function pasangDekor() {
  if (document.getElementById(ID_DEKOR)) return;
  const d = document.createElement("div");
  d.id = ID_DEKOR;
  const O = opts.objek;
  if (Array.isArray(O.donatLatar)) d.innerHTML = O.donatLatar.map(donut).join("");
  if (opts.bar && ada("barLatar")) {
    d.insertAdjacentHTML("beforeend", bars(O.barLatar, "aksen-bars", `position:absolute;${posCss(O.barLatar.posisi)};opacity:${O.barLatar.opasitas}`));
  }
  document.body.prepend(d);
}

/** Beri .aksen + --aksen pada kartu yang memuat .kpi-val, warna bergilir per kelompok kartu. */
function tandaiKartu() {
  const per = new Map();
  document.querySelectorAll(".card .kpi-val").forEach((v) => {
    const kartu = v.closest(".card");
    if (!kartu || kartu.dataset.aksenOto === "x") return;
    if (kartu.classList.contains("aksen") && !kartu.dataset.aksenOto) return; // sudah diatur kit
    const induk = kartu.parentElement?.closest(".kisi, .card-container, .row, .dash") || document.body;
    const i = per.get(induk) ?? 0;
    per.set(induk, i + 1);
    if (!kartu.dataset.aksenOto) {
      kartu.classList.add("aksen");
      kartu.style.setProperty("--aksen", SIKLUS[i % SIKLUS.length]);
      kartu.dataset.aksenOto = "1";
      const w = SIKLUS[i % SIKLUS.length], O = opts.objek;
      if (opts.ikon && O.chipKartu && !kartu.querySelector(".aksen-chip")) {
        const ik = O.chipKartu.ikon, px = Math.round(O.chipKartu.ukuran * 0.6);
        kartu.insertAdjacentHTML("afterbegin", `<span class="aksen-chip" data-aksen-hias aria-hidden="true"><img data-src="?${ik[i % ik.length]}/${px}/${w}" alt=""></span>`);
      }
      if (opts.bar && ada("barKartu") && !kartu.querySelector(".aksen-mini")) {
        const bk = O.barKartu, pola = [[.5, .9, .65], [.8, .45, 1], [.4, .7, .95], [.9, .6, .75]][i % 4];
        const nilai = bk.nilai || pola;
        kartu.insertAdjacentHTML("beforeend", `<span class="aksen-mini" data-aksen-hias style="${posCss(bk.posisi)};opacity:${bk.opasitas}">${bars({ ...bk, nilai, jumlah: bk.jumlah })}</span>`);
      }
    }
  });
}

/** Warna ilustrasi hero (gen.js): ganti warna tone benda, gradien latar, bulatan dan kilau. Dipasang sekali per svg. */
const PRESET_BENDA = () => ({ 1: PALET.emas, 2: PALET.langit, 5: PALET.hijau, 6: PALET.indigo, 7: PALET.biru, 8: PALET.indigo });
function ilustrasiHero() {
  const il = opts.ilustrasi;
  const tone = (typeof genData !== "undefined" && genData.tone) || [];
  const peta = il.benda === "aksen" ? PRESET_BENDA() : il.benda && typeof il.benda === "object" ? il.benda : null;
  document.querySelectorAll(".lp-hero-gen svg.gen-svg:not([data-aksen-il])").forEach((svg) => {
    svg.setAttribute("data-aksen-il", "1");
    const els = [...svg.querySelectorAll("*")];
    if (peta) {
      // tone terpanjang dulu: "var(--pColor)" adalah bagian dari "color-mix(... var(--pColor) 55% ...)"
      const daftar = [...new Set(tone)].map((t) => [t, tone.indexOf(t)]).sort((a, b) => b[0].length - a[0].length);
      els.forEach((el) => {
        let st = el.getAttribute("style");
        if (!st || !/var\(--p/.test(st)) return;
        let ada = false;
        daftar.forEach(([t, i]) => {
          const w = [i, ...tone.map((x, j) => (x === t ? j : -1)).filter((j) => j >= 0)].map((j) => peta[j]).find(Boolean);
          if (w && st.includes(t)) { st = st.split(t).join(`\u0001${w}\u0001`); ada = true; }
        });
        if (ada) { el.dataset.aksenAsli = el.getAttribute("style"); el.setAttribute("style", st.replace(/\u0001([^\u0001]*)\u0001/g, "$1")); }
      });
    }
    if (il.latar?.length) {
      const stops = svg.querySelectorAll("linearGradient stop");
      if (stops.length) { [stops[0], stops[stops.length - 1]].forEach((x) => { x.dataset.aksenAsli = x.getAttribute("style") ?? ""; }); stops[0].style.stopColor = il.latar[0]; stops[stops.length - 1].style.stopColor = il.latar[1] || il.latar[0]; }
    }
    els.forEach((el) => {
      if (el.tagName !== "circle") return;
      const r = +el.getAttribute("r"), op = parseFloat((el.getAttribute("style") || "").match(/fill-opacity:\s*([\d.]+)/)?.[1]);
      if (il.bulat === false && r > 100 && op < 0.4) { el.dataset.aksenAsli = el.getAttribute("style") ?? ""; el.style.display = "none"; }
      if (il.kilau === false && r < 6 && op <= 0.3) { el.dataset.aksenAsli = el.dataset.aksenAsli ?? (el.getAttribute("style") ?? ""); el.style.display = "none"; }
    });
  });
}

/** Objek di hero (bar) dan sidebar (prop gen.js); dipasang sekali per elemen */
function tandaiObjek() {
  const O = opts.objek;
  if (opts.bar && opts.hero && ada("barHero")) {
    document.querySelectorAll(".lp-slider").forEach((el) => {
      if (el.querySelector(".aksen-bar")) return;
      el.insertAdjacentHTML("beforeend", `<div class="aksen-bar" data-aksen-hias style="${posCss(O.barHero.posisi)};opacity:${O.barHero.opasitas}">${bars(O.barHero)}</div>`);
    });
  }
  if (opts.gen && ada("gen")) {
    const menu = document.querySelector("#menu #leftmenu");
    if (menu && !document.querySelector(".aksen-gen")) {
      const h = O.gen.props.map(propAksen).join("");
      if (h) menu.insertAdjacentHTML("afterend", `<div class="aksen-gen" data-aksen-hias>${h}</div>`);
    }
  }
}

function tandai() {
  ilustrasiHero();
  if (opts.kartu) tandaiKartu();
  tandaiObjek();
}

function init(user = {}) {
  destroy();
  if (/[?&]polos\b/.test(location.search)) return aksen; // ?polos = tanpa aksen
  const cfg = (typeof window !== "undefined" && window.appAksen) || {};
  opts = { ...DEFAULTS, ...cfg, ...user };
  ["warna", "ilustrasi"].forEach((k) => { opts[k] = { ...DEFAULTS[k], ...cfg[k], ...user[k] }; });
  // objek: tiap kunci digabung per sifat; false mematikan; daftar (donatLatar) dan posisi diganti utuh
  opts.objek = {};
  Object.keys(DEFAULTS.objek).forEach((k) => {
    const d = DEFAULTS.objek[k], c = cfg.objek?.[k], u = user.objek?.[k], v = u !== undefined ? u : c;
    opts.objek[k] = v === false ? false : Array.isArray(d) ? (Array.isArray(v) ? v : d) : { ...d, ...c, ...u };
  });
  Object.assign(PALET, PALET_BAWAAN, opts.warna);
  SIKLUS = (opts.urutan?.length ? opts.urutan : URUTAN_BAWAAN).map((k) => PALET[k] || k); // nama palet atau warna langsung
  const root = document.documentElement;
  root.classList.add("aksen");
  ["tombol", "menu", "hero"].forEach((k) => root.classList.toggle("aksen-" + k, !!opts[k]));
  const s = document.createElement("style");
  s.id = ID_CSS;
  s.textContent = css();
  document.head.append(s);
  if (opts.dekor && !(opts.objek.donatLatar === false && opts.objek.barLatar === false)) pasangDekor();
  tandai();
  // aplikasi satu halaman: isi #content diganti saat pindah menu, tandai ulang
  obs = new MutationObserver(() => { clearTimeout(timer); timer = setTimeout(tandai, 100); });
  obs.observe(document.body, { childList: true, subtree: true });
  return aksen;
}

function destroy() {
  obs?.disconnect(); obs = null; clearTimeout(timer);
  document.getElementById(ID_CSS)?.remove();
  document.getElementById(ID_DEKOR)?.remove();
  document.documentElement.classList.remove("aksen", "aksen-tombol", "aksen-menu", "aksen-hero");
  document.querySelectorAll("[data-aksen-asli]").forEach((el) => { el.setAttribute("style", el.dataset.aksenAsli); delete el.dataset.aksenAsli; });
  document.querySelectorAll("[data-aksen-il]").forEach((el) => el.removeAttribute("data-aksen-il"));
  document.querySelectorAll("[data-aksen-hias]").forEach((el) => el.remove());
  document.querySelectorAll('[data-aksen-oto="1"]').forEach((el) => {
    el.classList.remove("aksen"); el.style.removeProperty("--aksen"); delete el.dataset.aksenOto;
  });
}

export const aksen = { init, destroy, palet: PALET };
export default aksen;

if (typeof document !== "undefined") {
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", () => init()) : init();
}
