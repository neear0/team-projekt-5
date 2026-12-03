// Vizualizácia vetiev a commitov (bez vetvy main). Dáta sú vo vetvy.json, ktorý vytvára
// skript .github/scripts/vetvy.mjs v GitHub Action.
const graf = document.getElementById("vetvy-graf");
const SVG = "http://www.w3.org/2000/svg";

const RIADOK = 46;       // výška jednej vetvy
const KROK = 26;         // vzdialenosť medzi commitmi
const HORE = 30;         // miesto na dátumy
const DOLE = 12;
const POPISKY = 210;     // šírka stĺpca s názvami vetiev

function prvok(nazov, atributy, rodic) {
    const el = document.createElementNS(SVG, nazov);
    for (const kluc in atributy) {
        el.setAttribute(kluc, atributy[kluc]);
    }
    if (rodic) {
        rodic.appendChild(el);
    }
    return el;
}

function html(nazov, trieda, text) {
    const el = document.createElement(nazov);
    if (trieda) {
        el.className = trieda;
    }
    if (text) {
        el.textContent = text;
    }
    return el;
}

// Číslo so správnym tvarom slova: 1 commit, 2 commity, 5 commitov.
function slovo(n, jeden, par, vela) {
    return n + " " + (n === 1 ? jeden : n >= 2 && n <= 4 ? par : vela);
}

// Avatar autora v tvare pre malý obrázok, "" ak ho nepoznáme.
function avatarUrl(commit) {
    if (!commit.avatar) {
        return "";
    }
    return commit.avatar + (commit.avatar.indexOf("?") === -1 ? "?" : "&") + "s=48";
}

function krajDatum(iso) {
    return new Date(iso).toLocaleDateString("sk-SK", { day: "numeric", month: "numeric" });
}

function plnyDatum(iso) {
    return new Date(iso).toLocaleString("sk-SK", {
        day: "numeric", month: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit"
    });
}

function chyba(sprava) {
    graf.innerHTML = "";
    graf.appendChild(html("p", "", sprava));
}

