import { createContext, useContext, useState, useEffect } from 'react';
import API from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const restore = () => {
            try {
                const token = localStorage.getItem('token');
                const storedUser = JSON.parse(localStorage.getItem('user') || 'null');
                const payload = token ? JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))) : null;
                if (!payload || !storedUser || payload.exp * 1000 <= Date.now() || payload.id !== storedUser.id || payload.role !== storedUser.role || !Number.isFinite(payload.exp)) {
                    throw new Error('No valid session');
                }
                setUser(storedUser);
            } catch {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                setUser(null);
            }
            setLoading(false);
        };
        restore();
        window.addEventListener('devgear:session-expired', restore);
        window.addEventListener('storage', restore);
        const timer = setInterval(restore, 30000);
        return () => {
            clearInterval(timer);
            window.removeEventListener('devgear:session-expired', restore);
            window.removeEventListener('storage', restore);
        };
    }, []);

    const login = async (email, password) => {
        const res = await API.post('/auth/login', { email, password });
        const { token, user: userData } = res.data;

        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(userData));
        setUser(userData);
        return userData;
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, loading }}>
            {!loading && children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);