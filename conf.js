// Te presento el fichero de configuraciones (Si me lo recomendó chatgpt y me gustó la idea)
// Aquí están las configuraciones generales.

// Para los tipos de celda
// De querer añadir nuevos tipos de celdas solo tenemos quew añadir aqui nombre del tipo, 
// nombre de la clase, probabilidad y constraint
// OJO: Las constraint son restricciones. Se añaden en cityFlat y añadir (cutremente) a los if del metodo checkConstraints de dicha clase
const CELL_TYPES = [
  {
    name: "park",
    class: Park,
    probability: 0.2,
    constraints: ["noAdjacentSame"]
  },
  {
    name: "housing",
    class: Housing,
    probability: 0.8,
    constraints: []
  }
];

// Para la configuración de los parques
const PARK_CELL = {
  entries: {
    // mínimo de entradas por parque
    entryMin: 3,
    // máximo de entradas por parque
    entryMax: 6,
    // distancia mínima entre entradas
    entryDistance: 10,
  },

  nodes: {
    poissonK: 30,
    // radio Poisson-disc (↑ = menos nodos)
    nodeRadius: 12
  },

  monuments: {
    // número de nodos de interés
    nInterestNodes: 3,
    minInterestDistance: 25,
    types: [
      { name: "Statue", probability: 0.4, color: [150, 150, 150] },
      { name: "Fountain", probability: 0.4, color: [100, 200, 255] },
      { name: "Bar", probability: 0.2, color: [200, 100, 50] }
    ]
  },

  path: {
    // grosor de los caminos
    pathStrokeWeight: 2,
  },

  sections: {
    lakeProbability: 0.33,
    grassProbability: 0.66,
    forestProbability: 1,
    forestDensity: 0.9
  },
};

// Para la configuración de las zonas residenciales
const HOUSING_CELL = {
  voronoi: {
    areaDivider: 5000,      // ↑ = menos manzanas por celda
    minSites: 4,
    bboxPadding: 20
  },

  blocks: {
    step: 8,               // Tamaño de la rejilla interna
    margin: 4,              // Espacio entre manzanas
    grassThreshold: 0.2,   // Cuánto césped hay en el centro (0 a 1)
    noiseScale: 0.1,
    noiseAmplitude: 10
  },

  buildings: {
    defaultHeight: 10,
    shadowOpacity: 40,
    shadowOffset: { x: 2, y: 3 },
    details: {
      hvacChance: 0.7,
      waterTankChance: 0.4,
      skyLightChance: 0.2
    }
  },

  urbanMonuments: {
    count: 4,
    types: [
      { name: "Bar", color: "#FF9800" },
      { name: "Cine", color: "#346edb" },
      { name: "Medico", color: "#E3F2FD" },
      { name: "Iglesia", color: "#FBC02D" }
    ]
}
};
