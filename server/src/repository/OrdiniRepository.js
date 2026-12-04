// Tutto l'SQL degli ordini e delle due tabelle ponte

// La SELECT comune a elenco e dettaglio: ogni ordine con i suoi prodotti e i suoi utenti,

// raccolti in due array JSON da MySQL stesso (JSON_ARRAYAGG)

const SELECT_ORDINI = `
    SELECT o.id, o.creato_il,
    (SELECT JSON_ARRAYAGG(JSON_OBJECT('id', p.id, 'nome', p.nome))
    FROM ordini_prodotti AS op JOIN prodotti AS p ON p.id = op.prodotto_id
    WHERE op.ordine_id = o.id) AS prodotti,
    (SELECT JSON_ARRAYAGG(JSON_OBJECT('id', u.id, 'nome', u.nome, 'cognome', u.cognome, 'email',
    u.email))
    FROM ordini_utenti AS ou JOIN utenti AS u ON u.id = ou.utente_id
    WHERE ou.ordine_id = o.id) AS utenti
    FROM ordini AS o`;

// Scrive le righe delle due tabelle ponte, usando la connessione della transazione
async function collega(connessione, ordineId, prodotti, utenti) {
    for (const prodottoId of prodotti) {
        await connessione.execute("INSERT INTO ordini_prodotti (ordine_id, prodotto_id) VALUES (?, ?)",[ordineId, prodottoId]);
    }
    for (const utenteId of utenti) {
        await connessione.execute("INSERT INTO ordini_utenti (ordine_id, utente_id) VALUES (?, ?)", [ordineId, utenteId]);  
    }
}

export class OrdiniRepository {
    constructor(pool) {
    this.pool = pool;
}

// Tutti gli ordini, con due filtri facoltativi: la data di inserimento e un prodotto contenuto
async elenco({ data, prodottoId }) {
    const condizioni = [];
    const valori = [];
    if (data) {
        condizioni.push("DATE(o.creato_il) = ?");
        valori.push(data);
    }
    if (prodottoId) {
        condizioni.push("EXISTS (SELECT 1 FROM ordini_prodotti AS f WHERE f.ordine_id = o.id AND f.prodotto_id = ?)",);
        valori.push(prodottoId);
    }
    const where = condizioni.length > 0 ? "WHERE " + condizioni.join(" AND ") : "";
    const [righe] = await this.pool.execute(`${SELECT_ORDINI} ${where} ORDER BY o.creato_il DESC`, valori);
    return righe;
    }

async trova(id) {
    const [righe] = await this.pool.execute(`${SELECT_ORDINI} WHERE o.id = ?`, [id]);
    return righe[0];
}

// Un ordine nuovo: tre tabelle da scrivere, quindi una TRANSAZIONE
async crea(prodotti, utenti) {
    const connessione = await this.pool.getConnection();
    try {
        await connessione.beginTransaction();
        const [risultato] = await connessione.execute("INSERT INTO ordini () VALUES ()");
        await collega(connessione, risultato.insertId, prodotti, utenti);
        await connessione.commit();
        return risultato.insertId;
    } catch (errore) {
        await connessione.rollback(); // qualcosa è andato storto: si annulla TUTTO
        throw errore;
    } finally {
        connessione.release(); // la connessione torna nel pool, sempre
    }
}

// Sostituisce prodotti e utenti di un ordine. Restituisce false se l'ordine non esiste
async modifica(id, prodotti, utenti) {
    const connessione = await this.pool.getConnection();
    try {
        await connessione.beginTransaction();
        const [righe] = await connessione.execute("SELECT id FROM ordini WHERE id = ?", [id]);
        if (righe.length === 0) {
        await connessione.rollback();
        return false;
    }
        await connessione.execute("DELETE FROM ordini_prodotti WHERE ordine_id = ?", [id]);
        await connessione.execute("DELETE FROM ordini_utenti WHERE ordine_id = ?", [id]);
        await collega(connessione, id, prodotti, utenti);
        await connessione.commit();
        return true;
    } catch (errore) {
        await connessione.rollback();
        throw errore;
    } finally {
        connessione.release();
    }
}

// Le righe delle tabelle ponte spariscono da sole (ON DELETE CASCADE)
async elimina(id) {
    const [risultato] = await this.pool.execute("DELETE FROM ordini WHERE id = ?", [id]);
    return risultato.affectedRows;
    }
}