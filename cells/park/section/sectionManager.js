/**
 * Se encargas de la gestión generacion y dibujo de las secciones
 * De querer ampliarse el proyecto debe refactorizarse para 
 * desacoplar los tipos de secciones de las secciones en si
 */
class SectionManager {
    constructor() {
        this.conf = PARK_CELL.subzones;
        this.subzones = [];
    }

    /**
     * Dibuja todas las secciones
     */
    draw() {
        for (const zone of this.subzones) {
            noStroke();
            zone.type.draw();
        }
    }
    /**
     * Genera las secciones
     * @param {int[2]} points - puntos del borde de poligono
     * @param {int[n][2]} nodes - puntos de poisson generados
     */
    generate(points, nodes) {
        const voronoi = new Voronoi();
        const xs = points.map(p => p[0]);
        const ys = points.map(p => p[1]);
        const padding = 500; 
        const bbox = {
            xl: Math.min(...xs) - padding,
            xr: Math.max(...xs) + padding,
            yt: Math.min(...ys) - padding,
            yb: Math.max(...ys) + padding
        };

        const numSites = Math.max(3, Math.floor(nodes.length));
        const shuffledNodes = nodes.slice().sort(() => Math.random() - 0.5);
        let sites = shuffledNodes.slice(0, numSites).map(p => ({ x: p[0], y: p[1] }));

        const diagram = voronoi.compute(sites, bbox);
        const types = this.#assignSubzoneTypes(diagram, sites);

        this.subzones = [];
        for (let i = 0; i < diagram.cells.length; i++) {
            const cell = diagram.cells[i];
            if (!cell || !cell.halfedges.length) continue;

            const rawPolygon = cell.halfedges.map(e => {
                const p = e.getStartpoint();
                return [p.x, p.y];
            });

            // 1. Recortamos los puntos que se salgan del polígono principal
            const finalPolygon = this.#clipPolygon(rawPolygon, points);

            if (finalPolygon.length < 3) continue;

            let typeObj;
            const t = types[i];
            if (t === "Grass") typeObj = new Grass(finalPolygon);
            else if (t === "Lake") typeObj = new Lake(finalPolygon);
            else typeObj = new Forest(finalPolygon);

            const center = [sites[i].x, sites[i].y];
            this.subzones.push({ polygon: finalPolygon, type: typeObj, center });
        }
    }

    /**
     * Recorta aquellos puntos que se salgan del polígono principal
     * @param {int[n][2]} subject - puntos de los ejes que representan al polígono 
     * @param {int[n][2]} clip - puntos a clipear. Aquellos que estén fuera del poligono se elminan 
     * @returns lista de puntos que quedan dentro del polígono
     */
    #clipPolygon(subject, clip) {
        // Determinamos la orientación del polígono de recorte una sola vez
        const isClockwise = this.#_isPolygonClockwise(clip);
        let outputList = subject;
        
        for (let j = 0; j < clip.length; j++) {
            const edgeStart = clip[j];
            const edgeEnd = clip[(j + 1) % clip.length];
            const inputList = outputList;
            outputList = [];
            
            if (inputList.length === 0) break;

            let s = inputList[inputList.length - 1];
            for (const e of inputList) {
                // Pasamos la orientación para que el test de "dentro/fuera" sea correcto
                if (this.#_isInside(e, edgeStart, edgeEnd, isClockwise)) {
                    if (!this.#_isInside(s, edgeStart, edgeEnd, isClockwise)) {
                        outputList.push(this.#_intersect(s, e, edgeStart, edgeEnd));
                    }
                    outputList.push(e);
                } else if (this.#_isInside(s, edgeStart, edgeEnd, isClockwise)) {
                    outputList.push(this.#_intersect(s, e, edgeStart, edgeEnd));
                }
                s = e;
            }
        }
        return outputList;
    }

    /**
     * Comprueba que 
     * @param {int[2]} p - punto a testear 
     * @param {int[2]} a - Inicio de la arista
     * @param {int[2]} b - Fin de la arista
     * @param {boolean} isClockwise - si el polígono es horario o no
     * @returns 
     */
    #_isInside(p, a, b, isClockwise) {
        // Test de producto vectorial para saber de qué lado de la arista está el punto
        const val = (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
        return isClockwise ? val <= 0 : val >= 0;
    }

    /**
     * Comprueba si un polígono está definido en sentido horario
     * @param {*} poly - polígono a testear
     * @returns boolean - true si es horario, false si es antihorario
     */
    #_isPolygonClockwise(poly) {
        let sum = 0;
        for (let i = 0; i < poly.length; i++) {
            const p1 = poly[i];
            const p2 = poly[(i + 1) % poly.length];
            sum += (p2[0] - p1[0]) * (p2[1] + p1[1]);
        }
        return sum > 0;
    }

