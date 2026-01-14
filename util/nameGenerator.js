/**
 * Genera nombres en función del tipo de monumento
 * Realmente no deja de ser una clase de prueba (debido a lo acomplada que está)
 * para ver si saldría rentable ponerles nombres
 */
class NameGenerator {
    static generate(type) {
        const adjectives = ["Golden", "Silent", "Royal", "Ancient", "Eternal", "Sunny"];
        const nouns = {
            "Statue": ["Hero", "Lion", "Founder", "Angel", "Thinker"],
            "Fountain": ["Spring", "Falls", "Stream", "Mist", "Crystal"],
            "Bar": ["Rest", "Corner", "Point", "Haven", "Spot"]
        };

        const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
        const list = nouns[type] || ["Object"];
        const noun = list[Math.floor(Math.random() * list.length)];

        return `${adj} ${noun}`;
    }
}