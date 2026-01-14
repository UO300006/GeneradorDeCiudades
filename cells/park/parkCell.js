/*
* Clase que se encarga de dibujar mediante voronoi las celdas de los parques de la ciudad
* Extiende CityCell en un claro patrón strategy 
*/
class Park extends CityCell {
  constructor(points) {
    super(points);
    this.conf = PARK_CELL;
    this.nodes = [];
    
    this.entry = new EntryManager();
    this.interestNode = new MonumentManager();
    this.path = new PathManager();
    this.subzone = new SectionManager();

    this.generate();

  }

  /**
   *  Se encarga de generar el parque junto con todas sus partes (que no de dibujarlo) 
   */
  generate() {
      this.generateInternalNodes();
      this.entry.generate(this.points);
      this.interestNode.generate(this.nodes);
      this.subzone.generate(this.points, this.nodes); // Generar zonas antes
      
      // Le pasamos la instancia de SectionManager
      this.path.setSectionManager(this.subzone); 
      this.path.generate(this.entry.getEntries(), this.interestNode.getNodes(), this.nodes);
  }


  /**
   * Genera, usando la clase PoissonDiskSampler, 
   * la distribución de Poisson sobre el area deseada (la celda)
   */
  generateInternalNodes() {
    const nodeConf = this.conf.nodes;
    const { minX, minY, maxX, maxY } = this.getBounds();
    const width = maxX - minX;
    const height = maxY - minY;

    const radius = nodeConf.nodeRadius;
    const sampler = new PoissonDiskSampler(width, height, radius, this.conf.nodes.poissonK);
    let candidates = sampler.generate();

    // Ajuste al rectángulo del polígono
    candidates = candidates.map(p => [p[0] + minX, p[1] + minY]);

    // Filtrar solo puntos dentro del polígono
    this.nodes = candidates.filter(p => pointInPolygon(p, this.points));
  }


  /**
   * Dibuja  el parque mandandole a sus partes que se dibujen
   */  
  draw() {
    this.subzone.draw();   // El suelo
    this.path.draw();      // Los caminos
    this.entry.draw();     // Las entradas (encima de los caminos)
    this.interestNode.draw(); // Los monumentos
  }
}
