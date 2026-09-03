import { useState, useEffect, useMemo } from 'react';
import type { DatosCliente, ItemCarrito, MetodoPago } from '../types/pizzeria';

export interface Pedido {
  id: number;
  fecha: string;
  cliente: DatosCliente;
  items: ItemCarrito[];
  total: number;
  metodoPago: 'Efectivo' | 'Transferencia';
  estado: 'Pendiente' | 'En preparación' | 'Entregado' | 'Cancelado';
  fechaCreacion: number; // Date.now() en milisegundos
  fechaEntrega?: number; // Guardará el Date.now() cuando cambie a entregado
  MetodoPago?: MetodoPago;
}

interface ListaPedidosProps {
  pedidos: Pedido[];
  onCambiarEstadoPedido?: (idPedido: number, nuevoEstado: Pedido['estado']) => void;
}

// Subcomponente independiente para renderizar y actualizar el cronómetro cada segundo
const TemporizadorPedido = ({
  fechaCreacion,
  fechaEntrega,
  estado,
}: {
  fechaCreacion: number;
  fechaEntrega?: number;
  estado: Pedido['estado'];
}) => {
  // Manejo de contingencia si el pedido no tenía fechaCreacion (pedidos guardados antes del cambio)
  const inicio = fechaCreacion || Date.now();

  const [milisegundos, setMilisegundos] = useState<number>(() => {
    return (fechaEntrega || Date.now()) - inicio;
  });

  useEffect(() => {
    // Si el pedido ya fue entregado, congelamos el tiempo transcurrido final
    if (estado === 'Entregado') {
      if (fechaEntrega) {
        setMilisegundos(fechaEntrega - inicio);
      }
      return;
    }

    // Si está Pendiente o En preparación, actualizamos el tiempo transcurrido cada segundo
    const intervalo = setInterval(() => {
      setMilisegundos(Date.now() - inicio);
    }, 1000);

    return () => clearInterval(intervalo);
  }, [inicio, fechaEntrega, estado]);

  // Convierte milisegundos a formato MM:SS
  const formatearTiempo = (ms: number) => {
    const totalSegundos = Math.floor(Math.max(0, ms) / 1000);
    const minutos = Math.floor(totalSegundos / 60);
    const segundos = totalSegundos % 60;

    const minStr = minutos < 10 ? `0${minutos}` : `${minutos}`;
    const segStr = segundos < 10 ? `0${segundos}` : `${segundos}`;

    return `${minStr}:${segStr}`;
  };

  // Alerta de colores según los minutos transcurridos
  const minutosTranscurridos = Math.floor(milisegundos / 1000 / 60);
  let colorBadge = '#16a34a'; // Verde (<15 min)

  if (estado !== 'Entregado') {
    if (minutosTranscurridos >= 25) {
      colorBadge = '#dc2626'; // Rojo (>=25 min)
    } else if (minutosTranscurridos >= 15) {
      colorBadge = '#d97706'; // Naranja (15-24 min)
    }
  } else {
    colorBadge = '#64748b'; // Gris cuando ya fue entregado
  };

  

  return (
    <span
      style={{
        backgroundColor: colorBadge,
        color: '#fff',
        padding: '3px 8px',
        borderRadius: '12px',
        fontWeight: 'bold',
        fontSize: '12px',
        fontFamily: 'monospace',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '4px',
        marginLeft: '8px',
      }}
    >
      ⏱️ {formatearTiempo(milisegundos)}
    </span>
  );
};

