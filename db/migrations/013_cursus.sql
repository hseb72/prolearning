-- Cursus (10 décembre 2026) : plusieurs formations indépendantes qui forment ensemble un
-- parcours cohérent, tenu par l'équipe formation. Les étapes et leurs prérequis (graphe sans
-- boucle, contrôlé par l'API, cf. shared/cursus.ts) sont gardés ensemble, en JSON :
-- [{ "formation", "titre", "resume", "prerequis": [...] }]. Une étape peut citer une
-- formation pas encore publiée dans l'espace. La progression n'est pas stockée : elle se
-- déduit des parcours terminés.
CREATE TABLE pl_cursus (
  id          varchar(64)  PRIMARY KEY,
  title       text         NOT NULL CHECK (char_length(title) BETWEEN 1 AND 200),
  summary     text         NOT NULL DEFAULT '' CHECK (char_length(summary) <= 2000),
  audience    text         NOT NULL DEFAULT '' CHECK (char_length(audience) <= 2000),
  published   boolean      NOT NULL DEFAULT false,
  steps       jsonb        NOT NULL CHECK (jsonb_typeof(steps) = 'array'),
  created_at  timestamptz  NOT NULL DEFAULT now(),
  updated_at  timestamptz  NOT NULL DEFAULT now()
);
