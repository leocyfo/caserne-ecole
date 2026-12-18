# PompierNote

PompierNote est la version 2 de Caserne-École. Le site de gestion scolaire de l’Académie des pompiers : calendrier des classes, modules et cours, affectation des enseignants, élèves, personnel, présences, examens, calendrier scolaire, stock du matériel, compta, annonces, comptes et profils. Trois rôles : **Administrateur**, **Enseignant**, **Élève**.

## Le site

- **`index.html`** : le site, avec connexion. On se connecte avec son courriel et son mot de passe. Pour avoir un compte, on clique **Demander un compte** ; l’administration approuve la demande dans le menu **Comptes**, en choisissant le rôle et la fiche de la personne.
- **`demo.html`** : la démo, avec le même écran de connexion. Quatre comptes de démo (mot de passe `demo123`) : `admin@demo.ca`, `marie.leduc@demo.ca` (enseignante), `alexandre.beaulieu@demo.ca` (élève) et `vincent.tremblay@demo.ca` (instructeur qui postule aux journées de cours). On peut aussi demander un compte, puis l’approuver avec le compte Administration. Les comptes et les données (classes 119 à 123, horaire 2026–2027) restent dans le navigateur de chaque visiteur ; **Réinitialiser la démo** remet tout à zéro. Quand une nouvelle version change les données d’exemple (`tests/seed-academy.json`), la démo repart de ces données au chargement suivant.

Tant que Firebase n’est pas configuré (`config.js` vide), `index.html` renvoie vers la démo.

## Nouveautés

Le menu **Nouveautés** (administration, sous Paramètres) liste les nouvelles fonctions, les améliorations et les corrections du site, regroupées **par push** (chaque envoi sur GitHub a son bloc : numéro, titre, date, identifiant avec un lien vers GitHub) ou **par date**.

La liste est dans `src/js/20-nouveautes.js` (constante `NOUVEAUTES`). À chaque push, on ajoute un bloc en haut : `{ date, id: '', push: 'titre du push', items: [...] }`, et on remplit l’`id` du bloc précédent avec l’identifiant court de son push (connu seulement après l’envoi).

## Vocabulaire

- **Module** : une unité du programme (M7 Autopompe), avec son numéro, son nom, ses heures de théorie et de pratique et son chargé de cours.
- **Cours** : ce qui compose un module (7.1, 7.2…). Un cours a un numéro, un type (théorie, pratique, simulation, visite, stage) et un nombre d’enseignants requis. Il vaut pour toutes les classes.
- **Examen** : un examen du module, théorique ou pratique, avec son nom. Il vaut aussi pour toutes les classes.
- **Séance** : un cours ou un examen donné à une classe, à une date (avant-midi, après-midi ou toute la journée). Une séance peut couvrir plusieurs cours (8.1 et 8.2).
- **Activité** : une journée qui n’appartient à aucun module (Accueil, Graduation). Aucun enseignant n’est requis par défaut et les présences ne sont pas attendues.
- **Chargé de cours** : l’enseignant d’un module. Il donne ses séances à toutes les classes. **Enseignant principal** : le responsable d’une classe. **Instructeur** : un enseignant à la journée, qui postule aux séances.

On ajoute une séance avec le même formulaire partout (calendrier, classe, module, examens) : on coche les cours ou l’examen du module qu’elle donne.

Règles : le numéro d’un module est unique ; un module qui a des cours ne peut pas être supprimé ; un cours ou un examen déjà à l’horaire d’une classe ne peut pas être retiré du module. Le même module donné à deux classes au même moment n’est pas compté comme un conflit pour son enseignant.

Une école sans modules garde l’ancien fonctionnement (un cours et ses périodes de la semaine) et le mot « cours ».

## Examens et résultats

Les résultats ne sont pas dans les fiches d’examen : `resultats/<examen>` contient ceux de toute la classe (personnel seulement) et `resultats-eleves/<élève__examen>` celui d’un élève (lui-même et le personnel). Un élève ne peut donc lire que ses propres résultats.

**Journées de reprise** (Examens → Reprises à faire) : on crée d’abord la journée (une séance « Reprise » à l’horaire des classes choisies), puis on y ajoute des modules (`modules` sur cette séance). Chaque élève qui a échoué ou manqué un examen d’un de ces modules le reprend ce jour-là, une reprise par examen échoué ; la liste se déduit des résultats. Une reprise réussie donne le résultat `reprise` (réussi en reprise), une reprise ratée `echecf` (échec du module). `resultats/<examen>.reprises` garde, par élève, la date, l’issue, le premier résultat et la note de la reprise.

Une note en % est facultative (`pct` dans les deux documents). Elle inscrit le résultat : réussi à partir du seuil réglé dans Paramètres (`config/ecole.seuil`, 60 au départ).

## Affectation des enseignants

- **Modules** (administration) : le catalogue du programme. La fiche d’un module a quatre onglets : *Cours* (numéro, type, enseignants requis), *Examens* (type, nom), *Séances* (les dates, classe par classe) et *Réglages* (nom, heures, chargé de cours).
- **Enseignants requis** : le nombre se règle sur chaque cours du module et vaut pour toutes les classes. Une séance qui couvre plusieurs cours prend le plus grand. Le chargé de cours du module compte parmi eux ; les autres places sont à combler. Pour un examen, une reprise ou une activité, le nombre se règle dans la fenêtre de la séance.
- **Enseignants** : *Disponibilités* (les jours où ils peuvent donner des cours) et *Mes séances* (séances à pourvoir selon leurs disponibilités et leurs compétences, candidatures en attente, séances attribuées, séances données, demande de remplacement).
- **Affectations** (administration) : séances à combler, candidatures à approuver ou refuser, demandes de remplacement, et pour chaque séance le nombre d’enseignants attribués sur le nombre requis. Les compétences de chaque enseignant se cochent dans son dossier (Personnel).

