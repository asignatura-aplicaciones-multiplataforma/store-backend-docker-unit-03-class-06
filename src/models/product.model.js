import pkg from 'pg';
import fs from 'fs';
const { Pool } = pkg;
class ProductsModel {

    constructor() {
        const ssl_path = process.env.DB_SSL_CA;

        this.pool = new Pool({
            user: process.env.DB_USER,      
            host: process.env.DB_HOST,
            database: process.env.DB_NAME,
            password: process.env.DB_PASSWORD, 
            port: process.env.DB_PORT,
            ssl: {
                ca: fs.readFileSync(ssl_path).toString(),
                rejectUnauthorized: true,
            },
        });
    }

    async init() {
        const query = `
        CREATE TABLE IF NOT EXISTS products (
            id SERIAL PRIMARY KEY,
            name TEXT NOT NULL,
            price NUMERIC(10, 2) NOT NULL
        );
        `;
        await this.pool.query(query);
        console.log("✅ Tabla 'products' verificada/creada");
    }

    async getAll() {
        const query = 'SELECT * FROM products ORDER BY id';
        const { rows } = await this.pool.query(query);
        return rows; // devuelve un array de objetos
    }

    async create(data) {
        const query = `
            INSERT INTO products (name, price)
            VALUES ($1, $2)
            RETURNING *;
        `;
        const values = [data.name, data.price];

        const { rows } = await this.pool.query(query, values);
        return rows[0]; // devuelve el producto insertado
    }
}

export default ProductsModel;