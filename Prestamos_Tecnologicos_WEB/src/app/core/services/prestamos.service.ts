import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { Prestamo } from '../models/prestamo.model';

@Injectable({ providedIn: 'root' })
export class PrestamosService {
  private readonly baseUrl = 'http://localhost:8000/api/prestamos/';

  constructor(private readonly http: HttpClient) {}

  listar(): Observable<Prestamo[]> {
    return this.http.get<Prestamo[]>(this.baseUrl);
  }

  obtener(id: number): Observable<Prestamo> {
    return this.http.get<Prestamo>(`${this.baseUrl}${id}/`);
  }

  crear(prestamo: Prestamo): Observable<Prestamo> {
    return this.http.post<Prestamo>(this.baseUrl, prestamo);
  }

  actualizar(id: number, prestamo: Partial<Prestamo>): Observable<Prestamo> {
    return this.http.put<Prestamo>(`${this.baseUrl}${id}/`, prestamo);
  }

  devolver(id: number): Observable<Prestamo> {
    return this.http.post<Prestamo>(`${this.baseUrl}${id}/devolver/`, {});
  }

  generarComprobante(id: number): Observable<Blob> {
    return this.http.get(`${this.baseUrl}${id}/comprobante/`, { responseType: 'blob' });
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}${id}/`);
  }
}