import React, { useState } from 'react';
import UserTable from './UserTable';
import UserForm from './UserForm';
import axios from '../services/axiosConfig'; 

const API_ENDPOINT = '/usuarios';

function UserManager({ usuarios, setUsuarios, isFormVisible, setFormVisible }) {
  const [usuarioAEditar, setUsuarioAEditar] = useState(null);
  const [filtroTipo, setFiltroTipo] = useState('Todos');
  

  const [localIsFormVisible, setLocalIsFormVisible] = useState(false);
  

  const getIsFormVisible = () => isFormVisible !== undefined ? isFormVisible : localIsFormVisible;
  const updateFormVisible = (value) => {
      if (setFormVisible) setFormVisible(value);
      else setLocalIsFormVisible(value);
  };

 

  const handleEditarUsuario = (usuario) => {
    setUsuarioAEditar(usuario);
    updateFormVisible(true);
  };

  const handleGuardarUsuario = async (usuarioGuardado) => {
    try {
      if (usuarioAEditar) {
        
        const res = await axios.put(`${API_ENDPOINT}/${usuarioAEditar.run}`, usuarioGuardado);
        setUsuarios(usuarios.map(u => u.run === usuarioAEditar.run ? res.data : u));
      } else {
        
        if (usuarios.some(u => u.run === usuarioGuardado.run)) {
          alert('Error: El RUN ya existe en la lista actual.');
          return;
        }
        const res = await axios.post(API_ENDPOINT, usuarioGuardado);
        setUsuarios([...usuarios, res.data]);
      }
    } catch (error) {
      console.error('Error al guardar usuario:', error);
      if (error.response && error.response.status === 403) {
        alert('No tienes permisos para realizar esta acción (Error 403).');
      } else {
        alert('Error al guardar usuario.');
      }
      return; 
    }

    setUsuarioAEditar(null);
    updateFormVisible(false);
  };

  const handleCancel = () => {
    setUsuarioAEditar(null);
    updateFormVisible(false);
  };

  const handleDeleteUsuario = async (runUsuario) => {
    if (window.confirm('¿Seguro deseas eliminar este usuario?')) {
      try {
        await axios.delete(`${API_ENDPOINT}/${runUsuario}`);
        setUsuarios(usuarios.filter(u => u.run !== runUsuario));
      } catch (error) {
        console.error('Error al eliminar:', error);
        alert('Error al eliminar.');
      }
    }
  };

  
  const tiposDeUsuario = ['Todos', 'Administrador', 'Cliente', 'Vendedor'];
  const usuariosFiltrados = filtroTipo === 'Todos' ? usuarios : usuarios.filter(usuario => usuario.tipo === filtroTipo);

  return (
    getIsFormVisible() ? (
      <div className="form-view-container">
        <h2>{usuarioAEditar ? `Editando Usuario` : 'Agregar Nuevo Usuario'}</h2>
        <UserForm 
          onGuardar={handleGuardarUsuario} 
          usuarioAEditar={usuarioAEditar} 
          onCancel={handleCancel} 
        />
      </div>
    ) : (
      <>
       
        <div className="list-header">
          <h2>Lista de Usuarios</h2>
          <button className="add-btn" onClick={() => { setUsuarioAEditar(null); updateFormVisible(true); }}>
            + Agregar Usuario
          </button>
        </div>

        <UserTable 
          usuarios={usuariosFiltrados} 
          onEditar={handleEditarUsuario} 
          onDelete={handleDeleteUsuario} 
          tipos={tiposDeUsuario} 
          filtroActual={filtroTipo} 
          onFiltroChange={setFiltroTipo} 
        />
      </>
    )
  );
}

export default UserManager;