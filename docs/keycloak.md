# Connexion par le Keycloak de Soredi

La plateforme se connecte au Keycloak de Soredi en OIDC, flux « authorization code »
avec PKCE, client confidentiel. Keycloak ne fait que prouver l'identité de la personne
(`sub`, e-mail, nom). Les rôles et les rattachements aux managers sont gérés dans
l'application (page « Comptes et rôles »).

## Client à déclarer dans Keycloak

Royaume `soredi` sur `https://sso.crealcs.com`.

| Réglage                         | Valeur                                                                      |
| ------------------------------- | --------------------------------------------------------------------------- |
| Client ID                       | `pro-learning` (valeur de `OIDC_CLIENT_ID` dans `deploy/values.yaml`)       |
| Client authentication           | activé (client confidentiel)                                                |
| Authentication flow             | _Standard flow_ seulement (pas d'_implicit_, pas de _direct access grants_) |
| PKCE                            | méthode `S256` (_Advanced → Proof Key for Code Exchange_)                   |
| Valid redirect URIs             | `https://prolearning.crealcs.com/api/auth/callback`                         |
| Valid post logout redirect URIs | `https://prolearning.crealcs.com/connexion`                                 |
| Web origins                     | `https://prolearning.crealcs.com`                                           |
| Portées                         | `openid`, `email`, `profile` (portées par défaut)                           |

Chaque compte doit avoir une adresse e-mail : sans elle, la connexion est refusée.

## Configuration de l'API

| Variable                 | Valeur                                                                        |
| ------------------------ | ----------------------------------------------------------------------------- |
| `OIDC_ISSUER`            | `https://sso.crealcs.com/realms/soredi`                                       |
| `OIDC_CLIENT_ID`         | `pro-learning`                                                                |
| `OIDC_CLIENT_SECRET`     | le secret du client — **dans le Secret Kubernetes de l'API, jamais dans Git** |
| `APP_URL`                | `https://prolearning.crealcs.com`                                             |
| `BOOTSTRAP_ADMIN_EMAILS` | e-mails des premiers administrateurs, séparés par des virgules                |

Les administrateurs d'amorçage reçoivent le rôle d'administrateur à leur connexion ; ils
attribuent ensuite les autres rôles depuis l'application. La connexion de développement
(`AUTH_DEV_LOGIN`) est refusée au démarrage quand `NODE_ENV=production`.

## Parcours

1. « Se connecter avec le compte Soredi » → `GET /api/auth/login` : l'API enregistre
   l'état, le vérificateur PKCE et le nonce (10 minutes), puis redirige vers Keycloak.
2. Keycloak renvoie vers `/api/auth/callback` (relayé par le front, même origine). L'API
   vérifie l'état (usage unique), échange le code, valide le jeton d'identité et le nonce.
3. Le compte est retrouvé par `sub`, ou à défaut par e-mail, ou créé avec le rôle
   collaborateur (voir « Inscription autonome » pour les conditions). Une session est ouverte : cookie `pl_session` `HttpOnly`, `Secure`,
   `SameSite=Lax` ; seule l'empreinte SHA-256 du jeton est stockée.
4. La déconnexion ferme la session de l'application puis celle de Keycloak.

## Changement du mot de passe

Le mot de passe appartient au compte Soredi : l'application ne le voit jamais. « Mes
données personnelles » propose « Changer mon mot de passe » à une personne connectée par
Keycloak (pas aux comptes de développement ni aux comptes fictifs de la démonstration).

1. Le lien mène à `GET /api/auth/mot-de-passe`, qui démarre une connexion comme au § Parcours
   avec, en plus, `kc_action=UPDATE_PASSWORD` (« application initiated action » de Keycloak).
2. Keycloak affiche son formulaire de changement de mot de passe, puis revient sur
   `/api/auth/callback` avec `kc_action_status` (`success`, `cancelled` ou `error`).
3. La session en cours de la même personne est gardée (espace et compte joué compris) ;
   elle revient sur `/mes-donnees?motdepasse=modifie|inchange|erreur`, où un message le dit.

Côté Keycloak : rien à déclarer pour le client. L'action requise « Update Password » doit
rester activée dans le realm (c'est le cas par défaut). Si le realm délègue les mots de
passe à un annuaire en lecture seule ou à un fournisseur externe, Keycloak ne pourra pas
les changer : il faudra renvoyer vers l'outil de cet annuaire.

## Inscription autonome (3 décembre 2026)

Une personne de Soredi peut créer elle-même son compte, sans passer par un administrateur.
Keycloak reste seul juge de l'identité : il crée le compte, vérifie l'adresse et le mot de
passe ; l'application n'ouvre l'accès qu'à une adresse vérifiée du bon domaine.

Parcours :

1. Sur la page de connexion, « Créer mon compte » mène à `GET /api/auth/inscription`, qui
   démarre une connexion avec `prompt=create` : Keycloak affiche directement son formulaire
   d'inscription.
2. Keycloak crée le compte et envoie le lien de confirmation de l'adresse. Tant qu'elle
   n'est pas confirmée, il ne laisse pas finir la connexion (« Verify email »).
3. Au retour, l'application crée un compte **collaborateur** : accès immédiat au catalogue
   et aux parcours en ligne, et la personne arrive sur « Mon parcours en ligne ». Pour
   demander une session en direct, il faut encore qu'un administrateur la rattache à son
   manager (Comptes et rôles, ou import CSV).

Règles côté application (`server/src/users.ts`, `upsertSsoUser`) :

| Cas                                                                                | Résultat                                                                                           |
| ---------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Compte déjà relié à cette identité Keycloak (`sub`)                                | Accès, comme avant. Une nouvelle adresse non vérifiée ne remplace pas l'adresse enregistrée.       |
| Adresse non vérifiée (`email_verified` absent ou faux) et pas de compte relié      | Refus (`?erreur=adresse-non-verifiee`) : ni création, ni rattachement à un compte créé à l'avance. |
| Compte créé à l'avance (administrateur, import CSV) avec la même adresse, vérifiée | Rattachement, rôle et manager conservés.                                                           |
| Nouvelle adresse vérifiée d'un domaine de `ALLOWED_EMAIL_DOMAINS`                  | Création d'un compte collaborateur.                                                                |
| Nouvelle adresse vérifiée d'un autre domaine                                       | Refus (`?erreur=domaine-refuse`), sauf pour les administrateurs d'amorçage.                        |

Les droits d'administrateur d'amorçage ne s'appliquent qu'à une adresse vérifiée.
`ALLOWED_EMAIL_DOMAINS` (dans `deploy/values.yaml`) vaut `soredi-group.com` ; vide, tout
domaine est accepté.

### Réglages du realm `soredi` (administrateur Keycloak)

Le realm est partagé par d'autres applications : ces réglages valent pour toutes.

| Où                                                           | Réglage                                                                                                                                                                                              |
| ------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| _Realm settings → Login_                                     | **User registration** activé ; **Verify email** activé ; **Email as username** conseillé ; **Login with email** activé.                                                                              |
| _Realm settings → Email_                                     | Serveur SMTP et adresse d'expédition : sans eux, le lien de confirmation ne part pas. Bouton _Test connection_.                                                                                      |
| _Realm settings → User profile → attribut `email`_           | Validateur **pattern** `^[^@\s]+@soredi-group\.com$`, message « Seules les adresses @soredi-group.com sont acceptées. » : le formulaire refuse les autres domaines avant même la création du compte. |
| _Authentication → Policies → Password policy_                | La politique de mot de passe du realm (longueur, etc.) s'applique aux comptes créés ainsi.                                                                                                           |
| _Realm settings → Security defenses → Brute force detection_ | Conseillé, maintenant que la page d'inscription est publique.                                                                                                                                        |

Le filtre de domaine est donc tenu deux fois : par Keycloak (formulaire) et par
l'application (`ALLOWED_EMAIL_DOMAINS`), pour qu'une erreur de réglage d'un côté ne
suffise pas à ouvrir l'accès.

Vérifier après réglage : « Créer mon compte » ouvre le formulaire Keycloak ; une adresse
d'un autre domaine y est refusée ; le lien de confirmation arrive ; après confirmation, la
personne arrive connectée sur « Mon parcours en ligne ».
