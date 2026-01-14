class HousingBlockSection extends HousingSection {
    draw() {
        push();
        drawingContext.save();
        beginShape();
        for (const [x, y] of this.housing.points) vertex(x, y);
        endShape(CLOSE);
        drawingContext.clip();

        for (const manzana of this.manzanas) {
            this.drawInManzana(manzana);
        }
        this.housing.manzanas.forEach((manzana, index) => {
            this.drawInManzana(manzana, index); // Pasamos el índice
        });
        drawingContext.restore();
        pop();
    }


    drawInManzana(points, manzanaIndex) {
        const c = HOUSING_CELL.blocks;
        const step = c.step;
        const margin = c.margin;

        // Mirar si esta manzana tiene un monumento asignado
        const forcedType = this.housing.forcedMonuments.get(manzanaIndex);
        let monumentPlaced = false;

        let center = this._getCenter(points);
        const shiftedPoints = points.map(p => {
            let d = dist(center.x, center.y, p[0], p[1]);
            let ratio = (d - margin) / Math.max(1, d);
            return [lerp(center.x, p[0], ratio), lerp(center.y, p[1], ratio)];
        });

        const bounds = this._getPolygonBounds(shiftedPoints);
        let maxDist = this._getMaxDist(shiftedPoints, center);

        for (let x = bounds.minX; x <= bounds.maxX; x += step) {
            for (let y = bounds.minY; y <= bounds.maxY; y += step) {
                let cx = x + step / 2;
                let cy = y + step / 2;

                if (pointInPolygon([cx, cy], shiftedPoints)) {
                    let cellPoly = [[x, y], [x + step, y], [x + step, y + step], [x, y + step]];
                    let isPath = (Math.floor(x / step) % 4 === 0) || (Math.floor(y / step) % 4 === 0);
                    let dCenter = dist(cx, cy, center.x, center.y);

                    // 1. LOS CAMINOS MANDAN
                    if (isPath) {
                        new Pavement(cellPoly).draw();
                    }
                    // PRIORIDAD: Si toca monumento, dibujamos EDIFICIO ESPECIAL
                    else if (forcedType && !monumentPlaced && dCenter < step * 1.2) {
                        let mColor = color(HOUSING_CELL.urbanMonuments.types.find(t => t.name === forcedType).color);

                        // Pasamos el forcedType como cuarto parámetro
                        new Building(cellPoly, 15, mColor, forcedType).draw();

                        this.housing.registerMonument([cx, cy], forcedType);
                        monumentPlaced = true;
                    }
                    // Si no, comprobamos si toca césped
                    else if (dCenter < (maxDist * c.grassThreshold)) {
                        new HousingGrass(cellPoly).draw();
                    }
                    // Si no, edificio normal
                    else {
                        let bColor = color(140 + (x % 30), 140 + (y % 30), 155);
                        new Building(cellPoly, 10, bColor).draw();
                    }
                }
            }
        }
    }

    // Calcula el centroide promedio de un polígono
    _getCenter(points) {
        let cx = 0, cy = 0;
        points.forEach(p => { cx += p[0]; cy += p[1]; });
        return { x: cx / points.length, y: cy / points.length };
    }

    // Encuentra la distancia máxima desde el centro a cualquier vértice
    // Se usa para calcular el radio del jardín central
    _getMaxDist(points, center) {
        let maxD = 0;
        points.forEach(p => {
            let d = dist(center.x, center.y, p[0], p[1]);
            if (d > maxD) maxD = d;
        });
        return maxD;
    }

    // El buscador de límites que ya tenías, necesario para los bucles for (x, y)
    _getPolygonBounds(pts) {
        let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
        for (const [x, y] of pts) {
            minX = Math.min(minX, x); maxX = Math.max(maxX, x);
            minY = Math.min(minY, y); maxY = Math.max(maxY, y);
        }
        return { minX, maxX, minY, maxY };
    }

    _pickUrbanType(n) {
        if (n > 0.98) return "Iglesia";
        if (n > 0.96) return "Medico";
        if (n > 0.94) return "Cine";
        return "Bar";
    }

    _drawSpecialBuilding(poly, type) {
        const typeData = HOUSING_CELL.urbanMonuments.types.find(t => t.name === type);
        const mColor = color(typeData ? typeData.color : "#FFFFFF");

        // 1. EL EDIFICIO (La base real)
        let h = (type === "Iglesia") ? 20 : 12;
        new Building(poly, h, mColor).draw();

        // 2. EL ICONO EN LA AZOTEA
        let c = this._getCenter(poly);
        push();
        translate(c.x, c.y);

        // Nos situamos exactamente en la superficie del techo (Y negativo es hacia arriba)
        let roofLevel = -h;
        translate(0, roofLevel);

        // Dibujamos el icono pequeño "anclado"
        this._drawRooftopIcon(type, mColor);
        pop();
    }

    _drawRooftopIcon(type, mColor) {
        stroke(0);
        strokeWeight(1);

        // Pequeña sombra en la base del icono para que no parezca que flota
        fill(0, 50);
        noStroke();
        ellipse(0, 0, 6, 3);

        stroke(0);
        fill(mColor);

        if (type === "Iglesia") {
            // Una cruz o espira vertical sobre el edificio
            line(0, 0, 0, -8);
            line(-3, -5, 3, -5);
        }
        else if (type === "Medico") {
            // Cruz roja pequeña sobre un pedestal blanco
            fill(255);
            rectMode(CENTER);
            rect(0, -1, 4, 2); // pedestal
            fill(255, 0, 0);
            noStroke();
            rect(0, -5, 6, 1.5);
            rect(0, -5, 1.5, 6);
        }
        else if (type === "Cine") {
            // Un cartel rectangular (Billboard) en la azotea
            fill(40); // Soporte oscuro
            rectMode(CENTER);
            rect(0, -2, 1, 4);
            fill(mColor); // Pantalla de color
            stroke(0);
            rect(0, -6, 8, 5);
        }
        else if (type === "Bar") {
            // Icono de jarra apoyado directamente en el techo
            rectMode(CENTER);
            rect(0, -3, 6, 6, 1);
            noFill();
            stroke(mColor);
            strokeWeight(1.2);
            arc(3, -3, 3, 4, -HALF_PI, HALF_PI);
        }
    }

}