export interface Producto {
    id: number;
    nombre: string;
    precio: number;
    categoria: 'Pizza' | 'Bebida' | 'Adicional';
    disponible: boolean;
  }
  
  export interface DatosCliente {
    nombre: string;
    direccion: string;
    metodoPago: string;
  }
  
  export interface ItemCarrito {
    producto: Producto;
    cantidad: number;
  }

  export type CanalPedido = 'Domicilio' | 'Para Llevar' | 'Mesa';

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

export interface ProductoMenu {
  id: number;
  nombre: string;
  precio: number;
  categoria: 'Pizza' | 'Bebida' | 'Adicional';
  descripcion?: string;
  disponible: boolean;
}