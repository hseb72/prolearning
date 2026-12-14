import { lecon, texte, encadre, approfondir, refs, q, qm, vf, quiz, fiches } from '../cyber-fondamentaux/h.mjs';

const premieres = lecon('les-premieres-heures', 'Les premières heures : qualifier', 12, [
  texte(`
Vendredi 15 janvier, 4 h 12. À l'entrepôt de Mâcon, l'équipe de nuit de Karim Haddad ne peut plus imprimer les bons de préparation : le logiciel d'entrepôt ne répond plus. Sur l'écran du serveur, un fichier « LISEZ-MOI.txt » annonce que les données ont été chiffrées et volées par un **[[rançongiciel]]**, et donne une adresse pour « négocier ». Karim appelle le numéro d'astreinte de la fiche réflexe, affichée au mur.

### Les premiers gestes

Les premières minutes comptent plus que les suivantes, et les erreurs les plus graves s'y commettent. Les bons réflexes :

1. **Ne pas éteindre** les machines touchées : la mémoire contient des traces précieuses (processus, connexions, parfois la clé de chiffrement). **Les isoler du réseau** à la place : câble débranché, Wi-Fi coupé, isolement par l'EDR.
2. **Prévenir** par téléphone l'astreinte et la RSSI, en suivant la fiche réflexe.
3. **Noter** tout, avec l'heure : c'est le début de la main courante. Photographier les écrans.
4. **Ne pas toucher** : pas de nettoyage, pas d'antivirus lancé dans l'urgence, pas de restauration précipitée, pas de contact avec l'attaquant.

### Qualifier l'incident

Qualifier, c'est répondre vite à quelques questions, même avec des réponses partielles, et les mettre à jour à mesure que l'enquête avance :

- **Quoi** : quel type d'attaque (rançongiciel, vol de données, compte compromis, fraude) ?
- **Où** : quelles machines, quels comptes, quels sites, quelles applications ? Le périmètre est-il en train de s'étendre ?
- **Depuis quand** : l'attaque est-elle en cours ? Depuis combien de temps l'attaquant est-il là ? (Un chiffrement est presque toujours la **fin** d'une intrusion commencée des jours ou des semaines plus tôt.)
- **Quel impact** : sur l'activité (les camions partent-ils ?), sur les données (personnelles, de clients, financières ?), sur les obligations (CNIL, NIS 2, contrats) ?
- **Quelle confiance** : qu'est-ce qui est établi, qu'est-ce qui est supposé ?

### Mesurer la gravité

Une échelle simple, fixée à l'avance, évite les débats à 4 heures du matin :

| Niveau | Exemple | Qui est prévenu |
|---|---|---|
| **1. Faible** | Un poste infecté, isolé, sans donnée sensible | Astreinte, traitement normal |
| **2. Significatif** | Un compte d'administration compromis, un serveur touché | RSSI, responsable de l'incident |
| **3. Grave** | Plusieurs serveurs touchés, données personnelles en cause, activité perturbée | Direction ; cellule de crise en veille |
| **4. Critique** | Activité arrêtée, chiffrement étendu, exfiltration avérée | **Cellule de crise déclenchée** |

Dans le doute, on qualifie **haut** : il est plus facile de démobiliser une cellule de crise que de rattraper six heures perdues.`),
  encadre('exemple', 'Logivia, 4 h 40', `
Julien Roche, d'astreinte, se connecte à la console de l'EDR depuis son portable de crise. Il voit des détections de chiffrement sur le serveur d'entrepôt, sur srv-fichiers et sur trois postes de Mâcon. Nadia qualifie au niveau 4 : activité arrêtée, chiffrement sur plusieurs sites, une note qui parle de données volées. Elle appelle Bertrand Muller, qui déclenche la cellule de crise pour 6 heures, en visioconférence sur la messagerie de secours.`),
  encadre('a_retenir', 'À retenir', `
- Ne pas éteindre, isoler ; prévenir par téléphone ; tout noter ; ne rien nettoyer ni restaurer dans l'urgence.
- Qualifier : quoi, où, depuis quand, quel impact, quelle confiance ; mettre à jour en continu.
- Un chiffrement est la fin d'une intrusion, pas son début.
- Une échelle de gravité fixée à l'avance ; dans le doute, qualifier haut.`),
  refs('anssi-rancongiciel', 'nist-800-61'),
]);

