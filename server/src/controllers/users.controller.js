import { use } from "react";
import { pool } from "../db";
import { UserRepository } from "../repositories/UserRepository";
import { cleanText, validEmail } from "../validation";

const user = new UserRepository(pool)

const INVALID_DATA = "First name and last name (max 50 characters) and a valid email required"
const EMAIL_TAKEN = "A user with this email already exist"
const NOT_FOUND = "User not found"

// Reads and checks the three fields: returns the cleaned user, or null
function readUser(body){
    const user = {
        firstName: cleanText(body?.firstName, 50),
        lastName: cleanText(body?.lastName, 50),
        email: validEmail(body?.email)
    }
    return user.firstName && user.lastName && user.email ? user: null
}

// GET /api/users -> 200 with all users
export async function listUsers(req, res) {
    res.json(await user.findAll())
}

// GET /api/users/:id -> 200 with the user, or 404
export async function getUser(req, res) {
    const user = await user.findById(req.id)
    if(!user) {
        return res.status(404).json({ error: NOT_FOUND })
    }
    res.json(user)
}

// POST /api/users -> 201 with the new user
export async function createUser(req, res) {
    const data = readUser(req.body)
    if(!data) {
        return res.status(400).json({error: INVALID_DATA})
    }
    try {
        const id = await user.create(data)
        res.status(201).location(`/api/users/${id}`).json(await user.findById(id))
    } catch (error) {
        if(error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({error: EMAIL_TAKEN})
        }
        throw error
    }
}

// PUT /api/users/:id -> 200 with the updated user
export async function updateUser(req, res) {
    const data = readUser(req.body)
    if(!data) {
        return res.status(400).json({error: INVALID_DATA})
    }
    try {
        const updated = await user.update(req.id, data)
        if(updated === 0) {
            return res.status(404).json({error: NOT_FOUND})
        }
        res.json(await user.findById(req.id))
    } catch (error) {
        if (err.code === "ER_DUP_ENTRY") {
            return res.status(409).json({ error: EMAIL_TAKEN })
        }
        throw err
    }
}

// DELETE /api/users/:id -> 204 with no body, 404 or 409
export async function deleteUser(req, res) {
    try {
        const deleted = await users.delete(req.id)
        if (deleted === 0) {
            return res.status(404).json({ error: NOT_FOUND })
        }
        res.status(204).end()
    } catch (err) {
        if (err.code === "ER_ROW_IS_REFERENCED_2") {
            return res.status(409).json({ error: "The user is in one or more orders and cannot be deleted" })
        }
        throw err
    }
}