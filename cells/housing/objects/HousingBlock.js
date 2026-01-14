class HousingBlock{
  constructor(points) {
    this.points = points; // El solar total
    this.buildingPoly = this._shrinkPolygon(points, 10); // Edificio más pequeño que el solar
    this.garden = new ResidentialGrass(points);
    this.building = new Building(this.buildingPoly);
  }

  draw() {
    // 1. Suelo con textura de pavimento (Capa 0)
    // Pasamos los puntos de la celda completa
    const pavement = new Pavement(this.points);
    pavement.draw();

    // 2. Edificios y Patios (Capa 2)
    const blocks = new HousingBlockSection(this);
    blocks.draw();

    // 3. Farolas (Capa 3)
    const lights = new HousingStreetLightSection(this);
    lights.draw();

    // 4. Contorno final de la parcela
    noFill();
    stroke(0, 50);
    strokeWeight(1);
    this.drawShape();
}

  _shrinkPolygon(poly, amt) {
    // Lógica simple para encoger el polígono hacia su centro
    let center = this._getCenter(poly);
    return poly.map(p => [
      lerp(p[0], center.x, 0.2), 
      lerp(p[1], center.y, 0.2)
    ]);
  }
}