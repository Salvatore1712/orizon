import { Router } from "express";
import { validateId } from "../middleware.js";
import {
    listProducts,
    getProduct,
    createProduct,
    updateProduct,
    deleteProduct
} from "../controllers/products.controller.js"


export const productRoutes = Router()

productRoutes.get("/", listProducts)
productRoutes.get("/:id", validateId, getProduct)
productRoutes.post("/", createProduct)
productRoutes.put("/:id", validateId, updateProduct)
productRoutes.delete("/:id", validateId, deleteProduct)