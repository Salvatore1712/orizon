// All the SQL for the products table
export class ProductRepository {
    constructor(pool) {
        this.pool = pool
    }
    // All products, sorted by name
    async findAll() {
        const [rows] = await this.pool.execute("SELECT id, name FROM products ORDER BY name")
        return rows
    }

    // One product by id, or undefined if it does not exist
    async findById(id) {
        const [rows] = await this.pool.execute("SELECT id, name FROM products WHERE id = ?", [id])
        return rows[0]
    }
    // Returns the id of the new product
    async create(name) {
        const [result] = await this.pool.execute("INSERT INTO products (name) VALUES (?)", [name])
        return result.insertId;
    }

    // Returns how many rows were found: 0 if the product does not exist
    async update(id, name) {
        const [result] = await this.pool.execute("UPDATE products SET name = ? WHERE id = ?", [name, id])
        return result.affectedRows
    }

    // Returns how many rows were deleted: 0 if the product does not exist
    async delete(id) {
        const [result] = await this.pool.execute("DELETE FROM products WHERE id = ?", [id])
        return result.affectedRows
    }
}

