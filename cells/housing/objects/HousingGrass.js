class HousingGrass {
    constructor(poly) {
        this.poly = poly;
        // Semilla determinista basada en posición para que no cambie en cada frame
        this.seed = (poly[0][0] * 587 + poly[0][1] * 127);
        this.cx = (poly[0][0] + poly[2][0]) / 2;
        this.cy = (poly[0][1] + poly[2][1]) / 2;
        
        this.details = [];
        this._generateDetails();
    }

    _generateDetails() {
        // En una celda de 12px, 3-5 detalles son suficientes
        let n = floor(this._pRandom(1) * 3) + 3; 
        for (let i = 0; i < n; i++) {
            this.details.push({
                // Posición relativa al centro de la celda
                ox: (this._pRandom(i) - 0.5) * 8,
                oy: (this._pRandom(i + 5) - 0.5) * 8,
                size: this._pRandom(i + 10) * 1.5 + 1,
                // 15% de probabilidad de flor, igual que la clase Grass
                type: this._pRandom(i + 20) > 0.85 ? 'flower' : 'blade'
            });
        }
    }

    draw() {
        push();
        // 1. FONDO: El mismo verde luminoso (180, 220, 120) de tu clase Grass
        noStroke();
        fill(180, 220, 120); 
        beginShape();
        for (const p of this.poly) vertex(p[0], p[1]);
        endShape(CLOSE);

        // 2. DETALLES
        for (let d of this.details) {
            let px = this.cx + d.ox;
            let py = this.cy + d.oy;

            if (d.type === 'flower') {
                fill(255, 255, 220, 230);
                noStroke();
                ellipse(px, py, d.size, d.size);
            } else {
                // Briznas suaves
                stroke(140, 180, 90, 150);
                strokeWeight(0.8);
                line(px, py, px, py - d.size);
            }
        }
        pop();
    }

    _pRandom(o) {
        let x = Math.sin(this.seed + o) * 10000;
        return x - Math.floor(x);
    }
}