Données : `candidatures/<séance__enseignant>` (statut `attente`, `approuve`, `refuse` ou `retire`), `remplacements/<séance__enseignant>`, `disponibilites/<enseignant>` (jours `J`, `AM` ou `PM`), `enseignants/<id>.competences` (numéros de modules) et, dans `config/ecole.competences`, pour chaque module : `heuresT`, `heuresP`, `charge` (le chargé de cours), `cours` (`{ id, num, type, requis }`) et `examens` (`{ id, type, nom }`, type `t` ou `p`).

Chaque classe a un document `cours/<id>` par module (sigle `M7`). Ses séances sont dans `seances`, une entrée par séance : `{ date, debut, fin, minutes, tags, label, cours: [ids], examens: [ids] }`. Chaque séance s’écrit à part (`update` qui fusionne), pour que deux personnes ne s’écrasent pas. L’ancien tableau `extras` est encore lu. L’identifiant d’une séance ne change jamais : les présences, les résultats et les candidatures s’y rattachent. Les règles de `firestore.rules` laissent un enseignant écrire seulement ses propres candidatures (en attente), demandes de remplacement et disponibilités.

## Heures, impression, notifications, historique

- **Heures enseignées** (Personnel → Heures) : les heures données par chaque enseignant, mois par mois, et un export CSV pour la paie (sommaire par enseignant, puis détail séance par séance). Une séance annulée ou un enseignant marqué absent ne compte pas.
- **Impression** : le bouton d’impression du calendrier (ou « Imprimer » dans la fiche d’une classe) prépare l’horaire de la semaine ou la feuille de présences ; l’onglet Examens d’un élève imprime son relevé de résultats. La fenêtre d’impression du navigateur enregistre aussi en PDF. Si elle ne peut pas s’ouvrir (page intégrée dans une autre), la feuille est remise en fichier.
- **Notifications** (la cloche) : rien de plus n’est enregistré, la liste se déduit des données que la personne lit déjà (candidatures, remplacements, séances annulées). Ce qui a été vu est noté dans le navigateur. Le courriel demandera un serveur (Firebase).
- **Historique** (administration) : tout ce que fait chaque compte (administration, enseignants, élèves, services incendie, candidats). Les actions nommées (séance annulée, candidature approuvée, sauvegarde restaurée…) et **toute écriture dans la base** s’y inscrivent toutes seules : création, modification champ par champ (avant → après), suppression ; une note sous le seuil ou un résultat « échec » est marqué **Échec**. S’y ajoutent les **échecs et erreurs** (écriture ou lecture refusée, erreur dans la page, tentatives de connexion ratées, inscrites à la session suivante sur le même appareil), les **connexions et déconnexions** (avec l’appareil), les exports de fichiers et les impressions. Filtres par période, catégorie, personne et rôle, recherche (jusque dans les valeurs changées), compteur d’échecs et **export CSV** de ce qui est filtré. Une longue série d’écritures (restauration, exemples) devient une seule entrée qui les compte ; les écritures automatiques (synchronisation) n’en font pas. Limite : le journal est écrit par le navigateur ; quelqu’un qui contourne le site pourrait l’éviter (un journal inviolable demanderait une fonction côté serveur, Firebase Blaze).

- **Locaux et équipements** : la liste (salles, camions, tour, bassin) se tient dans Paramètres. Dans l’onglet Cours d’un module, on choisit ce que chaque cours demande, pour toutes les classes ; la fenêtre d’une séance permet de le changer pour elle seule. Deux séances au même moment qui veulent le même local ou équipement sont en conflit, sauf si c’est le même module.
- **Import** : la fiche d’une classe inscrit des élèves depuis un fichier CSV ou une liste collée d’Excel (numéro, nom, courriel, téléphone), et son onglet Modules copie l’horaire d’une autre classe à partir d’une date, en sautant les fins de semaine et les congés.

Données : `config/ecole.ressources` (`{ id, nom, type }`, type `local` ou `equip`), `cours[].ress` dans un module et `ress` sur une séance (listes d’identifiants), `journal/<AAAA-MM-JJ>_<uid>` (un document par compte et par jour, `{ jour, uid, ev }` ; une entrée par action dans `ev` : `{ le, par, role, cat, txt, obj, ch, nch, col, doc, op, ech, seance, date, groupe }`, où `ch` liste les changements `{ k, a, b, e }` (champ, avant, après, échec) ; cat : `horaire`, `aff`, `module`, `formation`, `notes`, `presences`, `eleves`, `comptes`, `connexion`, `params`, `stock`, `compta`, `donnees`, `echec` ou `autre` ; chaque compte n’écrit que son document, en ajout seulement, au plus 3000 entrées par jour ; seul le propriétaire de l’installation peut supprimer un ancien jour ; les anciens documents partagés `AAAA-MM-JJ` et `AAAA-MM` se lisent encore) et `cours/<id>.annule` (`{ "date@séance": { le, par } }` pour chaque séance annulée).

**Sauvegarde et agenda** : dans Paramètres → Données, « Toutes les données » enregistre toute la base dans un fichier JSON `{ version, site, date, ecole, annee, par, collections: { <collection>: { <id>: données } } }` : chaque collection que lit l’administration, et celles du Stock et de la Compta quand l’option est là (liste `SG_COLS` de `src/js/21-sauvegarde.js` ; une nouvelle collection doit y être ajoutée). « Restaurer une sauvegarde » (administration) montre d’abord le contenu du fichier, puis écrit par lots une fois qu’on a tapé RESTAURER. « Fusionner » (par défaut) ajoute et remplace les documents de la sauvegarde ; « Remplacer » efface d’abord, dans chaque collection du fichier, ce qui n’y est pas. `config/proprietaire` et le compte de la personne qui restaure ne changent jamais, et la restauration s’inscrit dans l’historique (catégorie Données). Le bouton « Ajouter à mon agenda (.ics) » (`src/js/19-agenda.js`) remet les séances à venir en fichier iCalendar : Mon horaire de l’enseignant, l’onglet Horaire de l’élève, ou la classe ou l’enseignant choisi dans le calendrier. Les heures sont locales (`TZID=America/Montreal`, avec son VTIMEZONE), chaque séance garde le même UID d’un fichier à l’autre, et les séances annulées n’y sont pas.