function vykresli(data) {
    const vetvy = data.vetvy;
    const commity = data.commity;
    const riadok = {};
    vetvy.forEach(function (v, i) {
        riadok[v.nazov] = i;
    });
    const podlaSha = {};
    commity.forEach(function (c) {
        podlaSha[c.sha] = c;
    });
    const zlucenia = commity.filter(function (c) {
        return c.rodicia.length > 1;
    }).length;
    const poloha = {};
    commity.forEach(function (c, i) {
        poloha[c.sha] = { x: 12 + i * KROK, y: HORE + riadok[c.vetva] * RIADOK + RIADOK / 2 };
    });

    const vyska = HORE + vetvy.length * RIADOK + DOLE;
    const sirka = 24 + commity.length * KROK;

    // Súhrn
    const suhrn = html("p", "git-suhrn",
        slovo(commity.length, "commit", "commity", "commitov") + " (z toho " +
        slovo(zlucenia, "zlúčenie", "zlúčenia", "zlúčení") + ") na " + vetvy.length +
        " vetvách, vetva " + data.vynechane + " sa nezobrazuje.");

    // Stĺpec s názvami vetiev (pri posúvaní grafu zostáva na mieste)
    const popisky = prvok("svg", { "class": "vetvy-popisky", width: POPISKY, height: vyska, "aria-hidden": "true" });
    vetvy.forEach(function (v, i) {
        const y = HORE + i * RIADOK + RIADOK / 2;
        prvok("circle", { "class": "vetvy-bod vetva-" + (i % 8), cx: 10, cy: y, r: 5 }, popisky);
        const text = prvok("text", { "class": "vetvy-nazov", x: 24, y: y + 4 }, popisky);
        text.textContent = v.nazov + " (" + v.pocet + ")";
    });

    // Plocha s commitmi
    const plocha = html("div", "vetvy-plocha");
    const svg = prvok("svg", {
        "class": "vetvy-svg", width: sirka, height: vyska, viewBox: "0 0 " + sirka + " " + vyska,
        role: "img",
        "aria-label": "Graf: " + slovo(commity.length, "commit", "commity", "commitov") + " na " + vetvy.length +
            " vetvách, pri každom je autor. Rovnaké údaje sú v zozname histórie zmien."
    }, plocha);

    // Okrúhly výrez pre avatary (jeden pre všetky, v pomere k veľkosti obrázka)
    const defs = prvok("defs", {}, svg);
    const orez = prvok("clipPath", { id: "vetvy-orez", clipPathUnits: "objectBoundingBox" }, defs);
    prvok("circle", { cx: 0.5, cy: 0.5, r: 0.5 }, orez);

    // Čiary vetiev
    vetvy.forEach(function (v, i) {
        const y = HORE + i * RIADOK + RIADOK / 2;
        prvok("line", { "class": "vetvy-os", x1: 0, x2: sirka, y1: y, y2: y }, svg);
    });

    // Dátumy nad grafom
    let predosly = "";
    let poslednyX = -100;
    commity.forEach(function (c) {
        const den = c.datum.slice(0, 10);
        if (den === predosly) {
            return;
        }
        predosly = den;
        const x = poloha[c.sha].x;
        if (x - poslednyX < 50) {
            return;
        }
        poslednyX = x;
        prvok("line", { "class": "vetvy-znacka", x1: x, x2: x, y1: HORE - 8, y2: HORE - 2 }, svg);
        const t = prvok("text", { "class": "vetvy-datum", x: x, y: HORE - 12, "text-anchor": "middle" }, svg);
        t.textContent = krajDatum(c.datum);
    });

    // Spojnice medzi commitmi (rodič, potomok). Zlúčenie je druhý rodič: prerušovaná čiara
    // farby vetvy, z ktorej zlúčenie prišlo.
    commity.forEach(function (c) {
        c.rodicia.forEach(function (r, poradie) {
            const od = poloha[r];
            const do_ = poloha[c.sha];
            if (!od) {
                return;
            }
            const zlucenie = poradie > 0;
            const farba = zlucenie ? riadok[podlaSha[r].vetva] : riadok[c.vetva];
            const trieda = "vetvy-hrana vetva-" + (farba % 8) + (zlucenie ? " vetvy-zlucenie" : "");
            if (od.y === do_.y) {
                prvok("line", { "class": trieda, x1: od.x, y1: od.y, x2: do_.x, y2: do_.y }, svg);
            } else {
                const stred = od.x + (do_.x - od.x) / 2;
                prvok("path", {
                    "class": trieda + " vetvy-hrana-medzi",
                    d: "M" + od.x + " " + od.y + " C" + stred + " " + od.y + " " + stred + " " + do_.y + " " + do_.x + " " + do_.y
                }, svg);
            }
        });
    });

    // Commity ako odkazy na GitHub, popis sa ukáže pri nabehnutí myšou
    commity.forEach(function (c) {
        const p = poloha[c.sha];
        const odkaz = prvok("a", { href: c.url, target: "_blank", rel: "noopener" }, svg);
        const jeZlucenie = c.rodicia.length > 1;
        const nazov = prvok("title", {}, odkaz);
        nazov.textContent = (jeZlucenie ? "Zlúčenie · " : "") + c.sha + " · " +
            c.sprava.split(String.fromCharCode(10))[0] + "\n" +
            c.autor + " · " + plnyDatum(c.datum) + " · " + c.vetva;
        const farba = "vetva-" + (riadok[c.vetva] % 8);
        // Prstenec vo farbe vetvy, zlúčenie má hrubší a väčší
        prvok("circle", {
            "class": "vetvy-prstenec " + farba + (jeZlucenie ? " vetvy-prstenec-zlucenie" : ""),
            cx: p.x, cy: p.y, r: jeZlucenie ? 13 : 11
        }, odkaz);
        // Autor: avatar z GitHubu, bez neho písmeno mena
        prvok("circle", { "class": "vetvy-avatar-pozadie", cx: p.x, cy: p.y, r: 9 }, odkaz);
        const avatar = avatarUrl(c);
        if (avatar) {
            prvok("image", {
                href: avatar, x: p.x - 9, y: p.y - 9, width: 18, height: 18, "clip-path": "url(#vetvy-orez)"
            }, odkaz);
        } else {
            const pismeno = prvok("text", { "class": "vetvy-iniciala", x: p.x, y: p.y + 4, "text-anchor": "middle" }, odkaz);
            pismeno.textContent = c.autor.charAt(0).toUpperCase();
        }
    });

    // Autori: kto koľko commitov spravil
    const autori = [];
    commity.forEach(function (c) {
        let a = autori.find(function (x) {
            return x.meno === c.autor;
        });
        if (!a) {
            a = { meno: c.autor, avatar: avatarUrl(c), pocet: 0, vetvy: [] };
            autori.push(a);
        }
        a.pocet++;
        if (a.vetvy.indexOf(c.vetva) === -1) {
            a.vetvy.push(c.vetva);
        }
    });
    autori.sort(function (a, b) {
        return b.pocet - a.pocet;
    });
    const zoznamAutorov = html("ul", "vetvy-autori");
    autori.forEach(function (a) {
        const li = html("li");
        if (a.avatar) {
            const obr = document.createElement("img");
            obr.className = "git-avatar";
            obr.src = a.avatar;
            obr.alt = "";
            obr.width = 32;
            obr.height = 32;
            li.appendChild(obr);
        } else {
            li.appendChild(html("span", "git-avatar git-iniciala", a.meno.charAt(0).toUpperCase()));
        }
        const telo = html("div", "git-telo");
        telo.appendChild(html("span", "git-sprava", a.meno));
        telo.appendChild(html("span", "git-meta", slovo(a.pocet, "commit", "commity", "commitov") +
            " · " + a.vetvy.join(", ")));
        li.appendChild(telo);
        zoznamAutorov.appendChild(li);
    });

    // Legenda s odkazmi na vetvy
    const legenda = html("ul", "vetvy-legenda");
    vetvy.forEach(function (v, i) {
        const li = html("li");
        li.appendChild(html("span", "vetvy-vzorka vetva-" + (i % 8)));
        const a = html("a", "", v.nazov);
        a.href = v.url;
        li.appendChild(a);
        li.appendChild(html("span", "vetvy-pocet", slovo(v.pocet, "commit", "commity", "commitov") + ", " + krajDatum(v.od) +
            (krajDatum(v.od) === krajDatum(v.do) ? "" : " – " + krajDatum(v.do))));
        legenda.appendChild(li);
    });

    // Vysvetlivky k zlúčeniam
    const vysvetlivky = html("p", "vetvy-vysvetlivky");
    vysvetlivky.appendChild(html("span", "vetvy-vzorka vetvy-vzorka-bod"));
    vysvetlivky.appendChild(document.createTextNode("commit (v strede avatar autora, prstenec je farba vetvy)   "));
    vysvetlivky.appendChild(html("span", "vetvy-vzorka vetvy-vzorka-zlucenie"));
    vysvetlivky.appendChild(document.createTextNode("zlúčenie vetvy (hrubší prstenec)   "));
    vysvetlivky.appendChild(html("span", "vetvy-vzorka vetvy-vzorka-ciara"));
    vysvetlivky.appendChild(document.createTextNode("odkiaľ zlúčenie prišlo"));

    graf.innerHTML = "";
    graf.appendChild(suhrn);
    graf.appendChild(vysvetlivky);
    const obal = html("div", "vetvy-graf");
    obal.appendChild(popisky);
    obal.appendChild(plocha);
    graf.appendChild(obal);
    graf.appendChild(html("h4", "vetvy-podnadpis", "Autori"));
    graf.appendChild(zoznamAutorov);
    graf.appendChild(html("h4", "vetvy-podnadpis", "Vetvy"));
    graf.appendChild(legenda);

    // Najnovšie commity sú vpravo
    plocha.scrollLeft = plocha.scrollWidth;
}

fetch("vetvy.json", { cache: "no-store" })
    .then(function (odpoved) {
        if (!odpoved.ok) {
            throw new Error("vetvy.json sa nenašiel");
        }
        return odpoved.json();
    })
    .then(function (data) {
        if (data.commity.length === 0) {
            chyba("Zatiaľ žiadne commity mimo vetvy " + data.vynechane + ".");
            return;
        }
        vykresli(data);
    })
    .catch(function () {
        chyba("Nepodarilo sa načítať vetvy a commity.");
    });
