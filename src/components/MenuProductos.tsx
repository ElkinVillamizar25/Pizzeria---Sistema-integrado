
import type { ProductoMenu } from '../types/pizzeria';

interface MenuProductosProps {
  productos:ProductoMenu[];
  onAgregarAlCarrito: (producto: ProductoMenu) => void;
}

export const MenuProductos = ({ productos, onAgregarAlCarrito }: MenuProductosProps) => {
  const productosDisponibles = productos.filter((p) => p.disponible);

  // Categorías presentes en la lista disponible
  const categorias = ['Pizzas De Autor', 'Pizzas Tradicionales', 'Combos' ,'Bebidas', 'Adiciones'] as const;

  if (productosDisponibles.length === 0) {
    return (
      <div style={estilos.vacio}>
        <p>⚠️ No hay productos disponibles en el menú por el momento.</p>
      </div>
    );
  }

  return (
    <div style={estilos.contenedor}>
      <h2 style={estilos.tituloSeccion}>📜 Carta de Tosca Pizza</h2>

      {categorias.map((cat) => {
        const itemsCategoria = productosDisponibles.filter(
          (item) => item.categoria === cat
        );

        if (itemsCategoria.length === 0) return null;

        return (
          <div key={cat} style={estilos.grupoCategoria}>
            <h3 style={estilos.tituloCategoria}>
              {cat === 'Pizzas De Autor' ? '🍕 Pizzas De Autor' : cat === 'Pizzas Tradicionales' ? '🍕 Pizzas Tradicionales' : cat === 'Combos' ? '🍕🥤 Combos': cat === 'Bebidas' ? '🥤 Bebidas' : cat === 'Adiciones' ? '🧀 Adiciones' : cat}
            </h3>

            <div style={estilos.grid}>
              {itemsCategoria.map((producto) => (
                <div key={producto.id} style={estilos.tarjeta}>
                  <div style={estilos.infoProducto}>
                    <h4 style={estilos.nombreProducto}>{producto.nombre}</h4>
                    {producto.descripcion && (
                      <p style={estilos.descripcion}>{producto.descripcion}</p>
                    )}
                    <span style={estilos.precio}>
                      ${producto.precio.toLocaleString()}
                    </span>
                  </div>

                  <button
                    onClick={() => onAgregarAlCarrito(producto)}
                    style={estilos.btnAgregar}
                  >
                    + Agregar
                  </button>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};

const estilos = {
  contenedor: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '20px',
  },
  tituloSeccion: {
    margin: '0 0 8px 0',
    color: '#0f172a',
    fontSize: '20px',
  },
  vacio: {
    backgroundColor: '#fffbe3',
    border: '1px solid #fef08a',
    color: '#854d0e',
    padding: '16px',
    borderRadius: '8px',
    textAlign: 'center' as const,
  },
  grupoCategoria: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '10px',
  },
  tituloCategoria: {
    margin: 0,
    fontSize: '16px',
    color: '#334155',
    borderBottom: '2px solid #e2e8f0',
    paddingBottom: '4px',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
    gap: '12px',
  },
  tarjeta: {
    backgroundColor: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: '8px',
    padding: '14px',
    display: 'flex',
    flexDirection: 'column' as const,
    justifyContent: 'space-between',
    gap: '12px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
  },
  infoProducto: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '4px',
  },
  nombreProducto: {
    margin: 0,
    fontSize: '15px',
    color: '#0f172a',
  },
  descripcion: {
    margin: 0,
    fontSize: '12px',
    color: '#64748b',
  },
  precio: {
    fontSize: '15px',
    fontWeight: 'bold' as const,
    color: '#dc2626',
    marginTop: '4px',
  },
  btnAgregar: {
    backgroundColor: '#16a34a',
    color: '#ffffff',
    border: 'none',
    padding: '8px 12px',
    borderRadius: '6px',
    fontWeight: 'bold' as const,
    cursor: 'pointer',
    fontSize: '13px',
  },
};