    /**
     * Comprueba la intersección entre dos líneas
     * @param {int[2]} p1 - punto inicial línea 1 
     * @param {int[2]} p2 - punto final línea 1
     * @param {int[2]} p3 - punto inicial línea 2
     * @param {int[2]} p4 - punto final línea 2
     * @returns 
     */
    #_intersect(p1, p2, p3, p4) {
        const x1 = p1[0], y1 = p1[1], x2 = p2[0], y2 = p2[1];
        const x3 = p3[0], y3 = p3[1], x4 = p4[0], y4 = p4[1];
        const denom = (y4 - y3) * (x2 - x1) - (x4 - x3) * (y2 - y1);
        if (Math.abs(denom) < 0.000001) return p1;
        const ua = ((x4 - x3) * (y1 - y3) - (y4 - y3) * (x1 - x3)) / denom;
        return [x1 + ua * (x2 - x1), y1 + ua * (y2 - y1)];
    }

    /**
     * Se encarga de asignar a cada subzona su tipo
     */
    #assignSubzoneTypes(diagram, voronoiSites, options = {}) {
        const n = diagram.cells.length;
        // Todo empieza como Grass
        const types = Array(n).fill("Grass");
        const adjacency = Array(n).fill(0).map(() => []);

        const forestProbability = options.forestProbability || 0.65; 
        const neighborGrassThreshold = options.neighborGrassThreshold || 0.7;

        // --- Construir grafo de vecindad ---
        for (let i = 0; i < n; i++) {
            const cellI = diagram.cells[i];
            if (!cellI) continue;
            const pointsI = cellI.halfedges.map(e => e.getStartpoint());
            for (let j = i + 1; j < n; j++) {
            const cellJ = diagram.cells[j];
            if (!cellJ) continue;
            const pointsJ = cellJ.halfedges.map(e => e.getStartpoint());
            if (pointsI.some(p1 => pointsJ.some(p2 => p1.x === p2.x && p1.y === p2.y))) {
                adjacency[i].push(j);
                adjacency[j].push(i);
            }
            }
        }

        // --- Funcion que cuenta los vecinos de cada nodo ---
        const countNeighborsType = (idx, typeName) =>
            adjacency[idx].filter(n => types[n] === typeName).length;

        // --- Expande un cluster sobre Grass (Un cluster es iun conjunto de sectores de un tipo) ---
        const expandCluster = (startIdx, typeName, minSize, maxSize, avoidTypes = []) => {
            const cluster = [startIdx];
            const frontier = [startIdx];
            const targetSize = minSize + Math.floor(Math.random() * (maxSize - minSize + 1));
            types[startIdx] = typeName;

            while (frontier.length > 0 && cluster.length < targetSize) {
            const current = frontier.shift();
            const neighbors = adjacency[current].filter(n => {
                if (types[n] !== "Grass") return false; // solo sobre Grass
                for (const avoid of avoidTypes) {
                if (types[n] === avoid) return false; // no tocar otros clusters
                }

                // Debe tener mayoría de vecinos Grass para expandirse
                const grassNeighbors = countNeighborsType(n, "Grass") / (adjacency[n].length || 1);
                if (grassNeighbors < 0.7) return false;
                return true;
            });

            for (const n of neighbors) {
                if (Math.random() < 0.7) {
                types[n] = typeName;
                cluster.push(n);
                frontier.push(n);
                }
            }
            }

            return cluster;
        };

        // --- Expandir Grass alrededor de un cluster para generar caminos de grass---
        const expandGrassAround = (cluster, minGrass = 1, maxGrass = 3) => {
            let grassAdded = 0;
            const frontier = [...cluster];
            while (frontier.length > 0 && grassAdded < maxGrass) {
            const current = frontier.shift();
            const neighbors = adjacency[current].filter(n => types[n] === "Grass" && !cluster.includes(n));
            for (const n of neighbors) {
                if (grassAdded >= maxGrass) break;
                types[n] = "Grass";
                cluster.push(n);
                grassAdded++;
                frontier.push(n);
            }
            }
        };

        // --- Generar clusters iniciales minimos ---
        const generateSeeds = (typeName, numSeeds, minSize, maxSize, avoidTypes = []) => {
            const seeds = [];
            for (let i = 0; i < numSeeds; i++) {
            const candidates = types.map((t, idx) => t === "Grass" ? idx : -1).filter(x => x !== -1);
            if (candidates.length === 0) break;
            const startIdx = candidates[Math.floor(Math.random() * candidates.length)];
            const cluster = expandCluster(startIdx, typeName, minSize, maxSize, avoidTypes);
            expandGrassAround(cluster); // asegurar corredores
            seeds.push(cluster);
            }
            return seeds;
        };

        // --- Generamos las semillas iniciales sobre el grass ---
        generateSeeds("Forest", 2 + Math.floor(Math.random() * 3), 4, 10, ["Forest"]);
        generateSeeds("Lake", Math.floor(Math.random() * 3), 3, 6, ["Lake"]);

        // --- Rellenar Grass restante con clusters adicionales ---
        let unfilled = types.map((t, i) => t === "Grass" ? i : -1).filter(x => x !== -1);
        while (unfilled.length > 0) {
            const idx = unfilled.splice(Math.floor(Math.random() * unfilled.length), 1)[0];
            // Debe estar rodeado de suficiente Grass
            const neighbors = adjacency[idx];
            const grassNeighbors = neighbors.filter(n => types[n] === "Grass").length;
            if (grassNeighbors / (neighbors.length || 1) < neighborGrassThreshold) continue;

            const typeToExpand = "Forest"
            const avoidTypes = typeToExpand === "Forest" ? ["Forest"] : ["Lake"];
            expandCluster(idx, typeToExpand,
            typeToExpand === "Forest" ? 3 : 2,
            typeToExpand === "Forest" ? 8 : 5,
            avoidTypes
            );
            expandGrassAround([idx], 1, 2); // asegurar corredores
            unfilled = types.map((t, i) => t === "Grass" ? i : -1).filter(x => x !== -1);
        }

        return types;
    }

    // ---- Métodos usados por clases externas para dibujar caminos en función de la zona ----

    /**
     * Obtiene el tipo de sección en una posición dada
     * @param {int} x - corrdenada x del punto 
     * @param {int} y - coordenada y del punto
     * @returns 
     */
    getTypeAt(x, y) {
        for (const zone of this.subzones) {
            if (pointInPolygon([x, y], zone.polygon)) {
                if (zone.type instanceof Forest) return "Forest";
                if (zone.type instanceof Lake) return "Lake";
                if (zone.type instanceof Grass) return "Grass";
            }
        }
        return "Grass";
    }
}   