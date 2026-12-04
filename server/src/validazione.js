//controllo del testo in entrata
export function testoCheck(valore, massimo){
    if(typeof valore !== "string") return null
    const textPulito = valore.trim()
    return textPulito !== "" && textPulito.length <= massimo ? textPulito : null
}