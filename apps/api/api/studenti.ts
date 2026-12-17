import { load_studenti } from '@ooko/analyzer';
import { error_response, HttpError, json } from '@ooko/http';
import { protect } from '../lib/auth.ts';

// Zoznam študentských webov na výber (skupiny, mená, adresy). Číta ho zo stránky predmetu,
// výsledok drží hodinu v pamäti.
export const GET = protect(async () => {
  try {
    return json(await load_studenti());
  } catch (err) {
    if (err instanceof HttpError) return error_response(err);
    console.error(err instanceof Error ? err.message : 'zoznam webov zlyhal');
    return error_response(
      new HttpError(502, 'upstream_error', 'Zoznam študentských webov sa nepodarilo načítať.'),
    );
  }
});
