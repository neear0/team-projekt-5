import { parse_rubric, type ParsedRubric } from '@ooko/contracts';

/** Prečíta nahraný súbor s rubrikou (YAML) a overí ho rovnako ako pribalené rubriky. */
export async function read_rubric_file(file: File): Promise<ParsedRubric> {
  const text = await file.text();
  return parse_rubric(text);
}
