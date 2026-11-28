import { useState, type SyntheticEvent } from 'react';
import type { ProductoMenu, CategoriaProducto } from '../types/pizzeria';

interface GestorMenuProps {
  productos: ProductoMenu[];
  onAgregarProducto: (nuevoProducto: ProductoMenu) => void;
  onEditarProducto: (productoEditado: ProductoMenu) => void;
  onEliminarProducto: (id: number) => void;
}

const CATEGORIAS_VALIDAS: CategoriaProducto[] = [
  'Pizzas De Autor',
  'Pizzas Tradicionales',
  'Combos',
  'Bebidas',
  'Adiciones',
];

// Normaliza nombres antiguos (ej. "Adicionales" o minúsculas) a 'Adiciones'
const normalizarCategoria = (cat: string): CategoriaProducto => {
  const limpia = cat.trim();
  if (limpia.toLowerCase() === 'adicionales' || limpia.toLowerCase() === 'adiciones') {
    return 'Adiciones';
  }
  const encontrada = CATEGORIAS_VALIDAS.find(
    (c) => c.toLowerCase() === limpia.toLowerCase()
  );
  return encontrada || 'Pizzas De Autor';
};

export const GestorMenu = ({
  productos,
  onAgregarProducto,
  onEditarProducto,
  onEliminarProducto,
}: GestorMenuProps) => {
  const [idEditando, setIdEditando] = useState<number | null>(null);
  const [nombre, setNombre] = useState('');
  const [precio, setPrecio] = useState('');
  const [categoria, setCategoria] = useState<CategoriaProducto>('Pizzas De Autor');
  const [descripcion, setDescripcion] = useState('');

  const handleSubmit = (e: SyntheticEvent) => {
    e.preventDefault();

    if (!nombre.trim() || !precio || Number(precio) <= 0) {
      alert('⚠️ Por favor ingresa un nombre y precio válidos.');
      return;
    }

    if (idEditando !== null) {
      const productoExistente = productos.find((p) => p.id === idEditando);
      if (productoExistente) {
        onEditarProducto({
          ...productoExistente,
          nombre: nombre.trim(),
          precio: Number(precio),
          categoria,
          descripcion: descripcion.trim(),
        });
      }
      setIdEditando(null);
    } else {
      const nuevoProducto: ProductoMenu = {
        id: Date.now(),
        nombre: nombre.trim(),
        precio: Number(precio),
        categoria,
        descripcion: descripcion.trim(),
        disponible: true,
      };
      onAgregarProducto(nuevoProducto);
    }

    limpiarFormulario();
  };

  const iniciarEdicion = (prod: ProductoMenu) => {
    setIdEditando(prod.id);
    setNombre(prod.nombre);
    setPrecio(prod.precio.toString());
    setCategoria(normalizarCategoria(prod.categoria));
    setDescripcion(prod.descripcion || '');
  };

  const limpiarFormulario = () => {
    setIdEditando(null);
    setNombre('');
    setPrecio('');
    setCategoria('Pizzas De Autor');
    setDescripcion('');
  };

  const alternarDisponibilidad = (prod: ProductoMenu) => {
    onEditarProducto({
      ...prod,
      disponible: !prod.disponible,
    });
  };

  return (
    <div style={estilos.contenedor}>
      {/* FORMULARIO DE AGREGAR / EDITAR */}
      <form onSubmit={handleSubmit} style={estilos.form}>
        <h3>{idEditando !== null ? '✏️ Editar Producto' : '➕ Agregar Nuevo Producto al Menú'}</h3>

        <div style={estilos.grid2}>
          <div style={estilos.grupo}>
            <label style={estilos.label}>Nombre del Producto *</label>
            <input
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej: Extra Queso Mozzarella"
              style={estilos.input}
            />
          </div>

          <div style={estilos.grupo}>
            <label style={estilos.label}>Precio ($) *</label>
            <input
              type="number"
              value={precio}
              onChange={(e) => setPrecio(e.target.value)}
              placeholder="Ej: 5000"
              style={estilos.input}
            />
          </div>
        </div>

        <div style={estilos.grid2}>
          <div style={estilos.grupo}>
            <label style={estilos.label}>Categoría</label>
            <select
              value={categoria}
              onChange={(e) => setCategoria(e.target.value as CategoriaProducto)}
              style={estilos.input}
            >
              <option value="Pizzas De Autor">🍕 Pizzas De Autor</option>
              <option value="Pizzas Tradicionales">🍕 Pizzas Tradicionales</option>
              <option value="Combos">🍕🥤 Combos</option>
              <option value="Bebidas">🥤 Bebidas</option>
              <option value="Adiciones">🧀 Adiciones</option>
            </select>
          </div>

          <div style={estilos.grupo}>
            <label style={estilos.label}>Descripción</label>
            <input
              type="text"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="Ej: Porción extra de queso doble crema..."
              style={estilos.input}
            />
          </div>
        </div>

        <div style={estilos.accionesForm}>
          <button type="submit" style={estilos.btnGuardar}>
            {idEditando !== null ? 'Actualizar Producto' : 'Guardar en el Menú'}
          </button>
          {idEditando !== null && (
            <button type="button" onClick={limpiarFormulario} style={estilos.btnCancelar}>
              Cancelar
            </button>
          )}
        </div>
      </form>

      {/* LISTA DE PRODUCTOS ACTUALES */}
      <div style={estilos.seccionLista}>
        <h3>📜 Menú Actual de Tosca Pizza ({productos.length})</h3>

        {productos.length === 0 ? (
          <p style={{ color: '#64748b' }}>No hay productos registrados en el menú.</p>
        ) : (
          <div style={estilos.tablaContenedor}>
            <table style={estilos.tabla}>
              <thead>
                <tr style={estilos.encabezadoTabla}>
                  <th style={estilos.th}>Producto</th>
                  <th style={estilos.th}>Categoría</th>
                  <th style={estilos.th}>Precio</th>
                  <th style={estilos.th}>Estado</th>
                  <th style={estilos.th}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {productos.map((prod) => (
                  <tr key={prod.id} style={estilos.tr}>
                    <td style={estilos.td}>
                      <strong>{prod.nombre}</strong>
                      {prod.descripcion && (
                        <div style={{ fontSize: '12px', color: '#64748b' }}>{prod.descripcion}</div>
                      )}
                    </td>
                    <td style={estilos.td}>{normalizarCategoria(prod.categoria)}</td>
                    <td style={estilos.td}>${prod.precio.toLocaleString()}</td>
                    <td style={estilos.td}>
                      <button
                        type="button"
                        onClick={() => alternarDisponibilidad(prod)}
                        style={{
                          ...estilos.badgeEstado,
                          backgroundColor: prod.disponible ? '#dcfce7' : '#fee2e2',
                          color: prod.disponible ? '#166534' : '#991b1b',
                        }}
                      >
                        {prod.disponible ? '🟢 Disponible' : '🔴 Agotado'}
                      </button>
                    </td>
                    <td style={estilos.td}>
                      <button type="button" onClick={() => iniciarEdicion(prod)} style={estilos.btnEditar}>
                        ✏️
                      </button>
                      <button type="button" onClick={() => onEliminarProducto(prod.id)} style={estilos.btnEliminar}>
                        🗑️
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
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
  form: {
    backgroundColor: '#ffffff',
    padding: '20px',
    borderRadius: '8px',
    border: '1px solid #e2e8f0',
  },
  grid2: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '12px',
    marginBottom: '12px',
  },
  grupo: {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '4px',
  },
  label: {
    fontSize: '13px',
    fontWeight: 'bold' as const,
    color: '#334155',
  },
  input: {
    padding: '8px 12px',
    borderRadius: '6px',
    border: '1px solid #cbd5e1',
    fontSize: '14px',
  },
  accionesForm: {
    display: 'flex',
    gap: '8px',
  },
  btnGuardar: {
    backgroundColor: '#dc2626',
    color: '#fff',
    border: 'none',
    padding: '10px 16px',
    borderRadius: '6px',
    fontWeight: 'bold' as const,
    cursor: 'pointer',
    flex: 1,
  },
  btnCancelar: {
    backgroundColor: '#e2e8f0',
    color: '#334155',
    border: 'none',
    padding: '10px 16px',
    borderRadius: '6px',
    cursor: 'pointer',
  },
  seccionLista: {
    backgroundColor: '#ffffff',
    padding: '20px',
    borderRadius: '8px',
    border: '1px solid #e2e8f0',
  },
  tablaContenedor: {
    overflowX: 'auto' as const,
  },
  tabla: {
    width: '100%',
    borderCollapse: 'collapse' as const,
    fontSize: '14px',
  },
  encabezadoTabla: {
    backgroundColor: '#f8fafc',
    borderBottom: '2px solid #e2e8f0',
  },
  th: {
    padding: '10px',
    textAlign: 'left' as const,
    color: '#475569',
  },
  tr: {
    borderBottom: '1px solid #f1f5f9',
  },
  td: {
    padding: '10px',
  },
  badgeEstado: {
    border: 'none',
    padding: '4px 8px',
    borderRadius: '12px',
    fontSize: '12px',
    fontWeight: 'bold' as const,
    cursor: 'pointer',
  },
  btnEditar: {
    backgroundColor: 'transparent',
    border: 'none',
    cursor: 'pointer',
    marginRight: '8px',
  },
  btnEliminar: {
    backgroundColor: 'transparent',
    border: 'none',
    cursor: 'pointer',
  },
};