#!/usr/bin/env bash
# Prépare le stockage des fichiers des formations sur le MinIO MUTUALISÉ du socle :
# un seau `prolearning`, une politique limitée à ce seau et un utilisateur qui la
# porte. À lancer UNE fois, par l'administrateur du socle, avec le client `mc` et un
# alias qui a les droits d'administration de MinIO :
#
#   mc alias set socle https://<minio> <utilisateur racine> <mot de passe>
#   MC_ALIAS=socle ./deploy/minio-setup.sh
#
# Le script crée ensuite (ou met à jour) le Secret de l'API avec les quatre clés S3_*
# par create-secrets.sh : la clé secrète ne s'affiche nulle part. Puis :
#   kubectl -n api-prolearning rollout restart deploy/api
#
# L'API range les fichiers par espace (`production/`, `demo/`, `evaluation/`) et par
# empreinte SHA-256. Pas de provisionnement par le chart (désactivé pour prolearning,
# comme les bases) ni d'identifiants dynamiques (pas de moteur Vault pour MinIO).
# Idempotent : relancé, il garde le seau, réécrit la politique et, sans S3_SECRET_KEY,
# reprend la clé du Secret existant.
set -euo pipefail

: "${MC_ALIAS:?MC_ALIAS requis (alias mc administrateur du MinIO du socle)}"
BUCKET=${BUCKET:-prolearning}
USER_NAME=${USER_NAME:-prolearning}
POLICY=${POLICY:-prolearning-files}
NS=api-prolearning
NAME=prolearning-api-secrets
here="$(cd "$(dirname "$0")" && pwd)"

existing="$(kubectl -n "$NS" get secret "$NAME" -o 'jsonpath={.data.S3_SECRET_KEY}' 2>/dev/null | base64 -d 2>/dev/null || true)"
S3_SECRET_KEY="${S3_SECRET_KEY:-${existing:-$(openssl rand -base64 48 | tr -d '\n/+=' | cut -c1-40)}}"

mc mb --ignore-existing "$MC_ALIAS/$BUCKET"
# Pas d'accès anonyme : les fichiers passent par l'API, qui vérifie l'espace et le rôle.
mc anonymous set none "$MC_ALIAS/$BUCKET"

policy_file="$(mktemp)"
trap 'rm -f "$policy_file"' EXIT
cat > "$policy_file" <<JSON
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["s3:GetBucketLocation", "s3:ListBucket"],
      "Resource": ["arn:aws:s3:::$BUCKET"]
    },
    {
      "Effect": "Allow",
      "Action": ["s3:GetObject", "s3:PutObject", "s3:DeleteObject"],
      "Resource": ["arn:aws:s3:::$BUCKET/*"]
    }
  ]
}
JSON
mc admin policy create "$MC_ALIAS" "$POLICY" "$policy_file"

# `user add` sur un utilisateur existant change sa clé secrète.
mc admin user add "$MC_ALIAS" "$USER_NAME" "$S3_SECRET_KEY" >/dev/null
mc admin policy attach "$MC_ALIAS" "$POLICY" --user "$USER_NAME" 2>/dev/null ||
  echo "ℹ Politique $POLICY déjà attachée à $USER_NAME."
echo "✓ Seau $BUCKET, politique $POLICY et utilisateur $USER_NAME prêts."

S3_ACCESS_KEY="$USER_NAME" S3_SECRET_KEY="$S3_SECRET_KEY" S3_BUCKET="$BUCKET" \
  "$here/create-secrets.sh"
