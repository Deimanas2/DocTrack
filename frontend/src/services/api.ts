import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Интерсептор для токена
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Аутентификация
export const register = async (email: string, password: string, full_name: string) => {
    const response = await api.post('/auth/register', { email, password, full_name });
    return response.data;
};

export const login = async (email: string, password: string) => {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
};

export const getMe = async () => {
    const response = await api.get('/auth/me');
    return response.data;
};

// Врачи и клиники
export const getDoctors = async () => {
    const response = await api.get('/doctors');
    return response.data;
};

export const searchDoctors = async (params: {
    specialty?: string;
    district?: string;
    clinicType?: string;
    clinicId?: number;
}) => {
    const response = await api.get('/doctors/search', { params });
    return response.data;
};

export const getDoctorById = async (id: number) => {
    const response = await api.get(`/doctors/${id}`);
    return response.data;
};

export const getClinics = async () => {
    const response = await api.get('/doctors/clinics');
    return response.data;
};

export const getAvailableDates = async (doctorId: number) => {
    const response = await api.get(`/doctors/${doctorId}/available-dates`);
    return response.data;
};

export const getAvailableSlots = async (doctorId: number, date: string) => {
    const response = await api.get(`/doctors/${doctorId}/available-slots`, {
        params: { date }
    });
    return response.data;
};
// Запись на приём
export const reserveSlot = async (slotId: number) => {
    const response = await api.post('/appointments/reserve', { slotId });
    return response.data;
};

export const confirmAppointment = async (data: {
    slotId: number;
    doctorId: number;
    clinicId: number;
    date: string;
    time: string;
}) => {
    const response = await api.post('/appointments/confirm', data);
    return response.data;
};

export const getUserAppointments = async () => {
    const response = await api.get('/appointments/my');
    return response.data;
};

export const cancelAppointment = async (appointmentId: number) => {
    const response = await api.delete(`/appointments/${appointmentId}`);
    return response.data;
};
// Отзывы
export const createReview = async (data: {
    doctorId: number;
    appointmentId: number;
    rating: number;
    comment: string;
}) => {
    const response = await api.post('/reviews', data);
    return response.data;
};

export const getDoctorReviews = async (doctorId: number) => {
    const response = await api.get(`/reviews/doctor/${doctorId}`);
    return response.data;
};

export const getCompletedAppointments = async () => {
    const response = await api.get('/reviews/completed/my');
    return response.data;
};

export default api;