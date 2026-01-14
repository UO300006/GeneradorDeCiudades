/*
 * ----¿QUÉ HACE ESTA CLASE?----
 * Esta clase gestiona el pano general de la ciudad que después se subdividirá en bloques
 * Unicamente debe encargarse de crear un voronoi y, en cada "hueco" crar una cell de un tipo aleatorio
 */

class cityFlat {

  #cells;
  #edges;
  #types;

  // Establece los valores del voronoi y guardamos lo que nos interesa
  constructor() {
    // Configurar estilo
    voronoiSiteStrokeWeight(1);
    voronoiSiteStroke(0);
    voronoiSiteFlag(true);

    // Crear 15 sitios aleatorios separados 30px
    voronoiRndSites(15, 30);

    // Calcular el diagrama (sin jitter)
    voronoi(width, height, false);
  }

  /**
   * Mediante un voronoi dibuja los planos de la ciudad
   */
  drawFlat() {
    // Guardamos celdas y el diagrama
    this.#cells = voronoiGetCells();
    const diagram = voronoiGetDiagram();
    this.#edges = diagram.edges;

    // Ns q es esto pero ahí lo dejo, si hace falta ponlo como variable
    const ctx = canvas.getContext("2d");
    if (!diagram || !this.#cells) return;

    this.#types = this.#assignCellTypes();

    // Dibujamos
    this.#drawCells();
    this.#drawEdges();
  }

  /**
   * Asignar los tipos a las celdas y devuelve una lista en el mismo orden que
   * La de celdas con sus tipos
   * @param {Lista de "zonas/celdas" de la ciudad} cells 
   * @returns 
   */
  #assignCellTypes() {
    const result = new Array(this.#cells.length).fill(null);

    for (let i = 0; i < this.#cells.length; i++) {
      const points = this.#cells[i].filter(
        v => v && !isNaN(v[0]) && !isNaN(v[1])
      );
      if (points.length === 0) continue;

      const CellClass = this.#pickCellType(i, result);
      result[i] = new CellClass(points);
    }

    return result;
  }

  /**
   * 
   * @param El indice de la celda} index 
   * @param {Lista con con todos los tipos ya creados} result 
   * @returns 
   */
  #pickCellType(index, result) {
    for (const type of CELL_TYPES) {
      if (Math.random() > type.probability) continue;

      if (!this.#checkConstraints(type, index, result)) continue;

      return type.class;
    }

    // En caso de fallar todo le mete un housing
    return Housing;
  }
  
  /**
   * Te mira las restricciones extras que se le pueden añadir en configuraciones y las mira
   * Si no cumple se busca otro
   * @param {Tipo encontrado} type 
   * @param {Indice de celda} index 
   * @param {Todos los demás tipos} result 
   * @returns 
   */
  #checkConstraints(type, index, result) {
    if (!type.constraints) return true;

