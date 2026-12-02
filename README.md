# CleanOps – siivousvuorojen työnjohtodemo

Itsenäinen Kotovan rekrytointitehtävää varten toteutettu demo. Ei Kotovan tuote eikä yhteyksiä yrityksen järjestelmiin. Kaikki työntekijät, asiakkaat ja käynnit ovat kuvitteellisia.

## Ongelma ja rajaus

Työnjohtajan pitää osoittaa avoin kotisiivouskäynti työntekijälle ja hoitaa poissaolon vuoksi vapautuneet käynnit. CleanOps tunnistaa samana päivänä kaikki poissaolosta kärsivät käynnit ja näyttää vaihtoehtoiset työntekijät perusteluineen. Työnjohtaja vahvistaa valinnan itse.

Yksi ruutu, yksi kiinteä esimerkkipäivä (30.11.2026), ei kirjautumista, backendia, tekoälypalvelua tai oikeita henkilötietoja. Selainkohtainen localStorage pitää arvioijien muutokset erillään eri selaimissa. Saman selaimen useita välilehtiä ei synkronoida: käytä yhtä välilehteä.

## Käynnistys

Edellytys: Node.js 22 LTS ja npm.

```sh
npm ci
npm run dev
```

Avaa terminaalin näyttämä paikallinen osoite. Tuotantoversio:

```sh
npm run build
npm run preview
```

## Kokeile nämä kolme polkua

1. Avaa **Demoasiakas D**, valitse Sofia Demo ja vahvista. Päivitä sivu: valinta säilyy.
2. Merkitse **Anna Demo** poissaolevaksi ja vahvista. Asiakkaiden A ja B käynnit tarvitsevat nyt sijaisen. Avaa A: Mikko on estetty päällekkäisen käynnin vuoksi, Anna poissaolon vuoksi. Valitse Laura ja vahvista. B jää odottamaan omaa ratkaisuaan.
3. Avaa **Demoasiakas E**. Kenenkään ilmoitettu saatavuus ei kata iltakäyntiä. Sovellus kertoo tilanteen eikä tee virheellistä varausta.

**Palauta demotiedot** palauttaa alkuperäiset tiedot vahvistuksen jälkeen. Tallennuksen epäonnistuessa näkyy varoitus; demoa voi silti kokeilla nykyisessä istunnossa. Virheellinen tallennettu rakenne palautuu esimerkkitietoihin.

## Liiketoimintasäännöt

- Työntekijän ilmoitetun saatavuuden on katettava koko käynti.
- Koko esimerkkipäivän poissaolo estää kaikki saman päivän osoitukset.
- Poissaolon merkitseminen poistaa henkilön kaikilta kyseisen päivän käynneiltä ja asettaa ne sijaista tarvitseviksi.
- Käynnit menevät päällekkäin, kun `first.start < second.end && second.start < first.end`.
- Vierekkäiset käynnit (edellinen päättyy seuraavan alkaessa) eivät mene ajallisesti päällekkäin. Matka-aikaa ei mallinneta.
- Varausta vahvistettaessa samat säännöt tarkistetaan uudelleen nykyisestä tilasta.
- Epäonnistuva osoitus ei muuta tietoja. Vahvistettu sijainen poistaa vain kyseisen käynnin sijaistarpeen.
- Käyttöliittymän tilat ja laskurit johdetaan käyntitiedoista, eikä niitä tallenneta erillisinä laskureina.
- Aikojen yksikkö on minuutti vuorokauden alusta, kaikki ajat paikallisia esimerkkipäivän kellonaikoja. Yön yli meneviä käyntejä ei tueta.

## Miten koodi toimii?

| Tiedosto | Vastuu |
| --- | --- |
| `src/data/demoData.ts` | Tuoreet, kopioitavat esimerkkitiedot. |
| `src/domain/types.ts` | Työntekijän, käynnin, poissaolon ja tuloksen tietotyypit. |
| `src/domain/scheduling.ts` | Puhtaat funktiot saatavuuteen, osoittamiseen ja poissaoloihin. Ei Reactia eikä tallennusta. |
| `src/storage/demoStorage.ts` | Versionoitu selaintallennus, rakenteen tarkistus ja virheistä palautuminen. |
| `src/App.tsx` | Näkymä ja käyttäjän toimintojen yhdistäminen sääntöihin. |
| `src/styles.css` | Responsiivinen ulkoasu ja näppäimistökohdistukset. |
| `tests/scheduling.spec.ts` | Selainkäytön toimivat työnkulut. |

