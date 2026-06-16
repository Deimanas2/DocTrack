import { Router } from 'express';
import {
    reserveSlot,
    confirmAppointment,
    getUserAppointments,
    cancelAppointment
} from '../controllers/appointmentController';
import { protect } from '../middleware/authMiddleware';

const router = Router();

router.use(protect); // Все маршруты требуют авторизации

router.post('/reserve', reserveSlot);
router.post('/confirm', confirmAppointment);
router.get('/my', getUserAppointments);
router.delete('/:id', cancelAppointment);

export default router;