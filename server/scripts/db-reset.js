import { resetDatabase } from "../db/reset.js"

await resetDatabase()
console.log(`Database ready: ${process.env.DB_NAME}`)