-- Avis et signalements sur les parcours en ligne (1er décembre 2026).

-- Avis : 0 à 5 étoiles et un commentaire facultatif, un par personne et par parcours, une
-- fois le parcours terminé ; modifiable. L'équipe formation les lit sans le nom de leur
-- auteur ; `user_id` sert à n'en garder qu'un par personne et à l'export de ses données.
CREATE TABLE pl_formation_ratings (
  user_id            bigint       NOT NULL REFERENCES pl_users (id) ON DELETE CASCADE,
  formation_id       varchar(64)  NOT NULL,
  -- Version notée : l'avis porte sur le contenu suivi à ce moment-là.
  formation_version  varchar(32)  NOT NULL,
  stars              smallint     NOT NULL CHECK (stars BETWEEN 0 AND 5),
  comment            text         NOT NULL DEFAULT '' CHECK (char_length(comment) <= 2000),
  created_at         timestamptz  NOT NULL DEFAULT now(),
  updated_at         timestamptz  NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, formation_id)
);
CREATE INDEX pl_formation_ratings_formation_idx ON pl_formation_ratings (formation_id);

-- Signalements : un problème rencontré dans un parcours (contenu inaccessible, erroné…),
-- traité par l'équipe formation, qui répond à son auteur. Un compte supprimé laisse le
-- signalement, sans auteur.
CREATE TABLE pl_issue_reports (
  id                 bigserial    PRIMARY KEY,
  reporter_id        bigint       REFERENCES pl_users (id) ON DELETE SET NULL,
  formation_id       varchar(64)  NOT NULL,
  formation_version  varchar(32)  NOT NULL,
  formation_title    text         NOT NULL,
  module_id          varchar(64),
  module_title       text         NOT NULL DEFAULT '',
  activite_id        varchar(64),
  activite_title     text         NOT NULL DEFAULT '',
  category           varchar(24)  NOT NULL
    CHECK (category IN ('inaccessible', 'erreur', 'lien_mort', 'affichage', 'autre')),
  description        text         NOT NULL CHECK (char_length(description) BETWEEN 1 AND 2000),
  -- Contexte technique relevé par le navigateur (navigateur, taille d'écran, thème).
  context            jsonb        NOT NULL DEFAULT '{}',
  status             varchar(16)  NOT NULL DEFAULT 'nouveau'
    CHECK (status IN ('nouveau', 'en_cours', 'corrige', 'rejete')),
  response           text         NOT NULL DEFAULT '' CHECK (char_length(response) <= 2000),
  handled_by         bigint       REFERENCES pl_users (id) ON DELETE SET NULL,
  created_at         timestamptz  NOT NULL DEFAULT now(),
  updated_at         timestamptz  NOT NULL DEFAULT now()
);
CREATE INDEX pl_issue_reports_status_idx ON pl_issue_reports (status, created_at DESC);
CREATE INDEX pl_issue_reports_reporter_idx ON pl_issue_reports (reporter_id);
