// All the SQL for the users table
// first_name AS firstName: columns in snake_case, JSON in camelCase
const COLUMNS = "id, first_name AS firstName, last_name AS lastName, email"

export class UserRepository {
    constructor(pool) {
        this.pool = pool
    }
    // All users, sorted by last name and first name
    async findAll() {
        const [rows] = await this.pool.execute(`SELECT ${COLUMNS} FROM users ORDER BY last_name, first_name`)
        return rows
    }

    // One user by id, or undefined if it does not exist
    async findById(id) {
        const [rows] = await this.pool.execute(`SELECT ${COLUMNS} FROM users WHERE id = ?`, [id])
        return rows[0]
    }

    // Returns the id of the new user
    async create({ firstName, lastName, email }) {
        const [result] = await this.pool.execute(
            "INSERT INTO users (first_name, last_name, email) VALUES (?, ?, ?)",
            [firstName, lastName, email]
        )
        return result.insertId
    }

    // Returns how many rows were found: 0 if the user does not exist
    async update(id, { firstName, lastName, email }) {
        const [result] = await this.pool.execute(
            "UPDATE users SET first_name = ?, last_name = ?, email = ? WHERE id = ?",
            [firstName, lastName, email, id]
        )
        return result.affectedRows
    }

    // Returns how many rows were deleted: 0 if the user does not exist
    async delete(id) {
        const [result] = await this.pool.execute("DELETE FROM users WHERE id = ?", [id])
        return result.affectedRows
    }
}