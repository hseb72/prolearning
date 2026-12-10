#!/bin/sh
# Démarrage de Grafana dans le laboratoire.
# Grafana n'applique GF_SECURITY_ADMIN_PASSWORD qu'à la création de sa base :
# si LAB_PASSWORD a changé dans .env depuis, on remet le mot de passe du compte
# administrateur à la valeur de .env avant de lancer le serveur, comme le fait
# ingest-es pour Elasticsearch et Kibana.
if [ -f /var/lib/grafana/grafana.db ] && [ -n "$GF_SECURITY_ADMIN_PASSWORD" ]; then
  printf '%s' "$GF_SECURITY_ADMIN_PASSWORD" \
    | grafana cli --homepath /usr/share/grafana admin reset-admin-password --password-from-stdin >/dev/null 2>&1 \
    && echo "lab: mot de passe du compte ${GF_SECURITY_ADMIN_USER} aligné sur .env" \
    || echo "lab: mot de passe non réaligné (voir ./lab.sh reinitialiser grafana)"
fi
exec /run.sh "$@"
