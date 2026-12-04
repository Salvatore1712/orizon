import fs from "node:fs"
import mysql from "mysql2/promise"

// Ricrea il database in env, esegue migrations e seed
export async function ricreaDatabase() {
    const nome = process.env.DB_NAME
    const connessione = await mysql.createConnection( {
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT),
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        multipleStatements: true
    })
    try {
        await connessione.query(`CREATE DATABASE IF NOT EXISTS \`${nome}\``)
        await connessione.query(`USE \`${nome}\``)
        await connessione.query(fs.readFileSync("db/migrations.sql", "utf-8"))
        await connessione.query(fs.readFileSync("db/seed.sql", "utf-8"))
    } finally {
        await connessione.end()
    }
}