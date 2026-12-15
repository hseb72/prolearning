-- Avis : la note va de 1 à 5 étoiles (décidé avec le porteur du projet le 15 décembre 2026,
-- tâche PRL-1). Une note de 0 était possible depuis la migration 011 ; les avis existants à
-- 0 passent à 1, la note la plus basse, plutôt que d'être supprimés (le commentaire reste).
UPDATE pl_formation_ratings SET stars = 1 WHERE stars = 0;

ALTER TABLE pl_formation_ratings DROP CONSTRAINT pl_formation_ratings_stars_check;
ALTER TABLE pl_formation_ratings
  ADD CONSTRAINT pl_formation_ratings_stars_check CHECK (stars BETWEEN 1 AND 5);
