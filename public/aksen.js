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

const PALET = { navy: "#0b1f5c", biru: "#2f6bdb", emas: "#f2b544", langit: "#29a0e8", hijau: "#3aa06e", indigo: "#4f52c4" };
const SIKLUS = [PALET.emas, PALET.langit, PALET.hijau, PALET.indigo];

const DEFAULTS = {
  dekor: true,      // cincin donut di latar halaman
  kartu: true,      // garis atas berwarna pada kartu angka (.kpi-val), memakai .card.aksen milik kit
  hero: true,       // cincin donut di sudut slider hero
  tombol: true,     // tombol utama .lp-btn-solid berwarna emas
  menu: true,       // penanda emas pada menu aktif
  gelap: "auto",    // "auto" | true | false: untuk kekuatan cincin latar
};

const ID_CSS = "aksen-css";
const ID_DEKOR = "aksen-dekor";
let obs = null, opts = null, timer = 0;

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
  background:linear-gradient(135deg,#f7c75e,var(--aksen-emas));color:var(--aksen-tinta);
  box-shadow:0 6px 16px -6px rgba(242,181,68,.7);transition:transform .15s,box-shadow .15s,filter .2s;
}
html.aksen.aksen-tombol .lp-btn-solid:hover{transform:translateY(-1px);box-shadow:0 10px 20px -8px rgba(242,181,68,.9)}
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
/* fokus, teks terpilih, progress */
html.aksen :focus-visible{outline-color:var(--aksen-emas)}
html.aksen ::selection{background:var(--aksen-emas);color:var(--aksen-tinta)}
html.aksen progress,html.aksen [role="progressbar"]{accent-color:var(--aksen-emas)}
/* cincin latar */
#${ID_DEKOR}{position:fixed;inset:0;z-index:-1;pointer-events:none;overflow:hidden}
#${ID_DEKOR} svg{position:absolute;opacity:.14}
html.aksen-gelap #${ID_DEKOR} svg{opacity:.2}
@media (prefers-reduced-motion:no-preference){#${ID_DEKOR} svg{animation:aksen-putar 160s linear infinite}}
@keyframes aksen-putar{to{transform:rotate(360deg)}}
@media print{#${ID_DEKOR}{display:none}html.aksen .card.aksen::after,html.aksen .lp-slider::after{display:none}}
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

function pasangDekor() {
  if (document.getElementById(ID_DEKOR)) return;
  const d = document.createElement("div");
  d.id = ID_DEKOR;
  const P = PALET;
  d.innerHTML =
    donut(380, 56, [{ p: 45, w: P.emas }, { p: 27, w: P.hijau }, { p: 23, w: P.langit }], "right:-120px;top:-120px") +
    donut(300, 48, [{ p: 60, w: P.indigo }, { p: 25, w: P.biru }], "left:-100px;bottom:-110px") +
    donut(110, 18, [{ p: 50, w: P.emas }, { p: 30, w: P.langit }], "right:6%;bottom:8%");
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
    }
  });
}

function tandai() {
  if (opts.kartu) tandaiKartu();
}

function init(user = {}) {
  destroy();
  if (/[?&]polos\b/.test(location.search)) return aksen; // ?polos = tanpa aksen
  opts = { ...DEFAULTS, ...user };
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
  document.querySelectorAll('[data-aksen-oto="1"]').forEach((el) => {
    el.classList.remove("aksen"); el.style.removeProperty("--aksen"); delete el.dataset.aksenOto;
  });
}

export const aksen = { init, destroy, palet: PALET };
export default aksen;

if (typeof document !== "undefined") {
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", () => init()) : init();
}
