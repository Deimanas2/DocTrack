import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/authRoutes';
import doctorRoutes from './routes/doctorRoutes';
import testRoutes from './routes/testRoutes';
import appointmentRoutes from './routes/appointmentRoutes';
import reviewRoutes from './routes/reviewRoutes';
import { checkAndSendReminders } from './services/reminderService';
import adminRoutes from './routes/adminRoutes';
import path from 'path';
import { updateCompletedAppointments, cleanExpiredTimeSlots  } from './services/updateAppointmentsStatus';

dotenv.config();

const app = express();

app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true
}));
app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', message: 'DocTrack API is running' });
});

// Роуты
app.use('/api/auth', authRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/test', testRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/admin', adminRoutes);
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});
updateCompletedAppointments();
cleanExpiredTimeSlots();

setInterval(() => {
    checkAndSendReminders();
}, 10 * 60 * 1000);

setTimeout(() => {
    checkAndSendReminders();
}, 10000);
setInterval(() => {
    updateCompletedAppointments();
}, 5 * 60 * 1000);
setInterval(() => {
    cleanExpiredTimeSlots();
}, 60 * 60 * 1000);