const confiner = lecon('confiner-sans-detruire', 'Confiner sans détruire', 12, [
  texte(`
Le **confinement** empêche l'attaque de s'étendre et l'attaquant d'agir, le temps de comprendre et de préparer l'éradication. C'est une suite de décisions, souvent difficiles, parce que chaque mesure a un coût.

### Les mesures de confinement

Du plus ciblé au plus large :

- **Isoler les machines touchées** : par l'EDR quand il le permet (la machine reste allumée et joignable par les analystes), sinon en débranchant le câble.
- **Désactiver les comptes compromis**, ou soupçonnés de l'être, en commençant par les comptes d'administration et de service.
- **Bloquer les indicateurs connus** : adresses et domaines de l'attaquant sur le pare-feu et le DNS.
- **Couper les liaisons** entre sites, vers les prestataires (accès à distance, VPN), puis vers Internet.
- **Protéger les sauvegardes** : déconnecter le serveur de sauvegarde, vérifier que la copie hors ligne est intacte et ne pas la raccorder au réseau infecté.
- **Arrêter des applications**, voire tout le système d'information, en dernier recours.

### Les arbitrages

| Mesure | Ce qu'elle protège | Ce qu'elle coûte |
|---|---|---|
| Couper Internet | Arrête l'exfiltration et le pilotage par l'attaquant | Messagerie, portail clients, logiciels en ligne arrêtés |
| Désactiver un compte d'administration | Retire un accès à l'attaquant | Les administrateurs perdent aussi l'accès ; prévoir un compte de secours |
| Isoler un serveur | Stoppe la propagation depuis lui | L'application qu'il sert s'arrête |
| Agir vite et visiblement | Limite les dégâts | L'attaquant voit qu'il est découvert et peut accélérer (chiffrer, effacer) |

Pendant un **chiffrement en cours**, la priorité est d'arrêter la propagation, quitte à tout couper : les dégâts croissent de minute en minute. Pour une **intrusion discrète**, sans chiffrement, on peut au contraire observer quelques heures pour comprendre l'étendue avant d'agir, afin de retirer l'attaquant d'un seul coup (module 3).

### Préserver les preuves

Le confinement ne doit pas effacer les traces dont l'enquête, l'assureur et la plainte auront besoin :

- garder les machines allumées et isolées, ou copier leur mémoire avant de les éteindre ;
- ne pas réinstaller ni restaurer une machine avant d'en avoir fait une copie (module 3) ;
- exporter les journaux qui risquent d'être écrasés (pare-feu, VPN, EDR, annuaire) ;
- consigner chaque mesure dans la main courante : un serveur débranché à 4 h 31 explique un trou dans les journaux.

### Le mode dégradé

Pendant que l'équipe technique confine, les métiers font tourner l'activité autrement : bons de préparation papier, tournées imprimées depuis la dernière exportation, ligne téléphonique pour les clients. C'est le **[[plan de continuité d'activité]]** ; sans lui, chaque heure de confinement coûte une heure d'arrêt total.`),
  approfondir("Éteindre ou non : l'exception", `
La règle est d'isoler sans éteindre. Mais si une machine chiffre activement des partages partagés par toute l'entreprise et qu'on ne peut ni l'isoler par l'EDR ni la débrancher rapidement (un serveur virtuel dont on n'a plus l'accès à l'hyperviseur, par exemple), la couper peut sauver des téraoctets. La décision appartient au responsable de l'incident ; elle se note dans la main courante, avec la raison.`),
  encadre('a_retenir', 'À retenir', `
- Isoler, désactiver les comptes, bloquer les indicateurs, couper les liaisons, protéger les sauvegardes, arrêter en dernier recours.
- Chaque mesure a un coût : on arbitre, et la direction décide des plus lourdes.
- Chiffrement en cours : couper vite ; intrusion discrète : comprendre avant d'agir.
- Préserver les preuves et tout consigner ; le mode dégradé fait tourner l'activité pendant ce temps.`),
  refs('anssi-rancongiciel', 'anssi-crise'),
]);

