import React, {createContext, useState, useContext, useEffect, type ReactNode} from 'react';
import { login as apiLogin, register as apiRegister, getMe } from '../services/api';

interface User {
    id: number;
    email: string;
    full_name: string;
    role: string;
}

interface AuthContextType {
    user: User | null;
    token: string | null;
    loading: boolean;
    login: (email: string, password: string) => Promise<void>;
    register: (email: string, password: string, full_name: string) => Promise<void>;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
};

interface AuthProviderProps {
    children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const storedToken = localStorage.getItem('token');
        if (storedToken) {
            setToken(storedToken);
            getMe()
                .then(userData => {
                    console.log('getMe userData:', userData);
                    setUser(userData);
                })
                .catch(() => {
                    localStorage.removeItem('token');
                    setToken(null);
                })
                .finally(() => setLoading(false));
        } else {
            setLoading(false);
        }
    }, []);

    const login = async (email: string, password: string) => {
        const data = await apiLogin(email, password);
        console.log('Login response:', data);  // добавить для проверки

        localStorage.setItem('token', data.token);
        setToken(data.token);
        setUser(data.user);  // data.user должен содержать role
    };

    const register = async (email: string, password: string, full_name: string) => {
        const data = await apiRegister(email, password, full_name);
        localStorage.setItem('token', data.token);
        setToken(data.token);
        setUser({ ...data.user, role: data.user.role });
    };

    const logout = () => {
        localStorage.removeItem('token');
        setToken(null);
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
};