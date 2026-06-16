import { Request, Response } from 'express';
import pool from '../config/database';
import { AppointmentModel } from '../models/Appointment';

// Зарезервировать талон
export const reserveSlot = async (req: Request, res: Response) => {
    try {
        const { slotId } = req.body;
        const userId = (req as any).user?.id;

        if (!slotId) {
            res.status(400).json({ message: 'ID талона обязателен' });
            return;
        }

        // Проверяем, что талон свободен
        const slotCheck = await pool.query(
            'SELECT * FROM time_slots WHERE id = $1 AND status = \'free\'',
            [slotId]
        );

        if (slotCheck.rows.length === 0) {
            res.status(400).json({ message: 'Талон уже занят или не существует' });
            return;
        }

        // Резервируем на 10 минут
        await pool.query(
            'UPDATE time_slots SET status = \'reserved\', reserved_at = CURRENT_TIMESTAMP WHERE id = $1',
            [slotId]
        );

        // Автоматическое освобождение через 10 минут (установка таймаута)
        setTimeout(async () => {
            await pool.query(
                'UPDATE time_slots SET status = \'free\', reserved_at = NULL WHERE id = $1 AND status = \'reserved\'',
                [slotId]
            );
        }, 10 * 60 * 1000);

        res.json({ success: true, message: 'Талон зарезервирован на 10 минут' });
    } catch (error) {
        console.error('Reserve error:', error);
        res.status(500).json({ message: 'Ошибка резервирования' });
    }
};

// Подтвердить запись
export const confirmAppointment = async (req: Request, res: Response) => {
    try {
        const { slotId, doctorId, clinicId, date, time } = req.body;
        const userId = (req as any).user?.id;

        if (!slotId || !doctorId || !clinicId || !date || !time) {
            res.status(400).json({ message: 'Все поля обязательны' });
            return;
        }

        // Проверяем двойную запись
        const isDuplicate = await AppointmentModel.checkDuplicate(userId, doctorId, date, time);
        if (isDuplicate) {
            res.status(400).json({ message: 'Вы уже записаны к этому врачу на это время' });
            return;
        }

        // Проверяем, что талон всё ещё зарезервирован или свободен
        const slotCheck = await pool.query(
            'SELECT * FROM time_slots WHERE id = $1 AND status IN (\'reserved\', \'free\')',
            [slotId]
        );

        if (slotCheck.rows.length === 0) {
            res.status(400).json({ message: 'Талон уже занят. Попробуйте другой слот' });
            return;
        }

        // Создаём запись
        const appointment = await AppointmentModel.create(
            userId, doctorId, slotId, clinicId, date, time
        );

        // Меняем статус талона на 'booked'
        await pool.query(
            'UPDATE time_slots SET status = \'booked\' WHERE id = $1',
            [slotId]
        );

        res.json({
            success: true,
            message: 'Вы успешно записаны на приём',
            appointment
        });
    } catch (error) {
        console.error('Confirm error:', error);
        res.status(500).json({ message: 'Ошибка подтверждения записи' });
    }
};

// Получить записи пользователя
export const getUserAppointments = async (req: Request, res: Response) => {
    try {
        const userId = (req as any).user?.id;
        const appointments = await AppointmentModel.getUserAppointments(userId);
        res.json(appointments);
    } catch (error) {
        console.error('Get appointments error:', error);
        res.status(500).json({ message: 'Ошибка получения записей' });
    }
};

// Отменить запись
export const cancelAppointment = async (req: Request, res: Response) => {
    try {
        const appointmentId = parseInt(req.params.id as string);
        const userId = (req as any).user?.id;

        // Получаем информацию о талоне
        const appointment = await pool.query(
            'SELECT time_slot_id, appointment_date, appointment_time FROM appointments WHERE id = $1 AND user_id = $2',
            [appointmentId, userId]
        );

        if (appointment.rows.length === 0) {
            res.status(404).json({ message: 'Запись не найдена' });
            return;
        }

        // Проверяем, что до приёма больше 2 часов
        const appointmentDateTime = new Date(`${appointment.rows[0].appointment_date}T${appointment.rows[0].appointment_time}`);
        const now = new Date();
        const hoursDiff = (appointmentDateTime.getTime() - now.getTime()) / (1000 * 60 * 60);

        if (hoursDiff < 2) {
            res.status(400).json({ message: 'Отмена невозможна: до приёма менее 2 часов' });
            return;
        }

        // Отменяем запись
        const cancelled = await AppointmentModel.cancel(appointmentId, userId);

        if (cancelled) {
            // Освобождаем талон
            await pool.query(
                'UPDATE time_slots SET status = \'free\' WHERE id = $1',
                [appointment.rows[0].time_slot_id]
            );
            res.json({ success: true, message: 'Запись успешно отменена' });
        } else {
            res.status(400).json({ message: 'Не удалось отменить запись' });
        }
    } catch (error) {
        console.error('Cancel error:', error);
        res.status(500).json({ message: 'Ошибка отмены записи' });
    }
};