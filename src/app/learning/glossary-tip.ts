import type { GlossaryEntry } from '@shared/learning';
import { LABELS } from '../labels';
import { createMarkdown } from './markdown';

/**
 * Bulle de définition des termes du glossaire (`[[terme]]`, § 9 du format).
 *
 * Le rendu du markdown produit `<abbr class="glossaire">` ; une fois le HTML posé (et nettoyé
 * par Angular, qui ne laisse passer ni bouton ni écouteur), chaque terme devient ici un vrai
 * bouton. Une seule bulle pour toute la page, placée dans le DOM juste après le terme actif :
 * au clavier, Tab passe du terme au bouton « Tout le glossaire » de la bulle.
 *
 * - Souris : la bulle s'ouvre au survol, après un court délai, et reste ouverte tant que la
 *   souris est sur le terme ou sur la bulle (WCAG 1.4.13).
 * - Clavier : elle s'ouvre au focus ; Entrée l'épingle, Échap la ferme.
 * - Toucher : un appui l'ouvre et l'épingle ; un appui ailleurs la ferme.
 *
 * La définition est rendue avec le même markdown que le reste (DOMPurify, liste fermée de
 * balises), sans glossaire : pas de bulle dans la bulle.
 */

const SHOW_DELAY = 250;
const HIDE_DELAY = 300;
const MARGIN = 8;
const TIP_ID = 'glossary-tip';
const DEF_ID = 'glossary-tip-definition';

/** Le glossaire complet, s'il peut s'ouvrir sur la page (panneau présent). */
export interface GlossaryMore {
  available(): boolean;
  open(terme: string): void;
}

interface Term {
  terme: string;
  definition: string;
  more: GlossaryMore | null;
}

const terms = new WeakMap<HTMLButtonElement, Term>();
const plain = createMarkdown();

let tip: HTMLDivElement | null = null;
let active: HTMLButtonElement | null = null;
let pinned = false;
let showTimer: ReturnType<typeof setTimeout> | undefined;
let hideTimer: ReturnType<typeof setTimeout> | undefined;

const key = (text: string) => text.replace(/[  ]/g, ' ').trim().toLocaleLowerCase('fr');

/**
 * Transforme les termes du glossaire rendus dans `root` en boutons qui ouvrent leur bulle.
 * `more`, s'il est donné et disponible, ouvre le glossaire complet sur le terme (bouton de
 * la bulle).
 */
export function enhanceGlossary(
  root: HTMLElement,
  glossary: readonly GlossaryEntry[],
  more: GlossaryMore | null = null,
): void {
  if (!glossary.length) return;
  const definitions = new Map(glossary.map((g) => [key(g.terme), g]));
  for (const abbr of Array.from(root.querySelectorAll<HTMLElement>('abbr.glossaire'))) {
    const entry = definitions.get(key(abbr.textContent ?? ''));
    if (!entry) continue;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'glossaire';
    button.textContent = abbr.textContent;
    button.setAttribute('aria-expanded', 'false');
    terms.set(button, { terme: entry.terme, definition: entry.definition, more });
    button.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse') return;
      clearTimeout(hideTimer);
      if (active === button) return;
      clearTimeout(showTimer);
      showTimer = setTimeout(() => show(button, false), SHOW_DELAY);
    });
    button.addEventListener('pointerleave', (e) => {
      if (e.pointerType !== 'mouse') return;
      clearTimeout(showTimer);
      scheduleHide();
    });
    button.addEventListener('focus', () => {
      if (active !== button) show(button, false);
    });
    button.addEventListener('blur', (e) => {
      const to = e.relatedTarget as Node | null;
      if (to && tip?.contains(to)) return;
      if (active === button) hide();
    });
    // Toucher, clic ou Entrée : épingle la bulle ; une seconde fois, la ferme.
    button.addEventListener('click', () => {
      if (active === button && pinned) hide();
      else show(button, true);
    });
    button.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && active === button) {
        e.preventDefault();
        hide();
      }
    });
    abbr.replaceWith(button);
  }
}