const mainCourante = `NOTES PRISES AU TELEPHONE - Hugo, vendredi 15 janvier (heures de Paris)

4h12 karim appelle, wms plante, ecran bizarre sur le serveur, fichier lisez-moi
4h15 j'appelle julien pas de reponse
4h19 julien rappelle, il se connecte
vers 4h25 karim dit que les PC de quai 2 et 3 affichent aussi le message ?? ou c'etait le 4
4h31 julien a debranche srv-wms01 je crois
julien dit que l'edr montre plein de trucs, chiffrement, srv-fichiers aussi
4h38 karim veut redemarrer le serveur pour voir si ca repart -> j'ai dit d'attendre
4h40 nadia appelee, niveau 4
4h44 julien a vu dans la console de sauvegarde que des points de restauration ont ete supprimes cette nuit !!!
4h50 bertrand OK cellule de crise 6h visio sur la messagerie de secours
4h52 julien coupe le lien VPN des prestataires
quelqu'un a lance un scan antivirus sur un PC de quai (pas sur qui)
5h05 la copie hors ligne du mardi est dans le coffre, disque pas branche depuis mardi 18h
`;

const inventaire = `INVENTAIRE SIMPLIFIE (cartographie de Logivia, extrait, donnees fictives)

Nom             Site     Role                                   Criticite
srv-dc01/02     Lyon     Controleurs de domaine                 critique
srv-wms01       Macon    Logiciel d'entrepot (WMS)               critique (camions)
srv-tms01       Lyon     Planification des tournees (TMS)        critique (camions)
srv-fichiers    Lyon     Partages (Compta, RH, Exploitation)     elevee
srv-paie        Lyon     Paie (donnees personnelles)             elevee
srv-sauvegarde  Lyon     Serveur de sauvegarde (console, disques) critique pour la reprise
srv-admin02     Lyon     Serveur de rebond des administrateurs   elevee
portail-cloud   Cloud    Portail de suivi des colis (cluster)    elevee, separe de l'annuaire
PC-QUAI-01..06  Macon    Postes des quais                        moyenne
messagerie      SaaS     Messagerie en ligne, comptes de l'annuaire  elevee

Liaisons : Lyon <-> Macon par VPN site a site ; VPN prestataires ; Internet par le pare-feu fw01 a Lyon.
Compte de service svc-sauvegarde : membre du groupe Admins du domaine (ecart connu, non corrige).
Copie hors ligne : disque deconnecte chaque mardi 18h, range dans le coffre.
`;

