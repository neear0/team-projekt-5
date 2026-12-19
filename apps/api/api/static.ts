import { analyze_static } from '@ooko/analyzer';
import { StaticRequest } from '@ooko/contracts';
import { post_handler, post_form_handler } from '@ooko/http';
import { protect } from '../lib/auth.ts';
import { load_repo } from '../lib/repo.ts';
import { read_zip_project } from '../lib/zip.ts';

const github_handler = post_handler(
  StaticRequest,
  async ({ repo_url, rubric }) =>
    analyze_static(await load_repo(repo_url), rubric),
);

const zip_handler = post_form_handler(async (form) => {
  const { files, rubric } = await read_zip_project(form);

  return analyze_static(files, rubric);
});

export const POST = protect(async (request: Request) => {
  const content_type = request.headers.get('content-type') ?? '';

  if (content_type.toLowerCase().startsWith('multipart/form-data')) {
    return zip_handler(request);
  }

  return github_handler(request);
});