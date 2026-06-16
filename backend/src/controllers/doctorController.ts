import { Request, Response } from 'express';
import { DoctorModel } from '../models/Doctor';
import { ClinicModel } from '../models/Clinic';
import pool from "../config/database";

export const getAllDoctors = async (req: Request, res: Response) => {
    try {
        const doctors = await DoctorModel.findAll();
        res.json(doctors);
    } catch (error) {
        console.error('Get doctors error:', error);
        res.status(500).json({ message: 'Ошибка получения списка врачей' });
    }
};

export const getDoctorById = async (req: Request, res: Response) => {
    try {
        const id = parseInt(req.params.id as string);
        const doctor = await DoctorModel.findById(id);

        if (!doctor) {
            res.status(404).json({ message: 'Врач не найден' });
            return;
        }

        res.json(doctor);
    } catch (error) {
        console.error('Get doctor error:', error);
        res.status(500).json({ message: 'Ошибка получения информации о враче' });
    }
};

export const searchDoctors = async (req: Request, res: Response) => {
    try {
        const { specialty, district, clinicType, clinicId } = req.query;

        const doctors = await DoctorModel.search({
            specialty: specialty as string,
            district: district as string,
            clinicType: clinicType as string,
            clinicId: clinicId ? parseInt(clinicId as string) : undefined
        });

        res.json(doctors);
    } catch (error) {
        console.error('Search doctors error:', error);
        res.status(500).json({ message: 'Ошибка поиска врачей' });
    }
};

export const getDoctorAvailableDates = async (req: Request, res: Response) => {
    try {
        const doctorId = parseInt(req.params.id as string);
        const dates = await DoctorModel.getAvailableDates(doctorId);
        res.json(dates);
    } catch (error) {
        console.error('Get available dates error:', error);
        res.status(500).json({ message: 'Ошибка получения доступных дат' });
    }
};

export const getDoctorAvailableSlots = async (req: Request, res: Response) => {
    try {
        const doctorId = parseInt(req.params.id as string);
        const { date } = req.query;

        if (!date) {
            res.status(400).json({ message: 'Дата обязательна' });
            return;
        }

        const slots = await DoctorModel.getAvailableSlots(doctorId, date as string);
        res.json(slots);
    } catch (error) {
        console.error('Get available slots error:', error);
        res.status(500).json({ message: 'Ошибка получения доступных слотов' });
    }
};

export const getAllClinics = async (req: Request, res: Response) => {
    try {
        const result = await pool.query(
            'SELECT id, name, type, address, district, phone, email, working_hours, latitude, longitude FROM clinics ORDER BY name'
        );
        res.json(result.rows);
    } catch (error) {
        console.error('Get clinics error:', error);
        res.status(500).json({ message: 'Ошибка получения списка клиник' });
    }
};