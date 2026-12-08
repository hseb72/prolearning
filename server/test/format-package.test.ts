import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { cleanSvg, isZip, readPackage } from '../src/format/package.js';
import { makeZip, PNG } from './zip.js';

const FIXTURE = join(
  import.meta.dirname,
  '..',
  '..',
  'fixtures',
  'formations',
  'togaf10-m1.formation.json',
);

const SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="10" height="10"/></svg>';

/** La formation exemple, avec deux images jointes dans sa première leçon. */
function formationWithImages(paths = ['assets/m1/schema.png', 'assets/m1/cycle.svg']): string {
  const f = JSON.parse(readFileSync(FIXTURE, 'utf8'));
  const lesson = f.modules[0].activites.find((a: { type: string }) => a.type === 'lecon');
  for (const path of paths) lesson.blocs.push({ type: 'image', fichier: path, alt: 'Schéma' });
  return JSON.stringify(f, null, 2);
}

/** Chemin de la première leçon, pour retrouver ses blocs dans les rapports. */
function lessonPath(): string {
  const f = JSON.parse(readFileSync(FIXTURE, 'utf8'));
  const index = f.modules[0].activites.findIndex((a: { type: string }) => a.type === 'lecon');
  return `modules[0].activites[${index}]`;
}

describe('archives .formation.zip (§ 1 du format)', () => {
  it('reconnaît une archive à sa signature', () => {
    expect(isZip(makeZip([{ name: 'a.txt', data: 'a' }]))).toBe(true);
    expect(isZip(readFileSync(FIXTURE))).toBe(false);
  });

  it('accepte une archive complète et garde ses fichiers référencés', async () => {
    const zip = makeZip([
      { name: 'formation.json', data: formationWithImages(), deflate: true },
      { name: 'assets/m1/schema.png', data: PNG },
      { name: 'assets/m1/cycle.svg', data: SVG, deflate: true },
    ]);
    const { rapport, paquet } = await readPackage(zip);
    expect(rapport.erreurs).toEqual([]);
    expect(rapport.ok).toBe(true);
    expect(paquet!.kind).toBe('zip');
    expect(paquet!.raw.equals(zip)).toBe(true);
    expect(paquet!.files.map((f) => [f.path, f.contentType])).toEqual([
      ['assets/m1/cycle.svg', 'image/svg+xml'],
      ['assets/m1/schema.png', 'image/png'],
    ]);
    expect(paquet!.files[1]!.data.equals(PNG)).toBe(true);
  });

  it('bloque un fichier référencé mais absent, avec le chemin de l’élément', async () => {
    const zip = makeZip([
      { name: 'formation.json', data: formationWithImages() },
      { name: 'assets/m1/schema.png', data: PNG },
    ]);
    const { rapport } = await readPackage(zip);
    expect(rapport.ok).toBe(false);
    expect(rapport.erreurs).toEqual([
      {
        chemin: expect.stringMatching(
          new RegExp(`^${lessonPath().replace(/[[\]]/g, '\\$&')}\\.blocs\\[\\d+\\]\\.fichier$`),
        ),
        message: 'Fichier « assets/m1/cycle.svg » absent de l’archive.',
      },
    ]);
  });

  it('signale sans bloquer un fichier non référencé ou hors de assets/', async () => {
    const zip = makeZip([
      { name: 'formation.json', data: formationWithImages(['assets/m1/schema.png']) },
      { name: 'assets/m1/schema.png', data: PNG },
      { name: 'assets/m1/oubli.png', data: PNG },
      { name: 'LISEZMOI.txt', data: 'notes' },
      { name: '__MACOSX/._schema.png', data: 'x' },
    ]);
    const { rapport, paquet } = await readPackage(zip);
    expect(rapport.ok).toBe(true);
    expect(rapport.avertissements.map((a) => a.chemin)).toEqual(
      expect.arrayContaining(['assets/m1/oubli.png', 'LISEZMOI.txt']),
    );
    expect(paquet!.files.map((f) => f.path)).toEqual(['assets/m1/schema.png']);
  });

  it('refuse les types, les noms et les chemins non acceptés', async () => {
    const zip = makeZip([
      { name: 'formation.json', data: formationWithImages([]) },
      { name: 'assets/video.mp4', data: 'x' },
      { name: 'assets/Été.png', data: PNG },
      { name: 'assets/../../evasion.png', data: PNG },
    ]);
    const { rapport } = await readPackage(zip);
    expect(rapport.ok).toBe(false);
    expect(rapport.erreurs.map((e) => e.chemin)).toEqual([
      'assets/../../evasion.png',
      'assets/video.mp4',
      'assets/Été.png',
    ]);
  });

  it('exige formation.json à la racine', async () => {
    const zip = makeZip([{ name: 'dossier/formation.json', data: formationWithImages([]) }]);
    const { rapport } = await readPackage(zip);
    expect(rapport.ok).toBe(false);
    expect(rapport.erreurs.at(-1)!.message).toContain('formation.json doit se trouver à la racine');
  });

  it('vérifie que le contenu correspond à l’extension', async () => {
    const zip = makeZip([
      { name: 'formation.json', data: formationWithImages(['assets/m1/schema.png']) },
      { name: 'assets/m1/schema.png', data: '<html>pas une image</html>' },
    ]);
    const { rapport } = await readPackage(zip);
    expect(rapport.ok).toBe(false);
    expect(rapport.erreurs).toEqual([
      {
        chemin: 'assets/m1/schema.png',
        message: 'Le contenu de assets/m1/schema.png ne correspond pas à son extension.',
      },
    ]);
  });

  it('refuse un fichier de plus de 10 Mo une fois décompressé', async () => {
    const zip = makeZip([
      { name: 'formation.json', data: formationWithImages(['assets/m1/schema.png']) },
      {
        name: 'assets/m1/schema.png',
        data: Buffer.concat([PNG, Buffer.alloc(11 * 1024 * 1024)]),
        deflate: true,
      },
    ]);
    expect(zip.length).toBeLessThan(100 * 1024);
    const { rapport } = await readPackage(zip);
    expect(rapport.ok).toBe(false);
    expect(rapport.erreurs[0]!.message).toContain('10 Mo');
  });

  it('signale les fichiers joints d’un simple .formation.json', async () => {
    const { rapport, paquet } = await readPackage(
      Buffer.from(formationWithImages(['assets/m1/schema.png'])),
    );
    expect(rapport.ok).toBe(true);
    expect(paquet!.kind).toBe('json');
    expect(rapport.avertissements.at(-1)!.message).toContain('archive .formation.zip');
  });
});

