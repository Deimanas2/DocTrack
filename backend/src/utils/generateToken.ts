import jwt from 'jsonwebtoken';

const generateToken = (userId: number, email: string, role: string = 'user'): string => {
    const secret = process.env.JWT_SECRET || 'default_secret_change_me';
    return jwt.sign(
        { id: userId, email, role },
        secret,
        { expiresIn: '7d' }
    );
};

export default generateToken;