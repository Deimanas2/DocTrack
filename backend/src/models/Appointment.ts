import pool from '../config/database';

export interface Appointment {
    id: number;
    user_id: number;
    doctor_id: number;
    time_slot_id: number;
    clinic_id: number;
    appointment_date: string;
    appointment_time: string;
    status: 'active' | 'completed' | 'cancelled';
    created_at: Date;
}

export const AppointmentModel = {
    // Создать запись
    async create(
        userId: number,
        doctorId: number,
        timeSlotId: number,
        clinicId: number,
        date: string,
        time: string
    ): Promise<Appointment> {
        const result = await pool.query(
            `INSERT INTO appointments (user_id, doctor_id, time_slot_id, clinic_id, appointment_date, appointment_time, status)
             VALUES ($1, $2, $3, $4, $5, $6, 'active')
             RETURNING *`,
            [userId, doctorId, timeSlotId, clinicId, date, time]
        );
        return result.rows[0];
    },

    // Получить записи пользователя
    async getUserAppointments(userId: number): Promise<any[]> {
        const result = await pool.query(`
            SELECT a.*, 
                   d.full_name as doctor_name, 
                   d.specialty,
                   c.name as clinic_name,
                   c.address as clinic_address
            FROM appointments a
            JOIN doctors d ON a.doctor_id = d.id
            JOIN clinics c ON a.clinic_id = c.id
            WHERE a.user_id = $1
            ORDER BY a.appointment_date, a.appointment_time
        `, [userId]);
        return result.rows;
    },

    // Отменить запись
    async cancel(id: number, userId: number): Promise<boolean> {
        const result = await pool.query(
            `UPDATE appointments 
             SET status = 'cancelled', updated_at = CURRENT_TIMESTAMP
             WHERE id = $1 AND user_id = $2 AND status = 'active'`,
            [id, userId]
        );
        return (result.rowCount ?? 0) > 0;
    },

    // Проверить, есть ли уже запись у пользователя на это время
    async checkDuplicate(userId: number, doctorId: number, date: string, time: string): Promise<boolean> {
        const result = await pool.query(
            `SELECT id FROM appointments 
             WHERE user_id = $1 AND doctor_id = $2 AND appointment_date = $3 AND appointment_time = $4 AND status = 'active'`,
            [userId, doctorId, date, time]
        );
        return result.rows.length > 0;
    }
};