export const ListaPedidos = ({ pedidos, onCambiarEstadoPedido }: ListaPedidosProps) => {
  if (pedidos.length === 0) {
    return (
      <div style={{ padding: '20px', textAlign: 'center', color: '#666' }}>
        <p>📦 Aún no hay pedidos registrados.</p>
      </div>
    );
  }

  // Manejador para interceptar el cambio de estado y registrar fechaEntrega automáticamente
  const cambiarEstado = (idPedido: number, nuevoEstado: Pedido['estado']) => {
    if (!onCambiarEstadoPedido) return;
    onCambiarEstadoPedido(idPedido, nuevoEstado);
  };

  const totalVentas = pedidos.reduce((ventas, pedido) => ventas + pedido.total, 0);
   
  const totalEfectivo = useMemo(() => {
    return pedidos
    .filter((pedido) => pedido.metodoPago === 'Efectivo')
    .reduce((efectivo, pedido) => efectivo + pedido.total, 0)
   },[pedidos]);

  const totalTransferencias = useMemo(() => {
    return pedidos
    .filter((pedido) => pedido.metodoPago === 'Transferencia')
    .reduce((acc, pedido) => acc + pedido.total, 0)
   },[pedidos]);

  return (
    <div style={{ padding: '20px' }}>
      <h2>📜 Todos los Pedidos ({pedidos.length})</h2>

      <div style={{ display: 'grid', gap: '16px' }}>
        {pedidos.map((pedido) => (
          <div key={pedido.id} style={estilos.tarjeta}>
            {/* Cabecera del Pedido */}
            <div style={estilos.cabecera}>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <strong>Pedido #{pedido.id}</strong>
                <span style={{ fontSize: '12px', color: '#666', marginLeft: '10px' }}>
                  {pedido.fecha}
                </span>

                {/* Temporizador Integrado */}
                <TemporizadorPedido
                  fechaCreacion={pedido.fechaCreacion}
                  fechaEntrega={pedido.fechaEntrega}
                  estado={pedido.estado}
                />
              </div>

              <span style={estilos.badge(pedido.estado)}>{pedido.estado}</span>
            </div>

            {/* Datos del Cliente */}
            <div style={estilos.seccionCliente}>
              <p style={{ margin: '2px 0' }}>👤 <strong>{pedido.cliente.nombre}</strong></p>
              <p style={{ margin: '2px 0', fontSize: '14px', color: '#555' }}>
                📍 {pedido.cliente.direccion} | 💳 {pedido.cliente.metodoPago}
              </p>
            </div>

            {/* Detalle de Ítems del Pedido */}
            <ul style={estilos.listaItems}>
              {pedido.items.map((item) => (
                <li key={item.producto.id}>
                  {item.cantidad}x {item.producto.nombre} - ${ (item.producto.precio * item.cantidad).toLocaleString() }
                </li>
              ))}
            </ul>

            {/* Pie de la Tarjeta: Total y Acciones */}
            <div style={estilos.pie}>
              <strong>Total: ${pedido.total.toLocaleString()}</strong>

              {onCambiarEstadoPedido && (
                <select
                  value={pedido.estado}
                  onChange={(e) => cambiarEstado(pedido.id, e.target.value as Pedido['estado'])}
                  style={estilos.select}
                >
                  <option value="Pendiente">Pendiente</option>
                  <option value="En preparación">En preparación</option>
                  <option value="Entregado">Entregado</option>
                  <option value="Cancelado">Cancelado</option>
                </select>
              )}
            </div>
           
          </div>
        ))}
      </div>
      <div  style={estilos.pie}>
        <h2>Arqueo Caja</h2>
              <strong>Total Jornada: ${totalVentas.toLocaleString()}</strong>
              <strong>Total Efectivo: ${totalEfectivo.toLocaleString()}</strong>
              <strong>Total Transferencias: ${totalTransferencias.toLocaleString()}</strong>
            </div>
    </div>
    
  );
};

// Estilos inline
const estilos = {
  tarjeta: {
    border: '1px solid #e0e0e0',
    borderRadius: '8px',
    padding: '16px',
    backgroundColor: '#fff',
    boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
  },
  cabecera: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottom: '1px solid #eee',
    paddingBottom: '8px',
    marginBottom: '10px',
  },
  badge: (estado: string) => ({
    padding: '4px 8px',
    borderRadius: '12px',
    fontSize: '12px',
    fontWeight: 'bold' as const,
    backgroundColor: estado === 'Entregado' ? '#d4edda' : estado === 'En preparación' ? '#fff3cd' : '#f8d7da',
    color: estado === 'Entregado' ? '#155724' : estado === 'En preparación' ? '#856404' : '#721c24',
  }),
  seccionCliente: {
    marginBottom: '10px',
    backgroundColor: '#f9f9f9',
    padding: '8px',
    borderRadius: '4px',
  },
  listaItems: {
    margin: '10px 0',
    paddingLeft: '20px',
    fontSize: '14px',
  },
  pie: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTop: '1px solid #eee',
    paddingTop: '10px',
    marginTop: '10px',
  },
  select: {
    padding: '6px',
    borderRadius: '4px',
    border: '1px solid #ccc',
  },
};