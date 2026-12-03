import { useState, useEffect, type SyntheticEvent } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import type {
  DatosCliente,
  ItemCarrito,
  ClientePizzeria,
  ProductoMenu,
  CanalPedido,
} from './types/pizzeria';
import { FormularioCliente } from './components/FormularioCliente';
import { MenuProductos } from './components/MenuProductos';
import { GestorMesas } from './components/GestorMesa';
import { ListaPedidos, type Pedido } from './components/ListaPedidos';
import { GestorIngredientes } from './components/GestorIngredientes';
import { CreadorReceta } from './components/CreadorReceta';
import { AnalizadorRentabilidad } from './components/AnalizadorRentabilidad';
import { GestorMenu } from './components/GestorMenu';
import { ReporteDiario } from './components/ReporteDiario';

// Módulo de Clientes Frecuentes
import { FormularioClientePizzeria } from './components/clientes/FormularioClientePizzeria';
import { ListaClientesPizzeria } from './components/clientes/ListaClientesPizzeria';

const CLAVE_LOCALSTORAGE_CLIENTES = 'TOSCA_PIZZA_CLIENTES_V1';
const CLAVE_LOCALSTORAGE_PRODUCTOS = 'TOSCA_PIZZA_PRODUCTOS_V1';
const CLAVE_LOCALSTORAGE_PEDIDOS = 'TOSCA_PIZZA_PEDIDOS_DIA_V1';

const MENU_INICIAL: ProductoMenu[] = [
  { id: 1, nombre: 'Pizza La Traviesa', precio: 38000, categoria: 'Pizzas De Autor', disponible: true },
  { id: 2, nombre: 'Jamon Y Queso', precio: 17000, categoria: 'Pizzas Tradicionales', disponible: true },
  { id: 3, nombre: 'Kola Román 1.5L', precio: 6000, categoria: 'Bebidas', disponible: true },
  { id: 4, nombre: 'Quatro 1.5L', precio: 6000, categoria: 'Bebidas', disponible: true },
  { id: 5, nombre: 'Maíz Tierno', precio: 3000, categoria: 'Adiciones', disponible: true },
  { id: 6, nombre: 'Tocineta Extra', precio: 4500, categoria: 'Adiciones', disponible: true },
];

// Función auxiliar blindada para calcular el subtotal real de cada ítem
const calcularSubtotalItem = (item: ItemCarrito): number => {
  const precioBase = Number(item.producto?.precio || 0);
  const sumaAdiciones = (item.adiciones || []).reduce(
    (acc, ad) => acc + Number(ad?.precio || 0),
    0
  );
  const cantidad = Number(item.cantidad || 1);
  return (precioBase + sumaAdiciones) * cantidad;
};

