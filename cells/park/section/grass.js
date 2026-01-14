/**
 * Gestiona las secciones de césped
 */
class Grass {
  constructor(points) {
    this.points = points;
    this.seed = Math.random() * 1000;
    this.details = [];
    this.#_generateDetails();
  }

  /**
   * Se encarga de generar los detalles de grass. Estos se precalculan
   */
  #_generateDetails() {
    let bounds = this.#_getBounds();
    for (let i = 0; i < 50; i++) {
      let px = lerp(bounds.minX, bounds.maxX, Math.random());
      let py = lerp(bounds.minY, bounds.maxY, Math.random());
      
      if (pointInPolygon([px, py], this.points)) {
        this.details.push({
          x: px,
          y: py,
          size: Math.random() * 2 + 1,
          type: Math.random() > 0.85 ? 'flower' : 'blade'
        });
      }
    }
  }

  /**
   * Dibuja las zonas de césped
   */
  draw() {
    push();
    noStroke();
    fill(180, 220, 120); 
    
    beginShape();
    for (const [x, y] of this.points) vertex(x, y);
    endShape(CLOSE);

    this.#_drawDetails();
    pop();
  }

  /**
   * Dibuja los detalles del césped
   */
  #_drawDetails() {
    for (let d of this.details) {
      push();
      if (d.type === 'flower') {
        // Flores blancas con un toque de brillo para resaltar sobre el verde claro
        fill(255, 255, 220, 230);
        noStroke();
        ellipse(d.x, d.y, d.size, d.size);
      } else {
        // Briznas en un verde medio-claro para mantener la suavidad
        stroke(140, 180, 90, 120); 
        strokeWeight(0.8);
        line(d.x, d.y, d.x - 0.5, d.y - d.size);
        line(d.x, d.y, d.x + 0.5, d.y - d.size);
      }
      pop();
    }
  }

  /**
   * Obtiene la bounding box de la figura
   * @returns bbx
   */
  #_getBounds() {
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const [x, y] of this.points) {
      if (x < minX) minX = x; if (x > maxX) maxX = x;
      if (y < minY) minY = y; if (y > maxY) maxY = y;
    }
    return { minX, maxX, minY, maxY };
  }
}