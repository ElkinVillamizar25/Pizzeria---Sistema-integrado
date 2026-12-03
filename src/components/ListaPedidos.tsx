import type { ItemCarrito, DatosCliente, CanalPedido } from '../types/pizzeria';

export interface Pedido {
  id: number;
  fecha: string;
  cliente: DatosCliente;
  items: ItemCarrito[];
  total: number;
  tipoEntrega?: CanalPedido;
  costoDomicilio?: number;
  metodoPago: 'Efectivo' | 'Transferencia';
  estado: 'Pendiente' | 'En Preparación' | 'Listo' | 'Entregado';
  fechaCreacion: number;
}

interface ListaPedidosProps {
  pedidos: Pedido[];
  onCambiarEstadoPedido: (idPedido: number, nuevoEstado: Pedido['estado']) => void;
}

const obtenerSubtotalReal = (item: ItemCarrito): number => {
  const precioBase = Number(item.producto?.precio || 0);
  const sumaAdiciones = (item.adiciones || []).reduce(
    (acc, ad) => acc + Number(ad.precio || 0),
    0
  );
  const cantidad = Number(item.cantidad || 1);
  return (precioBase + sumaAdiciones) * cantidad;
};

export function ListaPedidos({ pedidos, onCambiarEstadoPedido }: ListaPedidosProps) {
  // Función para imprimir la comanda en tirilla
  const imprimirComanda = (pedido: Pedido) => {
    const ventana = window.open('', '_blank', 'width=340,height=750');
    if (!ventana) {
      alert('⚠️ Permite las ventanas emergentes en tu navegador para imprimir la comanda.');
      return;
    }

    const subtotalPizzeria = pedido.items.reduce((acc, item) => acc + obtenerSubtotalReal(item), 0);
    const entrega = pedido.tipoEntrega || pedido.cliente.tipoEntrega || 'Domicilio';
    const domicilio =
      entrega === 'Domicilio'
        ? Number(pedido.costoDomicilio ?? pedido.cliente.costoDomicilio ?? 0)
        : 0;
    const totalConDomicilio = subtotalPizzeria + domicilio;

    const filasItems = pedido.items
      .map((item) => {
        const subtotalLinea = obtenerSubtotalReal(item);
        const htmlAdiciones =
          item.adiciones && item.adiciones.length > 0
            ? item.adiciones
                .map(
                  (ad) => `
                  <div style="display: flex; justify-content: space-between; padding-left: 10px; font-size: 13px;">
                    <span>+ ADICIÓN: ${ad.nombre.toUpperCase()}</span>
                    <span>+$${(Number(ad.precio) * Number(item.cantidad)).toLocaleString()}</span>
                  </div>`
                )
                .join('')
            : '';

        return `
          <div style="border-bottom: 1px dashed #000; padding: 6px 0;">
            <div style="display: flex; justify-content: space-between; font-size: 14px; font-weight: bold;">
              <span>${item.cantidad}x ${item.producto.nombre}</span>
              <span>$${(Number(item.producto.precio) * Number(item.cantidad)).toLocaleString()}</span>
            </div>
            ${htmlAdiciones}
            <div style="text-align: right; font-size: 12px; margin-top: 3px;">
              Subtotal: <strong>$${subtotalLinea.toLocaleString()}</strong>
            </div>
          </div>
        `;
      })
      .join('');

    ventana.document.write(`
      <html>
        <body style="font-family: monospace; width: 290px; margin: 0 auto; padding: 10px; color: #000;">
          <h2 style="text-align: center; margin: 0;">TOSCA PIZZA</h2>
          <p style="text-align: center; margin: 4px 0;">Orden #${pedido.id.toString().slice(-4)} | ${pedido.fecha}</p>
          <div style="text-align: center; font-weight: bold; border: 1px solid #000; padding: 4px; margin: 6px 0;">
            ${entrega.toUpperCase()}
          </div>
          <div><strong>Cliente:</strong> ${pedido.cliente.nombre}</div>
          <div><strong>Celular:</strong> ${pedido.cliente.telefono}</div>
          ${entrega === 'Domicilio' ? `<div><strong>Dirección:</strong> ${pedido.cliente.direccion}</div>` : ''}
          <div><strong>Método Pago:</strong> ${pedido.metodoPago.toUpperCase()}</div>
          <hr />
          ${filasItems}
          <div style="margin-top: 8px; font-size: 13px; border-bottom: 1px dashed #000; padding-bottom: 6px;">
            <div style="display: flex; justify-content: space-between;">
              <span>Subtotal Productos:</span>
              <span>$${subtotalPizzeria.toLocaleString()}</span>
            </div>
            ${
              entrega === 'Domicilio'
                ? `<div style="display: flex; justify-content: space-between;">
                    <span>Servicio Domicilio:</span>
                    <span>$${domicilio.toLocaleString()}</span>
                  </div>`
                : ''
            }
          </div>
          <div style="margin-top: 8px; padding: 8px 0; border-top: 2px solid #000; border-bottom: 2px solid #000;">
            <div style="display: flex; justify-content: space-between; font-size: 14px; font-weight: bold;">
              <span>SUBTOTAL (Solo Pedido):</span>
              <span>$${subtotalPizzeria.toLocaleString()}</span>
            </div>
            ${
              entrega === 'Domicilio'
                ? `<div style="display: flex; justify-content: space-between; font-size: 15px; font-weight: bold; margin-top: 4px; color: #000;">
                    <span>TOTAL CON DOMICILIO:</span>
                    <span>$${totalConDomicilio.toLocaleString()}</span>
                  </div>`
                : ''
            }
          </div>
          <p style="text-align: center; margin-top: 10px; font-size: 11px;">El cliente decide si paga el domicilio junto con el pedido o por aparte.</p>
          <script>
            window.onload = function() { window.print(); };
          </script>
        </body>
      </html>
    `);
    ventana.document.close();
  };

  // Función para compartir el pedido por WhatsApp con el domiciliario o cliente
  const compartirPorWhatsApp = (pedido: Pedido) => {
    const subtotalPizzeria = pedido.items.reduce((acc, item) => acc + obtenerSubtotalReal(item), 0);
    const entrega = pedido.tipoEntrega || pedido.cliente.tipoEntrega || 'Domicilio';
    const domicilio =
      entrega === 'Domicilio'
        ? Number(pedido.costoDomicilio ?? pedido.cliente.costoDomicilio ?? 0)
        : 0;
    const totalConDomicilio = subtotalPizzeria + domicilio;

    let textoItems = pedido.items
      .map((item) => {
        let detalle = `▪️ ${item.cantidad}x ${item.producto.nombre} ($${(
          Number(item.producto.precio) * Number(item.cantidad)
        ).toLocaleString()})`;
        if (item.adiciones && item.adiciones.length > 0) {
          const adicionesStr = item.adiciones
            .map((ad) => `\n   └ + ${ad.nombre} (+$${Number(ad.precio).toLocaleString()})`)
            .join('');
          detalle += adicionesStr;
        }
        return detalle;
      })
      .join('\n');

    const mensaje = 
`🍕 *TOSCA PIZZA - ORDEN #${pedido.id.toString().slice(-4)}* 🍕
🕒 Hora: ${pedido.fecha}
📦 Modalidad: *${entrega.toUpperCase()}*

👤 *Cliente:* ${pedido.cliente.nombre}
📞 *Celular:* ${pedido.cliente.telefono}
${entrega === 'Domicilio' ? `📍 *Dirección:* ${pedido.cliente.direccion}` : ''}
💳 *Pago:* ${pedido.metodoPago.toUpperCase()}

📜 *Detalle del Pedido:*
${textoItems}

--------------------------
💵 Subtotal Productos: *$${subtotalPizzeria.toLocaleString()}*
${entrega === 'Domicilio' ? `🛵 Servicio Domicilio: *+$${domicilio.toLocaleString()}*` : ''}
💰 *TOTAL A COBRAR:* *$${totalConDomicilio.toLocaleString()}*
--------------------------
¡Gracias por preferir Tosca Pizza! 🔥`;

    // Codifica el mensaje para la URL de WhatsApp
    const urlWhatsApp = `https://api.whatsapp.com/send?text=${encodeURIComponent(mensaje)}`;
    window.open(urlWhatsApp, '_blank');
  };

  return (
    <div>
      <h2>👨‍🍳 Comandas en Cocina y Despacho ({pedidos.length})</h2>

      {pedidos.length === 0 ? (
        <p style={{ color: '#6b7280' }}>No hay pedidos registrados en la jornada.</p>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
          {pedidos.map((pedido) => {
            const subtotalPizzeria = pedido.items.reduce(
              (acc, item) => acc + obtenerSubtotalReal(item),
              0
            );
            const entrega = pedido.tipoEntrega || pedido.cliente.tipoEntrega || 'Domicilio';
            const domicilio =
              entrega === 'Domicilio'
                ? Number(pedido.costoDomicilio ?? pedido.cliente.costoDomicilio ?? 0)
                : 0;
            const totalConDomicilio = subtotalPizzeria + domicilio;

            return (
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
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e5e7eb', paddingBottom: '8px' }}>
                    <strong>Orden #{pedido.id.toString().slice(-4)}</strong>
                    <span
                      style={{
                        padding: '3px 8px',
                        borderRadius: '12px',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        backgroundColor: entrega === 'Domicilio' ? '#ffedd5' : '#dbeafe',
                        color: entrega === 'Domicilio' ? '#9a3412' : '#1e40af',
                      }}
                    >
                      {entrega === 'Domicilio' ? '🛵 Domicilio' : '🛍️ Recoger'}
                    </span>
                    <span style={{ color: '#6b7280', fontSize: '13px' }}>🕒 {pedido.fecha}</span>
                  </div>

                  <div style={{ margin: '10px 0', fontSize: '14px' }}>
                    <div>👤 <strong>{pedido.cliente.nombre}</strong></div>
                    <div>📞 <strong>{pedido.cliente.telefono}</strong></div>
                    {entrega === 'Domicilio' && <div>📍 {pedido.cliente.direccion}</div>}
                    <div>💳 Pago: <strong>{pedido.metodoPago}</strong></div>
                  </div>

                  <div style={{ backgroundColor: '#f8fafc', padding: '10px', borderRadius: '6px', marginBottom: '12px' }}>
                    {pedido.items.map((item) => {
                      const subtotalItem = obtenerSubtotalReal(item);
                      return (
                        <div key={item.idUnico} style={{ marginBottom: '10px', borderBottom: '1px dashed #cbd5e1', paddingBottom: '8px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '15px', color: '#0f172a' }}>
                            <span>{item.cantidad}x {item.producto.nombre}</span>
                            <span>${(Number(item.producto.precio) * Number(item.cantidad)).toLocaleString()}</span>
                          </div>

                          {item.adiciones && item.adiciones.length > 0 && (
                            <ul style={{ margin: '4px 0 0 0', paddingLeft: '14px', color: '#c2410c', fontWeight: 'bold', fontSize: '13px', listStyle: 'none' }}>
                              {item.adiciones.map((ad) => (
                                <li key={ad.id} style={{ display: 'flex', justifyContent: 'space-between' }}>
                                  <span>+ ADICIÓN: {ad.nombre.toUpperCase()}</span>
                                  <span>+${(Number(ad.precio) * Number(item.cantidad)).toLocaleString()}</span>
                                </li>
                              ))}
                            </ul>
                          )}

                          <div style={{ textAlign: 'right', fontSize: '13px', color: '#475569', marginTop: '4px' }}>
                            Subtotal: <strong>${subtotalItem.toLocaleString()}</strong>
                          </div>
                        </div>
                      );
                    })}

                    <div style={{ fontSize: '13px', color: '#475569', paddingTop: '4px', borderTop: '1px dashed #cbd5e1' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span>Subtotal Productos:</span>
                        <strong>${subtotalPizzeria.toLocaleString()}</strong>
                      </div>
                      {entrega === 'Domicilio' && (
                        <div style={{ display: 'flex', justifyContent: 'space-between', color: '#c2410c' }}>
                          <span>Servicio Domicilio:</span>
                          <strong>+${domicilio.toLocaleString()}</strong>
                        </div>
                      )}
                    </div>

                    <div
                      style={{
                        paddingTop: '8px',
                        marginTop: '6px',
                        borderTop: '2px solid #cbd5e1',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', fontWeight: 'bold', color: '#334155' }}>
                        <span>Subtotal (Pedido):</span>
                        <span>${subtotalPizzeria.toLocaleString()}</span>
                      </div>
                      {entrega === 'Domicilio' && (
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '16px', fontWeight: 'bold', color: '#16a34a', marginTop: '4px' }}>
                          <span>Total con Domicilio:</span>
                          <span>${totalConDomicilio.toLocaleString()}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button
                      type="button"
                      onClick={() => imprimirComanda(pedido)}
                      style={{ flex: 1, backgroundColor: '#334155', color: '#fff', border: 'none', padding: '8px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px' }}
                    >
                      🖨️ Imprimir
                    </button>
                    <button
                      type="button"
                      onClick={() => compartirPorWhatsApp(pedido)}
                      style={{ flex: 1, backgroundColor: '#16a34a', color: '#fff', border: 'none', padding: '8px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px' }}
                    >
                      💬 WhatsApp
                    </button>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px' }}>
                    <span style={{ fontWeight: 'bold', fontSize: '13px' }}>Estado: {pedido.estado}</span>
                  </div>

                  <div style={{ display: 'flex', gap: '6px' }}>
                    {(['Pendiente', 'En Preparación', 'Listo', 'Entregado'] as Pedido['estado'][]).map((est) => (
                      <button
                        key={est}
                        type="button"
                        onClick={() => onCambiarEstadoPedido(pedido.id, est)}
                        style={{
                          flex: 1,
                          padding: '6px 2px',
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
            );
          })}
        </div>
      )}
    </div>
  );
}