#!/usr/bin/env bash
# Prépare le stockage des fichiers des formations sur le MinIO MUTUALISÉ du socle :
# un seau `prolearning`, une politique limitée à ce seau et un utilisateur qui la
# porte. À lancer UNE fois, par l'administrateur du socle, depuis un poste où
# kubectl pilote le cluster :
#
#   ./deploy/minio-setup.sh
#   kubectl -n api-prolearning rollout restart deploy/api
#
# Rien à installer : le client `mc` est celui de l'image du serveur MinIO, exécuté
# dans son pod (kubectl exec). Le compte administrateur est lu dans le Secret
# `platform-minio` du namespace `minio` (clés root-user / root-password) et passé à
# mc par une variable d'environnement, jamais par la ligne de commande.
#
# Le script crée ensuite (ou met à jour) le Secret de l'API avec les quatre clés S3_*
# par create-secrets.sh : la clé secrète ne s'affiche nulle part.
#
# L'API range les fichiers par espace (`production/`, `demo/`, `evaluation/`) et par
# empreinte SHA-256. Pas de provisionnement par le chart (désactivé pour prolearning,
# comme les bases) ni d'identifiants dynamiques (pas de moteur Vault pour MinIO).
# Idempotent : relancé, il garde le seau, réécrit la politique et, sans S3_SECRET_KEY,
# reprend la clé du Secret existant.
set -euo pipefail

MINIO_NS=${MINIO_NS:-minio}
MINIO_SECRET=${MINIO_SECRET:-platform-minio}
BUCKET=${BUCKET:-prolearning}
USER_NAME=${USER_NAME:-prolearning}
POLICY=${POLICY:-prolearning-files}
NS=api-prolearning
NAME=prolearning-api-secrets
here="$(cd "$(dirname "$0")" && pwd)"

secret_value() {
  kubectl -n "$1" get secret "$2" -o "jsonpath={.data.$3}" 2>/dev/null | base64 -d 2>/dev/null || true
}

# Encodage « pourcent » : le mot de passe passe dans une URL (MC_HOST_<alias>).
urlencode() {
  local LC_ALL=C s="$1" out="" c i
  for ((i = 0; i < ${#s}; i++)); do
    c="${s:i:1}"
    case "$c" in
      [a-zA-Z0-9._~-]) out+="$c" ;;
      *) printf -v c '%%%02X' "'$c"; out+="$c" ;;
    esac
  done
  printf '%s' "$out"
}

root_user="$(secret_value "$MINIO_NS" "$MINIO_SECRET" root-user)"
root_password="$(secret_value "$MINIO_NS" "$MINIO_SECRET" root-password)"
[[ -n "$root_user" && -n "$root_password" ]] || {
  echo "✗ Compte administrateur introuvable dans le Secret $MINIO_NS/$MINIO_SECRET (root-user, root-password)." >&2
  exit 1
}

pod="${MINIO_POD:-$(kubectl -n "$MINIO_NS" get pods --field-selector=status.phase=Running -o name | grep -m1 minio || true)}"
[[ -n "$pod" ]] || {
  echo "✗ Aucun pod MinIO en marche dans le namespace $MINIO_NS (MINIO_POD=pod/<nom> pour le désigner)." >&2
  exit 1
}
echo "ℹ mc exécuté dans $MINIO_NS/${pod#pod/}."

existing="$(secret_value "$NS" "$NAME" S3_SECRET_KEY)"
S3_SECRET_KEY="${S3_SECRET_KEY:-${existing:-$(openssl rand -hex 20)}}"

# Le script distant lit ses paramètres sur l'entrée standard (une ligne chacun), pour
# qu'aucun secret n'apparaisse dans les arguments d'un processus.
# shellcheck disable=SC2016 # développé par le shell du pod, pas ici
remote='
set -eu
read -r MC_HOST_socle
read -r BUCKET
read -r USER_NAME
read -r POLICY
read -r SECRET_KEY
export MC_HOST_socle MC_CONFIG_DIR=/tmp/.mc-prolearning
mc mb --ignore-existing "socle/$BUCKET"
# Pas d acces anonyme : les fichiers passent par l API, qui verifie espace et role.
mc anonymous set none "socle/$BUCKET"
policy_file=$MC_CONFIG_DIR/policy.json
mkdir -p "$MC_CONFIG_DIR"
trap "rm -rf \"$MC_CONFIG_DIR\"" EXIT
printf "%s\n" "{
  \"Version\": \"2012-10-17\",
  \"Statement\": [
    { \"Effect\": \"Allow\", \"Action\": [\"s3:GetBucketLocation\", \"s3:ListBucket\"],
      \"Resource\": [\"arn:aws:s3:::$BUCKET\"] },
    { \"Effect\": \"Allow\", \"Action\": [\"s3:GetObject\", \"s3:PutObject\", \"s3:DeleteObject\"],
      \"Resource\": [\"arn:aws:s3:::$BUCKET/*\"] }
  ]
}" > "$policy_file"
mc admin policy create socle "$POLICY" "$policy_file"
# `user add` sur un utilisateur existant change sa clé secrète.
mc admin user add socle "$USER_NAME" "$SECRET_KEY" >/dev/null
mc admin policy attach socle "$POLICY" --user "$USER_NAME" >/dev/null 2>&1 ||
  echo "ℹ Politique $POLICY déjà attachée à $USER_NAME."
'

printf '%s\n' \
  "http://$(urlencode "$root_user"):$(urlencode "$root_password")@127.0.0.1:9000" \
  "$BUCKET" "$USER_NAME" "$POLICY" "$S3_SECRET_KEY" |
  kubectl -n "$MINIO_NS" exec -i "$pod" -- sh -c "$remote"
echo "✓ Seau $BUCKET, politique $POLICY et utilisateur $USER_NAME prêts."

S3_ACCESS_KEY="$USER_NAME" S3_SECRET_KEY="$S3_SECRET_KEY" S3_BUCKET="$BUCKET" \
  "$here/create-secrets.sh"
