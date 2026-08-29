import { useState } from 'react';

// 1. Interfaz de Props con TypeScript
interface TarjetaProductoProps {
  nombre: string;
  precio: number;
  categoria: string;
}

export const TarjetaProducto = ({ nombre, precio, categoria }: TarjetaProductoProps) => {
  // 2. Estado tipado explícitamente con TypeScript
  const [cantidad, setCantidad] = useState<number>(0);

  const incrementar = () => setCantidad(cantidad + 1);
  const decrementar = () => {
    if (cantidad > 0) setCantidad(cantidad - 1);
  };

  return (
    <div style={estilos.tarjeta}>
      <span style={estilos.badge}>{categoria}</span>
      <h3>{nombre}</h3>
      <p style={estilos.precio}>Precio: ${precio.toLocaleString()}</p>

      <div style={estilos.controles}>
        <button onClick={decrementar} style={estilos.boton}>-</button>
        <span style={estilos.cantidad}>{cantidad}</span>
        <button onClick={incrementar} style={estilos.boton}>+</button>
      </div>

      {cantidad > 0 && (
        <p style={estilos.subtotal}>Subtotal: ${(precio * cantidad).toLocaleString()}</p>
      )}
    </div>
  );
};

// Estilos rápidos en línea (Objeto JS)
const estilos = {
  tarjeta: {
    border: '1px solid #ccc',
    borderRadius: '8px',
    padding: '16px',
    margin: '10px 0',
    backgroundColor: '#f9f9f9',
    maxWidth: '300px',
  },
  badge: {
    backgroundColor: '#0070f3',
    color: '#fff',
    padding: '2px 8px',
    borderRadius: '4px',
    fontSize: '12px',
  },
  precio: {
    fontWeight: 'bold' as const,
  },
  controles: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  boton: {
    padding: '5px 12px',
    cursor: 'pointer',
  },
  cantidad: {
    fontSize: '18px',
    fontWeight: 'bold' as const,
  },
  subtotal: {
    color: '#2e7d32',
    fontWeight: 'bold' as const,
  },
};