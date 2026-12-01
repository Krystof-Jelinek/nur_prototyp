# bux.sk – prototyp upraveného rozhraní (NI-NUR)

Funkční prototyp e-shopu bux.sk upravený podle heuristické analýzy (KB2) a usability testování (KB4).
Jde jen o frontend: React + Vite, bez backendu. Všechna data, ceny a recenze jsou ukázková
a nic se nikam neodesílá.

## Spuštění

Potřeba je Node.js 18 nebo novější.

```bash
npm install
npm run dev
```

Prototyp se otevře na http://localhost:5173.

- Statická verze (např. pro GitLab Pages) se sestaví příkazem `npm run build`. Výsledek je ve složce `dist/` a funguje i z podadresáře, protože adresy používají `#/…`.
- Košík, odložené knihy a vyplněné údaje se ukládají v prohlížeči (localStorage). Vynulovat je jde v patičce odkazem **Vynulovat prototyp**.
- Testovací údaje do objednávky vyplní odkaz **Vyplniť testovacie údaje (Jana Testová)** v kroku 2.
- Termíny doručení se počítají z aktuálního data a času, takže se každý den mění. Expedice je do 14:00 a víkendy i slovenské svátky se přeskakují.

## Průchody k předvedení (navazují na testovací úkoly)

| Úkol | Průchod v prototypu | Co je vidět |
|---|---|---|
| **T-KJ** – stihne kniha dorazit do pátku? | vyhledat „harry potter tajomna komnata“ → detail | termín „Doručíme už v …“ přímo u tlačítka, vysvětlení u „?“, termíny všech dopravců na rozkliknutí, v kroku 3 konkrétní datum u každého dopravce |
| **T-JK** – nejlevnější varianta 2. dílu Hraničářova učně | vyhledat „hraničiarov učeň 2“ (funguje i česky „hraničářův učeň 2“) | 2. díl je ve výsledcích první, titul je jen jednou, formáty a ceny jsou rovnou v kartě. Na detailu jde formát vybrat přepínačem, e-kniha se koupí bez přihlášení |
| **T-JD** – lze teď koupit tištěný Red Rising? | vyhledat „red rising“ → detail | místo prázdné ceny „Momentálne nedostupné“, poslední cena, „Upozorniť, keď bude“ a odkaz na dostupnou e-knihu |
| **T-MH** – stojí Takmer dokonalá za přečtení? | vyhledat „takmer dokonala“ → detail → Hodnotenia | průměr číslem, rozložení hvězd, jedna sekce recenzí pro všechna vydání, filtr a řazení. Vlastní hodnocení je oddělené od průměru |
| US-08 – odložení knihy | srdíčko na kartě nebo detailu → „Odložené“ v hlavičce | seznam funguje bez přihlášení a ke každé knize jde napsat poznámku |
| Kombinace předprodeje a skladové knihy | do košíku Harry Potter 2 + Star Wars – Thrawn | volba „poslat odděleně / vše spolu“ s termíny je nad seznamem knih |

## Přehled změn podle nálezů

| Návrh | Nálezy | Kde v prototypu | Stav |
|---|---|---|---|
| N1 Termín doručení | KJ-02, KJ-03 | detail (box u tlačítka, „?“), karta ve výsledcích, potvrzovací okno, košík, krok 3, stránka Doprava a poštovné | realizováno |
| N2 Jasná dostupnost | JD-01 | našeptávač, výsledky („nedostupná“), detail (stav, poslední cena, upozornění, alternativa) | realizováno, upozornění je simulované |
| N3 Jedna položka na titul | JD-06, JK-01, JK-02, JD-05 | výsledky (1 karta = 1 titul, formáty v kartě), detail (přepínač formátu a vydání), jednotné slovenské názvy formátů | realizováno |
| N4 Přehledné hodnocení | KJ-11, MH-01, MH-02, MH-03, MH-04 | detail → Hodnotenia a recenzie čitateľov | realizováno, vlastní hodnocení se neukládá |
| N5 E-kniha bez přihlášení | KJ-10, US-07 | detail e-knihy, košík, objednávka (u samotných e-knih jen jméno a e-mail) | realizováno |
| N6 Číslo dílu série | JK-05 | vyhledávání rozumí „… 2“ i „druhá“, štítek „Séria · 2. diel“, předchozí a další díl, seznam série na detailu | realizováno |
| N7 Méně bannerů | H8 (JD-02, JD-04, posttesty) | žádné boční reklamy, jeden nenápadný banner na úvodu, výsledky nad filtry | realizováno |
| Odložení knihy | KJ-07, KJ-08 | srdíčko, stránka Odložené s poznámkou, „Naposledy prezerané“, sdílení oddělené a popsané slovensky („Zdieľať:“) | realizováno |
| Potvrzení košíku | JK-03, JK-04 | neprůhledné okno se ztmavením, blok na detailu se změní na „V košíku máte …“ | realizováno |
| Vyhledávání | JD-02, JD-03, JD-04 | velké pole, lupa s textem „Hľadať“, filtry v bočním panelu | realizováno |
| Předprodej | KJ-01, KJ-04, KJ-09 | přesné datum vydání ve výpisech, volba odděleně / spolu v košíku, filtr „Skladom“ bez předprodeje | realizováno |
| Košík a objednávka | KJ-05/MH-05, KJ-06, MH-06 | automatický přepočet ceny, jednotný formát „11,84 €“, jednoznačná tlačítka a kroky objednávky | realizováno |
| Bestsellery | JD-07, JD-08, JD-09, JD-10 | zřetelná volba Týden / Měsíc, nadpis s obdobím, anotace místo reklamy, „od“ jen u více cen | realizováno |

## Omezení

- Žádný backend: data jsou natvrdo v `src/data/books.js` (24 titulů) a objednávka, upozornění ani hodnocení se nikam neposílají.
- Přihlášení a účet nejsou. Odložené knihy se ukládají jen v tomto prohlížeči.
- Obálky jsou vygenerované, ne skutečné.
- Ceny, sklad, lhůty dopravců i recenze jsou vymyšlené.
- Vyhledávání pracuje jen nad ukázkovými daty. Toleruje diakritiku, jeden překlep a číslo dílu.
- Jen desktop (cca 1100 px a víc). Mobil se neřešil, stejně jako v testech.
- Nové řešení nebylo znovu otestováno s uživateli, takže jde o navržené zlepšení, ne o prokázané.

## Struktura

```
src/
  data/books.js         ukázková data (tituly → varianty = formáty/vydání)
  lib/delivery.js       výpočet termínu doručení
  lib/search.js         vyhledávání (diakritika, překlepy, číslo dílu)
  lib/store.jsx         košík, odložené, naposledy prohlížené (localStorage)
  components/           hlavička, karta knihy, dostupnost, recenze, potvrzení košíku…
  pages/                úvod, výsledky, detail, košík, objednávka, odložené, bestsellery…
```
