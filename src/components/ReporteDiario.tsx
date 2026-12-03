import { useState, useEffect } from 'react';
import type { Pedido } from './ListaPedidos';

interface ReporteDiarioProps {
  pedidos: Pedido[];
  onReiniciarJornada: () => void;
}

interface ResumenItemVendido {
  nombre: string;
  tipo: 'Producto' | 'Adición';
  cantidad: number;
  totalRecaudado: number;
}

interface CierreGuardado {
  id: number;
  fechaCierre: string;
  cantidadPedidos: number;
  totalGeneral: number; // Venta neta pizzería (sin domicilios)
  totalDomicilios: number; // Rubro aparte para domiciliarios
  totalEfectivo: number;
  totalTransferencia: number;
  totalProductosBase: number;
  totalAdiciones: number;
  detalleItems: ResumenItemVendido[];
}

const CLAVE_HISTORIAL_CIERRES = 'TOSCA_PIZZA_HISTORIAL_CIERRES_V1';

export function ReporteDiario({ pedidos, onReiniciarJornada }: ReporteDiarioProps) {
  const [cierresGuardados, setCierresGuardados] = useState<CierreGuardado[]>(() => {
    const guardados = localStorage.getItem(CLAVE_HISTORIAL_CIERRES);
    if (!guardados) return [];
    try {
      return JSON.parse(guardados);
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(CLAVE_HISTORIAL_CIERRES, JSON.stringify(cierresGuardados));
  }, [cierresGuardados]);

  let totalGeneral = 0; // Solo ventas de la pizzería
  let totalDomicilios = 0; // Solo servicio de domicilios
  let cantidadDomicilios = 0;
  let totalEfectivo = 0;
  let totalTransferencia = 0;
  let totalProductosBase = 0;
  let totalAdiciones = 0;

  const mapaDiscriminado: Record<string, ResumenItemVendido> = {};

  pedidos.forEach((pedido) => {
    // Venta neta de productos de este pedido (sin incluir envío)
    const ventaNetaPedido = Number(pedido.total || 0);
    const entrega = pedido.tipoEntrega || pedido.cliente.tipoEntrega || 'Domicilio';
    const valorEnvio =
      entrega === 'Domicilio'
        ? Number(pedido.costoDomicilio ?? pedido.cliente.costoDomicilio ?? 0)
        : 0;

    totalGeneral += ventaNetaPedido;

    if (valorEnvio > 0) {
      totalDomicilios += valorEnvio;
      cantidadDomicilios += 1;
    }

    // Recaudo de la pizzería por método de pago (sin contar el envío del domiciliario)
    if (pedido.metodoPago === 'Efectivo') {
      totalEfectivo += ventaNetaPedido;
    } else {
      totalTransferencia += ventaNetaPedido;
    }

    pedido.items.forEach((item) => {
      const esAdicionSuelta = item.producto.categoria.toLowerCase() === 'adiciones';
      const ingresoProducto = Number(item.producto.precio) * Number(item.cantidad);

      if (esAdicionSuelta) {
        totalAdiciones += ingresoProducto;
      } else {
        totalProductosBase += ingresoProducto;
      }

      const claveProd = `${esAdicionSuelta ? 'AD' : 'PR'}-${item.producto.nombre}`;
      if (!mapaDiscriminado[claveProd]) {
        mapaDiscriminado[claveProd] = {
          nombre: item.producto.nombre,
          tipo: esAdicionSuelta ? 'Adición' : 'Producto',
          cantidad: 0,
          totalRecaudado: 0,
        };
      }
      mapaDiscriminado[claveProd].cantidad += Number(item.cantidad);
      mapaDiscriminado[claveProd].totalRecaudado += ingresoProducto;

      if (item.adiciones && item.adiciones.length > 0) {
        item.adiciones.forEach((ad) => {
          const ingresoAdicion = Number(ad.precio) * Number(item.cantidad);
          totalAdiciones += ingresoAdicion;

          const claveAd = `AD-${ad.nombre}`;
          if (!mapaDiscriminado[claveAd]) {
            mapaDiscriminado[claveAd] = {
              nombre: ad.nombre,
              tipo: 'Adición',
              cantidad: 0,
              totalRecaudado: 0,
            };
          }
          mapaDiscriminado[claveAd].cantidad += Number(item.cantidad);
          mapaDiscriminado[claveAd].totalRecaudado += ingresoAdicion;
        });
      }
    });
  });

  const listaDiscriminada = Object.values(mapaDiscriminado).sort((a, b) => {
    if (a.tipo !== b.tipo) return a.tipo === 'Producto' ? -1 : 1;
    return b.cantidad - a.cantidad;
  });

  const handleGuardarReporte = () => {
    if (pedidos.length === 0) {
      alert('⚠️ No hay pedidos en la jornada actual para guardar.');
      return;
    }

    const ahora = new Date();
    const fechaFormateada = `${ahora.toLocaleDateString()} - ${ahora.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    })}`;

    const nuevoCierre: CierreGuardado = {
      id: Date.now(),
      fechaCierre: fechaFormateada,
      cantidadPedidos: pedidos.length,
      totalGeneral,
      totalDomicilios,
      totalEfectivo,
      totalTransferencia,
      totalProductosBase,
      totalAdiciones,
      detalleItems: listaDiscriminada,
    };

    setCierresGuardados((prev) => [nuevoCierre, ...prev]);
    alert('✅ Reporte diario guardado en el historial del sistema.');
  };

  const generarImpresionOPDF = (datos: {
    fechaTitulo: string;
    cantidadPedidos: number;
    totalGeneral: number;
    totalDomicilios: number;
    totalEfectivo: number;
    totalTransferencia: number;
    totalProductosBase: number;
    totalAdiciones: number;
    detalleItems: ResumenItemVendido[];
  }) => {
    const ventana = window.open('', '_blank', 'width=800,height=900');
    if (!ventana) {
      alert('⚠️ Por favor permite las ventanas emergentes en tu navegador para generar el PDF.');
      return;
    }

    const filasTabla = datos.detalleItems
      .map(
        (fila) => `
        <tr>
          <td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">${fila.nombre}</td>
          <td style="padding: 8px; border-bottom: 1px solid #e2e8f0;">${fila.tipo}</td>
          <td style="padding: 8px; border-bottom: 1px solid #e2e8f0; text-align: center;">${fila.cantidad}</td>
          <td style="padding: 8px; border-bottom: 1px solid #e2e8f0; text-align: right; font-weight: bold;">$${fila.totalRecaudado.toLocaleString()}</td>
        </tr>
      `
      )
      .join('');

    ventana.document.write(`
      <!DOCTYPE html>
      <html lang="es">
        <head>
          <meta charset="UTF-8" />
          <title>Reporte Diario - Tosca Pizza (${datos.fechaTitulo})</title>
          <style>
            body { font-family: Arial, sans-serif; color: #1e293b; padding: 30px; max-width: 750px; margin: 0 auto; }
            .header { text-align: center; border-bottom: 2px solid #dc2626; padding-bottom: 12px; margin-bottom: 20px; }
            .header h1 { margin: 0; color: #dc2626; font-size: 24px; }
            .header p { margin: 4px 0 0 0; color: #64748b; font-size: 14px; }
            .grid-resumen { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; margin-bottom: 24px; }
            .caja-dato { border: 1px solid #cbd5e1; border-radius: 6px; padding: 12px; background-color: #f8fafc; }
            .caja-dato span { display: block; font-size: 12px; color: #64748b; }
            .caja-dato strong { font-size: 17px; color: #0f172a; }
            table { width: 100%; border-collapse: collapse; font-size: 13px; margin-top: 10px; }
            th { background-color: #f1f5f9; padding: 10px 8px; text-align: left; border-bottom: 2px solid #94a3b8; }
            .footer { margin-top: 30px; text-align: center; font-size: 12px; color: #94a3b8; }
            @media print { body { padding: 10px; } }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>🍕 TOSCA PIZZA - REPORTE DIARIO Y ARQUEO DE CAJA</h1>
            <p>Fecha de emisión: ${datos.fechaTitulo} | Total Pedidos: ${datos.cantidadPedidos}</p>
          </div>

          <h3>1. Resumen Financiero (Sin incluir domicilios en ventas)</h3>
          <div class="grid-resumen">
            <div class="caja-dato">
              <span>TOTAL VENTAS NETAS PIZZERÍA</span>
              <strong style="color: #16a34a;">$${datos.totalGeneral.toLocaleString()}</strong>
            </div>
            <div class="caja-dato" style="border-color: #fdba74; background-color: #fff7ed;">
              <span>🛵 LIQUIDACIÓN DOMICILIARIOS (RUBRO APARTE)</span>
              <strong style="color: #c2410c;">$${datos.totalDomicilios.toLocaleString()}</strong>
            </div>
            <div class="caja-dato">
              <span>DESGLOSE VENTAS POR TIPO</span>
              <strong>Base: $${datos.totalProductosBase.toLocaleString()} | Adiciones: $${datos.totalAdiciones.toLocaleString()}</strong>
            </div>
            <div class="caja-dato">
              <span>RECAUDO NETO POR MÉTODO DE PAGO</span>
              <strong>Efectivo: $${datos.totalEfectivo.toLocaleString()} | Transf: $${datos.totalTransferencia.toLocaleString()}</strong>
            </div>
          </div>

          <h3>2. Detalle Discriminado de Productos y Adiciones</h3>
          <table>
            <thead>
              <tr>
                <th>Ítem</th>
                <th>Clasificación</th>
                <th style="text-align: center;">Cantidad</th>
                <th style="text-align: right;">Subtotal Recaudado</th>
              </tr>
            </thead>
            <tbody>
              ${filasTabla}
            </tbody>
          </table>

          <div class="footer">
            Documento generado automáticamente por Sistema POS Tosca Pizza
          </div>

          <script>
            window.onload = function() { window.print(); };
          </script>
        </body>
      </html>
    `);
    ventana.document.close();
  };

  const handleEliminarCierreHistorial = (id: number) => {
    if (window.confirm('¿Eliminar este cierre guardado del historial?')) {
      setCierresGuardados((prev) => prev.filter((c) => c.id !== id));
    }
  };

  return (
    <div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '10px',
          marginBottom: '20px',
        }}
      >
        <h2 style={{ margin: 0 }}>📈 Arqueo de Caja y Reporte Diario</h2>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={handleGuardarReporte}
            disabled={pedidos.length === 0}
            style={{
              ...estilos.btnAccion,
              backgroundColor: pedidos.length === 0 ? '#9ca3af' : '#16a34a',
            }}
          >
            💾 Guardar Reporte
          </button>

          <button
            type="button"
            onClick={() =>
              generarImpresionOPDF({
                fechaTitulo: new Date().toLocaleString(),
                cantidadPedidos: pedidos.length,
                totalGeneral,
                totalDomicilios,
                totalEfectivo,
                totalTransferencia,
                totalProductosBase,
                totalAdiciones,
                detalleItems: listaDiscriminada,
              })
            }
            disabled={pedidos.length === 0}
            style={{
              ...estilos.btnAccion,
              backgroundColor: pedidos.length === 0 ? '#9ca3af' : '#2563eb',
            }}
          >
            🖨️ Imprimir / Guardar PDF
          </button>

          {pedidos.length > 0 && (
            <button
              type="button"
              onClick={() => {
                if (
                  window.confirm(
                    '¿Deseas cerrar la caja y reiniciar los pedidos del día? (Tip: Guarda o imprime el reporte antes de reiniciar).'
                  )
                ) {
                  onReiniciarJornada();
                }
              }}
              style={{
                ...estilos.btnAccion,
                backgroundColor: '#dc2626',
              }}
            >
              🔒 Cerrar Caja
            </button>
          )}
        </div>
      </div>

      {/* TARJETAS DE ARQUEO DE CAJA ACTUAL */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))',
          gap: '12px',
          marginBottom: '24px',
        }}
      >
        <div style={estilos.tarjeta}>
          <span style={estilos.etiqueta}>Ventas Pizzería ({pedidos.length} pedidos)</span>
          <strong style={{ ...estilos.valor, color: '#16a34a' }}>
            ${totalGeneral.toLocaleString()}
          </strong>
          <span style={{ fontSize: '11px', color: '#64748b' }}>No incluye domicilios</span>
        </div>

        {/* TARJETA SEPARADA PARA LIQUIDAR AL DOMICILIARIO */}
        <div style={{ ...estilos.tarjeta, borderColor: '#fdba74', backgroundColor: '#fff7ed' }}>
          <span style={{ ...estilos.etiqueta, color: '#9a3412', fontWeight: 'bold' }}>
            🛵 Domiciliarios ({cantidadDomicilios} envíos)
          </span>
          <strong style={{ ...estilos.valor, color: '#c2410c' }}>
            ${totalDomicilios.toLocaleString()}
          </strong>
          <span style={{ fontSize: '11px', color: '#9a3412' }}>Rubro externo (no es venta)</span>
        </div>

        <div style={estilos.tarjeta}>
          <span style={estilos.etiqueta}>💵 Efectivo Pizzería</span>
          <strong style={estilos.valor}>${totalEfectivo.toLocaleString()}</strong>
        </div>

        <div style={estilos.tarjeta}>
          <span style={estilos.etiqueta}>📲 Transferencias Pizzería</span>
          <strong style={estilos.valor}>${totalTransferencia.toLocaleString()}</strong>
        </div>

        <div style={estilos.tarjeta}>
          <span style={estilos.etiqueta}>🍕 Platos / Bebidas Base</span>
          <strong style={{ ...estilos.valor, color: '#2563eb' }}>
            ${totalProductosBase.toLocaleString()}
          </strong>
        </div>

        <div style={estilos.tarjeta}>
          <span style={estilos.etiqueta}>🧀 Total Adiciones</span>
          <strong style={{ ...estilos.valor, color: '#ea580c' }}>
            ${totalAdiciones.toLocaleString()}
          </strong>
        </div>
      </div>

      {/* TABLA DISCRIMINADA DE PRODUCTOS Y ADICIONES */}
      <div
        style={{
          backgroundColor: '#ffffff',
          padding: '16px',
          borderRadius: '8px',
          border: '1px solid #e5e7eb',
          marginBottom: '28px',
        }}
      >
        <h3 style={{ marginTop: 0 }}>🧾 Detalle Discriminado de Ítems y Adiciones Vendidas</h3>

        {listaDiscriminada.length === 0 ? (
          <p style={{ color: '#6b7280' }}>Aún no hay ventas registradas en la jornada actual.</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
            <thead>
              <tr
                style={{
                  backgroundColor: '#f8fafc',
                  borderBottom: '2px solid #e2e8f0',
                  textAlign: 'left',
                }}
              >
                <th style={{ padding: '10px' }}>Ítem</th>
                <th style={{ padding: '10px' }}>Clasificación</th>
                <th style={{ padding: '10px' }}>Cant. Vendida</th>
                <th style={{ padding: '10px' }}>Subtotal Recaudado</th>
              </tr>
            </thead>
            <tbody>
              {listaDiscriminada.map((fila) => (
                <tr key={`${fila.tipo}-${fila.nombre}`} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '10px', fontWeight: 'bold' }}>{fila.nombre}</td>
                  <td style={{ padding: '10px' }}>
                    <span
                      style={{
                        padding: '3px 8px',
                        borderRadius: '12px',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        backgroundColor: fila.tipo === 'Adición' ? '#ffedd5' : '#dbeafe',
                        color: fila.tipo === 'Adición' ? '#9a3412' : '#1e40af',
                      }}
                    >
                      {fila.tipo}
                    </span>
                  </td>
                  <td style={{ padding: '10px' }}>{fila.cantidad}</td>
                  <td style={{ padding: '10px', fontWeight: 'bold', color: '#16a34a' }}>
                    ${fila.totalRecaudado.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* HISTORIAL DE REPORTES GUARDADOS */}
      <div
        style={{
          backgroundColor: '#ffffff',
          padding: '16px',
          borderRadius: '8px',
          border: '1px solid #e5e7eb',
        }}
      >
        <h3 style={{ marginTop: 0 }}>🗂️ Historial de Reportes Guardados ({cierresGuardados.length})</h3>

        {cierresGuardados.length === 0 ? (
          <p style={{ color: '#6b7280', fontSize: '14px' }}>
            No has guardado ningún reporte todavía. Usa el botón <strong>"💾 Guardar Reporte"</strong> al finalizar tu jornada.
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {cierresGuardados.map((cierre) => (
              <div
                key={cierre.id}
                style={{
                  border: '1px solid #e2e8f0',
                  borderRadius: '6px',
                  padding: '12px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '10px',
                  backgroundColor: '#f8fafc',
                }}
              >
                <div>
                  <div style={{ fontWeight: 'bold', color: '#0f172a' }}>
                    📅 {cierre.fechaCierre} ({cierre.cantidadPedidos} pedidos)
                  </div>
                  <div style={{ fontSize: '13px', color: '#475569', marginTop: '4px' }}>
                    Ventas Pizzería: <strong>${cierre.totalGeneral.toLocaleString()}</strong> | 🛵 Domicilios: $
                    {(cierre.totalDomicilios || 0).toLocaleString()} | Efectivo: $
                    {cierre.totalEfectivo.toLocaleString()} | Transf: $
                    {cierre.totalTransferencia.toLocaleString()}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={() =>
                      generarImpresionOPDF({
                        fechaTitulo: cierre.fechaCierre,
                        cantidadPedidos: cierre.cantidadPedidos,
                        totalGeneral: cierre.totalGeneral,
                        totalDomicilios: cierre.totalDomicilios || 0,
                        totalEfectivo: cierre.totalEfectivo,
                        totalTransferencia: cierre.totalTransferencia,
                        totalProductosBase: cierre.totalProductosBase,
                        totalAdiciones: cierre.totalAdiciones,
                        detalleItems: cierre.detalleItems,
                      })
                    }
                    style={{
                      backgroundColor: '#2563eb',
                      color: '#fff',
                      border: 'none',
                      padding: '6px 12px',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '13px',
                    }}
                  >
                    🖨️ Ver / PDF
                  </button>

                  <button
                    type="button"
                    onClick={() => handleEliminarCierreHistorial(cierre.id)}
                    style={{
                      backgroundColor: '#ef4444',
                      color: '#fff',
                      border: 'none',
                      padding: '6px 10px',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '13px',
                    }}
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const estilos = {
  btnAccion: {
    color: '#ffffff',
    border: 'none',
    padding: '8px 14px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: 'bold' as const,
    fontSize: '13px',
  },
  tarjeta: {
    backgroundColor: '#ffffff',
    border: '1px solid #e5e7eb',
    borderRadius: '8px',
    padding: '14px',
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '4px',
  },
  etiqueta: {
    fontSize: '13px',
    color: '#64748b',
  },
  valor: {
    fontSize: '20px',
    color: '#0f172a',
  },
};