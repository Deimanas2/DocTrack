export interface Clinic {
    id: number;
    name: string;
    type: 'hospital' | 'clinic' | 'laboratory';
    address: string;
    district: string;
    phone: string;
    email: string;
    working_hours: string;
    latitude?: number | null;   // Добавить
    longitude?: number | null;  // Добавить
}

export interface Doctor {
    id: number;
    clinic_id: number;
    full_name: string;
    specialty: string;
    experience_years: number;
    degree: string | null;
    category: 'highest' | 'first' | 'second' | 'none';
    education: string;
    advanced_training: string | null;
    treatment_areas: string[];
    avg_appointment_duration: number;
    rating: number;
    photo_url?: string;
    // Поля из JOIN с clinics
    clinic_name: string;
    clinic_address: string;
    clinic_district: string;
    clinic_phone?: string;
    clinic_working_hours?: string;
    clinic_type?: string;  // добавляем опционально
}

export interface TimeSlot {
    id: number;
    start_time: string;
    end_time: string;
}
export interface Appointment {
    id: number;
    user_id: number;
    doctor_id: number;
    time_slot_id: number;
    clinic_id: number;
    appointment_date: string;
    appointment_time: string;
    status: 'active' | 'completed' | 'cancelled';
    doctor_name: string;
    specialty: string;
    clinic_name: string;
    clinic_address: string;
    created_at: string;
}
export interface Review {
    id: number;
    user_id: number;
    doctor_id: number;
    appointment_id: number;
    rating: number;
    comment: string;
    created_at: string;
    user_name: string;
}

export interface CompletedAppointment {
    id: number;
    doctor_id: number;
    doctor_name: string;
    specialty: string;
    clinic_name: string;
    appointment_date: string;
    appointment_time: string;
    canReview: boolean;
    has_review: boolean | null;
}
export interface User {
    id: number;
    email: string;
    full_name: string;
    phone?: string;
    role?: string;
}