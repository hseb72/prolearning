/**
 * Avis et signalements sur les parcours en ligne (1er décembre 2026). Types partagés par le
 * front et l'API.
 */

/** Note de 1 à 5 étoiles (décidé avec le porteur du projet le 15 décembre 2026). */
export const MIN_STARS = 1;
export const MAX_STARS = 5;
export const MAX_FEEDBACK_TEXT = 2000;
/** Nombre d'avis à partir duquel la moyenne d'un parcours est montrée aux apprenants. */
export const MIN_RATINGS_SHOWN = 5;
/** Signalements qu'une personne peut envoyer par jour, tous parcours confondus. */
export const MAX_REPORTS_PER_DAY = 20;

/** Avis d'une personne sur un parcours (le sien). */
export interface MyRating {
  etoiles: number;
  commentaire: string;
  version: string;
  misAJourLe: string;
}

/** Ce que l'apprenant voit de son avis : peut-il noter, et son avis s'il en a un. */
export interface MyRatingResponse {
  peutNoter: boolean;
  avis: MyRating | null;
}

/** Moyenne et nombre d'avis d'un parcours. */
export interface RatingSummary {
  formationId: string;
  formationTitre: string;
  nombre: number;
  /** Moyenne arrondie au dixième ; null sans avis. */
  moyenne: number | null;
  /** Nombre d'avis par note : indice 0 pour 1 étoile (MIN_STARS), jusqu'à 5 étoiles. */
  repartition: number[];
  dernierAvisLe: string | null;
}

/** Un avis tel que l'équipe formation le lit : sans le nom de son auteur. */
export interface RatingEntry {
  etoiles: number;
  commentaire: string;
  version: string;
  le: string;
}

export interface RatingDetail extends RatingSummary {
  avis: RatingEntry[];
}

export const REPORT_CATEGORIES = [
  'inaccessible',
  'erreur',
  'lien_mort',
  'affichage',
  'autre',
] as const;
export type ReportCategory = (typeof REPORT_CATEGORIES)[number];

export const REPORT_STATUSES = ['nouveau', 'en_cours', 'corrige', 'rejete'] as const;
export type ReportStatus = (typeof REPORT_STATUSES)[number];

/** Contexte technique joint au signalement, relevé par le navigateur. */
export interface ReportContext {
  navigateur?: string;
  ecran?: string;
  theme?: string;
}

/** Signalement envoyé par un apprenant. */
export interface NewReport {
  module?: string;
  activite?: string;
  categorie: ReportCategory;
  description: string;
  contexte?: ReportContext;
}

/** Un signalement, vu par son auteur ou par l'équipe formation. */
export interface ReportView {
  id: number;
  formationId: string;
  formationTitre: string;
  version: string;
  moduleId: string | null;
  moduleTitre: string;
  activiteId: string | null;
  activiteTitre: string;
  categorie: ReportCategory;
  description: string;
  statut: ReportStatus;
  reponse: string;
  creeLe: string;
  misAJourLe: string;
  /** Équipe formation seulement : auteur (« Compte supprimé » s'il a disparu) et contexte. */
  auteur?: string;
  contexte?: ReportContext;
  traitePar?: string | null;
}

/** Signalements par statut, pour les pastilles de filtre de l'administration. */
export type ReportCounts = Record<ReportStatus, number>;
