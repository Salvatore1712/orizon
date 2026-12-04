// ***** Crazione app
import express from "express"
//import middw registro
import {gestoreErrori, registroRichieste} from "./middleware.js"
//import Router
import { rotteProdotti } from "./rotte/prodotti.js"
import { rotteUtenti } from "./rotte/utenti.js"
import { rotteOrdini } from "./rotte/ordini.js"


const app = express()

//uso dei middw
app.use(registroRichieste)
app.use(express.json())

app.use("/api/prodotti", rotteProdotti)
app.use("/api/utenti", rotteUtenti)
app.use("/api/ordini", rotteOrdini)

//nessuna rotta
app.use("/api", (req, res)=> {
    return res.status(404).json({errore: `Indirizzo inesistente: ${req.method} - ${req.originalUrl}`})
})

//errori
app.use(gestoreErrori)

//export app
export default app