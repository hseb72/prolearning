#!/usr/bin/env python3
"""Construit `../reporting-monitoring-kibana-grafana.formation.zip`.

Le contenu est écrit en Python (`contenu/`), le markdown dans des chaînes brutes ;
les fichiers des travaux pratiques sont lus dans `lab/`, le laboratoire lui-même,
testé tel quel avec Docker. Lancer depuis n'importe où :

    python3 fixtures/formations/reporting-monitoring-kibana-grafana/build.py

L'archive (§ 1 du format) contient `formation.json` et les captures d'écran annotées
de `assets/` (WebP), produites par `captures/` sur le laboratoire en marche et
gardées telles quelles dans le dépôt. Elle est reproductible à l'octet près :
entrées triées, dates fixes.

Python 3.10 ou plus, sans dépendance. Le script refuse d'écrire l'archive si une
référence citée n'existe pas, si une référence n'est citée nulle part, si un
terme balisé [[…]] manque au glossaire, ou si une image de `assets/` n'est pas
utilisée (ou l'inverse).
"""

import json
import os
import re
import sys
import zipfile

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "contenu"))

from meta import REFERENCES, glossaire  # noqa: E402
from m1 import M1  # noqa: E402
from m2 import M2  # noqa: E402
from m3 import M3  # noqa: E402
from m4 import M4  # noqa: E402
from m5 import M5  # noqa: E402
from m6 import M6  # noqa: E402

OUTPUT = os.path.join(os.path.dirname(HERE), "reporting-monitoring-kibana-grafana.formation.zip")
ASSETS = os.path.join(HERE, "assets")

MODULES = [M1, M2, M3, M4, M5, M6]

FORMATION = {
    "format": "3s-formation",
    "formatVersion": "1.1",
    "id": "reporting-monitoring-kibana-grafana",
    "version": "1.1.0",
    "langue": "fr",
    "titre": "Reporting et monitoring avec Kibana et Grafana",
    "sousTitre": "Parcours autonome de niveau avancé, avec un laboratoire Docker local",
    "theme": "Cloud et DevOps",
    "resume": (
        "Superviser, analyser et rendre compte de l'activité d'une plateforme avec **Kibana** et **Grafana**, sur un même jeu de données. "
        "Un laboratoire Docker Compose, installé sur votre poste, simule une plateforme transactionnelle de quatre services et rejoue six incidents : "
        "erreurs, latence, saturation, refus métier, indisponibilité, dégradation du niveau de service. "
        "Recherche, visualisations, tableaux de bord, alertes et configuration as code, avec des corrigés vérifiables par vous-même."
    ),
    "public": "Équipes d'exploitation, d'astreinte et de support de niveau avancé, qui supervisent des applications en production",
    "prerequis": (
        "Utiliser un terminal et lancer des conteneurs avec Docker ; connaître les codes de statut HTTP ; "
        "disposer d'un poste avec Docker Desktop ou Docker Engine, 8 Go de mémoire alloués à Docker (12 recommandés) et 15 Go de disque libre"
    ),
    "objectifs": [
        "Choisir les bons indicateurs (RED, USE, SLO et budget d'erreurs) pour superviser un service et en rendre compte",
        "Rechercher et analyser journaux et événements dans Kibana avec KQL et ES|QL",
        "Interroger Prometheus et Loki dans Grafana avec PromQL et LogQL",
        "Construire dans chaque outil un tableau de bord lisible, destiné à un public précis",
        "Mettre en place des alertes actionnables et les tester sur des incidents rejoués",
        "Exporter, versionner et recharger tableaux de bord et configuration (configuration as code)",
        "Comparer Kibana et Grafana sur les mêmes données et choisir l'outil adapté à chaque besoin",
    ],
    "dureeEstimeeMinutes": 0,  # calculée plus bas
    "niveau": "avance",
    "motsCles": ["Kibana", "Grafana", "Elasticsearch", "Prometheus", "Loki", "Alloy", "PromQL", "LogQL", "KQL", "ES|QL", "supervision", "monitoring", "reporting", "SLO", "alertes", "Docker Compose"],
    "auteurs": [{"nom": "3S - Pro Learning", "role": "Conception pédagogique"}],
    "dateRevision": "2026-12-10",
    "prochaineRevision": "2027-06-10",
    "droits": (
        "Elasticsearch, Kibana et Elastic sont des marques d'Elasticsearch B.V. Grafana, Loki et Alloy sont des marques de Raintank, Inc. (Grafana Labs). "
        "Prometheus et OpenTelemetry sont des projets de la Cloud Native Computing Foundation. Docker est une marque de Docker, Inc. "
        "Ce parcours est une formation interne 3S - Pro Learning, rédigée avec ses propres mots à partir des documentations officielles. "
        "La plateforme transactionnelle et ses données sont fictives. Versions du laboratoire, figées le 10 décembre 2026 : "
        "Elasticsearch et Kibana 9.5.7, Grafana 13.4.0, Prometheus 3.16.0, Loki 3.7.11, Alloy 1.22.1. "
        "Les fichiers du laboratoire peuvent être réutilisés librement en interne."
    ),
    "progression": {"deblocage": "libre", "seuilReussite": 0.7},
    "references": REFERENCES,
    "glossaire": glossaire(),
    "modules": MODULES,
}


