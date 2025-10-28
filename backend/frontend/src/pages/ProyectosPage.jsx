// frontend/src/pages/ProyectosPage.jsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import authApi, { getProyectos, deleteProject, updateProject } from '../api/authApi';

// -----------------------------------------------------
// 0. CONSTANTES GLOBALES
// -----------------------------------------------------
const STATUS_OPTIONS = [
    'PENDIENTE',
    'EN_PROCESO',
    'COMPLETADO',
    'CANCELADO'
];


// -----------------------------------------------------
// 1. COMPONENTE PRINCIPAL
// -----------------------------------------------------
const ProyectosPage = () => {
    const [proyectos, setProyectos] = useState([]);
    const [loading, setLoading] = useState(true);

    const [newProjectName, setNewProjectName] = useState('');
    const [newProjectDescription, setNewProjectDescription] = useState('');
    const [createMessage, setCreateMessage] = useState(null);

    // 🔑 ESTADOS PARA EL MODAL DE EDICIÓN
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [projectToEdit, setProjectToEdit] = useState(null);

    const navigate = useNavigate();

    // Función para mostrar la notificación y ocultarla automáticamente
    const showNotification = (text) => {
        setCreateMessage(text);
        setTimeout(() => setCreateMessage(null), 3000);
    };

    const fetchProyectos = async () => {
        try {
            const response = await getProyectos();
            setProyectos(response.data);
            setLoading(false);
        } catch (err) {
            console.error("Error al obtener datos:", err);
            setLoading(false);
        }
    };

    // Lógica de Carga y Centrado (MANTENIDA)
    useEffect(() => {
        const bodyStyle = document.body.style;
        bodyStyle.backgroundColor = '#181a1f';
        bodyStyle.display = 'flex';
        bodyStyle.justifyContent = 'center';
        bodyStyle.alignItems = 'center';
        bodyStyle.minHeight = '100vh';
        bodyStyle.margin = '0';

        if (!localStorage.getItem('jwtToken')) {
            navigate('/login');
        } else {
            fetchProyectos();
        }

        return () => {
            bodyStyle.cssText = '';
        };

    }, [navigate]);

    // -----------------------------------------------------
    // Lógica de CRUD y Sesión
    // -----------------------------------------------------
    const handleLogout = () => {
        localStorage.removeItem('jwtToken');
        navigate('/login');
    };

    const handleCreateProject = async (e) => {
        e.preventDefault();
        setCreateMessage(null);
        if (!newProjectName) return;

        try {
            await authApi.post('/proyectos', {
                name: newProjectName,
                description: newProjectDescription,
                status: 'PENDIENTE'
            });

            showNotification(`✅ Proyecto '${newProjectName}' creado con éxito.`);
            setNewProjectName('');
            setNewProjectDescription('');

            await fetchProyectos();
        } catch (error) {
            const msg = error.response?.data?.message || 'Error de conexión o datos inválidos.';
            showNotification('🛑 Error al crear el proyecto: ' + msg);
        }
    };

    const handleDelete = async (id, name) => {
        if (window.confirm(`¿Estás seguro de que quieres eliminar el proyecto: ${name}?`)) {
            try {
                await deleteProject(id);
                await fetchProyectos();
                showNotification(`✅ Proyecto '${name}' eliminado con éxito.`);
            } catch (error) {
                const msg = error.response?.data?.message || 'Error de conexión o datos inválidos.';
                showNotification(`🛑 Error al eliminar: ${msg}`);
            }
        }
    };

    // 🔑 FUNCIÓN PARA ABRIR EL MODAL (reemplaza el prompt de edición)
    const openEditModal = (project) => {
        setProjectToEdit(project);
        setIsEditModalOpen(true);
    };

    // 🔑 FUNCIÓN PARA MANEJAR EL ENVÍO DEL MODAL
    const handleModalSubmit = async (id, data) => {
        setIsEditModalOpen(false); // Cerrar inmediatamente
        try {
            await updateProject(id, data);
            await fetchProyectos();
            showNotification(`✅ Proyecto actualizado con éxito.`, 'success');
        } catch (error) {
            const msg = error.response?.data?.message || 'Error de conexión.';
            showNotification(`🛑 Error al actualizar: ${msg}`, 'error');
        }
    };


    if (loading) return (
        <div style={{ color: 'white', fontFamily: 'Arial, sans-serif' }}>
            <p>Cargando datos protegidos...</p>
        </div>
    );

    return (
        <div style={styles.appContainer}>

            {/* COMPONENTE DE NOTIFICACIÓN */}
            {createMessage && <Notification message={createMessage} styles={styles} />}

            {/* 🔑 MODAL DE EDICIÓN RENDERIZADO */}
            {isEditModalOpen && projectToEdit && (
                <EditModal
                    project={projectToEdit}
                    onClose={() => setIsEditModalOpen(false)}
                    onSubmit={handleModalSubmit}
                    styles={styles}
                />
            )}

            <div style={styles.container}>
                <header style={styles.header}>
                    <h2 style={styles.title}>Panel de Proyectos NovaTech</h2>
                    <button onClick={handleLogout} style={styles.logoutButton}>
                        Cerrar Sesión
                    </button>
                </header>

                <hr style={styles.divider}/>

                {/* 1. FORMULARIO DE CREACIÓN */}
                <h3 style={styles.subtitle}>Crear Nuevo Proyecto</h3>
                <form onSubmit={handleCreateProject} style={styles.createForm}>
                    <input
                        type="text"
                        value={newProjectName}
                        onChange={(e) => setNewProjectName(e.target.value)}
                        placeholder="Nombre del Proyecto"
                        required
                        style={styles.inputCreate}
                    />
                    <input
                        type="text"
                        value={newProjectDescription}
                        onChange={(e) => setNewProjectDescription(e.target.value)}
                        placeholder="Descripción (opcional)"
                        style={styles.inputCreate}
                    />

                    <button type="submit" style={styles.createButton}>
                        Asignar y Crear
                    </button>
                </form>

                <hr style={{...styles.divider, marginTop: '20px'}}/>

                {/* 2. LISTA DE PROYECTOS CON BOTONES DE ACCIÓN */}
                <h3 style={styles.subtitle}>Mis Proyectos Asignados</h3>
                <ul style={styles.projectList}>
                    {proyectos.length > 0 ? (
                        proyectos.map((project, index) => {
                            const id = project.id;
                            const name = project.name;
                            const description = project.description;
                            const status = project.status;

                            return (
                                <li key={id || index} style={styles.projectCardActions}>

                                    {/* Mostrar Nombre y Descripción + Estado */}
                                    <div style={styles.projectInfo}>
                                        <p style={styles.projectName}>
                                            Nombre del Proyecto: <b>{name}</b>
                                            <span style={{...styles.statusBadge, ...styles.getStatusStyle(status)}}>
                                                {status}
                                            </span>
                                        </p>
                                        <p style={styles.projectDescription}>
                                            Descripción: {description || 'No hay descripción'}
                                        </p>
                                    </div>

                                    {id && (
                                        <div>
                                            <button
                                                // 🔑 LLAMAR AL MODAL CON EL OBJETO COMPLETO
                                                onClick={() => openEditModal(project)}
                                                style={styles.editButton}>
                                                Editar
                                            </button>
                                            <button
                                                onClick={() => handleDelete(id, name)}
                                                style={styles.deleteButton}>
                                                Eliminar
                                            </button>
                                        </div>
                                    )}
                                </li>
                            );
                        })
                    ) : (
                        <p style={{ padding: '10px' }}>No se encontraron recursos. Crea uno para empezar.</p>
                    )}
                </ul>
            </div>
        </div>
    );
};

