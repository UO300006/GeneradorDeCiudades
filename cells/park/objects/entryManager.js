/**
 * Clase encargada de gestionar las entradas del parque
 */
class EntryManager {
    constructor() {
        this.conf = PARK_CELL.entries;
        this.entries = [];
    }

    /**
     * Genera las entradas del parque
     * @param {int[][2]} borderPoints - puntos que representan los vertices de la celda en que se quieren sacar entradas
     */
    generate(borderPoints) {
        // Aleatoriamente tomamos un numero de entradas entre min y max (configurable)
        const numEntries = Math.floor(Math.random() * (this.conf.entryMax - this.conf.entryMin + 1)) + this.conf.entryMin;
        const selected = [];

        // Calculamos el centro aproximado del polígono para saber hacia dónde es "adentro", para dibujarla más adelante
        let centerX = 0;
        let centerY = 0;
        borderPoints.forEach(p => {
            centerX += p[0];
            centerY += p[1];
        });
        centerX /= borderPoints.length;
        centerY /= borderPoints.length;

        let attempts = 0;
        while (selected.length < numEntries && attempts < 100) {
            const candidate = borderPoints[Math.floor(Math.random() * borderPoints.length)];
            const minDistance = this.conf.entryDistance;

            if (selected.every(p => distance(p, candidate) > minDistance)) {
                
                // --- LÓGICA DE DESPLAZAMIENTO HACIA ADENTRO ---
                // 1. Calculamos el vector desde el punto del borde hacia el centro
                let vx = centerX - candidate[0];
                let vy = centerY - candidate[1];
                
                // 2. Normalizamos el vector (lo hacemos de longitud 1)
                let mag = Math.sqrt(vx * vx + vy * vy);
                vx /= mag;
                vy /= mag;

                // 3. Empujamos el punto hacia adentro para que se vea y no quede dentro de la carretera
                const offset = 8; 
                const pushedPoint = [
                    candidate[0] + vx * offset,
                    candidate[1] + vy * offset
                ];

                selected.push(pushedPoint);
            }
            attempts++;
        }
        this.entries = selected;
    }

    /**
     * Dibuja TODAS las entradas. Pasa el diseño a #_drawEntryDesign()
     */
    draw() {
        for (const entry of this.entries) {
            this.#_drawEntryDesign(entry[0], entry[1]);
        }
    }

    /**
     * Pinta las entradas 
     * @param {int} x - coordenada x de la entrada
     * @param {int} y - coordenada y de la entrada
     */
    #_drawEntryDesign(x, y) {
        push();
        
        // 1. Efecto de "Abanico" de entrada
        // Dibujamos un círculo que une la carretera con el interior del parque
        noStroke();
        for (let i = 24; i > 12; i -= 4) {
            fill(100, 80, 60, 50);
            ellipse(x, y, i, i);
        }

        // 2. Base de la entrada (Plaza de piedra)
        fill(170, 170, 160); 
        ellipse(x, y, 14, 14); 

        // 3. Dibujamos un patrón de rectángulos pequeños que parecen baldosas
        fill(80);
        rectMode(CENTER);
        rect(x, y, 6, 2, 1);
        rect(x, y - 3, 5, 2, 1);
        rect(x, y + 3, 5, 2, 1);

        // 4. Añadimos un puntito amarillo para simular una luz (Aunque casi ni se aprecia)
        this.#_drawBollard(x - 8, y - 2);
        this.#_drawBollard(x + 8, y + 2);

        pop();
    }

    /**
     *  Método auxiliar para no repetir código de los postes 
     * */
    #_drawBollard(bx, by) {
        // Sombra del poste
        fill(0, 50);
        ellipse(bx + 1, by + 1, 4, 4);
        
        // Cuerpo del poste
        fill(40);
        stroke(100);
        strokeWeight(0.5);
        ellipse(bx, by, 4, 4);
        
        // Luz de la baliza (punto brillante)
        noStroke();
        fill(255, 200, 0, 200);
        ellipse(bx, by, 1.5, 1.5);
    }

    /**
     * @returns {int[n][2]} entries - devuelve las entradas del parque para trabajar con ellas
     */
    getEntries() {
        return this.entries;
    }
}