// Hromadné hodnotenie študentských webov zo zoznamu predmetu do CSV.
//   node --conditions=ooko-source scripts/hromadne.ts [voľby]
//
//   --skupina <text>   iba skupiny, ktorých názov obsahuje text (napr. BcD1906)
//   --meno <text>      iba študenti, ktorých meno obsahuje text
//   --limit <n>        najviac n webov
//   --rubrika <súbor>  rubrika (predvolene rubrics/webove-sidlo.yaml)
//   --prehliadac       aj krok 2 (screenshoty, axe, Lighthouse), treba BROWSER_CHANNEL alebo CHROMIUM_PATH
//   --ai               aj hodnotenie AI so serverovým kľúčom (GEMINI_API_KEY, GEMINI_MODEL)
//   --pauza <ms>       pauza medzi webmi, predvolene 4000 (verejný W3C validátor inak obmedzí)
//   --vystup <súbor>   CSV, predvolene hromadne-<dátum>.csv
//   --reporty <priečinok>  uloží aj report každého webu ako JSON
//
// Weby sa hodnotia po jednom, aby sme nezaťažili školský server ani W3C validátor.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { analyze_static, fetch_site, load_studenti, RepoError } from '@ooko/analyzer';
import { evaluate } from '@ooko/ai';
import { build_report } from '@ooko/client';
import { parse_rubric, type RuntimeResponse, type Student } from '@ooko/contracts';

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i === -1 ? undefined : process.argv[i + 1];
}
const flag = (name: string) => process.argv.includes(`--${name}`);

const skupina = arg('skupina')?.toLowerCase();
const meno = arg('meno')?.toLowerCase();
const limit = Number(arg('limit') ?? Infinity);
const pauza = Number(arg('pauza') ?? 4000);
const with_browser = flag('prehliadac');
const with_ai = flag('ai');
const rubric_path =
  arg('rubrika') ?? fileURLToPath(new URL('../../../rubrics/webove-sidlo.yaml', import.meta.url));
const out_path = arg('vystup') ?? `hromadne-${new Date().toISOString().slice(0, 10)}.csv`;
const reports_dir = arg('reporty');

const parsed = parse_rubric(readFileSync(rubric_path, 'utf8'));
if (!parsed.success) throw new Error(`Chybná rubrika: ${JSON.stringify(parsed.issues)}`);
const rubric = parsed.rubric;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const csv_cell = (v: string | number) => {
  const s = String(v);
  return /[",;\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

interface Row {
  skupina: string;
  student: Student;
}

const list = await load_studenti();
const rows: Row[] = list.skupiny
  .filter((g) => !skupina || g.nazov.toLowerCase().includes(skupina))
  .flatMap((g) => g.studenti.map((student) => ({ skupina: g.nazov, student })))
  .filter((r) => !meno || r.student.meno.toLowerCase().includes(meno))
  .slice(0, limit);

console.log(`Hodnotím ${String(rows.length)} webov (pauza ${String(pauza)} ms) → ${out_path}`);
if (reports_dir) mkdirSync(reports_dir, { recursive: true });

const header = [
  'skupina',
  'meno',
  'nazov_webu',
  'url',
  'body',
  'max_body',
  'pravidla_splnene',
  'pravidla_spolu',
  'preskocene',
  'lighthouse_vykon',
  'lighthouse_pristupnost',
  'lighthouse_postupy',
  'lighthouse_seo',
  'chyba',
];
const lines = [header.join(';')];

for (const [i, { skupina: group, student }] of rows.entries()) {
  const started = performance.now();
  const cells: (string | number)[] = [group, student.meno, student.nazov, student.url];
  try {
    const files = await fetch_site(student.url);
    const static_result = await analyze_static(files, rubric);
    let runtime: RuntimeResponse = {
      screenshots: [],
      lighthouse: null,
      findings: [],
      rule_results: [],
    };
    if (with_browser) {
      const { analyze_runtime } = await import('@ooko/runtime');
      runtime = await analyze_runtime(files, rubric);
    }
    const ai_config = with_ai ? ({ provider: 'server' } as const) : ({ provider: 'none' } as const);
    const ai = await evaluate({ ai: ai_config, rubric, static: static_result, runtime });
    const report = build_report({
      repo_url: student.url,
      rubric,
      ai_config,
      static: static_result,
      runtime,
      ai,
    });
    const rules = [...static_result.rule_results, ...runtime.rule_results];
    const lh = runtime.lighthouse;
    cells.push(
      report.points,
      report.max_points,
      rules.filter((r) => r.passed).length,
      rules.length,
      rules.filter((r) => r.skipped === true).length,
      lh?.performance ?? '',
      lh?.accessibility ?? '',
      lh?.best_practices ?? '',
      lh?.seo ?? '',
      '',
    );
    if (reports_dir) {
      const slug = student.url.replace(/^.*~/, '').replace(/\W+/g, '');
      writeFileSync(join(reports_dir, `${slug}.json`), `${JSON.stringify(report, null, 2)}\n`);
    }
    console.log(
      `[${String(i + 1)}/${String(rows.length)}] ${student.meno}: ${String(report.points)}/${String(report.max_points)} (${String(Math.round((performance.now() - started) / 1000))} s)`,
    );
  } catch (err) {
    const message = err instanceof RepoError || err instanceof Error ? err.message : String(err);
    cells.push('', '', '', '', '', '', '', '', '', message);
    console.log(`[${String(i + 1)}/${String(rows.length)}] ${student.meno}: CHYBA ${message}`);
  }
  lines.push(cells.map(csv_cell).join(';'));
  // Po každom webe sa CSV uloží, aby sa pri prerušení nič nestratilo.
  writeFileSync(out_path, `\uFEFF${lines.join('\n')}\n`);
  if (i < rows.length - 1) await sleep(pauza);
}
console.log(`Hotovo: ${out_path}`);
