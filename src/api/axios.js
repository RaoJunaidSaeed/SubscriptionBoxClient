import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
});

// --- ITEM ENDPOINTS ---
export const getItems = () => api.get('/items');
export const getItemById = (id) => api.get(`/items/${id}`);
export const createItem = (data) => api.post('/items', data);
export const deleteItem = (id) => api.delete(`/items/${id}`);

export const updateItem = (id, data) => api.put(`/items/${id}`, data);

// --- BOX ENDPOINTS ---
export const getBoxes = () => api.get('/boxes');
export const getBoxById = (id) => api.get(`/boxes/${id}`);
export const createBox = (data) => api.post('/boxes', data);
export const updateBox = (id, data) => api.put(`/boxes/${id}`, data);
export const patchBoxStatus = (id, status) => api.patch(`/boxes/${id}`, { status });
export const deleteBox = (id) => api.delete(`/boxes/${id}`);

export default api;

// import axios from 'axios';

// let baseURL = 'http://localhost:5000/api';
// const API = axios.create({
//   baseURL,
//   headers: {
//     'Content-Type': 'application/json',
//   },
//   withCredentials: true,
// });

// export default API;
