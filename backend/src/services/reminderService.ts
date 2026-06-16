import pool from '../config/database';
import { sendAppointmentReminder } from './emailService';

// Проверяем записи и отправляем напоминания
export const checkAndSendReminders = async () => {
    console.log('Checking appointments for reminders...', new Date().toISOString());

    try {
        // Находим записи, до которых осталось 2 часа ± 5 минут
        const result = await pool.query(`
            SELECT 
                a.id,
                a.appointment_date,
                a.appointment_time,
                u.email as patient_email,
                u.full_name as patient_name,
                d.full_name as doctor_name,
                d.specialty,
                c.name as clinic_name,
                c.address as clinic_address,
                a.reminder_sent
            FROM appointments a
            JOIN users u ON a.user_id = u.id
            JOIN doctors d ON a.doctor_id = d.id
            JOIN clinics c ON a.clinic_id = c.id
            WHERE a.status = 'active'
            AND a.reminder_sent IS NOT TRUE
            AND (a.appointment_date || ' ' || a.appointment_time)::timestamp 
                BETWEEN NOW() + INTERVAL '1 hour 55 minutes' 
                AND NOW() + INTERVAL '2 hours 5 minutes'
        `);

        console.log(`Found ${result.rows.length} appointments for reminders`);

        for (const apt of result.rows) {
            const sent = await sendAppointmentReminder(
                apt.patient_email,
                apt.patient_name,
                apt.doctor_name,
                apt.specialty,
                apt.clinic_name,
                apt.clinic_address,
                apt.appointment_date,
                apt.appointment_time.slice(0, 5)
            );

            if (sent) {
                // Отмечаем, что напоминание отправлено
                await pool.query(
                    `UPDATE appointments SET reminder_sent = TRUE, reminder_sent_at = CURRENT_TIMESTAMP WHERE id = $1`,
                    [apt.id]
                );
                console.log(`Reminder sent for appointment ${apt.id}`);
            }
        }
    } catch (error) {
        console.error('Reminder service error:', error);
    }
};