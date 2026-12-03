# Levin Kuningaskotka

Landing page Levin Kuningaskotkan lomahuoneistoille. Pelkkää HTML:ää, CSS:ää ja JavaScriptiä, ei build-vaihetta.

## Esikatselu

```bash
python3 -m http.server 8000
# avaa http://localhost:8000
```

## Muokkaaminen

| Mitä | Missä |
|---|---|
| Huoneistot, henkilömäärät, kuvaukset, **varauslinkit**, talojen nimet (Kuura, Kaamos, Tykky) | `assets/js/huoneistot.js` |
| Sivun tekstit suomeksi ja englanniksi | `assets/js/i18n.js` |
| Rakenne, yhteystiedot | `index.html` |
| Värit ja tyylit | `assets/css/style.css` (tokenit tiedoston alussa) |

Varauslinkin (`varaus`) napin teksti valitaan automaattisesti: Airbnb-linkissä "Varaa Airbnb:ssä", muissa (esim. Hosta) "Varaa suoraan". Jos linkkiä ei ole, painike avaa sähköpostin.

Yhdistelmille (E1 + E2, D1 + D2), joilla on oma varaussivu, linkki lisätään `huoneistot.js`:n lopussa olevaan `KOTKA_YHDISTELMAT`-listaan. Linkki näkyy silloin huoneistokorteissa ("Varaa yhdessä E2:n kanssa") ja ryhmälaskurissa.

Kielen voi vaihtaa ylhäältä (FI / EN). Oletuskieli tulee selaimen kielestä ja valinta muistetaan. Uusi teksti lisätään `i18n.js`:ään molemmille kielille ja siihen viitataan HTML:ssä `data-i18n="avain"`-attribuutilla.

## Kuvat

Kuvat puuttuvat vielä. Siihen asti kuvapaikoissa näkyy tyylitelty tausta. Lisää nämä tiedostot:

- `assets/img/hero.jpg`: vaakakuva n. 1440x810
- `assets/img/sauna.jpg`: vaakakuva n. 1440x940
- `assets/img/huoneistot/<tunnus>.jpg`: `b1.jpg`, `b3.jpg`, `b5.jpg`, `b6.jpg`, `e1.jpg`, `e2.jpg`, `e6.jpg`, `d1.jpg`, `d2.jpg` (vaakakuva n. 1200x800)

## Tarkistettavat tiedot

- Puuttuvat henkilömäärät (B3, B5, E1, E2, E6, D1, D2) ja kuvaukset `huoneistot.js`:ssä. Ryhmälaskuri käyttää vain huoneistoja, joiden henkilömäärä on tiedossa.
- Kartan merkin koordinaatit `index.html`:ssä (haku "TARKISTA")
- Etäisyydet sijaintiosiossa

## Hakukoneet ja tekoälyhaut (SEO/GEO)

**Kun muutat `huoneistot.js`:ää, aja `node tools/seo.mjs`.** Se päivittää huoneistotiedot kohtiin, jotka hakukoneet ja tekoälyt lukevat ilman JavaScriptiä:

- `index.html`: rakenteinen data (JSON-LD, schema.org `LodgingBusiness` + `Apartment`) ja `<noscript>`-huoneistolista
- `llms.txt`: tiivis englanninkielinen kuvaus tekoälyhakuja varten
- `sitemap.xml`: päivämäärä

Yrityksen perustiedot (osoite, koordinaatit, sähköposti, somelinkit) ovat `tools/seo.mjs`:n alussa.

Kieliversiot: suomi on osoitteessa `/` ja englanti osoitteessa `/?lang=en` (hreflang-merkinnät `index.html`:n alussa). Kieli valitaan osoitteen tai käyttäjän oman valinnan mukaan, ei selaimen kielestä, jotta Google näkee kummankin version omassa osoitteessaan.

Muut tiedostot: `robots.txt`, `404.html` (näkyy myös vanhoille Wix-osoitteille), `favicon.ico`, `apple-touch-icon.png`, `assets/img/logo.svg` (kotkalogo vektorina), `site.webmanifest`, `assets/img/og.jpg` (jakokuva 1200x630).

## Julkaisu

Toimii sellaisenaan GitHub Pagesissa, Netlifyssä tai missä tahansa staattisessa hostingissa.

## Taustan animaatiot

- **Talvi:** revontulet
- **Kesä:** keskiyön aurinko ja tupasvillat. Elo–syyskuussa kytkimessä lukee "Ruska" ja taustalla on ruska ja putoavat lehdet.

Kesän taustaa voi esikatsella lisäämällä osoitteen perään `?taivas=aurinko` tai `?taivas=ruska` (valitse ylhäältä Kesä).
