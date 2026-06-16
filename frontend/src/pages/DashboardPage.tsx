import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getUserAppointments, cancelAppointment } from '../services/api';
import type { Appointment } from '../types';
import { getCompletedAppointments, createReview } from '../services/api';
import type { CompletedAppointment } from '../types';

const DashboardPage: React.FC = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [loading, setLoading] = useState(true);
    const [cancellingId, setCancellingId] = useState<number | null>(null);
    const [completedAppointments, setCompletedAppointments] = useState<CompletedAppointment[]>([]);
    const [showReviewModal, setShowReviewModal] = useState(false);
    const [selectedAppointment, setSelectedAppointment] = useState<CompletedAppointment | null>(null);
    const [reviewRating, setReviewRating] = useState(5);
    const [reviewComment, setReviewComment] = useState('');
    const [submitting, setSubmitting] = useState(false);


    // Загружаем записи пользователя
    const loadAppointments = async () => {
        setLoading(true);
        try {
            const data = await getUserAppointments();
            setAppointments(data);
        } catch (error) {
            console.error('Error loading appointments:', error);
        } finally {
            setLoading(false);
        }
    };
    const loadCompletedAppointments = async () => {
        try {
            const data = await getCompletedAppointments();
            setCompletedAppointments(data);
        } catch (error) {
            console.error('Error loading completed appointments:', error);
        }
    };

    useEffect(() => {
        loadAppointments();
        loadCompletedAppointments();
    }, []);
