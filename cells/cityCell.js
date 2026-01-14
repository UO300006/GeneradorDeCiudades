/**
 * Clase de la quye beben las celdas. Tiene algunos metodos comunes utiles para debug y guarda puntos 
 */
class CityCell {
    // Guarda el array de coordenadas de la celda
    constructor(points) {
        this.points = points;
    }

    /**
     * Recorre todos los puntos de la celda y calcula el rectángulo que contiene todo el polígono.
     * @returns las esquinas de la figura
     */
    getBounds() {
        let minX = Infinity, minY = Infinity;
        let maxX = -Infinity, maxY = -Infinity;

        for (const [x, y] of this.points) {
            minX = min(minX, x);
            minY = min(minY, y);
            maxX = max(maxX, x);
            maxY = max(maxY, y);
        }

        return { minX, minY, maxX, maxY };
    }

    /**
     * Dibuja el polígono definido por this.points en el canvas de p5.js.
     * Principalmente para debug
     * @param {color} fillColor - Color del que se quiere rellenar
     */
    drawShape(fillColor) {
        if (fillColor) {
            fill(fillColor);
        } else {
            noFill(); // Si no hay color, que sea transparente
        }
        beginShape();
        for (const [x, y] of this.points) vertex(x, y);
        endShape(CLOSE);
    }
}