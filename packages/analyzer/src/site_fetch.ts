// Načítanie živého webu (napr. https://bcstudent.fpvucm.sk/~meno/) ako súborov v pamäti,
// v rovnakom tvare ako repozitár z GitHubu. Ďalej sa o ne starajú analyzátor a prehliadač.
import { selectAll } from 'css-select';
import { textContent } from 'domutils';
import type { AnyNode, Element } from 'domhandler';
import { parseDocument } from 'htmlparser2';
import { RepoError, type RepoFiles } from './repo.ts';

export const MAX_SITE_FILES = 400;
export const MAX_SITE_BYTES = 25 * 1024 * 1024;
/** Väčší súbor (video) sa nestiahne, v pamäti ostane prázdny zástupca, aby odkaz nebol „rozbitý“. */
export const MAX_SITE_FILE_BYTES = 4 * 1024 * 1024;
const CONCURRENCY = 4;
const FILE_TIMEOUT_MS = 12_000;

/** Servery, ktoré smieme načítať, oddelené čiarkou. Iné adresy server neotvára (ochrana pred SSRF). */
export function allowed_site_hosts(
  env: Record<string, string | undefined> = process.env,
): string[] {
  return (env.SITE_HOSTS ?? 'bcstudent.fpvucm.sk')
    .split(',')
    .map((h) => h.trim().toLowerCase())
    .filter(Boolean);
}

export function is_site_url(url: string, hosts = allowed_site_hosts()): boolean {
  try {
    const { protocol, hostname } = new URL(url);
    return protocol === 'https:' && hosts.includes(hostname.toLowerCase());
  } catch {
    return false;
  }
}

/** Koreň webu: adresa končiaca lomkou, napr. `https://host/~meno/`. */
export function site_base(url: string): URL {
  const u = new URL(url);
  u.hash = '';
  u.search = '';
  // `/~meno/index.html` → `/~meno/`, `/~meno` → `/~meno/`
  const last = u.pathname.split('/').pop() ?? '';
  if (last.includes('.')) u.pathname = u.pathname.slice(0, u.pathname.length - last.length);
  if (!u.pathname.endsWith('/')) u.pathname += '/';
  return u;
}

/** Odkazy zo stránky: a, link, script, img, source, video, audio, iframe, area, srcset. */
function html_links(source: string): string[] {
  const dom = parseDocument(source);
  const links: string[] = [];
  const grab = (selector: string, attr: string) => {
    for (const el of selectAll<AnyNode, Element>(selector, dom)) {
      const v = el.attribs[attr];
      if (v) links.push(v);
    }
  };
  grab('a[href], area[href], link[href]', 'href');
  grab(
    'script[src], img[src], source[src], video[src], audio[src], iframe[src], embed[src], track[src], input[src]',
    'src',
  );
  grab('video[poster]', 'poster');
  for (const el of selectAll<AnyNode, Element>('[srcset]', dom)) {
    for (const part of (el.attribs.srcset ?? '').split(',')) {
      const url = part.trim().split(/\s+/)[0];
      if (url) links.push(url);
    }
  }
  // Inline štýly: <style> a atribút style
  for (const el of selectAll<AnyNode, Element>('style', dom)) {
    links.push(...css_links(textContent(el)));
  }
  for (const el of selectAll<AnyNode, Element>('[style]', dom)) {
    links.push(...css_links(el.attribs.style ?? ''));
  }
  return links;
}

