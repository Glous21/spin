import axios from 'axios'

// Ganti kalau backend beda origin/port:
export const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const api = axios.create({
  baseURL: `${API_BASE}/api`,
  headers: { 'Content-Type': 'application/json' }
})

// PRIZES
export const getPrizes = () => api.get('/prizes')
export const createPrize = (data) => api.post('/prizes', data)
export const updatePrize = (id, data) => api.put(`/prizes/${id}`, data)
export const deletePrize = (id) => api.delete(`/prizes/${id}`)

// HISTORY
export const getHistory = () => api.get('/history')
export const addHistory = (data) => api.post('/history', data)
export const deleteHistory = (id) => api.delete(`/history/${id}`)

export default api
