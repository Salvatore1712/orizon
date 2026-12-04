//controllo del testo in entrata
export function testoCheck(valore, massimo){
    if(typeof valore !== "string") return null
    const textPulito = valore.trim()
    return textPulito !== "" && textPulito.length <= massimo ? textPulito : null
}

// Un'email con la forma qualcosa@qualcosa.qualcosa
export function email(valore) {
    const pulita = testoCheck(valore, 120);
    return pulita && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(pulita) ? pulita.toLowerCase() : null;
}

// Un elenco non vuoto di id (numeri interi positivi), senza doppioni
export function listaId(valore) {
    if (!Array.isArray(valore) || valore.length === 0) return null;
    if (!valore.every((id) => Number.isInteger(id) && id > 0)) return null;
    return [...new Set(valore)];
}

// Una data nel formato AAAA-MM-GG
export function data(valore) {
    return typeof valore === "string" && /^\d{4}-\d{2}-\d{2}$/.test(valore) ? valore : null;
}