export function App() {
  const [cliente, setCliente] = useState<DatosCliente | null>(null);
  const [carrito, setCarrito] = useState<ItemCarrito[]>([]);
  const [enviando, setEnviando] = useState<boolean>(false);
  const [itemEnEdicion, setItemEnEdicion] = useState<ItemCarrito | null>(null);

  // Estados de Entrega y Domicilio
  const [tipoEntrega, setTipoEntrega] = useState<CanalPedido>('Domicilio');
  const [costoDomicilio, setCostoDomicilio] = useState<string>('');

  const [historialPedidos, setHistorialPedidos] = useState<Pedido[]>(() => {
    const guardados = localStorage.getItem(CLAVE_LOCALSTORAGE_PEDIDOS);
    if (!guardados) return [];
    try {
      return JSON.parse(guardados);
    } catch {
      return [];
    }
  });

  const [clientes, setClientes] = useState<ClientePizzeria[]>(() => {
    const guardados = localStorage.getItem(CLAVE_LOCALSTORAGE_CLIENTES);
    if (!guardados) return [];
    try {
      return JSON.parse(guardados);
    } catch {
      return [];
    }
  });

  const [productos, setProductos] = useState<ProductoMenu[]>(() => {
    const guardados = localStorage.getItem(CLAVE_LOCALSTORAGE_PRODUCTOS);
    if (!guardados) return MENU_INICIAL;
    try {
      return JSON.parse(guardados);
    } catch {
      return MENU_INICIAL;
    }
  });

  useEffect(() => {
    localStorage.setItem(CLAVE_LOCALSTORAGE_PRODUCTOS, JSON.stringify(productos));
  }, [productos]);

  useEffect(() => {
    localStorage.setItem(CLAVE_LOCALSTORAGE_CLIENTES, JSON.stringify(clientes));
  }, [clientes]);

  useEffect(() => {
    localStorage.setItem(CLAVE_LOCALSTORAGE_PEDIDOS, JSON.stringify(historialPedidos));
  }, [historialPedidos]);

  const location = useLocation();

  const handleAgregarProducto = (nuevo: ProductoMenu) => {
    setProductos((prev) => [nuevo, ...prev]);
  };

  const handleEditarProducto = (editado: ProductoMenu) => {
    setProductos((prev) => prev.map((p) => (p.id === editado.id ? editado : p)));
  };

  const handleEliminarProducto = (id: number) => {
    setProductos((prev) => prev.filter((p) => p.id !== id));
  };

  const obtenerEstiloLink = (path: string) => {
    const esActivo = location.pathname === path;
    return {
      padding: '12px 16px',
      textDecoration: 'none',
      borderBottom: esActivo ? '3px solid #3b82f6' : '3px solid transparent',
      color: esActivo ? '#60a5fa' : '#9ca3af',
      fontWeight: esActivo ? 'bold' : 'normal',
      fontSize: '15px',
      display: 'inline-block',
    };
  };

  const handleAgregarCliente = (nuevoCliente: ClientePizzeria) => {
    setClientes((prev) => [nuevoCliente, ...prev]);
  };

  const handleEliminarCliente = (id: string) => {
    setClientes((prev) => prev.filter((cli) => cli.id !== id));
  };

  const handleIncrementarPedido = (id: string) => {
    setClientes((prev) =>
      prev.map((cli) => {
        if (cli.id === id) {
          const nuevosPedidos = cli.totalPedidos + 1;
          return {
            ...cli,
            totalPedidos: nuevosPedidos,
            esVip: nuevosPedidos >= 5,
          };
        }
        return cli;
      })
    );
  };

  const handleAgregarAlCarrito = (nuevoItem: ItemCarrito) => {
    const cantidadNormalizada = Number(nuevoItem.cantidad || 1);
    const itemNormalizado: ItemCarrito = {
      ...nuevoItem,
      cantidad: cantidadNormalizada,
      adiciones: nuevoItem.adiciones || [],
    };
    itemNormalizado.subtotal = calcularSubtotalItem(itemNormalizado);

    setCarrito((pre) => {
      const existeIndice = pre.findIndex((item) => {
        const mismaPizza = item.producto.id === itemNormalizado.producto.id;
        const mismasAdiciones =
          (item.adiciones?.length || 0) === (itemNormalizado.adiciones?.length || 0) &&
          (item.adiciones || []).every((ad) =>
            (itemNormalizado.adiciones || []).some((nad) => nad.id === ad.id)
          );
        return mismaPizza && mismasAdiciones;
      });

      if (existeIndice !== -1) {
        const copia = [...pre];
        const existente = copia[existeIndice];
        const nuevaCantidad = existente.cantidad + itemNormalizado.cantidad;
        const actualizado: ItemCarrito = {
          ...existente,
          cantidad: nuevaCantidad,
        };
        actualizado.subtotal = calcularSubtotalItem(actualizado);
        copia[existeIndice] = actualizado;
        return copia;
      }

      return [...pre, itemNormalizado];
    });
  };

  const handleEliminarItemCarrito = (idUnico: string) => {
    setCarrito((prev) => prev.filter((item) => item.idUnico !== idUnico));
  };

  const handleCambiarCantidadItem = (idUnico: string, cambio: number) => {
    setCarrito((prev) =>
      prev
        .map((item) => {
          if (item.idUnico === idUnico) {
            const nuevaCantidad = item.cantidad + cambio;
            if (nuevaCantidad <= 0) return null;

            const actualizado: ItemCarrito = {
              ...item,
              cantidad: nuevaCantidad,
            };
            actualizado.subtotal = calcularSubtotalItem(actualizado);
            return actualizado;
          }
          return item;
        })
        .filter((item): item is ItemCarrito => item !== null)
    );
  };

  const handleGuardarEdicionItem = (adicionesActualizadas: ProductoMenu[]) => {
    if (!itemEnEdicion) return;

    const itemActualizado: ItemCarrito = {
      ...itemEnEdicion,
      adiciones: adicionesActualizadas,
    };
    itemActualizado.subtotal = calcularSubtotalItem(itemActualizado);

    setCarrito((prev) =>
      prev.map((item) => (item.idUnico === itemEnEdicion.idUnico ? itemActualizado : item))
    );
    setItemEnEdicion(null);
  };

  // Cálculo exacto y actualizado en tiempo real de todos los ítems del carrito
  const totalVentaPizzeria = carrito.reduce((acc, item) => acc + calcularSubtotalItem(item), 0);
  const valorDomicilioNumerico =
    tipoEntrega === 'Domicilio' ? Math.max(0, Number(costoDomicilio || 0)) : 0;
  const totalACobrarCliente = totalVentaPizzeria + valorDomicilioNumerico;

  const handleFinalizarPedido = async (e: SyntheticEvent) => {
    e.preventDefault();
    if (!cliente || carrito.length === 0) return;

    setEnviando(true);
    try {
      const itemsConSubtotalesExactos = carrito.map((item) => ({
        ...item,
        subtotal: calcularSubtotalItem(item),
      }));

      const totalExactoVenta = itemsConSubtotalesExactos.reduce(
        (acc, item) => acc + item.subtotal,
        0
      );

      const nuevoPedido: Pedido = {
        id: Date.now(),
        fecha: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        cliente: {
          ...cliente,
          tipoEntrega,
          costoDomicilio: valorDomicilioNumerico,
        },
        items: itemsConSubtotalesExactos,
        total: totalExactoVenta, // Venta neta de la pizzería (excluye domicilio)
        tipoEntrega,
        costoDomicilio: valorDomicilioNumerico,
        metodoPago: cliente.metodoPago,
        estado: 'Pendiente',
        fechaCreacion: Date.now(),
      };

      setHistorialPedidos((prev) => [nuevoPedido, ...prev]);
      setCarrito([]);
      setCostoDomicilio('');
      alert(
        `¡Pedido enviado a cocina con éxito!\nVenta Pizzería: $${totalExactoVenta.toLocaleString()}\nDomicilio: $${valorDomicilioNumerico.toLocaleString()}\nTotal con Domicilio: $${totalACobrarCliente.toLocaleString()}`
      );
    } catch (err) {
      alert('Error registrando el pedido');
    } finally {
      setEnviando(false);
    }
  };

  const handleCambiarEstado = (idPedido: number, nuevoEstado: Pedido['estado']) => {
    setHistorialPedidos((prev) =>
      prev.map((ped) => (ped.id === idPedido ? { ...ped, estado: nuevoEstado } : ped))
    );
  };

  const handleReiniciarJornada = () => {
    setHistorialPedidos([]);
    localStorage.removeItem(CLAVE_LOCALSTORAGE_PEDIDOS);
  };

  const listaAdicionesMenu = productos.filter(
    (p) => p.categoria.toLowerCase() === 'adiciones' && p.disponible
  );

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '20px', fontFamily: 'sans-serif' }}>
      <header style={{ textAlign: 'center', marginBottom: '20px' }}>
        <h1>🍕 Tosca Pizza - Sistema Integrado</h1>
      </header>

      {/* BARRA DE NAVEGACIÓN */}
      <nav style={estilos.navegacion}>
        <Link to="/" style={obtenerEstiloLink('/')}>🍕 Hacer Pedido</Link>
        <Link to="/menu" style={obtenerEstiloLink('/menu')}>🍕 Gestor Menú</Link>
        <Link to="/mesas" style={obtenerEstiloLink('/mesas')}>📋 Control de Mesas</Link>
        <Link to="/cocina" style={obtenerEstiloLink('/cocina')}>👨‍🍳 Cocina ({historialPedidos.length})</Link>
        <Link to="/reporte" style={obtenerEstiloLink('/reporte')}>📈 Reporte Diario</Link>
        <Link to="/clientes" style={obtenerEstiloLink('/clientes')}>👥 Clientes ({clientes.length})</Link>
        <Link to="/ingredientes" style={obtenerEstiloLink('/ingredientes')}>🥛 Costeador</Link>
        <Link to="/calculador" style={obtenerEstiloLink('/calculador')}>🧮 Crear Receta</Link>
        <Link to="/analizador" style={obtenerEstiloLink('/analizador')}>📊 Rentabilidad</Link>
      </nav>

      <Routes>
        {/* RUTA 1: VISTA DE TOMA DE PEDIDOS (INICIO) */}
        <Route
          path="/"
          element={
            <div>
              {!cliente ? (
                <FormularioCliente onGuardarCliente={(datos) => setCliente(datos)} />
              ) : (
                <div style={estilos.bannerCliente}>
                  <span>
                    👤 <strong>{cliente.nombre}</strong> (📞 {cliente.telefono}) - {cliente.direccion} - 💳 Pago:{' '}
                    {cliente.metodoPago || 'Efectivo'}
                  </span>
                  <button onClick={() => setCliente(null)} style={estilos.btnEditarCliente}>
                    Editar Datos
                  </button>
                </div>
              )}

              <hr style={{ margin: '20px 0' }} />

              <MenuProductos
                productos={productos}
                onAgregarAlCarrito={handleAgregarAlCarrito}
              />

              <hr style={{ margin: '20px 0' }} />

              <h2>🛒 Carrito de Compras ({carrito.reduce((acc, i) => acc + i.cantidad, 0)} ítems)</h2>
              {carrito.length === 0 ? (
                <p style={{ color: '#6b7280' }}>El carrito está vacío.</p>
              ) : (
                <div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
                    {carrito.map((item) => {
                      const esEditable =
                        item.producto.categoria.toLowerCase().includes('pizza') ||
                        item.producto.categoria.toLowerCase().includes('combo');
                      const subtotalCalculado = calcularSubtotalItem(item);

                      return (
                        <div
                          key={item.idUnico}
                          style={{
                            border: '1px solid #e5e7eb',
                            borderRadius: '8px',
                            padding: '12px 16px',
                            backgroundColor: '#ffffff',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                          }}
                        >
                          <div>
                            <div style={{ fontWeight: 'bold', fontSize: '16px', color: '#1f2937' }}>
                              {item.producto.nombre}{' '}
                              <span style={{ fontSize: '13px', fontWeight: 'normal', color: '#64748b' }}>
                                (${Number(item.producto.precio).toLocaleString()} c/u)
                              </span>
                            </div>
                            {item.adiciones && item.adiciones.length > 0 && (
                              <div style={{ fontSize: '13px', color: '#ea580c', marginTop: '2px' }}>
                                └ Adiciones:{' '}
                                {item.adiciones
                                  .map((a) => `${a.nombre} (+$${Number(a.precio).toLocaleString()})`)
                                  .join(', ')}
                              </div>
                            )}
                            <div style={{ fontSize: '14px', color: '#16a34a', fontWeight: 'bold', marginTop: '4px' }}>
                              Subtotal ({item.cantidad}x): ${subtotalCalculado.toLocaleString()}
                            </div>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #d1d5db', borderRadius: '4px' }}>
                              <button
                                onClick={() => handleCambiarCantidadItem(item.idUnico, -1)}
                                style={estilos.btnContador}
                              >
                                -
                              </button>
                              <span style={{ padding: '0 10px', fontWeight: 'bold' }}>{item.cantidad}</span>
                              <button
                                onClick={() => handleCambiarCantidadItem(item.idUnico, 1)}
                                style={estilos.btnContador}
                              >
                                +
                              </button>
                            </div>

                            {esEditable && (
                              <button
                                onClick={() => setItemEnEdicion(item)}
                                style={estilos.btnEditarItem}
                              >
                                ✏️ Editar
                              </button>
                            )}

                            <button
                              onClick={() => handleEliminarItemCarrito(item.idUnico)}
                              style={estilos.btnEliminarItem}
                            >
                              🗑️
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* SELECTOR DE TIPO DE ENTREGA Y TARIFAS RÁPIDAS DE DOMICILIO */}
                  <div
                    style={{
                      backgroundColor: '#f8fafc',
                      border: '1px solid #cbd5e1',
                      borderRadius: '8px',
                      padding: '16px',
                      marginBottom: '16px',
                    }}
                  >
                    <div style={{ fontWeight: 'bold', marginBottom: '10px', color: '#1e293b' }}>
                      🚚 Modalidad de Entrega:
                    </div>

                    <div style={{ display: 'flex', gap: '10px', marginBottom: tipoEntrega === 'Domicilio' ? '14px' : '0' }}>
                      <button
                        type="button"
                        onClick={() => setTipoEntrega('Domicilio')}
                        style={{
                          flex: 1,
                          padding: '10px',
                          borderRadius: '6px',
                          border: tipoEntrega === 'Domicilio' ? '2px solid #ea580c' : '1px solid #cbd5e1',
                          backgroundColor: tipoEntrega === 'Domicilio' ? '#fff7ed' : '#ffffff',
                          fontWeight: 'bold',
                          color: tipoEntrega === 'Domicilio' ? '#c2410c' : '#475569',
                          cursor: 'pointer',
                        }}
                      >
                        🛵 Domicilio
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setTipoEntrega('Para Llevar');
                          setCostoDomicilio('');
                        }}
                        style={{
                          flex: 1,
                          padding: '10px',
                          borderRadius: '6px',
                          border: tipoEntrega === 'Para Llevar' ? '2px solid #2563eb' : '1px solid #cbd5e1',
                          backgroundColor: tipoEntrega === 'Para Llevar' ? '#eff6ff' : '#ffffff',
                          fontWeight: 'bold',
                          color: tipoEntrega === 'Para Llevar' ? '#1d4ed8' : '#475569',
                          cursor: 'pointer',
                        }}
                      >
                        🛍️ Pasar a Recoger
                      </button>
                    </div>

                    {tipoEntrega === 'Domicilio' && (
                      <div>
                        <label style={{ fontSize: '13px', fontWeight: 'bold', color: '#334155', display: 'block', marginBottom: '6px' }}>
                          Tarifa de Domicilio:
                        </label>
                        
                        {/* BOTONES RÁPIDOS DE TARIFA */}
                        <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
                          {[3000, 4000, 5000].map((tarifa) => (
                            <button
                              key={tarifa}
                              type="button"
                              onClick={() => setCostoDomicilio(tarifa.toString())}
                              style={{
                                flex: 1,
                                padding: '6px',
                                borderRadius: '4px',
                                border: Number(costoDomicilio) === tarifa ? '2px solid #16a34a' : '1px solid #cbd5e1',
                                backgroundColor: Number(costoDomicilio) === tarifa ? '#f0fdf4' : '#ffffff',
                                fontWeight: 'bold',
                                color: Number(costoDomicilio) === tarifa ? '#166534' : '#334155',
                                cursor: 'pointer',
                                fontSize: '13px',
                              }}
                            >
                              ${tarifa.toLocaleString()}
                            </button>
                          ))}
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
                          <span style={{ fontSize: '13px', color: '#64748b' }}>Otro valor personalizado ($):</span>
                          <input
                            type="number"
                            min="0"
                            step="500"
                            value={costoDomicilio}
                            onChange={(e) => setCostoDomicilio(e.target.value)}
                            placeholder="Ej: 3500"
                            style={{
                              padding: '8px 12px',
                              borderRadius: '6px',
                              border: '1px solid #94a3b8',
                              fontSize: '14px',
                              width: '140px',
                              textAlign: 'right',
                              fontWeight: 'bold',
                            }}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* RESUMEN DISCRIMINADO DE TOTALES EN TIEMPO REAL */}
                  <div
                    style={{
                      backgroundColor: '#ffffff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '8px',
                      padding: '14px 18px',
                      marginBottom: '16px',
                      textAlign: 'right',
                    }}
                  >
                    <div style={{ fontSize: '15px', color: '#475569', marginBottom: '4px' }}>
                      Subtotal Productos (Pizzería): <strong>${totalVentaPizzeria.toLocaleString()}</strong>
                    </div>
                    {tipoEntrega === 'Domicilio' && (
                      <div style={{ fontSize: '15px', color: '#ea580c', marginBottom: '6px' }}>
                        Servicio Domicilio (Domiciliario):{' '}
                        <strong>+${valorDomicilioNumerico.toLocaleString()}</strong>
                      </div>
                    )}
                    <div style={{ fontSize: '21px', fontWeight: 'bold', color: '#0f172a', borderTop: '1px solid #e2e8f0', paddingTop: '8px' }}>
                      Total con Domicilio: ${totalACobrarCliente.toLocaleString()}
                    </div>
                  </div>

                  <button
                    onClick={handleFinalizarPedido}
                    disabled={!cliente || enviando}
                    style={{
                      ...estilos.btnFinalizar,
                      backgroundColor: !cliente || enviando ? '#ccc' : '#e65100',
                    }}
                  >
                    {enviando
                      ? 'Enviando Pedido...'
                      : `Confirmar y Enviar Pedido (Cobrar $${totalACobrarCliente.toLocaleString()})`}
                  </button>
                </div>
              )}
            </div>
          }
        />

        {/* RUTA 2: GESTOR DE MENÚ */}
        <Route
          path="/menu"
          element={
            <GestorMenu
              productos={productos}
              onAgregarProducto={handleAgregarProducto}
              onEditarProducto={handleEditarProducto}
              onEliminarProducto={handleEliminarProducto}
            />
          }
        />

        {/* RUTA 3: GESTIÓN DE MESAS */}
        <Route path="/mesas" element={<GestorMesas />} />

        {/* RUTA 4: VISTA DE COCINA / PEDIDOS */}
        <Route
          path="/cocina"
          element={
            <ListaPedidos
              pedidos={historialPedidos}
              onCambiarEstadoPedido={handleCambiarEstado}
            />
          }
        />

        {/* RUTA 5: REPORTE DIARIO Y CIERRE DE CAJA */}
        <Route
          path="/reporte"
          element={
            <ReporteDiario
              pedidos={historialPedidos}
              onReiniciarJornada={handleReiniciarJornada}
            />
          }
        />

        {/* RUTA 6: DIRECTORIO DE CLIENTES */}
        <Route
          path="/clientes"
          element={
            <div>
              <FormularioClientePizzeria onAgregarCliente={handleAgregarCliente} />
              <ListaClientesPizzeria
                clientes={clientes}
                onEliminarCliente={handleEliminarCliente}
                onIncrementarPedido={handleIncrementarPedido}
              />
            </div>
          }
        />

        {/* RUTA 7: OTROS MÓDULOS */}
        <Route path="/ingredientes" element={<GestorIngredientes />} />
        <Route path="/calculador" element={<CreadorReceta />} />
        <Route path="/analizador" element={<AnalizadorRentabilidad />} />
      </Routes>

      {/* MODAL DE EDICIÓN DE ADICIONES */}
      {itemEnEdicion && (
        <ModalEditarItem
          item={itemEnEdicion}
          listaAdiciones={listaAdicionesMenu}
          onGuardar={handleGuardarEdicionItem}
          onCerrar={() => setItemEnEdicion(null)}
        />
      )}
    </div>
  );
}

