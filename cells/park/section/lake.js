/**
 * Clase que gestiona las secciones de los lagos
 */
class Lake {
  constructor(points) {
    this.points = points;
    this.seed = Math.random() * 1000;
  }

  /**
   * Dibuja el lago junto con su textura
   */
  draw() {
    push();
    noStroke();

    // 1. "Orilla"
    // Dibujamos un contorno "suave" que hace de transición entre el césped y el agua
    for (let i = 6; i > 0; i -= 2) {
      // Un tono tierra/arena suave
      stroke(100, 90, 70, 30); 
      strokeWeight(i * 1.5);
      noFill();
      beginShape();
      for (const [x, y] of this.points) vertex(x, y);
      endShape(CLOSE);
    }

    // 2. el agua
    noStroke();
    fill(30, 80, 120, 220); 
    beginShape();
    for (const [x, y] of this.points) vertex(x, y);
    endShape(CLOSE);

    // 3. Pequeños reflejos sutiles
    this.#_drawWaterDetail();
    pop();
  }

  /**
   * Genera los reflejos del agua
   */
  #_drawWaterDetail() {
    let bounds = this.#_getBounds();
    for (let i = 0; i < 10; i++) {
      let tx = lerp(bounds.minX, bounds.maxX, noise(this.seed + i));
      let ty = lerp(bounds.minY, bounds.maxY, noise(this.seed + i + 500));

      if (pointInPolygon([tx, ty], this.points)) {
        // Dibujamos pequeñas líneas de brillo horizontal
        let n = noise(tx * 0.1, ty * 0.1, frameCount * 0.02);
        stroke(255, 255, 255, 60 * n);
        strokeWeight(1);
        line(tx, ty, tx + 8 * n, ty);
      }
    }
  }

  /**
   * Calcula los límites mínimos y máximos en X e Y del conjunto de puntos
   * @returns El rectángulo envolvente que los contiene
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