class Building {
    constructor(polygon, height, baseColor, specialType = null) {
        this.polygon = polygon;
        this.height = height || 10;
        this.baseColor = baseColor;
        this.specialType = specialType; // "Bar", "Iglesia", "Medico", "Cine" o null
        this.seed = (polygon[0][0] * 123 + polygon[0][1] * 456);
        this.shadowOffset = { x: 2, y: 3 }; 
    }

    draw() {
        push();
        const hOffset = 2; // La profundidad visual de las paredes

        // 1. SOMBRA PROYECTADA
        fill(0, 40);
        noStroke();
        beginShape();
        for (let p of this.polygon) vertex(p[0] + this.shadowOffset.x, p[1] + this.shadowOffset.y);
        endShape(CLOSE);

        // 2. PAREDES
        let shadowSide = color(red(this.baseColor) * 0.7, green(this.baseColor) * 0.7, blue(this.baseColor) * 0.7);
        let lightSide = color(red(this.baseColor) * 0.9, green(this.baseColor) * 0.9, blue(this.baseColor) * 0.9);

        for (let i = 0; i < this.polygon.length; i++) {
            let p1 = this.polygon[i];
            let p2 = this.polygon[(i + 1) % this.polygon.length];
            fill(i % 2 === 0 ? shadowSide : lightSide);
            beginShape();
            vertex(p1[0], p1[1]); vertex(p2[0], p2[1]);
            vertex(p2[0], p2[1] - hOffset); vertex(p1[0], p1[1] - hOffset);
            endShape(CLOSE);
        }

        // 3. TECHO
        fill(this.baseColor);
        stroke(0, 60);
        strokeWeight(1);
        beginShape();
        for (let p of this.polygon) vertex(p[0], p[1] - hOffset);
        endShape(CLOSE);

        // 4. AZOTEA: Monumento o Detalles Aleatorios
        let cx = (this.polygon[0][0] + this.polygon[2][0]) / 2;
        let cy = (this.polygon[0][1] + this.polygon[2][1]) / 2 - hOffset;

        if (this.specialType) {
            this._drawSpecialRooftop(cx, cy);
        } else {
            this._drawRoofDetails(cx, cy);
        }
        pop();
    }

    _drawSpecialRooftop(x, y) {
        push();
        translate(x, y);
        
        // --- AJUSTE DE OPACIDAD ---
        // Definimos una opacidad de 180 (sobre 255) para que el icono sea algo traslúcido
        let iconAlpha = 200; 
        let c = color(this.baseColor);
        let iconColor = color(red(c), green(c), blue(c), iconAlpha);
        
        // Suavizamos el trazo para que no sea negro puro
        stroke(0, 100); 
        strokeWeight(0.8);
        fill(iconColor);

        if (this.specialType === "Iglesia") {
            strokeWeight(1);
            line(0, 0, 0, -6);
            line(-1.5, -4, 1.5, -4);
        } 
        else if (this.specialType === "Medico") {
            rectMode(CENTER);
            // Blanco traslúcido para la base
            fill(255, iconAlpha); 
            noStroke();
            rect(0, -1, 3, 1.5); 
            // Rojo menos saturado/traslúcido para la cruz
            fill(255, 0, 0, iconAlpha);
            rect(0, -4, 4.5, 1.2);
            rect(0, -4, 1.2, 4.5);
        } 
        else if (this.specialType === "Cine") {
            // Soporte más sutil
            fill(40, iconAlpha); noStroke();
            rectMode(CENTER);
            rect(0, -0.5, 1.2, 1.5); 
            
            fill(iconColor); 
            stroke(0, 100);
            rect(0, -3.5, 5.5, 4); 
            line(-1.5, -3.5, 1.5, -3.5);
        } 
        else if (this.specialType === "Bar") {
            rectMode(CENTER);
            fill(iconColor);
            rect(0, -2, 4.5, 4.5, 1);
            noFill(); 
            stroke(red(c), green(c), blue(c), iconAlpha);
            strokeWeight(1);
            arc(2.2, -2, 2.2, 2.5, -HALF_PI, HALF_PI);
        }
        pop();
    }

    _drawRoofDetails(cx, cy) {
        let typeChance = this._pRandom(10);
        if (typeChance > 0.7) this._drawHVAC(cx, cy);
        else if (typeChance > 0.4) this._drawWaterTank(cx, cy);
        else if (typeChance > 0.2) this._drawSkyLight(cx, cy);
    }

    _drawHVAC(x, y) {
        noStroke();
        fill(0, 50); rect(x - 1, y - 1, 4, 4); // Sombra
        fill(200); rect(x - 2, y - 2, 4, 4);   // Cuerpo
        stroke(100);
        line(x - 1, y - 1, x + 1, y - 1); // Rejilla
        line(x - 1, y, x + 1, y);
    }

    _drawWaterTank(x, y) {
        noStroke();
        fill(0, 50); ellipse(x + 1, y + 1, 4, 4); // Sombra
        fill(120, 130, 140); ellipse(x, y, 4, 4); // Base tanque
        fill(160, 170, 180); ellipse(x, y - 1, 4, 4); // Tapa tanque
    }

    _drawSkyLight(x, y) {
        fill(0, 40); rect(x - 2, y - 2, 5, 3); // Sombra
        fill(80, 100, 120); rect(x - 3, y - 3, 5, 3); // Cristal azulado
        stroke(255, 100);
        line(x - 3, y - 3, x + 2, y - 1); // Reflejo cristal
    }

    _pRandom(o) {
        let x = Math.sin(this.seed + o) * 10000;
        return x - Math.floor(x);
    }
}