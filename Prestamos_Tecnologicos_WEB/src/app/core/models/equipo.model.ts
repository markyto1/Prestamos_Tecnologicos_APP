import { Categoria } from './categoria.model';

export interface Equipo {
  id?: number;
  nombre: string;
  codigo_serial: string;
  categoria: number | null;
  categoria_nombre?: string;
  categoria_detalle?: Categoria;
  estado: 'disponible' | 'no_disponible';
  descripcion?: string | null;
  fecha_registro?: string;
  stock?: number;
  prestados?: number;
}