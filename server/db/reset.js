import fs from "node:fs"
import mysql from "mysql2/promise"

// Recreates the database named in .env, then runs migrations and seed
export async function resetDatabase() {
    const name = process.env.DB_NAME
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT),
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        multipleStatements: true,
    })
    try {
        await connection.query(`CREATE DATABASE IF NOT EXISTS \`${name}\``)
        await connection.query(`USE \`${name}\``)
        await connection.query(fs.readFileSync("db/migrations.sql", "utf-8"))
        await connection.query(fs.readFileSync("db/seed.sql", "utf-8"))
    } finally {
        await connection.end()
    }
}