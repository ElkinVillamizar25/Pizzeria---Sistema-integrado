import { useState, useEffect, type SyntheticEvent } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import type { DatosCliente, ItemCarrito, Producto, ClientePizzeria, ProductoMenu } from './types/pizzeria';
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

const MENU_INICIAL: ProductoMenu[] = [
  { id: 1, nombre: 'Pizza La Traviesa', precio: 38000, categoria: 'Pizzas De Autor', disponible: true },
  { id: 2, nombre: 'Jamon Y Queso', precio: 17000, categoria: 'Pizzas Tradicionales', disponible: true },
  { id: 3, nombre: 'Kola Román 1.5L', precio: 6000, categoria: 'Bebidas', disponible: true },
  { id: 4, nombre: 'Quatro 1.5L', precio: 6000, categoria: 'Bebidas', disponible: true },
];

export function App() {
  // Estados de la Aplicación
  const [cliente, setCliente] = useState<DatosCliente | null>(null);
  const [carrito, setCarrito] = useState<ItemCarrito[]>([]);
  const [enviando, setEnviando] = useState<boolean>(false);
  const [historialPedidos, setHistorialPedidos] = useState<Pedido[]>([]);

  // Estado global para el Directorio de Clientes Frecuentes
  const [clientes, setClientes] = useState<ClientePizzeria[]>(() => {
    const guardados = localStorage.getItem(CLAVE_LOCALSTORAGE_CLIENTES);
    if (!guardados) return [];
    try {
      return JSON.parse(guardados);
    } catch {
      return [];
    }
  });

  // Estado global de Productos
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

  // Guardar clientes en localStorage cuando cambie el arreglo
  useEffect(() => {
    localStorage.setItem(CLAVE_LOCALSTORAGE_CLIENTES, JSON.stringify(clientes));
  }, [clientes]);

  const location = useLocation();

  // Funciones del CRUD de Menú
  const handleAgregarProducto = (nuevo: ProductoMenu) => {
    setProductos((prev) => [nuevo, ...prev]);
  };

  const handleEditarProducto = (editado: ProductoMenu) => {
    setProductos((prev) => prev.map((p) => (p.id === editado.id ? editado : p)));
  };

  const handleEliminarProducto = (id: number) => {
    setProductos((prev) => prev.filter((p) => p.id !== id));
  };

  // Función auxiliar para resaltar el enlace activo según la URL actual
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

  // Manejadores del Directorio de Clientes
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

  // Lógica del Carrito
  const handleAgregarAlCarrito = (producto: Producto) => {
    setCarrito((prev) => {
      const existe = prev.find((item) => item.producto.id === producto.id);
      if (existe) {
        return prev.map((item) =>
          item.producto.id === producto.id ? { ...item, cantidad: item.cantidad + 1 } : item
        );
      }
      return [...prev, { producto, cantidad: 1 }];
    });
  };

  const totalPagar = carrito.reduce((acc, item) => acc + item.producto.precio * item.cantidad, 0);

  // Lógica de Enviar Pedido a la Lista
  const handleFinalizarPedido = async (e: SyntheticEvent) => {
    e.preventDefault();
    if (!cliente || carrito.length === 0) return;

    setEnviando(true);
    try {
      const nuevoPedido: Pedido = {
        id: Date.now(),
        fecha: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        cliente: cliente,
        items: carrito,
        total: totalPagar,
        metodoPago: cliente.metodoPago,
        estado: 'Pendiente',
        fechaCreacion: Date.now(),
      };

      setHistorialPedidos((prev) => [nuevoPedido, ...prev]);
      setCarrito([]);
      alert('¡Pedido enviado a la cocina con éxito!');
    } catch (err) {
      alert('Error registrando el pedido');
    } finally {
      setEnviando(false);
    }
  };

  // Lógica para Cambiar Estado del Pedido
  const handleCambiarEstado = (idPedido: number, nuevoEstado: Pedido['estado']) => {
    setHistorialPedidos((prev) =>
      prev.map((ped) => (ped.id === idPedido ? { ...ped, estado: nuevoEstado } : ped))
    );
  };

  // Lógica para Cierre de Caja
  const handleReiniciarJornada = () => {
    setHistorialPedidos([]);
  };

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

      {/* CONFIGURACIÓN DE RUTAS */}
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
                  <span>👤 <strong>{cliente.nombre}</strong> ({cliente.direccion}) - 💳 Pago: {cliente.metodoPago || 'Efectivo'}</span>
                  <button onClick={() => setCliente(null)} style={estilos.btnEditar}>Editar Datos</button>
                </div>
              )}

              <hr style={{ margin: '20px 0' }} />

              <MenuProductos
                productos={productos}
                onAgregarAlCarrito={handleAgregarAlCarrito}
              />

              <hr style={{ margin: '20px 0' }} />

              <h2>🛒 Carrito de Compras</h2>
              {carrito.length === 0 ? (
                <p>El carrito está vacío.</p>
              ) : (
                <div>
                  <ul>
                    {carrito.map((item) => (
                      <li key={item.producto.id}>
                        {item.producto.nombre} x{item.cantidad} - ${(item.producto.precio * item.cantidad).toLocaleString()}
                      </li>
                    ))}
                  </ul>
                  <h3>Total: ${totalPagar.toLocaleString()}</h3>

                  <button
                    onClick={handleFinalizarPedido}
                    disabled={!cliente || enviando}
                    style={{
                      ...estilos.btnFinalizar,
                      backgroundColor: !cliente || enviando ? '#ccc' : '#e65100',
                    }}
                  >
                    {enviando ? 'Enviando Pedido...' : 'Confirmar y Enviar Pedido'}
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
  btnEditar: {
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
};

export default App;