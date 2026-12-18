import { parse_rubric, type Rubric } from '@ooko/contracts';
import { describe, expect, it } from 'vitest';
import { analyze_static } from '../src/analyze.ts';

function rubric_with(...rules: string[]): Rubric {
  const yaml = `version: 1
id: t
title: T
criteria:
  - id: c
    title: C
    points: 1
    rules:
${rules.map((r) => `      - ${r}`).join('\n')}
`;
  const parsed = parse_rubric(yaml);
  if (!parsed.success) throw new Error(JSON.stringify(parsed.issues));
  return parsed.rubric;
}

const page = (body: string, html_attrs = ' lang="sk"') =>
  `<!doctype html>\n<html${html_attrs}>\n<head><meta charset="utf-8"><title>T</title></head>\n<body>${body}</body>\n</html>`;

async function check(rule: string, ...pages: string[]) {
  const files = new Map(
    pages.map((p, i) => [
      i === 0 ? 'index.html' : `s${String(i)}.html`,
      new TextEncoder().encode(p),
    ]),
  );
  const result = await analyze_static(files, rubric_with(rule));
  const [first] = result.rule_results;
  if (!first) throw new Error('bez výsledku');
  return first;
}

describe('html.lang', () => {
  it('platný kód prejde', async () => {
    expect((await check('{ type: html.lang }', page('<p>x</p>'))).passed).toBe(true);
    expect((await check('{ type: html.lang }', page('<p>x</p>', ' lang="cs-CZ"'))).passed).toBe(
      true,
    );
  });

  it.each([
    ['', 'nemá atribút lang'],
    [' lang=""', 'nemá atribút lang'],
    [' lang="slovenčina"', 'nie je platný'],
  ])('zlý lang %j', async (attrs, message) => {
    const r = await check('{ type: html.lang }', page('<p>x</p>', attrs));
    expect(r.passed).toBe(false);
    expect(r.findings[0]).toMatchObject({ file: 'index.html', line: 2 });
    expect(r.findings[0]?.message).toContain(message);
  });

  it('každá stránka musí mať lang', async () => {
    const r = await check('{ type: html.lang }', page('<p>a</p>'), page('<p>b</p>', ''));
    expect(r.passed).toBe(false);
    expect(r.findings[0]?.file).toBe('s1.html');
  });
});

describe('html.no_empty_headings', () => {
  it('nadpis s textom alebo s obrázkom s alt prejde', async () => {
    const r = await check(
      '{ type: html.no_empty_headings }',
      page('<h1>Nadpis</h1><h2><img src="a.png" alt="Logo"></h2><h3> <b>text</b> </h3>'),
    );
    expect(r.passed).toBe(true);
  });

  it('prázdny nadpis, medzery a obrázok bez alt zlyhajú s riadkom', async () => {
    const r = await check(
      '{ type: html.no_empty_headings }',
      page('<h1></h1>\n<h2>   </h2>\n<h3><img src="a.png"></h3>'),
    );
    expect(r.passed).toBe(false);
    expect(r.findings.map((f) => [f.message, f.line])).toEqual([
      ['Nadpis <h1> je prázdny.', 4],
      ['Nadpis <h2> je prázdny.', 5],
      ['Nadpis <h3> je prázdny.', 6],
    ]);
  });
});

describe('html.forbidden_tags', () => {
  it('web bez zakázaných elementov prejde', async () => {
    const r = await check('{ type: html.forbidden_tags, tags: [div, font] }', page('<p>x</p>'));
    expect(r.passed).toBe(true);
  });

  it('nájde každý výskyt s riadkom a radou', async () => {
    const r = await check(
      '{ type: html.forbidden_tags, tags: [div, font] }',
      page('<div>a</div>\n<font>b</font>'),
      page('<div>c</div>'),
    );
    expect(r.passed).toBe(false);
    expect(r.message).toBe('Zakázané elementy sa použili 3 razy.');
    expect(r.findings.map((f) => [f.file, f.line, f.message])).toEqual([
      ['index.html', 4, 'Element <div> sa na tomto webe nesmie používať.'],
      ['index.html', 5, 'Element <font> sa na tomto webe nesmie používať.'],
      ['s1.html', 4, 'Element <div> sa na tomto webe nesmie používať.'],
    ]);
    expect(r.findings[0]?.hint).toContain('Nahraď <div>');
  });
});
