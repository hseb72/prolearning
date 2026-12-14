import { enhanceGlossary, hideGlossaryTip } from './glossary-tip';
import { createMarkdown } from './markdown';

describe('bulle de définition du glossaire', () => {
  const glossary = [
    { terme: 'NAT', definition: 'Traduction d’adresses, **pas** une protection <ni un pare-feu>.' },
    { terme: 'DMZ', definition: 'Zone exposée.' },
  ];
  let root: HTMLElement;

  beforeEach(() => {
    root = document.createElement('div');
    root.innerHTML = createMarkdown(glossary).block(
      'C’est la [[NAT]] ; voir la [[DMZ]] et [[inconnu]].',
    );
    document.body.append(root);
  });

  afterEach(() => {
    hideGlossaryTip();
    root.remove();
  });

  const term = (name: string) =>
    Array.from(root.querySelectorAll<HTMLButtonElement>('button.glossaire')).find(
      (b) => b.textContent === name,
    )!;
  const tip = () => document.getElementById('glossary-tip');

  it('fait de chaque terme connu un bouton, sans infobulle native', () => {
    enhanceGlossary(root, glossary);
    expect(root.querySelectorAll('button.glossaire')).toHaveLength(2);
    expect(root.querySelector('abbr')).toBeNull();
    expect(term('NAT').getAttribute('title')).toBeNull();
    expect(term('NAT').getAttribute('aria-expanded')).toBe('false');
    expect(root.textContent).toContain('inconnu');
  });

  it('ouvre la bulle au clic, juste après le terme, avec la définition rendue', () => {
    enhanceGlossary(root, glossary);
    const nat = term('NAT');
    nat.click();
    const el = tip()!;
    expect(el.hidden).toBe(false);
    expect(nat.nextElementSibling).toBe(el);
    expect(nat.getAttribute('aria-expanded')).toBe('true');
    expect(nat.getAttribute('aria-describedby')).toBe('glossary-tip-definition');
    expect(el.querySelector('strong')?.textContent).toBe('pas');
    // Le markdown de la définition est assaini : pas de HTML brut.
    expect(el.querySelector('ni')).toBeNull();
    expect(el.textContent).toContain('Traduction d’adresses');
    // Un second clic la ferme.
    nat.click();
    expect(tip()).toBeNull();
    expect(nat.getAttribute('aria-expanded')).toBe('false');
  });

  it('s’ouvre au focus et se ferme avec Échap', () => {
    enhanceGlossary(root, glossary);
    const dmz = term('DMZ');
    dmz.focus();
    expect(tip()?.textContent).toContain('Zone exposée.');
    expect(dmz.getAttribute('aria-expanded')).toBe('false');
    dmz.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(tip()).toBeNull();
  });

  it('propose « Tout le glossaire » seulement si un panneau est sur la page', () => {
    const opened: string[] = [];
    let available = false;
    enhanceGlossary(root, glossary, {
      available: () => available,
      open: (t) => opened.push(t),
    });
    term('NAT').click();
    expect(tip()?.querySelector('.btn')).toBeNull();
    hideGlossaryTip();

    available = true;
    term('NAT').click();
    const more = tip()!.querySelector<HTMLButtonElement>('.btn')!;
    expect(more.textContent).toBe('Tout le glossaire');
    more.click();
    expect(opened).toEqual(['NAT']);
    expect(tip()).toBeNull();
    expect(document.activeElement).toBe(term('NAT'));
  });
});
