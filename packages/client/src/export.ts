// Export reportu do súborov: JSON (celý report), Markdown (na vloženie do LMS alebo e-mailu)
// a samostatné HTML (otvorí sa v prehliadači bez servera).
import type { Finding, Report } from '@ooko/contracts';
import { github_line_url, group_criteria } from './report.ts';

export type ExportFormat = 'json' | 'md' | 'html';

const SEVERITY_SK: Record<Finding['severity'], string> = {
  error: 'chyba',
  warning: 'varovanie',
  info: 'info',
};

const num = (n: number) => String(Math.round(n * 100) / 100).replace('.', ',');

function where(report: Report, f: Finding): string {
  if (!f.file) return '';
  return `${f.file}${f.line ? `:${String(f.line)}` : ''}`;
}

/** Názov súboru, napr. `ooko-viktorakulenko-2026-12-19.md`. */
export function export_filename(report: Report, format: ExportFormat): string {
  const slug =
    report.repo_url
      .replace(/^https?:\/\//, '')
      .replace(/^(github\.com|bcstudent\.fpvucm\.sk)\//, '')
      .replace(/^~/, '')
      .replace(/\/tree\/[^/]+/, '')
      .replace(/[^a-zA-Z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .toLowerCase() || 'report';
  return `ooko-${slug}-${report.generated_at.slice(0, 10)}.${format}`;
}

export function report_to_json(report: Report): string {
  return `${JSON.stringify(report, null, 2)}\n`;
}

export function report_to_markdown(report: Report): string {
  const lines: string[] = [
    `# ${report.rubric.title}`,
    '',
    `**Web:** ${report.repo_url}`,
    `**Body:** ${num(report.points)} / ${num(report.max_points)}`,
    `**Vytvorené:** ${report.generated_at.slice(0, 10)}${report.ai ? `, AI: ${report.ai.model}` : ', bez AI'}`,
    '',
  ];
  if (report.summary) lines.push('## Zhrnutie', '', report.summary, '');
  if (report.lighthouse) {
    const l = report.lighthouse;
    lines.push(
      '## Lighthouse',
      '',
      `Výkon ${String(l.performance)}, prístupnosť ${String(l.accessibility)}, osvedčené postupy ${String(l.best_practices)}, SEO ${String(l.seo)}.`,
      '',
    );
  }
  for (const group of group_criteria(report.criteria)) {
    lines.push(
      `## ${group.title ?? 'Kritériá'} (${num(group.points)} / ${num(group.max_points)} b.)`,
      '',
    );
    for (const c of group.criteria) {
      lines.push(`### ${c.title}: ${num(c.points)} / ${num(c.max_points)} b.`, '');
      if (c.reasoning) lines.push(c.reasoning, '');
      for (const f of c.findings) {
        const at = where(report, f);
        lines.push(
          `- **${SEVERITY_SK[f.severity]}** ${f.message}${at ? ` (\`${at}\`)` : ''}${f.hint ? `\n  - Rada: ${f.hint}` : ''}`,
        );
      }
      if (c.findings.length > 0) lines.push('');
    }
  }
  const other = report.findings.filter(
    (f) =>
      !report.criteria.some((c) =>
        c.findings.some((x) => x.message === f.message && x.file === f.file && x.line === f.line),
      ),
  );
  if (other.length > 0) {
    lines.push('## Ďalšie nálezy', '');
    for (const f of other) {
      const at = where(report, f);
      lines.push(
        `- **${SEVERITY_SK[f.severity]}** (${f.tool}) ${f.message}${at ? ` (\`${at}\`)` : ''}`,
      );
    }
    lines.push('');
  }
  return `${lines.join('\n').trimEnd()}\n`;
}

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function report_to_html(report: Report): string {
  const finding_html = (f: Finding) => {
    const at = where(report, f);
    const link =
      f.file && at
        ? `<a href="${esc(github_line_url(report.repo_url, f.file, f.line))}">${esc(at)}</a>`
        : '';
    return `<li class="${f.severity}"><b>${SEVERITY_SK[f.severity]}</b> ${esc(f.message)}${link ? ` (${link})` : ''}${f.hint ? `<br><small>Rada: ${esc(f.hint)}</small>` : ''}</li>`;
  };
  const groups = group_criteria(report.criteria)
    .map(
      (g) => `<section>
<h2>${esc(g.title ?? 'Kritériá')} <span>${num(g.points)} / ${num(g.max_points)} b.</span></h2>
${g.criteria
  .map(
    (c) => `<article>
<h3>${esc(c.title)} <span>${num(c.points)} / ${num(c.max_points)} b.</span></h3>
${c.reasoning ? `<p>${esc(c.reasoning)}</p>` : ''}
${c.findings.length > 0 ? `<ul>${c.findings.map(finding_html).join('\n')}</ul>` : ''}
</article>`,
  )
  .join('\n')}
</section>`,
    )
    .join('\n');
  const l = report.lighthouse;
  return `<!doctype html>
<html lang="sk">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(report.rubric.title)}: report</title>
<style>
body{font:16px/1.5 system-ui,sans-serif;max-width:860px;margin:2rem auto;padding:0 1rem;color:#1b1d22}
h1{margin-bottom:.2rem} h2{border-bottom:2px solid #d9dadf;padding-bottom:.3rem;margin-top:2rem}
h2 span,h3 span{float:right;font-weight:600;color:#2554c7}
article{border:1px solid #d9dadf;border-radius:8px;padding:.2rem 1rem;margin:.8rem 0}
ul{padding-left:1.2rem} li{margin:.4rem 0} small{color:#5c5f66}
li.error b{color:#8c231b} li.warning b{color:#7a5600} li.info b{color:#1d4178}
.meta{color:#5c5f66}.score{font-size:1.6rem;font-weight:700}
</style>
</head>
<body>
<h1>${esc(report.rubric.title)}</h1>
<p class="meta"><a href="${esc(report.repo_url)}">${esc(report.repo_url)}</a><br>${esc(report.generated_at.slice(0, 10))}${report.ai ? `, AI: ${esc(report.ai.model)}` : ', bez AI'}</p>
<p class="score">${num(report.points)} / ${num(report.max_points)} b.</p>
${report.summary ? `<h2>Zhrnutie</h2><p>${esc(report.summary)}</p>` : ''}
${l ? `<p>Lighthouse: výkon ${String(l.performance)}, prístupnosť ${String(l.accessibility)}, osvedčené postupy ${String(l.best_practices)}, SEO ${String(l.seo)}.</p>` : ''}
${groups}
</body>
</html>
`;
}

export function export_report(report: Report, format: ExportFormat): string {
  if (format === 'json') return report_to_json(report);
  return format === 'md' ? report_to_markdown(report) : report_to_html(report);
}
