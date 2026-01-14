    /**
     * Contiene operaciones generales para todas las figuras
     */
    
    /**
     * Halla la distancia entre dos puntos separados
     * @param {int[2]} p1 - punto uno 
     * @param {int[2]} p2 - punto dos
     * @returns 
     */
    function distance(p1, p2) {
        const dx = p1[0] - p2[0];
        const dy = p1[1] - p2[1];
        return Math.sqrt(dx * dx + dy * dy);
    }

    /**
   * comprueba si un punto está dentro de un polígono
   * @param {int[2]} point - punto a comprobar
   * @param {int[n][2]} polygon - vertices del poligono
   * @returns {boolean} inInside - true si está dentro, false en caso contrario
   */
    function pointInPolygon(point, polygon) {
        let x = point[0], y = point[1];
        let inside = false;
        for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
        const xi = polygon[i][0], yi = polygon[i][1];
        const xj = polygon[j][0], yj = polygon[j][1];
        const intersect = ((yi > y) !== (yj > y)) &&
                            (x < (xj - xi) * (y - yi) / (yj - yi + 0.00001) + xi);
        if (intersect) inside = !inside;
        }
        return inside;
    }