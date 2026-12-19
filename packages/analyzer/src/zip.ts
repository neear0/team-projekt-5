import * as yauzl from 'yauzl';

import {
    MAX_ARCHIVE_BYTES,
    MAX_UNPACKED_BYTES,
    MAX_FILES,
    RepoError,
    type RepoFiles,
} from './repo.ts';

function open_zip(archive: Uint8Array): Promise<yauzl.ZipFile> {
    return new Promise((resolve, reject) => {
        yauzl.fromBuffer(
            Buffer.from(archive),
            {
                lazyEntries: true,
                autoClose: false,
                validateEntrySizes: true,
                strictFileNames: false,
            },
            (error, zip) => {
                if (error || !zip) {
                    reject(error ?? new Error('ZIP sa nepodarilo otvoriť.'));
                    return;
                }

                resolve(zip);
            },
        );
    });
}

function is_safe_path(path: string): boolean {
    const parts = path.split('/');

    return (
        path.length > 0 &&
        !path.startsWith('/') &&
        !path.includes('\\') &&
        !path.includes('\0') &&
        !/^[a-zA-Z]:/.test(path) &&
        !parts.includes('..') &&
        !parts.includes('.') &&
        !parts.includes('.git') &&
        !parts.includes('')
    );
}

function read_zip_entry(
    zip: yauzl.ZipFile,
    entry: yauzl.Entry,
): Promise<Uint8Array> {
    return new Promise((resolve, reject) => {
        zip.openReadStream(entry, (error, stream) => {
            if (error || !stream) {
                reject(error ?? new Error('Súbor sa nepodarilo prečítať.'));
                return;
            }

            const chunks: Buffer[] = [];
            let size = 0;

            stream.on('data', (chunk: Buffer) => {
                size += chunk.length;

                if (
                    size > entry.uncompressedSize ||
                    size > MAX_UNPACKED_BYTES
                ) {
                    stream.destroy(
                        new RepoError(
                            'payload_too_large',
                            'Rozbalený súbor je príliš veľký.',
                        ),
                    );
                    return;
                }

                chunks.push(chunk);
            });

            stream.on('error', reject);

            stream.on('end', () => {
                resolve(Buffer.concat(chunks));
            });
        });
    });
}

function strip_root_directory(files: RepoFiles): RepoFiles {
  const paths = [...files.keys()];
  const root = paths[0]?.split('/')[0];

  if (!root) return files;

  const prefix = `${root}/`;

  if (!paths.every((path) => path.startsWith(prefix))) {
    return files;
  }

  const result: RepoFiles = new Map();

  for (const [path, data] of files) {
    result.set(path.slice(prefix.length), data);
  }

  return result;
}

export async function load_zip(
    archive: Uint8Array,
): Promise<RepoFiles> {
    if (archive.length > MAX_ARCHIVE_BYTES) {
        throw new RepoError(
            'payload_too_large',
            'ZIP archív je príliš veľký.',
        );
    }

    let zip: yauzl.ZipFile | undefined;

    const files: RepoFiles = new Map();

    let total = 0;
    let file_count = 0;
    let actual_total = 0;

    try {
        const opened_zip = await open_zip(archive);
        zip = opened_zip;

        await new Promise<void>((resolve, reject) => {
            opened_zip.on('error', reject);
            opened_zip.on('end', resolve);

            opened_zip.on('entry', (entry: yauzl.Entry) => {
                if (entry.fileName.endsWith('/')) {
                    opened_zip.readEntry();
                    return;
                }

                if (!is_safe_path(entry.fileName)) {
                    opened_zip.readEntry();
                    return;
                }

                file_count++;
                total += entry.uncompressedSize;

                if (
                    file_count > MAX_FILES ||
                    total > MAX_UNPACKED_BYTES
                ) {
                    reject(
                        new RepoError(
                            'payload_too_large',
                            'ZIP archív má priveľa súborov alebo je príliš veľký.',
                        ),
                    );
                    return;
                }

                if (files.has(entry.fileName)) {
                    reject(
                        new RepoError(
                            'invalid_archive',
                            'ZIP archív obsahuje duplicitné cesty k súborom.',
                        ),
                    );
                    return;
                }

                read_zip_entry(opened_zip, entry)
                    .then((data) => {
                        actual_total += data.length;

                        if (actual_total > MAX_UNPACKED_BYTES) {
                            throw new RepoError(
                                'payload_too_large',
                                'Rozbalený ZIP archív je príliš veľký.',
                            );
                        }

                        files.set(entry.fileName, data);

                        opened_zip.readEntry();
                    })
                    .catch(reject);
            });

            opened_zip.readEntry();
        });

        if (files.size === 0) {
            throw new RepoError(
                'not_found',
                'ZIP archív neobsahuje žiadne súbory.',
            );
        }

        return strip_root_directory(files);
    } catch (error) {
        if (error instanceof RepoError) {
            throw error;
        }

        throw new RepoError(
            'invalid_archive',
            'ZIP archív je poškodený alebo neplatný.',
        );
    } finally {
        zip?.close();
    }
}