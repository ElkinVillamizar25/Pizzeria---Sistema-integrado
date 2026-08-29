import { useState, useEffect } from 'react';
import type { RecetaGuardada, ProductoRentabilidad } from '../types/recetas';

export const AnalizadorRentabilidad = () => {
  const [recetasGuardadas, setRecetasGuardadas] = useState<RecetaGuardada[]>([]);
  const [productosAnalizados, setProductosAnalizados] = useState<ProductoRentabilidad[]>(() => {
    const datos = localStorage.getItem('tosca_productos_rentabilidad');
    return datos ? JSON.parse(datos) : [];
  });

  // Formulario para publicar/analizar
  const [idRecetaSeleccionada, setIdRecetaSeleccionada] = useState<string>('');
  const [precioVenta, setPrecioVenta] = useState<string>('');
  const [categoria, setCategoria] = useState<string>('Pizzas Tradicionales');

  // Sincronización con localStorage
  useEffect(() => {
    localStorage.setItem('tosca_productos_rentabilidad', JSON.stringify(productosAnalizados));
  }, [productosAnalizados]);

  // Cargar las recetas costeadas
  useEffect(() => {
    const datosRecetas = localStorage.getItem('tosca_recetas_guardadas');
    if (datosRecetas) {
      setRecetasGuardadas(JSON.parse(datosRecetas));
    }
  }, []);

  // Al seleccionar una receta del desplegable, pre-llenamos con el precio sugerido
  const manejarSeleccionReceta = (idStr: string) => {
    setIdRecetaSeleccionada(idStr);
    const receta = recetasGuardadas.find((r) => r.id === Number(idStr));
    if (receta) {
      setPrecioVenta(receta.precioSugerido.toString());
    } else {
      setPrecioVenta('');
    }
  };

  const agregarAlAnalisis = () => {
    if (!idRecetaSeleccionada || !precioVenta || Number(precioVenta) <= 0) {
      alert('Selecciona una receta e ingresa un precio de venta válido.');
      return;
    }

    const receta = recetasGuardadas.find((r) => r.id === Number(idRecetaSeleccionada));
    if (!receta) return;

    const nuevoProducto: ProductoRentabilidad = {
      id: Date.now(),
      recetaId: receta.id,
      nombreProducto: receta.nombreReceta,
      costoProduccion: receta.costoTotal,
      precioVentaReal: Number(precioVenta),
      categoria,
    };

    setProductosAnalizados([...productosAnalizados, nuevoProducto]);
    setIdRecetaSeleccionada('');
    setPrecioVenta('');
  };

  const eliminarProductoAnalisis = (id: number) => {
    setProductosAnalizados(productosAnalizados.filter((p) => p.id !== id));
  };

  return (
    <div style={{ padding: '20px', maxWidth: '750px', fontFamily: 'sans-serif' }}>
      <h2>📈 Analizador de Rentabilidad y Menú</h2>

      {/* Formulario de Alta */}
      <div style={{ backgroundColor: '#f8fafc', padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '25px' }}>
        <h3>➕ Evaluar Precio de Venta Comercial</h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div>
            <label><strong>Seleccionar Receta Costeada:</strong></label>
            <select
              value={idRecetaSeleccionada}
              onChange={(e) => manejarSeleccionReceta(e.target.value)}
              style={{ width: '100%', padding: '8px', marginTop: '4px', borderRadius: '4px', border: '1px solid #ccc' }}
            >
              <option value="">-- Seleccionar Receta Guardada --</option>
              {recetasGuardadas.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.nombreReceta} (Costo: ${r.costoTotal.toLocaleString()})
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <div style={{ flex: 1 }}>
              <label><strong>Categoría:</strong></label>
              <select
                value={categoria}
                onChange={(e) => setCategoria(e.target.value)}
                style={{ width: '100%', padding: '8px', marginTop: '4px', borderRadius: '4px', border: '1px solid #ccc' }}
              >
                <option value="Pizzas Tradicionales">Pizzas Tradicionales</option>
                <option value="Pizzas Especiales">Pizzas Especiales</option>
                <option value="Bebidas">Bebidas</option>
                <option value="Adicionales">Adicionales</option>
              </select>
            </div>

            <div style={{ flex: 1 }}>
              <label><strong>Precio Venta Real ($):</strong></label>
              <input
                type="number"
                value={precioVenta}
                onChange={(e) => setPrecioVenta(e.target.value)}
                placeholder="Ej: 35000"
                style={{ width: '100%', padding: '8px', marginTop: '4px', borderRadius: '4px', border: '1px solid #ccc' }}
              />
            </div>
          </div>

          <button
            onClick={agregarAlAnalisis}
            style={{
              marginTop: '8px',
              padding: '10px',
              backgroundColor: '#2563eb',
              color: '#fff',
              border: 'none',
              borderRadius: '4px',
              fontWeight: 'bold',
              cursor: 'pointer',
            }}
          >
            📌 Agregar al Panel de Rentabilidad
          </button>
        </div>
      </div>

      {/* Cartelera de Análisis */}
      <h3>📊 Productos en Cartelera ({productosAnalizados.length})</h3>

      {productosAnalizados.length === 0 ? (
        <p style={{ color: '#666' }}>Aún no has agregado productos para analizar su margen.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {productosAnalizados.map((producto) => {
            const gananciaBruta = producto.precioVentaReal - producto.costoProduccion;
            const margenPorcentaje = (gananciaBruta / producto.precioVentaReal) * 100;

            const colorMargen = margenPorcentaje >= 60 ? '#16a34a' : margenPorcentaje >= 40 ? '#d97706' : '#dc2626';

            return (
              <div
                key={producto.id}
                style={{
                  border: '1px solid #e2e8f0',
                  borderRadius: '6px',
                  padding: '14px',
                  backgroundColor: '#fff',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div>
                  <span style={{ fontSize: '12px', color: '#64748b', textTransform: 'uppercase', fontWeight: 'bold' }}>
                    {producto.categoria}
                  </span>
                  <h4 style={{ margin: '2px 0 8px 0' }}>{producto.nombreProducto}</h4>

                  <div style={{ fontSize: '14px', color: '#334155' }}>
                    <span>Costo: <strong>${producto.costoProduccion.toLocaleString()}</strong></span>
                    <span style={{ margin: '0 8px' }}>|</span>
                    <span>Venta: <strong>${producto.precioVentaReal.toLocaleString()}</strong></span>
                  </div>
                </div>

                <div style={{ textAlign: 'right', display: 'flex', alignItems: 'center', gap: '15px' }}>
                  <div>
                    <div style={{ fontSize: '15px', fontWeight: 'bold', color: '#1e293b' }}>
                      +${gananciaBruta.toLocaleString()}
                    </div>
                    <small style={{ color: colorMargen, fontWeight: 'bold' }}>
                      Margen: {margenPorcentaje.toFixed(1)}%
                    </small>
                  </div>

                  <button
                    onClick={() => eliminarProductoAnalisis(producto.id)}
                    style={{
                      backgroundColor: '#ef4444',
                      color: '#fff',
                      border: 'none',
                      padding: '6px 10px',
                      borderRadius: '4px',
                      cursor: 'pointer',
                    }}
                  >
                    🗑️
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};