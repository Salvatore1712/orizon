//scrive nel terminale la richiesta in arrivo
export function registroRichieste(req, res, next) {
    const ora = new Date().toLocaleTimeString("it-IT")
    console.log(`${ora} - ${req.method} - ${req.originalUrl}`)
    next()
}

//controllo del parametro :id
export function controllaId(req, res, next){
    const id = Number(req.params.id)
    if(!Number.isInteger(id) || id <=0){
        return res.status(400).json({errore: "L'id deve essere un numero intero maggiore di 0"})
    }
    req.id = id
    next()
}

//gestione errori imprevisti
export function gestoreErrori(err, req, res, next){
    if(err.type === "entity.parse.failed") {
        return res.status(400).json({errore: "Il corpo della richiesta non è un JSON valido"})
    }
    console.error(err)
    res.status(500).json({errore: "Errore interno del server"})
}