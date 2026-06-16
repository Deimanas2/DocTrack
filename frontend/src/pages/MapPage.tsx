import { useNavigate } from 'react-router-dom';
import ClinicMap from '../components/map/ClinicMap';

const MapPage: React.FC = () => {
    const navigate = useNavigate();

    const handleClinicSelect = (clinicId: number) => {
        navigate(`/doctors?clinic=${clinicId}`);
    };

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '20px' }}>
            <h1>🗺️ Карта медицинских учреждений</h1>
            <p style={{ color: '#666', marginBottom: '20px' }}>
                Нажмите на маркер, чтобы увидеть информацию о клинике и перейти к списку врачей
            </p>
            <ClinicMap onClinicSelect={handleClinicSelect} />
        </div>
    );
};

export default MapPage;