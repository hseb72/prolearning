import { z } from 'zod';
import {
  CURSUS_FILE_FORMAT,
  CURSUS_FILE_VERSION,
  CURSUS_ID_PATTERN,
  MAX_CURSUS_FILE_BYTES,
  MAX_CURSUS_STEPS,
  MAX_CURSUS_TEXT,
  MAX_CURSUS_TITLE,
  cursusProblems,
  type CursusFile,
} from '../../shared/cursus.js';

const slug = z.string().regex(CURSUS_ID_PATTERN).max(64);

const stepSchema = z.strictObject({
  formation: slug,
  titre: z.string().trim().min(1).max(MAX_CURSUS_TITLE),
  resume: z.string().trim().max(MAX_CURSUS_TEXT).default(''),
  prerequis: z.array(slug).max(MAX_CURSUS_STEPS).default([]),
});

const fileSchema = z.strictObject({
  format: z.literal(CURSUS_FILE_FORMAT),
  formatVersion: z.literal(CURSUS_FILE_VERSION),
  id: slug,
  titre: z.string().trim().min(1).max(MAX_CURSUS_TITLE),
  resume: z.string().trim().max(MAX_CURSUS_TEXT).default(''),
  public: z.string().trim().max(MAX_CURSUS_TEXT).default(''),
  etapes: z.array(stepSchema).min(1).max(MAX_CURSUS_STEPS),
});

/** Chemin d'un champ, au style des rapports d'import des formations (`etapes[2].titre`). */
function fieldPath(path: readonly PropertyKey[]): string {
  return path
    .map((part, i) => (typeof part === 'number' ? `[${part}]` : `${i ? '.' : ''}${String(part)}`))
    .join('');
}

function issueMessage(issue: z.core.$ZodIssue): string {
  const where = issue.path.length ? fieldPath(issue.path) : 'le fichier';
  const field = issue.path.at(-1);
  if (issue.code === 'invalid_value' && field === 'format') {
    return `format : « ${CURSUS_FILE_FORMAT} » attendu ; ce fichier n'est pas un cursus.`;
  }
  if (issue.code === 'invalid_value' && field === 'formatVersion') {
    return `formatVersion : seule la version « ${CURSUS_FILE_VERSION} » est lue.`;
  }
  if (issue.code === 'invalid_type' && issue.input === undefined) {
    return `${where} : champ obligatoire absent.`;
  }
  if (issue.code === 'invalid_type')
    return `${where} : type inattendu (${issue.expected} attendu).`;
  if (issue.code === 'invalid_format') {
    return `${where} : identifiant invalide (lettres minuscules, chiffres et tirets).`;
  }
  if (issue.code === 'too_small' && issue.origin === 'array') {
    return `${where} : au moins ${String(issue.minimum)} élément attendu.`;
  }
  if (issue.code === 'too_small') return `${where} : ne doit pas être vide.`;
  if (issue.code === 'too_big' && issue.origin === 'array') {
    return `${where} : au plus ${String(issue.maximum)} éléments.`;
  }
  if (issue.code === 'too_big') return `${where} : au plus ${String(issue.maximum)} caractères.`;
  if (issue.code === 'unrecognized_keys') {
    return `${where} : champ inconnu ${issue.keys.map((k) => `« ${k} »`).join(', ')}.`;
  }
  return `${where} : valeur invalide.`;
}

/**
 * Lit un fichier de cursus (`.cursus.json`) : structure, puis règles communes (prérequis
 * internes, sans boucle). Renvoie le cursus ou la liste des problèmes, en français.
 */
export function parseCursusFile(
  text: string,
): { file: CursusFile; problemes: [] } | { file: null; problemes: string[] } {
  if (Buffer.byteLength(text, 'utf8') > MAX_CURSUS_FILE_BYTES) {
    return { file: null, problemes: ['Fichier trop volumineux (1 Mo au plus).'] };
  }
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return { file: null, problemes: ["Le fichier n'est pas un JSON valide."] };
  }
  const parsed = fileSchema.safeParse(json);
  if (!parsed.success) {
    return { file: null, problemes: parsed.error.issues.map(issueMessage) };
  }
  const problems = cursusProblems(parsed.data.etapes);
  if (problems.length) return { file: null, problemes: problems };
  return { file: parsed.data as CursusFile, problemes: [] };
}