React + TypeScript tekee käyttöliittymän tilasta selkeän. Vite pitää paikallisen käynnistyksen ja staattisen julkaisun yksinkertaisina. Backend jätettiin pois, jotta rajattu työnkulku, poikkeustilanteet ja testattavuus pysyvät pääosassa.

## Testaus

```sh
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Vitest testaa sääntöjä ja tallennusta. Playwright käynnistää Viten itse porttiin 4173 ja testaa osoituksen, poissaolon, sijaisen, puuttuvan sijaisen, päivityksen, palautuksen, vioittuneet tiedot ja kapean näytön näppäimistökäytön. Testitulokset tulee tarkistaa omassa ympäristössä ennen palautusta.

Paikallinen tarkistus 28.11.2026: 19 yksikkötestiä ja 6 Chromium-selaintestiä hyväksytty, TypeScript-tarkistus ja tuotantokäännös onnistuneet. Desktop- ja mobiilinäkymät tarkistettu kuvista. `npm audit` ei raportoinut tunnettuja haavoittuvuuksia tarkistushetkellä. Muita selainmoottoreita ei ole testattu.

## Tietosuoja ja tuotantorajat

- Älä syötä oikeita tietoja. Demoa ei ole tarkoitettu henkilötietojen käsittelyyn.
- Paikallinen tallennus ei ole käyttöoikeus- tai tietoturvaratkaisu. Tietoja voi muuttaa selaimen kehittäjätyökaluilla.
- Ei käyttäjärooleja, monikäyttäjätilaa, palvelintietokantaa tai oikeaa integraatiota.
- Ei matkareititystä, osaamisvaatimusten tai asiakastoiveiden tarkistusta, työehtojen valvontaa, taukolaskentaa, kustannusoptimointia tai asiakasviestejä.
- Saatavuus tarkoittaa vain **ajallista** saatavuutta. Työnjohdon on varmistettava matkat ja kohteen muut vaatimukset.
- Tuotantoversio tarvitsisi käyttöoikeudet, palvelinpuolen validoinnin ja atomisen varauksen, lokituksen, varmuuskopioinnin sekä turvallisen tiedonsiirron nykyisestä toiminnanohjauksesta. Pelkkä tämän demon julkaisu ei toteuta näitä.

## Julkaiseminen

`npm run build` tuottaa staattiset tiedostot `dist`-hakemistoon. Ne voi julkaista staattiseen verkkopalveluun. Reititys on yhdellä sivulla eikä tarvitse palvelinreititystä. Julkaisuosoitetta ei vielä ole: tämä versio on paikallinen.

## AI-avun käyttö ja oma vastuu

Hyödynsin Codexia toteutuksen ja testien rakentamisessa. Kävin itse läpi keskeiset säännöt ja työnkulut, ajoin testit ja tarkistin, että ymmärrän ratkaisun. Pystyn selittämään esimerkiksi päällekkäisyystarkistuksen, poissaolon vaikutukset ja paikallisen tallennuksen rajoitukset.

## Selitä demo omin sanoin

1. Miksi rajattiin yhteen päivään ja paikalliseen tallennukseen?
2. Miten päällekkäisyys tunnistetaan, ja mitä ajallisesti käytettävissä ei takaa?
3. Miksi poissaolo vaikuttaa kaikkiin päivän käynteihin?
4. Miksi ehdotus tarkistetaan uudelleen ennen vahvistusta?
5. Mitä pitäisi muuttaa, jos kaksi työnjohtajaa käyttäisi tuotantojärjestelmää yhtä aikaa?

Ensin toimiva peruspolku, sitten poikkeukset ja vasta sen jälkeen lisäominaisuudet.
