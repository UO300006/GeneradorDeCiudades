var flat;

function setup() {
    // Ajustamos el tamaño restando el ancho del panel lateral (300px)
    let canvas = createCanvas(windowWidth - 300, windowHeight);
    canvas.parent('canvas-container'); 
    
    // Evitamos que p5 dibuje en bucle para ahorrar recursos, 
    // ya que el mapa es estático hasta que se regenera.
    noLoop();

    // Primera generación
    generateCity();
}

function draw() {
    background(240); // Un gris muy claro de fondo queda más profesional
    
    if (flat) {
        flat.drawFlat();
    }
}

/**
 * Actualiza dinámicamente el objeto PARK_CELL
 */
function updateVal(path, val) {
    const keys = path.split('.');
    let target = PARK_CELL;
    
    for (let i = 0; i < keys.length - 1; i++) {
        target = target[keys[i]];
    }
    
    // Convertimos a número
    const numVal = parseFloat(val);
    target[keys[keys.length - 1]] = isNaN(numVal) ? val : numVal;
}

/**
 * Actualiza probabilidades en el array de monumentos
 */
function updateMonumentProb(index, val) {
    if (PARK_CELL.monuments && PARK_CELL.monuments.types[index]) {
        PARK_CELL.monuments.types[index].probability = parseFloat(val);
    }
}

/**
 * Función vinculada al botón principal
 */
function generateCity() {
    // 1. Limpiamos o reiniciamos el objeto de la ciudad
    flat = new cityFlat(); 
    
    // 2. Redibujamos
    redraw();
    
    console.log("Ciudad generada con éxito.");
}

function updateHousingVal(path, value) {
    const keys = path.split('.');
    let obj = HOUSING_CELL;
    for (let i = 0; i < keys.length - 1; i++) {
        obj = obj[keys[i]];
    }
    obj[keys[keys.length - 1]] = parseFloat(value);
    // Opcional: regenerar ciudad automáticamente al cambiar
    // generateCity(); 
}

function updateMonumentColor(index, hexColor) {
    if (HOUSING_CELL.urbanMonuments.types[index]) {
        HOUSING_CELL.urbanMonuments.types[index].color = hexColor;
    }
}