// Les archives exemples (illustrations comprises) s'importent sans aucun avertissement,
// et leurs SVG n'ont rien à nettoyer.
describe('archives exemples', () => {
  const dir = join(import.meta.dirname, '..', '..', 'fixtures', 'formations');
  it.each(readdirSync(dir).filter((f) => f.endsWith('.formation.zip')))(
    'importe %s sans avertissement',
    async (name) => {
      const { rapport, paquet } = await readPackage(readFileSync(join(dir, name)));
      expect(rapport.erreurs).toEqual([]);
      expect(rapport.avertissements).toEqual([]);
      expect(paquet!.files.length).toBeGreaterThan(0);
      for (const file of paquet!.files.filter((f) => f.contentType === 'image/svg+xml')) {
        expect(cleanSvg(file.data)).toMatchObject({ nettoye: false });
      }
    },
  );
});

describe('nettoyage des SVG', () => {
  it('laisse intact un SVG sans contenu actif', () => {
    const result = cleanSvg(Buffer.from(`<?xml version="1.0"?>${SVG}`));
    expect(result).toEqual({ data: Buffer.from(`<?xml version="1.0"?>${SVG}`), nettoye: false });
  });

  it('retire scripts, gestionnaires, liens et styles externes', () => {
    const dirty = `<!DOCTYPE svg><svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" onload="alert(1)">
      <script>alert(2)</script>
      <foreignObject><div>x</div></foreignObject>
      <style>@import url(https://exemple.com/a.css);</style>
      <a href="https://exemple.com"><text>lien</text></a>
      <image xlink:href="https://exemple.com/pistage.png"/>
      <use href="#forme"/>
      <rect id="forme" fill="url(#degrade)" style="background:url(https://exemple.com/x.png)"/>
    </svg>`;
    const result = cleanSvg(Buffer.from(dirty));
    expect(result).toHaveProperty('nettoye', true);
    const text = (result as { data: Buffer }).data.toString('utf8');
    for (const gone of [
      'script',
      'alert',
      'foreignObject',
      '@import',
      'exemple.com',
      'onload',
      'DOCTYPE',
    ]) {
      expect(text).not.toContain(gone);
    }
    expect(text).toContain('<use href="#forme"/>');
    expect(text).toContain('fill="url(#degrade)"');
    expect(text).toContain('<text>lien</text>');
  });

  it('refuse un SVG mal formé', () => {
    expect(cleanSvg(Buffer.from('<svg><rect></svg>'))).toHaveProperty('erreur');
    expect(cleanSvg(Buffer.from('<html/>'))).toHaveProperty('erreur');
  });
});