**Confidentialité et mot de passe** : la page **Confidentialité** (`src/js/22-confidentialite.js`, `src/styles/16-confidentialite.css`) explique, selon la Loi 25, ce que le site garde, à quoi ça sert, qui y a accès selon le rôle (d’après `firestore.rules`), où (Firestore, région de Montréal) et combien de temps (jusqu’à la clôture de l’année, puis les archives), et les droits des personnes. Lien dans le pied de page, dans l’onglet Moi de l’espace élève, sur l’écran de connexion et à l’adresse `#confidentialite`. L’administration y règle, avec **Modifier**, le responsable de la protection des renseignements personnels : `config/ecole.confidentialite` `{ nom, fonction, courriel, telephone, maj }` (avant la connexion, ce nom ne s’affiche pas, car `config/ecole` n’est lisible qu’une fois connecté). Ce texte n’est pas un avis juridique. **Changer mon mot de passe** se fait dans Mon profil (onglet Moi pour les élèves), avec le mot de passe actuel. À la déconnexion, les données gardées sur l’appareil pour le hors-ligne sont effacées (une écriture faite hors ligne et pas encore envoyée est alors perdue). Dans la démo, les mots de passe sont gardés sous forme d’empreinte SHA-256. `DB.inc(n)` fait un incrément atomique, et `update()` ne crée jamais un document absent.

**Admission en ligne et Loi 25** : `config/public` (`{ nom, lieux, telephone, courriel, site, confidentialite, admission: { ouverte, du, au, texte, frais, documents } }`) est lisible par tous ; l’administration le recopie de `config/ecole` à chaque changement, et l’écran de connexion et la page Confidentialité le lisent avant la connexion. Les lieux de l’école (`config/ecole.lieux`, `[{ role, adresse }]` : bureaux administratifs au 9401, Côte des Saints, caserne-école au 9577, rue Saint-Vincent) se règlent dans Paramètres › École. Quand l’admission est ouverte (Paramètres › Élèves), le candidat crée son compte depuis l’écran de connexion et remplit `admissions/<uid>` (`prenom, nom, courriel, telephone, naissance, adresse, scolarite, permis, etranger, documents { <clé>: { fourni, note } }, message, statut, cree, maj, soumise`), tant que le statut est brouillon, soumise ou incomplete. L’école y ajoute `statut, messageEcole, dateTest, note, entrevue, rang, recus, eleve` dans le menu **Admissions**, qui crée aussi la fiche de l’élève et relie son compte (pas de fichiers joints : il faudrait Firebase Storage, forfait Blaze). Registre des incidents de confidentialité : `incidents-confidentialite/<id>`, dans la page Confidentialité. Consentement à la photo : `consentements/<élève>` (`{ photoOk, photoOkLe, par }`). « Exporter mon dossier » (onglet Moi, ou la fiche d’un élève) remet un fichier JSON de toutes ses données. Code : `src/js/22-admissions.js`, `src/styles/16-admissions.css`.

**Photos, qualifications, élèves à suivre, condition physique** : `eval-photos/<id>` `{ eval, eleve, groupe, data (JPEG en data URL, moins de 200 Ko), le, par, uid }`, une photo par document, 3 au plus par évaluation (`src/js/14-photos.js` ; pas de vidéo : il faudrait Firebase Storage). `qualifs/<enseignant>` `{ items: [{ id, type, numero, obtenu, echeance }], maj, par }`, types dans `config/ecole.formation.qualifs` ; `formation.qualSign` réserve la signature des grilles à un type de qualification (`14-qualifs.js`). `condition/<eleve>__<epreuve>__<date>` `{ eleve, groupe, epreuve, date, valeur, par, le }` ; les épreuves, unités, sens et seuils sont dans `config/ecole.formation.physique` (par défaut le parcours des tests de l’Académie, test navette à 7 paliers) (`14-physique.js`). « Élèves à suivre » (`14-suivi.js`) est calculé, sans collection : chaque raison et ses points sont affichés, et un élève entre dans la liste à 3 points. Le bandeau `#sync-bar` compte les changements gardés hors ligne (`S.pend`).

**Stages et bulletin** : Formation › Stages suit le stage en milieu de travail de chaque élève : milieu (un service incendie de la liste ou une autre caserne), superviseur, dates, heures requises (100 par défaut) et statut. Les heures s’inscrivent par entrées datées ; l’élève propose les siennes dans son espace, et le personnel ou le service incendie qui l’accueille les valide. À la fin, le superviseur remplit une grille de cinq critères (ponctualité, travail d’équipe, sécurité, techniques, attitude), une appréciation, un commentaire et le résultat ; l’attestation de stage s’imprime avec les coordonnées de l’école. Une liste de suivi et un rappel dans « À faire » signalent les élèves sans stage, les stages en retard d’heures et les évaluations manquantes. Formation › Relevés imprime le bulletin d’un élève ou de toute une classe : chaque compétence du DEP 5322 avec son résultat, sa note et sa reprise, les heures suivies sur 1185 h, le stage et la signature de la direction ; « relevé non officiel » jusqu’à la fin de l’année scolaire. Données : `stages/` et `stage-heures/` (voir `firestore.rules`).

**Absences justifiées et messagerie** : l’élève signale une absence ou un retard depuis son espace (Accueil ou une séance de son horaire) : séances, motif, explication, et « je remettrai un billet » (pas de téléversement : il faudrait Firebase Blaze). L’administration traite les demandes dans Élèves et personnel › Absences ; une absence acceptée met « absence motivée » (M) dans la feuille de présences et dans la copie de l’élève, et l’enseignant la voit dans sa feuille. La messagerie relie élèves, enseignants et administration (boîte commune lue par tous les administrateurs) ; un élève n’écrit qu’au personnel, le service incendie n’y a pas accès. Les règles (`absences`, `conversations`, `messages`) réservent chaque conversation à ses deux participants, interdisent de modifier un message (retrait possible dans les 5 minutes) et limitent sa longueur. L’Historique note l’envoi d’un message sans son contenu. Pas de courriel automatique (Firebase Blaze).

