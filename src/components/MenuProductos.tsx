
// src/components/MenuProductos.tsx
import { useState } from 'react';
import type { ProductoMenu, ItemCarrito } from '../types/pizzeria';

interface Props {
  productos: ProductoMenu[];
  onAgregarAlCarrito: (itemCarrito: ItemCarrito) => void;
}

export function MenuProductos({ productos, onAgregarAlCarrito }: Props) {
  // Estado para controlar a qué pizza se le están agregando adiciones
  const [pizzaSeleccionada, setPizzaSeleccionada] = useState<ProductoMenu | null>(null);
  const [adicionesElegidas, setAdicionesElegidas] = useState<ProductoMenu[]>([]);

  // Filtrar adiciones disponibles en el menú
  const listaAdiciones = productos.filter(
    (p) => p.categoria.toLowerCase() === 'adiciones' && p.disponible
  );

  // Agregar directamente al carrito (sin adiciones)
  const handleAgregarDirecto = (producto: ProductoMenu) => {
    const nuevoItem: ItemCarrito = {
      idUnico: `${producto.id}-${Date.now()}`,
      producto,
      cantidad: 1,
      adiciones: [],
      subtotal: producto.precio,
    };
    onAgregarAlCarrito(nuevoItem);
  };

  // Confirmar la pizza con sus adiciones seleccionadas
  const handleConfirmarConAdiciones = () => {
    if (!pizzaSeleccionada) return;

    const totalAdiciones = adicionesElegidas.reduce((sum, ad) => sum + ad.precio, 0);
    const precioTotalUnitario = pizzaSeleccionada.precio + totalAdiciones;

    const nuevoItem: ItemCarrito = {
      idUnico: `${pizzaSeleccionada.id}-${Date.now()}`,
      producto: pizzaSeleccionada,
      cantidad: 1,
      adiciones: adicionesElegidas,
      subtotal: precioTotalUnitario,
    };

    onAgregarAlCarrito(nuevoItem);
    // Limpiar estado
    setPizzaSeleccionada(null);
    setAdicionesElegidas([]);
  };

  const toggleAdicion = (adicion: ProductoMenu) => {
    if (adicionesElegidas.some((a) => a.id === adicion.id)) {
      setAdicionesElegidas((prev) => prev.filter((a) => a.id !== adicion.id));
    } else {
      setAdicionesElegidas((prev) => [...prev, adicion]);
    }
  };

  return (
    <div>
      <h2>🍕 Menú de Productos</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '15px' }}>
        {productos
          .filter((p) => p.categoria.toLowerCase() !== 'adiciones')
          .map((producto) => (
            <div
              key={producto.id}
              style={{
                border: '1px solid #ccc',
                padding: '15px',
                borderRadius: '8px',
                backgroundColor: producto.disponible ? '#fff' : '#f5f5f5',
              }}
            >
              <h3>{producto.nombre}</h3>
              <p><strong>${producto.precio.toLocaleString()}</strong></p>
              <p style={{ fontSize: '12px', color: '#666' }}>{producto.categoria}</p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '10px' }}>
                <button
                  onClick={() => handleAgregarDirecto(producto)}
                  disabled={!producto.disponible}
                  style={estilos.btnAgregar}
                >
                  🛒 Agregar
                </button>

                {/* El botón de adición solo se muestra si es una pizza o producto aplicable */}
                {listaAdiciones.length > 0 && (
                  <button
                    onClick={() => {
                      setPizzaSeleccionada(producto);
                      setAdicionesElegidas([]);
                    }}
                    disabled={!producto.disponible}
                    style={estilos.btnAdicion}
                  >
                    ➕ Personalizar / Adición
                  </button>
                )}
              </div>
            </div>
          ))}
      </div>

      {/* MODAL DE SELECCIÓN DE ADICIONES */}
      {pizzaSeleccionada && (
        <div style={estilos.overlayModal}>
          <div style={estilos.modal}>
            <h3>Adiciones para: {pizzaSeleccionada.nombre}</h3>
            <p>Selecciona las adiciones que deseas incluir:</p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', margin: '15px 0' }}>
              {listaAdiciones.map((adicion) => {
                const seleccionada = adicionesElegidas.some((a) => a.id === adicion.id);
                return (
                  <label
                    key={adicion.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '8px 12px',
                      border: seleccionada ? '2px solid #e65100' : '1px solid #ddd',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      backgroundColor: seleccionada ? '#fff3e0' : '#fff',
                    }}
                  >
                    <span>
                      <input
                        type="checkbox"
                        checked={seleccionada}
                        onChange={() => toggleAdicion(adicion)}
                        style={{ marginRight: '8px' }}
                      />
                      {adicion.nombre}
                    </span>
                    <span>+${adicion.precio.toLocaleString()}</span>
                  </label>
                );
              })}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button onClick={() => setPizzaSeleccionada(null)} style={estilos.btnCancelar}>
                Cancelar
              </button>
              <button onClick={handleConfirmarConAdiciones} style={estilos.btnConfirmar}>
                Añadir al Carrito (${(
                  pizzaSeleccionada.precio +
                  adicionesElegidas.reduce((sum, a) => sum + a.precio, 0)
                ).toLocaleString()})
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const estilos = {
  btnAgregar: {
    backgroundColor: '#2e7d32',
    color: '#fff',
    border: 'none',
    padding: '8px',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  btnAdicion: {
    backgroundColor: '#1976d2',
    color: '#fff',
    border: 'none',
    padding: '8px',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  overlayModal: {
    position: 'fixed' as const,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
  modal: {
    backgroundColor: '#fff',
    padding: '20px',
    borderRadius: '8px',
    width: '90%',
    maxWidth: '450px',
  },
  btnCancelar: {
    backgroundColor: '#757575',
    color: '#fff',
    border: 'none',
    padding: '8px 16px',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  btnConfirmar: {
    backgroundColor: '#e65100',
    color: '#fff',
    border: 'none',
    padding: '8px 16px',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 'bold' as const,
  },
};