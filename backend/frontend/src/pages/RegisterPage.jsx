// frontend/src/pages/RegisterPage.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios'; // Usaremos axios directamente aquí

const RegisterPage = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [message, setMessage] = useState('');
    const navigate = useNavigate();

    // Lógica para aplicar el centrado al body (similar a LoginPage)
    useEffect(() => {
        const bodyStyle = document.body.style;
        bodyStyle.backgroundColor = '#181a1f';
        bodyStyle.display = 'flex';
        bodyStyle.justifyContent = 'center';
        bodyStyle.alignItems = 'center';
        bodyStyle.minHeight = '100vh';
        bodyStyle.margin = '0';
        return () => { bodyStyle.cssText = ''; };
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        try {
            await axios.post('http://localhost:8080/api/auth/register', { username, password });
            setMessage(' ¡Registro exitoso! Redirigiendo a iniciar sesión...');
            setTimeout(() => navigate('/login'), 2000);
        } catch (error) {
            const msg = error.response?.data?.message || 'Error de conexión o usuario ya existe.';
            setMessage(' ' + msg);
        }
    };

    return (
        <div style={styles.container}>
            <h2 style={styles.title}>Registro de Usuario</h2>
            <form onSubmit={handleSubmit}>
                {/* Campos de input aquí, usando styles.inputField */}
                <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} required placeholder="Nuevo Usuario" style={styles.inputField} />
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="Contraseña" style={styles.inputField} />

                {message && <p style={message.startsWith('') ? styles.errorText : styles.successText}>{message}</p>}

                <button type="submit" style={styles.submitButton}>
                    Registrar
                </button>
            </form>
            <p style={styles.loginLink}>
                ¿Ya tienes cuenta? <Link to="/login" style={{ color: '#76e6f7' }}>Inicia Sesión</Link>
            </p>
        </div>
    );
};

// ... (Define los estilos: styles.container, styles.title, etc., usando los de LoginPage.jsx)
// La definición de styles debe ser exactamente la misma que usaste en LoginPage.jsx
// Asegúrate de añadir styles.successText
const styles = {
    // ... (Copia todos los estilos de LoginPage.jsx aquí) ...
    container: { padding: '35px', maxWidth: '400px', borderRadius: '12px', backgroundColor: '#2c303a', boxShadow: '0 10px 30px rgba(0, 0, 0, 0.5)', color: '#e0e0e0', fontFamily: 'Arial, sans-serif', width: '100%', boxSizing: 'border-box' },
    title: { margin: '0 0 10px 0', color: '#76e6f7', fontSize: '2em', textAlign: 'center' },
    inputField: { width: '100%', padding: '12px', margin: '10px 0', boxSizing: 'border-box', border: '1px solid #444', borderRadius: '6px', backgroundColor: '#393f4a', color: 'white', fontSize: '1em' },
    errorText: { color: '#e74c3c', fontWeight: 'bold', textAlign: 'center', marginBottom: '15px' },
    successText: { color: '#4CAF50', fontWeight: 'bold', textAlign: 'center', marginBottom: '15px' },
    submitButton: { width: '100%', padding: '12px 15px', backgroundColor: '#007bff', color: 'white', border: 'none', cursor: 'pointer', borderRadius: '6px', fontWeight: 'bold', fontSize: '1.1em', marginTop: '10px', transition: 'background-color 0.2s' },
    loginLink: { textAlign: 'center', marginTop: '15px', fontSize: '0.9em' }
};

export default RegisterPage;