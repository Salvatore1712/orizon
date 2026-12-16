import { Router } from "express";
import { pool } from "../db.js";
import { OrdiniRepository } from "../repository/OrdiniRepository.js";
import { controllaId } from "../middleware.js";
import { listaId, data } from "../validazione.js";

const ordini = new OrdiniRepository(pool);

export const rotteOrdini = Router();

// Legge i due elenchi di id dal corpo: restituisce { prodotti, utenti }, oppure null
function leggiOrdine(corpo) {
    const prodotti = listaId(corpo?.prodotti);
    const utenti = listaId(corpo?.utenti);
    return prodotti && utenti ? { prodotti, utenti } : null;
}

//messaggi errore ordini
const DATI_NON_VALIDI = "Servono due elenchi non vuoti di id: prodotti e utenti";
const ID_INESISTENTI = "Uno o più prodotti o utenti indicati non esistono";

// GET /api/ordini, con i filtri facoltativi ?data=AAAA-MM-GG e ?prodotto=ID
rotteOrdini.get("/", async (req, res) => {
    const filtri = {};
    if (req.query.data !== undefined) {
    filtri.data = data(req.query.data);
    if (!filtri.data) {
        return res.status(400).json({ errore: "Il filtro data deve avere il formato AAAA-MM-GG" });
        }
    }
    if (req.query.prodotto !== undefined) {
    filtri.prodottoId = Number(req.query.prodotto);
    if (!Number.isInteger(filtri.prodottoId) || filtri.prodottoId <= 0) {
        return res.status(400).json({ errore: "Il filtro prodotto deve essere un id intero positivo"});
        }
    }
    res.json(await ordini.elenco(filtri));
});


rotteOrdini.get("/:id", controllaId, async (req, res) => {
    const ordine = await ordini.trova(req.id);
    if (!ordine) {
        return res.status(404).json({ errore: "Ordine non trovato" });
    }
    res.json(ordine);
});


rotteOrdini.post("/", async (req, res) => {
    const dati = leggiOrdine(req.body);
    if (!dati) {
        return res.status(400).json({ errore: DATI_NON_VALIDI });
    }
    try {
        const id = await ordini.crea(dati.prodotti, dati.utenti);
        res.status(201).location(`/api/ordini/${id}`).json(await ordini.trova(id));
    } catch (err) {
        if (err.code === "ER_NO_REFERENCED_ROW_2") {
        return res.status(400).json({ errore: ID_INESISTENTI });
    }
    throw err;
    }
});


rotteOrdini.put("/:id", controllaId, async (req, res) => {
    const dati = leggiOrdine(req.body);
    if (!dati) {
        return res.status(400).json({ errore: DATI_NON_VALIDI });
    }
    try {
        const esiste = await ordini.modifica(req.id, dati.prodotti, dati.utenti);
        if (!esiste) {
            return res.status(404).json({ errore: "Ordine non trovato" });
        }
        res.json(await ordini.trova(req.id));
    } catch (err) {
        if (err.code === "ER_NO_REFERENCED_ROW_2") {
        return res.status(400).json({ errore: ID_INESISTENTI });
    }
    throw err;
    }
});

//elimina ordine
rotteOrdini.delete("/:id", controllaId, async (req, res) => {
    const eliminati = await ordini.elimina(req.id);
    if (eliminati === 0) {
        return res.status(404).json({ errore: "Ordine non trovato" });
    }
    res.status(204).end();
});