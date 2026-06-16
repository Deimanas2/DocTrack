import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';  // Добавить useSearchParams
import { searchDoctors, getClinics } from '../services/api';
import type { Doctor, Clinic } from '../types';

const DoctorsPage: React.FC = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();  // Получаем параметры URL
    const clinicIdFromUrl = searchParams.get('clinic');  // Получаем clinic из ?clinic=123

    const [doctors, setDoctors] = useState<Doctor[]>([]);
    const [loading, setLoading] = useState(false);
    const [specialty, setSpecialty] = useState('');
    const [district, setDistrict] = useState('');
    const [clinicType, setClinicType] = useState('');
    const [selectedClinicId, setSelectedClinicId] = useState<number | null>(null);
    const [districts, setDistricts] = useState<string[]>([]);
    const [specialties, setSpecialties] = useState<string[]>([]);
    const [selectedClinicName, setSelectedClinicName] = useState<string>('');

    // Загружаем клиники
    useEffect(() => {
        getClinics()
            .then((data: Clinic[]) => {
                const uniqueDistricts = [...new Set(data.map((c: Clinic) => c.district).filter((d): d is string => Boolean(d)))];
                setDistricts(uniqueDistricts);

                // Если есть clinicId в URL, устанавливаем его
                if (clinicIdFromUrl) {
                    const clinicId = parseInt(clinicIdFromUrl);
                    setSelectedClinicId(clinicId);
                    const clinic = data.find(c => c.id === clinicId);
                    if (clinic) {
                        setSelectedClinicName(clinic.name);
                    }
                }
            })
            .catch(error => console.error('Error loading clinics:', error));
    }, [clinicIdFromUrl]);
    // Выполняем поиск при загрузке или изменении параметров
    useEffect(() => {
        handleSearch();
    }, [selectedClinicId]);

    const handleSearch = async () => {
        setLoading(true);
        try {
            const results = await searchDoctors({
                specialty,
                district,
                clinicType,
                clinicId: selectedClinicId || undefined
            });
            setDoctors(results);

            const uniqueSpecialties: string[] = [...new Set(results.map((d: Doctor) => d.specialty))] as string[];
            setSpecialties(uniqueSpecialties);
        } catch (error) {
            console.error('Search error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDoctorClick = (id: number) => {
        navigate(`/doctors/${id}`);
    };

    const getCategoryLabel = (category: string) => {
        const map: Record<string, string> = {
            'highest': 'Высшая',
            'first': 'Первая',
            'second': 'Вторая',
            'none': 'Без категории'
        };
        return map[category] || category;
    };

    // Сброс фильтра по клинике
    const clearClinicFilter = () => {
        setSelectedClinicId(null);
        setSelectedClinicName('');
        navigate('/doctors');  // Убираем параметр из URL
        handleSearch();
    };

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '20px' }}>
            <h1>👨‍⚕️ Поиск врачей</h1>

            {/* Индикатор фильтра по клинике */}
            {selectedClinicId && selectedClinicName && (
                <div style={{
                    backgroundColor: '#e8f4fd',
                    padding: '10px 15px',
                    borderRadius: '8px',
                    marginBottom: '20px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                }}>
                    <span>
                        <strong>🏥 Фильтр по клинике:</strong> {selectedClinicName}
                    </span>
                    <button
                        onClick={clearClinicFilter}
                        style={{
                            padding: '4px 12px',
                            backgroundColor: '#e74c3c',
                            color: '#fff',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer'
                        }}
                    >
                        ✕ Сбросить
                    </button>
                </div>
            )}

            {/* Фильтры */}
            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '15px',
                marginBottom: '30px',
                padding: '20px',
                backgroundColor: '#f5f5f5',
                borderRadius: '10px'
            }}>
                <div>
                    <label>Специальность:</label>
                    <input
                        type="text"
                        list="specialties-list"
                        value={specialty}
                        onChange={(e) => setSpecialty(e.target.value)}
                        placeholder="Например: кардиолог"
                        style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                    />
                    <datalist id="specialties-list">
                        {specialties.map(s => <option key={s} value={s} />)}
                    </datalist>
                </div>

                <div>
                    <label>Район:</label>
                    <select value={district} onChange={(e) => setDistrict(e.target.value)} style={{ width: '100%', padding: '8px', marginTop: '5px' }}>
                        <option value="">Все районы</option>
                        {districts.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                </div>

                <div>
                    <label>Тип учреждения:</label>
                    <select value={clinicType} onChange={(e) => setClinicType(e.target.value)} style={{ width: '100%', padding: '8px', marginTop: '5px' }}>
                        <option value="">Все</option>
                        <option value="hospital">Больница</option>
                        <option value="clinic">Поликлиника</option>
                        <option value="laboratory">Лаборатория</option>
                    </select>
                </div>

                <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                    <button onClick={handleSearch} style={{ padding: '8px 20px', width: '100%', cursor: 'pointer' }}>
                        🔍 Найти
                    </button>
                </div>
            </div>

            {/* Результаты */}
            {loading ? (
                <p>Загрузка...</p>
            ) : doctors.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px' }}>
                    <p>Врачи не найдены. Попробуйте изменить параметры поиска.</p>
                    {selectedClinicId && (
                        <button
                            onClick={clearClinicFilter}
                            style={{ marginTop: '10px', padding: '8px 16px', backgroundColor: '#3498db', color: '#fff', border: 'none', borderRadius: '5px', cursor: 'pointer' }}
                        >
                            Показать всех врачей
                        </button>
                    )}
                </div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                    {doctors.map((doctor) => (
                        <div
                            key={doctor.id}
                            onClick={() => handleDoctorClick(doctor.id)}
                            style={{
                                border: '1px solid #ddd',
                                borderRadius: '10px',
                                padding: '15px',
                                cursor: 'pointer',
                                transition: 'box-shadow 0.2s',
                                backgroundColor: '#fff'
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.boxShadow = '0 4px 8px rgba(0,0,0,0.1)'}
                            onMouseLeave={(e) => e.currentTarget.style.boxShadow = 'none'}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', flexWrap: 'wrap' }}>
                                <div>
                                    <h3 style={{ margin: '0 0 5px 0', color: '#2c3e50' }}>{doctor.full_name}</h3>
                                    <p style={{ margin: '0 0 5px 0', color: '#666' }}>
                                        {doctor.specialty} • Стаж: {doctor.experience_years} лет
                                    </p>
                                    <p style={{ margin: '0', fontSize: '14px', color: '#888' }}>
                                        🏥 {doctor.clinic_name} • 📍 {doctor.clinic_district}
                                    </p>
                                </div>
                                <div style={{ textAlign: 'right' }}>
                                    <div style={{
                                        display: 'inline-block',
                                        backgroundColor: '#f39c12',
                                        color: '#fff',
                                        padding: '5px 10px',
                                        borderRadius: '20px',
                                        fontSize: '14px'
                                    }}>
                                        ⭐ {doctor.rating || 'Нет оценок'}
                                    </div>
                                    <p style={{ margin: '5px 0 0 0', fontSize: '12px', color: '#888' }}>
                                        {getCategoryLabel(doctor.category)}
                                    </p>
                                </div>
                            </div>
                            {doctor.degree && (
                                <p style={{ margin: '10px 0 0 0', fontSize: '13px', color: '#27ae60' }}>
                                    🎓 {doctor.degree}
                                </p>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default DoctorsPage;