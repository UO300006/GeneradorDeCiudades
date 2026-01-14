/**
 * Gestiona los diferentes tipos de monumentos de un parque
 */
class MonumentManager {
    constructor() {
        this.conf = PARK_CELL.monuments;
        this.interestNodes = [];
    }

    /**
     * se encarga de decidir cuales serán los puntos de interés y de qué tipo
     * @param {int[n][2]} nodes - Conjunto de puntos de entre los que se escoge los puntos de interés
     */
    generate(nodes) {
        const numInterest = Math.min(this.conf.nInterestNodes, nodes.length);
        const minInterestDistance = this.conf.minInterestDistance;
        this.interestNodes = [];

        const shuffledNodes = nodes.slice().sort(() => Math.random() - 0.5);

        for (const candidate of shuffledNodes) {
            const tooClose = this.interestNodes.some(
                m => dist(m.pos[0], m.pos[1], candidate[0], candidate[1]) < minInterestDistance
            );

            if (!tooClose) {
                const typeData = this.#_pickType();
                // El nombre sería util si llegamos a añadir tooltips con los nombres
                this.interestNodes.push({
                    pos: candidate,
                    type: typeData.name,
                    name: NameGenerator.generate(typeData.name),
                    color: typeData.color,
                    // Esta propiedad estaba diseñada parar funcionar con un tooltipi
                    // Debido a tiempo y fallos no se llegó a implementar
                    // El tooltip mostraría el nombre que aparece en la propiedad name
                    hover: false
                });

                if (this.interestNodes.length >= numInterest) break;
            }
        }
    }

    /**
     * Decide el tipo del monumento
     * @returns Tipo de monumento seleccionado
     */
    #_pickType() {
        let rand = Math.random();
        let cumulative = 0;
        for (const type of this.conf.types) {
            cumulative += type.probability;
            if (rand < cumulative) return type;
        }
        return this.conf.types[0];
    }

    /**
     * Dibuja los monumentos.
     */
    draw() {
            let activeMonument = null;

            // 1. Dibujar iconos y detectar hover
            for (const m of this.interestNodes) {
                // Aumentamos un poco el área de detección para que sea más cómodo (15px)
                let d = dist(mouseX, mouseY, m.pos[0], m.pos[1]);
                m.hover = (d < 15); 
                
                if (m.hover) activeMonument = m;

                this.#_drawIcon(m);
            }
        }

    /**
     * Dibuja el icono en función del tipo de monumento
     * Debido a la sencillez de estos todo se encuentra dentro de la propia clase
     * aunque debieran estar en una a parte
     * @param {boolean} m - representa si tiene hover o no 
     */
    #_drawIcon(m) {
        push();
        // Efecto visual: si hay hover, el icono brilla o se agranda
        let s = m.hover ? 1.3 : 1.0; 
        translate(m.pos[0], m.pos[1]);
        scale(s);

        fill(m.color);
        stroke(m.hover ? 255 : 0);
        strokeWeight(m.hover ? 2 : 1);

        if (m.type === "Statue") rect(-4, -4, 8, 8);
        else if (m.type === "Fountain") ellipse(0, 0, 10, 10);
        else if (m.type === "Bar") rect(-6, -3, 12, 6);
        pop();
    }

    /**
     * Devuelve el atributo nodes de la clase
     * @returns int[n][2] lista de nodos de interés
     */
    getNodes() {
        return this.interestNodes.map(m => m.pos);
    }
}