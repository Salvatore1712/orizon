// All the SQL for orders and the two junction tables

// The SELECT shared by the list and the detail: every order with its products and its users,
// collected into two JSON arrays by MySQL itself (JSON_ARRAYAGG)
const SELECT_ORDERS = `
    SELECT o.id, o.created_at AS createdAt,
        (SELECT JSON_ARRAYAGG(JSON_OBJECT('id', p.id, 'name', p.name))
            FROM order_products AS op
            JOIN products AS p ON p.id = op.product_id
            WHERE op.order_id = o.id) AS products,
        (SELECT JSON_ARRAYAGG(JSON_OBJECT(
                'id', u.id, 'firstName', u.first_name, 'lastName', u.last_name, 'email', u.email))
            FROM order_users AS ou
            JOIN users AS u ON u.id = ou.user_id
            WHERE ou.order_id = o.id) AS users
    FROM orders AS o`

// Writes the rows of the two junction tables, using the transaction's connection
async function linkItems(connection, orderId, productIds, userIds) {
    for (const productId of productIds) {
        await connection.execute(
            "INSERT INTO order_products (order_id, product_id) VALUES (?, ?)",
            [orderId, productId]
        )
    }
    for (const userId of userIds) {
        await connection.execute(
            "INSERT INTO order_users (order_id, user_id) VALUES (?, ?)",
            [orderId, userId]
        )
    }
}

export class OrderRepository {
    constructor(pool) {
        this.pool = pool
    }

    // All orders, with two optional filters: the creation date and a product contained
    async findAll({ date, productId }) {
        const conditions = []
        const values = []
        if (date) {
            conditions.push("DATE(o.created_at) = ?")
            values.push(date)
        }
        if (productId) {
            conditions.push(
                "EXISTS (SELECT 1 FROM order_products AS f WHERE f.order_id = o.id AND f.product_id = ?)"
            )
            values.push(productId)
        }
        const where = conditions.length > 0 ? "WHERE " + conditions.join(" AND ") : ""
        const [rows] = await this.pool.execute(`${SELECT_ORDERS} ${where} ORDER BY o.created_at DESC`, values)
        return rows
    }

    // One order by id, with its products and users, or undefined
    async findById(id) {
        const [rows] = await this.pool.execute(`${SELECT_ORDERS} WHERE o.id = ?`, [id])
        return rows[0]
    }

    // A new order: three tables to write, so a TRANSACTION. Returns the new id
    async create(productIds, userIds) {
        const connection = await this.pool.getConnection()
        try {
            await connection.beginTransaction()
            const [result] = await connection.execute("INSERT INTO orders () VALUES ()")
            await linkItems(connection, result.insertId, productIds, userIds)
            await connection.commit()
            return result.insertId
        } catch (err) {
            await connection.rollback() // something went wrong: undo EVERYTHING
            throw err
        } finally {
            connection.release() // the connection always goes back to the pool
        }
    }

    // Replaces the products and users of an order. Returns false if the order does not exist
    async update(id, productIds, userIds) {
        const connection = await this.pool.getConnection()
        try {
            await connection.beginTransaction()
            const [rows] = await connection.execute("SELECT id FROM orders WHERE id = ?", [id])
            if (rows.length === 0) {
                await connection.rollback()
                return false
            }
            await connection.execute("DELETE FROM order_products WHERE order_id = ?", [id])
            await connection.execute("DELETE FROM order_users WHERE order_id = ?", [id])
            await linkItems(connection, id, productIds, userIds)
            await connection.commit()
            return true
        } catch (err) {
            await connection.rollback()
            throw err
        } finally {
            connection.release()
        }
    }

    // The junction table rows disappear on their own (ON DELETE CASCADE)
    async delete(id) {
        const [result] = await this.pool.execute("DELETE FROM orders WHERE id = ?", [id])
        return result.affectedRows
    }
}