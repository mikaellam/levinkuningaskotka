// Päivittää hakukoneille ja tekoälyhauille tarkoitetut tiedot huoneistolistan pohjalta.
// Aja aina, kun assets/js/huoneistot.js muuttuu:
//
//   node tools/seo.mjs
//
// Päivittää:
//   - index.html: rakenteinen data (JSON-LD) ja huoneistolista ilman JavaScriptiä (noscript)
//   - llms.txt:   tiivis kuvaus tekoälyhakuja (ChatGPT, Perplexity, Claude ym.) varten
//   - sitemap.xml: päivämäärä
//
// Yrityksen perustiedot ovat alla YRITYS-oliossa.

import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://www.levinkuningaskotka.com/";

const YRITYS = {
  nimi: "Levin Kuningaskotka",
  katuosoite: "Ratsastajankuja 6",
  postinumero: "99130",
  paikkakunta: "Sirkka",
  maakunta: "Lapland",
  maa: "FI",
  lat: 67.805583, // TARKISTA sama kuin index.html:n kartassa
  lon: 24.809854,
  puhelin: "+358442539874",
  puhelinNakyva: "+358 44 253 9874",
  sahkoposti: "levinkuningaskotka@gmail.com",
  // Lisää tähän muut viralliset profiilit (Facebook, Instagram, Google-yritysprofiili ...), kun niitä on.
  profiilit: [],
  kuvaus_fi: "Lomahuoneistot Levin keskustassa, noin 100 metrin päässä eturinteestä. Tilaa isollekin porukalle ja kaikki palvelut kävelymatkan päässä.",
  kuvaus_en: "Holiday apartments in the heart of Levi, Finnish Lapland, about 100 metres from the front slopes. Room for bigger groups, with shops, restaurants and trails within walking distance.",
  mukavuudet_en: ["Private sauna in every apartment", "Ski and snowboard maintenance room", "Drying cabinet in every apartment", "Washing machine", "Gym next door", "Pizzeria next door"]
};

/* ---------- Huoneistot ---------- */
const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, "assets/js/huoneistot.js"), "utf8"), sandbox);
const huoneistot = sandbox.window.KOTKA_HUONEISTOT || [];
const yhdistelmat = (sandbox.window.KOTKA_YHDISTELMAT || []).filter((y) => y.varaus);
const talot = sandbox.window.KOTKA_TALOT || {};
const taloOf = Object.fromEntries(huoneistot.map((a) => [a.nimi, a.talo]));
const nimi = (code) => (talot[taloOf[code]] ? `${talot[taloOf[code]]} ${code}` : code);

const kuvaUrl = (p) => (p && fs.existsSync(path.join(ROOT, p)) ? SITE + p : null);
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const clean = (o) => JSON.parse(JSON.stringify(o, (k, v) => (v === null || v === "" || (Array.isArray(v) && !v.length) ? undefined : v)));

/* ---------- JSON-LD ---------- */
const apartment = (a) => clean({
  "@type": "Apartment",
  "@id": SITE + "#" + a.nimi.toLowerCase(),
  name: `${nimi(a.nimi)}, ${YRITYS.nimi}`,
  description: a.kuvaus_en || `Holiday apartment ${nimi(a.nimi)} in building ${a.talo}, Levi centre.`,
  image: kuvaUrl(a.kuva),
  occupancy: a.hlo ? { "@type": "QuantitativeValue", maxValue: a.hlo } : null,
  floorSize: a.m2 ? { "@type": "QuantitativeValue", value: a.m2, unitCode: "MTK" } : null,
  amenityFeature: (a.ominaisuudet_en || []).map((n) => ({ "@type": "LocationFeatureSpecification", name: n, value: true })),
  sameAs: a.varaus || null
});

const jsonld = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": SITE + "#website",
      url: SITE,
      name: YRITYS.nimi,
      inLanguage: ["fi", "en"],
      publisher: { "@id": SITE + "#business" }
    },
    clean({
      "@type": "LodgingBusiness",
      "@id": SITE + "#business",
      name: YRITYS.nimi,
      url: SITE,
      description: YRITYS.kuvaus_en,
      slogan: "Holiday apartments - right where you want to be",
      image: [SITE + "assets/img/og.jpg", kuvaUrl("assets/img/hero.jpg"), kuvaUrl("assets/img/sauna.jpg")].filter(Boolean),
      logo: SITE + "assets/img/icon-512.png",
      telephone: YRITYS.puhelin,
      email: YRITYS.sahkoposti,
      address: {
        "@type": "PostalAddress",
        streetAddress: YRITYS.katuosoite,
        postalCode: YRITYS.postinumero,
        addressLocality: YRITYS.paikkakunta,
        addressRegion: YRITYS.maakunta,
        addressCountry: YRITYS.maa
      },
      geo: { "@type": "GeoCoordinates", latitude: YRITYS.lat, longitude: YRITYS.lon },
      hasMap: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${YRITYS.katuosoite}, ${YRITYS.postinumero} ${YRITYS.paikkakunta}`)}`,
      knowsLanguage: ["fi", "en"],
      numberOfRooms: huoneistot.length,
      amenityFeature: YRITYS.mukavuudet_en.map((n) => ({ "@type": "LocationFeatureSpecification", name: n, value: true })),
      containsPlace: huoneistot.map(apartment),
      sameAs: YRITYS.profiilit
    })
  ]
};

