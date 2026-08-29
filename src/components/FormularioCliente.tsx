import { useState, type SyntheticEvent, type ChangeEvent } from 'react';

// 1. Interfaz para la estructura del cliente
export interface DatosCliente {
  nombre: string;
  direccion: string;
  metodoPago: string;
}

interface FormularioClienteProps {
  onGuardarCliente: (datos: DatosCliente) => void;
}

export const FormularioCliente = ({ onGuardarCliente }: FormularioClienteProps) => {
  // Estado inicial como objeto
  const [cliente, setCliente] = useState<DatosCliente>({
    nombre: '',
    direccion: '',
    metodoPago: 'Efectivo',
  });

  // Manejador único para inputs usando propiedades dinámicas [e.target.name]
  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setCliente({
      ...cliente,
      [name]: value,
    });
  };

  const handleSubmit = (e: SyntheticEvent) => {
    e.preventDefault();
    if (!cliente.nombre.trim() || !cliente.direccion.trim()) {
      alert('Por favor completa los campos de nombre y dirección.');
      return;
    }
    onGuardarCliente(cliente);
  };
  
  return (
    <form onSubmit={handleSubmit} style={estilos.formulario}>
      <h3>Datos para el Envío</h3>
      
      <div style={estilos.campo}>
        <label>Nombre:</label>
        <input
          type="text"
          name="nombre"
          value={cliente.nombre}
          onChange={handleChange}
          placeholder="Ej. Elkin Pérez"
          style={estilos.input}
        />
      </div>

      <div style={estilos.campo}>
        <label>Dirección:</label>
        <input
          type="text"
          name="direccion"
          value={cliente.direccion}
          onChange={handleChange}
          placeholder="Ej. Barrio Los Alpes"
          style={estilos.input}
        />
      </div>

      <div style={estilos.campo}>
        <label>Método de Pago:</label>
        <select
          name="metodoPago"
          value={cliente.metodoPago}
          onChange={handleChange}
          style={estilos.input}
        >
          <option value="Efectivo">Efectivo</option>
          <option value="Nequi/Daviplata">Nequi / Daviplata</option>

        </select>
      </div>

      <button type="submit" style={estilos.boton}>Confirmar Datos</button>
    </form>
  );
};

const estilos = {
  formulario: {
    backgroundColor: '#fff3e0',
    padding: '16px',
    borderRadius: '8px',
    marginBottom: '20px',
  },
  campo: {
    marginBottom: '10px',
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '4px',
  },
  input: {
    padding: '8px',
    borderRadius: '4px',
    border: '1px solid #ccc',
  },
  boton: {
    backgroundColor: '#e65100',
    color: '#fff',
    border: 'none',
    padding: '10px',
    borderRadius: '4px',
    cursor: 'pointer',
    width: '100%',
    fontWeight: 'bold' as const,
  },
};