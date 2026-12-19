import { Rubric } from '@ooko/contracts';
import { HttpError } from '@ooko/http';
import { load_zip_repo } from './repo.ts';

const MAX_ZIP_BYTES = 4 * 1024 * 1024;

export async function read_zip_project(form: FormData) {
  const archive = form.get('archive');
  const rubric_text = form.get('rubric');

  if (!(archive instanceof File)) {
    throw new HttpError(
      400,
      'bad_request',
      'Chýba ZIP archív projektu.',
    );
  }

  if (archive.size > MAX_ZIP_BYTES) {
    throw new HttpError(
      413,
      'payload_too_large',
      'ZIP archív môže mať maximálne 4 MB.',
    );
  }

  if (typeof rubric_text !== 'string') {
    throw new HttpError(
      400,
      'bad_request',
      'Chýba rubrika.',
    );
  }

  let rubric_data: unknown;

  try {
    rubric_data = JSON.parse(rubric_text);
  } catch {
    throw new HttpError(
      400,
      'bad_request',
      'Neplatný formát rubriky.',
    );
  }

  const rubric = Rubric.safeParse(rubric_data);

  if (!rubric.success) {
    throw new HttpError(
      400,
      'bad_request',
      'Neplatná rubrika.',
    );
  }

  const files = await load_zip_repo(
    new Uint8Array(await archive.arrayBuffer()),
  );

  return {
    files,
    rubric: rubric.data,
  };
}