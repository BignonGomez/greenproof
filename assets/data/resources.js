/* =========================================================
   GreenProof — Ressources : guides, protocoles, glossaire, publications
   ---------------------------------------------------------
   Les publications sont des références réelles, vérifiées
   (DOI résolus, métadonnées Crossref, 10 décembre 2026).
   Les protocoles GreenProof ne sont pas encore rédigés :
   ils sont annoncés avec le statut « En préparation ».
   ========================================================= */
window.GP_RESOURCES = {

  guides: [
    {
      id: 'trouver-citer',
      title: 'Trouver et citer un jeu de données',
      summary: 'Chercher dans le catalogue, lire une fiche et citer correctement la source.',
      audience: 'Tous publics',
      minutes: 4,
      image: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=800&q=75',
      steps: [
        ['Cherchez par mot-clé ou par filtre', 'Dans le catalogue, tapez un thème, un lieu ou un format, puis affinez avec les filtres : territoire, période, statut ou licence.'],
        ['Vérifiez le statut avant tout usage', '« Validé » signifie que les contrôles sont réussis. « Publié avec réserve » signale une limite à lire. « En cours de vérification » invite à la prudence.'],
        ['Lisez la méthode et les limites', 'La fiche détaille comment les données ont été produites, avec quelles unités, et ce qu\'elles ne permettent pas de conclure.'],
        ['Respectez la licence', 'CC BY 4.0 autorise la réutilisation avec attribution. CC BY-NC interdit l\'usage commercial. Une licence « Restreinte » demande une autorisation.'],
        ['Citez la source', 'Reprenez la citation suggérée de la fiche et ajoutez l\'identifiant GreenProof (par exemple GP-0002) ainsi que la date de consultation.']
      ]
    },
    {
      id: 'lire-carte',
      title: 'Lire une carte et ses couches',
      summary: 'Activer des couches, interpréter une légende et éviter les conclusions hâtives.',
      audience: 'Tous publics',
      minutes: 3,
      image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&q=75',
      steps: [
        ['Activez une couche à la fois', 'Commencez par une seule couche, lisez sa légende, puis superposez-en d\'autres. Réglez l\'opacité pour voir le fond de carte.'],
        ['Regardez la source et la date', 'Sous la carte, chaque couche active affiche son producteur et sa date. Une carte de 2015 ne décrit pas la situation de 2026.'],
        ['Tenez compte de la résolution', 'Un pixel de 30 m ne montre pas un arbre isolé. Plus on zoome, plus l\'incertitude relative augmente.'],
        ['Mesure n\'est pas cause', 'Une perte de couvert arboré ne dit pas pourquoi les arbres ont disparu. GreenProof n\'attribue jamais automatiquement un changement à une intervention.']
      ]
    },
    {
      id: 'preparer-contribution',
      title: 'Préparer ses données avant de contribuer',
      summary: 'Les vérifications qui accélèrent le contrôle de votre dépôt.',
      audience: 'Contributeurs',
      minutes: 5,
      image: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=800&q=75',
      steps: [
        ['Vérifiez vos droits', 'Assurez-vous de pouvoir partager les données et choisissez une licence. En cas de doute, indiquez-le : le contrôle administratif vous aidera.'],
        ['Utilisez un format ouvert', 'Privilégiez CSV pour les tableaux, GeoJSON ou GeoTIFF pour les données géographiques, et PDF pour les rapports.'],
        ['Documentez unités et coordonnées', 'Une colonne = une variable avec son unité. Coordonnées en WGS 84 (latitude, longitude en degrés décimaux).'],
        ['Décrivez la méthode et les limites', 'Protocole, matériel, dates de relevé, lacunes connues : ces éléments conditionnent la revue scientifique.'],
        ['Signalez les données sensibles', 'Positions d\'espèces menacées, données personnelles ou communautaires : signalez-les pour qu\'elles soient protégées ou agrégées.']
      ]
    }
  ],

  protocols: [
    { id: 'P-01', title: 'Suivi des plantations d\'alignement', summary: 'Relevé arbre par arbre : identification, état sanitaire, survie, hauteur. Fiche de terrain et format de saisie.', related: 'GP-0001', status: 'En préparation' },
    { id: 'P-02', title: 'Modèle de métadonnées pour le dépôt', summary: 'Champs obligatoires et recommandés d\'une fiche : source, méthode, unités, licence, limites, contacts.', related: null, status: 'En préparation' },
    { id: 'P-03', title: 'Contrôle technique des données géographiques', summary: 'Vérification des formats, des systèmes de coordonnées, des géométries et des doublons.', related: null, status: 'En préparation' },
    { id: 'P-04', title: 'Traitement des données sensibles', summary: 'Règles d\'agrégation, de floutage et d\'accès restreint, notamment pour les espèces menacées et les données communautaires.', related: null, status: 'En préparation' }
  ],

  glossary: [
    ['Agrégation', 'Regroupement de données détaillées en ensembles plus larges (par exemple des mailles de 0,5°) pour protéger des informations sensibles ou simplifier la lecture.'],
    ['Attribution', 'Mention obligatoire de l\'auteur ou du producteur d\'une donnée lors de sa réutilisation.'],
    ['CARE (principes)', 'Principes pour la gouvernance des données issues de peuples et de communautés : bénéfice collectif, autorité de contrôle, responsabilité et éthique.'],
    ['CC BY 4.0', 'Licence Creative Commons qui autorise toute réutilisation, y compris commerciale, à condition de citer la source.'],
    ['Cohorte', 'Ensemble d\'éléments suivis ensemble depuis un même point de départ, par exemple les arbres plantés la même année.'],
    ['Couche', 'Jeu de données géographiques affichable sur une carte, superposable à d\'autres.'],
    ['Couvert arboré', 'Part de la surface du sol couverte par la canopée des arbres, souvent exprimée en pourcentage par pixel.'],
    ['CSV', 'Format de tableau en texte simple, lisible par tous les tableurs et logiciels.'],
    ['DOI', 'Identifiant numérique pérenne d\'une publication ou d\'un jeu de données, qui permet de le retrouver et de le citer.'],
    ['FAIR (principes)', 'Principes pour des données faciles à trouver, accessibles, interopérables et réutilisables.'],
    ['GeoJSON', 'Format ouvert de données géographiques vectorielles (points, lignes, polygones) en texte.'],
    ['GeoTIFF', 'Format d\'image géoréférencée, utilisé pour les données raster comme les images satellitaires.'],
    ['Géoréférencement', 'Association d\'une donnée à une position sur la Terre grâce à des coordonnées.'],
    ['Incertitude', 'Marge dans laquelle se situe probablement la valeur réelle d\'une mesure.'],
    ['Indicateur', 'Mesure suivie dans le temps, avec une définition, une unité et une méthode de calcul explicites.'],
    ['Interopérabilité', 'Capacité de données ou de systèmes à fonctionner ensemble grâce à des formats et des standards communs.'],
    ['Jeu de données', 'Ensemble cohérent de données produit selon une même méthode, décrit par une fiche.'],
    ['Landsat', 'Programme de satellites d\'observation de la Terre (NASA et USGS) dont les images servent notamment au suivi des forêts.'],
    ['Licence', 'Conditions juridiques de réutilisation d\'une donnée.'],
    ['Métadonnées', 'Informations qui décrivent une donnée : source, date, méthode, unités, licence, limites.'],
    ['ODbL', 'Licence ouverte pour les bases de données : réutilisation libre avec attribution et partage des améliorations dans les mêmes conditions.'],
    ['Perte de couvert arboré', 'Disparition détectée de la canopée sur un pixel, quelle qu\'en soit la cause (coupe, feu, maladie, tempête).'],
    ['Pixel', 'Plus petite unité d\'une image raster. Dans Global Forest Change, un pixel couvre environ 30 m × 30 m.'],
    ['Placette', 'Surface délimitée sur le terrain où l\'on réalise des mesures d\'inventaire.'],
    ['Résolution spatiale', 'Taille du plus petit élément distinguable sur une carte ou une image.'],
    ['Statut de validation', 'Étape de contrôle atteinte par un jeu de données : validé, publié avec réserve, en cours de vérification ou accès restreint.'],
    ['Taux de survie', 'Part des individus plantés ou suivis encore vivants à une date donnée, en pourcentage.'],
    ['WGS 84', 'Système de coordonnées géographiques mondial utilisé par le GPS.']
  ],

  publications: [
    {
      kind: 'Article scientifique',
      title: 'High-Resolution Global Maps of 21st-Century Forest Cover Change',
      authors: 'Hansen, M. C., Potapov, P. V., Moore, R. et al.',
      venue: 'Science, 342(6160), 850–853',
      year: 2013,
      url: 'https://doi.org/10.1126/science.1244693',
      linkLabel: 'DOI 10.1126/science.1244693',
      why: 'Méthode de référence du jeu Global Forest Change (GP-0002), utilisé sur la carte et pour l\'indicateur de perte de couvert arboré.'
    },
    {
      kind: 'Article scientifique',
      title: 'The FAIR Guiding Principles for scientific data management and stewardship',
      authors: 'Wilkinson, M. D., Dumontier, M., Aalbersberg, IJ. J. et al.',
      venue: 'Scientific Data, 3, 160018',
      year: 2016,
      url: 'https://doi.org/10.1038/sdata.2016.18',
      linkLabel: 'DOI 10.1038/sdata.2016.18',
      why: 'Fondement du principe « Données FAIR » de GreenProof.'
    },
    {
      kind: 'Article scientifique',
      title: 'The CARE Principles for Indigenous Data Governance',
      authors: 'Carroll, S. R., Garba, I., Figueroa-Rodríguez, O. L. et al.',
      venue: 'Data Science Journal, 19, 43',
      year: 2020,
      url: 'https://doi.org/10.5334/dsj-2020-043',
      linkLabel: 'DOI 10.5334/dsj-2020-043',
      why: 'Fondement du principe « Respect des communautés (CARE) » de GreenProof.'
    },
    {
      kind: 'Jeu de données',
      title: 'Global Forest Change 2000–2024, version 1.12',
      authors: 'University of Maryland, Hansen et al.',
      venue: 'Page officielle de téléchargement',
      year: null,
      url: 'https://storage.googleapis.com/earthenginepartners-hansen/GFC-2024-v1.12/download.html',
      linkLabel: 'Accéder aux données',
      why: 'Version utilisée pour la couche de perte de couvert arboré de la carte.'
    },
    {
      kind: 'Plateforme référencée',
      title: 'GBIF — Global Biodiversity Information Facility',
      authors: 'Réseau international GBIF',
      venue: 'Infrastructure mondiale de données sur la biodiversité',
      year: null,
      url: 'https://www.gbif.org',
      linkLabel: 'gbif.org',
      why: 'GreenProof référence et complète GBIF pour la biodiversité, sans le remplacer.'
    }
  ]
};
