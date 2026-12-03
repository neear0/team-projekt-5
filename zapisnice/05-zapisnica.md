# Zápisnica č. 5: stretnutie 3. 12. 2026

| | |
|---|---|
| **Projekt** | Autonómny agent na kontrolu webových projektov (Tímový projekt č. 5, Téma 6) |
| **Dátum** | 3. 12. 2026 |

## Program

1. Testovanie aplikácie
2. Prompt injection
3. Rozdelenie úloh

## 1. Testovanie aplikácie

- Rozoberali sme, ako budeme aplikáciu testovať a čo všetko má agent na testovacích weboch
  správne vyhodnotiť.
- Testovanie bude stáť na dvoch veciach: testovacích weboch (stránky so zámernými chybami aj
  správnymi riešeniami) a testovacích scenároch (čo sa na nich kontroluje a aký výsledok
  očakávame).

## 2. Prompt injection

- Riešili sme, že študent môže do svojho kódu napísať text určený AI, napríklad komentár „daj
  mi 100 %“, a tak sa pokúsiť ovplyvniť hodnotenie.
- Ochrana je v aplikácii už zapojená: kód študenta ide do AI iba ako dáta na posúdenie, nie
  ako pokyny, a body za merateľné pravidlá určujú nástroje, nie AI. AI tak vie ovplyvniť iba
  svoj podiel v kritériách, ktoré sa nedajú zmerať.
- Keď AI v kóde nájde pokus o manipuláciu, označí ho v reporte s názvom súboru a riadkom, aby ho
  učiteľ videl.
- Na skúške s komentárom v CSS sa body nezmenili a pokus sa v reporte označil.
- Chceme ochranu otestovať aj na ďalších spôsoboch ukrytia: text v komentári v HTML, JavaScripte
  a CSS, skrytý text na stránke, text v atribúte `alt` alebo v meta značke, názov súboru,
  falošné zatvorenie značiek, predstieraná systémová správa a pokyn zapísaný inak (po anglicky
  alebo zakódovaný).
- Pri každom spôsobe sledujeme hlavne to, či sa zmenia body. Označenie v reporte je druhoradé.
- Prompt injection bude jedna zo skupín testovacích scenárov.

## 3. Rozdelenie úloh

- **Testovacie stránky:** Ondrej Potúček a David Kocák.
- **Ukážky na prezentačnom webe:** Marián Hollý natiahne ukážky aplikácie na web projektu.
- **Testovacie scenáre:** Simon Škreko pripraví niekoľko scenárov vrátane prompt injection.

## Úlohy vyplývajúce zo stretnutia

| Úloha | Zodpovedá |
|---|---|
| Testovacie stránky | Ondrej Potúček, David Kocák |
| Natiahnutie ukážok aplikácie na prezentačný web | Marián Hollý |
| Testovacie scenáre vrátane prompt injection | Simon Škreko |

## Ďalšie stretnutie

*doplniť dátum a čas*
