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