const edr = `[
  {"heure_utc": "2027-01-15T02:47:10Z", "machine": "srv-admin02", "detection": "Outil d'execution a distance (PsExec) lance vers 14 machines", "compte": "LOGIVIA\\\\svc-sauvegarde"},
  {"heure_utc": "2027-01-15T02:58:31Z", "machine": "srv-sauvegarde", "detection": "Suppression de points de restauration par la ligne de commande", "compte": "LOGIVIA\\\\svc-sauvegarde"},
  {"heure_utc": "2027-01-15T03:05:02Z", "machine": "srv-fichiers", "detection": "Chiffrement massif de fichiers (extension .lkx)", "compte": "LOGIVIA\\\\svc-sauvegarde", "etat": "en cours"},
  {"heure_utc": "2027-01-15T03:06:44Z", "machine": "srv-wms01", "detection": "Chiffrement massif de fichiers (extension .lkx)", "compte": "LOGIVIA\\\\svc-sauvegarde", "etat": "arrete (machine debranchee a 03:31)"},
  {"heure_utc": "2027-01-15T03:09:15Z", "machine": "PC-QUAI-02", "detection": "Chiffrement massif de fichiers", "compte": "LOGIVIA\\\\svc-sauvegarde", "etat": "en cours"},
  {"heure_utc": "2027-01-15T03:09:20Z", "machine": "PC-QUAI-03", "detection": "Chiffrement massif de fichiers", "compte": "LOGIVIA\\\\svc-sauvegarde", "etat": "en cours"},
  {"heure_utc": "2027-01-15T03:09:41Z", "machine": "PC-QUAI-04", "detection": "Chiffrement massif de fichiers", "compte": "LOGIVIA\\\\svc-sauvegarde", "etat": "en cours"},
  {"heure_utc": "2027-01-15T03:12:00Z", "machine": "srv-paie", "detection": "Tentative d'execution bloquee par l'EDR", "compte": "LOGIVIA\\\\svc-sauvegarde"},
  {"heure_utc": "2027-01-15T03:30:00Z", "machine": "fw01", "detection": "Connexion sortante active de srv-admin02 vers 198.51.100.77:443 depuis 9 jours (balise)", "compte": null}
]
`;

