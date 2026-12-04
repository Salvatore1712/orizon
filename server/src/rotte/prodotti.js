import { Router } from "express";
import { prodotti } from "../dati.js";
import { controllaId } from "../middleware.js";
import { testoCheck } from "../validazione.js";

export const rotteProdotti = Router()

//GET api prodotti -> 200 con elenco prodotti
rotteProdotti.get("/", (req, res)=> {
    res.json(prodotti)
})

//GET api prodotti:id -> prodotto con id o 404(non trovato)
rotteProdotti.get("/:id", controllaId, (req, res) => {
    const prodotto = prodotti.find( p => p.id === req.id)
    if(!prodotto){
        return res.status(404).json({errore: "Prodotto non trovato"})
    }
    res.json(prodotto)
})


//POST api/prodotti ->201 crea il prodotto
rotteProdotti.post("/", (req, res)=> {
    const nome = testoCheck(req.body?.nome, 100)
    if(!nome) {
        return res.status(400).json({errore: "Inserire il nome (max 100 caratteri"})
    }
    //controllo se già esistente
    if(prodotti.some( p => p.nome === nome)) {
        return res.status(409).json({errore: "Esiste già un prodotto con questo nome"})
    }
    //genera id da map id esistenti o 1
    const id = prodotti.length > 0 ? Math.max(...prodotti.map( p => p.id)) + 1 : 1
    const nuovo = {id, nome}
    prodotti.push(nuovo)
    res.status(201).json(`api/prodotti/${id}`).json(nuovo)
})

//MODIFICA CANCELLA PRODOTTO
//PUT api/prodotti/:id -> 200 modifica prodotto
rotteProdotti.put("/:id", controllaId, (req, res)=> {
    const nome = testoCheck(req.body?.nome, 100)
    if(!nome) {
        return res.status(400).json({errore: "Inserire il nome (max 100 caratteri)"})
    }
    const prodotto = prodotti.find( p => p.id === req.id)
    if(!prodotto){
        return res.status(404).json({errore: "Prodotto non trovato"})
    }
    prodotto.nome = nome
    res.json(prodotto)
})

//DELETE api/prodotti/:id -> 204 no body o 404 non trovato
rotteProdotti.delete("/:id", controllaId, (req, res)=> {
    //indice prodotto da eliminare
    const posizProd = prodotti.findIndex( p => p.id === req.id)
    if (posizProd === -1){
        return res.status(404).json({errore: "Prodotto non trovato"})
    }
    //nuovo arr prodotti senza prod con indice cercato
    prodotti.splice(posizProd, 1)
    res.status(204).end();
})