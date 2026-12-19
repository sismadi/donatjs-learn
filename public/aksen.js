/*!
 * aksen.js: modul warna aksen untuk DonatJS Learn (learn.donat.id)
 * Menambah warna emas, biru langit, hijau, dan indigo (palet latar IPWIJA/DonatJS) di atas tema kit,
 * tanpa mengubah --pColor dan tanpa menyentuh logika aplikasi.
 *
 * Pasang (setelah semua script kit, di akhir <body>):
 *   <script type="module" src="aksen.js"></script>
 * Atur / matikan:
 *   import { aksen } from "./aksen.js";  aksen.init({ bar: false });  aksen.destroy();
 * Cepat dimatikan tanpa mengubah kode: tambahkan ?polos pada alamat halaman.
 */

const PALET_BAWAAN = { navy: "#0b1f5c", biru: "#2f6bdb", emas: "#f2b544", langit: "#29a0e8", hijau: "#3aa06e", indigo: "#4f52c4" };
const PALET = { ...PALET_BAWAAN };
const URUTAN_BAWAAN = ["emas", "langit", "hijau", "indigo"];
let SIKLUS = URUTAN_BAWAAN.map((k) => PALET[k]); // warna bergilir kartu, bar, dan objek gen

const DEFAULTS = {
  kartu: true,      // garis atas berwarna pada kartu angka (.kpi-val), memakai .card.aksen milik kit
  hero: true,       // objek bar di slider hero (barHero)
  tombol: true,     // tombol utama .lp-btn-solid berwarna emas
  menu: true,       // penanda emas pada menu aktif
  bar: true,        // objek grafik bar di slider hero (barHero)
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
  // opasitas 0..1; false = matikan objek itu (objek lain berupa donat, cincin, bar latar: sekarang lewat "latar" di bawah)
  objek: {
    barHero: { lebar: 190, tinggi: 150, nilai: [0.4, 0.7, 0.5, 1, 0.72], warna: null, posisi: { kanan: 16, bawah: 0 }, opasitas: 0.38 },    // bar di pojok hero
    gen: { props: ["b-gra", "b-pie"], ukuran: 64 },                                                                                 // prop gen.js di sidebar (nama: lihat gen.data.js)
  },

  // ---- latar dari gen.js: satu aturan = satu objek gen.js di satu tempat (body, hero, kartu, dst) ----
  // Konsepnya sama dengan hero.gen: "slug/varian/mode". Isi gen boleh dua jenis, dikenali otomatis dari gen.data.js:
  //   - nama prop ("b-pie", "b-gra", "b-cht", ...)  = satu benda 100x100, warnanya ikut palet aksen
  //   - slug niche ("perpustakaan/2/scene")           = ilustrasi gen.js; tanpa ukuran memenuhi kotak targetnya (slice)
  // pada     : "body" (tetap di layar, di belakang halaman) atau selector CSS apa saja (".lp-slider", ".card.aksen", ".kpi"): tiap elemen yang cocok diberi satu objek
  // gen      : satu teks, atau daftar teks. Daftar = bergilir per elemen (varian: ["b-gra", "b-pie", "b-cht"] atau ["perpustakaan/1/scene", "perpustakaan/2/scene"]); untuk "body" dipakai yang pertama
  // ukuran   : lebar px (prop: kotak persegi; scene: lebar kotak 3:2). Tanpa ukuran, scene memenuhi targetnya
  // posisi, opasitas : sama seperti objek lain (posisi diabaikan bila scene memenuhi target)
  // putar    : detik per putaran (animasi pelan), kosong = diam;  warna: "tema" = warna tema, bawaan = palet aksen
  // ponsel   : false = disembunyikan di layar <= 900px;  aktif: false = aturan dimatikan tanpa menghapusnya
  latar: [],
};
// Pengaturan juga boleh ditulis di config.js:  var appAksen = { ilustrasi: { lapisan: false }, warna: { emas: "#e8a93b" } };
// Urutan rujukan: DEFAULTS < appAksen < argumen aksen.init({...}). Objek bersarang (warna, ilustrasi) digabung per kunci.

const ID_CSS = "aksen-css";
const ID_LATAR = "aksen-latar";
let obs = null, opts = null, timer = 0;

/** nama palet / kode warna -> warna */
const wr = (x) => PALET[x] || x;
/** warna objek: null = SIKLUS, string = satu warna, array = bergilir */
const daftarWarna = (w) => (w == null ? SIKLUS : [].concat(w).map(wr));
/** { kiri, kanan, atas, bawah } -> "left:..;top:.." (angka = px) */
const posCss = (p = {}) => Object.entries({ kiri: "left", kanan: "right", atas: "top", bawah: "bottom" })
  .filter(([k]) => p[k] != null).map(([k, c]) => `${c}:${typeof p[k] === "number" ? p[k] + "px" : p[k]}`).join(";");