// -----------------------------------------------------
// 2. COMPONENTES AUXILIARES (DEBEN IR FUERA DEL PRINCIPAL)
// -----------------------------------------------------

const Notification = ({ message, styles }) => {
    const isSuccess = message.startsWith('✅');

    return (
        <div style={{
            ...styles.notificationBase,
            backgroundColor: isSuccess ? '#27ae60' : '#c0392b'
        }}>
            {message.substring(2)}
        </div>
    );
};

// 🔑 COMPONENTE MODAL DE EDICIÓN
const EditModal = ({ project, onClose, onSubmit, styles }) => {
    const [name, setName] = useState(project.name);
    const [description, setDescription] = useState(project.description);
    const [status, setStatus] = useState(project.status || STATUS_OPTIONS[0]);

    const handleSubmit = (e) => {
        e.preventDefault();
        // Llama a la función onSubmit del componente principal
        onSubmit(project.id, { name, description, status });
    };

    return (
        <div style={styles.modalOverlay}>
            <div style={styles.modalContent}>
                <h3 style={{...styles.subtitle, color: '#e0e0e0', marginTop: 0}}>Editar Proyecto (ID: {project.id})</h3>
                <form onSubmit={handleSubmit}>

                    <label style={styles.modalLabel}>Nombre del Proyecto:</label>
                    <input type="text" value={name} onChange={(e) => setName(e.target.value)} required style={styles.inputCreate} />

                    <label style={styles.modalLabel}>Descripción:</label>
                    <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} style={styles.inputCreate} />

                    <label style={styles.modalLabel}>Estado Actual:</label>
                    <select value={status} onChange={(e) => setStatus(e.target.value)} style={{...styles.inputCreate, marginBottom: '20px'}}>
                        {STATUS_OPTIONS.map(option => (
                            <option key={option} value={option}>{option.replace('_', ' ')}</option>
                        ))}
                    </select>

                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px' }}>
                        <button type="button" onClick={onClose} style={styles.cancelButton}>
                            Cancelar
                        </button>
                        <button type="submit" style={styles.updateButton}>
                            Guardar Cambios
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};


