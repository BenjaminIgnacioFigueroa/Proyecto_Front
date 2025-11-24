import React, { useState } from 'react';
import ProductTable from './ProductTable.jsx';
import ProductForm from './ProductForm.jsx';
import { productos as productosIniciales } from './data.js';

import axios from '../services/axiosConfig';


const API_ENDPOINT = '/productos';

function ProductManager({ productos, setProductos }) {
  const [productoAEditar, setProductoAEditar] = useState(null);
  const [filtroCategoria, setFiltroCategoria] = useState('Todas');
  const [isFormVisible, setIsFormVisible] = useState(false);

 

  const handleEditar = (producto) => {
    setProductoAEditar(producto);
    setIsFormVisible(true);
  };

  const handleGuardar = async (productoGuardado) => {
    try {
      if (productoAEditar) {
       
        const res = await axios.put(`${API_ENDPOINT}/${productoAEditar.id}`, productoGuardado);
        const productoActualizado = res.data;

        
        setProductos(productos.map(p => p.id === productoAEditar.id ? productoActualizado : p));

      } else {
        
        if (productos.some(p => p.id === productoGuardado.id)) {
          alert('Error: El ID del producto ya existe. El ID debe ser único.');
          return;
        }
        
        
        const res = await axios.post(API_ENDPOINT, productoGuardado);
        const nuevoProductoDeLaAPI = res.data;
        
        
        setProductos([...productos, nuevoProductoDeLaAPI]);
      }
    } catch (error) {
      console.error('Error al guardar producto:', error);
     
      if (error.response && error.response.status === 403) {
         alert('No tienes permisos para realizar esta acción (Error 403).');
      } else {
         alert('Error al conectar con la API. Revisa la consola.');
      }
      return; 
    }

    setProductoAEditar(null);
    setIsFormVisible(false);
  };
  
  const handleCancel = () => {
    setProductoAEditar(null);
    setIsFormVisible(false);
  };

  const handleDeleteProduct = async (idProducto) => {
    if (window.confirm('¿Seguro deseas eliminar este producto?')) {
      try {
        
        await axios.delete(`${API_ENDPOINT}/${idProducto}`);
        
        
        setProductos(productos.filter(p => p.id !== idProducto));

      } catch (error) {
        console.error('Error al eliminar:', error);
        if (error.response && error.response.status === 403) {
            alert('No tienes permisos para eliminar productos.');
        } else {
            alert('Error al eliminar el producto.');
        }
      }
    }
  };

 
  const categorias = ['Todas', ...new Set(productosIniciales.map(p => p.categoria))];
  const productosFiltrados = filtroCategoria === 'Todas' ? productos : productos.filter(p => p.categoria === filtroCategoria);

  return (
    isFormVisible ? (
      <div className="form-view-container">
        <h2>{productoAEditar ? `Editando Producto` : 'Agregar Nuevo Producto'}</h2>
        <ProductForm onGuardar={handleGuardar} productoAEditar={productoAEditar} onCancel={handleCancel} />
      </div>
    ) : (
      <>
        <div className="list-header">
          <h2>Lista de Productos</h2>
          <button className="add-btn" onClick={() => { setProductoAEditar(null); setIsFormVisible(true); }}>
            + Agregar Producto
          </button>
        </div>
        <ProductTable productos={productosFiltrados} onEditar={handleEditar} onDeleteProduct={handleDeleteProduct} categorias={categorias} filtroActual={filtroCategoria} onFiltroChange={setFiltroCategoria} />
      </>
    )
  );
}

export default ProductManager;