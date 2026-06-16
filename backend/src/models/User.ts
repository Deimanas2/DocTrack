import pool from '../config/database';
import bcrypt from 'bcryptjs';

export interface User {
    id: number;
    email: string;
    password_hash: string;
    full_name: string;
    role?: string;
    created_at: Date;
}

export const UserModel = {
    async findByEmail(email: string): Promise<User | null> {
        const result = await pool.query(
            'SELECT id, email, password_hash, full_name, created_at FROM users WHERE email = $1',
            [email]
        );
        return result.rows[0] || null;
    },

    async findById(id: number): Promise<User | null> {
        const result = await pool.query(
            'SELECT id, email, full_name, created_at FROM users WHERE id = $1',
            [id]
        );
        return result.rows[0] || null;
    },

    async create(email: string, password: string, full_name: string): Promise<User> {
        const hashedPassword = await bcrypt.hash(password, 10);
        const result = await pool.query(
            `INSERT INTO users (email, password_hash, full_name)
             VALUES ($1, $2, $3)
                 RETURNING id, email, full_name, created_at`,
            [email, hashedPassword, full_name]
        );
        return result.rows[0];
    },

    async comparePassword(plainPassword: string, hashedPassword: string): Promise<boolean> {
        return bcrypt.compare(plainPassword, hashedPassword);
    }
};