export type CategoriaProducto =
  | 'Pizzas De Autor'
  | 'Pizzas Tradicionales'
  | 'Combos'
  | 'Bebidas'
  | 'Adiciones'
  | (string & {});

export interface Producto {
  id: number;
  nombre: string;
  precio: number;
  categoria: CategoriaProducto;
  disponible: boolean;
}

export interface ProductoMenu {
  id: number;
  nombre: string;
  precio: number;
  categoria: CategoriaProducto;
  descripcion?: string;
  disponible: boolean;
}

export type MetodoPago = 'Efectivo' | 'Transferencia';
export type CanalPedido = 'Domicilio' | 'Para Llevar' | 'Mesa';

export interface DatosCliente {
  nombre: string;
  telefono: string; // <-- Teléfono obligatorio
  direccion: string;
  metodoPago: MetodoPago;
  tipoEntrega?: CanalPedido;
  costoDomicilio?: number;
}

export interface ItemCarrito {
  idUnico: string;
  producto: ProductoMenu;
  cantidad: number;
  adiciones: ProductoMenu[];
  subtotal: number;
}

export interface ClientePizzeria {
  id: string;
  nombre: string;
  telefono: string;
  direccion: string;
  barrio: string;
  canalPreferido: CanalPedido;
  totalPedidos: number;
  esVip: boolean;
}