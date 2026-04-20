import axios from 'axios';

const API_BASE_URL = `http://${window.location.hostname}:8000`;

const api = axios.create({
    baseURL: API_BASE_URL,
});

// Add token to requests if available
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export const authApi = {
    register: (data) => api.post('/register', data),
    login: (formData) => api.post('/login', formData),
    getMe: () => api.get('/users/me'),
};

export const gameApi = {
    getCourses: () => api.get('/courses'),
    getLevels: (courseId) => api.get(`/courses/${courseId}/levels`),
    getUnlockedLevels: () => api.get('/users/me/unlocked-levels'),
    getHistory: () => api.get('/users/me/history'),
    getLeaderboard: () => api.get('/leaderboard'),
};

export const examApi = {
    startExam: (levelId) => api.post(`/start-exam?level_id=${levelId}`),
    getQuestions: (sessionId) => api.get(`/exam/${sessionId}/questions`),
    submitAnswer: (sessionId, data) => api.post(`/exam/${sessionId}/submit-answer`, null, { params: data }),
    completeExam: (sessionId) => api.post(`/exam/${sessionId}/complete`),
    downloadCertificate: (certUid) => `${API_BASE_URL}/certificates/${certUid}/download`,
    verifyCertificate: (certUid) => api.get(`/verify-certificate/${certUid}`),
};

export default api;
