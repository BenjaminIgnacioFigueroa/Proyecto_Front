import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import ProductManager from './components/ProductManager';
import UserManager from './components/UserManager';
import Dashboard from './components/Dashboard';
import Login from './components/Login.jsx';
import AuthService from './services/AuthService';
import axios from './services/axiosConfig';
import './App.css';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(AuthService.isAuthenticated());
  const [activeTab, setActiveTab] = useState('dashboard');
  
 
  const [productos, setProductos] = useState([]);
  const [usuarios, setUsuarios] = useState([]);

  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    AuthService.logout();
    setIsAuthenticated(false);
    setProductos([]);
    setUsuarios([]);
  };

 
  const cargarDatos = async () => {
    if (!AuthService.isAuthenticated()) return;

    try {
      const resProductos = await axios.get('/productos');
     
      if (Array.isArray(resProductos.data)) {
        setProductos(resProductos.data);
      } else {
        setProductos([]); 
      }
      
      const resUsuarios = await axios.get('/usuarios');
      if (Array.isArray(resUsuarios.data)) {
        setUsuarios(resUsuarios.data);
      } else {
        setUsuarios([]);
      }
      
    } catch (error) {
      console.error("Error al cargar datos:", error);
      if (error.response && error.response.status === 401) {
        handleLogout();
      }
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      cargarDatos();
    }
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  
  const inventarioTotal = Array.isArray(productos) 
    ? productos.reduce((total, producto) => total + (producto.stock || 0), 0) 
    : 0;

  const usuariosCount = Array.isArray(usuarios) ? usuarios.length : 0;

  return (
    <>
      <Header activeTab={activeTab} onNavigate={setActiveTab} onLogout={handleLogout} />
      
      <main className="main-content">
        <div className="content-wrapper">
          {activeTab === 'dashboard' && (
            <Dashboard 
              productosCount={Array.isArray(productos) ? productos.length : 0} 
              usuariosCount={usuariosCount}
              inventarioTotal={inventarioTotal}
            />
          )}
          {activeTab === 'productos' && (
            <ProductManager productos={productos} setProductos={setProductos} />
          )}
          {activeTab === 'usuarios' && (
            <UserManager usuarios={usuarios} setUsuarios={setUsuarios} />
          )}
        </div>
      </main>
    </>
  );
}

export default App;