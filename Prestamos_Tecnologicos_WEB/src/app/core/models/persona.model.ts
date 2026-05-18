export interface Persona {
  id?: number;
  codigo: string;
  nombre: string;
  apellido: string;
  identificacion: string;
  correo: string;
  telefono?: string | null;
  tipo_persona: 'estudiante' | 'docente' | 'administrativo';
  activo: boolean;
  fecha_registro?: string;
}