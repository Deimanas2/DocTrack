import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { divIcon } from 'leaflet';
import { useNavigate } from 'react-router-dom';
import { getClinics } from '../../services/api';
import type { Clinic } from '../../types';

// Иконка для разных типов учреждений
const getClinicIcon = (type: string) => {
    const colors: Record<string, string> = {
        hospital: '#e74c3c',
        clinic: '#3498db',
        laboratory: '#27ae60'
    };
    const color = colors[type] || '#3498db';

    return divIcon({
        html: `<div style="
            background-color: ${color};
            width: 20px;
            height: 20px;
            border-radius: 50%;
            border: 3px solid white;
            box-shadow: 0 2px 6px rgba(0,0,0,0.3);
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 10px;
            color: white;
            font-weight: bold;
        ">🏥</div>`,
        className: '',
        iconSize: [20, 20],
        iconAnchor: [10, 10],
    });
};

// Компонент для центрирования карты
const MapCenter = ({ center }: { center: [number, number] }) => {
    const map = useMap();
    useEffect(() => {
        map.setView(center, 12);
    }, [center, map]);
    return null;
};

interface ClinicMapProps {
    onClinicSelect?: (clinicId: number) => void;
    center?: [number, number];
    zoom?: number;
}

const ClinicMap: React.FC<ClinicMapProps> = ({
                                                 onClinicSelect,
                                                 center = [55.751574, 37.573856],
                                                 zoom = 12
                                             }) => {
    const [clinics, setClinics] = useState<Clinic[]>([]);
    const [loading, setLoading] = useState(true);
    const [mapCenter] = useState<[number, number]>(center);
    const navigate = useNavigate();

    useEffect(() => {
        loadClinics();
    }, []);

    const loadClinics = async () => {
        try {
            const data = await getClinics();
            setClinics(data);
        } catch (error) {
            console.error('Error loading clinics:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleClinicClick = (clinicId: number) => {
        if (onClinicSelect) {
            onClinicSelect(clinicId);
        } else {
            navigate(`/doctors?clinic=${clinicId}`);
        }
    };

    if (loading) {
        return <div style={{ padding: '20px', textAlign: 'center' }}>Загрузка карты...</div>;
    }

    return (
        <div style={{ height: '600px', width: '100%', borderRadius: '15px', overflow: 'hidden', boxShadow: '0 2px 10px rgba(0,0,0,0.1)' }}>
            <MapContainer
                center={mapCenter}
                zoom={zoom}
                style={{ height: '100%', width: '100%' }}
                zoomControl={true}
            >
                <MapCenter center={mapCenter} />

                {/* Слой карты (OpenStreetMap) */}
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {/* Маркеры клиник */}
                {clinics.map((clinic) => {
                    // Проверяем наличие координат
                    if (!clinic.latitude || !clinic.longitude) return null;

                    const position: [number, number] = [clinic.latitude, clinic.longitude];
                    const icon = getClinicIcon(clinic.type);

                    return (
                        <Marker
                            key={clinic.id}
                            position={position}
                            icon={icon}
                            eventHandlers={{
                                click: () => handleClinicClick(clinic.id)
                            }}
                        >
                            <Popup>
                                <div style={{ minWidth: '200px', padding: '5px' }}>
                                    <h3 style={{ margin: '0 0 8px 0', fontSize: '16px' }}>{clinic.name}</h3>
                                    <p style={{ margin: '4px 0', fontSize: '13px', color: '#666' }}>
                                        <strong>Тип:</strong> {
                                        clinic.type === 'hospital' ? 'Больница' :
                                            clinic.type === 'clinic' ? 'Поликлиника' : 'Лаборатория'
                                    }
                                    </p>
                                    <p style={{ margin: '4px 0', fontSize: '13px', color: '#666' }}>
                                        📍 {clinic.address}
                                    </p>
                                    {clinic.district && (
                                        <p style={{ margin: '4px 0', fontSize: '13px', color: '#666' }}>
                                            📌 Район: {clinic.district}
                                        </p>
                                    )}
                                    {clinic.phone && (
                                        <p style={{ margin: '4px 0', fontSize: '13px', color: '#666' }}>
                                            📞 {clinic.phone}
                                        </p>
                                    )}
                                    <button
                                        onClick={() => handleClinicClick(clinic.id)}
                                        style={{
                                            marginTop: '8px',
                                            padding: '6px 12px',
                                            backgroundColor: '#3498db',
                                            color: '#fff',
                                            border: 'none',
                                            borderRadius: '4px',
                                            cursor: 'pointer',
                                            fontSize: '13px'
                                        }}
                                    >
                                        👨‍⚕️ Смотреть врачей
                                    </button>
                                </div>
                            </Popup>
                        </Marker>
                    );
                })}
            </MapContainer>

            {/* Легенда */}
            <div style={{
                position: 'absolute',
                bottom: '30px',
                left: '10px',
                backgroundColor: 'white',
                padding: '10px 15px',
                borderRadius: '8px',
                boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
                zIndex: 1000,
                fontSize: '12px'
            }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ display: 'inline-block', width: '12px', height: '12px', borderRadius: '50%', backgroundColor: '#e74c3c' }}></span>
                        <span>Больницы</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ display: 'inline-block', width: '12px', height: '12px', borderRadius: '50%', backgroundColor: '#3498db' }}></span>
                        <span>Поликлиники</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ display: 'inline-block', width: '12px', height: '12px', borderRadius: '50%', backgroundColor: '#27ae60' }}></span>
                        <span>Лаборатории</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ClinicMap;