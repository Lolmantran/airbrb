import { createContext, useState, useEffect } from "react";
import { auth } from '../services/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('token'));
    useEffect(() => {
        if (token) {
            setUser({ email: localStorage.getItem('email')});
        }
    }, [token])
    const login = (email, authToken) => {
        localStorage.setItem('token', authToken);
        localStorage.setItem('email', email);
        setToken(authToken);
        setUser({ email });
    }
    const logout = async () => {
        try {
            // Call backend to invalidate token
            await auth.logout();
        } catch (error) {
            console.error('Logout error:', error);
            // Continue with local logout even if API call fails
        } finally {
            // Clear local storage and state
            localStorage.removeItem('token');
            localStorage.removeItem('email');
            setToken(null);
            setUser(null);
        }
    };
    return (
        <AuthContext.Provider value={{ user, token, login, logout, isAuthenticated: !!token }}>
        {children}
        </AuthContext.Provider>
  );
}