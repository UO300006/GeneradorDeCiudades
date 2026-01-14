/**
 * Gestiona el dibujo de los bosques
 */
class Forest {
  constructor(points) {
    this.points = points;

    this.density = PARK_CELL.sections.forestDensity || 0.5;
    this.treeManager = new TreeManager(this.points, this.density);
    this.generate();
  }

  /**
   * Se encarga de genrar los arboles 
   * (que realmente es lo único que contiene un bosque)
   */
  generate() {
    this.treeManager.generate();
  }

  /** 
   * Dibuja el terreno de  bosque
   * */
  draw() {
    push();
    noStroke();
    
    // 1. Color base: Verde muy oscuro
    fill(60, 95, 50);
    
    beginShape();
    for (const [x, y] of this.points) {
      vertex(x, y);
    }
    endShape(CLOSE);

    // 2. Una sombra general, suave, para dar profundidad
    fill(0, 0, 0, 40); 

    // 3. Los árboles
    this.treeManager.draw();
    pop();
  }
}