class HousingManager {
  constructor() {
    this.manzanas = [];
  }

  generate(cellPoints, bounds) {
    const vConf = HOUSING_CELL.voronoi;
    const { minX, minY, maxX, maxY } = bounds;
    
    const voronoiEngine = new Voronoi();
    const bbox = { xl: minX, xr: maxX, yt: minY, yb: maxY };

    const area = (maxX - minX) * (maxY - minY);
    const numSites = Math.max(vConf.minSites, Math.floor(area / vConf.areaDivider));

    const sites = [];
    for (let i = 0; i < numSites; i++) {
      sites.push({ x: random(minX, maxX), y: random(minY, maxY) });
    }

    const diagram = voronoiEngine.compute(sites, bbox);
    
    this.manzanas = diagram.cells.map(cell => {
      const ppts = [];
      if (cell.halfedges) {
        cell.halfedges.forEach(edge => {
          const start = edge.getStartpoint();
          if (start) ppts.push([start.x, start.y]);
        });
      }
      return ppts;
    }).filter(c => c.length >= 3);
  }

  registerMonument(pos, type) {
    this.urbanMonuments.push({
        pos: pos,
        type: type,
        name: NameGenerator.generate(type),
        hover: false
    });
}
}