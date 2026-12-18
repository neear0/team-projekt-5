import { readFileSync } from 'node:fs';
import { Report } from '@ooko/contracts';
import { describe, expect, it } from 'vitest';
import {
  export_filename,
  export_report,
  report_to_html,
  report_to_json,
  report_to_markdown,
} from './export.ts';
import { github_line_url } from './report.ts';

const sample = Report.parse(
  JSON.parse(
    readFileSync(
      new URL('../../../docs/examples/web-s-chybami.report.json', import.meta.url),
      'utf8',
    ),
  ),
);

describe('export reportu', () => {
  it('JSON je celý report a dá sa načítať späť', () => {
    expect(Report.parse(JSON.parse(report_to_json(sample)))).toEqual(sample);
  });

  it('Markdown má nadpis, body, kritériá a nálezy s radou', () => {
    const md = report_to_markdown(sample);
    expect(md).toContain(`# ${sample.rubric.title}`);
    expect(md).toMatch(/\*\*Body:\*\* 40,67 \/ 100/);
    expect(md).toContain('## 1. časť: HTML5');
    expect(md).toMatch(/- \*\*chyba\*\* /);
    expect(md).toContain('  - Rada: ');
    expect(md.endsWith('\n')).toBe(true);
  });

  it('HTML je samostatný dokument a vypíše nebezpečný text bezpečne', () => {
    const evil = {
      ...sample,
      summary: '<script>alert(1)</script> & "x"',
      criteria: sample.criteria.map((c, i) =>
        i === 0 ? { ...c, title: '<img src=x onerror=alert(1)>' } : c,
      ),
    };
    const html = report_to_html(evil);
    expect(html).toMatch(/^<!doctype html>/);
    expect(html).not.toContain('<script>');
    expect(html).not.toContain('<img src=x');
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt; &amp; &quot;x&quot;');
    expect(html).toContain('<style>');
  });

  it('export_report vyberie formát', () => {
    expect(export_report(sample, 'json')).toBe(report_to_json(sample));
    expect(export_report(sample, 'md')).toBe(report_to_markdown(sample));
    expect(export_report(sample, 'html')).toBe(report_to_html(sample));
  });

  it.each([
    [
      'https://github.com/neear0/team-projekt-5/tree/01-web-setup',
      'md',
      'ooko-neear0-team-projekt-5-01-web-setup',
    ],
    ['https://bcstudent.fpvucm.sk/~viktorakulenko/', 'html', 'ooko-viktorakulenko'],
  ])('názov súboru pre %s', (repo_url, format, prefix) => {
    const name = export_filename({ ...sample, repo_url }, format as 'md' | 'html');
    expect(name.startsWith(prefix.replace('-01-web-setup', ''))).toBe(true);
    expect(name).toMatch(/-\d{4}-\d{2}-\d{2}\.(md|html)$/);
  });
});

describe('odkaz na súbor živého webu', () => {
  it('spojí adresu webu so súborom', () => {
    expect(github_line_url('https://bcstudent.fpvucm.sk/~meno/', 'style/style.css', 5)).toBe(
      'https://bcstudent.fpvucm.sk/~meno/style/style.css',
    );
    expect(github_line_url('https://bcstudent.fpvucm.sk/~meno', 'index.html')).toBe(
      'https://bcstudent.fpvucm.sk/~meno/index.html',
    );
  });
});
