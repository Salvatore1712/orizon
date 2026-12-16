import { pool } from "../db.js"
import { OrderRepository } from "../repositories/OrderRepository.js"
import { idList, validDate } from "../validation.js"

const orders = new OrderRepository(pool)

const INVALID_DATA = "Two non-empty lists of ids are required: productIds and userIds"
const UNKNOWN_IDS = "One or more of the given products or users do not exist"
const NOT_FOUND = "Order not found"

// Reads the two id lists from the body: returns { productIds, userIds }, or null
function readOrder(body) {
    const productIds = idList(body?.productIds)
    const userIds = idList(body?.userIds)
    return productIds && userIds ? { productIds, userIds } : null
}

// GET /api/orders, with the optional filters ?date=YYYY-MM-DD and ?product=ID
export async function listOrders(req, res) {
    const filters = {}
    if (req.query.date !== undefined) {
        filters.date = validDate(req.query.date)
        if (!filters.date) {
            return res.status(400).json({ error: "The date filter must use the YYYY-MM-DD format" })
        }
    }
    if (req.query.product !== undefined) {
        filters.productId = Number(req.query.product)
        if (!Number.isInteger(filters.productId) || filters.productId <= 0) {
            return res.status(400).json({ error: "The product filter must be a positive integer id" })
        }
    }
    res.json(await orders.findAll(filters))
}

// GET /api/orders/:id -> 200 with the order, its products and users, or 404
export async function getOrder(req, res) {
    const order = await orders.findById(req.id)
    if (!order) {
        return res.status(404).json({ error: NOT_FOUND })
    }
    res.json(order)
}

// POST /api/orders -> 201 with the new order
export async function createOrder(req, res) {
    const data = readOrder(req.body)
    if (!data) {
        return res.status(400).json({ error: INVALID_DATA })
    }
    try {
        const id = await orders.create(data.productIds, data.userIds)
        res.status(201).location(`/api/orders/${id}`).json(await orders.findById(id))
    } catch (err) {
        if (err.code === "ER_NO_REFERENCED_ROW_2") {
            return res.status(400).json({ error: UNKNOWN_IDS })
        }
        throw err
    }
}

// PUT /api/orders/:id -> 200 with the updated order
export async function updateOrder(req, res) {
    const data = readOrder(req.body)
    if (!data) {
        return res.status(400).json({ error: INVALID_DATA })
    }
    try {
        const exists = await orders.update(req.id, data.productIds, data.userIds)
        if (!exists) {
            return res.status(404).json({ error: NOT_FOUND })
        }
        res.json(await orders.findById(req.id))
    } catch (err) {
        if (err.code === "ER_NO_REFERENCED_ROW_2") {
            return res.status(400).json({ error: UNKNOWN_IDS })
        }
        throw err
    }
}

// DELETE /api/orders/:id -> 204 with no body, or 404
export async function deleteOrder(req, res) {
    const deleted = await orders.delete(req.id)
    if (deleted === 0) {
        return res.status(404).json({ error: NOT_FOUND })
    }
    res.status(204).end()
}