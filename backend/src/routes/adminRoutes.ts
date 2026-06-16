import { Router } from 'express';
import { protect } from '../middleware/authMiddleware';
import { isAdmin } from '../middleware/adminMiddleware';
import {
    getAllClinics, createClinic, updateClinic, deleteClinic,
    getAllDoctors, createDoctor, updateDoctor, deleteDoctor,
    getDoctorSlots, addTimeSlots, deleteTimeSlot, bulkDeleteSlots
} from '../controllers/adminController';
import { upload } from '../config/multer';
import { uploadDoctorPhoto } from '../controllers/adminController';
import {cleanExpiredTimeSlots} from '../services/updateAppointmentsStatus'

const router = Router();

// Все админ-маршруты требуют авторизации и прав администратора
router.use(protect);
router.use(isAdmin);

// Клиники
router.get('/clinics', getAllClinics);
router.post('/clinics', createClinic);
router.put('/clinics/:id', updateClinic);
router.delete('/clinics/:id', deleteClinic);

// Врачи
router.get('/doctors', getAllDoctors);
router.post('/doctors', createDoctor);
router.post('/doctors/:id/photo', upload.single('photo'), uploadDoctorPhoto);
router.put('/doctors/:id', updateDoctor);
router.delete('/doctors/:id', deleteDoctor);

// Управление талонами
router.get('/doctors/:doctorId/slots', getDoctorSlots);
router.post('/slots', addTimeSlots);
router.delete('/slots/:id', deleteTimeSlot);
router.post('/slots/bulk-delete', bulkDeleteSlots);

router.post('/clean-slots', cleanExpiredTimeSlots);


export default router;