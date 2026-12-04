// Tutto il sql della tabella prodotti
export class ProdottiRepository {
    constructor(pool) {
        this.pool = pool
    }

    async tutti() {
        const [righe] = await this.pool.execute("SELECT id, nome FROM prodotti ORDER BY nome")
        return righe
    }

    //trova per id
    async trova(id) {
        const [righe] = await this.pool.execute("SELECT id, nome FROM prodotti WHERE id = ?", [id])
        return righe[0]
    }

    async crea(nome) {
        const [risultato] = await this.pool.execute("INSERT INTO prodotti (nome) VALUES (?)", [nome])
        return risultato.insertId;
    }

    //restituisce quante righe ha trovato: 0 se non esiste prodotto
    async modifica(id, nome) {
        const [risultato] = await this.pool.execute("UPDATE prodotti SET nome = ? WHERE id = ?", [nome, id])
        return risultato.affectedRows
    }

    //elimina
    async elimina(id) {
        const [risultato] = await this.pool.execute("DELETE FROM prodotti WHERE id = ?", [id])
        return risultato.affectedRows
    }
}

