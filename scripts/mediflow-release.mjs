import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

const tag = process.argv[2];
if (!/^v\d+\.\d+\.\d+$/.test(tag ?? ''))
  throw new Error('Uso: node scripts/mediflow-release.mjs v<maggiore>.<minore>.<patch>');

let release;
try {
  release = JSON.parse(
    execFileSync(
      'gh',
      ['release', 'view', tag, '--repo', 'Wulfgardr/mediflow', '--json', 'tagName,isDraft,isPrerelease,url,publishedAt'],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] },
    ),
  );
} catch (error) {
  throw new Error(`La release ${tag} non risulta su GitHub: il sito resta sulla candidata.\n${error.stderr ?? error.message}`);
}
if (release.tagName !== tag || release.isDraft || release.isPrerelease || !release.publishedAt)
  throw new Error(`La release ${tag} non è pubblicata (bozza, pre-release o senza data): ${JSON.stringify(release)}`);

const stato = {
  stage: 'published',
  published: tag.slice(1),
  upcoming: null,
  releaseUrl: release.url,
};
writeFileSync(
  new URL('../src/data/mediflow-stato.mjs', import.meta.url),
  `export const statoMediflow = ${JSON.stringify(stato, null, 2).replace(/"(\w+)":/g, '$1:').replaceAll('"', "'")};\n`,
);
console.log(`MediFlow ${stato.published} pubblicata il ${release.publishedAt}: ${release.url}`);