**Outils de la Compta** : l’onglet *Outils* regroupe *Retards et rappels* (soldes et factures en retard, rappels à copier ou imprimer, notés avec leur date, frais de retard facultatifs désactivés par défaut), *Abandons* (remboursement proposé au prorata des mois donnés plus une pénalité, règle réglable et à vérifier, avec note de crédit et remboursement), *Attestations fiscales* (T2202 et Relevé 8 par élève et par année civile, imprimables en lot ; documents de préparation, la transmission à l’ARC et à Revenu Québec reste à faire par l’école ; le NAS n’est jamais conservé), *Rapprochement bancaire* (relevé CSV lu dans le navigateur, chaque ligne associée à un paiement) et *Export pour le comptable* (journal général, factures et paiements en CSV sur une période). Depuis une demande d’admission, des boutons créent la facture d’admission puis, une fois la demande acceptée, l’inscription et le plan de scolarité. Données : `compta-rappels`, `compta-abandons`, `compta-banque` (administration seulement).

**Santé et sécurité en formation** (Formation › Santé et sécurité) : le personnel déclare les accidents, les incidents sans blessure et les premiers soins donnés pendant un cours ou un exercice (séance, lieu, personne touchée, blessure, premiers soins, témoins, équipement en cause, mesures immédiates) ; l’élève peut signaler un incident que le personnel complète. L’administration fait le suivi (causes, mesures correctives avec responsable et échéance, retour en formation, jours perdus) et voit un tableau de bord par mois, lieu et type ; les mesures en retard arrivent dans la cloche. La fiche imprimable reprend les renseignements demandés par la CNESST sans être son formulaire officiel ; le registre s’imprime aussi. Les détails médicaux ne sont lus que par l’administration, l’auteur et la personne touchée, et l’Historique n’en garde rien. Le registre d’exposition aux fumées note, par personne, l’exercice, la durée, le rôle, l’APRIA, la décontamination, la douche et l’habit ; une saisie en groupe couvre toute une séance et peut inscrire l’exposition sur l’habit au Stock. Le dossier d’exposition s’imprime pour toute la carrière (prévention du cancer chez les pompiers). Données : `sst-evenements`, `sst-expositions`.

**Diplômés, emploi et sondages** : « Diplômés et emploi » suit chaque finissant après le DEP (statut, employeur, poste, date d’embauche, région, source) et calcule le taux de placement à 3, 6 et 12 mois par cohorte (export CSV) ; l’élève met son statut à jour tant que son compte existe ; un taux résumé peut être publié sur l’écran de connexion (désactivé par défaut). L’école et les comptes « Service incendie » publient des offres d’emploi, visibles par les élèves jusqu’à la date limite. Les sondages sont anonymes : la réponse (sans nom, identifiant au hasard, date seule) et le fait d’avoir répondu sont deux documents séparés écrits en un seul lot ; les règles empêchent une deuxième réponse et refusent à l’administration la lecture de « qui a répondu ». Résultats masqués sous un seuil (5 réponses) ; l’instructeur ne voit qu’un résumé après la fermeture, si l’administration le permet. Limites : le propriétaire du projet Firebase voit les heures d’écriture, et une petite classe peut trahir l’auteur d’un commentaire. Données : `diplomes`, `offres`, `sondages`, `sondages-repondu`, `sondages-reponses`, `sondages-resultats`.

**Admissions, tableau de bord et signatures** : chaque cohorte a un nombre de places (Paramètres › Élèves › Admission) ; une fois la cohorte complète, les candidats retenus passent en liste d’attente, classés par note ou par date. L’administration réordonne la liste et offre une place libérée au suivant avec une date limite ; le candidat accepte ou refuse dans « Ma demande d’admission ». Le **Tableau de bord** réunit, par classe et par année, la réussite par compétence (premier essai et après reprise), la présence par mois, les absences motivées, les abandons, les élèves à suivre et les heures suivies, avec une comparaison aux années archivées. Les documents à signer (Élèves et personnel › Signatures) se signent dans l’espace de chaque personne : signature électronique simple (compte authentifié, nom tapé, case cochée, tracé facultatif, empreinte SHA-256 du texte) ; une signature ne se modifie ni ne s’efface, et une nouvelle version demande une nouvelle signature. Ce n’est pas une signature certifiée par un tiers (à faire valider par un juriste pour un contrat important). Données : `documents-signer`, `signatures`, et dans `admissions` : `cohorte`, `rang`, `offreLe`, `offreLimite`, `reponseOffre`.

**Sécurité et langue** : les bibliothèques du code QR sont servies par le site (`site/lib/`, licences dans `site/lib/LICENCES.txt`) ; la version d’un seul fichier pour claude.ai les charge de leur site avec une empreinte SRI. `outils/construire.js` ajoute une politique de sécurité (CSP) : le code ne vient que du site et de Firebase. **Double authentification** (Mon profil, administration et enseignants) : code d’une application (TOTP) ; il faut d’abord activer Identity Platform et le multifacteur TOTP dans la console Firebase (Authentication › Méthode de connexion › Multifacteur). **Anglais** : bouton FR | EN ; la page se traduit à l’affichage (`src/js/02-langue.js`) avec le dictionnaire `src/i18n/en/*.json`, réuni dans `site/en.js` et chargé seulement en anglais ; les données (noms, notes, messages) ne sont jamais traduites. `langManque()` dans la console liste les textes affichés sans traduction.

## Options : Stock et Compta

Le Stock et la Compta sont des **options** : chacune est un fichier à part (`options/stock.js`, `options/compta.js`). **Le fichier est là, l’option s’affiche ; pas de fichier, le site fonctionne sans elle** : pas d’entrée dans le menu, pas d’intercalaire « Équipement » dans le dossier d’un élève, pas de « Mon compte » ni de « Ma paie » dans le profil, pas de frais dans le dossier ENPQ ni de factures dans le rapport d’un service. Le Stock sans la Compta n’inscrit simplement pas de dépenses. Enlever un fichier ne supprime aucune donnée.

```
node outils/options.js               l’état de chaque option
node outils/options.js stock on      met le fichier
node outils/options.js stock off     l’enlève
```

Le hub fait la même chose (Projet › PompierNote). `node outils/construire.js` ne reconstruit que les fichiers présents ; le changement part sur GitHub avec le prochain envoi.

