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
const IKON = ["bar", "pie", "chart", "laporan"]; // nama ikon di svg.js (kit.donat.id/svg)

const DEFAULTS = {
  dekor: true,      // cincin donut di latar halaman
  kartu: true,      // garis atas berwarna pada kartu angka (.kpi-val), memakai .card.aksen milik kit
  hero: true,       // cincin donut di sudut slider hero
  tombol: true,     // tombol utama .lp-btn-solid berwarna emas
  menu: true,       // penanda emas pada menu aktif
  gelap: "auto",    // "auto" | true | false: untuk kekuatan cincin latar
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
};
// Pengaturan juga boleh ditulis di config.js:  var appAksen = { ilustrasi: { lapisan: false }, warna: { emas: "#e8a93b" } };
// Urutan rujukan: DEFAULTS < appAksen < argumen aksen.init({...}). Objek bersarang (warna, ilustrasi) digabung per kunci.

const ID_CSS = "aksen-css";
const ID_DEKOR = "aksen-dekor";
let obs = null, opts = null, timer = 0;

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
html.aksen .card.aksen::after{
  content:"";position:absolute;right:-16px;top:-16px;width:64px;height:64px;border-radius:50%;
  border:9px solid var(--aksen,var(--aksen-emas));opacity:.2;pointer-events:none;
  -webkit-mask:conic-gradient(#000 0 70%,transparent 70% 100%);mask:conic-gradient(#000 0 70%,transparent 70% 100%);
}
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
html.aksen.aksen-hero .lp-slider::after{
  content:"";position:absolute;right:-70px;top:-70px;width:230px;height:230px;border-radius:50%;z-index:3;
  border:30px solid transparent;opacity:.4;pointer-events:none;
  background:conic-gradient(var(--aksen-emas) 0 42%,var(--aksen-hijau) 42.5% 68%,var(--aksen-langit) 68.5% 94%,transparent 94%) border-box;
  -webkit-mask:linear-gradient(#000 0 0) padding-box exclude,linear-gradient(#000 0 0);
  -webkit-mask-composite:xor;mask-composite:exclude;
}
${cssIlustrasi()}
/* objek bar (hero, latar) dan chip ikon kartu */
.aksen-bar{position:absolute;right:16px;bottom:0;z-index:3;pointer-events:none;opacity:.38;line-height:0}
.aksen-bar rect,#${ID_DEKOR} .aksen-bars rect{transform-box:fill-box;transform-origin:50% 100%}
@media (prefers-reduced-motion:no-preference){
  .aksen-bar rect,#${ID_DEKOR} .aksen-bars rect{animation:aksen-naik .9s cubic-bezier(.2,.8,.2,1) both}
  .aksen-bar rect:nth-child(2),#${ID_DEKOR} .aksen-bars rect:nth-child(2){animation-delay:.08s}
  .aksen-bar rect:nth-child(3),#${ID_DEKOR} .aksen-bars rect:nth-child(3){animation-delay:.16s}
  .aksen-bar rect:nth-child(4),#${ID_DEKOR} .aksen-bars rect:nth-child(4){animation-delay:.24s}
  .aksen-bar rect:nth-child(5),#${ID_DEKOR} .aksen-bars rect:nth-child(5){animation-delay:.32s}
}
@keyframes aksen-naik{from{transform:scaleY(0)}to{transform:scaleY(1)}}
html.aksen .card.aksen .aksen-chip{
  position:absolute;right:12px;top:10px;width:30px;height:30px;border-radius:50%;z-index:1;
  display:flex;align-items:center;justify-content:center;pointer-events:none;
  background:color-mix(in srgb,var(--aksen,var(--aksen-emas)) 16%,#fff);
}
html.aksen .card.aksen .aksen-chip svg{width:18px;height:18px}
html.aksen .card.aksen .aksen-mini{position:absolute;right:14px;bottom:8px;pointer-events:none;opacity:.55;line-height:0}
.aksen-gen{display:flex;gap:6px;justify-content:center;padding:10px 8px 0;pointer-events:none}
.aksen-gen svg{width:64px;height:auto;filter:drop-shadow(0 4px 8px rgba(0,0,0,.18))}
@media (max-width:900px){.aksen-gen{display:none}}
/* fokus, teks terpilih, progress */
html.aksen :focus-visible{outline-color:var(--aksen-emas)}
html.aksen ::selection{background:var(--aksen-emas);color:var(--aksen-tinta)}
html.aksen progress,html.aksen [role="progressbar"]{accent-color:var(--aksen-emas)}
/* cincin latar */
#${ID_DEKOR}{position:fixed;inset:0;z-index:-1;pointer-events:none;overflow:hidden}
#${ID_DEKOR} svg{position:absolute;opacity:.14}
#${ID_DEKOR} svg.aksen-bars{animation:none!important}
html.aksen-gelap #${ID_DEKOR} svg{opacity:.2}
@media (prefers-reduced-motion:no-preference){#${ID_DEKOR} svg{animation:aksen-putar 160s linear infinite}}
@keyframes aksen-putar{to{transform:rotate(360deg)}}
@media print{#${ID_DEKOR}{display:none}html.aksen .card.aksen::after,html.aksen .lp-slider::after,.aksen-bar,.aksen-gen{display:none}}
`;

/** Cincin donut SVG dari irisan [{p: persen, w: warna}] */
function donut(ukuran, tebal, irisan, gaya) {
  const r = (ukuran - tebal) / 2, k = 2 * Math.PI * r, gap = 6, c = ukuran / 2;
  let off = 0;
  const arcs = irisan.map(({ p, w }) => {
    const len = Math.max(0, (p / 100) * k - gap);
    const el = `<circle cx="${c}" cy="${c}" r="${r}" fill="none" stroke="${w}" stroke-width="${tebal}" stroke-dasharray="${len} ${k - len}" stroke-dashoffset="${-off}" transform="rotate(-90 ${c} ${c})"/>`;
    off += (p / 100) * k;
    return el;
  });
  return `<svg style="${gaya}" width="${ukuran}" height="${ukuran}" viewBox="0 0 ${ukuran} ${ukuran}" aria-hidden="true">${arcs.join("")}</svg>`;
}

/** Grafik bar: tinggi = daftar 0..1, warna bergilir dari SIKLUS */
function bars(w, h, tinggi, gaya, kelas) {
  const n = tinggi.length, gap = Math.round(w / n * 0.28), bw = (w - gap * (n - 1)) / n;
  const r = tinggi.map((t, i) => {
    const bh = Math.max(6, t * h);
    return `<rect x="${(i * (bw + gap)).toFixed(1)}" y="${(h - bh).toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="${Math.min(8, bw / 3).toFixed(1)}" fill="${SIKLUS[i % SIKLUS.length]}"/>`;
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
  const P = PALET;
  d.innerHTML =
    donut(380, 56, [{ p: 45, w: P.emas }, { p: 27, w: P.hijau }, { p: 23, w: P.langit }], "right:-120px;top:-120px") +
    donut(300, 48, [{ p: 60, w: P.indigo }, { p: 25, w: P.biru }], "left:-100px;bottom:-110px") +
    donut(110, 18, [{ p: 50, w: P.emas }, { p: 30, w: P.langit }], "right:6%;bottom:8%");
  if (opts.bar) d.insertAdjacentHTML("beforeend", bars(230, 190, [0.38, 0.72, 0.5, 1, 0.68], "right:26px;bottom:0;opacity:.14", "aksen-bars"));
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
      const w = SIKLUS[i % SIKLUS.length];
      if (opts.ikon && !kartu.querySelector(".aksen-chip")) {
        kartu.insertAdjacentHTML("afterbegin", `<span class="aksen-chip" data-aksen-hias aria-hidden="true"><img data-src="?${IKON[i % IKON.length]}/18/${w}" alt=""></span>`);
      }
      if (opts.bar && !kartu.querySelector(".aksen-mini")) {
        const t = [[.5, .9, .65], [.8, .45, 1], [.4, .7, .95], [.9, .6, .75]][i % 4];
        kartu.insertAdjacentHTML("beforeend", `<span class="aksen-mini" data-aksen-hias>${bars(34, 26, t)}</span>`);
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
  if (opts.bar && opts.hero) {
    document.querySelectorAll(".lp-slider").forEach((el) => {
      if (el.querySelector(".aksen-bar")) return;
      el.insertAdjacentHTML("beforeend", `<div class="aksen-bar" data-aksen-hias>${bars(190, 150, [0.4, 0.7, 0.5, 1, 0.72])}</div>`);
    });
  }
  if (opts.gen) {
    const foot = document.querySelector("#menu #leftmenu");
    if (foot && !document.querySelector(".aksen-gen")) {
      const h = propAksen("b-gra") + propAksen("b-pie");
      if (h) foot.insertAdjacentHTML("afterend", `<div class="aksen-gen" data-aksen-hias>${h}</div>`);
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
  Object.assign(PALET, PALET_BAWAAN, opts.warna);
  SIKLUS = (opts.urutan?.length ? opts.urutan : URUTAN_BAWAAN).map((k) => PALET[k] || k); // nama palet atau warna langsung
  const root = document.documentElement;
  root.classList.add("aksen");
  ["tombol", "menu", "hero"].forEach((k) => root.classList.toggle("aksen-" + k, !!opts[k]));
  const gelap = opts.gelap === "auto" ? matchMedia("(prefers-color-scheme: dark)").matches : !!opts.gelap;
  root.classList.toggle("aksen-gelap", gelap);
  const s = document.createElement("style");
  s.id = ID_CSS;
  s.textContent = css();
  document.head.append(s);
  if (opts.dekor) pasangDekor();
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
  document.documentElement.classList.remove("aksen", "aksen-tombol", "aksen-menu", "aksen-hero", "aksen-gelap");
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
