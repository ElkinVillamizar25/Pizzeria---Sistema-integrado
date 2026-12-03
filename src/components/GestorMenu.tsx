import { useState, type SyntheticEvent } from 'react';
import type { ProductoMenu } from '../types/pizzeria';

interface GestorMenuProps {
  productos: ProductoMenu[];
  onAgregarProducto: (nuevoProducto: ProductoMenu) => void;
  onEditarProducto: (productoEditado: ProductoMenu) => void;
  onEliminarProducto: (id: number) => void;
}

const CATEGORIAS_BASE = ['Pizzas De Autor', 'Pizzas Tradicionales', 'Combos', 'Bebidas', 'Adiciones'];

export const GestorMenu = ({
  productos,
  onAgregarProducto,
  onEditarProducto,
  onEliminarProducto,
}: GestorMenuProps) => {
  const [idEditando, setIdEditando] = useState<number | null>(null);
  const [nombre, setNombre] = useState('');
  const [precio, setPrecio] = useState('');
  
  const [categoria, setCategoria] = useState('Pizzas De Autor');
  const [nuevaCategoria, setNuevaCategoria] = useState('');
  const [usarNuevaCategoria, setUsarNuevaCategoria] = useState(false);
  const [descripcion, setDescripcion] = useState('');

  // Extraer dinámicamente todas las categorías únicas existentes en el menú
  const categoriasExistentes = Array.from(
    new Set(productos.map((p) => p.categoria || 'Pizzas De Autor'))
  );
  const todasLasCategorias = Array.from(new Set([...CATEGORIAS_BASE, ...categoriasExistentes]));

  const handleSubmit = (e: SyntheticEvent) => {
    e.preventDefault();

    if (!nombre.trim() || !precio || Number(precio) <= 0) {
      alert('⚠️ Por favor ingresa un nombre y precio válidos.');
      return;
    }

    const categoriaFinal = (
      usarNuevaCategoria && nuevaCategoria.trim() ? nuevaCategoria.trim() : categoria
    ) as any;

    if (!categoriaFinal) {
      alert('⚠️ Por favor selecciona o escribe una categoría válida.');
      return;
    }

    if (idEditando !== null) {
      const productoExistente = productos.find((p) => p.id === idEditando);
      if (productoExistente) {
        onEditarProducto({
          ...productoExistente,
          nombre: nombre.trim(),
          precio: Number(precio),
          categoria: categoriaFinal,
          descripcion: descripcion.trim(),
        });
      }
      setIdEditando(null);
    } else {
      const nuevoProducto: ProductoMenu = {
        id: Date.now(),
        nombre: nombre.trim(),
        precio: Number(precio),
        categoria: categoriaFinal,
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
    
    if (todasLasCategorias.includes(prod.categoria)) {
      setCategoria(prod.categoria);
      setUsarNuevaCategoria(false);
    } else {
      setUsarNuevaCategoria(true);
      setNuevaCategoria(prod.categoria);
    }

    setDescripcion(prod.descripcion || '');
  };

  const limpiarFormulario = () => {
    setIdEditando(null);
    setNombre('');
    setPrecio('');
    setCategoria('Pizzas De Autor');
    setNuevaCategoria('');
    setUsarNuevaCategoria(false);
    setDescripcion('');
  };

  const alternarDisponibilidad = (prod: ProductoMenu) => {
    onEditarProducto({
      ...prod,
      disponible: !prod.disponible,
    });
  };

  // Funciones de Edición y Eliminación Global de Categorías
  const handleRenombrarCategoria = (categoriaAntigua: string) => {
    const nueva = prompt(`Renombrar categoría "${categoriaAntigua}" a:`, categoriaAntigua);
    if (!nueva || !nueva.trim() || nueva.trim() === categoriaAntigua) return;

    const categoriaLimpia = nueva.trim();
    productos.forEach((prod) => {
      if (prod.categoria === categoriaAntigua) {
        onEditarProducto({ ...prod, categoria: categoriaLimpia });
      }
    });
    alert(`✅ Categoría actualizada a "${categoriaLimpia}" en todos los productos asociados.`);
  };

  const handleEliminarCategoria = (categoriaAEliminar: string) => {
    if (CATEGORIAS_BASE.includes(categoriaAEliminar)) {
      alert('⚠️ Las categorías base del sistema no se pueden eliminar.');
      return;
    }

    if (
      window.confirm(
        `¿Seguro que deseas eliminar la categoría "${categoriaAEliminar}"?\n\nLos productos asociados pasarán automáticamente a la categoría 'Pizzas De Autor'.`
      )
    ) {
      productos.forEach((prod) => {
        if (prod.categoria === categoriaAEliminar) {
          onEditarProducto({ ...prod, categoria: 'Pizzas De Autor' });
        }
      });
      alert(`🗑️ Categoría "${categoriaAEliminar}" eliminada correctamente.`);
    }
  };

  return (
    <div style={estilos.contenedor}>
      {/* FORMULARIO DE AGREGAR / EDITAR */}
      <form onSubmit={handleSubmit} style={estilos.form}>
        <h3>{idEditando !== null ? '✏️ Editar Producto' : '➕ Agregar Nuevo Producto o Categoría'}</h3>

        <div style={estilos.grid2}>
          <div style={estilos.grupo}>
            <label style={estilos.label}>Nombre del Producto *</label>
            <input
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej: Lasagna Mixta"
              style={estilos.input}
            />
          </div>

          <div style={estilos.grupo}>
            <label style={estilos.label}>Precio ($) *</label>
            <input
              type="number"
              value={precio}
              onChange={(e) => setPrecio(e.target.value)}
              placeholder="Ej: 22000"
              style={estilos.input}
            />
          </div>
        </div>

        <div style={estilos.grid2}>
          <div style={estilos.grupo}>
            <label style={estilos.label}>Categoría</label>
            <select
              value={usarNuevaCategoria ? 'OTRA' : categoria}
              onChange={(e) => {
                if (e.target.value === 'OTRA') {
                  setUsarNuevaCategoria(true);
                } else {
                  setUsarNuevaCategoria(false);
                  setCategoria(e.target.value);
                }
              }}
              style={estilos.input}
            >
              {todasLasCategorias.map((cat) => (
                <option key={cat} value={cat}>
                  📁 {cat}
                </option>
              ))}
              <option value="OTRA">➕ Crear nueva categoría...</option>
            </select>

            {usarNuevaCategoria && (
              <input
                type="text"
                value={nuevaCategoria}
                onChange={(e) => setNuevaCategoria(e.target.value)}
                placeholder="Escribe el nombre de la nueva categoría (Ej: Entradas)"
                style={{ ...estilos.input, marginTop: '8px', borderColor: '#ea580c' }}
                autoFocus
              />
            )}
          </div>

          <div style={estilos.grupo}>
            <label style={estilos.label}>Descripción</label>
            <input
              type="text"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="Ej: Salsa boloñesa, pasta artesanal..."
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

      {/* PANEL DE ADMINISTRACIÓN DE CATEGORÍAS */}
      <div style={estilos.seccionLista}>
        <h3>🏷️ Administrar Categorías Existentes</h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '10px' }}>
          {todasLasCategorias.map((cat) => {
            const esBase = CATEGORIAS_BASE.includes(cat);
            const cantidadProd = productos.filter((p) => p.categoria === cat).length;

            return (
              <div
                key={cat}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  backgroundColor: '#f8fafc',
                  border: '1px solid #cbd5e1',
                  borderRadius: '6px',
                  padding: '6px 12px',
                  fontSize: '13px',
                }}
              >
                <span>
                  <strong>{cat}</strong> ({cantidadProd})
                </span>
                {!esBase && (
                  <div style={{ display: 'flex', gap: '4px', marginLeft: '6px' }}>
                    <button
                      type="button"
                      onClick={() => handleRenombrarCategoria(cat)}
                      style={estilos.btnMiniAccion}
                      title="Editar nombre de categoría"
                    >
                      ✏️
                    </button>
                    <button
                      type="button"
                      onClick={() => handleEliminarCategoria(cat)}
                      style={{ ...estilos.btnMiniAccion, color: '#dc2626' }}
                      title="Eliminar categoría"
                    >
                      🗑️
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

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
                    <td style={estilos.td}>
                      <span style={estilos.badgeCategoria}>{prod.categoria}</span>
                    </td>
                    <td style={estilos.td}>${Number(prod.precio).toLocaleString()}</td>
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
  badgeCategoria: {
    backgroundColor: '#f1f5f9',
    padding: '3px 8px',
    borderRadius: '4px',
    fontSize: '12px',
    fontWeight: 'bold' as const,
    color: '#334155',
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
  btnMiniAccion: {
    backgroundColor: 'transparent',
    border: 'none',
    cursor: 'pointer',
    fontSize: '14px',
    padding: '2px',
  },
};