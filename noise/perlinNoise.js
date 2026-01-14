/*
* Genera ruido de perlin basandose en los parámetros pasados como parámetro (Aunque todos son realmente opcionales)
*/

class PerlinNoise {
  constructor({
    seed = 0,
    scale = 0.01,
    octaves = 1,
    persistence = 0.5,
    lacunarity = 2.0,
    normalize = true
  } = {}) {
    this.seed = seed;
    this.scale = scale;
    this.octaves = octaves;
    this.persistence = persistence;
    this.lacunarity = lacunarity;
    this.normalize = normalize;

    noiseSeed(this.seed);
  }

  /**
   * Devuelve ruido Perlin en el rango [0,1]
   */
  sample(x, y) {
    let value = 0;
    let amplitude = 1;
    let frequency = 1;
    let maxValue = 0;

    for (let i = 0; i < this.octaves; i++) {
      value += noise(
        x * this.scale * frequency,
        y * this.scale * frequency
      ) * amplitude;

      maxValue += amplitude;
      amplitude *= this.persistence;
      frequency *= this.lacunarity;
    }

    if (this.normalize && maxValue > 0) {
      value /= maxValue;
    }

    return value;
  }
}