function tipElement(): HTMLDivElement {
  if (tip) return tip;
  const el = document.createElement('div');
  el.id = TIP_ID;
  el.className = 'glossary-tip';
  el.hidden = true;
  el.addEventListener('pointerenter', () => clearTimeout(hideTimer));
  el.addEventListener('pointerleave', (e) => {
    if (e.pointerType === 'mouse') scheduleHide();
  });
  el.addEventListener('focusout', (e) => {
    const to = e.relatedTarget as Node | null;
    if (to && (el.contains(to) || to === active)) return;
    hide();
  });
  el.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    e.preventDefault();
    const button = active;
    hide();
    button?.focus();
  });
  document.addEventListener('pointerdown', (e) => {
    const target = e.target as Node;
    if (active && !el.contains(target) && target !== active) hide();
  });
  const reposition = () => {
    if (active) place();
  };
  window.addEventListener('scroll', reposition, { capture: true, passive: true });
  window.addEventListener('resize', reposition, { passive: true });
  tip = el;
  return el;
}

function show(button: HTMLButtonElement, pin: boolean): void {
  clearTimeout(showTimer);
  clearTimeout(hideTimer);
  const term = terms.get(button);
  if (!term || !button.isConnected) return;
  const el = tipElement();
  if (active !== button) {
    if (active) release(active);
    const labels = LABELS.learning;
    el.replaceChildren();
    const title = document.createElement('p');
    title.className = 'glossary-tip-term';
    title.textContent = term.terme;
    const definition = document.createElement('div');
    definition.id = DEF_ID;
    definition.className = 'prose';
    // Markdown déjà assaini par DOMPurify (liste fermée des balises du rendu).
    definition.innerHTML = plain.block(term.definition);
    el.append(title, definition);
    if (term.more?.available()) {
      const more = document.createElement('button');
      more.type = 'button';
      more.className = 'btn ghost small';
      more.textContent = labels.glossaryAll;
      const panel = term.more;
      more.addEventListener('click', () => {
        // Le terme reprend le focus : le panneau le lui rendra en se fermant.
        button.focus();
        hide();
        panel.open(term.terme);
      });
      el.append(more);
    }
    el.setAttribute('aria-label', labels.glossaryTip(term.terme));
    el.setAttribute('role', 'group');
    button.after(el);
    button.setAttribute('aria-describedby', DEF_ID);
    button.setAttribute('aria-controls', TIP_ID);
    active = button;
  }
  pinned = pinned || pin;
  button.setAttribute('aria-expanded', String(pinned));
  el.hidden = false;
  place();
}

function place(): void {
  if (!tip || !active) return;
  if (!active.isConnected) {
    hide();
    return;
  }
  const r = active.getBoundingClientRect();
  const width = tip.offsetWidth;
  const height = tip.offsetHeight;
  const below = window.innerHeight - r.bottom - MARGIN >= height || r.top < height + MARGIN;
  const top = below ? r.bottom + 6 : r.top - height - 6;
  const left = Math.max(MARGIN, Math.min(r.left, window.innerWidth - width - MARGIN));
  tip.style.top = `${Math.round(top)}px`;
  tip.style.left = `${Math.round(left)}px`;
  tip.classList.toggle('above', !below);
}

function scheduleHide(): void {
  clearTimeout(hideTimer);
  if (pinned) return;
  hideTimer = setTimeout(hide, HIDE_DELAY);
}

function release(button: HTMLButtonElement): void {
  button.setAttribute('aria-expanded', 'false');
  button.removeAttribute('aria-describedby');
  button.removeAttribute('aria-controls');
}

/** Ferme la bulle ouverte, s'il y en a une. */
export function hideGlossaryTip(): void {
  hide();
}

function hide(): void {
  clearTimeout(showTimer);
  clearTimeout(hideTimer);
  if (active) release(active);
  active = null;
  pinned = false;
  if (tip) {
    tip.hidden = true;
    tip.remove();
  }
}
