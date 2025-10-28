// frontend/src/api/authApi.js
import axios from 'axios';

const API_URL = 'http://localhost:8080/api';

// 1. Crear instancia de Axios con la URL base
const authApi = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

/**
 * Interceptor de Petición: Añade el token Bearer a TODAS las solicitudes salientes,
 * excepto a la ruta de autenticación.
 */
authApi.interceptors.request.use(config => {
    const token = localStorage.getItem('jwtToken');

    // Solo adjuntar si existe un token y no es una ruta de autenticación
    if (token && !config.url.includes('/auth/')) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
}, error => {
    return Promise.reject(error);
});


/**
 * Interceptor de Respuesta: Maneja errores 401 (Token expirado/inválido)
 * y redirige al usuario al login.
 */
authApi.interceptors.response.use(response => response, error => {
    if (error.response && error.response.status === 401) {
        console.error("Token expirado/inválido. Forzando cierre de sesión.");

        // 1. Limpiar el token
        localStorage.removeItem('jwtToken');

        // 2. Redirigir al login (importante para cumplir con el requisito de manejo de errores)
        window.location.href = '/login';
    }
    return Promise.reject(error);
});

// Función de login (Endpoint Público)
export const login = async (username, password) => {
    const response = await authApi.post('/auth/login', { username, password });

    // Almacenar el token localmente tras el éxito
    if (response.data && response.data.token) {
        localStorage.setItem('jwtToken', response.data.token); // Almacenamiento local del token
    }
    return response.data;
};

// Función para obtener recursos protegidos (Endpoint Protegido)
export const getProyectos = async () => {
    return authApi.get('/proyectos');
};

// NUEVA FUNCIÓN: Eliminar proyecto (DELETE)
export const deleteProject = async (id) => {
    // La URL debe coincidir con el endpoint de Spring Boot: /api/proyectos/{id}
    return authApi.delete(`/proyectos/${id}`);
};

//  NUEVA FUNCIÓN: Actualizar proyecto (PUT)
export const updateProject = async (id, data) => {
    // data debe contener {name, description}
    return authApi.put(`/proyectos/${id}`, data);
};

export default authApi;