const tp = {
  id: 'tp-qualifier-et-confiner',
  type: 'pratique',
  titre: 'TP : qualifier et confiner la première heure',
  dureeEstimeeMinutes: 22,
  objectif: "À la fin de ce TP, vous saurez transformer des notes prises dans l'urgence en **main courante** exploitable, **qualifier** un incident (périmètre, gravité, confiance) et établir un **plan de confinement** priorisé, sans détruire les preuves.",
  environnement: "- Un éditeur de texte.\n- `main-courante-brute.txt` : les notes prises par Hugo au téléphone, entre 4 h 12 et 5 h 05 (heure de Paris).\n- `inventaire.txt` : l'extrait de la cartographie de Logivia.\n- `extrait-edr.json` : les détections de l'EDR, en UTC (Paris est à UTC+1 en janvier).\n- Il est 5 h 10. La cellule de crise se réunit à 6 h. Les données sont fictives.",
  fichiers: [
    { nom: 'main-courante-brute.txt', langage: 'texte', description: 'Les notes prises au téléphone.', contenu: mainCourante },
    { nom: 'inventaire.txt', langage: 'texte', description: 'La cartographie simplifiée.', contenu: inventaire },
    { nom: 'extrait-edr.json', langage: 'json', description: "Les détections de l'EDR.", contenu: edr },
  ],
  etapes: [
    {
      titre: 'Remettre la main courante au propre',
      markdown: "Réécrivez les notes de Hugo en main courante : une ligne par fait, décision ou action, avec l'heure (Paris), l'auteur et la source. Distinguez ce qui est **établi** de ce qui est **à vérifier**. Ajoutez les détections de l'EDR, converties en heure de Paris.",
      resultat: "Une chronologie de 02 h 47 UTC (3 h 47 Paris) à 5 h 05, où les incertitudes sont marquées et où chaque action a un auteur. Deux points sont à éclaircir d'urgence.",
    },
    {
      titre: "Qualifier l'incident",
      markdown: "Répondez aux questions : quoi, où, depuis quand, quel impact, quelle confiance. Fixez le niveau de gravité.",
      resultat: "Un rançongiciel avec probable vol de données, piloté depuis srv-admin02 avec le compte svc-sauvegarde ; l'attaquant est là depuis au moins neuf jours ; niveau 4.",
    },
    {
      titre: 'Établir le plan de confinement',
      markdown: "Listez, dans l'ordre, les mesures à prendre **avant 6 h**, avec qui les fait et ce qu'elles coûtent. Indiquez celles qui demandent une décision de la direction.",
      resultat: 'Une dizaine de mesures ordonnées, dont deux à faire valider par Bertrand.',
    },
    {
      titre: 'Dire ce qu\'il ne faut pas faire',
      markdown: "Relevez dans les notes les gestes dangereux, faits ou envisagés, et ce qu'il faut répondre.",
      resultat: 'Trois gestes à arrêter ou à éviter.',
    },
  ],
  verification: [
    { id: 'v1', texte: "Ma main courante donne pour chaque ligne l'heure, l'auteur, la source, et marque ce qui est à vérifier" },
    { id: 'v2', texte: "J'ai converti les heures de l'EDR en heure de Paris avant de les mêler aux notes" },
    { id: 'v3', texte: "J'ai identifié svc-sauvegarde et srv-admin02 comme cœur de l'attaque, et la présence depuis neuf jours" },
    { id: 'v4', texte: "Mon plan isole les postes et srv-fichiers, désactive svc-sauvegarde, coupe la balise et protège la copie hors ligne" },
    { id: 'v5', texte: "J'ai relevé le redémarrage envisagé, l'antivirus lancé et le risque de rebrancher la copie hors ligne" },
  ],
  solution: {
    titre: 'Une proposition',
    markdown: "**Main courante (heure de Paris)** :\n\n| Heure | Auteur / source | Fait, décision ou action |\n|---|---|---|\n| 03:47 | EDR | srv-admin02 lance PsExec vers 14 machines avec `svc-sauvegarde` |\n| 03:58 | EDR | Points de restauration supprimés sur srv-sauvegarde (`svc-sauvegarde`) |\n| 04:05 | EDR | Chiffrement en cours sur srv-fichiers |\n| 04:06 | EDR | Chiffrement sur srv-wms01 |\n| 04:09 | EDR | Chiffrement en cours sur PC-QUAI-02, 03, 04 |\n| 04:12 | Karim (téléphone) | WMS hors service, note de rançon sur srv-wms01 |\n| 04:12 | EDR | Exécution bloquée sur srv-paie |\n| 04:15 | Hugo | Appel à Julien, sans réponse |\n| 04:19 | Julien | Rappelle, se connecte à l'EDR |\n| ~04:25 | Karim | Message sur des postes de quai : **à vérifier** (EDR : 02, 03, 04) |\n| 04:30 | fw01 | Balise de srv-admin02 vers 198.51.100.77:443, active depuis 9 jours |\n| 04:31 | Julien | Débranche srv-wms01 (**confirmé par l'EDR** : arrêt à 04:31) |\n| 04:38 | Hugo | Demande à Karim de ne pas redémarrer le serveur |\n| 04:40 | Nadia | Qualification niveau 4 |\n| 04:44 | Julien | Constate la suppression de points de restauration |\n| 04:50 | Bertrand | Déclenche la cellule de crise, 6 h, messagerie de secours |\n| 04:52 | Julien | Coupe le VPN des prestataires |\n| ? | **Inconnu** | Antivirus lancé sur un poste de quai : **à identifier et arrêter** |\n| 05:05 | Julien | Copie hors ligne du mardi dans le coffre, débranchée depuis mardi 18 h |\n\n**Qualification** :\n\n- *Quoi* : rançongiciel, avec probable vol de données (la note l'affirme ; la balise ouverte depuis neuf jours le rend plausible).\n- *Où* : srv-fichiers, srv-wms01, trois postes de quai chiffrés ; srv-admin02 est la machine de pilotage ; srv-sauvegarde touché ; srv-paie visé, protégé par l'EDR ; le compte `svc-sauvegarde`, administrateur du domaine, est compromis, donc **tout le domaine** doit être considéré comme compromis, y compris les contrôleurs de domaine.\n- *Depuis quand* : au moins neuf jours (balise) ; chiffrement lancé à 3 h 47.\n- *Impact* : entrepôt de Mâcon arrêté ; tournées (TMS) à vérifier ; données Compta et RH probablement exfiltrées, donc données personnelles : CNIL à évaluer dans les 72 heures ; Logivia est entité importante au titre de NIS 2 : alerte précoce à l'ANSSI dans les 24 heures.\n- *Confiance* : chiffrement et compte utilisé établis ; vol de données probable, non prouvé ; accès initial inconnu.\n- *Niveau* : **4, critique**.\n\n**Plan de confinement avant 6 h** :\n\n1. Isoler par l'EDR PC-QUAI-02, 03, 04 et srv-fichiers, où le chiffrement est encore en cours (Julien, tout de suite).\n2. Isoler srv-admin02 par l'EDR, sans l'éteindre : il porte la balise et les outils de l'attaquant (Julien).\n3. Bloquer 198.51.100.77 sur fw01 (Julien).\n4. Désactiver `svc-sauvegarde` et changer son mot de passe ; les sauvegardes planifiées s'arrêtent, c'est voulu (Julien).\n5. Isoler srv-sauvegarde ; **ne pas brancher** la copie hors ligne, ni au serveur de sauvegarde, ni à aucune machine du domaine (Julien, Nadia).\n6. Couper le VPN entre Lyon et Mâcon (Julien) : l'entrepôt fonctionne déjà en mode dégradé.\n7. **Décision de la direction** : couper Internet au pare-feu, sauf le portail dans le cloud, séparé de l'annuaire, et la messagerie de secours. Coût : messagerie en ligne et logiciels en ligne de l'annuaire inaccessibles.\n8. **Décision de la direction** : appeler le prestataire qualifié sous contrat et déclarer le sinistre à l'assureur, selon le contrat.\n9. Exporter les journaux de fw01, du VPN, de l'EDR et des contrôleurs de domaine avant qu'ils ne s'écrasent (prestataire ou Julien, dès que possible).\n10. Mode dégradé à Mâcon : bons papier à partir de la dernière exportation des commandes (Karim).\n\nOn ne réinitialise pas encore les mots de passe de tous les administrateurs, ni le compte `krbtgt` : tant que l'attaquant a un accès au domaine, ce serait vain ; cela se prépare pour l'éradication (module 3).\n\n**À ne pas faire** :\n\n- redémarrer srv-wms01 « pour voir si ça repart » : on perdrait la mémoire, et un rançongiciel peut reprendre au démarrage ;\n- lancer un antivirus sur un poste de quai : il peut supprimer des traces utiles et ne réparera rien ; retrouver qui l'a lancé et l'arrêter ;\n- brancher la copie hors ligne pour vérifier qu'elle est intacte : ce serait l'offrir à l'attaquant, qui a déjà effacé les points de restauration.",
  },
  nettoyage: "Rien à remettre en état : l'incident et les journaux sont fictifs.",
  references: ['anssi-rancongiciel', 'nis2', 'cnil-violations'],
};

