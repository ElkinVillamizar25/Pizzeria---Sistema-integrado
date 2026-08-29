export interface Ingrediente {
    id: number;
    nombre: string;
    precioUnidad: number; // Ej: 4000
    unidadMedida: string; // Ej: "Kg", "Litro", "Unidad"
  }
  
  export interface ItemReceta {
    ingrediente: Ingrediente;
    cantidadUsada: number; // Ej: 0.5 (medio kilo)
  }
  
  export interface Receta {
    id: number;
    nombreReceta: string;
    items: ItemReceta[];
    costoTotal: number;
    precioSugerido: number; // Ej: costoTotal * 3 (margen del 300%)
  }

  export interface RecetaGuardada {
    id: number;
    nombreReceta: string;
    items: ItemReceta[];
    costoTotal: number;
    precioSugerido: number;
    fechaCreacion: string;
  }

  export interface ProductoRentabilidad {
    id: number;
    recetaId: number;
    nombreProducto: string;
    costoProduccion: number;
    precioVentaReal: number;
    categoria: string;
  }