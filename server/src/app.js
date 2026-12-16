// ***** App creation
import express from "express"
import { errorHandler, requestLogger } from "./middleware.js"
import { productRoutes } from "./routes/products.routes.js"
import { userRoutes } from "./routes/users.routes.js"
import { orderRoutes } from "./routes/orders.routes.js"

const app = express()

// middleware
app.use(requestLogger)
app.use(express.json())

// routes
app.use("/api/products", productRoutes)
app.use("/api/users", userRoutes)
app.use("/api/orders", orderRoutes)

// no route matched
app.use("/api", (req, res) => {
    return res.status(404).json({ error: `Unknown address: ${req.method} - ${req.originalUrl}` })
})

// errors
app.use(errorHandler)

export default app