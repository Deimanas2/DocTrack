import { Request, Response } from 'express';
import { UserModel } from '../models/User';
import generateToken from '../utils/generateToken';
import pool from '../config/database';

export const register = async (req: Request, res: Response) => {
    try {
        const { email, password, full_name } = req.body;

        if (!email || !password || !full_name) {
            res.status(400).json({ message: 'Все поля обязательны' });
            return;
        }

        if (password.length < 6) {
            res.status(400).json({ message: 'Пароль должен быть не менее 6 символов' });
            return;
        }

        const existingUser = await UserModel.findByEmail(email);
        if (existingUser) {
            res.status(400).json({ message: 'Пользователь с таким email уже существует' });
            return;
        }

        const user = await UserModel.create(email, password, full_name);
        const roleResult = await pool.query('SELECT role FROM users WHERE id = $1', [user.id]);
        const role = roleResult.rows[0]?.role || 'user';
        const token = generateToken(user.id, user.email, role);

        res.status(201).json({
            success: true,
            token,
            user: {
                id: user.id,
                email: user.email,
                full_name: user.full_name,
                role: role
            }
        });
    } catch (error) {
        console.error('Register error:', error);
        res.status(500).json({ message: 'Ошибка сервера' });
    }
};

export const login = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            res.status(400).json({ message: 'Email и пароль обязательны' });
            return;
        }

        const user = await UserModel.findByEmail(email);
        if (!user) {
            res.status(401).json({ message: 'Неверный email или пароль' });
            return;
        }

        const isPasswordValid = await UserModel.comparePassword(password, user.password_hash);
        if (!isPasswordValid) {
            res.status(401).json({ message: 'Неверный email или пароль' });
            return;
        }

        const roleResult = await pool.query('SELECT role FROM users WHERE id = $1', [user.id]);
        const role = roleResult.rows[0]?.role || 'user';
        const token = generateToken(user.id, user.email, role);


        res.json({
            success: true,
            token,
            user: {
                id: user.id,
                email: user.email,
                full_name: user.full_name,
                role: role
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Ошибка сервера' });
    }
};

export const getMe = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).user?.id;
        const result = await pool.query(
            'SELECT id, email, full_name, role FROM users WHERE id = $1',  // Добавьте role
            [userId]
        );

        if (result.rows.length === 0) {
            res.status(404).json({ message: 'Пользователь не найден' });
            return;
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error('GetMe error:', error);
        res.status(500).json({ message: 'Ошибка сервера' });
    }
};