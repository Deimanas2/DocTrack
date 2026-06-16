import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getDoctorById, getAvailableDates, getAvailableSlots, reserveSlot, confirmAppointment } from '../services/api';
import type { Doctor, TimeSlot } from '../types';

const AppointmentPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [doctor, setDoctor] = useState<Doctor | null>(null);
    const [availableDates, setAvailableDates] = useState<string[]>([]);
    const [selectedDate, setSelectedDate] = useState<string>('');
    const [availableSlots, setAvailableSlots] = useState<TimeSlot[]>([]);
    const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
    const [loading, setLoading] = useState(true);
    const [loadingDates, setLoadingDates] = useState(false);
    const [confirming, setConfirming] = useState(false);

    // Загружаем информацию о враче
    useEffect(() => {
        if (id) {
            getDoctorById(parseInt(id))
                .then(setDoctor)
                .catch(error => console.error('Error loading doctor:', error))
                .finally(() => setLoading(false));
        }
    }, [id]);

    // Загружаем доступные даты при загрузке врача
    useEffect(() => {
        if (id && doctor) {
            setLoadingDates(true);
            getAvailableDates(parseInt(id))
                .then(dates => {
                    console.log('Available dates:', dates);
                    setAvailableDates(dates);
                    // Если есть даты, выбираем первую по умолчанию
                    if (dates.length > 0 && !selectedDate) {
                        setSelectedDate(dates[0]);
                    }
                })
                .catch(error => console.error('Error loading dates:', error))
                .finally(() => setLoadingDates(false));
        }
    }, [id, doctor]);

    // Загружаем слоты при выборе даты
    useEffect(() => {
        if (id && selectedDate) {
            getAvailableSlots(parseInt(id), selectedDate)
                .then(slots => {
                    console.log('Available slots for', selectedDate, ':', slots);
                    setAvailableSlots(slots);
                    setSelectedSlot(null);
                })
                .catch(error => console.error('Error loading slots:', error));
        }
    }, [id, selectedDate]);

    const handleDateSelect = (date: string) => {
        setSelectedDate(date);
        setSelectedSlot(null);
    };

    const handleSlotSelect = (slot: TimeSlot) => {
        setSelectedSlot(slot);
    };

    const handleConfirm = async () => {
        if (!selectedSlot || !doctor || !selectedDate) return;

        setConfirming(true);
        try {
            // Резервируем талон
            await reserveSlot(selectedSlot.id);

            // Подтверждаем запись
            await confirmAppointment({
                slotId: selectedSlot.id,
                doctorId: doctor.id,
                clinicId: doctor.clinic_id,
                date: selectedDate,
                time: selectedSlot.start_time
            });

            alert('✅ Вы успешно записаны на приём!');
            navigate('/dashboard');
        } catch (error: any) {
            console.error('Confirmation error:', error);
            alert(error.response?.data?.message || 'Ошибка при записи');
        } finally {
            setConfirming(false);
        }
    };

    const formatDate = (dateStr: string) => {
        const date = new Date(dateStr);
        return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', weekday: 'short' });
    };

    if (loading) {
        return <div style={{ padding: '20px', textAlign: 'center' }}>Загрузка информации о враче...</div>;
    }

    if (!doctor) {
        return <div style={{ padding: '20px', textAlign: 'center' }}>Врач не найден</div>;
    }

    return (
        <div style={{ maxWidth: '800px', margin: '0 auto', padding: '20px' }}>
            <button onClick={() => navigate(-1)} style={{ marginBottom: '20px', cursor: 'pointer' }}>← Назад</button>

            <div style={{ backgroundColor: '#fff', borderRadius: '15px', padding: '25px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)' }}>
                <h2>📅 Запись на приём</h2>
                <p style={{ fontSize: '18px' }}>
                    {doctor.full_name} — {doctor.specialty}
                </p>
                <p style={{ color: '#666' }}>
                    🏥 {doctor.clinic_name} • 📍 {doctor.clinic_address}
                </p>

                <hr style={{ margin: '20px 0' }} />

                {/* Выбор даты */}
                <h3>Выберите дату</h3>
                {loadingDates ? (
                    <p>Загрузка доступных дат...</p>
                ) : availableDates.length === 0 ? (
                    <p style={{ color: 'red' }}>Нет доступных дат для записи. Попробуйте позже.</p>
                ) : (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '30px' }}>
                        {availableDates.map(date => (
                            <button
                                key={date}
                                onClick={() => handleDateSelect(date)}
                                style={{
                                    padding: '10px 15px',
                                    backgroundColor: selectedDate === date ? '#27ae60' : '#f0f0f0',
                                    color: selectedDate === date ? '#fff' : '#333',
                                    border: 'none',
                                    borderRadius: '8px',
                                    cursor: 'pointer'
                                }}
                            >
                                {formatDate(date)}
                            </button>
                        ))}
                    </div>
                )}

                {/* Выбор времени */}
                {selectedDate && (
                    <>
                        <h3>Выберите время</h3>
                        {availableSlots.length === 0 ? (
                            <p style={{ color: 'red' }}>Нет свободных талонов на эту дату</p>
                        ) : (
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '30px' }}>
                                {availableSlots.map(slot => (
                                    <button
                                        key={slot.id}
                                        onClick={() => handleSlotSelect(slot)}
                                        style={{
                                            padding: '10px 20px',
                                            backgroundColor: selectedSlot?.id === slot.id ? '#27ae60' : '#e8f4fd',
                                            color: selectedSlot?.id === slot.id ? '#fff' : '#3498db',
                                            border: 'none',
                                            borderRadius: '8px',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        {slot.start_time.slice(0, 5)}
                                    </button>
                                ))}
                            </div>
                        )}
                    </>
                )}

                {/* Кнопка подтверждения */}
                {selectedSlot && selectedDate && (
                    <div style={{ textAlign: 'center', marginTop: '20px' }}>
                        <button
                            onClick={handleConfirm}
                            disabled={confirming}
                            style={{
                                backgroundColor: '#27ae60',
                                color: '#fff',
                                padding: '12px 30px',
                                fontSize: '16px',
                                border: 'none',
                                borderRadius: '8px',
                                cursor: confirming ? 'not-allowed' : 'pointer'
                            }}
                        >
                            {confirming ? 'Оформление...' : 'Подтвердить запись'}
                        </button>
                        <p style={{ fontSize: '12px', color: '#888', marginTop: '10px' }}>
                            Талон будет зарезервирован на 10 минут
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AppointmentPage;