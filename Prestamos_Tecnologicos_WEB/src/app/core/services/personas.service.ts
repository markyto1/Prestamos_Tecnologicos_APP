import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { Persona } from '../models/persona.model';

@Injectable({ providedIn: 'root' })
export class PersonasService {
  private readonly baseUrl = 'http://localhost:8000/api/personas/';

  constructor(private readonly http: HttpClient) {}

  listar(): Observable<Persona[]> {
    return this.http.get<Persona[]>(this.baseUrl);
  }

  obtener(id: number): Observable<Persona> {
    return this.http.get<Persona>(`${this.baseUrl}${id}/`);
  }

  crear(persona: Persona): Observable<Persona> {
    return this.http.post<Persona>(this.baseUrl, persona);
  }

  actualizar(id: number, persona: Persona): Observable<Persona> {
    return this.http.put<Persona>(`${this.baseUrl}${id}/`, persona);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}${id}/`);
  }
}