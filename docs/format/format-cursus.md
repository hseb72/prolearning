# Fichier de cursus 3S - Pro Learning (`.cursus.json`), version 1.0

Un cursus enchaîne plusieurs parcours en ligne en un graphe de prérequis conseillés. C'est une donnée **de la plateforme**, propre à chaque espace : le format d'échange des formations (`format-formation-3s.md`) ne change pas. Ce fichier sert à déplacer un cursus d'un espace à l'autre (démonstration → production, par exemple) ou à le préparer hors de l'interface.

## Exemple

```json
{
  "format": "3s-cursus",
  "formatVersion": "1.0",
  "id": "cybersecurite",
  "titre": "Cybersécurité : du socle à la réponse aux incidents",
  "resume": "Dix formations courtes…",
  "public": "Équipes techniques et référents sécurité.",
  "etapes": [
    {
      "formation": "cyber-fondamentaux",
      "titre": "Fondamentaux de la cybersécurité",
      "resume": "Le vocabulaire et les réflexes communs.",
      "prerequis": []
    },
    {
      "formation": "cyber-reseaux",
      "titre": "Réseaux et protocoles, vus par la sécurité",
      "prerequis": ["cyber-fondamentaux"]
    }
  ]
}
```

Fichier complet : `fixtures/cursus/cybersecurite.cursus.json`, chargé par la démonstration.

## Champs

| Champ | Obligatoire | Règle |
|---|---|---|
| `format` | oui | `"3s-cursus"` |
| `formatVersion` | oui | `"1.0"` ; aucune autre version n'est lue |
| `id` | oui | lettres minuscules, chiffres et tirets, 64 caractères au plus ; c'est la clé du cursus dans l'espace |
| `titre` | oui | 1 à 200 caractères |
| `resume`, `public` | non | 2 000 caractères au plus chacun, vides par défaut |
| `etapes` | oui | 1 à 40 formations |
| `etapes[].formation` | oui | identifiant (`formation.id`) du parcours en ligne, même règle que `id` |
| `etapes[].titre` | oui | titre prévu, affiché tant que la formation n'est pas publiée dans l'espace |
| `etapes[].resume` | non | 2 000 caractères au plus |
| `etapes[].prerequis` | non | identifiants d'autres étapes du même cursus |

Tout champ inconnu est refusé. L'état publié ou brouillon n'est **pas** dans le fichier : il appartient à l'espace.

## Règles

Les mêmes que dans l'interface (`shared/cursus.ts`) :

- une formation ne figure qu'une fois ; un prérequis n'est cité qu'une fois par étape ;
- les prérequis sont **internes au cursus** et tous requis (ET seulement) ;
- **pas de boucle** : le rapport donne le chemin de la boucle ;
- une étape peut nommer une formation pas encore publiée dans l'espace : elle s'affiche « Bientôt disponible » (l'import le signale, sans bloquer).

Le fichier pèse 1 Mo au plus.

## Import et export

- **Export** : Administration › Cursus, « Exporter » sur chaque ligne (`GET /api/cursus/:id/export`, équipe formation).
- **Import** : Administration › Cursus, « Importer un cursus » (`POST /api/cursus/import`, équipe formation), en deux temps : vérification avec un rapport (erreurs avec le chemin du champ, cursus nouveau ou remplacé, formations à venir), puis application sur confirmation. Rien n'est enregistré tant qu'une erreur subsiste.
- Un **nouveau** cursus arrive en brouillon ; un cursus **existant** (même `id`) est remplacé et garde son état publié ou brouillon.
- L'import est journalisé (`cursus.import`) dans l'espace actif.