const revision = fiches('fiches-i2', [
  ['Premiers gestes', 'Isoler sans éteindre, prévenir par téléphone, tout noter, ne rien nettoyer.'],
  ['Qualifier', 'Quoi, où, depuis quand, quel impact, quelle confiance.'],
  ['Gravité', 'Échelle fixée à l\'avance ; dans le doute, qualifier haut.'],
  ['Chiffrement', 'La fin d\'une intrusion commencée bien plus tôt.'],
  ['Confinement', 'Isoler, désactiver les comptes, bloquer, couper les liaisons, protéger les sauvegardes.'],
  ['Copie hors ligne', 'Ne jamais la brancher au réseau infecté.'],
  ['Preuves', 'Garder la mémoire, ne pas réinstaller avant copie, exporter les journaux.'],
  ['Mode dégradé', "Le plan de continuité fait tourner l'activité pendant le confinement."],
]);

const qz = quiz('quiz-i2', 'Quiz du module 2', 8, [
  q('q1', 'Un serveur affiche une note de rançon. Quel est le bon premier geste ?', [
    ['Le débrancher du réseau sans l\'éteindre', true], ['L\'éteindre tout de suite', false], ['Lancer un antivirus', false], ['Écrire à l\'adresse de la note', false],
  ], 'La mémoire contient des traces précieuses ; l\'isolement stoppe la propagation.', ['anssi-rancongiciel']),
  q('q2', "Le chiffrement a commencé cette nuit. Depuis quand l'attaquant est-il probablement là ?", [
    ['Depuis bien plus longtemps : des jours ou des semaines', true], ['Depuis cette nuit seulement', false], ['Depuis quelques minutes', false], ['On ne peut rien en dire', false],
  ], 'Le chiffrement est la fin de l\'intrusion.'),
  qm('q3', 'Quelles questions servent à qualifier un incident ? (plusieurs réponses)', [
    ['Quoi et où', true], ['Depuis quand', true], ['Quel impact et quelle confiance', true], ['Qui sera licencié', false],
  ], 'On répond vite, même partiellement, et on met à jour.'),
  vf('q4', "Dans le doute sur la gravité, il vaut mieux qualifier bas pour ne pas déranger la direction.", false, 'Il est plus facile de démobiliser une cellule de crise que de rattraper des heures perdues.'),
  q('q5', 'Un compte de service administrateur du domaine a servi à l\'attaque. Que faut-il en conclure ?', [
    ['Tout le domaine, contrôleurs compris, doit être considéré comme compromis', true], ['Seules les machines chiffrées sont touchées', false], ['Il suffit de changer son mot de passe', false], ['Rien de particulier', false],
  ], "Un administrateur du domaine peut tout faire, y compris créer d'autres accès."),
  q('q6', 'Faut-il brancher la copie de sauvegarde hors ligne pour vérifier qu\'elle est intacte ?', [
    ['Non, pas sur le réseau infecté : ce serait l\'offrir à l\'attaquant', true], ['Oui, tout de suite', false], ['Oui, sur le serveur de sauvegarde', false], ['Oui, si l\'antivirus est à jour', false],
  ], "L'attaquant a souvent déjà ciblé les sauvegardes."),
  q('q7', 'Quelle mesure de confinement demande en général une décision de la direction ?', [
    ["Couper l'accès de toute l'entreprise à Internet", true], ['Isoler un poste chiffré', false], ['Noter un fait dans la main courante', false], ['Exporter les journaux du pare-feu', false],
  ], 'Elle arrête aussi une grande partie de l\'activité.'),
  q('q8', 'Pourquoi agir parfois discrètement face à une intrusion sans chiffrement ?', [
    ["Pour comprendre l'étendue avant de retirer l'attaquant d'un seul coup", true], ['Pour laisser l\'attaquant finir', false], ['Pour éviter de prévenir la direction', false], ['Ce n\'est jamais justifié', false],
  ], "Un attaquant qui se sait découvert peut accélérer ou se cacher ailleurs."),
  vf('q9', "Chaque mesure de confinement doit être notée dans la main courante.", true, "Un serveur débranché explique un trou dans les journaux, et l'assureur demandera la chronologie."),
  q('q10', "Que permet le plan de continuité d'activité pendant le confinement ?", [
    ["Faire tourner l'activité autrement, en mode dégradé", true], ['Restaurer les serveurs en une heure', false], ['Éviter de notifier la CNIL', false], ['Retrouver l\'attaquant', false],
  ], 'Bons papier, tournées imprimées, ligne téléphonique pour les clients.'),
]);

export default {
  id: 'i2-qualifier-et-contenir',
  titre: 'Qualifier et confiner',
  resume: "Les premiers gestes face à un rançongiciel, qualifier un incident (quoi, où, depuis quand, impact, confiance) et mesurer sa gravité. Confiner : isoler, désactiver les comptes, couper les liaisons, protéger les sauvegardes ; arbitrer les coûts ; préserver les preuves ; le mode dégradé. TP : qualifier et confiner la première heure.",
  objectifs: [
    'Appliquer les premiers gestes sans détruire les preuves',
    'Qualifier un incident et fixer sa gravité',
    'Établir un plan de confinement priorisé et arbitrer ses coûts',
    'Tenir une main courante exploitable',
  ],
  activites: [premieres, confiner, tp, revision, qz],
};
