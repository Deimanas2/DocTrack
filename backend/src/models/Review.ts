import pool from '../config/database';

export interface Review {
    id: number;
    user_id: number;
    doctor_id: number;
    appointment_id: number;
    rating: number;
    comment: string;
    created_at: Date;
}

export const ReviewModel = {
    // Создать отзыв
    async create(userId: number, doctorId: number, appointmentId: number, rating: number, comment: string): Promise<Review> {
        const result = await pool.query(
            `INSERT INTO reviews (user_id, doctor_id, appointment_id, rating, comment)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING *`,
            [userId, doctorId, appointmentId, rating, comment]
        );
        return result.rows[0];
    },

    // Проверить, можно ли оставить отзыв (приём завершён и отзыва ещё нет)
    async canReview(userId: number, appointmentId: number): Promise<boolean> {
        const result = await pool.query(
            `SELECT a.id 
             FROM appointments a
             LEFT JOIN reviews r ON a.id = r.appointment_id
             WHERE a.id = $1 AND a.user_id = $2 AND a.status = 'completed' AND r.id IS NULL`,
            [appointmentId, userId]
        );
        return result.rows.length > 0;
    },

    // Получить отзывы врача
    async getDoctorReviews(doctorId: number): Promise<any[]> {
        const result = await pool.query(`
            SELECT r.*, u.full_name as user_name
            FROM reviews r
            JOIN users u ON r.user_id = u.id
            WHERE r.doctor_id = $1
            ORDER BY r.created_at DESC
        `, [doctorId]);
        return result.rows;
    },

    // Обновить рейтинг врача
    async updateDoctorRating(doctorId: number): Promise<void> {
        const result = await pool.query(
            `SELECT AVG(rating) as avg_rating FROM reviews WHERE doctor_id = $1`,
            [doctorId]
        );
        const avgRating = parseFloat(result.rows[0].avg_rating) || 0;

        await pool.query(
            `UPDATE doctors SET rating = $1 WHERE id = $2`,
            [avgRating, doctorId]
        );
    },

    // Проверить, оставлял ли уже отзыв на этот приём
    async hasReview(appointmentId: number): Promise<boolean> {
        const result = await pool.query(
            `SELECT id FROM reviews WHERE appointment_id = $1`,
            [appointmentId]
        );
        return result.rows.length > 0;
    }
};