// Vytvorí vetvy.json: všetky vetvy a commity repozitára okrem vetvy main.
// Spúšťa sa z workflowu Trello (main) po checkoute s plnou históriou:
//   node .github/scripts/vetvy.mjs > vetvy.json
import { execFileSync } from "node:child_process";

const repo = process.env.GITHUB_REPOSITORY || "neear0/team-projekt-5";
const HLAVNA = "main";
const BOT = "github-actions[bot]";
const PRODUKCNA = "deployment";

function git(...argumenty) {
    return execFileSync("git", argumenty, { encoding: "utf8", maxBuffer: 256 * 1024 * 1024 }).trim();
}

const ref = (vetva) => "refs/remotes/origin/" + vetva;

const vetvy = git("for-each-ref", "--format=%(refname:strip=3)", "refs/remotes/origin")
    .split("\n")
    .filter((v) => v && v !== "HEAD" && v !== HLAVNA);

// Commity každej vetvy, ktoré nie sú v main.
const sadyVetiev = new Map();
// To isté po prvých rodičoch: commity, ktoré sa na vetve naozaj robili (nie tie, ktoré
// do nej prišli zlúčením z inej vetvy).
const hlavneSady = new Map();
for (const v of vetvy) {
    const r = git("rev-list", ref(v), "^" + ref(HLAVNA));
    sadyVetiev.set(v, new Set(r ? r.split("\n") : []));
    const h = git("rev-list", "--first-parent", ref(v), "^" + ref(HLAVNA));
    hlavneSady.set(v, new Set(h ? h.split("\n") : []));
}

// Všetky tieto commity naraz, od najstaršieho.
const vsetky = [...sadyVetiev.values()].flatMap((s) => [...s]);
// --date-order: podľa času, ale rodič vždy pred potomkom (potrebné pre spojnice v grafe).
const vypis = vsetky.length === 0 ? "" : git(
    "log", "--date-order", "--reverse",
    "--format=%H%x1f%P%x1f%an%x1f%ae%x1f%aI%x1f%s%x1e",
    ...vetvy.map(ref), "^" + ref(HLAVNA)
);

const zaznamy = new Map();
for (const blok of vypis.split("\x1e")) {
    const text = blok.trim();
    if (!text) continue;
    const [sha, rodicia, autor, email, datum, sprava] = text.split("\x1f");
    zaznamy.set(sha, { sha, rodicia: rodicia ? rodicia.split(" ") : [], autor, email, datum, sprava });
}

// Avatar z noreply adresy GitHubu: 12345+login@users.noreply.github.com
function avatar(email, autor) {
    const m = /^(\d+)\+.+@users\.noreply\.github\.com$/.exec(email);
    if (m) {
        return "https://avatars.githubusercontent.com/u/" + m[1] + "?v=4";
    }
    // Meno bez medzery je zvyčajne GitHub login (gama412), jeho avatar je dostupný aj tak.
    return /^[A-Za-z0-9-]+$/.test(autor) ? "https://avatars.githubusercontent.com/" + autor + "?v=4" : "";
}

// Commit patrí do najmenšej vetvy, na ktorej je po prvých rodičoch. Vetva založená z inej
// (deployment z 02-backend) tak nepreberie jej commity a zlučovací commit ostane tam, kde vznikol.
function domovskaVetva(sha, jeZlucenie) {
    let najlepsia = null;
    for (const v of vetvy) {
        if (!hlavneSady.get(v).has(sha)) continue;
        if (najlepsia === null || hlavneSady.get(v).size < hlavneSady.get(najlepsia).size) {
            najlepsia = v;
        }
    }
    // Keď má produkčná vetva rovnakú históriu ako iná (po zlúčení bez nových commitov),
    // zlučovacie commity robíme v nej, bežné commity patria vetve, na ktorej vznikli.
    if (jeZlucenie && najlepsia !== null && najlepsia !== PRODUKCNA &&
        vetvy.includes(PRODUKCNA) && hlavneSady.get(PRODUKCNA).has(sha) &&
        hlavneSady.get(PRODUKCNA).size === hlavneSady.get(najlepsia).size) {
        return PRODUKCNA;
    }
    // Commit, ktorý je vo vetve iba cez zlúčenie a na nijakej hlavnej línii (zriedkavé).
    if (najlepsia === null) {
        for (const v of vetvy) {
            if (!sadyVetiev.get(v).has(sha)) continue;
            if (najlepsia === null || sadyVetiev.get(v).size < sadyVetiev.get(najlepsia).size) {
                najlepsia = v;
            }
        }
    }
    return najlepsia;
}

// Automatické commity (Trello) nezobrazujeme, hrany vedú cez ne k ich rodičovi.
function preskocBota(sha) {
    let aktualny = sha;
    while (zaznamy.has(aktualny) && zaznamy.get(aktualny).autor === BOT) {
        aktualny = zaznamy.get(aktualny).rodicia[0];
    }
    return aktualny;
}

const commity = [];
for (const z of zaznamy.values()) {
    if (z.autor === BOT) continue;
    const rodicia = [...new Set(z.rodicia.map(preskocBota))]
        .filter((r) => r && zaznamy.has(r))
        .map((r) => r.slice(0, 7));
    commity.push({
        sha: z.sha.slice(0, 7),
        sprava: z.sprava.slice(0, 200),
        autor: z.autor,
        datum: z.datum,
        url: "https://github.com/" + repo + "/commit/" + z.sha,
        avatar: avatar(z.email, z.autor),
        vetva: domovskaVetva(z.sha, z.rodicia.length > 1),
        rodicia,
    });
}

const vystupVetvy = vetvy
    .map((nazov) => {
        const moje = commity.filter((c) => c.vetva === nazov);
        return {
            nazov,
            pocet: moje.length,
            od: moje.length ? moje[0].datum : null,
            do: moje.length ? moje[moje.length - 1].datum : null,
            url: "https://github.com/" + repo + "/tree/" + nazov,
        };
    })
    .filter((v) => v.pocet > 0)
    .sort((a, b) => (a.od < b.od ? -1 : a.od > b.od ? 1 : 0));

process.stdout.write(JSON.stringify({
    repozitar: repo,
    vynechane: HLAVNA,
    vetvy: vystupVetvy,
    commity,
}, null, 1) + "\n");
