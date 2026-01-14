/**
 * Clase encargada de la creaciónd de arboles en los forest
 */
class TreeManager {
  constructor(polygon, density) {
    this.polygon = polygon;
    this.trees = [];
    this.density = constrain(density, 0.05, 1.0);

    // Parámetros de densidad
    this.minDist = map(this.density, 0, 1, 30, 5);
    this.maxTrees = Math.floor(map(this.density, 0, 1, 10, 800));
    
    // OPTIMIZACIÓN: Grid Espacial. Si no iba demasiado lento
    this.cellSize = this.minDist / Math.sqrt(2);
    this.grid = []; 
  }

  /**
   * Genera los arboles basandose en poisson
   */
  generate() {
    this.trees = [];
    const bbox = this.#_getBBox();
    
    // Inicializar grid vacío para el área del bbox
    const cols = Math.ceil((bbox.maxX - bbox.minX) / this.cellSize);
    const rows = Math.ceil((bbox.maxY - bbox.minY) / this.cellSize);
    this.grid = new Array(cols * rows).fill(null);

    let attempts = 0;
    // Bajamos un poco los intentos máximos; con el grid es mucho más eficiente
    let maxAttempts = this.maxTrees * 5; 

    while (this.trees.length < this.maxTrees && attempts < maxAttempts) {
      let candidate = [
        random(bbox.minX, bbox.maxX),
        random(bbox.minY, bbox.maxY)
      ];

      // 1. Check
      if (this.#_isInside(candidate, this.polygon)) {
        
        // 2. Check ultra-rápido: Grid Espacial
        const col = Math.floor((candidate[0] - bbox.minX) / this.cellSize);
        const row = Math.floor((candidate[1] - bbox.minY) / this.cellSize);
        
        if (this.#_isFarEnough(candidate, col, row, cols, rows)) {
          const treeData = {
            x: candidate[0],
            y: candidate[1],
            size: random(3, 7),
            color: this.#_getTreeColor()
          };
          
          this.trees.push(treeData);
          // Guardar
          this.grid[col + row * cols] = treeData;
        }
      }
      attempts++;
    }
  }

  /**
   * Comprueba solo los vecinos inmediatos en el grid (máx. 9 celdas)
   * @param {[number, number]} p - Punto a comprobar [x, y]
   * @param {number} col - Columna actual en el grid
   * @param {number} row - Fila actual en el grid
   * @param {number} cols - Número total de columnas
   * @param {number} rows - Número total de filas
   * @returns {boolean} - True si está a distancia suficiente
   */
  #_isFarEnough(p, col, row, cols, rows) {
    for (let i = -1; i <= 1; i++) {
      for (let j = -1; j <= 1; j++) {
        const c = col + i;
        const r = row + j;
        if (c >= 0 && c < cols && r >= 0 && r < rows) {
          const neighbor = this.grid[c + r * cols];
          if (neighbor && dist(p[0], p[1], neighbor.x, neighbor.y) < this.minDist) {
            return false;
          }
        }
      }
    }
    return true;
  }

  /**
   * Calcula los valores mínimo y máximo de X e Y a partir de sus vértices 
   * para obtener el rectángulo que lo contiene.
   * @returns Devuelve la caja delimitadora (bounding box) del polígono
   */
  #_getBBox() {
    const xs = this.polygon.map(p => p[0]);
    const ys = this.polygon.map(p => p[1]);
    return {
      minX: Math.min(...xs), maxX: Math.max(...xs),
      minY: Math.min(...ys), maxY: Math.max(...ys)
    };
  }

  /**
   * Método auxiliar para ver si un punto está dentro de un polígono
   * @param {int[2]} point 
   * @param {int[n][2]} vs - puntos del polígnono
   * @returns 
   */
  #_isInside(point, vs) {
    let x = point[0], y = point[1];
    let inside = false;
    for (let i = 0, j = vs.length - 1; i < vs.length; j = i++) {
      let xi = vs[i][0], yi = vs[i][1];
      let xj = vs[j][0], yj = vs[j][1];
      let intersect = ((yi > y) != (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi);
      if (intersect) inside = !inside;
    }
    return inside;
  }

  /**
   * Genera el color del arbol
   * @returns color de los arboles
   */
  #_getTreeColor() {
    const r = random(60, 90);
    const g = random(110, 140);
    const b = random(40, 60);
    return color(r, g, b, 230);
  }

  /**
   * Dibuja los arboles
   */
  draw() {
    noStroke();
    for (let i = 0; i < this.trees.length; i++) {
      const t = this.trees[i];
      
      // 1. Sombra del árbol (una elipse negra muy suave desplazada)
      fill(0, 0, 0, 40);
      ellipse(t.x + 1, t.y + 1, t.size, t.size);
      
      // 2. Copa del árbol
      fill(t.color);
      ellipse(t.x, t.y, t.size, t.size);
      
      // 3. Brillo de la copa (un detalle simple para dar volumen)
      // Dibujamos un círculo más pequeño y claro arriba a la izquierda
      fill(255, 255, 255, 40);
      ellipse(t.x - t.size*0.2, t.y - t.size*0.2, t.size * 0.4, t.size * 0.4);
    }
  }
}