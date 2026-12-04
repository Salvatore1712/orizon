// Test automatici dell'API, sul database separato indicato in .env.test (orizon_test)
import { test, before, after, mock } from "node:test"
import assert from "node:assert/strict"
import request from "supertest"
import app from "../src/app.js"
import { pool } from "../src/db.js"
import { ricreaDatabase } from "../db/ricrea.js"

before(async () => {
    // ripartire sempre dagli stessi dati: migrations.sql + seed.sql
    await ricreaDatabase()
    // nasconde il registro delle richieste, per un output dei test pulito
    mock.method(console, "log", () => {})
})

after(async () => {
    mock.restoreAll()
    await pool.end()
})

test("GET /api/prodotti restituisce i cinque viaggi di esempio", async () => {
    const res = await request(app).get("/api/prodotti")
    assert.equal(res.status, 200)
    assert.equal(res.body.length, 5)
    assert.ok(res.body.every((p) => p.id && p.nome))
})

test("GET /api/prodotti/:id risponde 400 con un id non valido e 404 se non esiste", async () => {
    const nonValido = await request(app).get("/api/prodotti/abc")
    assert.equal(nonValido.status, 400)
    assert.ok(nonValido.body.errore)

    const inesistente = await request(app).get("/api/prodotti/999")
    assert.equal(inesistente.status, 404)
    assert.ok(inesistente.body.errore)
})

test("POST /api/prodotti crea un prodotto e rifiuta un nome già usato", async () => {
    const nuovo = await request(app).post("/api/prodotti").send({ nome: "Islanda: fiordi e comunità di pescatori" })
    assert.equal(nuovo.status, 201)
    assert.equal(nuovo.body.nome, "Islanda: fiordi e comunità di pescatori")
    assert.ok(Number.isInteger(nuovo.body.id))

    const doppione = await request(app).post("/api/prodotti").send({ nome: "Islanda: fiordi e comunità di pescatori" })
    assert.equal(doppione.status, 409)
})

test("POST /api/utenti rifiuta un'email non valida", async () => {
    const res = await request(app).post("/api/utenti").send({ nome: "Anna", cognome: "Rossi", email: "non-una-email" })
    assert.equal(res.status, 400)
    assert.ok(res.body.errore)
})

test("DELETE /api/prodotti/:id risponde 409 se il prodotto è in un ordine", async () => {
    const res = await request(app).delete("/api/prodotti/1")
    assert.equal(res.status, 409)

    const ancoraLi = await request(app).get("/api/prodotti/1")
    assert.equal(ancoraLi.status, 200)
})

test("POST /api/ordini crea un ordine con i suoi prodotti e utenti", async () => {
    const res = await request(app).post("/api/ordini").send({ prodotti: [2, 3], utenti: [1, 2] })
    assert.equal(res.status, 201)
    assert.deepEqual(res.body.prodotti.map((p) => p.id).sort(), [2, 3])
    assert.deepEqual(res.body.utenti.map((u) => u.id).sort(), [1, 2])

    const senzaProdotti = await request(app).post("/api/ordini").send({ prodotti: [], utenti: [1] })
    assert.equal(senzaProdotti.status, 400)
})

test("GET /api/ordini filtra per data e rifiuta una data nel formato sbagliato", async () => {
    const res = await request(app).get("/api/ordini?data=2026-12-01")
    assert.equal(res.status, 200)
    assert.ok(res.body.length > 0)
    assert.ok(res.body.every((o) => o.creato_il.startsWith("2026-12-01")))

    const sbagliata = await request(app).get("/api/ordini?data=01-12-2026")
    assert.equal(sbagliata.status, 400)
})

test("indirizzi inesistenti e JSON non valido rispondono con { errore }", async () => {
    const inesistente = await request(app).get("/api/viaggi")
    assert.equal(inesistente.status, 404)
    assert.ok(inesistente.body.errore)

    const jsonRotto = await request(app)
        .post("/api/prodotti")
        .set("Content-Type", "application/json")
        .send("{nome:")
    assert.equal(jsonRotto.status, 400)
    assert.equal(jsonRotto.body.errore, "Il corpo della richiesta non è un JSON valido")
})
