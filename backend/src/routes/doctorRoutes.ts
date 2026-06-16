import { Router } from 'express';
import {
    getAllDoctors,
    getDoctorById,
    searchDoctors,
    getDoctorAvailableDates,
    getDoctorAvailableSlots,
    getAllClinics
} from '../controllers/doctorController';

const router = Router();

router.get('/', getAllDoctors);
router.get('/search', searchDoctors);
router.get('/clinics', getAllClinics);
router.get('/:id', getDoctorById);
router.get('/:id/available-dates', getDoctorAvailableDates);
router.get('/:id/available-slots', getDoctorAvailableSlots);

export default router;