function ModalEditarItem({
  item,
  listaAdiciones,
  onGuardar,
  onCerrar,
}: {
  item: ItemCarrito;
  listaAdiciones: ProductoMenu[];
  onGuardar: (adicionesActualizadas: ProductoMenu[]) => void;
  onCerrar: () => void;
}) {
  const [adiciones, setAdiciones] = useState<ProductoMenu[]>(item.adiciones || []);

  const toggleAdicion = (adicion: ProductoMenu) => {
    if (adiciones.some((a) => a.id === adicion.id)) {
      setAdiciones((prev) => prev.filter((a) => a.id !== adicion.id));
    } else {
      setAdiciones((prev) => [...prev, adicion]);
    }
  };

  return (
    <div style={estilosModal.overlay}>
      <div style={estilosModal.contenido}>
        <h3 style={{ marginTop: 0 }}>Editar adiciones: {item.producto.nombre}</h3>
        <p style={{ fontSize: '14px', color: '#4b5563' }}>Modifica las adiciones elegidas:</p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', margin: '15px 0' }}>
          {listaAdiciones.map((ad) => {
            const seleccionada = adiciones.some((a) => a.id === ad.id);
            return (
              <label
                key={ad.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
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
                    onChange={() => toggleAdicion(ad)}
                    style={{ marginRight: '8px' }}
                  />
                  {ad.nombre}
                </span>
                <span style={{ fontWeight: 'bold', color: '#c2410c' }}>
                  +${ad.precio.toLocaleString()}
                </span>
              </label>
            );
          })}
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
          <button onClick={onCerrar} style={estilosModal.btnCancelar}>
            Cancelar
          </button>
          <button onClick={() => onGuardar(adiciones)} style={estilosModal.btnGuardar}>
            Guardar Cambios
          </button>
        </div>
      </div>
    </div>
  );
}

const estilos = {
  navegacion: {
    display: 'flex',
    gap: '10px',
    backgroundColor: '#1f2937',
    padding: '8px 12px',
    borderRadius: '8px',
    marginBottom: '25px',
    overflowX: 'auto' as const,
  },
  bannerCliente: {
    backgroundColor: '#e8f5e9',
    padding: '10px 16px',
    borderRadius: '6px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  btnEditarCliente: {
    backgroundColor: 'transparent',
    border: '1px solid #2e7d32',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  btnFinalizar: {
    color: '#fff',
    border: 'none',
    padding: '12px 20px',
    fontSize: '16px',
    borderRadius: '6px',
    cursor: 'pointer',
    width: '100%',
    fontWeight: 'bold' as const,
  },
  btnContador: {
    backgroundColor: '#f3f4f6',
    border: 'none',
    padding: '4px 10px',
    cursor: 'pointer',
    fontSize: '16px',
    fontWeight: 'bold' as const,
  },
  btnEditarItem: {
    backgroundColor: '#3b82f6',
    color: '#ffffff',
    border: 'none',
    padding: '6px 12px',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '13px',
  },
  btnEliminarItem: {
    backgroundColor: '#ef4444',
    color: '#ffffff',
    border: 'none',
    padding: '6px 10px',
    borderRadius: '4px',
    cursor: 'pointer',
  },
};

const estilosModal = {
  overlay: {
    position: 'fixed' as const,
    top: 0,
    left: '0',
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
  contenido: {
    backgroundColor: '#ffffff',
    padding: '20px',
    borderRadius: '8px',
    width: '90%',
    maxWidth: '400px',
  },
  btnCancelar: {
    backgroundColor: '#6b7280',
    color: '#ffffff',
    border: 'none',
    padding: '8px 14px',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  btnGuardar: {
    backgroundColor: '#ea580c',
    color: '#ffffff',
    border: 'none',
    padding: '8px 14px',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 'bold' as const,
  },
};

export default App;