import axios from 'axios';

const API_BASE = 'http://localhost:8000';

export const apiClient = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getChildren = () => apiClient.get('/children');
export const createChild = (name, pin = '1234') => apiClient.post('/children', { name, login_pin: pin });
export const getExercises = () => apiClient.get('/session/exercises');
export const startSession = (child_id, exercise_id = null) => apiClient.post('/session/start', { child_id, exercise_id });
export const submitSession = (child_id, exercise_id, points) => apiClient.post('/session/submit', { child_id, exercise_id, points });
export const getProgress = (child_id, range = 'week') => apiClient.get(`/progress/${child_id}?range=${range}`);
export const downloadPdfReport = (child_id, range = 'week') => `${API_BASE}/progress/${child_id}/report?range=${range}`;
