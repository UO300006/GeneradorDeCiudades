class Pavement {
  constructor(points) {
    this.points = points;
    this.seed = (points[0][0] * 731 + points[0][1] * 197);
    
    // Variación de color suave para evitar el "banding"
    let gray = 185 + (this._pRandom(50) * 10);
    this.baseColor = color(gray, gray - 2, gray - 4); 
    
    this.details = [];
    this._generate();
  }

  _generate() {
    for (let i = 0; i < 4; i++) {
      this.details.push({
        x: this._pRandom(i), 
        y: this._pRandom(i + 7),
        size: 0.8 + this._pRandom(i + 14) * 1.2,
        type: this._pRandom(i + 21)
      });
    }
  }

  draw() {
    push();
    
    // 1. DIBUJAR BASE SOLAPADA
    // Usamos stroke del mismo color que fill para eliminar la línea de separación
    fill(this.baseColor);
    stroke(this.baseColor);
    strokeWeight(0.5); // "Sella" la unión entre cuadraditos
    
    beginShape();
    // Expandimos ligeramente los vértices (0.5px) para evitar huecos
    for (let i = 0; i < this.points.length; i++) {
        let p = this.points[i];
        let offX = (i === 1 || i === 2) ? 0.5 : -0.5;
        let offY = (i === 2 || i === 3) ? 0.5 : -0.5;
        vertex(p[0] + offX, p[1] + offY);
    }
    endShape(CLOSE);

    // 2. DETALLES (Sin bisel para que no genere líneas de rejilla)
    // Solo dibujamos los puntos de textura
    for (let d of this.details) {
      let px = lerp(this.points[0][0], this.points[2][0], d.x);
      let py = lerp(this.points[0][1], this.points[2][1], d.y);
      
      if (d.type > 0.7) {
        stroke(255, 100); // Grano claro suave
        strokeWeight(d.size);
      } else {
        stroke(50, 60);   // Poro oscuro suave
        strokeWeight(d.size * 0.7);
      }
      point(px, py);
    }
    
    pop();
  }

  _pRandom(o) {
    let x = Math.sin(this.seed + o) * 10000;
    return x - Math.floor(x);
  }
}