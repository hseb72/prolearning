"""Petites fonctions pour écrire la formation sans JSON à la main.

Le markdown s'écrit dans des chaînes r\"\"\"…\"\"\" : retours à la ligne, guillemets
et accents graves s'y tapent tels quels. md() retire l'indentation commune.
"""

import os
import textwrap

LAB = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "lab")
ASSETS = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "assets")


def md(text):
    return textwrap.dedent(text).strip("\n")


# ---- blocs de leçon ---------------------------------------------------------
def texte(markdown):
    return {"type": "texte", "markdown": md(markdown)}


def encadre(variante, markdown, titre=None):
    bloc = {"type": "encadre", "variante": variante}
    if titre:
        bloc["titre"] = titre
    bloc["markdown"] = md(markdown)
    return bloc


def approfondir(titre, markdown, refs=None):
    bloc = {"type": "approfondir", "titre": titre, "markdown": md(markdown)}
    if refs:
        bloc["references"] = list(refs)
    return bloc


def image(nom, alt, legende=None):
    """Capture d'écran de `assets/` (produite par captures/annoter.py)."""
    if not os.path.exists(os.path.join(ASSETS, nom + ".webp")):
        raise FileNotFoundError(f"assets/{nom}.webp absent : lancez captures/annoter.py")
    bloc = {"type": "image", "fichier": f"assets/{nom}.webp", "alt": md(alt)}
    if legende:
        bloc["legende"] = md(legende)
    return bloc


def references(*ids):
    return {"type": "references", "ids": list(ids)}


# ---- activités --------------------------------------------------------------
def diapo(nom, titre, alt, explication):
    """Une diapositive d'un guide en images : capture annotée et commentaire."""
    if not os.path.exists(os.path.join(ASSETS, nom + ".webp")):
        raise FileNotFoundError(f"assets/{nom}.webp absent : lancez captures/annoter.py")
    return {"image": f"assets/{nom}.webp", "alt": md(alt), "titre": titre, "explication": md(explication)}


def diaporama(id_, titre, duree, diapos, obligatoire=None):
    act = {"id": id_, "type": "diaporama", "titre": titre}
    if obligatoire is not None:
        act["obligatoire"] = obligatoire
    act["dureeEstimeeMinutes"] = duree
    act["diapos"] = diapos
    return act


def lecon(id_, titre, duree, blocs, obligatoire=None):
    act = {"id": id_, "type": "lecon", "titre": titre}
    if obligatoire is not None:
        act["obligatoire"] = obligatoire
    act["dureeEstimeeMinutes"] = duree
    act["blocs"] = blocs
    return act


def question(id_, enonce, options, explication, indice=None, refs=None):
    """options : liste de (texte, juste). Choix unique si une seule est juste."""
    letters = "abcdefgh"
    opts = [{"id": letters[i], "texte": t} for i, (t, _) in enumerate(options)]
    good = [letters[i] for i, (_, ok) in enumerate(options) if ok]
    q = {"id": id_, "type": "choix_unique" if len(good) == 1 else "choix_multiple", "enonce": md(enonce), "options": opts, "bonnes": good, "explication": md(explication)}
    if indice:
        q["indice"] = indice
    if refs:
        q["references"] = list(refs)
    return q


def vrai_faux(id_, enonce, vrai, explication, refs=None):
    q = {
        "id": id_,
        "type": "vrai_faux",
        "enonce": md(enonce),
        "options": [{"id": "vrai", "texte": "Vrai"}, {"id": "faux", "texte": "Faux"}],
        "bonnes": ["vrai" if vrai else "faux"],
        "explication": md(explication),
    }
    if refs:
        q["references"] = list(refs)
    return q


def quiz(id_, titre, duree, questions, seuil=None, tirage=None):
    act = {"id": id_, "type": "quiz", "titre": titre, "dureeEstimeeMinutes": duree}
    if seuil is not None:
        act["seuil"] = seuil
    if tirage is not None:
        act["tirage"] = tirage
    act["questions"] = questions
    return act


def ordre(id_, titre, duree, consigne, elements, explication):
    return {
        "id": id_,
        "type": "ordre",
        "titre": titre,
        "dureeEstimeeMinutes": duree,
        "consigne": md(consigne),
        "elements": [{"id": f"e{i + 1}", "texte": t} for i, t in enumerate(elements)],
        "explication": md(explication),
    }


def association(id_, titre, duree, consigne, paires, explication):
    return {
        "id": id_,
        "type": "association",
        "titre": titre,
        "dureeEstimeeMinutes": duree,
        "consigne": md(consigne),
        "paires": [{"id": f"p{i + 1}", "gauche": g, "droite": d} for i, (g, d) in enumerate(paires)],
        "explication": md(explication),
    }


def fiches(id_, titre, duree, cartes):
    return {"id": id_, "type": "fiches", "titre": titre, "dureeEstimeeMinutes": duree, "cartes": [{"recto": r, "verso": md(v)} for r, v in cartes]}


def choix(texte_, points, retour, suivant):
    return {"texte": texte_, "points": points, "retour": md(retour), "suivant": suivant}


def scenario(id_, titre, duree, contexte, debut, noeuds, paliers):
    return {
        "id": id_,
        "type": "scenario",
        "titre": titre,
        "dureeEstimeeMinutes": duree,
        "contexte": md(contexte),
        "debut": debut,
        "noeuds": {k: {"texte": md(t), "choix": c} for k, (t, c) in noeuds.items()},
        "paliers": [{"minPoints": p, "etoiles": e, "message": m} for p, e, m in paliers],
    }


def etape(titre, markdown, resultat=None):
    e = {"titre": titre, "markdown": md(markdown)}
    if resultat:
        e["resultat"] = md(resultat)
    return e


def fichier_lab(chemin, langage, description, nom=None):
    """Un fichier du laboratoire, lu dans lab/ ; nom = chemin dans l'archive."""
    with open(os.path.join(LAB, chemin), encoding="utf-8") as f:
        contenu = f.read()
    return {"nom": nom or chemin, "langage": langage, "description": description, "contenu": contenu}


def fichier(nom, langage, description, contenu):
    return {"nom": nom, "langage": langage, "description": description, "contenu": md(contenu) + "\n"}


def pratique(id_, titre, duree, objectif, etapes, verification, environnement=None, fichiers=None, solution=None, nettoyage=None, refs=None):
    act = {"id": id_, "type": "pratique", "titre": titre, "dureeEstimeeMinutes": duree, "objectif": md(objectif)}
    if environnement:
        act["environnement"] = md(environnement)
    if fichiers:
        act["fichiers"] = fichiers
    act["etapes"] = etapes
    act["verification"] = [{"id": f"v{i + 1}", "texte": t} for i, t in enumerate(verification)]
    if solution:
        act["solution"] = solution
    if nettoyage:
        act["nettoyage"] = md(nettoyage)
    if refs:
        act["references"] = list(refs)
    return act


def module(id_, titre, resume, objectifs, activites):
    return {
        "id": id_,
        "titre": titre,
        "resume": md(resume),
        "objectifs": objectifs,
        "dureeEstimeeMinutes": sum(a.get("dureeEstimeeMinutes", 0) for a in activites),
        "activites": activites,
    }


def solution(titre, markdown, refs=None):
    """Bloc replié d'un TP : même structure qu'« approfondir », sans type."""
    bloc = {"titre": titre, "markdown": md(markdown)}
    if refs:
        bloc["references"] = list(refs)
    return bloc
