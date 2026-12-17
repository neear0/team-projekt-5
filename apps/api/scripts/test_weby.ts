// Prejde testovacie weby (priečinok s podpriečinkom na web a manifest.csv) statickou analýzou
// a porovná výsledok s očakávaným. Spustenie:
//   node --conditions=ooko-source scripts/test_weby.ts <priecinok> [rubrika.yaml]
// Web má pravidlo „zlyhalo“ iba vtedy, keď zlyhá viac pravidiel než referenčný web (prvý riadok
// manifestu), takže pravidlá, ktoré nespĺňa ani správny web, sa nepočítajú.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { analyze_static } from '@ooko/analyzer';
import { parse_rubric, type RuleResult } from '@ooko/contracts';

const [dir_arg, rubric_path = '../../../rubrics/webove-sidlo.yaml'] = process.argv.slice(2);
if (!dir_arg) throw new Error('Použitie: test_weby.ts <priecinok> [rubrika.yaml]');
const dir: string = dir_arg;

const parsed = parse_rubric(readFileSync(new URL(rubric_path, import.meta.url), 'utf8'));
if (!parsed.success) throw new Error(JSON.stringify(parsed.issues));
const rubric = parsed.rubric;

interface Row {
  adresar: string;
  test: string;
  ocakavany_vysledok: 'PASS' | 'FAIL';
  typ_kontroly: string;
  ocakavana_chyba: string;
}

/** CSV s čiarkou a hodnotami v úvodzovkách, bez viacriadkových buniek. */
function parse_csv(text: string): Row[] {
  const lines = text
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .filter(Boolean);
  const header = split_line(lines[0] ?? '');
  return lines.slice(1).map((line) => {
    const cells = split_line(line);
    return Object.fromEntries(header.map((h, i) => [h, cells[i] ?? ''])) as unknown as Row;
  });
}

function split_line(line: string): string[] {
  const out: string[] = [];
  let cur = '';
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (quoted && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else quoted = !quoted;
    } else if (ch === ',' && !quoted) {
      out.push(cur);
      cur = '';
    } else cur += ch ?? '';
  }
  out.push(cur);
  return out;
}

function load_site(root: string): Map<string, Uint8Array> {
  const files = new Map<string, Uint8Array>();
  const walk = (d: string) => {
    for (const name of readdirSync(d)) {
      const path = join(d, name);
      if (statSync(path).isDirectory()) walk(path);
      else files.set(relative(root, path).split('\\').join('/'), readFileSync(path));
    }
  };
  walk(root);
  return files;
}

const key = (r: RuleResult) => `${r.criterion_id}:${r.rule.type}${JSON.stringify(r.rule)}`;
const failed = (results: RuleResult[]) =>
  new Set(results.filter((r) => !r.passed && r.skipped !== true).map(key));

const rows = parse_csv(readFileSync(join(dir, 'manifest.csv'), 'utf8'));
const reference_row = rows[0];
if (!reference_row) throw new Error('Prázdny manifest.');

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Keď sa niektoré pravidlo nedalo overiť (W3C neodpovedá alebo nás obmedzuje), skúsi sa to znova. */
async function run(adresar: string) {
  let result = await analyze_static(load_site(join(dir, adresar)), rubric);
  for (let pokus = 0; pokus < 3 && result.rule_results.some((r) => r.skipped === true); pokus++) {
    await sleep(15_000);
    result = await analyze_static(load_site(join(dir, adresar)), rubric);
  }
  return result;
}

const reference = await run(reference_row.adresar);
const baseline = failed(reference.rule_results);
console.log(`Referencia ${reference_row.adresar}: nesplnených pravidiel ${String(baseline.size)}`);
for (const k of baseline) console.log(`  nesplnené aj pri správnom webe: ${k.split('{')[0] ?? k}`);

let ok = 0;
const report: string[] = [];
for (const row of rows) {
  const result = await run(row.adresar);
  const skipped = result.rule_results.filter((r) => r.skipped === true).length;
  const fresh = [...failed(result.rule_results)].filter((k) => !baseline.has(k));
  const detected = fresh.length > 0;
  const expected_fail = row.ocakavany_vysledok === 'FAIL';
  const correct = detected === expected_fail;
  if (correct) ok++;
  const names = fresh.map((k) => k.split('{')[0]).join(', ');
  report.push(
    `${correct ? 'OK ' : 'ZLE'} ${row.adresar.padEnd(32)} ${row.ocakavany_vysledok.padEnd(4)} ${row.typ_kontroly.padEnd(9)} ` +
      `${detected ? 'zlyhalo' : 'prešlo '}${skipped > 0 ? ` (nedalo sa overiť: ${String(skipped)})` : ''} ${names}`,
  );
  console.log(report[report.length - 1]);
}
console.log(`\nSprávne vyhodnotených: ${String(ok)} z ${String(rows.length)}`);