Le code est dans `src/options/<nom>/` et son branchement sur le site dans le dernier fichier de ce dossier (`addOption`). `src/js/02-options.js` décrit ce qu’une option peut fournir.

## Stock, compta, annonces, clôture de l’année

Paramètres, Stock et Compta ont un **menu à sections** : en les ouvrant, le menu de gauche montre leurs sections ; l’entrée en tête ramène au menu, sur la page d’avant.

- **Stock** (administration ; « Mon matériel » pour les enseignants) : le Stock s’ouvre sur **Aujourd’hui** : cinq gestes (Sortir, Rentrer, Scanner, Signaler un bris, Vérification du jour) et une liste **À faire** dont chaque ligne ouvre ce qu’il faut faire (vérification du jour, retours en retard, échéances dépassées, réparations ouvertes, à commander, péremptions, manquants). Menu : Inventaire (Habits et EPI, Appareils respiratoires, Outils et matériel, Consommables), Sorties et retours, Vérifications, Entretien (inspections et nettoyages, réparations), Équipement des élèves, Commandes et Rapports ; **Plus** regroupe les fiches d’objets, les emplacements, le comptage, le journal et les réglages. L’enseignant arrive sur **Mon matériel** : ce qu’il a sorti, sortir, rentrer, signaler un bris, la vérification du jour. La fenêtre d’un article montre d’abord son état et sa prochaine étape. **EPI (NFPA 1851)** : l’inspection annuelle est l’inspection avancée ; le nettoyage avancé a son échéance (12 mois, réglable) ; fin de vie à 10 ans ; chaque nettoyage, inspection avancée, exposition, bris et réparation entre dans le dossier de l’article (`hist`, recopié de `stock-mvt` par l’ordinateur de l’administration), à imprimer. Une inspection ou une vérification ratée ouvre la réparation d’office, sans doublon. « Préparer les commandes » fait un brouillon par fournisseur (consommables sous le seuil, fin de vie dans les 90 jours). Les rapports donnent le coût de l’équipement par élève et par cohorte (usure des dotations et consommables), repris dans la Compta. Aussi : fiches d’objets, étiquettes QR (`#stk=<id>`), scanner, emplacements, import CSV, actions en lot, kit d’aspirant, préparation des séances, fournisseurs, comptage. Code : `src/options/stock/` (`03-terrain.js` pour l’accueil, les gestes, les vérifications et le dossier NFPA).
- **Compta** (administration) : frais des élèves (tarifs par classe, échéances, paiements, réductions, reçus), factures (numérotées, taxes au besoin), paiements reçus, paie des instructeurs (heures réellement données × taux, relevés approuvés puis payés), achats et dépenses, budget par poste, rapports (par mois, coût par élève, coût par module) et exports CSV. Montants en cents dans la base.
- **Annonces** (Paramètres → Annonces) : un bandeau en haut des pages, pour tout le monde, un rôle ou des classes ; importance, dates, épinglage, bouton avec lien ; aussi dans la cloche.
- **Clôture de l’année** (Paramètres → Année scolaire) : l’année est copiée dans `archives` (le résumé) et `archives-parts` (le contenu en morceaux), puis l’horaire, les présences, les examens, la compta et les mouvements du stock de l’année sont retirés. Une archive se consulte avec tout le site, en lecture seule.
- **Profil** : l’enseignant voit ses relevés de paie, l’élève son équipement et ses frais dans l’onglet Moi de son espace (réglable dans Droits et accès). Ils ne lisent que leurs propres documents.

Données : `stock` (`aId` : l’élève ou la classe à qui l’article est attribué ; `modele` : sa fiche), `stock-mvt`, `stock-verif` (vérifications du jour : `{ liste, nom, date, par, items: [{ id, l, etat, note, article }], le, reps }`), `stock.hist` et `stock.netDer` (dossier NFPA), `stock-rep.auto`, `stock-modeles` (fiches d’objets), `stock-fourn`, `stock-cmd`, `stock-rep`, `stock-cpt`, `compta` (écritures `rev`, `dep`, `red`), `compta-factures`, `compta-paie` (`<mois>_<enseignant>`), `compta-reglages/ecole` (taxes, taux, budget ; administration seulement), `config/ecole.tarifs`, `config/ecole.stock`, `config/ecole.annonces`, `archives`, `archives-parts`.

## Formation, services incendie, confort

**Formation** (menu à sections ; « Évaluations » pour les enseignants, « Ma formation » pour les élèves) :

- **Grilles pratiques** : une grille par manœuvre (étapes, points critiques, seuil, temps limite, essais, autre évaluateur au deuxième essai, exigée ou non pour l’ENPQ). L’instructeur la remplit sur la tablette avec un chronomètre ; un point critique manqué fait échouer l’essai. L’évaluateur signe ; l’élève signe sur place ou plus tard dans son carnet. **Réussite en groupe** pour plusieurs élèves d’un coup.
- **Tout se crée dans le site** : un enseignant crée ses grilles (`grilles.ens`) et ajoute une épreuve physique (`config/ecole.formation.physique`), si `perms.grilles` le permet ; l’administration change les listes de choix dans Paramètres › Listes (`config/ecole.listes`, choix retirés dans `listes.anciens`) : types de séance ajoutés, postes de la Compta, tailles du Stock, types d’emploi… Une option ajoute ses listes avec `LISTES.push`. Les modèles d’annonce de l’école sont dans `config/ecole.annModeles`.
- **Carnets** : élèves × grilles pour chaque classe ; l’élève voit le sien. Option : niveau de maîtrise de 1 à 4.
- **Préalables** par module (grilles, modules, certificats valides) : avertissement dans la feuille de présences et dans la cloche. **Certificats** avec date d’expiration et alerte.
- **Dossier ENPQ** : conditions d’admission, ce qui manque, export des candidats prêts, frais d’examen ajoutés au compte (Compta), date d’inscription. **Relevé de formation** à imprimer.
- **Banque de questions** (ajout, import d’une liste collée) et **examens blancs** en ligne, chronométrés ; questions les plus ratées ; « S’entraîner ».
- **Correction sécurisée** : la bonne réponse et l’explication d’une question sont dans `questions-cles/<id>`, que l’élève ne peut pas lire. L’élève remet ses réponses ; un ordinateur du personnel ouvert sur le site calcule la note (dans la minute) et écrit le corrigé dans la tentative. Une tentative dont le temps est écoulé (durée + 2 minutes) est remise et corrigée d’office. Une question cochée **Entraînement** sert seulement à « S’entraîner » : sa réponse est lisible par l’élève, et elle n’est jamais tirée dans un examen blanc. Les questions d’avant ce changement (avec `bonne` dans le document) sont déplacées automatiquement à la première ouverture par l’administration.

