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

export const listings = {
    getAll: () => apiCall('/listings'),
    getById: (id) => apiCall(`/listings/${id}`),
    create: (data) => apiCall('/listings/new', 'POST', data, true),
    update: (id, data) => apiCall(`/listings/${id}`, 'PUT', data, true),
    delete: (id) => apiCall(`/listings/${id}`, 'DELETE', null, true),
    publish: (id, availability) => apiCall(`/listings/publish/${id}`, 'PUT', { availability }, true),
    unpublish: (id) => apiCall(`/listings/unpublish/${id}`, 'PUT', null, true),
};
export const bookings = {
    getAll: () => apiCall('/bookings', 'GET', null, true),
    create: (listingId, dateRange, totalPrice) => apiCall(`/bookings/new/${listingId}`, 'POST', { dateRange, totalPrice }, true),
    accept: (bookingId) => apiCall(`/bookings/accept/${bookingId}`, 'PUT', null, true),
    decline: (bookingId) => apiCall(`/bookings/decline/${bookingId}`, 'PUT', null, true),
};
export const reviews = {
    create: (listingId, bookingId, review) => apiCall(`/listings/${listingId}/review/${bookingId}`, 'PUT', { review }, true),
};