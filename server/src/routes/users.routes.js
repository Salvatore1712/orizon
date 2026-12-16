import { Router } from "express";
import { validateId } from "../middleware";
import {
    listUsers,
    getUser,
    createUser,
    updateUser,
    deleteUser
} from "../controllers/users.controller"

export const userRoutes = Router()

userRoutes.get("/", listUsers)
userRoutes.get("/:id", validateId, getUser)
userRoutes.post("/", createUser)
userRoutes.put("/:id", validateId, updateUser)
userRoutes.delete("/:id", validateId, deleteUser)