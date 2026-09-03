import type { Pedido } from './ListaPedidos';

interface ReporteDiarioProps {
  pedidos: Pedido[];
  onReiniciarJornada: () => void;
}

export const ReporteDiario = ({ pedidos, onReiniciarJornada }: ReporteDiarioProps) => {
  // 1. Filtrar solo pedidos cobrados/entregados (o ajustar según tu operación)
  const pedidosCompletados = pedidos.filter((p) => p.estado !== 'Cancelado');

  // 2. Cálculos generales de ingresos
  const totalIngresos = pedidosCompletados.reduce((acc, p) => acc + p.total, 0);

  const totalEfectivo = pedidosCompletados
    .filter((p) => p.metodoPago === 'Efectivo' || !p.metodoPago) // Por defecto efectivo si no se especificó
    .reduce((acc, p) => acc + p.total, 0);

  const totalTransferencia = pedidosCompletados
    .filter((p) => p.metodoPago === 'Transferencia')
    .reduce((acc, p) => acc + p.total, 0);

  

  const ticketPromedio =
    pedidosCompletados.length > 0
      ? Math.round(totalIngresos / pedidosCompletados.length)
      : 0;

  const handleCierre = () => {
    const confirmar = window.confirm(
      '⚠️ ¿Estás seguro de que deseas hacer el cierre de caja? Esto reiniciará la lista de pedidos del día.'
    );
    if (confirmar) {
      onReiniciarJornada();
    }
  };

  return (
    <div style={estilos.contenedor}>
      <header style={estilos.header}>
        <h2>📊 Reporte Diario y Cierre de Caja</h2>
        <p style={estilos.subtitulo}>Resumen acumulado de la jornada de hoy</p>
      </header>

      {/* TARJETAS DE MÉTRICAS CLAVE */}
      <div style={estilos.gridTarjetas}>
        <div style={{ ...estilos.tarjeta, borderLeft: '5px solid #16a34a' }}>
          <span style={estilos.etiqueta}>💰 Total Ingresos</span>
          <h3 style={{ ...estilos.monto, color: '#16a34a' }}>
            ${totalIngresos.toLocaleString()}
          </h3>
          <span style={estilos.detalle}>{pedidosCompletados.length} pedidos procesados</span>
        </div>

        <div style={{ ...estilos.tarjeta, borderLeft: '5px solid #0284c7' }}>
          <span style={estilos.etiqueta}>💵 Total Efectivo en Caja</span>
          <h3 style={{ ...estilos.monto, color: '#0284c7' }}>
            ${totalEfectivo.toLocaleString()}
          </h3>
          <span style={estilos.detalle}>Efectivo físico esperado</span>
        </div>

        <div style={{ ...estilos.tarjeta, borderLeft: '5px solid #9333ea' }}>
          <span style={estilos.etiqueta}>📱 Total Transferencias</span>
          <h3 style={{ ...estilos.monto, color: '#9333ea' }}>
            ${totalTransferencia.toLocaleString()}
          </h3>
          <span style={estilos.detalle}>Nequi / Bancolombia / PSE</span>
        </div>
             
      </div>

      {/* RESUMEN DE OPERACIÓN */}
      <div style={estilos.seccionSecundaria}>
        <div style={estilos.cajaInfo}>
          <p style={estilos.pInfo}>
            📈 <strong>Ticket Promedio:</strong> ${ticketPromedio.toLocaleString()} por comanda
          </p>
          <p style={estilos.pInfo}>
            📋 <strong>Total de Comandas Activas/Históricas:</strong> {pedidos.length}
          </p>
        </div>

        <button onClick={handleCierre} style={estilos.btnCierre}>
          🔒 Realizar Cierre de Jornada (Reiniciar Caja)
        </button>
      </div>
    </div>
  );
};

const estilos = {
  contenedor: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '20px',
  },
  header: {
    backgroundColor: '#ffffff',
    padding: '16px 20px',
    borderRadius: '8px',
    border: '1px solid #e2e8f0',
  },
  subtitulo: {
    margin: '4px 0 0 0',
    color: '#64748b',
    fontSize: '14px',
  },
  gridTarjetas: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
    gap: '12px',
  },
  tarjeta: {
    backgroundColor: '#ffffff',
    padding: '16px',
    borderRadius: '8px',
    border: '1px solid #e2e8f0',
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '4px',
  },
  etiqueta: {
    fontSize: '13px',
    fontWeight: 'bold' as const,
    color: '#475569',
  },
  monto: {
    margin: '4px 0',
    fontSize: '22px',
    fontWeight: 'bold' as const,
  },
  detalle: {
    fontSize: '12px',
    color: '#94a3b8',
  },
  seccionSecundaria: {
    backgroundColor: '#ffffff',
    padding: '20px',
    borderRadius: '8px',
    border: '1px solid #e2e8f0',
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '16px',
  },
  cajaInfo: {
    backgroundColor: '#f8fafc',
    padding: '12px 16px',
    borderRadius: '6px',
    border: '1px solid #f1f5f9',
  },
  pInfo: {
    margin: '6px 0',
    fontSize: '14px',
    color: '#334155',
  },
  btnCierre: {
    backgroundColor: '#dc2626',
    color: '#ffffff',
    border: 'none',
    padding: '12px',
    borderRadius: '6px',
    fontWeight: 'bold' as const,
    fontSize: '14px',
    cursor: 'pointer',
  },
};