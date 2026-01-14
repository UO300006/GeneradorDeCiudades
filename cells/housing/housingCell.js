/**
 * Clase principal Housing: Orquestador que usa el patrón Strategy
 */
class Housing extends CityCell {
    constructor(points) {
        super(points);
        this.manzanas = [];
        this.urbanMonuments = [];
        this.forcedMonuments = new Map();

        this._generateManzanas();
        this._reserveMonuments();
    }

    draw() {
        // Limpiamos la lista de detección en cada frame para el hover
        this.urbanMonuments = []; 

        this.drawShape(color(190));

        const blocks = new HousingBlockSection(this);
        blocks.draw();

        this.drawShape(); // Contorno

        // Hover
        for (let m of this.urbanMonuments) {
            let d = dist(mouseX, mouseY, m.pos[0], m.pos[1]);
            if (d < 15) this._drawTooltip(m);
        }
    }

    _generateManzanas() {
        const { minX, minY, maxX, maxY } = this.getBounds();
        const w = maxX - minX;
        const h = maxY - minY;

        const voronoiEngine = new Voronoi();
        // Bounding box generoso para que las manzanas excedan el borde
        const bbox = { xl: -20, xr: w + 20, yt: -20, yb: h + 20 };

        const area = w * h;
        const numSites = max(4, floor(area / 5000));

        const sites = [];
        for (let i = 0; i < numSites; i++) {
            // Generamos sitios incluso un poco fuera de la celda para que las 
            // manzanas de los bordes sean rectas y completas
            sites.push({
                x: random(-10, w + 10),
                y: random(-10, h + 10)
            });
        }

        const diagram = voronoiEngine.compute(sites, bbox);

        this.manzanas = diagram.cells.map(cell => {
            const ppts = [];
            if (cell.halfedges.length > 0) {
                cell.halfedges.forEach(edge => {
                    const start = edge.getStartpoint();
                    ppts.push([start.x + minX, start.y + minY]);
                });
            }
            return ppts;
        }).filter(c => c.length > 2);
    }

    // Al terminar la función, 'voronoiEngine' muere y se libera la memoria

    _drawTooltip(m) {
        push();
        fill(0, 200);
        noStroke();
        rect(mouseX + 10, mouseY - 20, 80, 20, 5);
        fill(255);
        textSize(10);
        text(m.type + ": " + m.name, mouseX + 15, mouseY - 7);
        pop();
    }

    registerMonument(pos, type) {
        // Solo registrar si la lista está vacía o si este monumento no ha sido detectado ya
        // Usamos una pequeña tolerancia de distancia (5px)
        let alreadyRegistered = this.urbanMonuments.some(m => dist(m.pos[0], m.pos[1], pos[0], pos[1]) < 5);

        if (!alreadyRegistered) {
            this.urbanMonuments.push({
                pos: pos,
                type: type,
                name: NameGenerator.generate(type)
            });
        }
    }
    _reserveMonuments() {
    // Tomamos solo la cantidad definida en la configuración
    const maxCount = HOUSING_CELL.urbanMonuments.count;
    const allTypes = ["Bar", "Cine", "Medico", "Iglesia"];
    const typesToGenerate = allTypes.slice(0, maxCount); 
    
    let shuffledManzanas = [...this.manzanas].sort(() => Math.random() - 0.5);

    typesToGenerate.forEach((type, index) => {
        if (shuffledManzanas[index]) {
            this.forcedMonuments.set(index, type);
        }
    });
}
}