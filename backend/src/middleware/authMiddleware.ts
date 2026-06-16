import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export interface AuthRequest extends Request {
    user?: {
        id: number;
        email: string;
        role: string;
    };
}

export const protect = (req: AuthRequest, res: Response, next: NextFunction) => {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
        res.status(401).json({ message: 'Нет доступа' });
        return;
    }

    try {
        const secret = process.env.JWT_SECRET || 'default_secret_change_me';
        const decoded = jwt.verify(token, secret) as { id: number; email: string; role: string };
        console.log('Decoded token:', decoded);

        req.user = decoded;
        next();
    } catch (error) {
        console.error('Token error:', error);
        res.status(401).json({ message: 'Недействительный токен' });
    }
};