/** Odkazy z CSS: url(...) a @import. */
function css_links(source: string): string[] {
  const links: string[] = [];
  for (const m of source.matchAll(/url\(\s*(['"]?)([^'")]+)\1\s*\)/gi)) links.push(m[2] ?? '');
  for (const m of source.matchAll(/@import\s+(['"])([^'"]+)\1/gi)) links.push(m[2] ?? '');
  return links.filter(Boolean);
}

const is_html = (path: string) => /\.html?$/i.test(path) || path === '' || path.endsWith('/');
const is_css = (path: string) => /\.css$/i.test(path);

export interface FetchSiteOptions {
  fetch?: typeof fetch;
  hosts?: string[];
  /** Na testy. */
  max_files?: number;
}

/** Cesta v rámci webu (bez úvodnej lomky), `null` ak odkaz vedie mimo webu. */
function inside(base: URL, target: URL): string | null {
  if (target.origin !== base.origin || !target.pathname.startsWith(base.pathname)) return null;
  let rest: string;
  try {
    rest = decodeURIComponent(target.pathname.slice(base.pathname.length));
  } catch {
    return null;
  }
  if (rest.split('/').some((p) => p === '..' || p === '.')) return null;
  return rest;
}

/** Stiahne web od zadanej adresy: stránky, štýly, skripty a médiá, na ktoré vedú odkazy. */
export async function fetch_site(url: string, options: FetchSiteOptions = {}): Promise<RepoFiles> {
  const hosts = options.hosts ?? allowed_site_hosts();
  if (!is_site_url(url, hosts)) {
    throw new RepoError('not_found', 'Tento server nie je povolený.');
  }
  const do_fetch = options.fetch ?? fetch;
  const max_files = options.max_files ?? MAX_SITE_FILES;
  const base = site_base(url);
  const start = new URL(url);
  start.hash = '';

  const files: RepoFiles = new Map();
  const seen = new Set<string>();
  const queue: URL[] = [];
  let total = 0;

  const enqueue = (target: URL) => {
    const path = inside(base, target);
    if (path === null) return;
    const key = path === '' ? 'index.html' : path.endsWith('/') ? `${path}index.html` : path;
    if (seen.has(key) || seen.size >= max_files) return;
    seen.add(key);
    queue.push(target);
  };

  async function download(target: URL): Promise<void> {
    const path = inside(base, target) ?? '';
    const key = path === '' ? 'index.html' : path.endsWith('/') ? `${path}index.html` : path;
    let response: Response;
    try {
      response = await do_fetch(target, {
        redirect: 'manual',
        signal: AbortSignal.timeout(FILE_TIMEOUT_MS),
        headers: { 'user-agent': 'ooko-analyzer' },
      });
      // Presmerovanie prijmeme iba v rámci toho istého webu (napr. /~meno → /~meno/).
      for (let i = 0; i < 3 && response.status >= 300 && response.status < 400; i++) {
        const location = response.headers.get('location');
        const next = location ? new URL(location, target) : null;
        if (!next || inside(base, next) === null) return;
        response = await do_fetch(next, {
          redirect: 'manual',
          signal: AbortSignal.timeout(FILE_TIMEOUT_MS),
          headers: { 'user-agent': 'ooko-analyzer' },
        });
      }
    } catch {
      if (key === 'index.html') {
        throw new RepoError('upstream_error', 'Web sa nepodarilo načítať, skús to o chvíľu znova.');
      }
      return;
    }
    if (!response.ok) {
      if (key === 'index.html') {
        throw new RepoError(
          response.status === 404 ? 'not_found' : 'upstream_error',
          response.status === 404
            ? 'Web neexistuje alebo nemá úvodnú stránku.'
            : `Web vrátil chybu ${String(response.status)}.`,
        );
      }
      return;
    }

    const declared = Number(response.headers.get('content-length') ?? 0);
    if (declared > MAX_SITE_FILE_BYTES) {
      files.set(key, new Uint8Array());
      return;
    }
    const data = new Uint8Array(await response.arrayBuffer());
    if (data.length > MAX_SITE_FILE_BYTES) {
      files.set(key, new Uint8Array());
      return;
    }
    total += data.length;
    if (total > MAX_SITE_BYTES) {
      throw new RepoError('payload_too_large', 'Web je príliš veľký.');
    }
    files.set(key, data);

    const text = () => new TextDecoder().decode(data);
    const found = is_css(key) ? css_links(text()) : is_html(key) ? html_links(text()) : [];
    for (const link of found) {
      if (/^(data:|mailto:|tel:|javascript:|#)/i.test(link.trim())) continue;
      try {
        const next = new URL(
          link.trim(),
          response.url && response.url.startsWith('http') ? response.url : target,
        );
        next.hash = '';
        next.search = '';
        enqueue(next);
      } catch {
        // neplatný odkaz je vec študenta, rieši ho pravidlo o odkazoch
      }
    }
  }

  enqueue(
    start.pathname.endsWith('/') || /\.[a-z0-9]+$/i.test(start.pathname)
      ? start
      : new URL(`${start.pathname}/`, start),
  );
  // Úvodná stránka sa načíta ako prvá, aby sa chyba (404) ohlásila hneď.
  const first = queue.shift();
  if (first) await download(first);

  while (queue.length > 0) {
    const batch = queue.splice(0, CONCURRENCY);
    await Promise.all(batch.map(download));
  }

  if (files.size === 0) throw new RepoError('not_found', 'Web je prázdny.');
  return files;
}
