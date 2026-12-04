import { Router } from "express";
import { pool } from "../db.js";
import { UtentiRepository } from "../repository/UtentiRepository.js";
import { testoCheck, email } from "../validazione.js";
import { controllaId } from "../middleware.js";

const utenti = new UtentiRepository(pool);

export const rotteUtenti = Router();

// Legge e controlla i tre campi dell'anagrafica: restituisce l'utente pulito, oppure null
function leggiUtente(corpo) {
    const utente = {
    nome: testoCheck(corpo?.nome, 50),
    cognome: testoCheck(corpo?.cognome, 50),
    email: email(corpo?.email),
    };
    return utente.nome && utente.cognome && utente.email ? utente : null;
}

//messaggi errore
const DATI_NON_VALIDI = "Servono nome e cognome (massimo 50 caratteri) e un'email valida";
const EMAIL_USATA = "Esiste già un utente con questa email";

//Tutti gli utenti
rotteUtenti.get("/", async (req, res) => {
    res.json(await utenti.tutti());
});

//Utente con ID
rotteUtenti.get("/:id", controllaId, async (req, res) => {
    const utente = await utenti.trova(req.id);
    if (!utente) {
        return res.status(404).json({ errore: "Utente non trovato" });
    }
    res.json(utente);
});

//inserisce post
rotteUtenti.post("/", async (req, res) => {
    const dati = leggiUtente(req.body);
    if (!dati) {
        return res.status(400).json({ errore: DATI_NON_VALIDI });
    }
    try {
        const id = await utenti.crea(dati);
        res.status(201).location(`/api/utenti/${id}`).json(await utenti.trova(id));
    } catch (err) {
        if (err.code === "ER_DUP_ENTRY") {
            return res.status(409).json({ errore: EMAIL_USATA });
        }
        throw err;
    }
});

//modifica utente con id
rotteUtenti.put("/:id", controllaId, async (req, res) => {
    const dati = leggiUtente(req.body);
    if (!dati) {
        return res.status(400).json({ errore: DATI_NON_VALIDI });
    }
    try {
        const trovati = await utenti.modifica(req.id, dati);
        if (trovati === 0) {
            return res.status(404).json({ errore: "Utente non trovato" });
        }
        res.json(await utenti.trova(req.id));
    } catch (err) {
        if (err.code === "ER_DUP_ENTRY") {
            return res.status(409).json({ errore: EMAIL_USATA });
        }
        throw err;
    }
});

//limina utente
rotteUtenti.delete("/:id", controllaId, async (req, res) => {
    try {
        const eliminati = await utenti.elimina(req.id);
    if (eliminati === 0) {
        return res.status(404).json({ errore: "Utente non trovato" });
    }
    res.status(204).end();
    } catch (err) {
        if (err.code === "ER_ROW_IS_REFERENCED_2") {
        return res.status(409).json({ errore: "L'utente fa parte di uno o più ordini: non si può eliminare" });
    }
    throw err;
    }
});