// Zoznam študentských webov zo stránky predmetu (napr. 2026-2027.html): skupiny, mená
// a adresy webov. Zakomentované weby (nevyhovujúce, odstránené) sa nenačítajú.
import { selectAll } from 'css-select';
import type { AnyNode, Element } from 'domhandler';
import { textContent } from 'domutils';
import { parseDocument } from 'htmlparser2';
import type { StudentiResponse } from '@ooko/contracts';
import { allowed_site_hosts } from './site_fetch.ts';

export const STUDENTI_URL = 'https://bcstudent.fpvucm.sk/~testuser/it/2026-2027.html';

const clean = (s: string) => s.replace(/\s+/g, ' ').trim();

/** Z HTML stránky so zoznamom vyberie skupiny a ich weby. */
export function parse_studenti(html: string, page_url: string): StudentiResponse {
  const dom = parseDocument(html);
  const hosts = allowed_site_hosts();
  const groups: StudentiResponse['skupiny'] = [];

  // V poradí v dokumente: nadpis skupiny (tlačidlo), potom jej weby (article).
  for (const el of selectAll<AnyNode, Element>('button.collapsible, article', dom)) {
    if (el.name === 'button') {
      groups.push({ nazov: clean(textContent(el)), studenti: [] });
      continue;
    }
    const group = groups[groups.length - 1];
    if (!group) continue;
    const link = selectAll<AnyNode, Element>('a.image', el)[0];
    const href = link?.attribs.href;
    if (!href) continue;
    let url: URL;
    try {
      // „/../../~meno“ sa po normalizácii zmení na „/~meno“
      url = new URL(href, page_url);
    } catch {
      continue;
    }
    if (url.protocol !== 'https:' || !hosts.includes(url.hostname.toLowerCase())) continue;
    const title = selectAll<AnyNode, Element>('h3', el)[0];
    const author = selectAll<AnyNode, Element>('strong', el)[0];
    const doc = selectAll<AnyNode, Element>('a.button', el)[0]?.attribs.href;
    let documentation: string | undefined;
    if (doc) {
      try {
        documentation = new URL(doc, page_url).href;
      } catch {
        documentation = undefined;
      }
    }
    group.studenti.push({
      meno: clean(author ? textContent(author) : url.pathname.replace(/^\/~/, '')),
      nazov: clean(title ? textContent(title) : ''),
      url: `${url.origin}${url.pathname.replace(/\/?$/, '/')}`,
      ...(documentation && { dokumentacia: documentation }),
    });
  }

  return { skupiny: groups.filter((g) => g.studenti.length > 0) };
}

let cache: { at: number; data: StudentiResponse } | null = null;
const CACHE_MS = 60 * 60 * 1000;

/** Stiahne zoznam, výsledok drží v pamäti hodinu, aby sme školský server zbytočne nezaťažovali. */
export async function load_studenti(
  url = process.env.STUDENTI_URL ?? STUDENTI_URL,
  do_fetch: typeof fetch = fetch,
): Promise<StudentiResponse> {
  if (cache && Date.now() - cache.at < CACHE_MS) return cache.data;
  const response = await do_fetch(url, {
    signal: AbortSignal.timeout(15_000),
    headers: { 'user-agent': 'ooko-analyzer' },
  });
  if (!response.ok) throw new Error(`Zoznam webov vrátil ${String(response.status)}.`);
  const data = parse_studenti(await response.text(), url);
  cache = { at: Date.now(), data };
  return data;
}

/** Na testy. */
export function clear_studenti_cache(): void {
  cache = null;
}
