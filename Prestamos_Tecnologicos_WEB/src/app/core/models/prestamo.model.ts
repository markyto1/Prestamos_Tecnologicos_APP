import { Equipo } from './equipo.model';
import { Persona } from './persona.model';

export interface Prestamo {
  id?: number;
  persona: number;
  persona_nombre?: string;
  persona_apellido?: string;
  persona_detalle?: Persona;
  equipo: number;
  equipo_nombre?: string;
  equipo_detalle?: Equipo;
  fecha_prestamo?: string;
  fecha_devolucion_esperada: string;
  fecha_devolucion_real?: string | null;
  estado_calculado?: 'activo' | 'devuelto' | 'vencido';
  estado: 'activo' | 'devuelto' | 'vencido';
  observaciones?: string | null;
}