// 3. DEFINICIÓN DE ESTILOS
const styles = {
    // 🔑 ESTILO PARA EL ESTADO
    getStatusStyle: (status) => {
        switch (status) {
            case 'COMPLETADO':
                return { backgroundColor: '#2ecc71' }; // Verde
            case 'EN_PROCESO':
                return { backgroundColor: '#f39c12' }; // Naranja
            case 'CANCELADO':
                return { backgroundColor: '#e74c3c' }; // Rojo
            case 'PENDIENTE':
            default:
                return { backgroundColor: '#3498db' }; // Azul
        }
    },
    statusBadge: {
        fontSize: '0.7em',
        padding: '3px 8px',
        borderRadius: '4px',
        color: 'white',
        marginLeft: '15px',
        fontWeight: 'bold',
    },
    // ESTILOS NUEVOS PARA LA NOTIFICACIÓN Y EL ENVOLTORIO
    notificationBase: {
        position: 'fixed',
        top: '20px',
        right: '20px',
        padding: '15px 30px',
        borderRadius: '8px',
        color: 'white',
        zIndex: 1000,
        fontWeight: 'bold',
        boxShadow: '0 4px 10px rgba(0, 0, 0, 0.4)',
    },
    appContainer: {
        position: 'relative',
        height: '100%',
        width: '100%',
    },
    // ESTILOS DE LA VISTA
    container: {
        padding: '30px',
        maxWidth: '700px',
        width: '100%',
        borderRadius: '12px',
        backgroundColor: '#2c303a',
        boxShadow: '0 15px 35px rgba(0, 0, 0, 0.7)',
        color: '#e0e0e0',
        fontFamily: 'Arial, sans-serif',
    },
    header: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '20px',
    },
    title: {
        margin: 0,
        color: '#76e6f7',
        fontSize: '1.8em',
    },
    subtitle: {
        color: '#76e6f7',
        fontSize: '1.4em',
        marginBottom: '15px',
        marginTop: '0',
    },

    logoutButton: {
        padding: '8px 15px',
        backgroundColor: '#e74c3c',
        color: 'white',
        border: 'none',
        borderRadius: '5px',
        cursor: 'pointer',
        fontWeight: 'bold',
        transition: 'background-color 0.2s',
        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.2)',
    },
    divider: {
        borderColor: '#444',
        marginBottom: '20px',
        marginTop: '0px',
    },
    createForm: {
        display: 'flex',
        gap: '10px',
        marginBottom: '10px',
        flexWrap: 'wrap',
        alignItems: 'center',
    },
    inputCreate: {
        flexGrow: 1,
        padding: '10px',
        borderRadius: '4px',
        border: '1px solid #444',
        backgroundColor: '#393f4a',
        color: 'white',
        boxSizing: 'border-box',
        minWidth: '150px',
        appearance: 'none', // Estilo para el select
    },
    createButton: {
        padding: '10px 15px',
        backgroundColor: '#4CAF50',
        color: 'white',
        border: 'none',
        borderRadius: '4px',
        cursor: 'pointer',
        fontWeight: 'bold',
    },
    errorText: { color: '#e74c3c', marginTop: '10px' },
    successText: { color: '#4CAF50', marginTop: '10px' },
    projectList: {
        listStyleType: 'none',
        padding: 0,
    },
    projectInfo: {
        flexGrow: 1,
        marginRight: '15px',
    },
    projectName: {
        margin: '0 0 5px 0',
        fontSize: '1.1em',
        color: '#fff',
        fontWeight: 'normal',
        display: 'flex',
        alignItems: 'center',
    },
    projectDescription: {
        margin: 0,
        fontSize: '0.9em',
        color: '#aaa',
        fontStyle: 'italic',
    },
    projectCardActions: {
        backgroundColor: '#393f4a',
        padding: '15px',
        borderRadius: '6px',
        marginBottom: '10px',
        borderLeft: '4px solid #76e6f7',
        transition: 'transform 0.1s',
        cursor: 'default',
        boxShadow: '0 2px 5px rgba(0, 0, 0, 0.3)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
    },
    editButton: {
        padding: '5px 10px',
        backgroundColor: '#f39c12',
        color: 'white',
        border: 'none',
        borderRadius: '4px',
        cursor: 'pointer',
        marginRight: '10px',
        fontSize: '0.9em',
    },
    deleteButton: {
        padding: '5px 10px',
        backgroundColor: '#e74c3c',
        color: 'white',
        border: 'none',
        borderRadius: '4px',
        cursor: 'pointer',
        fontSize: '0.9em',
    },
    // Estilos del Modal
    modalOverlay: {
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 9999,
    },
    modalContent: {
        backgroundColor: '#2c303a',
        padding: '30px',
        borderRadius: '10px',
        width: '90%',
        maxWidth: '450px',
        boxShadow: '0 5px 20px rgba(0, 0, 0, 0.7)',
        color: '#e0e0e0',
    },
    modalLabel: {
        display: 'block',
        marginBottom: '5px',
        marginTop: '10px',
        fontWeight: 'bold',
        color: '#ccc',
        fontSize: '0.9em',
    },
    updateButton: {
        padding: '10px 15px',
        backgroundColor: '#007bff',
        color: 'white',
        border: 'none',
        borderRadius: '4px',
        cursor: 'pointer',
        fontWeight: 'bold',
    },
    cancelButton: {
        padding: '10px 15px',
        backgroundColor: '#555',
        color: 'white',
        border: 'none',
        borderRadius: '4px',
        cursor: 'pointer',
    },
};

export default ProyectosPage;