/** objek aktif? (false = mati; dipengaruhi saklar utama bar/hero/gen) */
const ada = (k) => opts.objek[k] && opts.objek[k] !== false;
function cssGen() {
  const g = opts.objek.gen, r = [];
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
/* kartu angka: kit sudah punya .card.aksen (garis atas var(--aksen)) */
html.aksen .card.aksen{position:relative;overflow:hidden}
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
${cssIlustrasi()}
/* objek bar hero */
.aksen-bar{position:absolute;z-index:3;pointer-events:none;line-height:0}
.aksen-bar rect{transform-box:fill-box;transform-origin:50% 100%}
@media (prefers-reduced-motion:no-preference){
  .aksen-bar rect{animation:aksen-naik .9s cubic-bezier(.2,.8,.2,1) both}
  .aksen-bar rect:nth-child(2):nth-child(2){animation-delay:.08s}
  .aksen-bar rect:nth-child(3):nth-child(3){animation-delay:.16s}
  .aksen-bar rect:nth-child(4):nth-child(4){animation-delay:.24s}
  .aksen-bar rect:nth-child(5):nth-child(5){animation-delay:.32s}
}
@keyframes aksen-naik{from{transform:scaleY(0)}to{transform:scaleY(1)}}
${cssGen()}
@media (max-width:900px){.aksen-gen{display:none}}
/* latar dari gen.js (opts.latar) */
#${ID_LATAR}{position:fixed;inset:0;z-index:-1;pointer-events:none;overflow:hidden}
.aksen-lt{position:absolute;z-index:-1;pointer-events:none;line-height:0}
.aksen-lt svg{display:block;width:100%;height:100%}
.aksen-lt-isi{inset:0}
.aksen-lt-isi svg{width:100%!important;height:100%!important;max-width:none!important}
@media (max-width:900px){.aksen-lt-nph{display:none!important}}
@media (prefers-reduced-motion:reduce){.aksen-lt{animation:none!important}}
/* fokus, teks terpilih, progress */
html.aksen :focus-visible{outline-color:var(--aksen-emas)}
html.aksen ::selection{background:var(--aksen-emas);color:var(--aksen-tinta)}
html.aksen progress,html.aksen [role="progressbar"]{accent-color:var(--aksen-emas)}
@media print{#${ID_LATAR},.aksen-lt,.aksen-bar,.aksen-gen{display:none}}
`;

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
function propAksen(nama, geser = 0, tema = false) {
  if (!window.gen || !(typeof genData !== "undefined" && genData.props?.[nama])) return "";
  if (tema) return window.gen.prop(nama);
  let i = geser; // geser: mulai dari warna ke-n, supaya kartu yang berdampingan tidak seragam
  return window.gen.prop(nama)
    .replace(/fill:var\(--pColor\)/g, () => `fill:${SIKLUS[i++ % SIKLUS.length]}`)
    .replace(/fill:color-mix\(in srgb, var\(--pColor\) (?:84|72)%, white\)/g, `fill:${PALET.langit}`)
    .replace(/fill:color-mix\(in srgb, var\(--pColor\) 55%, white\)/g, `fill:${PALET.emas}`);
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

/* ---- latar dari gen.js ---- */
const salah = new Set();
const px = (v) => (typeof v === "number" ? v + "px" : v);

/** satu isi gen ("b-pie" atau "slug/varian/mode") -> { html, kelas, rasio } atau null bila tidak dikenal / gen.js belum siap */
function isiLatar(r, ref, urut) {
  const g = typeof genData !== "undefined" ? genData : null;
  if (!g || !window.gen) return null;
  const [slug, v, mode, sl] = String(ref).replace(/^\?/, "").split("/");
  if (g.props?.[slug] && !g.niche?.[slug]) {
    const h = propAksen(slug, urut, r.warna === "tema");
    return h ? { html: h, kelas: "aksen-lt-kotak", rasio: "1" } : null;
  }
  if (g.niche?.[slug]) {
    const isi = !r.ukuran, m = mode || "scene", s = sl ?? (isi ? "slice" : "");
    return { html: `<img data-gen="${slug}/${v ?? 0}/${m}${s ? "/" + s : ""}" alt="">`, kelas: isi ? "aksen-lt-isi" : "aksen-lt-kotak", rasio: m === "prop" ? "1" : "3/2" };
  }
  if (!salah.has(ref)) { salah.add(ref); console.warn(`aksen.js: latar "${ref}" tidak ada di gen.data.js (props atau niche)`); }
  return null;
}

function buatLatar(r, ref, urut, tanda) {
  const x = isiLatar(r, ref, urut);
  if (!x) return "";
  const g = [];
  if (x.kelas === "aksen-lt-kotak") g.push(`width:${px(r.ukuran || 64)}`, `aspect-ratio:${x.rasio}`, posCss(r.posisi));
  g.push(`opacity:${r.opasitas ?? 0.14}`);
  if (r.putar > 0) g.push(`animation:aksen-putar ${r.putar}s linear infinite`);
  return `<span class="aksen-lt ${x.kelas}${r.ponsel === false ? " aksen-lt-nph" : ""}" ${tanda} data-aksen-hias aria-hidden="true" style="${g.filter(Boolean).join(";")}">${x.html}</span>`;
}

function tandaiLatar() {
  const L = opts.latar;
  if (!Array.isArray(L) || !L.length) return;
  L.forEach((r, ri) => {
    if (!r || r.aktif === false || !r.gen) return;
    const refs = [].concat(r.gen), pada = r.pada || "body";
    if (pada === "body") {
      const w = document.getElementById(ID_LATAR) || document.body.prepend(Object.assign(document.createElement("div"), { id: ID_LATAR })) || document.getElementById(ID_LATAR);
      if (!w.querySelector(`[data-lt="${ri}"]`)) w.insertAdjacentHTML("beforeend", buatLatar(r, refs[0], 0, `data-lt="${ri}"`));
      return;
    }
    document.querySelectorAll(pada).forEach((el) => {
      if (el.closest("#" + ID_LATAR) || el.classList.contains("aksen-lt")) return;
      const sudah = (el.dataset.aksenLt || "").split(" ");
      if (sudah.includes(String(ri))) return;
      const urut = document.querySelectorAll(`[data-aksen-lt~="${ri}"]`).length; // urutan elemen ke-n untuk aturan ini
      const h = buatLatar(r, refs[urut % refs.length], urut, "");
      if (!h) return;
      el.dataset.aksenLt = (el.dataset.aksenLt ? el.dataset.aksenLt + " " : "") + ri;
      if (el.dataset.aksenAsli === undefined) el.dataset.aksenAsli = el.getAttribute("style") ?? ""; // dipulihkan destroy()
      el.style.isolation = "isolate"; // objek z-index -1 tetap di atas latar elemen, di bawah isinya
      if (getComputedStyle(el).position === "static") el.style.position = "relative";
      el.insertAdjacentHTML("afterbegin", h);
    });
  });
}

function tandai() {
  ilustrasiHero();
  if (opts.kartu) tandaiKartu();
  tandaiObjek();
  tandaiLatar();
}

function init(user = {}) {
  destroy();
  if (/[?&]polos\b/.test(location.search)) return aksen; // ?polos = tanpa aksen
  const cfg = (typeof window !== "undefined" && window.appAksen) || {};
  opts = { ...DEFAULTS, ...cfg, ...user };
  ["warna", "ilustrasi"].forEach((k) => { opts[k] = { ...DEFAULTS[k], ...cfg[k], ...user[k] }; });
  // objek: tiap kunci digabung per sifat; false mematikan; posisi diganti utuh
  opts.objek = {};
  Object.keys(DEFAULTS.objek).forEach((k) => {
    const d = DEFAULTS.objek[k], c = cfg.objek?.[k], u = user.objek?.[k], v = u !== undefined ? u : c;
    opts.objek[k] = v === false ? false : { ...d, ...c, ...u };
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
  tandai();
  // aplikasi satu halaman: isi #content diganti saat pindah menu, tandai ulang
  obs = new MutationObserver(() => { clearTimeout(timer); timer = setTimeout(tandai, 100); });
  obs.observe(document.body, { childList: true, subtree: true });
  return aksen;
}

function destroy() {
  obs?.disconnect(); obs = null; clearTimeout(timer);
  document.getElementById(ID_CSS)?.remove();
  document.getElementById(ID_LATAR)?.remove();
  document.documentElement.classList.remove("aksen", "aksen-tombol", "aksen-menu", "aksen-hero");
  document.querySelectorAll("[data-aksen-asli]").forEach((el) => { el.setAttribute("style", el.dataset.aksenAsli); delete el.dataset.aksenAsli; });
  document.querySelectorAll("[data-aksen-il]").forEach((el) => el.removeAttribute("data-aksen-il"));
  document.querySelectorAll("[data-aksen-hias]").forEach((el) => el.remove());
  document.querySelectorAll("[data-aksen-lt]").forEach((el) => delete el.dataset.aksenLt);
  document.querySelectorAll('[data-aksen-oto="1"]').forEach((el) => {
    el.classList.remove("aksen"); el.style.removeProperty("--aksen"); delete el.dataset.aksenOto;
  });
}

export const aksen = { init, destroy, palet: PALET };
export default aksen;

if (typeof document !== "undefined") {
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", () => init()) : init();
}
