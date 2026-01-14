/**
 * Clase abstracta para una sección de vivienda
 * (Sigue la misma lógica que ParkSection)
 */
class HousingSection {
    constructor(housing) {
        this.housing = housing;
        this.manzanas = housing.manzanas;
    }

    draw() {
        for (const manzana of this.manzanas) {
            this.drawInManzana(manzana);
        }
    }

    drawInManzana(points) {
        // Implementado por subclases
    }
}