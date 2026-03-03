import axios from 'axios';

const API_URL = `${window.location.protocol}//${window.location.hostname}:8081/api`;

const api = axios.create({
    baseURL: API_URL,
});

export const getMovies = (location) => api.get('/movies', { params: { location } });
export const searchMovies = (query) => api.get('/movies/search', { params: { query } });
export const getMovieById = (id) => api.get(`/movies/${id}`);
export const createMovie = (movie) => api.post('/movies', movie);
export const updateMovie = (id, movie) => api.put(`/movies/${id}`, movie);
export const deleteMovie = (id) => api.delete(`/movies/${id}`);

export const getUsers = () => api.get('/users');
export const createUser = (user) => api.post('/users', user);

export const login = (credentials) => api.post('/users/login', credentials);
export const signup = (userData) => api.post('/users/signup', userData);

export const getBookings = () => api.get('/bookings');
export const createBooking = (booking) => api.post('/bookings', booking);
export const getBookingsByShow = (showId) => api.get(`/bookings/show/${showId}`);


export const getShowsByMovie = (movieId, location) => api.get(`/shows/movie/${movieId}`, { params: { location } });
export const createShow = (show) => api.post('/shows', show);
export const createShowsBulk = (data) => api.post('/shows/bulk', data);
export const updateShow = (id, show) => api.put(`/shows/${id}`, show);
export const deleteShow = (id) => api.delete(`/shows/${id}`);

export const getTheaters = () => api.get('/theaters');
export const getTheatersByState = (state) => api.get(`/theaters/state/${state}`);
export const getDistrictsByState = (state) => api.get(`/theaters/districts/${state}`);
export const getAreasByDistrict = (district) => api.get(`/theaters/areas/${district}`);
export const getTheatersByArea = (area) => api.get(`/theaters/area/${area}`);
export const createTheater = (theater) => api.post('/theaters', theater);

export const initPayment = (amount) => api.post('/payments/init', { amount });
export const getPaymentSession = (sessionId) => api.get(`/payments/${sessionId}`);
export const confirmPayment = (sessionId) => api.post(`/payments/${sessionId}/confirm`);
export const getPaymentStatus = (sessionId) => api.get(`/payments/${sessionId}/status`);

export const uploadImage = (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/images/upload', formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
};

export default api;
