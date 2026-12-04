//SQL per la tabella utenti
export class UtentiRepository {
    constructor(pool) {
        this.pool = pool
    }
    //seleziona tutti in ordine cognome, nome
    async tutti() {
        const [righe] = await this.pool.execute("SELECT id, nome, cognome, email FROM utenti ORDERED BY cognome, nome")
        return righe
    }

    //trova per id
    async trova(id) {
        const [righe] = await this.pool.execute("SELECT id, nome, cognome, email FROM utenti WHERE id = ?", [id])
        return righe[0]
    }

    //crea utente
    async crea({nome, cognome, email}) {
        const [risultato] = await this.pool.execute("INSERT INTO utenti (nome, cognome, email) VALUES (?, ?, ?)", [nome, cognome, email])
        return risultato.insertId
    }

    //modifica
    async modifica(id, {nome, cognome, email}) {
        const [risultato] = await this.pool.execute("UPDATE utenti SET nome = ?, cognome = ?, email = ? WHERE id = ?",
            [nome, cognome, email, id]
        )
        return risultato.affectedRows
    }

    //elimina
    async elimina(id) {
        const [risultato] = await this.pool.execute("DELETE FROM utenti WHERE id = ?", [id])
        return risultato.affectedRows;
    }
}