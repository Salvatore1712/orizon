import { Router } from "express"
import { validateId } from "../middleware.js"
import {
    listOrders,
    getOrder,
    createOrder,
    updateOrder,
    deleteOrder,
} from "../controllers/orders.controller.js"

export const orderRoutes = Router()

orderRoutes.get("/", listOrders)
orderRoutes.get("/:id", validateId, getOrder)
orderRoutes.post("/", createOrder)
orderRoutes.put("/:id", validateId, updateOrder)
orderRoutes.delete("/:id", validateId, deleteOrder)