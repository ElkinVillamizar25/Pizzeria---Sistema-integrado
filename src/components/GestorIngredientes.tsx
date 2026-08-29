import { useEffect, useState } from 'react';
import type { Ingrediente } from '../types/recetas';

export const GestorIngredientes = () => {
  const [ingredientes, setIngredientes] = useState<Ingrediente[]>(() => {
    const ingredientesGuardados = localStorage.getItem('ingredientes_tosca');
    if (ingredientesGuardados) {
        try {
            return JSON.parse(ingredientesGuardados);
        } catch {
            return [];
        }
    }

    return [];
  });

  const [ingrediente, setIngrediente] = useState<string>('')
  const [precio, setPrecio] = useState('');
  const [unidad, setUnidad] = useState('Kg');

  useEffect(() => {
    localStorage.setItem('ingredientes_tosca', JSON.stringify(ingredientes));
  }, [ingredientes]);

  // ✍️ AQUÍ ESCRIBIRÁS TU FUNCIÓN agregarIngrediente

    const agregarIngrediente = () => {
    if (!ingrediente.trim() || !precio.trim()) {
        alert('Por favor completa el nombre y el precio del ingrediente');
        return; 
    }

    const nuevoIngrediente: Ingrediente = {
        id: Date.now(),
        nombre: ingrediente,
        precioUnidad: Number(precio),
        unidadMedida: unidad,

    };

    setIngredientes([...ingredientes, nuevoIngrediente]);

    setIngrediente('');
    setPrecio(''); 
  };

  // ✍️ AQUÍ ESCRIBIRÁS TU FUNCIÓN eliminarIngrediente
  const eliminarIngrediente = (idIngrediente: number) => {
    const ingredientesFiltrados = ingredientes.filter((ingrediente) => ingrediente.id !== idIngrediente);

    setIngredientes(ingredientesFiltrados);
  };

  return (
    <div style={{ padding: '20px', maxWidth: '500px', fontFamily: 'sans-serif' }}>
    <h2>🥛 Inventario de Ingredientes</h2>

    {/* Formulario de Entrada */}
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
      <input
        type="text"
        placeholder="Nombre (ej: Harina)"
        value={ingrediente}
        onChange={(e) => setIngrediente(e.target.value)}
        style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
      />

      <div style={{ display: 'flex', gap: '8px' }}>
        <input
          type="number"
          placeholder="Precio por Unidad ($)"
          value={precio}
          onChange={(e) => setPrecio(e.target.value)}
          style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ccc', flex: 1 }}
        />

        <select
          value={unidad}
          onChange={(e) => setUnidad(e.target.value)}
          style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
        >
          <option value="Kg">Kg</option>
          <option value="Litro">Litro</option>
          <option value="Unidad">Unidad</option>
          <option value="Gramos">Gramos</option>
        </select>
      </div>

      <button
        onClick={agregarIngrediente}
        style={{
          padding: '10px',
          backgroundColor: '#16a34a',
          color: '#fff',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer',
          fontWeight: 'bold',
        }}
      >
        + Guardar Ingrediente
      </button>
    </div>

    {/* Lista de Ingredientes Registrados */}
    <h3>Lista de Insumos ({ingredientes.length})</h3>
    {ingredientes.length === 0 ? (
      <p style={{ color: '#666' }}>No hay ingredientes en el inventario.</p>
    ) : (
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {ingredientes.map((item) => (
          <li
            key={item.id}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '10px',
              borderBottom: '1px solid #eee',
            }}
          >
            <span>
              <strong>{item.nombre}</strong> - ${item.precioUnidad.toLocaleString()} / {item.unidadMedida}
            </span>
            <button
              onClick={() => eliminarIngrediente(item.id)}
              style={{
                backgroundColor: '#dc2626',
                color: '#fff',
                border: 'none',
                padding: '4px 8px',
                borderRadius: '4px',
                cursor: 'pointer',
              }}
            >
              🗑️
            </button>
          </li>
        ))}
      </ul>
    )}
  </div>
  );
};