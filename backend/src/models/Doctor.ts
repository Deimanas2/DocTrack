import pool from '../config/database';

export interface Doctor {
    id: number;
    clinic_id: number;
    full_name: string;
    specialty: string;
    experience_years: number;
    degree: string | null;
    category: string;
    education: string;
    advanced_training: string | null;
    treatment_areas: string[];
    avg_appointment_duration: number;
    rating: number;
    clinic_name?: string;
    clinic_address?: string;
    clinic_district?: string;
}

export const DoctorModel = {
    async findAll(): Promise<Doctor[]> {
        const result = await pool.query(`
            SELECT d.*, c.name as clinic_name, c.address as clinic_address, c.district as clinic_district
            FROM doctors d
            JOIN clinics c ON d.clinic_id = c.id
            ORDER BY d.specialty, d.full_name
        `);
        return result.rows;
    },

    async findById(id: number): Promise<Doctor | null> {
        const result = await pool.query(`
            SELECT d.*, c.name as clinic_name, c.address as clinic_address, c.district as clinic_district,
                   c.phone as clinic_phone, c.working_hours as clinic_working_hours
            FROM doctors d
            JOIN clinics c ON d.clinic_id = c.id
            WHERE d.id = $1
        `, [id]);
        return result.rows[0] || null;
    },

    async search(filters: {
        specialty?: string;
        district?: string;
        clinicType?: string;
        clinicId?: number;
    }): Promise<Doctor[]> {
        let query = `
            SELECT d.*, c.name as clinic_name, c.address as clinic_address, c.district as clinic_district
            FROM doctors d
            JOIN clinics c ON d.clinic_id = c.id
            WHERE 1=1
        `;
        const params: any[] = [];
        let paramIndex = 1;

        if (filters.specialty) {
            query += ` AND d.specialty ILIKE $${paramIndex}`;
            params.push(`%${filters.specialty}%`);
            paramIndex++;
        }

        if (filters.district) {
            query += ` AND c.district = $${paramIndex}`;
            params.push(filters.district);
            paramIndex++;
        }

        if (filters.clinicType) {
            query += ` AND c.type = $${paramIndex}`;
            params.push(filters.clinicType);
            paramIndex++;
        }

        if (filters.clinicId) {
            query += ` AND d.clinic_id = $${paramIndex}`;
            params.push(filters.clinicId);
            paramIndex++;
        }

        query += ` ORDER BY d.rating DESC NULLS LAST, d.full_name`;

        const result = await pool.query(query, params);
        return result.rows;
    },

    async getAvailableDates(doctorId: number): Promise<string[]> {
        const result = await pool.query(`
            SELECT DISTINCT appointment_date
            FROM time_slots
            WHERE doctor_id = $1 AND status = 'free' AND appointment_date >= CURRENT_DATE
            ORDER BY appointment_date
            LIMIT 30
        `, [doctorId]);
        return result.rows.map(row => row.appointment_date);
    },

    async getAvailableSlots(doctorId: number, date: string): Promise<any[]> {
        const result = await pool.query(`
            SELECT id, start_time, end_time
            FROM time_slots
            WHERE doctor_id = $1 AND appointment_date = $2 AND status = 'free'
            ORDER BY start_time
        `, [doctorId, date]);
        return result.rows;
    }
};