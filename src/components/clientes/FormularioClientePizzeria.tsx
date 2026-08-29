import { useState, type SyntheticEvent } from 'react';
import type { ClientePizzeria, CanalPedido } from '../../types/pizzeria';

interface FormularioClientePizzeriaProps {
  onAgregarCliente: (nuevoCliente: ClientePizzeria) => void;
}

export const FormularioClientePizzeria = ({
  onAgregarCliente,
}: FormularioClientePizzeriaProps) => {
  const [nombre, setNombre] = useState('');
  const [telefono, setTelefono] = useState('');
  const [direccion, setDireccion] = useState('');
  const [barrio, setBarrio] = useState('Los Alpes');
  const [canalPreferido, setCanalPreferido] = useState<CanalPedido>('Domicilio');

  const handleSubmit = (e: SyntheticEvent) => {
    e.preventDefault();

    if (!nombre.trim() || !telefono.trim()) {
      alert('⚠️ El nombre y el teléfono son obligatorios.');
      return;
    }

    const nuevoCliente: ClientePizzeria = {
      id: `cli-${Date.now()}`,
      nombre: nombre.trim(),
      telefono: telefono.trim(),
      direccion: direccion.trim(),
      barrio: barrio.trim(),
      canalPreferido,
      totalPedidos: 0,
      esVip: false,
    };

    onAgregarCliente(nuevoCliente);

    // Resetear formulario manteniendo el barrio habitual por defecto
    setNombre('');
    setTelefono('');
    setDireccion('');
    setCanalPreferido('Domicilio');
  };

  return (
    <form onSubmit={handleSubmit} style={estilos.form}>
      <h3 style={estilos.titulo}>👤 Registrar Cliente Frecuente</h3>

      <div style={estilos.grid2Columnas}>
        <div style={estilos.grupoInput}>
          <label style={estilos.label}>Nombre completo *</label>
          <input
            type="text"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Ej: Carlos Mendoza"
            style={estilos.input}
          />
        </div>

        <div style={estilos.grupoInput}>
          <label style={estilos.label}>Teléfono / WhatsApp *</label>
          <input
            type="text"
            value={telefono}
            onChange={(e) => setTelefono(e.target.value)}
            placeholder="Ej: 3001234567"
            style={estilos.input}
          />
        </div>
      </div>

      <div style={estilos.grid2Columnas}>
        <div style={estilos.grupoInput}>
          <label style={estilos.label}>Dirección de Entrega</label>
          <input
            type="text"
            value={direccion}
            onChange={(e) => setDireccion(e.target.value)}
            placeholder="Ej: Cra 25 # 12-34"
            style={estilos.input}
          />
        </div>

        <div style={estilos.grupoInput}>
          <label style={estilos.label}>Barrio</label>
          <input
            type="text"
            value={barrio}
            onChange={(e) => setBarrio(e.target.value)}
            placeholder="Ej: Los Alpes, Centro, San José..."
            style={estilos.input}
          />
        </div>
      </div>

      <div style={estilos.grupoInput}>
        <label style={estilos.label}>Canal Preferido de Atención</label>
        <select
          value={canalPreferido}
          onChange={(e) => setCanalPreferido(e.target.value as CanalPedido)}
          style={estilos.input}
        >
          <option value="Domicilio">🛵 Domicilio</option>
          <option value="Para Llevar">📦 Para Llevar (Takeout)</option>
          <option value="Mesa">🍽️ Consumo en Local (Mesa)</option>
        </select>
      </div>

      <button type="submit" style={estilos.boton}>
        Guardar Cliente en Tosca Pizza
      </button>
    </form>
  );
};

const estilos = {
  form: {
    backgroundColor: '#ffffff',
    padding: '20px',
    borderRadius: '10px',
    border: '1px solid #e2e8f0',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
    marginBottom: '24px',
  },
  titulo: {
    margin: '0 0 16px 0',
    color: '#0f172a',
    fontSize: '18px',
  },
  grid2Columnas: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '12px',
  },
  grupoInput: {
    marginBottom: '12px',
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '4px',
  },
  label: {
    fontSize: '13px',
    fontWeight: 'bold' as const,
    color: '#334155',
  },
  input: {
    padding: '9px 12px',
    borderRadius: '6px',
    border: '1px solid #cbd5e1',
    fontSize: '14px',
    outline: 'none',
  },
  boton: {
    backgroundColor: '#dc2626', // Rojo característico pizzería
    color: '#ffffff',
    border: 'none',
    padding: '12px',
    borderRadius: '6px',
    fontWeight: 'bold' as const,
    cursor: 'pointer',
    width: '100%',
    marginTop: '8px',
    fontSize: '14px',
  },
};