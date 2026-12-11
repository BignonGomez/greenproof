/* =========================================================
   GreenProof — Indicateurs
   ---------------------------------------------------------
   Chaque indicateur a une définition, une unité, une méthode
   de calcul et une source (fiche du catalogue).

   RÈGLE : tant que les données réelles ne sont pas publiées,
   les valeurs sont marquées demoValues: true et s'affichent
   avec l'étiquette « Valeurs DÉMO ». Elles ne sont jamais
   présentées comme réelles.

   better : "up" si une hausse est souhaitable, "down" sinon.
   chart  : "line" (évolution continue) ou "column" (valeurs annuelles).
   ========================================================= */
window.GP_INDICATORS = [
  {
    id: 'survie-plantations',
    name: 'Taux de survie des plantations',
    short: 'Part des arbres plantés encore vivants au relevé',
    theme: 'Forêts et couvert arboré',
    territory: 'Abomey-Calavi (pilote)',
    unit: '%',
    decimals: 0,
    better: 'up',
    chart: 'line',
    yMin: 0, yMax: 100,
    frequency: 'Annuelle, à chaque campagne de relevés',
    definition: 'Nombre d\'arbres vivants au relevé, divisé par le nombre d\'arbres plantés dans la même cohorte, multiplié par 100.',
    method: 'Comptage arbre par arbre lors des campagnes de terrain. Les arbres remplacés sont suivis comme une nouvelle cohorte.',
    limits: 'Indicateur proposé, à confirmer avec le porteur des données. Le taux dépend de l\'âge de la cohorte : ne comparer que des cohortes de même âge.',
    dataset: 'GP-0001',
    proposed: true,
    demoValues: true,
    series: [
      { x: '2021', v: 94 }, { x: '2022', v: 86 }, { x: '2023', v: 81 },
      { x: '2024', v: 78 }, { x: '2025', v: 77 }, { x: '2026', v: 75 }
    ]
  },
  {
    id: 'perte-couvert',
    name: 'Perte annuelle de couvert arboré (seuil 10 %)',
    short: 'Couvert arboré perdu chaque année, pixels ≥ 10 % de couvert en 2000',
    theme: 'Forêts et couvert arboré',
    territory: 'Bénin',
    unit: 'ha',
    decimals: 0,
    better: 'down',
    chart: 'column',
    yMin: 0,
    frequency: 'Annuelle',
    method: 'Dalles Global Forest Change v1.12 (Hansen et al., pixels d\'environ 30 m) découpées aux limites du Bénin (geoBoundaries). Surface de chaque pixel calculée selon sa latitude, puis agrégée par année de perte.',
    dataset: 'GP-0002',
    status: 'reserve',
    proposed: false,
    demoValues: false,
    definition: 'Somme des surfaces de pixels détectés en perte de couvert arboré au cours de l\'année, parmi ceux dont le couvert arboré en 2000 atteignait au moins 10 % (seuil proche de la définition FAO de la forêt). Total 2001–2024 : 818 184 ha, soit 9,1 % du couvert de 2000.',
    limits: 'Publié avec réserve, revue scientifique en attente. Une perte n\'est pas forcément une déforestation (coupes de plantations, feux, causes naturelles). Les regains ne sont pas déduits. Les fortes variations d\'une année à l\'autre et les évolutions de méthode entre versions imposent de comparer les années avec prudence.',
    series: (window.GP_GFC || { national: {} }).national['10'] || []
  },
  {
    id: 'perte-couvert-30',
    name: 'Perte annuelle de couvert arboré (seuil 30 %)',
    short: 'Couvert arboré perdu chaque année, pixels ≥ 30 % de couvert en 2000',
    theme: 'Forêts et couvert arboré',
    territory: 'Bénin',
    unit: 'ha',
    decimals: 0,
    better: 'down',
    chart: 'column',
    yMin: 0,
    frequency: 'Annuelle',
    method: 'Dalles Global Forest Change v1.12 (Hansen et al., pixels d\'environ 30 m) découpées aux limites du Bénin (geoBoundaries). Surface de chaque pixel calculée selon sa latitude, puis agrégée par année de perte.',
    dataset: 'GP-0002',
    status: 'reserve',
    proposed: false,
    demoValues: false,
    definition: 'Somme des surfaces de pixels détectés en perte de couvert arboré au cours de l\'année, parmi ceux dont le couvert arboré en 2000 atteignait au moins 30 % (réglage par défaut de Global Forest Watch). Total 2001–2024 : 48 451 ha, soit 28,5 % du couvert de 2000.',
    limits: 'Publié avec réserve, revue scientifique en attente. Au Bénin, le couvert dense (≥ 30 %) ne représente qu\'environ 2 % de la superficie : cet indicateur ignore la plupart des savanes boisées. À lire avec l\'indicateur au seuil de 10 %. Une perte n\'est pas forcément une déforestation ; les regains ne sont pas déduits.',
    series: (window.GP_GFC || { national: {} }).national['30'] || []
  },
  {
    id: 'oxygene-nokoue',
    name: 'Oxygène dissous moyen du lac Nokoué',
    short: 'Moyenne annuelle des mesures d\'oxygène dissous',
    theme: 'Eau',
    territory: 'Lac Nokoué',
    unit: 'mg/L',
    decimals: 1,
    better: 'up',
    chart: 'line',
    yMin: 0, yMax: 8,
    reference: { v: 5, label: 'Seuil indicatif : 5 mg/L' },
    frequency: 'Annuelle (moyenne de relevés mensuels)',
    definition: 'Moyenne annuelle des concentrations en oxygène dissous mesurées aux stations du lac.',
    method: 'Moyenne arithmétique des relevés mensuels de toutes les stations, après contrôle de l\'étalonnage des sondes.',
    limits: 'Données de démonstration. Le seuil de 5 mg/L est indicatif et doit être confirmé selon la réglementation applicable.',
    dataset: 'DEMO-0101',
    proposed: false,
    demoValues: true,
    series: [
      { x: '2019', v: 5.6 }, { x: '2020', v: 5.3 }, { x: '2021', v: 5.0 }, { x: '2022', v: 4.7 },
      { x: '2023', v: 4.9 }, { x: '2024', v: 4.6 }, { x: '2025', v: 4.8 }
    ]
  },
  {
    id: 'pluie-annuelle',
    name: 'Cumul annuel de pluie à Cotonou',
    short: 'Somme des précipitations journalières de l\'année',
    theme: 'Climat',
    territory: 'Cotonou',
    unit: 'mm',
    decimals: 0,
    better: null,
    chart: 'column',
    yMin: 0,
    frequency: 'Annuelle',
    definition: 'Somme des précipitations journalières relevées à la station au cours de l\'année civile.',
    method: 'Somme des relevés quotidiens ; une année est exclue si plus de 5 % des jours manquent.',
    limits: 'Données de démonstration. Une hausse ou une baisse n\'est ni « bonne » ni « mauvaise » : elle se lit avec les besoins en eau et les risques d\'inondation.',
    dataset: 'DEMO-0104',
    proposed: false,
    demoValues: true,
    series: [
      { x: '2014', v: 1240 }, { x: '2015', v: 1105 }, { x: '2016', v: 1390 }, { x: '2017', v: 1180 },
      { x: '2018', v: 1265 }, { x: '2019', v: 1420 }, { x: '2020', v: 1310 }, { x: '2021', v: 1150 },
      { x: '2022', v: 1360 }, { x: '2023', v: 1275 }, { x: '2024', v: 1205 }, { x: '2025', v: 1330 }
    ]
  },
  {
    id: 'carbone-sols',
    name: 'Carbone organique moyen des sols',
    short: 'Teneur moyenne mesurée sur les parcelles suivies',
    theme: 'Sols',
    territory: 'Bénin, Togo, Burkina Faso',
    unit: 'g/kg',
    decimals: 1,
    better: 'up',
    chart: 'line',
    yMin: 0, yMax: 14,
    frequency: 'Annuelle',
    definition: 'Moyenne des teneurs en carbone organique (horizon 0–30 cm) des parcelles prélevées dans l\'année.',
    method: 'Analyse en laboratoire des échantillons, moyenne des parcelles présentes toutes les années (panel constant).',
    limits: 'Données de démonstration. Les variations d\'une année à l\'autre restent souvent dans l\'incertitude de mesure.',
    dataset: 'DEMO-0106',
    proposed: false,
    demoValues: true,
    series: [
      { x: '2020', v: 8.9 }, { x: '2021', v: 9.1 }, { x: '2022', v: 9.0 }, { x: '2023', v: 9.4 }, { x: '2024', v: 9.6 }
    ]
  }
];
