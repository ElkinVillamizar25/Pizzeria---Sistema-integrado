import { useState, useEffect } from 'react';
import type { Ingrediente, ItemReceta, RecetaGuardada } from '../types/recetas';

export const CreadorReceta = () => {
  const [ingredientesDisponibles, setIngredientesDisponibles] = useState<Ingrediente[]>([]);

  const [nombreReceta, setNombreReceta] = useState('');
  const [itemsReceta, setItemsReceta] = useState<ItemReceta[]>([]);

  const [idIngredienteSeleccionado, setIdIngredienteSeleccionado] = useState<string>('');
  const [cantidadUsada, setCantidadUsada] = useState<string>('');

  const [idRecetaEnEdicion, setIdRecetaEnEdicion] = useState<number | null>(null);
  const [idRecetaVisualizando, setIdRecetaVisualizando] = useState<number | null>(null);

  const [recetasGuardadas, setRecetasGuardadas] = useState<RecetaGuardada[]>(() => {
    const datos = localStorage.getItem('tosca_recetas_guardadas');
    return datos ? JSON.parse(datos) : [];
  });

  // 1. Guardar en localStorage las recetas
  useEffect(() => {
    localStorage.setItem('tosca_recetas_guardadas', JSON.stringify(recetasGuardadas));
  }, [recetasGuardadas]);

  // 2. Cargar ingredientes del inventario (Usa siempre 'ingredientes_tosca')
  useEffect(() => {
    const datosIngredientes = localStorage.getItem('ingredientes_tosca');
    if (datosIngredientes) {
      try {
        setIngredientesDisponibles(JSON.parse(datosIngredientes));
      } catch (e) {
        console.error("Error al cargar ingredientes", e);
      }
    }
  }, []);

  const agregarItemAReceta = () => {
    const cant = parseFloat(cantidadUsada);

    if (!idIngredienteSeleccionado || isNaN(cant) || cant <= 0) {
      alert('Selecciona un ingrediente e ingresa una cantidad válida.');
      return;
    }

    const ingEncontrado = ingredientesDisponibles.find(
      (ing) => Number(ing.id) === Number(idIngredienteSeleccionado)
    );

    if (!ingEncontrado) return;

    // Crear un item nuevo asegurando que el precio sea numérico
    const nuevoItem: ItemReceta = {
      ingrediente: {
        ...ingEncontrado,
        precioUnidad: Number(ingEncontrado.precioUnidad) || 0
      },
      cantidadUsada: cant,
    };

    // Actualizar de forma inmutable para forzar el re-render inmediato de React
    setItemsReceta((prev) => [...prev, nuevoItem]);

    setCantidadUsada('');
    setIdIngredienteSeleccionado('');
  };

  const eliminarItemReceta = (idIngrediente: number) => {
    setItemsReceta((prev) => prev.filter((item) => item.ingrediente.id !== idIngrediente));
  };

  const limpiarFormulario = () => {
    setNombreReceta('');
    setItemsReceta([]);
    setIdIngredienteSeleccionado('');
    setCantidadUsada('');
    setIdRecetaEnEdicion(null);
  };

  // CÁLCULO EN VIVO: Se ejecuta automáticamente en CADA cambio de itemsReceta
  const costoTotalReceta = itemsReceta.reduce((acc, item) => {
    const p = Number(item.ingrediente.precioUnidad) || 0;
    const c = Number(item.cantidadUsada) || 0;
    return acc + p * c;
  }, 0);

  const precioVentaSugerido = costoTotalReceta * 3;

  const guardarRecetaFinal = () => {
    if (!nombreReceta.trim()) {
      alert('Por favor ingresa un nombre para la receta.');
      return;
    }
    if (itemsReceta.length === 0) {
      alert('Añade al menos un ingrediente a la receta.');
      return;
    }

    if (idRecetaEnEdicion !== null) {
      // Actualización de receta existente
      setRecetasGuardadas((prev) =>
        prev.map((receta) =>
          receta.id === idRecetaEnEdicion
            ? {
                ...receta,
                nombreReceta,
                items: itemsReceta,
                costoTotal: costoTotalReceta,
                precioSugerido: precioVentaSugerido,
              }
            : receta
        )
      );
      alert('¡Receta actualizada con éxito!');
    } else {
      // Nueva receta
      const nuevaReceta: RecetaGuardada = {
        id: Date.now(),
        nombreReceta,
        items: itemsReceta,
        costoTotal: costoTotalReceta,
        precioSugerido: precioVentaSugerido,
        fechaCreacion: new Date().toLocaleDateString(),
      };
      setRecetasGuardadas((prev) => [nuevaReceta, ...prev]);
      alert('¡Receta guardada exitosamente en el historial!');
    }

    limpiarFormulario();
  };

  const cargarRecetaParaEditar = (e: React.MouseEvent, receta: RecetaGuardada) => {
    e.stopPropagation();
    setIdRecetaEnEdicion(receta.id);
    setNombreReceta(receta.nombreReceta);
    setItemsReceta(receta.items);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const alternarVisualizacionReceta = (id: number) => {
    setIdRecetaVisualizando((prev) => (prev === id ? null : id));
  };

  const eliminarRecetaGuardada = (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    if (idRecetaEnEdicion === id) limpiarFormulario();
    if (idRecetaVisualizando === id) setIdRecetaVisualizando(null);
    setRecetasGuardadas((prev) => prev.filter((r) => r.id !== id));
  };

  return (
    <div style={{ padding: '20px', maxWidth: '650px', fontFamily: 'sans-serif' }}>
      <h2>🍕 Calculador de Costo de Receta</h2>

      {idRecetaEnEdicion && (
        <div style={{ padding: '10px', backgroundColor: '#e0f2fe', color: '#0369a1', borderRadius: '6px', marginBottom: '15px', fontWeight: 'bold', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>✏️ Editando receta guardada...</span>
          <button onClick={limpiarFormulario} style={{ backgroundColor: '#0284c7', color: '#fff', border: 'none', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer', fontSize: '12px' }}>
            Cancelar Edición
          </button>
        </div>
      )}

      {/* Nombre de Receta */}
      <div style={{ marginBottom: '15px' }}>
        <label><strong>Nombre de la Receta / Producto:</strong></label>
        <input
          type="text"
          placeholder="Ej: Pizza La Traviesa 30cm"
          value={nombreReceta}
          onChange={(e) => setNombreReceta(e.target.value)}
          style={{ width: '100%', padding: '8px', marginTop: '5px', borderRadius: '4px', border: '1px solid #ccc' }}
        />
      </div>

      {/* Selector de Insumos */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
        <select
          value={idIngredienteSeleccionado}
          onChange={(e) => setIdIngredienteSeleccionado(e.target.value)}
          style={{ flex: 2, padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
        >
          <option value="">-- Selecciona Insumo --</option>
          {ingredientesDisponibles.map((ing) => (
            <option key={ing.id} value={ing.id}>
              {ing.nombre} (${Number(ing.precioUnidad).toLocaleString()} / {ing.unidadMedida})
            </option>
          ))}
        </select>

        <input
          type="number"
          placeholder="Cantidad"
          value={cantidadUsada}
          onChange={(e) => setCantidadUsada(e.target.value)}
          style={{ flex: 1, padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
        />

        <button
          onClick={agregarItemAReceta}
          style={{ padding: '8px 12px', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}
        >
          + Añadir
        </button>
      </div>

      {/* Lista Borrador de Ingredientes */}
      <h3>Ingredientes Receta ({itemsReceta.length})</h3>
      {itemsReceta.length === 0 ? (
        <p style={{ color: '#666' }}>No hay ingredientes en el borrador.</p>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0, marginBottom: '20px' }}>
          {itemsReceta.map((item) => {
            const subtotal = (Number(item.ingrediente.precioUnidad) || 0) * (Number(item.cantidadUsada) || 0);
            return (
              <li
                key={item.ingrediente.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '10px',
                  borderBottom: '1px solid #eee',
                }}
              >
                <div>
                  <strong>{item.ingrediente.nombre}</strong>
                  <br />
                  <small style={{ color: '#666' }}>
                    {item.cantidadUsada} {item.ingrediente.unidadMedida} x ${item.ingrediente.precioUnidad} = ${subtotal.toLocaleString()}
                  </small>
                </div>
                <button
                  onClick={() => eliminarItemReceta(item.ingrediente.id)}
                  style={{ backgroundColor: '#dc2626', color: '#fff', border: 'none', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer' }}
                >
                  🗑️
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {/* ACUMULADOR EN VIVO REPETIDO EN LA TARJETA DE RESUMEN */}
      <div style={{ backgroundColor: '#f8fafc', padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '20px' }}>
        <p style={{ margin: '4px 0', fontSize: '18px' }}>
          💵 <strong>Costo Total de Producción:</strong> <span style={{ color: '#2563eb', fontWeight: 'bold' }}>${costoTotalReceta.toLocaleString()}</span>
        </p>
        <p style={{ margin: '4px 0', color: '#16a34a', fontSize: '18px' }}>
          🏷️ <strong>Precio Sugerido (300%):</strong> <strong>${precioVentaSugerido.toLocaleString()}</strong>
        </p>

        <div style={{ display: 'flex', gap: '10px', marginTop: '14px' }}>
          <button
            onClick={guardarRecetaFinal}
            style={{
              flex: 2,
              padding: '10px',
              backgroundColor: idRecetaEnEdicion ? '#0284c7' : '#16a34a',
              color: '#fff',
              border: 'none',
              borderRadius: '4px',
              fontWeight: 'bold',
              cursor: 'pointer',
            }}
          >
            {idRecetaEnEdicion ? '🔄 Guardar Cambios de Receta' : '💾 Guardar Receta en Historial'}
          </button>

          <button
            onClick={limpiarFormulario}
            style={{
              flex: 1,
              padding: '10px',
              backgroundColor: '#64748b',
              color: '#fff',
              border: 'none',
              borderRadius: '4px',
              fontWeight: 'bold',
              cursor: 'pointer',
            }}
          >
            🧹 Limpiar
          </button>
        </div>
      </div>

      {/* Historial de Recetas */}
      <h3>📜 Recetas Guardadas ({recetasGuardadas.length})</h3>
      {recetasGuardadas.length === 0 ? (
        <p style={{ color: '#666' }}>Aún no has guardado recetas en el historial.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {recetasGuardadas.map((receta) => {
            const estaDesplegada = idRecetaVisualizando === receta.id;

            return (
              <div
                key={receta.id}
                style={{
                  border: '1px solid #e2e8f0',
                  borderRadius: '6px',
                  backgroundColor: '#fff',
                  overflow: 'hidden',
                }}
              >
                <div
                  onClick={() => alternarVisualizacionReceta(receta.id)}
                  style={{
                    padding: '12px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    cursor: 'pointer',
                  }}
                >
                  <div>
                    <strong>{receta.nombreReceta}</strong> ({receta.fechaCreacion})
                    <br />
                    <small style={{ color: '#555' }}>
                      Costo: ${receta.costoTotal.toLocaleString()} | Sugerido: ${receta.precioSugerido.toLocaleString()}
                    </small>
                  </div>

                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button
                      onClick={() => alternarVisualizacionReceta(receta.id)}
                      style={{ backgroundColor: '#e2e8f0', border: 'none', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer', fontSize: '12px' }}
                    >
                      {estaDesplegada ? '🙈 Ocultar' : '👁️ Ver Insumos'}
                    </button>

                    <button
                      onClick={(e) => cargarRecetaParaEditar(e, receta)}
                      style={{ backgroundColor: '#f59e0b', color: '#fff', border: 'none', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px' }}
                    >
                      ✏️ Editar
                    </button>

                    <button
                      onClick={(e) => eliminarRecetaGuardada(e, receta.id)}
                      style={{ backgroundColor: '#dc2626', color: '#fff', border: 'none', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer', fontSize: '12px' }}
                    >
                      🗑️
                    </button>
                  </div>
                </div>

                {/* Vista Previa en Solo Lectura */}
                {estaDesplegada && (
                  <div style={{ backgroundColor: '#f8fafc', padding: '10px 14px', borderTop: '1px solid #e2e8f0', fontSize: '13px' }}>
                    <p style={{ margin: '0 0 6px 0', fontWeight: 'bold' }}>📋 Insumos de la Receta:</p>
                    <ul style={{ margin: 0, paddingLeft: '20px' }}>
                      {receta.items.map((item, idx) => (
                        <li key={idx}>
                          {item.ingrediente.nombre} - {item.cantidadUsada} {item.ingrediente.unidadMedida} (${item.ingrediente.precioUnidad}/u)
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};