import { useState, type SyntheticEvent } from 'react';
import type { DatosCliente, MetodoPago } from '../types/pizzeria';

interface FormularioClienteProps {
  onGuardarCliente: (datos: DatosCliente) => void;
}

export function FormularioCliente({ onGuardarCliente }: FormularioClienteProps) {
  const [nombre, setNombre] = useState('');
  const [telefono, setTelefono] = useState('');
  const [direccion, setDireccion] = useState('');
  const [metodoPago, setMetodoPago] = useState<MetodoPago>('Efectivo');

  const handleSubmit = (e: SyntheticEvent) => {
    e.preventDefault();
    if (!nombre.trim() || !telefono.trim() || !direccion.trim()) {
      alert('⚠️ Por favor completa el nombre, el celular y la dirección.');
      return;
    }

    onGuardarCliente({
      nombre: nombre.trim(),
      telefono: telefono.trim(),
      direccion: direccion.trim(),
      metodoPago,
    });
  };

  return (
    <div style={estilos.contenedor}>
      <h3 style={{ marginTop: 0, color: '#1f2937' }}>👤 Datos del Cliente y Facturación</h3>
      <form onSubmit={handleSubmit} style={estilos.form}>
        <div style={estilos.grid}>
          <div style={estilos.grupo}>
            <label style={estilos.label}>Nombre del Cliente *</label>
            <input
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej: Carlos Pérez"
              style={estilos.input}
              required
            />
          </div>

          <div style={estilos.grupo}>
            <label style={estilos.label}>Número de Celular *</label>
            <input
              type="tel"
              value={telefono}
              onChange={(e) => setTelefono(e.target.value)}
              placeholder="Ej: 3001234567"
              style={estilos.input}
              required
            />
          </div>

          <div style={estilos.grupo}>
            <label style={estilos.label}>Dirección de Entrega *</label>
            <input
              type="text"
              value={direccion}
              onChange={(e) => setDireccion(e.target.value)}
              placeholder="Ej: Calle 20 # 18-30"
              style={estilos.input}
              required
            />
          </div>

          <div style={estilos.grupo}>
            <label style={estilos.label}>Método de Pago *</label>
            <select
              value={metodoPago}
              onChange={(e) => setMetodoPago(e.target.value as MetodoPago)}
              style={estilos.input}
            >
              <option value="Efectivo">💵 Efectivo</option>
              <option value="Transferencia">📲 Transferencia</option>
            </select>
          </div>
        </div>

        <button type="submit" style={estilos.boton}>
          Guardar Datos y Seleccionar Productos
        </button>
      </form>
    </div>
  );
}

const estilos = {
  contenedor: {
    backgroundColor: '#ffffff',
    border: '1px solid #e5e7eb',
    borderRadius: '8px',
    padding: '20px',
    marginBottom: '20px',
  },
  form: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '15px',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '12px',
  },
  grupo: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '5px',
  },
  label: {
    fontSize: '13px',
    fontWeight: 'bold' as const,
    color: '#4b5563',
  },
  input: {
    padding: '10px',
    borderRadius: '6px',
    border: '1px solid #d1d5db',
    fontSize: '14px',
  },
  boton: {
    backgroundColor: '#2563eb',
    color: '#ffffff',
    border: 'none',
    padding: '12px',
    borderRadius: '6px',
    fontWeight: 'bold' as const,
    cursor: 'pointer',
    fontSize: '15px',
  },
};