import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

interface Clinic {
    id: number;
    name: string;
    type: string;
    address: string;
    district: string;
    phone: string;
    email: string;
    working_hours: string;
}

interface Doctor {
    id: number;
    clinic_id: number;
    full_name: string;
    specialty: string;
    experience_years: number;
    degree: string;
    category: string;
    education: string;
    treatment_areas: string[];
    clinic_name?: string;
}

const AdminPage: React.FC = () => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState<'clinics' | 'doctors'| 'slots' >('clinics');
    const [clinics, setClinics] = useState<Clinic[]>([]);
    const [doctors, setDoctors] = useState<Doctor[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingItem, setEditingItem] = useState<any>(null);
    const [formData, setFormData] = useState<any>({});
    const [photoFile, setPhotoFile] = useState<File | null>(null);
    // Для управления талонами
    const [selectedDoctorId, setSelectedDoctorId] = useState<number | null>(null);
    const [slots, setSlots] = useState<any[]>([]);
    const [slotsLoading, setSlotsLoading] = useState(false);
    const [slotDates, setSlotDates] = useState('');
    const [slotStartTime, setSlotStartTime] = useState('09:00');
    const [slotEndTime, setSlotEndTime] = useState('17:00');
    const [slotInterval, setSlotInterval] = useState(30);

    useEffect(() => {
        loadData();
    }, [activeTab]);

    const loadData = async () => {
        setLoading(true);
        try {
            if (activeTab === 'clinics') {
                const res = await api.get('/admin/clinics');
                setClinics(res.data);
            } else {
                const res = await api.get('/admin/doctors');
                setDoctors(res.data);
            }
        } catch (error) {
            console.error('Error loading data:', error);
            alert('Ошибка загрузки данных');
        } finally {
            setLoading(false);
        }
    };

    const handleAdd = () => {
        setEditingItem(null);
        setFormData(activeTab === 'clinics'
            ? { name: '', type: 'clinic', address: '', district: '', phone: '', email: '', working_hours: '', latitude: null, longitude: null }
            : { clinic_id: '', full_name: '', specialty: '', experience_years: '', degree: '', category: 'none', education: '', treatment_areas: '' }
        );
        setShowModal(true);
    };

    const handleEdit = (item: any) => {
        setEditingItem(item);
        setFormData(item);
        setShowModal(true);
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Вы уверены, что хотите удалить?')) return;

        try {
            if (activeTab === 'clinics') {
                await api.delete(`/admin/clinics/${id}`);
            } else {
                await api.delete(`/admin/doctors/${id}`);
            }
            loadData();
            alert('Успешно удалено');
        } catch (error) {
            console.error('Delete error:', error);
            alert('Ошибка удаления');
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            if (activeTab === 'clinics') {
                if (editingItem) {
                    await api.put(`/admin/clinics/${editingItem.id}`, formData);
                } else {
                    await api.post('/admin/clinics', formData);
                }
            } else {
                // Исправленная обработка treatment_areas
                let treatmentAreas = [];
                if (Array.isArray(formData.treatment_areas)) {
                    treatmentAreas = formData.treatment_areas;
                } else if (typeof formData.treatment_areas === 'string' && formData.treatment_areas) {
                    treatmentAreas = formData.treatment_areas.split(',').map((s: string) => s.trim());
                }

                const submitData = {
                    clinic_id: formData.clinic_id,
                    full_name: formData.full_name,
                    specialty: formData.specialty,
                    experience_years: formData.experience_years,
                    degree: formData.degree || null,
                    category: formData.category,
                    education: formData.education,
                    advanced_training: formData.advanced_training || null,
                    treatment_areas: treatmentAreas,
                    avg_appointment_duration: formData.avg_appointment_duration || 30
                };

                if (!editingItem) {
                    const res = await api.post('/admin/doctors', submitData);
                    const newDoctorId = res.data.id;
                    if (photoFile) {
                        await uploadPhoto(newDoctorId);
                    }
                } else {
                    await api.put(`/admin/doctors/${editingItem.id}`, submitData);
                    if (photoFile) {
                        await uploadPhoto(editingItem.id);
                    }
                }
            }
            setShowModal(false);
            loadData();
            alert(editingItem ? 'Успешно обновлено' : 'Успешно добавлено');
        } catch (error: any) {
            console.error('Submit error:', error);
            alert('Ошибка сохранения: ' + (error.response?.data?.message || error.message));
        }
    };
    const uploadPhoto = async (doctorId: number) => {
        if (!photoFile) return null;

        const formData = new FormData();
        formData.append('photo', photoFile);

        try {
            const res = await api.post(`/admin/doctors/${doctorId}/photo`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            return res.data.photo_url;
        } catch (error) {
            console.error('Upload error:', error);
            return null;
        }
    };

    const loadSlots = async () => {
        if (!selectedDoctorId) return;
        setSlotsLoading(true);
        try {
            const res = await api.get(`/admin/doctors/${selectedDoctorId}/slots`);
            console.log('Loaded slots:', res.data); // Добавьте для отладки
            setSlots(res.data);
        } catch (error) {
            console.error('Load slots error:', error);
        } finally {
            setSlotsLoading(false);
        }
    };

    const handleAddSlots = async () => {
        if (!selectedDoctorId) return;

        const dates = slotDates.split(',').map(d => d.trim());
        if (dates.length === 0 || !slotStartTime || !slotEndTime) {
            alert('Заполните все поля');
            return;
        }

        try {
            const res = await api.post('/admin/slots', {
                doctorId: selectedDoctorId,
                dates,
                startTime: slotStartTime,
                endTime: slotEndTime,
                intervalMinutes: slotInterval
            });
            alert(res.data.message);
            setSlotDates('');
            loadSlots();
        } catch (error) {
            console.error('Add slots error:', error);
            alert('Ошибка добавления талонов');
        }
    };

    const handleDeleteSlot = async (slotId: number) => {
        if (!confirm('Удалить этот талон?')) return;
        try {
            await api.delete(`/admin/slots/${slotId}`);
            loadSlots();
        } catch (error: any) {
            alert(error.response?.data?.message || 'Ошибка удаления');
        }
    };
    // Добавьте функцию
    const handleCleanSlots = async () => {
        if (!confirm('Удалить все просроченные талоны? Это действие необратимо.')) return;

        try {
            await api.post('/admin/clean-slots');
            alert('Просроченные талоны удалены');

            // Обновляем список талонов
            if (selectedDoctorId) {
                await loadSlots();  // Ждём завершения
            }

            // Также обновляем таблицу врачей (если нужно)
            if (activeTab === 'doctors') {
                await loadData();
            }
        } catch (error) {
            console.error('Clean slots error:', error);
            alert('Ошибка очистки талонов');
        }
    };

// Загружаем слоты при смене врача
    useEffect(() => {
        if (activeTab === 'slots' && selectedDoctorId) {
            loadSlots();
        }
    }, [activeTab, selectedDoctorId]);

    const handleDoctorChange = (doctorId: number) => {
        setSelectedDoctorId(doctorId);
        setSlots([]); // Очищаем старые талоны
    };

    if (!user || user.role !== 'admin') {
        return <div style={{ padding: '20px', textAlign: 'center' }}>⛔ Доступ запрещён</div>;
    }


    return (
        <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '20px' }}>
            <h1>🔧 Админ-панель</h1>

            {/* Вкладки */}
            <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', borderBottom: '1px solid #ddd' }}>
                <button
                    onClick={() => setActiveTab('clinics')}
                    style={{
                        padding: '12px 24px',
                        background: activeTab === 'clinics' ? '#3498db' : 'transparent',
                        color: activeTab === 'clinics' ? '#fff' : '#333',
                        border: 'none',
                        cursor: 'pointer',
                        borderRadius: '8px 8px 0 0'
                    }}
                >
                    🏥 Клиники
                </button>
                <button
                    onClick={() => setActiveTab('doctors')}
                    style={{
                        padding: '12px 24px',
                        background: activeTab === 'doctors' ? '#3498db' : 'transparent',
                        color: activeTab === 'doctors' ? '#fff' : '#333',
                        border: 'none',
                        cursor: 'pointer',
                        borderRadius: '8px 8px 0 0'
                    }}
                >
                    👨‍⚕️ Врачи
                </button>
                <button
                    onClick={() => setActiveTab('slots')}
                    style={{
                        padding: '12px 24px',
                        background: activeTab === 'slots' ? '#3498db' : 'transparent',
                        color: activeTab === 'slots' ? '#fff' : '#333',
                        border: 'none',
                        cursor: 'pointer',
                        borderRadius: '8px 8px 0 0'
                    }}
                >
                    📅 Управление талонами
                </button>
            </div>

            {/* Кнопка добавления */}
            <button
                onClick={handleAdd}
                style={{
                    marginBottom: '20px',
                    padding: '10px 20px',
                    backgroundColor: '#27ae60',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontSize: '16px'
                }}
            >
                + Добавить {activeTab === 'clinics' ? 'клинику' : 'врача'}
            </button>

            {/* Таблица */}
            {loading ? (
                <p>Загрузка...</p>
            ) : activeTab === 'clinics' ? (
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                        <tr style={{ backgroundColor: '#f0f0f0' }}>
                            <th style={{ padding: '12px', border: '1px solid #ddd', textAlign: 'left' }}>ID</th>
                            <th style={{ padding: '12px', border: '1px solid #ddd', textAlign: 'left' }}>Название</th>
                            <th style={{ padding: '12px', border: '1px solid #ddd', textAlign: 'left' }}>Тип</th>
                            <th style={{ padding: '12px', border: '1px solid #ddd', textAlign: 'left' }}>Адрес</th>
                            <th style={{ padding: '12px', border: '1px solid #ddd', textAlign: 'left' }}>Район</th>
                            <th style={{ padding: '12px', border: '1px solid #ddd', textAlign: 'left' }}>Телефон</th>
                            <th style={{ padding: '12px', border: '1px solid #ddd', textAlign: 'left' }}>Действия</th>
                        </tr>
                        </thead>
                        <tbody>
                        {clinics.map(clinic => (
                            <tr key={clinic.id}>
                                <td style={{ padding: '10px', border: '1px solid #ddd' }}>{clinic.id}</td>
                                <td style={{ padding: '10px', border: '1px solid #ddd' }}>{clinic.name}</td>
                                <td style={{ padding: '10px', border: '1px solid #ddd' }}>
                                    {clinic.type === 'hospital' ? 'Больница' : clinic.type === 'clinic' ? 'Поликлиника' : 'Лаборатория'}
                                </td>
                                <td style={{ padding: '10px', border: '1px solid #ddd' }}>{clinic.address}</td>
                                <td style={{ padding: '10px', border: '1px solid #ddd' }}>{clinic.district}</td>
                                <td style={{ padding: '10px', border: '1px solid #ddd' }}>{clinic.phone}</td>
                                <td style={{ padding: '10px', border: '1px solid #ddd' }}>
                                    <button
                                        onClick={() => handleEdit(clinic)}
                                        style={{ marginRight: '8px', padding: '5px 10px', backgroundColor: '#f39c12', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                                    >
                                        ✏️
                                    </button>
                                    <button
                                        onClick={() => handleDelete(clinic.id)}
                                        style={{ padding: '5px 10px', backgroundColor: '#e74c3c', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                                    >
                                        🗑️
                                    </button>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                        <tr style={{ backgroundColor: '#f0f0f0' }}>
                            <th style={{ padding: '12px', border: '1px solid #ddd', textAlign: 'left' }}>ID</th>
                            <th style={{ padding: '12px', border: '1px solid #ddd', textAlign: 'left' }}>ФИО</th>
                            <th style={{ padding: '12px', border: '1px solid #ddd', textAlign: 'left' }}>Специальность</th>
                            <th style={{ padding: '12px', border: '1px solid #ddd', textAlign: 'left' }}>Стаж</th>
                            <th style={{ padding: '12px', border: '1px solid #ddd', textAlign: 'left' }}>Категория</th>
                            <th style={{ padding: '12px', border: '1px solid #ddd', textAlign: 'left' }}>Клиника</th>
                            <th style={{ padding: '12px', border: '1px solid #ddd', textAlign: 'left' }}>Действия</th>
                        </tr>
                        </thead>
                        <tbody>
                        {doctors.map(doctor => (
                            <tr key={doctor.id}>
                                <td style={{ padding: '10px', border: '1px solid #ddd' }}>{doctor.id}</td>
                                <td style={{ padding: '10px', border: '1px solid #ddd' }}>{doctor.full_name}</td>
                                <td style={{ padding: '10px', border: '1px solid #ddd' }}>{doctor.specialty}</td>
                                <td style={{ padding: '10px', border: '1px solid #ddd' }}>{doctor.experience_years}</td>
                                <td style={{ padding: '10px', border: '1px solid #ddd' }}>
                                    {doctor.category === 'highest' ? 'Высшая' : doctor.category === 'first' ? 'Первая' : doctor.category === 'second' ? 'Вторая' : 'Без категории'}
                                </td>
                                <td style={{ padding: '10px', border: '1px solid #ddd' }}>{doctor.clinic_name}</td>
                                <td style={{ padding: '10px', border: '1px solid #ddd' }}>
                                    <button
                                        onClick={() => handleEdit(doctor)}
                                        style={{ marginRight: '8px', padding: '5px 10px', backgroundColor: '#f39c12', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                                    >
                                        ✏️
                                    </button>
                                    <button
                                        onClick={() => handleDelete(doctor.id)}
                                        style={{ padding: '5px 10px', backgroundColor: '#e74c3c', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                                    >
                                        🗑️
                                    </button>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            )}
            {activeTab === 'slots' && (
                <div>
                    <h2>📅 Управление талонами</h2>

                    {/* Выбор врача */}
                    <div style={{ marginBottom: '20px', padding: '20px', backgroundColor: '#f8f9fa', borderRadius: '10px' }}>
                        <h3>Выберите врача</h3>
                        <select
                            value={selectedDoctorId || ''}
                            onChange={(e) => handleDoctorChange(parseInt(e.target.value))}
                            style={{ width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #ccc' }}
                        >
                            <option value="">-- Выберите врача --</option>
                            {doctors.map(d => (
                                <option key={d.id} value={d.id}>{d.full_name} — {d.specialty}</option>
                            ))}
                        </select>
                    </div>

                    {selectedDoctorId && (
                        <>
                            {/* Форма добавления талонов */}
                            <div style={{ marginBottom: '30px', padding: '20px', backgroundColor: '#e8f4fd', borderRadius: '10px' }}>
                                <h3>➕ Добавить талоны</h3>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px' }}>
                                    <div>
                                        <label>Даты (через запятую):</label>
                                        <input
                                            type="text"
                                            placeholder="2026-06-20, 2026-06-21, 2026-06-22"
                                            value={slotDates}
                                            onChange={(e) => setSlotDates(e.target.value)}
                                            style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                                        />
                                    </div>
                                    <div>
                                        <label>Время начала:</label>
                                        <input
                                            type="time"
                                            value={slotStartTime}
                                            onChange={(e) => setSlotStartTime(e.target.value)}
                                            style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                                        />
                                    </div>
                                    <div>
                                        <label>Время окончания:</label>
                                        <input
                                            type="time"
                                            value={slotEndTime}
                                            onChange={(e) => setSlotEndTime(e.target.value)}
                                            style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                                        />
                                    </div>
                                    <div>
                                        <label>Интервал (мин):</label>
                                        <select
                                            value={slotInterval}
                                            onChange={(e) => setSlotInterval(parseInt(e.target.value))}
                                            style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                                        >
                                            <option value="15">15 минут</option>
                                            <option value="30">30 минут</option>
                                            <option value="60">60 минут</option>
                                        </select>
                                    </div>
                                </div>
                                <button
                                    onClick={handleAddSlots}
                                    style={{ marginTop: '15px', padding: '10px 20px', backgroundColor: '#27ae60', color: '#fff', border: 'none', borderRadius: '5px', cursor: 'pointer' }}
                                >
                                    Добавить талоны
                                </button>
                            </div>

                            {/* Список талонов */}
                            <div>
                                <h3>📋 Существующие талоны</h3>
                                <button
                                    onClick={loadSlots}
                                    style={{ marginBottom: '10px', padding: '5px 10px', backgroundColor: '#3498db', color: '#fff', border: 'none', borderRadius: '5px', cursor: 'pointer' }}
                                >
                                    Обновить список
                                </button>
                                <button
                                    onClick={handleCleanSlots}
                                    style={{ marginLeft: '10px', padding: '5px 10px', backgroundColor: '#e74c3c', color: '#fff', border: 'none', borderRadius: '5px', cursor: 'pointer' }}
                                >
                                    🗑️ Очистить просроченные талоны
                                </button>

                                {slotsLoading ? (
                                    <p>Загрузка...</p>
                                ) : (
                                    <div style={{ overflowX: 'auto' }}>
                                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                            <thead>
                                            <tr style={{ backgroundColor: '#f0f0f0' }}>
                                                <th style={{ padding: '10px', border: '1px solid #ddd' }}>Дата</th>
                                                <th style={{ padding: '10px', border: '1px solid #ddd' }}>Время</th>
                                                <th style={{ padding: '10px', border: '1px solid #ddd' }}>Статус</th>
                                                <th style={{ padding: '10px', border: '1px solid #ddd' }}>Действия</th>
                                            </tr>
                                            </thead>
                                            <tbody>
                                            {slots.map(slot => (
                                                <tr key={slot.id}>
                                                    <td style={{ padding: '8px', border: '1px solid #ddd' }}>{slot.appointment_date}</td>
                                                    <td style={{ padding: '8px', border: '1px solid #ddd' }}>{slot.start_time} - {slot.end_time}</td>
                                                    <td style={{ padding: '8px', border: '1px solid #ddd' }}>
                                                        {slot.status === 'free' && <span style={{ color: '#27ae60' }}>✓ Свободен</span>}
                                                        {slot.status === 'reserved' && <span style={{ color: '#f39c12' }}>⏳ Зарезервирован</span>}
                                                        {slot.status === 'booked' && <span style={{ color: '#e74c3c' }}>📖 Занят</span>}
                                                        {slot.status === 'expired' && <span style={{ color: '#95a5a6' }}>⌛ Просрочен</span>}
                                                    </td>
                                                    <td style={{ padding: '8px', border: '1px solid #ddd' }}>
                                                        {slot.status === 'free' && (
                                                            <button onClick={() => handleDeleteSlot(slot.id)} style={{ padding: '5px 10px', backgroundColor: '#e74c3c', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                                                                🗑️
                                                            </button>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        </>
                    )}
                </div>
            )}


            {/* Модальное окно */}
            {showModal && (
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
                    <div style={{ backgroundColor: '#fff', borderRadius: '15px', padding: '25px', maxWidth: '600px', width: '90%', maxHeight: '80vh', overflowY: 'auto' }}>
                        <h2>{editingItem ? 'Редактировать' : 'Добавить'} {activeTab === 'clinics' ? 'клинику' : 'врача'}</h2>
                        <form onSubmit={handleSubmit}>
                            {activeTab === 'clinics' ? (
                                <>
                                    <div style={{ marginBottom: '15px' }}>
                                        <label>Название:</label>
                                        <input type="text" value={formData.name || ''} onChange={e => setFormData({...formData, name: e.target.value})} required style={{ width: '100%', padding: '8px', marginTop: '5px', borderRadius: '5px', border: '1px solid #ccc' }} />
                                    </div>
                                    <div style={{ marginBottom: '15px' }}>
                                        <label>Тип:</label>
                                        <select value={formData.type || 'clinic'} onChange={e => setFormData({...formData, type: e.target.value})} style={{ width: '100%', padding: '8px', marginTop: '5px', borderRadius: '5px', border: '1px solid #ccc' }}>
                                            <option value="hospital">Больница</option>
                                            <option value="clinic">Поликлиника</option>
                                            <option value="laboratory">Лаборатория</option>
                                        </select>
                                    </div>
                                    <div style={{ marginBottom: '15px' }}>
                                        <label>Адрес:</label>
                                        <input type="text" value={formData.address || ''} onChange={e => setFormData({...formData, address: e.target.value})} required style={{ width: '100%', padding: '8px', marginTop: '5px', borderRadius: '5px', border: '1px solid #ccc' }} />
                                    </div>
                                    <div style={{ marginBottom: '15px' }}>
                                        <label>Район:</label>
                                        <input type="text" value={formData.district || ''} onChange={e => setFormData({...formData, district: e.target.value})} style={{ width: '100%', padding: '8px', marginTop: '5px', borderRadius: '5px', border: '1px solid #ccc' }} />
                                    </div>
                                    <div style={{ marginBottom: '15px' }}>
                                        <label>Телефон:</label>
                                        <input type="text" value={formData.phone || ''} onChange={e => setFormData({...formData, phone: e.target.value})} style={{ width: '100%', padding: '8px', marginTop: '5px', borderRadius: '5px', border: '1px solid #ccc' }} />
                                    </div>
                                    <div style={{ marginBottom: '15px' }}>
                                        <label>Email:</label>
                                        <input type="email" value={formData.email || ''} onChange={e => setFormData({...formData, email: e.target.value})} style={{ width: '100%', padding: '8px', marginTop: '5px', borderRadius: '5px', border: '1px solid #ccc' }} />
                                    </div>
                                    <div style={{ marginBottom: '15px' }}>
                                        <label>Часы работы:</label>
                                        <input type="text" value={formData.working_hours || ''} onChange={e => setFormData({...formData, working_hours: e.target.value})} style={{ width: '100%', padding: '8px', marginTop: '5px', borderRadius: '5px', border: '1px solid #ccc' }} />
                                    </div>
                                    <div style={{ marginBottom: '15px' }}>
                                        <label>Широта (latitude):</label>
                                        <input
                                            type="number"
                                            step="0.00000001"
                                            value={formData.latitude || ''}
                                            onChange={e => setFormData({...formData, latitude: parseFloat(e.target.value)})}
                                            placeholder="Например: 55.751244"
                                            style={{ width: '100%', padding: '8px', marginTop: '5px', borderRadius: '5px', border: '1px solid #ccc' }}
                                        />
                                    </div>
                                    <div style={{ marginBottom: '15px' }}>
                                        <label>Долгота (longitude):</label>
                                        <input
                                            type="number"
                                            step="0.00000001"
                                            value={formData.longitude || ''}
                                            onChange={e => setFormData({...formData, longitude: parseFloat(e.target.value)})}
                                            placeholder="Например: 37.618423"
                                            style={{ width: '100%', padding: '8px', marginTop: '5px', borderRadius: '5px', border: '1px solid #ccc' }}
                                        />
                                    </div>

                                    {/* Кнопка для открытия карты выбора координат */}
                                    <div style={{ marginBottom: '15px' }}>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                if (formData.latitude && formData.longitude) {
                                                    window.open(`https://www.openstreetmap.org/?mlat=${formData.latitude}&mlon=${formData.longitude}&zoom=15`, '_blank');
                                                } else {
                                                    alert('Сначала укажите координаты');
                                                }
                                            }}
                                            style={{ padding: '6px 12px', backgroundColor: '#3498db', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                                        >
                                            📍 Показать на карте
                                        </button>
                                        <span style={{ fontSize: '12px', color: '#888', marginLeft: '10px' }}>
                (Откроет OpenStreetMap для проверки координат)
            </span>
                                    </div>
                                </>

                            ) : (
                                <>
                                    <div style={{ marginBottom: '15px' }}>
                                        <label>Клиника:</label>
                                        <select value={formData.clinic_id || ''} onChange={e => setFormData({...formData, clinic_id: parseInt(e.target.value)})} required style={{ width: '100%', padding: '8px', marginTop: '5px', borderRadius: '5px', border: '1px solid #ccc' }}>
                                            <option value="">Выберите клинику</option>
                                            {clinics.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                        </select>
                                    </div>
                                    <div style={{ marginBottom: '15px' }}>
                                        <label>ФИО:</label>
                                        <input type="text" value={formData.full_name || ''} onChange={e => setFormData({...formData, full_name: e.target.value})} required style={{ width: '100%', padding: '8px', marginTop: '5px', borderRadius: '5px', border: '1px solid #ccc' }} />
                                    </div>
                                    <div style={{ marginBottom: '15px' }}>
                                        <label>Специальность:</label>
                                        <input type="text" value={formData.specialty || ''} onChange={e => setFormData({...formData, specialty: e.target.value})} required style={{ width: '100%', padding: '8px', marginTop: '5px', borderRadius: '5px', border: '1px solid #ccc' }} />
                                    </div>
                                    <div style={{ marginBottom: '15px' }}>
                                        <label>Стаж (лет):</label>
                                        <input type="number" value={formData.experience_years || 0} onChange={e => setFormData({...formData, experience_years: parseInt(e.target.value)})} style={{ width: '100%', padding: '8px', marginTop: '5px', borderRadius: '5px', border: '1px solid #ccc' }} />
                                    </div>
                                    <div style={{ marginBottom: '15px' }}>
                                        <label>Учёная степень:</label>
                                        <input type="text" value={formData.degree || ''} onChange={e => setFormData({...formData, degree: e.target.value})} style={{ width: '100%', padding: '8px', marginTop: '5px', borderRadius: '5px', border: '1px solid #ccc' }} />
                                    </div>
                                    <div style={{ marginBottom: '15px' }}>
                                        <label>Категория:</label>
                                        <select value={formData.category || 'none'} onChange={e => setFormData({...formData, category: e.target.value})} style={{ width: '100%', padding: '8px', marginTop: '5px', borderRadius: '5px', border: '1px solid #ccc' }}>
                                            <option value="highest">Высшая</option>
                                            <option value="first">Первая</option>
                                            <option value="second">Вторая</option>
                                            <option value="none">Без категории</option>
                                        </select>
                                    </div>
                                    <div style={{ marginBottom: '15px' }}>
                                        <label>Образование:</label>
                                        <textarea value={formData.education || ''} onChange={e => setFormData({...formData, education: e.target.value})} rows={2} style={{ width: '100%', padding: '8px', marginTop: '5px', borderRadius: '5px', border: '1px solid #ccc' }} />
                                    </div>
                                    <div style={{ marginBottom: '15px' }}>
                                        <label>Направления лечения (через запятую):</label>
                                        <textarea value={formData.treatment_areas ? (Array.isArray(formData.treatment_areas) ? formData.treatment_areas.join(', ') : formData.treatment_areas) : ''} onChange={e => setFormData({...formData, treatment_areas: e.target.value})} rows={2} style={{ width: '100%', padding: '8px', marginTop: '5px', borderRadius: '5px', border: '1px solid #ccc' }} />
                                    </div>
                                    <div style={{ marginBottom: '15px' }}>
                                        <label>Фото врача:</label>
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
                                            style={{ width: '100%', padding: '8px', marginTop: '5px' }}
                                        />
                                        {editingItem?.photo_url && (
                                            <div style={{ marginTop: '5px' }}>
                                                <img src={`http://localhost:5000${editingItem.photo_url}`} alt="Фото" style={{ width: '50px', height: '50px', borderRadius: '50%', objectFit: 'cover' }} />
                                            </div>
                                        )}
                                    </div>
                                </>
                            )}


                            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '20px' }}>
                                <button type="button" onClick={() => setShowModal(false)} style={{ padding: '10px 20px', backgroundColor: '#95a5a6', color: '#fff', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>Отмена</button>
                                <button type="submit" style={{ padding: '10px 20px', backgroundColor: '#27ae60', color: '#fff', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>Сохранить</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminPage;