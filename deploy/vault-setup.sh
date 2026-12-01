#!/usr/bin/env bash
# Configure Vault pour que l'API reçoive des identifiants PostgreSQL DYNAMIQUES, un par
# base (production, démonstration, évaluation), au lieu des mots de passe statiques de
# `prolearning-api-secrets`. À lancer UNE fois, par l'administrateur du socle :
#
#   VAULT_ADDR=… VAULT_TOKEN=<jeton d'administration> ./deploy/vault-setup.sh
#
# Prérequis côté socle (homelab-platform, issue #48) :
#   - moteur `database` monté, avec la connexion `postgres` vers postgres-rw ; son
#     utilisateur doit pouvoir créer des rôles ET accorder les trois rôles ci-dessous
#     (superutilisateur, ou membre de ces rôles WITH ADMIN OPTION) ;
#   - la connexion autorise ces trois rôles Vault (`allowed_roles`) ;
#   - authentification `kubernetes` activée.
#
# Principe : chaque utilisateur dynamique hérite du rôle PROPRIÉTAIRE de sa base
# (`IN ROLE`) et le prend à la connexion (`SET role`). Les tables créées par les
# migrations restent donc à `prolearning`, `prolearning-demo` ou `prolearning-eval`,
# et la révocation par défaut de Vault (DROP ROLE) ne laisse aucun objet orphelin.
#
# Ensuite : activer `shared.vault` dans values.yaml (deploy/README.md, « Identifiants
# dynamiques Vault »), vérifier /api/health, puis passer les rôles statiques en NOLOGIN.
# Le script est idempotent : le relancer réécrit la même configuration.
set -euo pipefail

: "${VAULT_ADDR:?VAULT_ADDR requis}"
: "${VAULT_TOKEN:?VAULT_TOKEN requis}"

CONNECTION=${CONNECTION:-postgres}
TTL=${TTL:-1h}
MAX_TTL=${MAX_TTL:-24h}
API_NS=api-prolearning
API_SA=prolearning-api   # compte de service rendu par le chart (shared.vault.serviceAccountName)
AUTH_ROLE=prolearning    # rôle d'authentification Kubernetes (shared.vault.role)

# rôle Vault = rôle PostgreSQL propriétaire ; base
SPACES=(
  "prolearning prolearning"
  "prolearning-demo prolearning_demo"
  "prolearning-eval prolearning_eval"
)

policy=""
for entry in "${SPACES[@]}"; do
  read -r role db <<<"$entry"
  vault write "database/roles/$role" \
    db_name="$CONNECTION" default_ttl="$TTL" max_ttl="$MAX_TTL" \
    creation_statements="CREATE ROLE \"{{name}}\" WITH LOGIN PASSWORD '{{password}}' VALID UNTIL '{{expiration}}' IN ROLE \"$role\"; ALTER ROLE \"{{name}}\" SET role = '$role';"
  policy+="path \"database/creds/$role\" { capabilities = [\"read\"] }"$'\n'
  echo "Rôle Vault database/roles/$role → base $db"
done

printf '%s' "$policy" | vault policy write prolearning-api -
vault write "auth/kubernetes/role/$AUTH_ROLE" \
  bound_service_account_names="$API_SA" \
  bound_service_account_namespaces="$API_NS" \
  policies=prolearning-api ttl="$TTL"

echo "Politique prolearning-api et rôle auth/kubernetes/role/$AUTH_ROLE en place."
echo "Vérifier : vault read database/creds/prolearning-demo"
