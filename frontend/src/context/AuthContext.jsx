import {
    createContext,
    useContext,
    useState,
    useEffect,
    useRef
} from 'react';

import API from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const revision = useRef(0);

    useEffect(() => {

        // Remove legacy authentication data
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        sessionStorage.removeItem('token');
        sessionStorage.removeItem('user');

        let active = true;

        const restoreSession = async () => {
            const requestRevision = ++revision.current;

            try {
                const response = await API.get('/auth/me');

                if (active && requestRevision === revision.current) {
                    setUser(response.data.user);
                }

            } catch (error) {
                if (
                    active &&
                    requestRevision === revision.current &&
                    error.response?.status === 401
                ) {
                    setUser(null);
                }

            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        const handleSessionExpired = () => {
            revision.current++;
            setUser(null);
        };

        restoreSession();

        window.addEventListener(
            'devgear:session-expired',
            handleSessionExpired
        );

        window.addEventListener('focus', restoreSession);

        return () => {
            active = false;

            window.removeEventListener(
                'devgear:session-expired',
                handleSessionExpired
            );

            window.removeEventListener('focus', restoreSession);
        };

    }, []);

    const login = async (email, password) => {

        const response = await API.post('/auth/login', {
            email,
            password
        });

        const userData = response.data.user;

        revision.current++;

        setUser(userData);

        return userData;
    };

    const logout = async () => {

        await API.post('/auth/logout');

        revision.current++;

        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                login,
                logout,
                loading
            }}
        >
            {!loading && children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);
