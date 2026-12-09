/**
 * Typographie française à l'affichage : une espace insécable remplace l'espace qui suit
 * « et celle qui précède », :, ;, ! et ?, pour que la ponctuation ne se retrouve jamais
 * seule en début ou en fin de ligne.
 *
 * Les textes (formations importées, fiches, libellés) gardent leurs espaces ordinaires :
 * le format d'échange n'est pas modifié et l'export reste identique à l'octet près. La
 * correction se fait sur les nœuds de texte de la page, hors code (pre, code, kbd, samp)
 * et hors champs de saisie, si bien qu'un bloc de code copié reste intact.
 */

const NBSP = ' ';

/** Espaces ordinaires (et retours à la ligne du markdown) à rendre insécables. */
const AFTER_OPENING = /«[ \t\r\n]+/g;
const BEFORE_CLOSING = /[ \t\r\n]+([»:;!?])/g;
const NEEDS_FIX = /«[ \t\r\n]|[ \t\r\n][»:;!?]/;

/** Le texte avec ses espaces typographiques rendues insécables. */
export function frenchSpacing(text: string): string {
  if (!NEEDS_FIX.test(text)) return text;
  return text.replace(AFTER_OPENING, `«${NBSP}`).replace(BEFORE_CLOSING, `${NBSP}$1`);
}

/** Éléments dont le texte doit rester tel quel. */
const UNTOUCHED = 'pre, code, kbd, samp, textarea, script, style, [contenteditable]';

function fixTextNode(node: Text): void {
  const value = node.nodeValue;
  if (!value) return;
  const fixed = frenchSpacing(value);
  if (fixed === value) return;
  if (node.parentElement?.closest(UNTOUCHED)) return;
  node.nodeValue = fixed;
}

function fixTree(root: Node): void {
  if (root.nodeType === Node.TEXT_NODE) {
    fixTextNode(root as Text);
    return;
  }
  if (root.nodeType !== Node.ELEMENT_NODE && root.nodeType !== Node.DOCUMENT_FRAGMENT_NODE) {
    return;
  }
  const walker = root.ownerDocument!.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) fixTextNode(node as Text);
}

/**
 * Corrige le texte déjà affiché sous `root`, puis tout texte ajouté ou modifié ensuite
 * (rendu d'Angular, markdown des formations). Idempotent : la correction d'un nœud ne
 * déclenche qu'un second passage sans effet. Renvoie la fonction qui arrête l'observation.
 */
export function installFrenchSpacing(root: HTMLElement): () => void {
  fixTree(root);
  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      if (mutation.type === 'characterData') fixTextNode(mutation.target as Text);
      else mutation.addedNodes.forEach(fixTree);
    }
  });
  observer.observe(root, { subtree: true, childList: true, characterData: true });
  return () => observer.disconnect();
}
