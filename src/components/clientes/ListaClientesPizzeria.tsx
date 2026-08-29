import { useState } from 'react';
import type { ClientePizzeria } from '../../types/pizzeria';

interface ListaClientesPizzeriaProps {
  clientes: ClientePizzeria[];
  onEliminarCliente: (id: string) => void;
  onIncrementarPedido: (id: string) => void;
}

export const ListaClientesPizzeria = ({
  clientes,
  onEliminarCliente,
  onIncrementarPedido,
}: ListaClientesPizzeriaProps) => {
  // Estado Local de UI: Búsqueda rápida por teléfono o nombre
  const [busqueda, setBusqueda] = useState('');

  // Filtrado reactivo en tiempo real
  const clientesFiltrados = clientes.filter((cliente) => {
    const termino = busqueda.toLowerCase().trim();
    return (
      cliente.nombre.toLowerCase().includes(termino) ||
      cliente.telefono.includes(termino) ||
      cliente.barrio.toLowerCase().includes(termino)
    );
  });

  if (clientes.length === 0) {
    return (
      <div style={estilos.vacio}>
        <p>📭 No hay clientes registrados en la pizzería.</p>
      </div>
    );
  }

  return (
    <div style={estilos.contenedor}>
      {/* Barra de Búsqueda Rápida (Filtro Local) */}
      <div style={estilos.contenedorBusqueda}>
        <input
          type="text"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="🔍 Buscar cliente por nombre, teléfono o barrio..."
          style={estilos.inputBusqueda}
        />
        {busqueda && (
          <button
            onClick={() => setBusqueda('')}
            style={estilos.btnLimpiarBusqueda}
          >
            Limpiar
          </button>
        )}
      </div>

      {clientesFiltrados.length === 0 ? (
        <div style={estilos.vacio}>
          <p>🔎 No se encontraron clientes que coincidan con "{busqueda}".</p>
        </div>
      ) : (
        <div style={estilos.grid}>
          {clientesFiltrados.map((cliente) => {
            // Un cliente es VIP si tiene 5 o más pedidos acumulados
            const esVip = cliente.totalPedidos >= 5 || cliente.esVip;

            return (
              <div key={cliente.id} style={estilos.tarjeta}>
                <div style={estilos.infoCliente}>
                  <div style={estilos.encabezadoTarjeta}>
                    <h4 style={estilos.nombreCliente}>
                      👤 {cliente.nombre}
                    </h4>
                    {esVip && <span style={estilos.badgeVip}>⭐ VIP</span>}
                  </div>

                  <p style={estilos.detalle}>
                    📞 <strong>{cliente.telefono}</strong>
                  </p>
                  <p style={estilos.detalle}>
                    📍 {cliente.direccion || 'Sin dirección'} - <em>Barrio {cliente.barrio}</em>
                  </p>
                  <p style={estilos.detalle}>
                    🛵 Canal habitual: <strong>{cliente.canalPreferido}</strong>
                  </p>
                  
                  <div style={estilos.pedidosContador}>
                    🍕 Pedidos completados: <strong>{cliente.totalPedidos}</strong>
                  </div>
                </div>

                <div style={estilos.acciones}>
                  <button
                    onClick={() => onIncrementarPedido(cliente.id)}
                    title="Registrar nuevo pedido completado"
                    style={estilos.btnIncrementar}
                  >
                    +1 Pedido
                  </button>
                  <button
                    onClick={() => onEliminarCliente(cliente.id)}
                    title="Eliminar cliente"
                    style={estilos.btnEliminar}
                  >
                    🗑️
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

const estilos = {
  contenedor: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '16px',
  },
  contenedorBusqueda: {
    display: 'flex',
    gap: '8px',
  },
  inputBusqueda: {
    flex: 1,
    padding: '10px 14px',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    fontSize: '14px',
    outline: 'none',
    boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
  },
  btnLimpiarBusqueda: {
    backgroundColor: '#e2e8f0',
    color: '#475569',
    border: 'none',
    padding: '0 12px',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '13px',
    fontWeight: 'bold' as const,
  },
  vacio: {
    textAlign: 'center' as const,
    color: '#64748b',
    padding: '24px',
    backgroundColor: '#ffffff',
    borderRadius: '8px',
    border: '1px border #e2e8f0',
  },
  grid: {
    display: 'grid',
    gap: '12px',
  },
  tarjeta: {
    backgroundColor: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: '8px',
    padding: '16px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
  },
  infoCliente: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '4px',
  },
  encabezadoTarjeta: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  nombreCliente: {
    margin: 0,
    fontSize: '16px',
    color: '#0f172a',
  },
  badgeVip: {
    backgroundColor: '#fef08a',
    color: '#854d0e',
    padding: '2px 8px',
    borderRadius: '12px',
    fontSize: '11px',
    fontWeight: 'bold' as const,
    border: '1px solid #fde047',
  },
  detalle: {
    margin: 0,
    fontSize: '13px',
    color: '#475569',
  },
  pedidosContador: {
    marginTop: '6px',
    fontSize: '13px',
    color: '#dc2626',
    fontWeight: '500' as const,
  },
  acciones: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '8px',
  },
  btnIncrementar: {
    backgroundColor: '#16a34a',
    color: '#ffffff',
    border: 'none',
    padding: '8px 12px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: 'bold' as const,
    fontSize: '12px',
  },
  btnEliminar: {
    backgroundColor: '#ef4444',
    color: '#ffffff',
    border: 'none',
    padding: '6px 10px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '12px',
  },
};