/* ---------- noscript-lista (suomeksi, koska / on suomenkielinen sivu) ---------- */
const noscript = [
  "<noscript>",
  `            <p>Huoneistot ja varauslinkit. Kysy vapaita päiviä myös sähköpostilla: <a href="mailto:${YRITYS.sahkoposti}">${YRITYS.sahkoposti}</a></p>`,
  "            <ul>",
  ...huoneistot.map((a) => {
    const tiedot = [a.hlo && `${a.hlo} hlö`, a.m2 && `${a.m2} m²`, `${a.talo}-talo`].filter(Boolean).join(", ");
    const kuvaus = [a.kuvaus, (a.ominaisuudet || []).length && `Ominaisuudet: ${a.ominaisuudet.join(", ")}.`].filter(Boolean).join(" ");
    const linkki = a.varaus ? ` <a href="${esc(a.varaus)}">Varaa ${esc(nimi(a.nimi))}</a>` : "";
    return `              <li><strong>${esc(nimi(a.nimi))}</strong> (${esc(tiedot)}). ${esc(kuvaus)}${linkki}</li>`;
  }),
  ...yhdistelmat.map((y) =>
    `              <li><strong>${esc(y.nimet.map(nimi).join(" + "))}</strong> yhdessä (${y.hlo} hlö), väliovella yhdistetyt huoneistot. <a href="${esc(y.varaus)}">Varaa yhdessä</a></li>`),
  "            </ul>",
  "          </noscript>"
].join("\n");

/* ---------- index.html ---------- */
const indexPath = path.join(ROOT, "index.html");
let html = fs.readFileSync(indexPath, "utf8");
function replaceBlock(src, name, body, indent) {
  const re = new RegExp(`(<!-- SEO:${name}:START[^>]*-->)[\\s\\S]*?(\\n[ \\t]*<!-- SEO:${name}:END -->)`);
  if (!re.test(src)) throw new Error(`Merkit SEO:${name}:START/END puuttuvat index.html:stä`);
  return src.replace(re, (_, start, end) => `${start}\n${indent}${body}${end}`);
}
const ld = JSON.stringify(jsonld).replace(/</g, "\\u003c");
html = replaceBlock(html, "JSONLD", `<script type="application/ld+json">${ld}</script>`, "  ");
html = replaceBlock(html, "NOSCRIPT", noscript, "          ");
fs.writeFileSync(indexPath, html);

/* ---------- llms.txt ---------- */
const rivi = (a) => {
  const tiedot = [a.hlo && `up to ${a.hlo} guests`, a.m2 && `${a.m2} m²`, `building ${a.talo}`].filter(Boolean).join(", ");
  const kuvaus = [a.kuvaus_en, (a.ominaisuudet_en || []).length && `Features: ${a.ominaisuudet_en.join(", ")}.`].filter(Boolean).join(" ");
  return `- **${nimi(a.nimi)}** (${tiedot}). ${kuvaus}${a.varaus ? ` Booking: ${a.varaus}` : ""}`;
};
const llms = `# ${YRITYS.nimi}

> ${YRITYS.kuvaus_en}

${YRITYS.nimi} (Finnish: "${YRITYS.kuvaus_fi}") rents ${huoneistot.length} holiday apartments in three buildings at ${YRITYS.katuosoite}, ${YRITYS.postinumero} ${YRITYS.paikkakunta} (Levi), Finland. Every apartment has its own sauna. Guests book through the booking links below or by contacting the owners directly; larger groups can stay together by combining apartments.

## Location

- Levi village centre, Kittilä, Finnish Lapland
- Front slopes and ski lifts: about 100 m
- Shops, restaurants, cross-country ski and snowmobile trails: walking distance
- Kittilä airport (KTT): about 15 km
- Map: https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${YRITYS.katuosoite}, ${YRITYS.postinumero} ${YRITYS.paikkakunta}`)}

## Apartments

${huoneistot.map(rivi).join("\n")}
${yhdistelmat.map((y) => `- **${y.nimet.map(nimi).join(" + ")} combined** (up to ${y.hlo} guests). Two apartments joined by an adjoining door. Booking: ${y.varaus}`).join("\n")}

## Amenities

${YRITYS.mukavuudet_en.map((m) => `- ${m}`).join("\n")}

## Contact

- Email: ${YRITYS.sahkoposti}
- Phone: ${YRITYS.puhelinNakyva}
- Website (Finnish): ${SITE}
- Website (English): ${SITE}?lang=en
`;
fs.writeFileSync(path.join(ROOT, "llms.txt"), llms);

/* ---------- sitemap.xml ---------- */
const today = new Date().toISOString().slice(0, 10);
const alt = `
    <xhtml:link rel="alternate" hreflang="fi" href="${SITE}"/>
    <xhtml:link rel="alternate" hreflang="en" href="${SITE}?lang=en"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}?lang=en"/>`;
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
  <url>
    <loc>${SITE}</loc>
    <lastmod>${today}</lastmod>${alt}
  </url>
  <url>
    <loc>${SITE}?lang=en</loc>
    <lastmod>${today}</lastmod>${alt}
  </url>
</urlset>
`;
fs.writeFileSync(path.join(ROOT, "sitemap.xml"), sitemap);

console.log(`OK: ${huoneistot.length} huoneistoa, ${yhdistelmat.length} yhdistelmää. Päivitetty index.html, llms.txt, sitemap.xml.`);
