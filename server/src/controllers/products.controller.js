import {pool} from "../db.js"
import {ProductRepository} from "../repositories/ProductRepository.js"
import {clearText} from "../validation.js"

const products = new ProductRepository(pool)

const INVALID_NAME = "The name is required (max 100 characters)"
const NAME_TAKEN = "A product whit this name already exist"
const NOT_FOUND = "Product not found"

// GET /api/products -> 200 with all products
export async function listProducts(req, res) {
    res.json(await products.findAll())
}

//GET /api/products/:id --> 200 whit the product, or 404
export async function getProduct(req, res) {
    const product = await products.findById(req.id)
    if(!product) {
        return res.status(404).json({error: NOT_FOUND})
    }
    res.json(product)
}

//POST /api/products -> 201 whit new product
export async function createProduct(req, res) {
    const name = clearText(req.body?.name, 100)
    if(!name) {
        return res.status(400).json({error: INVALID_NAME})
    }
    try {
        const id = await products.create(name)
        res.status(201).location(`/api/products/${id}`).json(await products.findById(id))
    } catch (error) {
        if(error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({error: NAME_TAKEN})
        }
        throw error
    }
}

// PUT /api/products/:id -> 200 with the updated product
export async function updateProduct(req, res) {
    const name = clearText(req.body?.name, 100)
    if(!name) {
        return res.status(400).json({error: INVALID_NAME})
    }
    try {
        const updated = await products.update(req.id, name)
        if(updated === 0){
            return res.status(404).json({error: NOT_FOUND})
        }
        res.json(await products.findById(req.id))
    } catch (error) {
        if(error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({error: NAME_TAKEN})
        }
        throw error
    }
}

// DELETE /api/products/:id -> 204 with no body, 404 or 409
export async function deleteProduct(req, res) {
    try {
        const deleted = await products.delete(req.id)
        if(deleted === 0) {
            return res.status(404).json({error: NOT_FOUND})
        }
        res.status(204).end()
    } catch (error) {
        if (error.code === "ER_ROW_IS_REFERENCED_2") {
            return res.status(409).json({ error: "The product is in one or more orders and cannot be deleted" })
        }
        throw error
    }
}