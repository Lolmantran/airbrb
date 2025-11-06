const API_URL = 'http://localhost:5005';

export const apiCall = async (endpoint, method = 'GET', body = null, requiresAuth = false) => {
    const headers = {
        'Content-Type': 'application/json',
    };
    
    if (requiresAuth) {
        const token = localStorage.getItem('token');
        if (token) {
            headers.Authorization = `Bearer ${token}`;
        }
    }
    
    const config = {
        method,
        headers,
    };

    if (body) {
        config.body = JSON.stringify(body);
    }
    
    const response = await fetch(`${API_URL}${endpoint}`, config);
    const data = await response.json();
    
    if (!response.ok) {
        throw new Error(data.error || 'Something went wrong');
    }

    return data;
}
export const auth = {
    login: (email, password) => apiCall('/user/auth/login', 'POST', { email, password }),
    register: (email, password, name) => apiCall('/user/auth/register', 'POST', { email, password, name }),
    logout: () => apiCall('/user/auth/logout', 'POST', null, true),
};