# Déploiement — 3S - Pro Learning sur la plateforme mutualisée

3S - Pro Learning suit le **pattern `shared`** de
[platform-patterns](https://github.com/hseb72/platform-patterns) (chart `app`
**1.0.0**). Il se pose sur le socle décrit dans
[homelab-platform](https://github.com/hseb72/homelab-platform) : ingress-nginx,
Kong, cert-manager, PostgreSQL mutualisé **CloudNativePG**, Keycloak et SealedSecrets.

Modèle réaligné (1.0.0) : le chart POSSÈDE **deux namespaces** et y rend tout —
`ui-prolearning` (front) et `api-prolearning` (API). Plus de `deploy/manifests/` :
le chart rend les deux Ingress et les NetworkPolicies.

## Le chemin d'une requête

```
Internet
   │
   ▼
ingress-nginx (ns ingress) ── TLS cert-manager + WAF
   │
   ├──▶ prolearning.crealcs.com ──────▶ web (nginx, ns ui-prolearning)
   │        pages, retour Keycloak            │
   │                                          └── relaie /api ──┐
   │                                                            ▼
   └──▶ api.prolearning.crealcs.com ──▶ kong-proxy (ns kong)
                                                │  Ingress classe kong
                                                ▼
                                        api (Node.js, ns api-prolearning)
                                          │                  │
                                          ▼                  ▼
                           PostgreSQL CNPG (ns postgres)   Keycloak Soredi
                           postgres-rw :                   sso.crealcs.com
                             prolearning       (production)  realm `soredi`
                             prolearning_demo  (démo)
                             prolearning_eval  (évaluation)
```

Le front appelle l'API en chemin relatif (`/api`), sous la même origine : pas de CORS,
et le cookie de session reste celui du front. Le relais passe par Kong, jamais
directement par l'API.

## Ce qui vient d'où

| Élément                                                                                                                                                                                   | Source                                                                                           |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Deployments / Services `web` et `api`, ConfigMap `api-config`, PDB, les **deux Ingress** (nginx du front, kong de l'API) et les **NetworkPolicies**                                       | chart `app` 1.0.0 de platform-patterns (OCI, **épinglé**), valeurs [`values.yaml`](values.yaml)  |
| Tag des images                                                                                                                                                                            | `deploy/values-image.yaml` sur la branche **`deploy-state`**, écrit par la CI                    |
| Secret `prolearning-api-secrets` (`DB_PASSWORD`, `DEMO_DB_PASSWORD`, `EVAL_DB_PASSWORD`, `DATABASE_URL_PRODUCTION`, `DATABASE_URL_DEMO`, `DATABASE_URL_EVALUATION`, `OIDC_CLIENT_SECRET`) | créé **dans le cluster** par [`create-secrets.sh`](create-secrets.sh), jamais versionné          |
| Bases/rôles `prolearning`, `prolearning-demo`, `prolearning-eval` (CNPG)                                                                                                                  | provisionnés **hors-bande** ; hôte public de l'API amené à kong-proxy par le **socle** (gateway) |
| Client OIDC `pro-learning`                                                                                                                                                                | Keycloak de Soredi, realm `soredi` ([`docs/keycloak.md`](../docs/keycloak.md))                   |
| Seau MinIO `prolearning`, sa politique et son utilisateur ; clés `S3_*` du Secret                                                                                                         | créés **hors-bande** par [`minio-setup.sh`](minio-setup.sh) (administrateur du socle)            |

Le chart pose `platform-patterns.io/postgres-client` sur `api-prolearning` — une
seule étiquette couvre les trois connexions. Les images tournent en non-root
numérique (uid 1000 API, 101 nginx) : le `securityContext` `restricted` du chart
passe sans réglage.

L'API applique elle-même les migrations SQL au démarrage, aux trois bases, sous
verrou PostgreSQL. Au premier démarrage, si la base démo est vide, elle charge le
jeu de démonstration (`fixtures/demo/`). La base d'évaluation n'est jamais
réinitialisée.

> **Provisionnement hors-bande (ce cluster).** Deux raisons : la latence
> d'indexation kube-router fait échouer le Job PreSync (cf. mtgwars), ET le chart
> ne provisionne qu'UNE base là où prolearning en a trois. Les trois rôles + bases
> sont donc créés une fois à la main dans CNPG (runbook de bascule), avec les mots
> de passe DB_PASSWORD / DEMO_DB_PASSWORD / EVAL_DB_PASSWORD du Secret.

## Première installation

**0. Chart publié.** L'Application référence `oci://ghcr.io/hseb72/platform-patterns/app:1.0.0`.

**1. Côté socle (homelab-platform) — trois bases, hors-bande.** Dans le PostgreSQL
CNPG, créer les trois rôles et bases (mots de passe = `*_DB_PASSWORD` du Secret de
l'étape 5) :

| Rôle               | Base                               |
| ------------------ | ---------------------------------- |
| `prolearning`      | `prolearning` (production)         |
| `prolearning-demo` | `prolearning_demo` (démonstration) |
| `prolearning-eval` | `prolearning_eval` (évaluation)    |

L'hôte `api.prolearning.crealcs.com` est déjà amené à kong-proxy par le socle
(`gateway/10-ingress-api-hosts.yaml`).

**2. DNS.** Deux enregistrements vers l'IP publique de l'ingress, **avant** la
demande de certificat (HTTP-01) : `prolearning.crealcs.com` et `api.prolearning.crealcs.com`.

**3. Keycloak.** Client `pro-learning` dans le realm `soredi`
([`docs/keycloak.md`](../docs/keycloak.md)) : confidentiel, _standard flow_, PKCE
`S256`, redirection `https://prolearning.crealcs.com/api/auth/callback`,
déconnexion vers `https://prolearning.crealcs.com/connexion`. L'hôte et les URLs
ne changent pas : rien à refaire côté Keycloak lors de la bascule.

**4. Images.** Le passage de la CI sur `master` publie
`ghcr.io/hseb72/prolearning/{web,api}:<sha>` et écrit ce SHA sur `deploy-state`.
Images GHCR privées tirées via l'auth du **nœud** (`registries.yaml`).

**5. Secret de l'API** (ns `api-prolearning`) :

```bash
OIDC_CLIENT_SECRET='…' ./deploy/create-secrets.sh
```

Les trois `*_DB_PASSWORD` sont tirés au hasard la première fois puis conservés (ou
passés en ligne de commande pour reprendre des valeurs existantes). Relancé sans
`OIDC_CLIENT_SECRET`, le script conserve celui en place.

**6. Argo CD :**

```bash
kubectl apply -f deploy/argocd/project.yaml
kubectl apply -f deploy/argocd/application.yaml
kubectl -n argocd get application prolearning -w
```

**7. Premier administrateur.** Se connecter avec un compte de `BOOTSTRAP_ADMIN_EMAILS`
(dans `values.yaml`) : il reçoit le rôle d'administrateur et attribue ensuite les
autres rôles depuis « Comptes et rôles ».

**8. Stockage des fichiers (MinIO).** Nécessaire aux archives `.formation.zip`
(images, PDF). Depuis le poste où `kubectl` pilote le cluster, rien à installer :

```bash
./deploy/minio-setup.sh
kubectl -n api-prolearning rollout restart deploy/api
```

Le client `mc` utilisé est celui de l'image du serveur MinIO, exécuté dans son pod
(`kubectl exec`) ; MinIO ne publie plus son client en téléchargement. Le compte
administrateur est lu dans le Secret `minio/platform-minio`. Le script crée le seau `prolearning` (sans accès anonyme), la politique
`prolearning-files` limitée à ce seau et l'utilisateur `prolearning`, puis ajoute
`S3_ENDPOINT`, `S3_BUCKET`, `S3_ACCESS_KEY` et `S3_SECRET_KEY` au Secret par
`create-secrets.sh`. Le chart pose `platform-patterns.io/minio-client` sur
`api-prolearning` (`shared.clients.minio`). Au démarrage, l'API journalise
« Stockage des fichiers : S3 … » ; sans ces clés, elle démarre quand même, refuse
les archives et le dit dans ses journaux.

L'API range chaque fichier sous `<espace>/<empreinte SHA-256>` (`production/`,
`demo/`, `evaluation/`). La purge quotidienne efface ce qu'aucune base ne référence
plus depuis 24 heures ; la réinitialisation de la démonstration vide `demo/`.
**Sauvegarde** : le seau fait partie de l'état de l'application, au même titre que
les trois bases ; il doit être copié hors du cluster avec elles
(homelab-platform#48).

## Identifiants dynamiques Vault (prêt côté application, pas encore activé)

Aujourd'hui, les trois adresses de bases sont dans `prolearning-api-secrets`, avec des
mots de passe statiques. L'API sait déjà lire des identifiants **dynamiques** rendus par
l'agent Vault : pour chaque base, la variable `DATABASE_URL_<BASE>_FILE` désigne un
fichier (l'adresse seule, ou une ligne `DATABASE_URL=…`). Le fichier l'emporte sur la
variable ; il est relu toutes les 5 secondes et, quand les identifiants changent, l'API
ouvre de nouvelles connexions et ferme les anciennes une fois rendues, sans redémarrer.

Bascule, une fois les prérequis du socle réunis
([homelab-platform#48](https://github.com/hseb72/homelab-platform/issues/48)) :

1. **Vault** (administrateur du socle) : `VAULT_ADDR=… VAULT_TOKEN=… ./deploy/vault-setup.sh`.
   Trois rôles `database/roles/prolearning{,-demo,-eval}` ; chaque utilisateur
   dynamique hérite du rôle propriétaire de sa base et le prend à la connexion, pour
   que les tables gardent leur propriétaire.
2. **values.yaml** : ajouter, puis promouvoir comme d'habitude.

   ```yaml
   api:
     env:
       DATABASE_URL_PRODUCTION_FILE: /vault/secrets/db
       DATABASE_URL_DEMO_FILE: /vault/secrets/demo
       DATABASE_URL_EVALUATION_FILE: /vault/secrets/eval
   shared:
     clients:
       vault: true
     vault:
       enabled: true
       role: prolearning
       serviceAccountName: prolearning-api
       secretPath: database/creds/prolearning
       injectTemplate: |
         {{- with secret "VAULT_SECRET_PATH" -}}
         DATABASE_URL=postgresql://{{ .Data.username }}:{{ .Data.password }}@PG_HOST:PG_PORT/APP_DB?sslmode=disable
         {{- end -}}
       annotations:
         vault.hashicorp.com/agent-inject-secret-demo: database/creds/prolearning-demo
         vault.hashicorp.com/agent-inject-template-demo: |
           {{- with secret "database/creds/prolearning-demo" -}}
           DATABASE_URL=postgresql://{{ .Data.username }}:{{ .Data.password }}@postgres-rw.postgres.svc.cluster.local:5432/prolearning_demo?sslmode=disable
           {{- end -}}
         vault.hashicorp.com/agent-inject-secret-eval: database/creds/prolearning-eval
         vault.hashicorp.com/agent-inject-template-eval: |
           {{- with secret "database/creds/prolearning-eval" -}}
           DATABASE_URL=postgresql://{{ .Data.username }}:{{ .Data.password }}@postgres-rw.postgres.svc.cluster.local:5432/prolearning_eval?sslmode=disable
           {{- end -}}
   ```

   Les `DATABASE_URL_*` du Secret restent en place : elles servent de repli si l'on
   retire les `_FILE`.

3. **Vérifier** `/api/health` (trois bases `ok`) et, dans PostgreSQL, que les
   connexions `prolearning-*` viennent d'utilisateurs `v-kubernetes-…`.
4. **Fermer les mots de passe statiques** : `ALTER ROLE "prolearning" NOLOGIN;` (et
   `-demo`, `-eval`). Retour arrière : `LOGIN`, puis retirer les `_FILE` de values.yaml.

Un Vault scellé empêche les pods de l'API de démarrer : la procédure de descellement
fait partie de la reprise (RTO).

## Vérifier

```bash
curl -fsS https://prolearning.crealcs.com/healthz              # front
curl -fsS https://prolearning.crealcs.com/api/health           # front → Kong → API → 3 bases
curl -fsS https://api.prolearning.crealcs.com/api/health       # nginx → Kong → API
kubectl -n api-prolearning logs deploy/api | grep -iE 'migration|jeu chargé'
```

`/api/health` répond `{"status":"ok","databases":{"production":"ok","demo":"ok","evaluation":"ok"}}`,
ou 503 en désignant la base injoignable. Depuis la VM, ajouter
`--resolve <hôte>:443:<IP interne>` (hairpin, cf. homelab-platform/gateway/README.md).

L'API doit aussi joindre `https://sso.crealcs.com` (découverte OIDC, échange du
code) ; Keycloak tourne sur le même cluster (ns `sso`), le piège du hairpin peut
s'y appliquer.

## Retour arrière

```bash
git switch deploy-state
git revert <commit de promotion>   # Argo redéploie le SHA précédent
git push origin deploy-state
```
