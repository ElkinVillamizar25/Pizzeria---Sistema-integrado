import type { ItemCarrito, DatosCliente } from '../types/pizzeria';

export interface Pedido {
  id: number;
  fecha: string;
  cliente: DatosCliente;
  items: ItemCarrito[];
  total: number;
  metodoPago: 'Efectivo' | 'Transferencia';
  estado: 'Pendiente' | 'En Preparación' | 'Listo' | 'Entregado';
  fechaCreacion: number;
}

interface ListaPedidosProps {
  pedidos: Pedido[];
  onCambiarEstadoPedido: (idPedido: number, nuevoEstado: Pedido['estado']) => void;
}

export function ListaPedidos({ pedidos, onCambiarEstadoPedido }: ListaPedidosProps) {
  const imprimirComanda = (pedido: Pedido) => {
    const ventana = window.open('', '_blank', 'width=320,height=600');
    if (!ventana) return;

    const filasItems = pedido.items
      .map((item) => {
        const htmlAdiciones =
          item.adiciones && item.adiciones.length > 0
            ? item.adiciones
                .map((ad) => `<div style="padding-left: 12px; font-weight: bold;">+ ADICIÓN: ${ad.nombre.toUpperCase()}</div>`)
                .join('')
            : '';

        return `
          <div style="border-bottom: 1px dashed #000; padding: 6px 0;">
            <div style="font-size: 15px; font-weight: bold;">${item.cantidad}x ${item.producto.nombre}</div>
            ${htmlAdiciones}
          </div>
        `;
      })
      .join('');

    ventana.document.write(`
      <html>
        <body style="font-family: monospace; width: 280px; margin: 0 auto; padding: 10px;">
          <h2 style="text-align: center; margin: 0;">TOSCA PIZZA - COCINA</h2>
          <p style="text-align: center; margin: 4px 0;">Orden #${pedido.id.toString().slice(-4)} | ${pedido.fecha}</p>
          <hr />
          <div><strong>Cliente:</strong> ${pedido.cliente.nombre}</div>
          <div><strong>Entrega:</strong> ${pedido.cliente.direccion}</div>
          <hr />
          ${filasItems}
          <p style="text-align: center; margin-top: 12px;">*** FIN DE COMANDA ***</p>
        </body>
      </html>
    `);
    ventana.document.close();
    ventana.print();
  };

  return (
    <div>
      <h2>👨‍🍳 Comandas en Cocina ({pedidos.length})</h2>

      {pedidos.length === 0 ? (
        <p style={{ color: '#6b7280' }}>No hay pedidos registrados en la jornada.</p>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
          {pedidos.map((pedido) => (
            <div
              key={pedido.id}
              style={{
                border: '2px solid #e5e7eb',
                borderRadius: '8px',
                padding: '16px',
                backgroundColor: '#ffffff',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #e5e7eb', paddingBottom: '8px' }}>
                  <strong>Orden #{pedido.id.toString().slice(-4)}</strong>
                  <span style={{ color: '#6b7280', fontSize: '14px' }}>🕒 {pedido.fecha}</span>
                </div>

                <div style={{ margin: '10px 0', fontSize: '14px' }}>
                  <div>👤 <strong>{pedido.cliente.nombre}</strong></div>
                  <div>📍 {pedido.cliente.direccion}</div>
                  <div>💳 {pedido.metodoPago}</div>
                </div>

                {/* DETALLE DE PREPARACIÓN PARA COCINA */}
                <div style={{ backgroundColor: '#f8fafc', padding: '10px', borderRadius: '6px', marginBottom: '12px' }}>
                  {pedido.items.map((item) => (
                    <div key={item.idUnico} style={{ marginBottom: '8px', borderBottom: '1px dashed #cbd5e1', paddingBottom: '6px' }}>
                      <div style={{ fontWeight: 'bold', fontSize: '15px', color: '#0f172a' }}>
                        {item.cantidad}x {item.producto.nombre}
                      </div>

                      {/* RESALTE DE ADICIONES PARA EL PIZZERO */}
                      {item.adiciones && item.adiciones.length > 0 && (
                        <ul style={{ margin: '4px 0 0 0', paddingLeft: '18px', color: '#c2410c', fontWeight: 'bold', fontSize: '14px' }}>
                          {item.adiciones.map((ad) => (
                            <li key={ad.id}>+ ADICIÓN: {ad.nombre.toUpperCase()}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 'bold' }}>Estado: {pedido.estado}</span>
                  <button
                    type="button"
                    onClick={() => imprimirComanda(pedido)}
                    style={{ backgroundColor: '#334155', color: '#fff', border: 'none', padding: '6px 10px', borderRadius: '4px', cursor: 'pointer' }}
                  >
                    🖨️ Comanda
                  </button>
                </div>

                <div style={{ display: 'flex', gap: '6px' }}>
                  {(['Pendiente', 'En Preparación', 'Listo', 'Entregado'] as Pedido['estado'][]).map((est) => (
                    <button
                      key={est}
                      type="button"
                      onClick={() => onCambiarEstadoPedido(pedido.id, est)}
                      style={{
                        flex: 1,
                        padding: '6px 4px',
                        fontSize: '11px',
                        borderRadius: '4px',
                        border: 'none',
                        cursor: 'pointer',
                        fontWeight: pedido.estado === est ? 'bold' : 'normal',
                        backgroundColor: pedido.estado === est ? '#ea580c' : '#e2e8f0',
                        color: pedido.estado === est ? '#ffffff' : '#334155',
                      }}
                    >
                      {est}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}