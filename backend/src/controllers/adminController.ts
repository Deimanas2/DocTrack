import { Request, Response } from 'express';
import pool from '../config/database';
import { upload } from '../config/multer';
import path from 'path';

// ============ УПРАВЛЕНИЕ КЛИНИКАМИ ============

export const getAllClinics = async (req: Request, res: Response) => {
    try {
        const result = await pool.query('SELECT * FROM clinics ORDER BY name');
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ message: 'Ошибка получения клиник' });
    }
};

export const createClinic = async (req: Request, res: Response) => {
    try {
        const { name, type, address, district, phone, email, working_hours, latitude, longitude } = req.body;

        const result = await pool.query(
            `INSERT INTO clinics (name, type, address, district, phone, email, working_hours, latitude, longitude)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
                 RETURNING *`,
            [name, type, address, district, phone, email, working_hours, latitude || null, longitude || null]
        );

        res.json(result.rows[0]);
    } catch (error) {
        console.error('Create clinic error:', error);
        res.status(500).json({ message: 'Ошибка создания клиники' });
    }
};

export const updateClinic = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id as string);
        const { name, type, address, district, phone, email, working_hours, latitude, longitude } = req.body;

        const result = await pool.query(
            `UPDATE clinics SET
                                name = $1, type = $2, address = $3, district = $4,
                                phone = $5, email = $6, working_hours = $7,
                                latitude = $8, longitude = $9
             WHERE id = $10 RETURNING *`,
            [name, type, address, district, phone, email, working_hours, latitude || null, longitude || null, id]
        );

        res.json(result.rows[0]);
    } catch (error) {
        console.error('Update clinic error:', error);
        res.status(500).json({ message: 'Ошибка обновления клиники' });
    }
};

export const deleteClinic = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id as string);
        await pool.query('DELETE FROM clinics WHERE id = $1', [id]);
        res.json({ message: 'Клиника удалена' });
    } catch (error) {
        res.status(500).json({ message: 'Ошибка удаления клиники' });
    }
};

// ============ УПРАВЛЕНИЕ ВРАЧАМИ ============

export const getAllDoctors = async (req: Request, res: Response) => {
    try {
        const result = await pool.query(`
            SELECT d.*, c.name as clinic_name 
            FROM doctors d
            JOIN clinics c ON d.clinic_id = c.id
            ORDER BY d.full_name
        `);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ message: 'Ошибка получения врачей' });
    }
};

export const createDoctor = async (req: Request, res: Response) => {
    try {
        const { clinic_id, full_name, specialty, experience_years, degree, category, education, advanced_training, treatment_areas, avg_appointment_duration, photo_url } = req.body;

        const result = await pool.query(
            `INSERT INTO doctors (clinic_id, full_name, specialty, experience_years, degree, category, education, advanced_training, treatment_areas, avg_appointment_duration, photo_url)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10,$11)
             RETURNING *`,
            [clinic_id, full_name, specialty, experience_years, degree, category, education, advanced_training, treatment_areas, avg_appointment_duration, photo_url]
        );

        res.json(result.rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Ошибка создания врача' });
    }
};

export const updateDoctor = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id as string);
        const { clinic_id, full_name, specialty, experience_years, degree, category, education, advanced_training, treatment_areas, avg_appointment_duration, photo_url } = req.body;

        const result = await pool.query(
            `UPDATE doctors SET 
                clinic_id = $1, full_name = $2, specialty = $3, experience_years = $4, 
                degree = $5, category = $6, education = $7, advanced_training = $8, 
                treatment_areas = $9, avg_appointment_duration = $10, photo_url = $11, updated_at = CURRENT_TIMESTAMP
             WHERE id = $12 RETURNING *`,
            [clinic_id, full_name, specialty, experience_years, degree, category, education, advanced_training, treatment_areas, avg_appointment_duration, id, photo_url]
        );

        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ message: 'Ошибка обновления врача' });
    }
};
// Функция загрузки фото
export const uploadDoctorPhoto = async (req: Request, res: Response) => {
    try {
        const doctorId = parseInt(req.params.id as string);

        if (!req.file) {
            res.status(400).json({ message: 'Файл не загружен' });
            return;
        }

        const photoUrl = `/uploads/${req.file.filename}`;

        await pool.query(
            'UPDATE doctors SET photo_url = $1 WHERE id = $2',
            [photoUrl, doctorId]
        );

        res.json({ success: true, photo_url: photoUrl });
    } catch (error) {
        console.error('Upload photo error:', error);
        res.status(500).json({ message: 'Ошибка загрузки фото' });
    }
};

