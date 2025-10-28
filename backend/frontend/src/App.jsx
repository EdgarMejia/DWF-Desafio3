// frontend/src/App.jsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import ProyectosPage from './pages/ProyectosPage';
import RegisterPage from './pages/RegisterPage'; // 🔑 Importación de la nueva página de registro

// Componente para proteger rutas (si no hay token, redirige)
const ProtectedRoute = ({ element: Element }) => {
    const isAuthenticated = !!localStorage.getItem('jwtToken');
    return isAuthenticated ? Element : <Navigate to="/login" replace />;
};

function App() {
    return (
        <Router>
            <Routes>
                {/* 🔑 NUEVA RUTA PÚBLICA PARA EL REGISTRO */}
                <Route path="/register" element={<RegisterPage />} />

                {/* Ruta pública para el inicio de sesión */}
                <Route path="/login" element={<LoginPage />} />

                {/* Ruta protegida que requiere el token */}
                <Route
                    path="/proyectos"
                    element={<ProtectedRoute element={<ProyectosPage />} />}
                />


                <Route path="*" element={<Navigate to={localStorage.getItem('jwtToken') ? "/proyectos" : "/login"} replace />} />
            </Routes>
        </Router>
    );
}

export default App;