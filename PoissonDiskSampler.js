// Tal cual de chatgpt. Si sigue este comentario es que está sin probar. Si te funciona felicidades

/*
* La clase encargada de llevar a cabo la distribuvión de poisson
* Completamente desacoplada de todo para poder usarla para generar cualquier cosa
* También puede usarse, a parte de para arboles, para generar bancos, farolas, casas... Lo que sea
*/
class PoissonDiskSampler {
  constructor(width, height, radius, k = 30) {
    this.width = width;
    this.height = height;
    this.radius = radius;
    this.k = k;

    this.cellSize = radius / Math.sqrt(2);
    this.gridWidth = Math.ceil(width / this.cellSize);
    this.gridHeight = Math.ceil(height / this.cellSize);

    this.grid = new Array(this.gridWidth * this.gridHeight).fill(null);
    this.active = [];
    this.points = [];
  }

  generate() {
    // punto inicial
    const initial = [
      Math.random() * this.width,
      Math.random() * this.height
    ];

    this._insert(initial);

    while (this.active.length > 0) {
      const index = Math.floor(Math.random() * this.active.length);
      const point = this.active[index];
      let found = false;

      for (let i = 0; i < this.k; i++) {
        const candidate = this._generateCandidate(point);
        if (this._isValid(candidate)) {
          this._insert(candidate);
          found = true;
          break;
        }
      }

      if (!found) {
        this.active.splice(index, 1);
      }
    }

    return this.points;
  }

  _generateCandidate([x, y]) {
    const angle = Math.random() * TWO_PI;
    const mag = this.radius * (1 + Math.random());
    return [
      x + Math.cos(angle) * mag,
      y + Math.sin(angle) * mag
    ];
  }

  _isValid([x, y]) {
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) {
      return false;
    }

    const gx = Math.floor(x / this.cellSize);
    const gy = Math.floor(y / this.cellSize);

    for (let i = -2; i <= 2; i++) {
      for (let j = -2; j <= 2; j++) {
        const nx = gx + i;
        const ny = gy + j;
        if (nx < 0 || ny < 0 || nx >= this.gridWidth || ny >= this.gridHeight) continue;

        const neighbor = this.grid[nx + ny * this.gridWidth];
        if (neighbor) {
          const dx = neighbor[0] - x;
          const dy = neighbor[1] - y;
          if (dx * dx + dy * dy < this.radius * this.radius) {
            return false;
          }
        }
      }
    }

    return true;
  }

  _insert(point) {
    this.points.push(point);
    this.active.push(point);

    const gx = Math.floor(point[0] / this.cellSize);
    const gy = Math.floor(point[1] / this.cellSize);
    this.grid[gx + gy * this.gridWidth] = point;
  }
}