export const deleteDoctor = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id as string);
        await pool.query('DELETE FROM doctors WHERE id = $1', [id]);
        res.json({ message: 'Врач удалён' });
    } catch (error) {
        res.status(500).json({ message: 'Ошибка удаления врача' });
    }
};
// ============ УПРАВЛЕНИЕ ТАЛОНАМИ ============

export const getDoctorSlots = async (req: Request, res: Response) => {
    try {
        const doctorId = parseInt(req.params.doctorId as string);
        const { startDate, endDate } = req.query;

        let query = `
            SELECT ts.*, d.full_name as doctor_name
            FROM time_slots ts
            JOIN doctors d ON ts.doctor_id = d.id
            WHERE ts.doctor_id = $1
        `;
        const params: any[] = [doctorId];
        let paramIndex = 2;

        if (startDate) {
            query += ` AND ts.appointment_date >= $${paramIndex}`;
            params.push(startDate);
            paramIndex++;
        }

        if (endDate) {
            query += ` AND ts.appointment_date <= $${paramIndex}`;
            params.push(endDate);
            paramIndex++;
        }

        query += ` ORDER BY ts.appointment_date, ts.start_time`;

        const result = await pool.query(query, params);
        res.json(result.rows);
    } catch (error) {
        console.error('Get slots error:', error);
        res.status(500).json({ message: 'Ошибка получения талонов' });
    }
};

export const addTimeSlots = async (req: Request, res: Response) => {
    try {
        const { doctorId, dates, startTime, endTime, intervalMinutes } = req.body;

        if (!doctorId || !dates || !dates.length || !startTime || !endTime) {
            res.status(400).json({ message: 'Все поля обязательны' });
            return;
        }

        const slots = [];
        const interval = intervalMinutes || 30;

        // Генерируем временные слоты
        const start = new Date(`2000-01-01T${startTime}`);
        const end = new Date(`2000-01-01T${endTime}`);
        const times = [];

        let current = start;
        while (current < end) {
            const timeStr = current.toTimeString().slice(0, 5);
            const nextTime = new Date(current.getTime() + interval * 60000);
            const endTimeStr = nextTime.toTimeString().slice(0, 5);
            times.push({ start: timeStr, end: endTimeStr });
            current = nextTime;
        }

        // Для каждой даты добавляем слоты
        for (const date of dates) {
            for (const time of times) {
                try {
                    await pool.query(
                        `INSERT INTO time_slots (doctor_id, appointment_date, start_time, end_time, status)
                         VALUES ($1, $2, $3, $4, 'free')
                         ON CONFLICT (doctor_id, appointment_date, start_time) DO NOTHING`,
                        [doctorId, date, time.start, time.end]
                    );
                    slots.push({ date, start: time.start, end: time.end });
                } catch (err) {
                    console.error('Error adding slot:', err);
                }
            }
        }

        res.json({
            success: true,
            message: `Добавлено ${slots.length} талонов`,
            slots
        });
    } catch (error) {
        console.error('Add slots error:', error);
        res.status(500).json({ message: 'Ошибка добавления талонов' });
    }
};

export const deleteTimeSlot = async (req: Request, res: Response) => {
    try {
        const slotId = parseInt(req.params.id as string);

        const result = await pool.query(
            'DELETE FROM time_slots WHERE id = $1 AND status = $2 RETURNING *',
            [slotId, 'free']
        );

        if (result.rows.length === 0) {
            res.status(400).json({ message: 'Нельзя удалить занятый или зарезервированный талон' });
            return;
        }

        res.json({ success: true, message: 'Талон удалён' });
    } catch (error) {
        console.error('Delete slot error:', error);
        res.status(500).json({ message: 'Ошибка удаления талона' });
    }
};

export const bulkDeleteSlots = async (req: Request, res: Response) => {
    try {
        const { doctorId, startDate, endDate } = req.body;

        const result = await pool.query(
            `DELETE FROM time_slots 
             WHERE doctor_id = $1 
               AND appointment_date BETWEEN $2 AND $3 
               AND status = 'free'`,
            [doctorId, startDate, endDate]
        );

        res.json({
            success: true,
            message: `Удалено ${result.rowCount} талонов`
        });
    } catch (error) {
        console.error('Bulk delete error:', error);
        res.status(500).json({ message: 'Ошибка массового удаления' });
    }
};
