import { describe, expect, it } from 'vitest';
import { RepoError } from './repo.ts';
import { fetch_site, is_site_url, site_base } from './site_fetch.ts';
import { clear_studenti_cache, load_studenti, parse_studenti } from './studenti.ts';

const HOST = 'https://bcstudent.fpvucm.sk';

/** Web „v sieti“: cesta → telo a typ. */
function fake_web(pages: Record<string, string | Uint8Array>): typeof fetch {
  return (input) => {
    const url = new URL(input instanceof Request ? input.url : input.toString());
    const body = pages[url.pathname];
    if (url.hostname !== 'bcstudent.fpvucm.sk' || body === undefined) {
      return Promise.resolve(new Response('Not Found', { status: 404 }));
    }
    return Promise.resolve(new Response(body));
  };
}

describe('site_base a is_site_url', () => {
  it.each([
    [`${HOST}/~meno`, `${HOST}/~meno/`],
    [`${HOST}/~meno/`, `${HOST}/~meno/`],
    [`${HOST}/~meno/index.html?x=1#a`, `${HOST}/~meno/`],
  ])('%s → %s', (url, expected) => {
    expect(site_base(url).href).toBe(expected);
  });

  it('povolí iba https a povolený server', () => {
    expect(is_site_url(`${HOST}/~a/`)).toBe(true);
    expect(is_site_url('http://bcstudent.fpvucm.sk/~a/')).toBe(false);
    expect(is_site_url('https://evil.example/~a/')).toBe(false);
    expect(is_site_url('https://bcstudent.fpvucm.sk.evil.example/')).toBe(false);
    expect(is_site_url('nie je url')).toBe(false);
  });
});

describe('fetch_site', () => {
  const web = {
    '/~meno/':
      '<!doctype html><link rel="stylesheet" href="style/style.css"><a href="o-mne.html">o</a><img src="images/a.png"><a href="https://iny.example/x">ext</a><a href="/~ina/">cudzi</a>',
    '/~meno/style/style.css': "body{background:url('../images/bg.png')} @import 'extra.css';",
    '/~meno/style/extra.css': 'p{color:red}',
    '/~meno/o-mne.html': '<p>o mne</p><script src="app.js"></script>',
    '/~meno/app.js': 'console.log(1)',
    '/~meno/images/a.png': new Uint8Array([1, 2, 3]),
    '/~meno/images/bg.png': new Uint8Array([4]),
    '/~ina/': 'cudzí web, nemá sa stiahnuť',
  };

  it('stiahne stránky, štýly, skripty a obrázky a nechá cudzie odkazy', async () => {
    const files = await fetch_site(`${HOST}/~meno`, { fetch: fake_web(web) });
    expect([...files.keys()].sort()).toEqual([
      'app.js',
      'images/a.png',
      'images/bg.png',
      'index.html',
      'o-mne.html',
      'style/extra.css',
      'style/style.css',
    ]);
    expect(new TextDecoder().decode(files.get('o-mne.html'))).toContain('o mne');
  });

  it('web bez úvodnej stránky je 404', async () => {
    await expect(fetch_site(`${HOST}/~nikto/`, { fetch: fake_web(web) })).rejects.toMatchObject({
      code: 'not_found',
    });
  });

  it('odmietne server, ktorý nie je povolený', async () => {
    await expect(
      fetch_site('https://evil.example/~a/', { fetch: fake_web(web) }),
    ).rejects.toBeInstanceOf(RepoError);
  });

  it('presmerovanie mimo webu nenasleduje', async () => {
    const redirect: typeof fetch = () =>
      Promise.resolve(
        new Response(null, { status: 302, headers: { location: 'https://evil.example/' } }),
      );
    await expect(fetch_site(`${HOST}/~meno/`, { fetch: redirect })).rejects.toBeInstanceOf(
      RepoError,
    );
  });

  it('veľký súbor nahradí prázdnym zástupcom, aby odkaz nebol rozbitý', async () => {
    const big = new Uint8Array(5 * 1024 * 1024);
    const files = await fetch_site(`${HOST}/~meno/`, {
      fetch: fake_web({ '/~meno/': '<video src="v.mp4"></video>', '/~meno/v.mp4': big }),
    });
    expect(files.get('v.mp4')?.length).toBe(0);
  });

  it('dodrží limit počtu súborov', async () => {
    const links = Array.from({ length: 30 }, (_, i) => `<a href="s${String(i)}.html">x</a>`).join(
      '',
    );
    const pages: Record<string, string> = { '/~meno/': links };
    for (let i = 0; i < 30; i++) pages[`/~meno/s${String(i)}.html`] = 'x';
    const files = await fetch_site(`${HOST}/~meno/`, { fetch: fake_web(pages), max_files: 10 });
    expect(files.size).toBeLessThanOrEqual(10);
  });
});

const LISTING = `<html><body>
<h3>BcD - 4 študentov</h3>
<button class="collapsible"><h2>BD1905 - 2 študenti</h2></button>
<div class="posts">
 <article><a href="/../../~viktorakulenko" class="image"><img src="x.png" alt=""></a>
  <h3>Tenisky</h3><p>Tvorca webu: <strong>Viktor Akulenko</strong></p>
  <ul class="actions"><li><a href="/../../~viktorakulenko/doc/dokumentacia.pdf" class="button">Dokumentácia</a></li></ul></article>
 <!-- <article><a href="/../../~adam" class="image"></a><h3>Zrušený</h3><strong>Adam</strong></article> -->
 <article><a href="/../../~matvei" class="image"></a><h3>Rock</h3><strong>Matvei  Baklykov</strong></article>
 <article><a href="https://evil.example/~x" class="image"></a><h3>Cudzí</h3><strong>X</strong></article>
</div>
<button class="collapsible"><h2>Prázdna</h2></button><div class="posts"></div>
</body></html>`;

describe('parse_studenti', () => {
  it('vyberie skupiny a weby, zakomentované a cudzie vynechá', () => {
    const result = parse_studenti(LISTING, `${HOST}/~testuser/it/2026-2027.html`);
    expect(result.skupiny).toEqual([
      {
        nazov: 'BD1905 - 2 študenti',
        studenti: [
          {
            meno: 'Viktor Akulenko',
            nazov: 'Tenisky',
            url: `${HOST}/~viktorakulenko/`,
            dokumentacia: `${HOST}/~viktorakulenko/doc/dokumentacia.pdf`,
          },
          { meno: 'Matvei Baklykov', nazov: 'Rock', url: `${HOST}/~matvei/` },
        ],
      },
    ]);
  });

  it('load_studenti drží výsledok v pamäti', async () => {
    clear_studenti_cache();
    let calls = 0;
    const counting: typeof fetch = () => {
      calls++;
      return Promise.resolve(new Response(LISTING));
    };
    await load_studenti('https://bcstudent.fpvucm.sk/~testuser/it/2026-2027.html', counting);
    await load_studenti('https://bcstudent.fpvucm.sk/~testuser/it/2026-2027.html', counting);
    expect(calls).toBe(1);
    clear_studenti_cache();
  });
});
