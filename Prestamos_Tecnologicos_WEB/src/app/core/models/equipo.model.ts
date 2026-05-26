import { Categoria } from './categoria.model';

export interface Equipo {
  id?: number;
  nombre: string;
  codigo_serial: string;
  categoria: number | null;
  categoria_nombre?: string;
  categoria_detalle?: Categoria;
  estado: 'disponible' | 'prestado' | 'mantenimiento' | 'dado_de_baja';
  descripcion?: string | null;
  fecha_registro?: string;
  stock?: number;
  prestados?: number;
}