// Функция отправки отзыва:
    const handleSubmitReview = async () => {
        if (!selectedAppointment) return;
        if (!reviewComment.trim()) {
            alert('Пожалуйста, напишите комментарий');
            return;
        }

        setSubmitting(true);
        try {
            await createReview({
                doctorId: selectedAppointment.doctor_id,
                appointmentId: selectedAppointment.id,
                rating: reviewRating,
                comment: reviewComment
            });
            alert('Спасибо за ваш отзыв!');
            setShowReviewModal(false);
            setReviewRating(5);
            setReviewComment('');
            setSelectedAppointment(null);
            loadCompletedAppointments(); // Обновляем список
        } catch (error: any) {
            alert(error.response?.data?.message || 'Ошибка при отправке отзыва');
        } finally {
            setSubmitting(false);
        }
    };

    // Отмена записи
    const handleCancel = async (appointmentId: number) => {
        if (!confirm('Вы уверены, что хотите отменить запись?')) return;

        setCancellingId(appointmentId);
        try {
            await cancelAppointment(appointmentId);
            alert('Запись успешно отменена');
            loadAppointments(); // Обновляем список
        } catch (error: any) {
            alert(error.response?.data?.message || 'Ошибка при отмене');
        } finally {
            setCancellingId(null);
        }
    };

    // Фильтрация записей
    const activeList = appointments.filter(a => a.status === 'active');
    const cancelledList = appointments.filter(a => a.status === 'cancelled');

    const formatDate = (dateStr: string) => {
        // Парсим ISO строку и преобразуем в локальную дату
        const date = new Date(dateStr);
        return date.toLocaleDateString('ru-RU', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        });
    };

    const formatTime = (timeStr: string) => {
        return timeStr.slice(0, 5);
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '20px' }}>
            {/* Шапка */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                <h1>📋 Личный кабинет</h1>
                <button onClick={handleLogout} style={{ padding: '8px 16px', backgroundColor: '#e74c3c', color: '#fff', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>
                    Выйти
                </button>
            </div>

            {/* Информация о пользователе */}
            <div style={{ backgroundColor: '#e8f4fd', padding: '15px', borderRadius: '10px', marginBottom: '30px' }}>
                <p style={{ margin: 0 }}><strong>👤 {user?.full_name}</strong></p>
                <p style={{ margin: '5px 0 0 0', color: '#666' }}>📧 {user?.email}</p>
            </div>

            {/* Активные записи */}
            <div style={{ marginBottom: '40px' }}>
                <h2>📅 Активные записи</h2>
                {loading ? (
                    <p>Загрузка...</p>
                ) : activeList.length === 0 ? (
                    <div style={{ backgroundColor: '#f9f9f9', padding: '20px', textAlign: 'center', borderRadius: '10px' }}>
                        <p>У вас нет активных записей</p>
                        <button onClick={() => navigate('/doctors')} style={{ padding: '8px 16px', backgroundColor: '#27ae60', color: '#fff', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>
                            Найти врача →
                        </button>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                        {activeList.map((apt) => (
                            <div key={apt.id} style={{ border: '1px solid #27ae60', borderRadius: '10px', padding: '15px', backgroundColor: '#f0fff0' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', flexWrap: 'wrap' }}>
                                    <div>
                                        <h3 style={{ margin: '0 0 5px 0' }}>{apt.doctor_name}</h3>
                                        <p style={{ margin: '0 0 5px 0', color: '#666' }}>{apt.specialty}</p>
                                        <p style={{ margin: '0 0 5px 0', fontSize: '14px' }}>🏥 {apt.clinic_name}</p>
                                        <p style={{ margin: '0', fontSize: '14px', color: '#888' }}>📍 {apt.clinic_address}</p>
                                    </div>
                                    <div style={{ textAlign: 'right' }}>
                                        <p style={{ margin: '0 0 5px 0', fontSize: '18px', fontWeight: 'bold', color: '#27ae60' }}>
                                            {formatDate(apt.appointment_date)} в {formatTime(apt.appointment_time)}
                                        </p>
                                        <button
                                            onClick={() => handleCancel(apt.id)}
                                            disabled={cancellingId === apt.id}
                                            style={{ padding: '6px 12px', backgroundColor: '#e74c3c', color: '#fff', border: 'none', borderRadius: '5px', cursor: 'pointer', fontSize: '12px' }}
                                        >
                                            {cancellingId === apt.id ? 'Отмена...' : 'Отменить'}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
            {/* Отменённые записи */}
            {cancelledList.length > 0 && (
                <div>
                    <h2>❌ Отменённые записи</h2>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {cancelledList.map((apt) => (
                            <div key={apt.id} style={{ border: '1px solid #e74c3c', borderRadius: '10px', padding: '12px', backgroundColor: '#fee' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
                                    <div>
                                        <p style={{ margin: 0 }}><strong>{apt.doctor_name}</strong> — {apt.specialty}</p>
                                        <p style={{ margin: '5px 0 0 0', fontSize: '14px', color: '#666' }}>🏥 {apt.clinic_name}</p>
                                    </div>
                                    <div style={{ textAlign: 'right' }}>
                                        <p style={{ margin: 0, fontSize: '14px', color: '#888' }}>
                                            {formatDate(apt.appointment_date)} в {formatTime(apt.appointment_time)}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
            {/* Завершённые приёмы с возможностью отзыва */}
            <div style={{ marginBottom: '40px' }}>
                <h2>✅ Завершённые приёмы</h2>
                {completedAppointments.length === 0 ? (
                    <div style={{ backgroundColor: '#f9f9f9', padding: '20px', textAlign: 'center', borderRadius: '10px' }}>
                        <p>Нет завершённых приёмов</p>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {completedAppointments.map((apt) => (
                            <div key={apt.id} style={{ border: '1px solid #ccc', borderRadius: '10px', padding: '12px', backgroundColor: '#f9f9f9' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
                                    <div>
                                        <p style={{ margin: 0 }}><strong>{apt.doctor_name}</strong> — {apt.specialty}</p>
                                        <p style={{ margin: '5px 0 0 0', fontSize: '14px', color: '#666' }}>🏥 {apt.clinic_name}</p>
                                        <p style={{ margin: '5px 0 0 0', fontSize: '12px', color: '#888' }}>
                                            {formatDate(apt.appointment_date)} в {formatTime(apt.appointment_time)}
                                        </p>
                                    </div>
                                    <div>
                                        {apt.canReview ? (
                                            <button
                                                onClick={() => {
                                                    setSelectedAppointment(apt);
                                                    setShowReviewModal(true);
                                                }}
                                                style={{ padding: '8px 16px', backgroundColor: '#3498db', color: '#fff', border: 'none', borderRadius: '5px', cursor: 'pointer' }}
                                            >
                                                📝 Оставить отзыв
                                            </button>
                                        ) : (
                                            <span style={{ color: '#27ae60', fontSize: '14px' }}>✓ Отзыв оставлен</span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Модальное окно для отзыва */}
            {showReviewModal && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000
                }}>
                    <div style={{ backgroundColor: '#fff', borderRadius: '15px', padding: '25px', maxWidth: '500px', width: '90%' }}>
                        <h3>Оставить отзыв о враче</h3>
                        <p><strong>{selectedAppointment?.doctor_name}</strong></p>
                        <p style={{ fontSize: '14px', color: '#666' }}>{selectedAppointment?.specialty}</p>

                        <div style={{ marginBottom: '15px' }}>
                            <label>Оценка:</label>
                            <div style={{ display: 'flex', gap: '10px', marginTop: '5px' }}>
                                {[1, 2, 3, 4, 5].map(star => (
                                    <button
                                        key={star}
                                        onClick={() => setReviewRating(star)}
                                        style={{
                                            padding: '8px 12px',
                                            backgroundColor: reviewRating >= star ? '#f39c12' : '#ddd',
                                            color: '#fff',
                                            border: 'none',
                                            borderRadius: '5px',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        ⭐ {star}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div style={{ marginBottom: '20px' }}>
                            <label>Комментарий:</label>
                            <textarea
                                value={reviewComment}
                                onChange={(e) => setReviewComment(e.target.value)}
                                rows={4}
                                style={{ width: '100%', padding: '8px', marginTop: '5px', borderRadius: '5px', border: '1px solid #ccc' }}
                                placeholder="Поделитесь впечатлением о приёме..."
                            />
                        </div>

                        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                            <button onClick={() => setShowReviewModal(false)} style={{ padding: '8px 16px', backgroundColor: '#95a5a6', color: '#fff', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>
                                Отмена
                            </button>
                            <button onClick={handleSubmitReview} disabled={submitting} style={{ padding: '8px 16px', backgroundColor: '#27ae60', color: '#fff', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>
                                {submitting ? 'Отправка...' : 'Отправить отзыв'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DashboardPage;