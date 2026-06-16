import pool from '../config/database';

export interface Clinic {
    id: number;
    name: string;
    type: string;
    address: string;
    district: string;
    phone: string;
    email: string;
    working_hours: string;
    latitude: number;
    longitude: number;
}

export const ClinicModel = {
    async findAll(): Promise<Clinic[]> {
        const result = await pool.query('SELECT * FROM clinics ORDER BY name');
        return result.rows;
    },

    async findById(id: number): Promise<Clinic | null> {
        const result = await pool.query('SELECT * FROM clinics WHERE id = $1', [id]);
        return result.rows[0] || null;
    },

    async findByDistrict(district: string): Promise<Clinic[]> {
        const result = await pool.query('SELECT * FROM clinics WHERE district = $1', [district]);
        return result.rows;
    },

    async findByType(type: string): Promise<Clinic[]> {
        const result = await pool.query('SELECT * FROM clinics WHERE type = $1', [type]);
        return result.rows;
    }
};