def walk(node, path=""):
    if isinstance(node, dict):
        for k, v in node.items():
            yield from walk(v, f"{path}.{k}")
    elif isinstance(node, list):
        for i, v in enumerate(node):
            yield from walk(v, f"{path}[{i}]")
    elif isinstance(node, str):
        yield path, node


def check(formation):
    errors = []
    ref_ids = {r["id"] for r in formation["references"]}
    cited = set()
    for path, value in walk(formation["modules"]):
        if path.endswith(("references", "ids")) or re.search(r"\.(references|ids)\[\d+\]$", path):
            cited.add(value)
            if value not in ref_ids:
                errors.append(f"{path} : référence inconnue « {value} »")
    for r in sorted(ref_ids - cited):
        errors.append(f"référence jamais citée : {r}")
    terms = {g["terme"].lower() for g in formation["glossaire"]}
    for path, value in walk(formation["modules"]):
        if ".fichiers[" in path:
            continue
        for term in re.findall(r"\[\[([^\]\n]{1,100})\]\]", value):
            if term.strip().lower() not in terms:
                errors.append(f"{path} : terme absent du glossaire « {term} »")
    for path, value in walk(formation):
        if ".fichiers[" not in path and "\t" in value:
            errors.append(f"{path} : tabulation")
    used = {v for p, v in walk(formation["modules"]) if p.endswith((".fichier", ".image")) and v.startswith("assets/")}
    present = {"assets/" + n for n in os.listdir(ASSETS)} if os.path.isdir(ASSETS) else set()
    for a in sorted(used - present):
        errors.append(f"image absente : {a}")
    for a in sorted(present - used):
        errors.append(f"image jamais utilisée : {a}")
    for path, value in walk(formation["modules"]):
        if path.endswith(".alt") and len(value) > 500:
            errors.append(f"{path} : texte de remplacement de plus de 500 caractères ({len(value)})")
    return errors


def write_zip(formation):
    """Archive déterministe : formation.json compressé, images stockées telles quelles."""
    data = (json.dumps(formation, ensure_ascii=False, indent=2) + "\n").encode("utf-8")
    tmp = OUTPUT + ".tmp"
    with zipfile.ZipFile(tmp, "w") as z:
        info = zipfile.ZipInfo("formation.json", date_time=(2026, 12, 10, 0, 0, 0))
        info.compress_type = zipfile.ZIP_DEFLATED
        info.external_attr = 0o644 << 16
        z.writestr(info, data, compresslevel=9)
        for name in sorted(os.listdir(ASSETS)):
            info = zipfile.ZipInfo("assets/" + name, date_time=(2026, 12, 10, 0, 0, 0))
            info.compress_type = zipfile.ZIP_STORED
            info.external_attr = 0o644 << 16
            with open(os.path.join(ASSETS, name), "rb") as f:
                z.writestr(info, f.read())
    os.replace(tmp, OUTPUT)


def main():
    FORMATION["dureeEstimeeMinutes"] = sum(m["dureeEstimeeMinutes"] for m in MODULES)
    errors = check(FORMATION)
    if errors:
        print("\n".join(errors), file=sys.stderr)
        sys.exit(1)
    write_zip(FORMATION)
    n_act = sum(len(m["activites"]) for m in MODULES)
    n_img = len(os.listdir(ASSETS))
    size = os.path.getsize(OUTPUT) // 1024
    print(f"{os.path.relpath(OUTPUT)} : {len(MODULES)} modules, {n_act} activités, {FORMATION['dureeEstimeeMinutes']} minutes, {n_img} images, {size} Ko")
    for m in MODULES:
        print(f"  {m['id']:<28} {m['dureeEstimeeMinutes']:>4} min  {len(m['activites'])} activités")


if __name__ == "__main__":
    main()
