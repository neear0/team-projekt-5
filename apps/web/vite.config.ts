import { sveltekit } from '@sveltejs/kit/vite';
import { defaultClientConditions, defaultServerConditions, defineConfig } from 'vite';

const API_URL = 'http://localhost:3000';
const API_DOWN =
  'API na porte 3000 nebeží. Spusti v koreni repozitára `pnpm dev` (API aj UI naraz), ' +
  'alebo v ďalšom termináli `pnpm --filter @ooko/api dev`.';

// Balíky z packages/ sa čítajú zo zdrojákov (podmienka "ooko-source"), bez buildu po každej zmene.
// SvelteKit stránky renderuje aj na serveri (SSR), preto treba podmienku "ooko-source" pridať
// aj do ssr.resolve.conditions, nestačí len resolve.conditions pre klienta.
// API zatiaľ nemá CORS, preto proxy na lokálny server z `pnpm --filter @ooko/api dev`.
export default defineConfig({
  plugins: [sveltekit()],
  resolve: { conditions: ['ooko-source', ...defaultClientConditions] },
  ssr: { resolve: { conditions: ['ooko-source', ...defaultServerConditions] } },
  server: {
    proxy: {
      '/api': {
        target: API_URL,
        configure(proxy) {
          let warned = false;
          // Keď API nebeží: jasná rada v termináli (raz) a chyba v tvare, ktorý UI ukáže.
          proxy.on('error', (err, _req, res) => {
            if (!('code' in err) || err.code !== 'ECONNREFUSED') return;
            if (!warned) {
              warned = true;
              console.warn(`\n[ooko] ${API_DOWN}\n`);
            }
            if ('writeHead' in res && !res.headersSent) {
              res
                .writeHead(502, { 'content-type': 'application/json' })
                .end(JSON.stringify({ error: { code: 'upstream_error', message: API_DOWN } }));
            }
          });
        },
      },
    },
  },
});
