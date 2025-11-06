import { createContext, usetState, useEffect } from "react";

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
    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('email');
        setToken(null);
        setUser(null);
    }
    return (
        <AuthContext.Provider value={{ user, token, login, logout, isAuthenticated: !!token }}>
        {children}
        </AuthContext.Provider>
  );
}