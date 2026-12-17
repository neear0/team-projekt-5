# Ooko: prehľad projektu

Stav k 3. 12. 2026. Tímový projekt č. 5, Téma 6: autonómny agent na kontrolu webových projektov.

## Čo to je

Webová aplikácia, ktorá automaticky ohodnotí HTML/CSS/JS projekt študenta podľa rubriky od učiteľa a vygeneruje report s bodmi a radami na opravu. Beží na adrese https://ooko-api.vercel.app a je chránená heslom.

## Ako to funguje

Používateľ zadá odkaz na GitHub repozitár a vyberie rubriku (zadanie). Prehliadač potom postupne zavolá tri kroky. Server si nič nepamätá a nemá databázu.

| Krok                | Čo robí                                                                                                                                                               | Trvanie      |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ |
| 1. Statická analýza | Stiahne repozitár z GitHubu, validuje HTML a CSS cez W3C, kontroluje JavaScript (ESLint) a vyhodnotí pravidlá rubriky (nadpisy, meta značky, odkazy, Flexbox/Grid …). | 2 – 4 s      |
| 2. Prehliadač       | Otvorí web v Chromiu na Verceli: screenshoty v troch šírkach, prístupnosť (axe-core), chyby v konzole, Lighthouse.                                                    | 13 – 27 s    |
| 3. AI               | Spočíta body a nechá AI (Gemini) ohodnotiť kritériá, ktoré sa nedajú zmerať. Napíše zhrnutie a rady.                                                                  | 20 s – 2 min |

Prehliadač z výsledkov poskladá report: body po častiach, nálezy s riadkom v kóde, Lighthouse skóre a zhrnutie od AI.

**Ako sa počítajú body.** Kritérium má jeden diel za každé merateľné pravidlo a jeden diel za pokyn pre AI. Merateľné veci určujú nástroje, AI má len svoj diel, takže ich nemôže prebiť. Pravidlá, ktoré sa nedali overiť (napríklad nedostupný W3C), body nestrhávajú.

## Čo je hotové

### Backend

- **Analyzátor:** stiahnutie repozitára, W3C validátory, ESLint, pravidlá rubriky.
- **Prehliadač:** Chromium na Verceli, screenshoty, axe, Lighthouse. Zrýchlené zo 65 s na asi 15 s tým, že Chromium kreslí softvérovo.
- **AI vrstva:** Gemini, Anthropic, OpenAI alebo vlastný server, štruktúrovaný výstup, záložné modely pri preťažení.
- **Rubriky v YAML:** webové sídlo, osobná stránka, formulár.
- **Spoločné typy a JSON Schema** rubriky a reportu, klient API pre UI.

### Bezpečnosť

- Prihlásenie jedným heslom, chráni aj náš AI kľúč.
- Ochrana pred prompt injection: kód študenta ide do AI len ako dáta a pokus o manipuláciu sa označí v reporte.
- Vlastný AI server musí mať verejnú adresu `https://`.

### Aplikácia (SvelteKit)

- Formulár, priebeh analýzy a report s bodmi, Lighthouse skóre a nálezmi.
- Nastavenia AI, nahratie vlastnej rubriky a screenshoty v reporte sú vo vetve `03-frontend-ai-settings`, zatiaľ nie sú v produkcii.

### Nasadenie

- Vetva `deployment` je produkčná: každý push nasadí aplikáciu na Vercel.
- CI (lint, kontrola typov, 142 testov, build) beží na pull requestoch aj na vetve `deployment`.

### Testovanie

| Web                                | Body (zo 100) |
| ---------------------------------- | ------------- |
| Ukážkový web bez chýb              | 98,5          |
| Testovacia stránka `web-portfolio` | 96,25         |
| Web projektu                       | 42,55         |

### Web projektu (GitHub Pages)

- Úvod, Tím, Dokumenty (motivačný list a úvodná prezentácia v PDF), Vývoj.
- Vývoj: Trello board, zápisnice, graf vetiev a commitov s avatarmi autorov a zlúčeniami.

### Dokumentácia

- `apps/api/README.md`: API, nasadenie, jednotlivé kroky, prihlásenie.
- `docs/frontend.md`: návod pre UI.
- `zapisnice/`: zápisnice č. 1 – 5.
- `grafika/`: grafika vývoja pre prezentáciu.

## Známe slabiny

- Pravidlo pre hover efekt na obrázku neuzná `:hover` zapísaný cez triedu obrázka.
- AI dáva pri opakovaní body s rozdielom do 0,5 a Gemini býva preťažený.
- Analýza s AI trvá 1 až 3 minúty.
- Graf vetiev na webe sa neobnovuje, kým sa nezlúči vetva `workflow-vetvy` do `main`.

## Čo ešte chýba

- Export reportu (JSON, HTML, Markdown) a hromadné hodnotenie (zoznam repozitárov, CSV).
- Testovacie weby so zámernými chybami ku každej rubrike a porovnanie AI s ručným hodnotením.
- Na webe projektu: odkaz na aplikáciu, harmonogram a stránka Dokumentácia, ukážky aplikácie.
- Finálna prezentácia (PDF).
- Zlúčenie vetvy `03-frontend-ai-settings` do `deployment`.
