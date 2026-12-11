/* =========================================================
   GreenProof — Couches de la carte
   ---------------------------------------------------------
   Chaque couche est reliée à une fiche du catalogue (dataset).
   Source, date, statut et mention DÉMO viennent de cette fiche :
   ils ne sont jamais recopiés ici.

   RÈGLE : les couches liées à une fiche DÉMO sont fictives.
   Les positions précises d'espèces menacées ne sont jamais
   affichées : seule une grille agrégée l'est.
   ========================================================= */
(() => {
  const pt = (lat, lng, props) => ({ type: 'Feature', geometry: { type: 'Point', coordinates: [lng, lat] }, properties: props });
  const cell = (lat, lng, size, props) => ({
    type: 'Feature',
    geometry: { type: 'Polygon', coordinates: [[[lng, lat], [lng + size, lat], [lng + size, lat + size], [lng, lat + size], [lng, lat]]] },
    properties: props
  });

  window.GP_BASEMAPS = [
    {
      id: 'plan', name: 'Plan',
      url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
      attribution: 'Fond : © Esri et contributeurs'
    },
    {
      id: 'satellite', name: 'Satellite',
      url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      attribution: 'Imagerie : © Esri, Maxar, Earthstar Geographics'
    },
    {
      id: 'gris', name: 'Neutre',
      url: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}',
      attribution: 'Fond : © Esri'
    }
  ];

  window.GP_LAYERS = [
    /* ---------- Jeux réels ou pilotes ---------- */
    {
      id: 'gfc-perte',
      dataset: 'GP-0002',
      name: 'Perte de couvert arboré 2001–2024',
      group: 'Forêts et couvert arboré',
      kind: 'tiles',
      url: 'https://storage.googleapis.com/earthenginepartners-hansen/tiles/gfc_v1.12/loss_alpha/{z}/{x}/{y}.png',
      attribution: 'Perte de couvert arboré : Hansen/UMD/Google/USGS/NASA, CC BY 4.0',
      maxNativeZoom: 12,
      opacity: 0.85,
      visible: true,
      legend: [{ color: '#ff3d6e', label: 'Perte détectée entre 2001 et 2024 (pixel de 30 m)' }],
      note: 'Tuiles officielles Global Forest Change v1.12. Une perte ne distingue pas déforestation, exploitation ou perturbation naturelle.'
    },
    {
      id: 'gfc-departements',
      dataset: 'GP-0002',
      name: 'Perte de couvert par département (2001–2024)',
      group: 'Forêts et couvert arboré',
      kind: 'geojson',
      style: { color: '#d2622a' },
      strokeColor: '#ffffff',
      visible: false,
      opacity: 0.75,
      legend: [
        { color: '#fbe3cf', label: 'Moins de 5 % du couvert 2000 perdu' },
        { color: '#f2a66e', label: '5 à 10 %' },
        { color: '#d2622a', label: '10 à 15 %' },
        { color: '#8a3410', label: '15 % ou plus' }
      ],
      colorBy: (p) => { const v = p['Part du couvert 2000 perdue, seuil 10 % (%)']; return v < 5 ? '#fbe3cf' : v < 10 ? '#f2a66e' : v < 15 ? '#d2622a' : '#8a3410'; },
      fillBy: () => 0.75,
      note: 'Seuil de couvert arboré en 2000 : 10 %. Publié avec réserve. Une perte n\'est pas forcément une déforestation ; les regains ne sont pas déduits.',
      data: (window.GP_GFC || {}).departements || { type: 'FeatureCollection', features: [] }
    },
    {
      id: 'pilote-abomey-calavi',
      dataset: 'GP-0001',
      name: 'Plantations d\'alignement : synthèse par axe (Abomey-Calavi)',
      group: 'Forêts et couvert arboré',
      kind: 'geojson',
      style: { color: '#2f3a22' },
      visible: true,
      legend: [
        { color: '#3d7a1e', label: '90 % ou plus des arbres en bon état' },
        { color: '#c98a12', label: '50 à 90 %' },
        { color: '#b3261e', label: 'Moins de 50 %' }
      ],
      colorBy: (p) => { const v = p['En bon état (%)']; return v >= 90 ? '#3d7a1e' : v >= 50 ? '#c98a12' : '#b3261e'; },
      radiusBy: (p) => 6 + Math.sqrt(p['Arbres inventoriés']),
      note: 'Un point par axe, placé au centre des relevés ; taille proportionnelle au nombre d\'arbres. Les positions des arbres individuels ne sont pas publiées. Inventaire de juillet 2026, publié avec réserve.',
      data: (window.GP_AC || {}).axes || { type: 'FeatureCollection', features: [] }
    },

    /* ---------- Couches DÉMO (fictives) ---------- */
    {
      id: 'demo-eau-nokoue',
      dataset: 'DEMO-0101',
      name: 'Qualité de l\'eau — lac Nokoué',
      group: 'Eau',
      kind: 'geojson',
      style: { color: '#2b7bb9' },
      visible: true,
      legend: [
        { color: '#2b7bb9', label: 'O₂ dissous ≥ 5 mg/L' },
        { color: '#e2b84b', label: 'O₂ dissous < 5 mg/L' }
      ],
      colorBy: (p) => (p['O₂ dissous (mg/L)'] >= 5 ? '#2b7bb9' : '#e2b84b'),
      data: { type: 'FeatureCollection', features: [
        pt(6.452, 2.402, { Station: 'N1', 'O₂ dissous (mg/L)': 5.8, 'Turbidité (NTU)': 18, 'Salinité (PSU)': 6.1 }),
        pt(6.431, 2.447, { Station: 'N2', 'O₂ dissous (mg/L)': 4.6, 'Turbidité (NTU)': 27, 'Salinité (PSU)': 9.4 }),
        pt(6.405, 2.481, { Station: 'N3', 'O₂ dissous (mg/L)': 4.1, 'Turbidité (NTU)': 31, 'Salinité (PSU)': 12.0 }),
        pt(6.463, 2.470, { Station: 'N4', 'O₂ dissous (mg/L)': 6.2, 'Turbidité (NTU)': 15, 'Salinité (PSU)': 4.8 }),
        pt(6.418, 2.420, { Station: 'N5', 'O₂ dissous (mg/L)': 5.1, 'Turbidité (NTU)': 22, 'Salinité (PSU)': 8.3 }),
        pt(6.440, 2.503, { Station: 'N6', 'O₂ dissous (mg/L)': 3.9, 'Turbidité (NTU)': 35, 'Salinité (PSU)': 10.7 })
      ] }
    },
    {
      id: 'demo-mangroves-ouidah',
      dataset: 'DEMO-0103',
      name: 'Observations des mangroves — Ouidah',
      group: 'Littoral et mangroves',
      kind: 'geojson',
      style: { color: '#1f8a70' },
      visible: false,
      legend: [
        { color: '#1f8a70', label: 'Régénération' },
        { color: '#c0392b', label: 'Coupe' },
        { color: '#7f8c8d', label: 'Déchets' }
      ],
      colorBy: (p) => ({ 'Régénération': '#1f8a70', 'Coupe': '#c0392b', 'Déchets': '#7f8c8d' }[p.Catégorie] || '#1f8a70'),
      data: { type: 'FeatureCollection', features: [
        pt(6.343, 2.052, { Catégorie: 'Régénération', Date: '2026-03-14' }),
        pt(6.338, 2.071, { Catégorie: 'Coupe', Date: '2026-04-02' }),
        pt(6.346, 2.088, { Catégorie: 'Régénération', Date: '2026-05-21' }),
        pt(6.335, 2.104, { Catégorie: 'Déchets', Date: '2026-06-09' }),
        pt(6.341, 2.119, { Catégorie: 'Coupe', Date: '2026-07-17' }),
        pt(6.349, 2.036, { Catégorie: 'Régénération', Date: '2026-08-30' })
      ] }
    },
    {
      id: 'demo-lama',
      dataset: 'DEMO-0102',
      name: 'Placettes d\'inventaire — forêt de la Lama',
      group: 'Biodiversité',
      kind: 'geojson',
      style: { color: '#4f7a28' },
      visible: false,
      legend: [{ color: '#4f7a28', label: 'Placette (rayon 20 m), taille selon la densité' }],
      radiusBy: (p) => 5 + p['Densité (tiges/ha)'] / 120,
      data: { type: 'FeatureCollection', features: [
        pt(6.951, 2.112, { Placette: 'L-01', 'Espèces ligneuses': 14, 'Densité (tiges/ha)': 620 }),
        pt(6.962, 2.141, { Placette: 'L-02', 'Espèces ligneuses': 9, 'Densité (tiges/ha)': 410 }),
        pt(6.944, 2.168, { Placette: 'L-03', 'Espèces ligneuses': 17, 'Densité (tiges/ha)': 780 }),
        pt(6.973, 2.183, { Placette: 'L-04', 'Espèces ligneuses': 11, 'Densité (tiges/ha)': 530 }),
        pt(6.935, 2.131, { Placette: 'L-05', 'Espèces ligneuses': 7, 'Densité (tiges/ha)': 300 })
      ] }
    },
    {
      id: 'demo-especes',
      dataset: 'DEMO-0105',
      name: 'Espèces menacées — grille agrégée',
      group: 'Biodiversité',
      kind: 'geojson',
      style: { color: '#9a2e22' },
      visible: false,
      legend: [{ color: '#9a2e22', label: 'Nombre d\'observations par maille de 0,5°', shape: 'square' }],
      note: 'Données sensibles : les positions précises sont masquées. Seul le nombre d\'observations par maille est affiché.',
      fillBy: (p) => Math.min(0.15 + p.Observations / 40, 0.7),
      data: { type: 'FeatureCollection', features: [
        cell(10.9, 1.2, 0.5, { Maille: 'A', Observations: 21 }),
        cell(10.9, 1.7, 0.5, { Maille: 'B', Observations: 12 }),
        cell(11.4, 2.2, 0.5, { Maille: 'C', Observations: 17 }),
        cell(11.9, 2.7, 0.5, { Maille: 'D', Observations: 6 }),
        cell(6.8, 2.0, 0.5, { Maille: 'E', Observations: 4 })
      ] }
    },
    {
      id: 'demo-pluvio',
      dataset: 'DEMO-0104',
      name: 'Pluviométrie — stations du sud',
      group: 'Climat',
      kind: 'geojson',
      style: { color: '#24557f' },
      visible: false,
      legend: [{ color: '#24557f', label: 'Station, taille selon le cumul annuel moyen' }],
      radiusBy: (p) => 4 + (p['Cumul annuel moyen (mm)'] - 900) / 60,
      data: { type: 'FeatureCollection', features: [
        pt(6.370, 2.430, { Station: 'Cotonou', 'Cumul annuel moyen (mm)': 1310 }),
        pt(6.497, 2.605, { Station: 'Porto-Novo', 'Cumul annuel moyen (mm)': 1240 }),
        pt(6.363, 2.085, { Station: 'Ouidah', 'Cumul annuel moyen (mm)': 1180 }),
        pt(6.665, 2.151, { Station: 'Allada', 'Cumul annuel moyen (mm)': 1120 }),
        pt(6.640, 1.717, { Station: 'Lokossa', 'Cumul annuel moyen (mm)': 1090 }),
        pt(7.185, 1.991, { Station: 'Abomey', 'Cumul annuel moyen (mm)': 1060 }),
        pt(7.178, 2.066, { Station: 'Bohicon', 'Cumul annuel moyen (mm)': 1070 }),
        pt(6.980, 2.664, { Station: 'Pobè', 'Cumul annuel moyen (mm)': 1150 })
      ] }
    },
    {
      id: 'demo-sols',
      dataset: 'DEMO-0106',
      name: 'Carbone organique des sols',
      group: 'Sols',
      kind: 'geojson',
      style: { color: '#8a5a00' },
      visible: false,
      legend: [
        { color: '#d9a441', label: '< 8 g/kg' },
        { color: '#a86f12', label: '8 à 12 g/kg' },
        { color: '#5e3c06', label: '> 12 g/kg' }
      ],
      colorBy: (p) => { const v = p['Carbone organique (g/kg)']; return v < 8 ? '#d9a441' : v <= 12 ? '#a86f12' : '#5e3c06'; },
      data: { type: 'FeatureCollection', features: [
        pt(9.337, 2.630, { Site: 'Parakou', 'Carbone organique (g/kg)': 9.4 }),
        pt(10.304, 1.380, { Site: 'Natitingou', 'Carbone organique (g/kg)': 7.1 }),
        pt(7.530, 2.430, { Site: 'Zagnanado', 'Carbone organique (g/kg)': 12.8 }),
        pt(7.533, 1.127, { Site: 'Atakpamé (Togo)', 'Carbone organique (g/kg)': 13.5 }),
        pt(9.551, 1.186, { Site: 'Kara (Togo)', 'Carbone organique (g/kg)': 8.6 }),
        pt(12.371, -1.520, { Site: 'Ouagadougou (Burkina Faso)', 'Carbone organique (g/kg)': 4.9 }),
        pt(11.177, -4.297, { Site: 'Bobo-Dioulasso (Burkina Faso)', 'Carbone organique (g/kg)': 6.3 })
      ] }
    }
  ];
})();
