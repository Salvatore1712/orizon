// Automated API tests, on the separate database named in .env.test (orizon_test)
import { test, before, after, mock } from "node:test"
import assert from "node:assert/strict"
import request from "supertest"
import app from "../src/app.js"
import { pool } from "../src/db.js"
import { resetDatabase } from "../db/reset.js"

before(async () => {
    // always start from the same data: migrations.sql + seed.sql
    await resetDatabase()
    // hide the request log, for a clean test output
    mock.method(console, "log", () => {})
})

after(async () => {
    mock.restoreAll()
    await pool.end()
})

test("GET /api/products returns the five sample trips", async () => {
    const res = await request(app).get("/api/products")
    assert.equal(res.status, 200)
    assert.equal(res.body.length, 5)
    assert.ok(res.body.every((p) => p.id && p.name))
})

test("GET /api/products/:id returns 400 for an invalid id and 404 if it does not exist", async () => {
    const invalid = await request(app).get("/api/products/abc")
    assert.equal(invalid.status, 400)
    assert.ok(invalid.body.error)

    const missing = await request(app).get("/api/products/999")
    assert.equal(missing.status, 404)
    assert.ok(missing.body.error)
})

test("POST /api/products creates a product and rejects a name already in use", async () => {
    const created = await request(app).post("/api/products").send({ name: "Iceland: fjords and fishing communities" })
    assert.equal(created.status, 201)
    assert.equal(created.body.name, "Iceland: fjords and fishing communities")
    assert.ok(Number.isInteger(created.body.id))

    const duplicate = await request(app).post("/api/products").send({ name: "Iceland: fjords and fishing communities" })
    assert.equal(duplicate.status, 409)
})

test("POST /api/users rejects an invalid email", async () => {
    const res = await request(app).post("/api/users").send({ firstName: "Anna", lastName: "Rossi", email: "not-an-email" })
    assert.equal(res.status, 400)
    assert.ok(res.body.error)
})

test("DELETE /api/products/:id returns 409 if the product is in an order", async () => {
    const res = await request(app).delete("/api/products/1")
    assert.equal(res.status, 409)

    const stillThere = await request(app).get("/api/products/1")
    assert.equal(stillThere.status, 200)
})

test("POST /api/orders creates an order with its products and users", async () => {
    const res = await request(app).post("/api/orders").send({ productIds: [2, 3], userIds: [1, 2] })
    assert.equal(res.status, 201)
    assert.deepEqual(res.body.products.map((p) => p.id).sort(), [2, 3])
    assert.deepEqual(res.body.users.map((u) => u.id).sort(), [1, 2])

    const noProducts = await request(app).post("/api/orders").send({ productIds: [], userIds: [1] })
    assert.equal(noProducts.status, 400)
})

test("GET /api/orders filters by date and rejects a date in the wrong format", async () => {
    const res = await request(app).get("/api/orders?date=2026-12-01")
    assert.equal(res.status, 200)
    assert.ok(res.body.length > 0)
    assert.ok(res.body.every((o) => o.createdAt.startsWith("2026-12-01")))

    const wrong = await request(app).get("/api/orders?date=01-12-2026")
    assert.equal(wrong.status, 400)
})

test("unknown addresses and invalid JSON respond with { error }", async () => {
    const missing = await request(app).get("/api/trips")
    assert.equal(missing.status, 404)
    assert.ok(missing.body.error)

    const brokenJson = await request(app)
        .post("/api/products")
        .set("Content-Type", "application/json")
        .send("{name:")
    assert.equal(brokenJson.status, 400)
    assert.equal(brokenJson.body.error, "The request body is not valid JSON")
})
