import { frenchSpacing, installFrenchSpacing } from './typography';

const NBSP = ' ';
const flush = () => new Promise((resolve) => setTimeout(resolve));

describe('typographie française', () => {
  it('rend insécables les espaces autour des guillemets et avant : ; ! ?', () => {
    expect(frenchSpacing('Le mot « jeton » : quoi ? Oui ! Non ; peut-être')).toBe(
      `Le mot «${NBSP}jeton${NBSP}»${NBSP}: quoi${NBSP}? Oui${NBSP}! Non${NBSP}; peut-être`,
    );
  });

  it('remplace aussi un retour à la ligne du markdown, et laisse le reste', () => {
    expect(frenchSpacing('«\nmot\n»')).toBe(`«${NBSP}mot${NBSP}»`);
    expect(frenchSpacing('https://exemple.fr a:b')).toBe('https://exemple.fr a:b');
    expect(frenchSpacing(`déjà «${NBSP}bon${NBSP}»`)).toBe(`déjà «${NBSP}bon${NBSP}»`);
  });

  it('corrige la page affichée puis modifiée, jamais le code', async () => {
    const root = document.createElement('div');
    root.innerHTML = '<p>Un « mot »</p><pre><code>echo « brut »</code></pre><code>a ?</code>';
    document.body.append(root);
    const stop = installFrenchSpacing(root);
    try {
      expect(root.querySelector('p')!.textContent).toBe(`Un «${NBSP}mot${NBSP}»`);
      expect(root.querySelector('pre')!.textContent).toBe('echo « brut »');
      expect(root.querySelector(':scope > code')!.textContent).toBe('a ?');

      const added = document.createElement('span');
      added.textContent = 'Ajouté « ici »';
      root.append(added);
      root.querySelector('p')!.firstChild!.nodeValue = 'Changé : oui';
      await flush();
      expect(added.textContent).toBe(`Ajouté «${NBSP}ici${NBSP}»`);
      expect(root.querySelector('p')!.textContent).toBe(`Changé${NBSP}: oui`);
    } finally {
      stop();
      root.remove();
    }
  });
});
