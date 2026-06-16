import { Request, Response } from 'express';
import pool from '../config/database';
import { ReviewModel } from '../models/Review';

// Создать отзыв
export const createReview = async (req: Request, res: Response) => {
    try {
        const { doctorId, appointmentId, rating, comment } = req.body;
        const userId = (req as any).user?.id;

        console.log('Create review:', { doctorId, appointmentId, rating, comment, userId });

        if (!doctorId || !appointmentId || !rating || !comment) {
            res.status(400).json({ message: 'Все поля обязательны' });
            return;
        }

        if (rating < 1 || rating > 5) {
            res.status(400).json({ message: 'Оценка должна быть от 1 до 5' });
            return;
        }

        // Проверяем, можно ли оставить отзыв
        const canReview = await ReviewModel.canReview(userId, appointmentId);
        if (!canReview) {
            res.status(400).json({ message: 'Нельзя оставить отзыв. Приём не завершён или отзыв уже есть' });
            return;
        }

        // Создаём отзыв
        const review = await ReviewModel.create(userId, doctorId, appointmentId, rating, comment);

        // Обновляем рейтинг врача
        await ReviewModel.updateDoctorRating(doctorId);

        res.json({ success: true, message: 'Спасибо за ваш отзыв!', review });
    } catch (error) {
        console.error('Create review error:', error);
        res.status(500).json({ message: 'Ошибка при создании отзыва' });
    }
};

// Получить отзывы врача
export const getDoctorReviews = async (req: Request, res: Response) => {
    try {
        const doctorId = parseInt(req.params.id as string);
        const reviews = await ReviewModel.getDoctorReviews(doctorId);
        res.json(reviews);
    } catch (error) {
        console.error('Get reviews error:', error);
        res.status(500).json({ message: 'Ошибка получения отзывов' });
    }
};

// Получить завершённые приёмы пользователя (для возможности оставить отзыв)
export const getCompletedAppointments = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).user?.id;

        const result = await pool.query(`
            SELECT a.*, 
                   d.full_name as doctor_name, 
                   d.specialty,
                   c.name as clinic_name,
                   r.id as has_review
            FROM appointments a
            JOIN doctors d ON a.doctor_id = d.id
            JOIN clinics c ON a.clinic_id = c.id
            LEFT JOIN reviews r ON a.id = r.appointment_id
            WHERE a.user_id = $1 AND a.status = 'completed'
            ORDER BY a.appointment_date DESC
        `, [userId]);

        // Добавляем флаг canReview (есть ли уже отзыв)
        const appointments = result.rows.map((apt: any) => ({
            ...apt,
            canReview: !apt.has_review
        }));

        res.json(appointments);
    } catch (error) {
        console.error('Get completed appointments error:', error);
        res.status(500).json({ message: 'Ошибка получения завершённых приёмов' });
    }
};