**Services incendie** : rôle de compte « Service incendie » ; le service ne lit que son rapport (`rapports-service/<id>`, écrit par l’administration) : présence, résultats, carnet et dossier de ses recrues, ses factures.

**Hors ligne** : `sw.js` garde le site sur l’appareil (installé par `site/connexion.js`, pas dans claude.ai) ; la base Firestore garde ses données sur l’appareil (`site/firebase.js`) ; sans réseau, un avis s’affiche et les écritures n’attendent pas le serveur : elles partent au retour du réseau.

**Confort** : présence par **code QR** (feuille de présences ; l’élève scanne ou tape le code), **proposer des enseignants** (Affectations), recherche **Ctrl+K** (bouton sous le logo), **vues enregistrées** (épingle à côté de la cloche), **modification sur place** (crayon dans les listes d’élèves et du personnel).

Données : `grilles`, `evaluations`, `certificats/<élève>`, `dossiers-enpq/<élève>`, `questions` (`{ module, texte, choix, entr, maj, par }`, sans la réponse), `questions-cles` (`{ bonne, expl, entr }`), `ex-blancs`, `ex-tentatives` (`{ eleve, exam, groupe, q, r, debut, debutMs, duree, fin, auto, score, total, pct, corr: { b, x } }` ; l’élève n’écrit jamais `score`, `pct` ni `corr`, et ses réponses ne changent plus après la fin du temps), `presences-qr`, `rapports-service` ; réglages dans `config/ecole.formation` (certificats, préalables, pièces, frais, niveaux, services) ; `eleves.service`. Les règles de `firestore.rules` sont à jour.

**Accueil et photos** : on arrive sur l’**Accueil** en se connectant, et on y revient en cliquant sur le logo (`src/js/06-accueil.js`, `src/styles/07-accueil.css`) : la journée en ligne du temps, l’année scolaire, ce qui est à faire, les prochains examens. **Photo de profil** des élèves et du personnel : champ `photo` de `eleves/<id>` et `enseignants/<id>` (image JPEG carrée de 240 px, recadrée et allégée dans le navigateur, une quinzaine de Ko) ; seule l’administration la change. **Dossier de l’élève** : la fiche est une chemise à intercalaires ; les pièces d’admission reçues sont dans `eleves/<id>.docs` ({ clé : date de réception, vide si décochée }).

## Espace élève

Un compte élève (et l’aperçu « Élève » de l’administration) a son propre espace, fait à part du reste du site (`src/js/27-eleve.js`) : un bandeau marine et cinq onglets, **Accueil** (la semaine, les modules en cours), **Horaire** (semaine ou mois, à imprimer), **Examens** (à faire, prochains examens, derniers résultats, S’entraîner), **Formation** (évaluations à signer, heures, modules, grilles, certificats, dossier ENPQ, relevé) et **Moi** (présences, frais, documents d’admission, équipement, annonces, l’école). Sur un téléphone, les onglets passent en bas de l’écran. L’onglet ouvert est dans l’adresse (`#accueil`, `#formation`…).

- **Ses styles** (`src/js/27-eleve-styles.js`) vivent dans une ombre (*Shadow DOM*) : ceux du site ne s’y mêlent pas. Quand l’espace élève est ouvert, le cadre du site est caché (`src/styles/18-eleve.css`) ; les messages restent.
- **Les données** viennent du site (`eeDonnees()`) : l’horaire de la classe, les résultats, la formation, les annonces. Ce que l’élève fait (signer une évaluation, faire un examen blanc, « Je suis là ») s’enregistre comme ailleurs. L’aperçu de l’administration se regarde seulement.
- **Ses présences** : `presences/` ne se lit que par le personnel. Chaque feuille de présences enregistrée met donc à jour `presences-eleves/<élève>` (`{ j { <séance> : P|R|A|M }, maj }`), la copie que l’élève peut lire ; au plus une fois par semaine, l’administration rattrape les copies quand une page a chargé les présences de l’année. La fiche copiée dans le compte d’un élève porte aussi ses documents d’admission et son service parrain.

## Normes du Web et accessibilité

Le site suit les règles du cours IFT1005 (Design et développement Web) et les principes WCAG (perceptible, utilisable, compréhensible, robuste) :

- **HTML** : `<nav>` pour le menu, `<header>` pour la barre du titre, `<main>` pour le contenu, `<footer>` pour le pied de page (coordonnées de l’école, liens `tel:` et `mailto:`) ; les styles et les polices sont dans le `<head>` ; le titre de l’onglet nomme la page ouverte ; les sigles du métier passent par `abbr()` (`<abbr title>`).
- **Clavier** : le lien « Aller au contenu » paraît au premier Tab ; une rangée qu’on clique est un bouton (`xRow`, `rowOpen`) : si elle contient déjà des boutons, un bouton invisible à part l’ouvre, pour ne jamais mettre un contrôle dans un autre ; un tableau large qui défile prend le focus (`scrollKeys`).
- **CSS** : tailles de texte en `rem` (elles suivent la taille choisie dans le navigateur) ; pas de `style="…"` fixe dans le code (classes de `20-utilitaires.css`) ; `!important` seulement pour `[hidden]`, « moins d’animations », le glisser-déposer, l’impression et la coquille du téléphone.
- **Couleurs** : tout le texte atteint le contraste AA (4,5 pour 1) ; une information n’est jamais donnée par la couleur seule (texte caché pour les lecteurs d’écran) ; avec « moins d’animations » dans le système, aucune animation.
- **Lecture** : 75 caractères au plus par ligne dans les paragraphes ; pas de défilement horizontal sur téléphone.

