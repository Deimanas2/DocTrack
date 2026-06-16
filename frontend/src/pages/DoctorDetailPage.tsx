import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getDoctorById, getDoctorReviews } from '../services/api';
import type { Doctor, Review } from '../types';

const DoctorDetailPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [doctor, setDoctor] = useState<Doctor | null>(null);
    const [reviews, setReviews] = useState<Review[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadingReviews, setLoadingReviews] = useState(true);

    // Загружаем информацию о враче
    useEffect(() => {
        if (id) {
            getDoctorById(parseInt(id))
                .then(setDoctor)
                .catch(error => console.error('Error loading doctor:', error))
                .finally(() => setLoading(false));
        }
    }, [id]);

    // Загружаем отзывы о враче
    useEffect(() => {
        if (id) {
            getDoctorReviews(parseInt(id))
                .then(data => {
                    setReviews(data);
                    setLoadingReviews(false);
                })
                .catch(error => {
                    console.error('Error loading reviews:', error);
                    setLoadingReviews(false);
                });
        }
    }, [id]);

    const getCategoryLabel = (category: string) => {
        const map: Record<string, string> = {
            'highest': 'Высшая категория',
            'first': 'Первая категория',
            'second': 'Вторая категория',
            'none': 'Без категории'
        };
        return map[category] || category;
    };

    const getTypeLabel = (type?: string) => {
        if (!type) return 'Не указано';
        const map: Record<string, string> = {
            'hospital': 'Больница',
            'clinic': 'Поликлиника',
            'laboratory': 'Лаборатория'
        };
        return map[type] || type;
    };

    if (loading) {
        return <div style={{ padding: '20px', textAlign: 'center' }}>Загрузка...</div>;
    }

    if (!doctor) {
        return <div style={{ padding: '20px', textAlign: 'center' }}>Врач не найден</div>;
    }

    return (
        <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '20px' }}>
            <button
                onClick={() => navigate(-1)}
                style={{
                    marginBottom: '20px',
                    padding: '10px 20px',
                    backgroundColor: '#6c757d',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '5px',
                    cursor: 'pointer'
                }}
            >
                ← Назад к списку
            </button>

            <div style={{
                backgroundColor: '#fff',
                borderRadius: '15px',
                padding: '30px',
                boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
            }}>
                <h1 style={{ margin: '0 0 5px 0', color: '#2c3e50' }}>{doctor.full_name}</h1>
                <p style={{ fontSize: '20px', color: '#3498db', marginBottom: '20px' }}>{doctor.specialty}</p>

                <div style={{ display: 'flex', gap: '15px', marginBottom: '25px', flexWrap: 'wrap' }}>
                    <div style={{
                        backgroundColor: '#f39c12',
                        color: '#fff',
                        padding: '8px 15px',
                        borderRadius: '25px',
                        fontSize: '16px'
                    }}>
                        ⭐ {doctor.rating || 'Нет оценок'}
                    </div>
                    <div style={{
                        backgroundColor: '#27ae60',
                        color: '#fff',
                        padding: '8px 15px',
                        borderRadius: '25px',
                        fontSize: '16px'
                    }}>
                        {getCategoryLabel(doctor.category)}
                    </div>
                    {doctor.degree && (
                        <div style={{
                            backgroundColor: '#8e44ad',
                            color: '#fff',
                            padding: '8px 15px',
                            borderRadius: '25px',
                            fontSize: '16px'
                        }}>
                            🎓 {doctor.degree}
                        </div>
                    )}
                </div>

                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                    gap: '20px',
                    marginBottom: '30px'
                }}>
                    <div style={{ display: 'flex', gap: '20px', alignItems: 'center', marginBottom: '20px' }}>
                        {doctor.photo_url && (
                            <img
                                src={`http://localhost:5000${doctor.photo_url}`}
                                alt={doctor.full_name}
                                style={{ width: '120px', height: '120px', borderRadius: '50%', objectFit: 'cover', border: '3px solid #3498db' }}
                            />
                        )}
                        <div>
                            <h1 style={{ margin: '0 0 5px 0', color: '#2c3e50' }}>{doctor.full_name}</h1>
                            <p style={{ fontSize: '20px', color: '#3498db', marginBottom: '20px' }}>{doctor.specialty}</p>
                        </div>
                    </div>
                    <div style={{ backgroundColor: '#f8f9fa', padding: '20px', borderRadius: '10px' }}>
                        <h3 style={{ margin: '0 0 15px 0', color: '#2c3e50', borderBottom: '2px solid #3498db', paddingBottom: '8px' }}>
                            👨‍⚕️ О специалисте
                        </h3>
                        <p><strong>Стаж работы:</strong> {doctor.experience_years} лет</p>
                        <p><strong>Средняя длительность приема:</strong> {doctor.avg_appointment_duration} мин</p>
                        <p><strong>Образование:</strong> {doctor.education}</p>
                        {doctor.advanced_training && (
                            <p><strong>Повышение квалификации:</strong> {doctor.advanced_training}</p>
                        )}
                    </div>

                    <div style={{ backgroundColor: '#f8f9fa', padding: '20px', borderRadius: '10px' }}>
                        <h3 style={{ margin: '0 0 15px 0', color: '#2c3e50', borderBottom: '2px solid #3498db', paddingBottom: '8px' }}>
                            🏥 Место работы
                        </h3>
                        <p><strong>Учреждение:</strong> {doctor.clinic_name}</p>
                        <p><strong>Тип:</strong> {getTypeLabel(doctor.clinic_type)}</p>
                        <p><strong>Адрес:</strong> {doctor.clinic_address}</p>
                        <p><strong>Район:</strong> {doctor.clinic_district}</p>
                        {doctor.clinic_phone && <p><strong>Телефон:</strong> {doctor.clinic_phone}</p>}
                        {doctor.clinic_working_hours && <p><strong>Часы работы:</strong> {doctor.clinic_working_hours}</p>}
                    </div>
                </div>

                {doctor.treatment_areas && doctor.treatment_areas.length > 0 && (
                    <div style={{ backgroundColor: '#f8f9fa', padding: '20px', borderRadius: '10px', marginBottom: '30px' }}>
                        <h3 style={{ margin: '0 0 15px 0', color: '#2c3e50', borderBottom: '2px solid #3498db', paddingBottom: '8px' }}>
                            📋 Направления лечения
                        </h3>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                            {doctor.treatment_areas.map((area, index) => (
                                <span
                                    key={index}
                                    style={{
                                        backgroundColor: '#e8f4fd',
                                        color: '#3498db',
                                        padding: '5px 12px',
                                        borderRadius: '20px',
                                        fontSize: '14px'
                                    }}
                                >
                                    {area}
                                </span>
                            ))}
                        </div>
                    </div>
                )}

                {/* Отзывы */}
                <div style={{ marginTop: '30px' }}>
                    <h3>📝 Отзывы пациентов ({reviews.length})</h3>
                    {loadingReviews ? (
                        <p>Загрузка отзывов...</p>
                    ) : reviews.length === 0 ? (
                        <p style={{ color: '#888' }}>Пока нет отзывов. Будьте первым!</p>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                            {reviews.map((review) => (
                                <div key={review.id} style={{ borderBottom: '1px solid #eee', paddingBottom: '12px' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <div>
                                            <span style={{ fontWeight: 'bold' }}>{review.user_name}</span>
                                            <span style={{ marginLeft: '10px', color: '#f39c12' }}>
                                                {'⭐'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}
                                            </span>
                                        </div>
                                        <span style={{ fontSize: '12px', color: '#888' }}>
                                            {new Date(review.created_at).toLocaleDateString('ru-RU')}
                                        </span>
                                    </div>
                                    <p style={{ margin: '10px 0 0 0', color: '#555' }}>{review.comment}</p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div style={{ textAlign: 'center', marginTop: '30px' }}>
                    <button
                        onClick={() => navigate(`/appointment/${doctor.id}`)}
                        style={{
                            backgroundColor: '#27ae60',
                            color: '#fff',
                            padding: '15px 40px',
                            fontSize: '18px',
                            border: 'none',
                            borderRadius: '10px',
                            cursor: 'pointer'
                        }}
                    >
                        📅 Записаться на прием
                    </button>
                </div>
            </div>
        </div>
    );
};

export default DoctorDetailPage;