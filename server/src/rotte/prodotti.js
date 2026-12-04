import { Router } from "express";
import { prodotti } from "../dati.js";
import { controllaId } from "../middleware.js";
import { testoCheck } from "../validazione.js";
import { prodottiRepository } from "../repository/ProdottiRepository.js";
import { pool } from "../db.js";

const prodotti = new prodottiRepository(pool)
export const rotteProdotti = Router()

//GET api prodotti -> 200 con elenco prodotti
rotteProdotti.get("/", async (req, res)=> {
    res.json(await prodotti.tutti)
})

//GET api prodotti:id -> prodotto con id o 404(non trovato)
rotteProdotti.get("/:id", controllaId, async (req, res) => {
    const prodotto = await prodotti.trova(req.id)
    if(!prodotto){
        return res.status(404).json({errore: "Prodotto non trovato"})
    }
    res.json(prodotto)
})


//POST api/prodotti ->201 crea il prodotto
rotteProdotti.post("/", async (req, res)=> {
    const nome = testoCheck(req.body?.nome, 100)
    if(!nome) {
        return res.status(400).json({errore: "Inserire il nome (max 100 caratteri"})
    }
    //controllo se già esistente
    if(prodotti.some( p => p.nome === nome)) {
        return res.status(409).json({errore: "Esiste già un prodotto con questo nome"})
    }
    try {
        const id = await prodotti.crea(nome)
        res.status(201).location(`/api/prodotti/${id}`).json(await prodotti.trova(id))
    } catch (error) {
        if(error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({errore: "Esiste già un prodotto con questo nome"})
        }
        throw error
    }
})

//MODIFICA e CANCELLA PRODOTTO
//PUT api/prodotti/:id -> 200 modifica prodotto
rotteProdotti.put("/:id", controllaId, async (req, res)=> {
    const nome = testoCheck(req.body?.nome, 100)
    if(!nome) {
        return res.status(400).json({errore: "Inserire il nome (max 100 caratteri)"})
    }
    try {
        const id = await prodotti.crea(nome);
        res.status(201).location(`/api/prodotti/${id}`).json(await prodotti.trova(id));
    } catch (err) {
        if (err.code === "ER_DUP_ENTRY") {
        return res.status(409).json({ errore: "Esiste già un prodotto con questo nome" });
        }
        throw err;
    }
})

//DELETE api/prodotti/:id -> 204 no body o 404 non trovato
rotteProdotti.delete("/:id", controllaId, async (req, res)=> {
    try {
        const eliminati = await prodotti.elimina(req.id);
        if (eliminati === 0) {
            return res.status(404).json({ errore: "Prodotto non trovato" });
        }
        res.status(204).end();
    } catch (err) {
        if (err.code === "ER_ROW_IS_REFERENCED_2") {
            return res.status(409).json({ errore: "Il prodotto è presente in uno o più ordini: non si può eliminare" });
        }
        throw err;
    }
});