`tests/steps.js` vérifie une partie de ces règles (vérifications « ift1005 »).

## Essayer le site sur cet ordinateur

Double-cliquez **`Lancer le site local.cmd`** (il faut Node.js) : le site s’ouvre à http://localhost:8080/demo.html. Fermez la fenêtre noire pour l’arrêter.

## Mettre la connexion en service (Firebase, gratuit)

1. Sur [console.firebase.google.com](https://console.firebase.google.com), **Ajouter un projet** (par exemple `caserne-ecole`). Google Analytics n’est pas nécessaire.
2. **Authentication** → **Commencer** → **Adresse e-mail/Mot de passe** → activer → **Enregistrer**.
3. **Authentication** → **Paramètres** → **Domaines autorisés** → **Ajouter un domaine** : `leocyfo.github.io`.
4. **Firestore Database** → **Créer une base de données** → mode **production** → région `northamerica-northeast1 (Montréal)`.
5. Dans [`firestore.rules`](firestore.rules), remplacer `courriel-de-l-administration@exemple.ca` (fonction `courrielInstallation`) par le courriel du compte qui fera la première installation. Seul ce courriel peut devenir propriétaire : quelqu’un qui trouverait le site avant vous ne peut pas s’en emparer. Puis **Firestore Database** → **Règles** : remplacer le contenu par celui du fichier → **Publier**.
6. **Paramètres du projet** (roue dentée) → **Vos applications** → icône **</>** (Web) → donner un nom → copier le bloc `firebaseConfig` dans [`config.js`](config.js).
7. Ouvrir le site : l’écran **Première installation** crée le compte de l’administration. Ensuite, **Charger l’exemple de l’Académie** remplit l’horaire 2026–2027, ou partez de zéro.

Le premier compte créé (avec le courriel de l’étape 5) devient l’administrateur ; l’écran de première installation disparaît ensuite.

## Version claude.ai

La page assemblée (`node outils/assembler.js page.html`) est aussi publiée comme artefact claude.ai. Là-bas, les comptes sont reliés à l’accès claude.ai de chaque personne (menu Partager) et il n’y a pas d’écran de connexion.

## Contenu du dépôt

```
index.html                  le site avec connexion (généré ; petit : il charge site/app.css et site/app.js)
demo.html                   la démo, avec connexion simulée (générée)
site/app.css, site/app.js   les styles et le code communs du site et de la démo (générés, avec une empreinte ?v=)
site/manifest.webmanifest   pour installer le site comme une application (icônes site/icone-*.png)
site/polices/               les polices Inter et Barlow (licence OFL), sans appel à Google Fonts
sw.js                       garde le site sur l’appareil pour l’ouvrir sans réseau
config.js                   réglages Firebase du site
firestore.rules             qui peut lire et modifier quoi (à publier dans Firebase)
site/connexion.js           écran de connexion et demandes de compte
site/firebase.js            branchement sur Firebase (connexion + base de données)
site/logo.svg, embleme.svg  logo de l’Académie des pompiers (en couleur, en blanc -blanc.svg, emblème seul) : menu, connexion, onglet, feuilles imprimées
demo/connexion-demo.js      connexion et base de données simulées de la démo (localStorage)
demo/donnees.js             données d’exemple (générées)
src/page.html               la coquille de la page (titre, structure, emplacement des styles et du code)
src/styles/NN-nom.css       les styles, un fichier par sujet (25 fichiers ; voir le tableau plus bas)
src/options/<nom>/          le code et les styles d’une option (stock, compta)
options/<nom>.js            le fichier d’une option, généré à partir de src/options/<nom>/
src/js/NN-nom.js            le code, un fichier par sujet (49 fichiers)
tests/                      tests automatiques (Chrome sans fenêtre)
outils/assembler.js         réunit les fichiers de src/ en une seule page
outils/construire.js        régénère index.html, demo.html, site/app.css, site/app.js, demo/donnees.js et options/
outils/serveur-local.js     petit serveur pour essayer le site sur cet ordinateur
.github/workflows/tests.yml lance les tests à chaque envoi sur GitHub
```

## Les fichiers source

La page est découpée par sujet. Les fichiers sont réunis dans l’ordre de leur numéro ; ceux du code partagent la même portée, comme s’ils étaient écrits à la suite.

| Fichier de `src/js/` | Contenu |
| --- | --- |
| `01-outils`, `02-etat`, `02-options` | petites fonctions communes, état de la page, chargement des options |
| `03-seances`, `04-stats-presence` | calcul des séances d’une journée, taux de présence |
| `05-horaire-rendu`, `06-horaire-pages` | le tableau de la semaine et les pages de l’horaire |
| `07-classes`, `08-eleves-fiches`, `09-personnel-heures` | pages Classes, Élèves (et fiches), Personnel et heures enseignées |
| `10-presences`, `11-examens`, `12-affectations` | présences, examens et résultats, affectation des enseignants |
| `12-affectations-auto` | proposer des enseignants pour les places à combler |
| `13-modules`, `14-reprises`, `15-locaux-equipements` | modules du programme, journées de reprise, locaux et équipements |
| `14-formation`, `14-questions`, `14-services`, `14-presence-qr` | formation (grilles, évaluations, carnets, préalables, certificats, dossier ENPQ, relevés), banque de questions et examens blancs, services incendie, présence par code QR |
| `16-import`, `17-historique`, `18-notifications`, `19-impression` | import d’élèves et copie d’horaire, historique, cloche, impression |
| `22-confort` | recherche Ctrl+K, vues enregistrées, modification sur place |
| `14-photos`, `14-qualifs`, `14-suivi`, `14-physique`, `22-admissions` | photos des évaluations, qualifications des instructeurs, élèves à suivre, condition physique, admission en ligne |
| `19-agenda`, `21-sauvegarde`, `22-confidentialite` | horaire en fichier .ics, sauvegarde complète et restauration, page Confidentialité et mot de passe |
| `27-eleve`, `27-eleve-styles` | l’espace élève : ses cinq onglets, ses données, ses styles (dans son ombre) |
| `29-mobile` | sur téléphone (jusqu’à 760 px) : onglets en bas selon le rôle, menu « Plus » en tuiles, sections en pastilles |
| `20-nouveautes`, `21-annee-parametres`, `21-annonces`, `21-archives`, `22-comptes` | Nouveautés, calendrier scolaire et paramètres, annonces, clôture de l’année et archives, comptes et profils |
| `23-cadre`, `24-tiroir` | menu, en-tête et rendu général ; panneau latéral |
| `25-enregistrement`, `26-evenements`, `27-glisser` | écritures dans la base ; clics et formulaires ; glisser-déposer |
| `28-donnees` | lecture de la base et démarrage |

| Fichier de `src/options/` | Contenu |
| --- | --- |
| `stock/01-outils`, `02-suivi`, `03-stock` | fiches d’objets, import, QR et scanner, emplacements, kits ; préparation, achats, réparations, comptage, rapports ; inventaire, dotations, inspections |
| `compta/01-compta` | frais des élèves, factures, paie, dépenses, budget, rapports |
| `stock/04-branchement`, `compta/02-branchement` | ce que l’option fournit au site : `addOption(…)` |
| `stock/01-stock.css`, `compta/01-compta.css` | les styles de l’option, dans son fichier |

| Fichier de `src/styles/` | Contenu |
| --- | --- |
| `01-base` | couleurs (bloc `:root` : rouge, menu, vert, orange, arrondis, ombres), police, couleurs des cours, petites classes utiles |
| `02-coquille` | menu de gauche, barre du titre, bandeau de démonstration, cloche et notifications |
| `03-controles` | boutons, champs, barre d’outils, étiquettes, puces de filtre, messages en bas (toasts) |
| `04-horaire` | tout le calendrier : semaine, cartes des cours, examens, corvées, barre de l’horaire, glisser-déposer |
| `05-panneaux` | panneaux, indicateurs, tableaux, listes, messages vides, impression |
| `06-fenetres-formulaires` | les fenêtres (5 formes), les formulaires, la prise des présences, les cases à cocher |
| `07-accueil` | la page d’accueil : la journée en ligne du temps, l’année scolaire, ce qui est à faire, les prochains examens |
| `07-comptes` à `12-fiches` | une page chacun : comptes, classes, examens et nouveautés, affectations et modules, élèves et résultats, fiches |
| `15-affichages` | affichages Liste, Cartes et Compact des listes |
| `16-parametres-annonces`, `17-formation`, `18-confort` | paramètres et annonces ; formation ; recherche Ctrl+K, vues enregistrées, modification sur place |
| `19-telephone` | ce qui change partout sur téléphone (chaque fichier finit aussi par ses propres règles de téléphone, jusqu’à 760 px) |
| `16-admissions`, `17-suivi-physique` | admissions ; élèves à suivre et condition physique |
| `16-sauvegarde`, `16-confidentialite` | restauration et bouton .ics, page Confidentialité |
| `18-eleve` | quand l’espace élève est ouvert, le cadre du site laisse toute la place |
| `20-mobile` | l’apparence du téléphone (Barlow, marine et rouge comme l’espace élève, fenêtres qui montent du bas) et la coquille de `29-mobile` |
| `20-utilitaires` | petites classes `u-…` (marges, largeurs de champ) qui remplacent les `style="…"` dans le code ; lu en dernier |

Pour ajouter un fichier, donnez-lui un numéro : `outils/assembler.js` prend tous les fichiers `NN-nom.js` et `NN-nom.css` dans l’ordre.

## Modifier la page

1. Modifiez le fichier concerné dans `src/js/`, `src/styles/` ou `src/options/` (ou `site/connexion.js`).
2. Régénérez : `node outils/construire.js`
3. Lancez les tests : `node tests/lancer.js`
4. Poussez le dépôt : GitHub Pages met le site à jour en une ou deux minutes, et GitHub relance les tests de son côté.

## Tests

Les tests tournent avec une date figée (vendredi 9 octobre 2026) : leurs dates restent valables. La base simulée peut refuser des lectures comme les vraies règles d’accès.

`node tests/lancer.js` construit les pages de test à partir de `src/` et les ouvre dans Chrome sans fenêtre (`node tests/lancer.js ac` ne lance que les pages dont le nom contient « ac ») :

- `test.html` et `test-ac.html` : un collège fictif et les données de l’Académie, parcours complet ;
- `test-lock-s.html` et `test-lock-t.html` : un élève et un enseignant qui ouvrent la page avec leur propre compte ;
- `test-opt.html`, `test-opt-s.html`, `test-opt-c.html`, `test-opt-2.html` : le site sans ses options, avec le Stock seul, avec la Compta seule, et avec les deux (les vrais fichiers, chargés de `tests/options/`) ;
- `test-phone.html` : la page dans un cadre de 390 × 844 px (un téléphone) : les 22 écrans des trois rôles ne dépassent pas de l’écran, les champs sont en 16 px, les textes en 12 px au moins, les boutons des présences font 44 px ;
- `test-auth-*.html` : la connexion avec un Firebase simulé (première installation, demande de compte, approbation, refus, connexion) et la démo (compte de démo, demande de compte).

La commande se termine en erreur s’il y a un échec, une erreur de la page ou une page qui ne termine pas. Sous Windows, `tests/lancer-tests.ps1` lance la même chose.

**À chaque envoi sur GitHub**, `.github/workflows/tests.yml` refait la même chose sur les serveurs de GitHub : il régénère le site, vérifie que `index.html`, `demo.html` et `options/` envoyés correspondent bien aux sources, puis lance toute la suite. Le résultat est dans l’onglet **Actions** du dépôt (coche verte ou croix rouge à côté de chaque envoi) ; en cas d’échec, les pages de résultats y sont jointes pendant sept jours.

Il faut Node.js et Google Chrome. Les vérifications suivent l’horaire d’exemple d’octobre 2026 : en dehors de cette période, certaines peuvent échouer sans que la page soit en cause.
