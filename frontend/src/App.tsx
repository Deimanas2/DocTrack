import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import DoctorsPage from './pages/DoctorsPage';
import DoctorDetailPage from './pages/DoctorDetailPage';
import PrivateRoute from './components/common/PrivateRoute';
import AppointmentPage from './pages/AppointmentPage';
import AdminPage from './pages/AdminPage';
import MapPage from './pages/MapPage';

function NavBar() {
    const { user, logout } = useAuth();

    return (
        <nav style={{
            padding: '10px 20px',
            backgroundColor: '#2c3e50',
            display: 'flex',
            gap: '20px',
            alignItems: 'center',
            flexWrap: 'wrap'
        }}>
            <Link to="/" style={{ color: '#fff', textDecoration: 'none', fontSize: '20px', fontWeight: 'bold' }}>
                🏥 DocTrack
            </Link>
            <Link to="/map" style={{ color: '#fff', textDecoration: 'none' }}>🗺️ Карта</Link>
            <Link to="/doctors" style={{ color: '#fff', textDecoration: 'none' }}>👨‍⚕️ Врачи</Link>
            {user ? (
                <>
                    <Link to="/dashboard" style={{ color: '#fff', textDecoration: 'none' }}>📋 Личный кабинет</Link>
                    <span style={{ color: '#fff', marginLeft: 'auto' }}>Привет, {user.full_name}</span>
                    <button onClick={logout} style={{
                        padding: '5px 15px',
                        backgroundColor: '#e74c3c',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '5px',
                        cursor: 'pointer'
                    }}>Выйти</button>
                </>
            ) : (
                <>
                    <Link to="/login" style={{ color: '#fff', textDecoration: 'none', marginLeft: 'auto' }}>Войти</Link>
                    <Link to="/register" style={{ color: '#fff', textDecoration: 'none' }}>Регистрация</Link>
                </>
            )}
        </nav>
    );
}

function HomePage() {
    return (
        <div style={{ textAlign: 'center', padding: '60px 20px' }}>
            <h1 style={{ fontSize: '48px', color: '#2c3e50' }}>🏥 DocTrack</h1>
            <p style={{ fontSize: '20px', color: '#666', marginTop: '20px' }}>
                Сервис для удобной записи к врачу
            </p>
            <p style={{ fontSize: '16px', color: '#888', marginTop: '10px' }}>
                Находите врачей, записывайтесь на приём и получайте напоминания на почту
            </p>
            <div style={{ marginTop: '40px' }}>
                <Link to="/doctors">
                    <button style={{
                        padding: '15px 30px',
                        fontSize: '18px',
                        backgroundColor: '#27ae60',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '10px',
                        cursor: 'pointer'
                    }}>
                        Найти врача →
                    </button>
                </Link>
            </div>
        </div>
    );
}

function AppRoutes() {
    return (
        <Router>
            <NavBar />
            <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/doctors" element={<DoctorsPage />} />
                <Route path="/doctors/:id" element={<DoctorDetailPage />} />
                <Route path="/dashboard" element={
                    <PrivateRoute>
                        <DashboardPage />
                    </PrivateRoute>
                } />
                <Route path="/appointment/:id" element={
                    <PrivateRoute>
                        <AppointmentPage />
                    </PrivateRoute>
                } />
                <Route path="/admin" element={
                    <PrivateRoute>
                        <AdminPage />
                    </PrivateRoute>
                } />
                <Route path="/map" element={<MapPage />} />
            </Routes>
        </Router>
    );
}

function App() {
    return (
        <AuthProvider>
            <AppRoutes />
        </AuthProvider>
    );
}

export default App;