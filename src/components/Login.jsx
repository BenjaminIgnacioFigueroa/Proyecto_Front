import React, { useState } from 'react';
import AuthService from '../services/AuthService'; 
import './Login.css'; 

const Login = ({ onLoginSuccess }) => {
    const [run, setRun] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault(); 
        setError(''); 
        setLoading(true); 

        try {
            await AuthService.login(run, password);
            
            onLoginSuccess(); 

            if (AuthService.isAdmin()) {
                
                onLoginSuccess();
            } else {
                
                AuthService.logout(); 
                setError('Acceso denegado. Solo los administradores pueden ingresar.');
            }
        } catch (err) {
            console.error('Error de login:', err);
            
            if (err.response && err.response.status === 401) {
                setError('Credenciales inválidas. Por favor, verifica tu RUN y contraseña.');
            } else if (err.response && err.response.data && err.response.data.message) {
                setError(err.response.data.message);
            } else {
                setError('Error al conectar con el servidor. Inténtalo de nuevo más tarde.');
            }
        } finally {
            setLoading(false); 
        }
    };

    return (
        <div className="login-container">
            <form onSubmit={handleLogin} className="login-form">
                <h2>Iniciar Sesión</h2>
                {error && <p className="error-message">{error}</p>}
                <div className="form-group">
                    <label htmlFor="run">RUN:</label>
                    <input
                        type="text"
                        id="run"
                        value={run}
                        onChange={(e) => setRun(e.target.value)}
                        required
                        aria-label="RUN del usuario"
                    />
                </div>
                <div className="form-group">
                    <label htmlFor="password">Contraseña:</label>
                    <input
                        type="password"
                        id="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        aria-label="Contraseña del usuario"
                    />
                </div>
                <button type="submit" disabled={loading} className="login-button">
                    {loading ? 'Cargando...' : 'Entrar'}
                </button>
            </form>
        </div>
    );
};

export default Login;