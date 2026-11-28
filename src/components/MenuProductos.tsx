import { useState } from 'react';
import type { ProductoMenu, ItemCarrito } from '../types/pizzeria';

interface Props {
  productos: ProductoMenu[];
  onAgregarAlCarrito: (itemCarrito: ItemCarrito) => void;
}

// Auxiliar para evaluar si un producto permite adiciones (Pizzas y Combos)
const permiteAdiciones = (categoria: string) => {
  const catLower = categoria.toLowerCase();
  return catLower.includes('pizza') || catLower.includes('combo');
};

export function MenuProductos({ productos, onAgregarAlCarrito }: Props) {
  // Estado para controlar qué producto se está personalizando con adiciones
  const [productoSeleccionado, setProductoSeleccionado] = useState<ProductoMenu | null>(null);
  const [adicionesElegidas, setAdicionesElegidas] = useState<ProductoMenu[]>([]);

  // Filtrar las adiciones disponibles en el menú
  const listaAdiciones = productos.filter(
    (p) => p.categoria.toLowerCase() === 'adiciones' && p.disponible
  );

  // Obtener productos que no son de la categoría 'Adiciones'
  const productosSinAdiciones = productos.filter(
    (p) => p.categoria.toLowerCase() !== 'adiciones'
  );

  // Agrupar productos por el nombre exacto de su categoría
  const productosPorCategoria = productosSinAdiciones.reduce<Record<string, ProductoMenu[]>>(
    (acc, prod) => {
      const cat = prod.categoria || 'Otras Categorías';
      if (!acc[cat]) {
        acc[cat] = [];
      }
      acc[cat].push(prod);
      return acc;
    },
    {}
  );

  // Orden de categorías prioritario para la interfaz
  const ordenDeseadoCategorias = [
    'Pizzas De Autor',
    'Pizzas Tradicionales',
    'Combos',
    'Bebidas',
  ];

  // Ordenar las claves de las categorías según el listado deseado
  const categoriasOrdenadas = Object.keys(productosPorCategoria).sort((a, b) => {
    const idxA = ordenDeseadoCategorias.findIndex(
      (cat) => cat.toLowerCase() === a.toLowerCase()
    );
    const idxB = ordenDeseadoCategorias.findIndex(
      (cat) => cat.toLowerCase() === b.toLowerCase()
    );

    if (idxA !== -1 && idxB !== -1) return idxA - idxB;
    if (idxA !== -1) return -1;
    if (idxB !== -1) return 1;
    return a.localeCompare(b);
  });

  // Agregar producto directo al carrito (sin adiciones)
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

  // Confirmar producto con las adiciones seleccionadas
  const handleConfirmarConAdiciones = () => {
    if (!productoSeleccionado) return;

    const totalAdiciones = adicionesElegidas.reduce((sum, ad) => sum + ad.precio, 0);
    const precioTotalUnitario = productoSeleccionado.precio + totalAdiciones;

    const nuevoItem: ItemCarrito = {
      idUnico: `${productoSeleccionado.id}-${Date.now()}`,
      producto: productoSeleccionado,
      cantidad: 1,
      adiciones: adicionesElegidas,
      subtotal: precioTotalUnitario,
    };

    onAgregarAlCarrito(nuevoItem);
    setProductoSeleccionado(null);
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
      <h2 style={{ marginBottom: '20px' }}>🍕 Menú de Productos</h2>

      {/* RENDERIZADO POR CATEGORÍAS AGRUPADAS Y ORDENADAS */}
      {categoriasOrdenadas.map((categoria) => (
        <div key={categoria} style={{ marginBottom: '30px' }}>
          <h3 style={estilos.tituloCategoria}>
            {categoria}
          </h3>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
              gap: '15px',
            }}
          >
            {productosPorCategoria[categoria].map((producto) => (
              <div
                key={producto.id}
                style={{
                  border: '1px solid #e5e7eb',
                  padding: '15px',
                  borderRadius: '8px',
                  backgroundColor: producto.disponible ? '#ffffff' : '#f3f4f6',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <h4 style={{ margin: '0 0 8px 0', fontSize: '16px' }}>{producto.nombre}</h4>
                  <p style={{ margin: '0 0 10px 0', fontSize: '18px', fontWeight: 'bold', color: '#16a34a' }}>
                    ${producto.precio.toLocaleString()}
                  </p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '10px' }}>
                  <button
                    onClick={() => handleAgregarDirecto(producto)}
                    disabled={!producto.disponible}
                    style={estilos.btnAgregar}
                  >
                    🛒 Agregar
                  </button>

                  {/* El botón de adición SOLO se muestra para Pizzas o Combos */}
                  {listaAdiciones.length > 0 && permiteAdiciones(producto.categoria) && (
                    <button
                      onClick={() => {
                        setProductoSeleccionado(producto);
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
        </div>
      ))}

      {/* MODAL DE SELECCIÓN DE ADICIONES */}
      {productoSeleccionado && (
        <div style={estilos.overlayModal}>
          <div style={estilos.modal}>
            <h3 style={{ marginTop: 0 }}>Adiciones para: {productoSeleccionado.nombre}</h3>
            <p style={{ fontSize: '14px', color: '#4b5563' }}>
              Selecciona las adiciones que deseas incluir:
            </p>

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
                      border: seleccionada ? '2px solid #ea580c' : '1px solid #d1d5db',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      backgroundColor: seleccionada ? '#fff7ed' : '#ffffff',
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
                    <span style={{ fontWeight: 'bold', color: '#c2410c' }}>
                      +${adicion.precio.toLocaleString()}
                    </span>
                  </label>
                );
              })}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button onClick={() => setProductoSeleccionado(null)} style={estilos.btnCancelar}>
                Cancelar
              </button>
              <button onClick={handleConfirmarConAdiciones} style={estilos.btnConfirmar}>
                Añadir al Carrito (${(
                  productoSeleccionado.precio +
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
  tituloCategoria: {
    borderBottom: '2px solid #e65100',
    paddingBottom: '6px',
    marginBottom: '15px',
    color: '#1f2937',
    fontSize: '18px',
  },
  btnAgregar: {
    backgroundColor: '#16a34a',
    color: '#ffffff',
    border: 'none',
    padding: '8px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: 'bold' as const,
  },
  btnAdicion: {
    backgroundColor: '#2563eb',
    color: '#ffffff',
    border: 'none',
    padding: '8px',
    borderRadius: '6px',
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
    backgroundColor: '#ffffff',
    padding: '20px',
    borderRadius: '8px',
    width: '90%',
    maxWidth: '450px',
  },
  btnCancelar: {
    backgroundColor: '#6b7280',
    color: '#ffffff',
    border: 'none',
    padding: '8px 16px',
    borderRadius: '6px',
    cursor: 'pointer',
  },
  btnConfirmar: {
    backgroundColor: '#ea580c',
    color: '#ffffff',
    border: 'none',
    padding: '8px 16px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: 'bold' as const,
  },
};