import { Router } from 'express';
import pool from '../config/database';

const router = Router();

router.get('/users', async (req, res) => {
    try {
        const result = await pool.query('SELECT id, email, full_name FROM users');
        res.json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Database error' });
    }
});

export default router;