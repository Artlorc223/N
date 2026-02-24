import { createContext, useContext, useState, useEffect } from 'react';
import { authenticate, getCurrentUser, logoutUser, initializeData } from '../utils/storage';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => { initializeData(); const s = getCurrentUser(); if (s) setUser(s); setLoading(false); }, []);

    const login = (username, password) => {
        const result = authenticate(username, password);
        if (result.success) { setUser(result.user); return { success: true }; }
        return { success: false, error: result.error };
    };
    const logout = () => { setUser(null); logoutUser(); };
    const isAdmin = () => user?.role === 'admin';

    return <AuthContext.Provider value={{ user, login, logout, isAdmin, loading }}>{children}</AuthContext.Provider>;
}

export function useAuth() { const c = useContext(AuthContext); if (!c) throw new Error('useAuth must be used within AuthProvider'); return c; }
