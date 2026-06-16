import { Router } from 'express';
import {
    createReview,
    getDoctorReviews,
    getCompletedAppointments
} from '../controllers/reviewController';
import { protect } from '../middleware/authMiddleware';

const router = Router();

// Публичные маршруты
router.get('/doctor/:id', getDoctorReviews);

// Защищённые маршруты
router.use(protect);
router.post('/', createReview);
router.get('/completed/my', getCompletedAppointments);

export default router;