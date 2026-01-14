/**
 * Clase encargada de la gestión de caminos
 * De querer ampliar el proyecto también debe refactorizarse para desacoplar el camino y la sección
 */
class PathManager {
    constructor() {
        this.edges = [];
        this.sectionManager = null;
        this.conf = PARK_CELL.paths || { pathColor: [100, 80, 60], pathStrokeWeight: 2 };
    }

    /**
     * Indica al camino la seccion sobre la que se encuentra
     * @param {SectionManager} sm - manejador de secciones
     */
    setSectionManager(sm) {
        this.sectionManager = sm;
    }

    /**
     *  Convertimos todo a objetos simples con índices para acceso rápido
     * @param {int[2]} p - posición 
     * @param {string} type - tipo de la celda
     * @param {int} index - índice
     * @returns 
     */
    #_getPos(p, type, index) {
        if (!p) return null;
        return {
            x: p.x !== undefined ? p.x : p[0],
            y: p.y !== undefined ? p.y : p[1],
            type: type,
            id: index
        };
    }

    /**
     * Genera los caminos
     * @param {int[n][2]} entries - puntos de las entradas 
     * @param {int[n][2]} interestNodes - nodos de interés 
     * @param {int[n][2]} sectionNodes - nodos de sección sacados por Poisson
     */
    generate(entries, interestNodes, sectionNodes) {
        this.edges = [];
        
        // 1. Unificar nodos con IDs numéricos (más rápido que strings)
        const eNodes = entries.map((p, i) => this.#_getPos(p, 'entry', i));
        const iNodes = interestNodes.map((p, i) => this.#_getPos(p, 'interest', i + eNodes.length));
        const sNodes = sectionNodes.map((p, i) => this.#_getPos(p, 'section', i + eNodes.length + iNodes.length));
        
        const pool = [...iNodes, ...sNodes];
        if (pool.length < 2) return;

        // 2. Prim Optimizado 
        this.#_buildFastMST(pool);

        // 3. Conectar entradas (Búsqueda simple)
        eNodes.forEach(ent => {
            let bestDist = Infinity;
            let nearest = null;
            for (let target of pool) {
                let d = this.#_distSq(ent, target);
                if (d < bestDist) {
                    bestDist = d;
                    nearest = target;
                }
            }
            if (nearest) this.edges.push({ a: ent, b: nearest });
        });

        // 4. Poda
        this.#_fastPrune(eNodes, iNodes, [...pool, ...eNodes]);
    }

    /**
     * Calcula la distancia al cuadrado entre dos puntos
     * @param {int[2]} p1 - primer punto
     * @param {int[2]} p2 - segundo punto
     * @returns distancia al cuadrado entre los dos puntos
     */
    #_distSq(p1, p2) {
        return (p1.x - p2.x) ** 2 + (p1.y - p2.y) ** 2;
    }

    /**
     * Construye un MST usando una versión optimizada de Prim
     * @param {int[n][2]} nodes - nodos a usar para construir el MST
     */
    #_buildFastMST(nodes) {
        const n = nodes.length;
        const minDist = new Array(n).fill(Infinity);
        const parent = new Array(n).fill(-1);
        const visited = new Array(n).fill(false);

        minDist[0] = 0;

        for (let i = 0; i < n; i++) {
            let u = -1;
            for (let j = 0; j < n; j++) {
                if (!visited[j] && (u === -1 || minDist[j] < minDist[u])) u = j;
            }

            visited[u] = true;
            if (parent[u] !== -1) {
                this.edges.push({ a: nodes[parent[u]], b: nodes[u] });
            }

            for (let v = 0; v < n; v++) {
                if (!visited[v]) {
                    const d = this.#_distSq(nodes[u], nodes[v]);
                    if (d < minDist[v]) {
                        minDist[v] = d;
                        parent[v] = u;
                    }
                }
            }
        }
    }

    /**
     * Poda rápida de nodos innecesarios (grado 1 y no esenciales)
     * @param {int[n][2]} entries - puntos de entrada
     * @param {int[n][2]} interests - nodos de interés
     * @param {int[n][2]} allNodes - todos los nodos
     */
    #_fastPrune(entries, interests, allNodes) {
        // Crear lista de adyacencia e IDs esenciales
        const adj = {};
        const degree = {};
        const essential = new Set([...entries, ...interests].map(n => n.id));

        // Inicializar
        allNodes.forEach(n => {
            adj[n.id] = [];
            degree[n.id] = 0;
        });

        // Llenar adyacencia
        this.edges.forEach(e => {
            adj[e.a.id].push(e.b.id);
            adj[e.b.id].push(e.a.id);
            degree[e.a.id]++;
            degree[e.b.id]++;
        });

        // Cola de poda (nodos con grado 1 que no son esenciales)
        const queue = [];
        allNodes.forEach(n => {
            if (degree[n.id] === 1 && !essential.has(n.id)) {
                queue.push(n.id);
            }
        });

        // Poda en cadena
        const removedEdges = new Set();
        while (queue.length > 0) {
            const uId = queue.shift();
            adj[uId].forEach(vId => {
                if (removedEdges.has(`${uId}-${vId}`) || removedEdges.has(`${vId}-${uId}`)) return;
                
                removedEdges.add(`${uId}-${vId}`);
                degree[vId]--;
                if (degree[vId] === 1 && !essential.has(vId)) {
                    queue.push(vId);
                }
            });
        }

        // Reconstruir lista de aristas final
        this.edges = this.edges.filter(e => 
            !removedEdges.has(`${e.a.id}-${e.b.id}`) && 
            !removedEdges.has(`${e.b.id}-${e.a.id}`)
        );
    }
    /**
     * Se encarga de dibujar los caminos.
     * Delega en drawAdaptivePath
     */
    draw() {
        if (!this.sectionManager) return;
        
        for (let edge of this.edges) {
            // Corregido: tu objeto edge tiene propiedades 'a' y 'b'
            this.#drawAdaptivePath(edge.a, edge.b);
        }
    }

    /**
     * Dibuja el camino adaptado entre dos nodos dependiendo de la sección
     * @param {int[2]} p1 - punto 1 
     * @param {int[2]} p2 - punto 2
     */
    #drawAdaptivePath(p1, p2) {
        const stepSize = 4; 
        const d = dist(p1.x, p1.y, p2.x, p2.y);
        const steps = Math.ceil(d / stepSize);
        
        let prevPoint = { x: p1.x, y: p1.y };

        for (let i = 1; i <= steps; i++) {
            let t = i / steps;
            let x = (i === steps) ? p2.x : lerp(p1.x, p2.x, t);
            let y = (i === steps) ? p2.y : lerp(p1.y, p2.y, t);
            
            let type = this.sectionManager.getTypeAt(x, y);

            if (type === "Forest") {
                prevPoint = { x, y };
                continue;
            }

            push();
            if (type === "Lake") {
                // --- PUENTE CON BARANDILLAS ---
                stroke(100, 70, 45); 
                strokeWeight(this.conf.pathStrokeWeight + 1);
                line(prevPoint.x, prevPoint.y, x, y);
                
                // Dibujamos las tablas del puente
                if (i % 2 === 0) this.#_drawBridgePlank(prevPoint, {x, y});
            } else {
                // --- CAMINO DE TIERRA/GRAVA ---
                // 1. Línea base del camino
                stroke(this.conf.pathColor);
                strokeWeight(this.conf.pathStrokeWeight);
                line(prevPoint.x, prevPoint.y, x, y);

                // 2. Detalle de bordes (puntos de grava)
                // Añadimos pequeñas motas de color tierra a los lados para romper la línea recta
                if (i % 3 === 0) {
                    this.#_drawPathTexture(x, y);
                }
            }
            pop();

            prevPoint = { x, y };
        }
    }

    /**
     * Texturiza tierra/piedras
     * @param {int} x - coordenada x del punto
     * @param {int} y - coordenada y del punto
     */
    #_drawPathTexture(x, y) {
        push();
        noStroke();
        // Color un poco más oscuro o claro que el camino para las piedras
        fill(80, 60, 40, 180);
        
        // Generamos un pequeño desplazamiento aleatorio
        let angle = random(TWO_PI);
        let offset = random(1, 3);
        let px = x + cos(angle) * offset;
        let py = y + sin(angle) * offset;
        
        // Dibujamos una "piedra" diminuta
        ellipse(px, py, random(1, 2));
        pop();
    }

    /**
     *  Método auxiliar para dar textura de madera
     * @param {int[2]} p1 - punto 1
     * @param {int[2]} p2 - punto 2
     */
    #_drawBridgePlank(p1, p2) {
        push();
        stroke(80, 50, 30, 150); // Un marrón más oscuro para el detalle
        strokeWeight(1);
        // Calculamos la perpendicular para dibujar la tabla
        let angle = atan2(p2.y - p1.y, p2.x - p1.x) + HALF_PI;
        let dx = cos(angle) * 3;
        let dy = sin(angle) * 3;
        line(p2.x - dx, p2.y - dy, p2.x + dx, p2.y + dy);
        pop();
    }
}