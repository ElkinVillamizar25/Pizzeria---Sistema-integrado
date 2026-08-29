import { useState, useEffect } from 'react';
import type { Ingrediente, ItemReceta, RecetaGuardada } from '../types/recetas';


export const CreadorReceta = () => {

    const [ingredientesDisponibles, setIngredientesDisponibles] = useState<Ingrediente[]>([]);

    const [nombreReceta, setNombreReceta] = useState('');
    const [itemsReceta, setItemsReceta]  = useState<ItemReceta[]>([]);

    const [idIngredienteSeleccionado, setIdIngredienteSeleccionado] = useState<string>('');
    const [cantidadUsada, setCantidadUsada] = useState<string>('');

    const [recetasGuardadas, setRecetasGuardadas] = useState<RecetaGuardada[]>(() => {
        const datos = localStorage.getItem('tosca_recetas_guardadas');
        return datos ? JSON.parse(datos) : [];
      });
    
      // 2. EFECTO: Sincronizar historial con localStorage ante cualquier cambio
      useEffect(() => {
        localStorage.setItem('tosca_recetas_guardadas', JSON.stringify(recetasGuardadas));
      }, [recetasGuardadas]);

    useEffect(() => {
        const datosIngredientes = localStorage.getItem('ingredientes_tosca');
        if (datosIngredientes) {
            setIngredientesDisponibles(JSON.parse(datosIngredientes));
        }
    },[]);
    
    const agregarItemAReceta = () => {
        if (!idIngredienteSeleccionado || !cantidadUsada || Number(cantidadUsada) <= 0) {
            alert('Selecciona un ingrediente e ingresa una cantidad válida.');
      return;
        }

        const ingredienteEncontrado = ingredientesDisponibles.find(
            (ing) => ing.id === Number(idIngredienteSeleccionado)
          );

          if (!ingredienteEncontrado) return;

          const nuevoItem: ItemReceta = {
            ingrediente: ingredienteEncontrado,
            cantidadUsada: Number(cantidadUsada),
          };
      
          setItemsReceta([...itemsReceta, nuevoItem]);
          setCantidadUsada('');
    };

    const eliminarItemReceta = (idIngrediente: number) => {
        setItemsReceta(itemsReceta.filter((item) => item.ingrediente.id !== idIngrediente));
      };

      const limpiarFormulario = () => {
        setNombreReceta('');
        setItemsReceta([]);
        setIdIngredienteSeleccionado('');
        setCantidadUsada('');
      };

      const costoTotalReceta = itemsReceta.reduce((total, item) => {
        return total + item.ingrediente.precioUnidad * item.cantidadUsada;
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
    
        const nuevaReceta: RecetaGuardada = {
          id: Date.now(),
          nombreReceta,
          items: itemsReceta,
          costoTotal: costoTotalReceta,
          precioSugerido: precioVentaSugerido,
          fechaCreacion: new Date().toLocaleDateString(),
        };
    
        // Inserción inmutable al inicio del historial
        setRecetasGuardadas([nuevaReceta, ...recetasGuardadas]);
    
        // Limpieza de campos
        setNombreReceta('');
        setItemsReceta([]);
        alert('¡Receta guardada exitosamente en el historial!');
      };
    
      // Función para eliminar una receta del historial
      const eliminarRecetaGuardada = (id: number) => {
        setRecetasGuardadas(recetasGuardadas.filter((receta) => receta.id !== id));
      };

      return (
        <div style={{ padding: '20px', maxWidth: '650px', fontFamily: 'sans-serif' }}>
      <h2>🍕 Calculador de Costo de Receta</h2>

      {/* Formulario de Nombre */}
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

      {/* Selector e Insumos */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
        <select
          value={idIngredienteSeleccionado}
          onChange={(e) => setIdIngredienteSeleccionado(e.target.value)}
          style={{ flex: 2, padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
        >
          <option value="">-- Selecciona Insumo --</option>
          {ingredientesDisponibles.map((ing) => (
            <option key={ing.id} value={ing.id}>
              {ing.nombre} (${ing.precioUnidad} / {ing.unidadMedida})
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
          onClick={ agregarItemAReceta }
          style={{ padding: '8px 12px', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
        >
          + Añadir
        </button>
      </div>

      <h3>Ingredientes Receta({itemsReceta.length})</h3>
    {itemsReceta.length === 0 ? (
      <p style={{ color: '#666' }}>No hay ingredientes en el inventario.</p>
    ) : (
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {itemsReceta.map((item) => (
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
            <span>
            <strong>{item.ingrediente.nombre}</strong>
            </span>
            <button
              onClick={() => eliminarItemReceta(item.ingrediente.id)}
              style={{
                backgroundColor: '#dc2626',
                color: '#fff',
                border: 'none',
                padding: '4px 8px',
                borderRadius: '4px',
                cursor: 'pointer',
              }}
            >
              🗑️
            </button>
          </li>
        ))}
      </ul>
        )}
      {/* Resumen del Costo y Botón de Guardado */}
      <div style={{ backgroundColor: '#f8fafc', padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '20px' }}>
        <p style={{ margin: '4px 0' }}>💵 <strong>Costo Total de Producción:</strong> ${costoTotalReceta.toLocaleString()}</p>
        <p style={{ margin: '4px 0', color: '#16a34a' }}>🏷️ <strong>Precio Sugerido (300%):</strong> ${precioVentaSugerido.toLocaleString()}</p>

        <button
          onClick={guardarRecetaFinal}
          style={{
            marginTop: '10px',
            width: '100%',
            padding: '10px',
            backgroundColor: '#16a34a',
            color: '#fff',
            border: 'none',
            borderRadius: '4px',
            fontWeight: 'bold',
            cursor: 'pointer',
          }}
        >
          💾 Guardar Receta en Historial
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

      {/* 4. HISTORIAL DE RECETAS GUARDADAS */}
      <h3>📜 Recetas Guardadas ({recetasGuardadas.length})</h3>
      {recetasGuardadas.length === 0 ? (
        <p style={{ color: '#666' }}>Aún no has guardado recetas en el historial.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {recetasGuardadas.map((receta) => (
            <div
              key={receta.id}
              style={{
                border: '1px solid #e2e8f0',
                padding: '12px',
                borderRadius: '6px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                backgroundColor: '#fff',
              }}
            >
              <div>
                <strong>{receta.nombreReceta}</strong> ({receta.fechaCreacion})
                <br />
                <small style={{ color: '#555' }}>
                  Costo: ${receta.costoTotal.toLocaleString()} | Sugerido: ${receta.precioSugerido.toLocaleString()}
                </small>
              </div>
              <button
                onClick={() => eliminarRecetaGuardada(receta.id)}
                style={{ backgroundColor: '#dc2626', color: '#fff', border: 'none', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer' }}
              >
                🗑️
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
      );
};