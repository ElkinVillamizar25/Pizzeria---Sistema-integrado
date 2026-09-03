export interface Producto {
    id: number;
    nombre: string;
    precio: number;
    categoria: 'Pizzas De Autor' | 'Pizzas Tradicionales' | 'Combos' | 'Bebidas' | 'Adiciones';
    disponible: boolean;
  }


  export type MetodoPago = 'Efectivo' | 'Transferencia';

  
  
  export interface DatosCliente {
    nombre: string;
    direccion: string;
    metodoPago: MetodoPago ;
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
  categoria: 'Pizzas De Autor' | 'Pizzas Tradicionales' | 'Combos' | 'Bebidas' | 'Adiciones';
  descripcion?: string;
  disponible: boolean;
}