    for (const rule of type.constraints) {
      // Acomplamiento? Si, y del guapo. 
      // Si añadimos una norma en conf se añade a esta lista de ifs (Arraglelo con un patrón si te aburres)
      if (rule === "noAdjacentSame") {
        if (this.#hasAdjacentOfSameType(index, result, type.class)) {
          return false;
        }
      }
    }
    return true;
  }

  /**
   * Restricción para los parques, no puede estar adyacente a otro parque
   * @param {*} index 
   * @param {*} result 
   * @param {*} TypeClass 
   * @returns 
   */
  #hasAdjacentOfSameType(index, result, TypeClass) {
    const vecinos = voronoiNeighbors(index);
    return vecinos.some(v => result[v] instanceof TypeClass);
  }

  /**
   * Dibuja las celdas con sus partes correspondientes
   * @param {*} cells 
   * @param {*} colors 
   */
  // #drawCells(cells, colors) {
  //   stroke(0);
  //   strokeWeight(1);

  //   for (let i = 0; i < cells.length; i++) {
  //     const validPoints = cells[i].filter(v => v && !isNaN(v[0]) && !isNaN(v[1]));
  //     if (validPoints.length === 0) continue;

  //     // Relleno base
  //     drawCell(i, validPoints, colors);

  //     // === NUEVO: ruido perlin por celda ===
  //     drawPerlinInCell(validPoints, i * 10000);

  //   }
  // }

  /**
   * Dibuja las celdas con sus partes correspondientes
   */
  #drawCells() {
    for (const cell of this.#types) {
      if (cell) cell.draw();
    }
  }

  /**
   * Dibujar bordes, las carreteras
   * A ver quien las hace...
   * @param {Lista de "carreteras" de la ciudad} edges 
   */
  #drawEdges() {
    push();
    // 1. CAPA DE ASFALTO (La base oscura)
    stroke(45, 45, 50); // Gris asfalto muy oscuro
    strokeWeight(8);    // Ancho de la carretera
    strokeCap(ROUND);   // Bordes redondeados para uniones más suaves
    for (const e of this.#edges) {
        if (!e.va || !e.vb) continue;
        line(e.va.x, e.va.y, e.vb.x, e.vb.y);
    }

    // 2. CAPA DE TEXTURA (Grano del asfalto)
    // Usamos líneas de puntos muy finas y transparentes
    stroke(255, 15); 
    strokeWeight(1);
    for (const e of this.#edges) {
        if (!e.va || !e.vb) continue;
        this._drawRoadTexture(e.va, e.vb);
    }

    // 3. CAPA DE MARCAS VIALES (Línea central)
    stroke(200, 200, 180, 150); // Blanco hueso/amarillo suave
    strokeWeight(0.8);
    drawingContext.setLineDash([5, 8]); // [Largo de raya, Espacio] - Crea la línea discontinua
    for (const e of this.#edges) {
        if (!e.va || !e.vb) continue;
        line(e.va.x, e.va.y, e.vb.x, e.vb.y);
    }
    
    // IMPORTANTE: Resetear el dash para que no afecte a otros dibujos
    drawingContext.setLineDash([]);
    pop();
}

// Helper para añadir ruido/textura a la carretera
_drawRoadTexture(v1, v2) {
    let d = dist(v1.x, v1.y, v2.x, v2.y);
    for (let i = 0; i < d; i += 4) {
        let t = i / d;
        let x = lerp(v1.x, v2.x, t) + (random() - 0.5) * 4;
        let y = lerp(v1.y, v2.y, t) + (random() - 0.5) * 4;
        point(x, y);
    }
}

  // drawCell(i, validPoints, colors) {
  //   fill(colors[i]);
  //   beginShape();
  //   for (const [x, y] of validPoints) vertex(x, y);
  //   endShape(CLOSE);
  // }

  
// function drawPerlinInCell(validPoints, seed, sampleStep = 5, scale = 0.01) {
//     // --- 1. Bounding box ---
//     let minX = Infinity, maxX = -Infinity;
//     let minY = Infinity, maxY = -Infinity;

//     for (const [x, y] of validPoints) {
//       if (x < minX) minX = x;
//       if (x > maxX) maxX = x;
//       if (y < minY) minY = y;
//       if (y > maxY) maxY = y;
//     }

//     noiseSeed(seed);

//     noStroke();

//     // --- 2. Relleno con ruido Perlin clásico ---
//     for (let x = minX; x <= maxX; x += sampleStep) {
//       for (let y = minY; y <= maxY; y += sampleStep) {

//         // verificamos si el punto está dentro del polígono
//         if (!pointInPolygon([x, y], validPoints)) continue;

//         const n = noise(x * scale, y * scale);

//         // colores más suaves, continuidad real Perlin
//         const c = n * 255;

//         fill(c, 100);             // ligeramente transparente para suavizado visual
//         rect(x, y, sampleStep+1, sampleStep+1);
//       }
//     }
//   }
}


  function pointInPolygon(point, poly) {
    let [x, y] = point;
    let inside = false;

    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      let xi = poly[i][0], yi = poly[i][1];
      let xj = poly[j][0], yj = poly[j][1];

      const intersect = ((yi > y) !== (yj > y)) &&
        (x < (xj - xi) * (y - yi) / (yj - yi) + xi);

      if (intersect) inside = !inside;
    }
    return inside;
  }