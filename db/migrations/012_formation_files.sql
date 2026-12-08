-- Fichiers joints des formations (archives .formation.zip, § 1 du format).
--
-- Les octets vivent dans le stockage objet (MinIO du socle, cf. server/src/storage.ts),
-- adressés par leur empreinte SHA-256, dans le compartiment de l'espace de CETTE base.
-- Ici : quel chemin de l'archive (`assets/m1/schema.svg`) correspond à quel objet, pour
-- chaque version. Une version remplacée ou retirée emporte ses lignes ; les objets qui ne
-- sont plus référencés sont ramassés par la purge quotidienne.

-- Archive déposée, gardée telle quelle : l'export la restitue octet pour octet. NULL pour
-- une formation déposée en simple .formation.json (`source` suffit alors).
ALTER TABLE pl_formation_versions ADD COLUMN package_sha256 char(64);

CREATE TABLE pl_formation_files (
  formation_id   varchar(64)   NOT NULL,
  version        varchar(32)   NOT NULL,
  path           varchar(512)  NOT NULL,   -- chemin référencé dans la formation : assets/…
  sha256         char(64)      NOT NULL,   -- objet servi (les SVG : version nettoyée)
  content_type   varchar(64)   NOT NULL,
  size_bytes     integer       NOT NULL CHECK (size_bytes >= 0),
  PRIMARY KEY (formation_id, version, path),
  FOREIGN KEY (formation_id, version)
    REFERENCES pl_formation_versions (formation_id, version) ON DELETE CASCADE
);
CREATE INDEX pl_formation_files_sha_idx ON pl_formation_files (sha256);
