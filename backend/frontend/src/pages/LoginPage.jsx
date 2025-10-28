// frontend/src/pages/LoginPage.jsx
import React, { useState, useEffect } from 'react'; // Importamos useEffect
import { useNavigate } from 'react-router-dom';
import { login } from '../api/authApi';

const LoginPage = () => {
    const [username, setUsername] = useState('userdwf404');
    const [password, setPassword] = useState('password123');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    // 1. Hook para centrar el formulario y aplicar el fondo
    useEffect(() => {
        const bodyStyle = document.body.style;
        // Aplica estilos para centrado vertical y horizontal
        bodyStyle.backgroundColor = '#181a1f';
        bodyStyle.display = 'flex';
        bodyStyle.justifyContent = 'center';
        bodyStyle.alignItems = 'center';
        bodyStyle.minHeight = '100vh';
        bodyStyle.margin = '0';

        // Limpia los estilos del body al salir de la página
        return () => {
            bodyStyle.cssText = '';
        };
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            await login(username, password);
            console.log("Token guardado en localStorage. Listo para la captura.");
            navigate('/proyectos');
        } catch (err) {
            setError('Credenciales inválidas. Verifica tu usuario y contraseña.');
        }
    };

    return (
        // 2. Contenedor del formulario (Se centra por los estilos del body)
        <div style={styles.loginContainer}>
            <h2 style={styles.title}>Inicio de Sesión - DWF404</h2>
            <p style={styles.infoText}>Usuario de prueba: <b>userdwf404</b> | Pass: <b>password123</b></p>

            <form onSubmit={handleSubmit}>
                <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    placeholder="Usuario"
                    style={styles.inputField}
                />
                <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="Contraseña"
                    style={styles.inputField}
                />
                {error && <p style={styles.errorText}>{error}</p>}

                <button
                    type="submit"
                    style={styles.submitButton}
                >
                    Iniciar Sesión
                </button>
            </form>
        </div>
    );
};

// 3. Definición de Estilos (CSS-in-JS)
const styles = {
    loginContainer: {
        padding: '35px',
        maxWidth: '400px',
        borderRadius: '12px',
        backgroundColor: '#2c303a', // Fondo de tarjeta oscuro
        boxShadow: '0 10px 30px rgba(0, 0, 0, 0.5)', // Sombra para profundidad
        color: '#e0e0e0', // Texto claro
        fontFamily: 'Arial, sans-serif',
        width: '100%', // Asegura que tome el máximo en el centrado
        boxSizing: 'border-box',
    },
    title: {
        margin: '0 0 10px 0',
        color: '#76e6f7', // Color de acento
        fontSize: '2em',
        textAlign: 'center',
    },
    infoText: {
        fontSize: '0.9em',
        textAlign: 'center',
        marginBottom: '20px',
        color: '#999',
    },
    inputField: {
        width: '100%',
        padding: '12px',
        margin: '10px 0',
        boxSizing: 'border-box',
        border: '1px solid #444',
        borderRadius: '6px',
        backgroundColor: '#393f4a', // Fondo del input
        color: 'white',
        fontSize: '1em',
    },
    errorText: {
        color: '#e74c3c', // Rojo de error
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: '15px',
    },
    submitButton: {
        width: '100%',
        padding: '12px 15px',
        backgroundColor: '#007bff',
        color: 'white',
        border: 'none',
        cursor: 'pointer',
        borderRadius: '6px',
        fontWeight: 'bold',
        fontSize: '1.1em',
        marginTop: '10px',
        transition: 'background-color 0.2s',
    }
};

export default LoginPage;