import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { Equipo } from '../models/equipo.model';

@Injectable({ providedIn: 'root' })
export class EquiposService {
  private readonly baseUrl = 'http://localhost:8000/api/equipos/';

  constructor(private readonly http: HttpClient) {}

  listar(): Observable<Equipo[]> {
    return this.http.get<Equipo[]>(this.baseUrl);
  }

  obtener(id: number): Observable<Equipo> {
    return this.http.get<Equipo>(`${this.baseUrl}${id}/`);
  }

  crear(equipo: Equipo): Observable<Equipo> {
    return this.http.post<Equipo>(this.baseUrl, equipo);
  }

  actualizar(id: number, equipo: Equipo): Observable<Equipo> {
    return this.http.put<Equipo>(`${this.baseUrl}${id}/`, equipo);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}${id}/`);
  }

  verificarSerial(serial: string, idExcluir?: number): Observable<boolean> {
    if (!serial) {
      return new Observable<boolean>((sub) => { sub.next(false); sub.complete(); });
    }
    return this.http.get<Equipo[]>(`${this.baseUrl}?codigo_serial=${encodeURIComponent(serial)}`)
      .pipe(map(equipos =>
        equipos.some(e => e.codigo_serial === serial && e.id !== idExcluir)
      ));
  }
}