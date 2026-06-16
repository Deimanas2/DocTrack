import pool from '../config/database';

export const updateCompletedAppointments = async () => {
    console.log('Checking for expired appointments...', new Date().toISOString());

    try {
        // Обновляем записи, у которых дата и время уже прошли
        const result = await pool.query(
            `UPDATE appointments 
             SET status = 'completed', updated_at = CURRENT_TIMESTAMP
             WHERE status = 'active' 
               AND (appointment_date < CURRENT_DATE 
                    OR (appointment_date = CURRENT_DATE AND appointment_time < CURRENT_TIME))
             RETURNING id`
        );

        if (result.rowCount && result.rowCount > 0) {
            console.log(`✅ Updated ${result.rowCount} appointments to 'completed'`);
        } else {
            console.log('No expired appointments found');
        }
    } catch (error) {
        console.error('Error updating appointments:', error);
    }
};
// Добавьте эту функцию в файл
export const cleanExpiredTimeSlots = async () => {
    console.log('Processing expired time slots...', new Date().toISOString());

    try {
        // 1. Находим просроченные талоны, которые ещё не обработаны
        const expiredSlots = await pool.query(
            `SELECT id, doctor_id, appointment_date, start_time
             FROM time_slots
             WHERE appointment_date < CURRENT_DATE
               AND status NOT IN ('expired')
                 LIMIT 1000`
        );

        if (expiredSlots.rows.length === 0) {
            console.log('No expired time slots found');
            return;
        }

        console.log(`Found ${expiredSlots.rows.length} expired time slots`);

        // 2. Для каждого просроченного талона обновляем связанные записи
        for (const slot of expiredSlots.rows) {
            // Находим активные записи, связанные с этим талоном
            const appointments = await pool.query(
                `UPDATE appointments 
                 SET status = 'completed', updated_at = CURRENT_TIMESTAMP
                 WHERE time_slot_id = $1 AND status = 'active'
                 RETURNING id, user_id, doctor_id`,
                [slot.id]
            );

            if (appointments.rowCount && appointments.rowCount > 0) {
                console.log(`Completed ${appointments.rowCount} appointment(s) for expired slot ${slot.id}`);
            }

            // 3. Помечаем талон как expired (вместо удаления)
            await pool.query(
                `UPDATE time_slots 
                 SET status = 'expired' 
                 WHERE id = $1`,
                [slot.id]
            );
        }

        console.log(`✅ Processed ${expiredSlots.rows.length} expired time slots`);
    } catch (error) {
        console.error('Error processing expired time slots:', error);
    }
};