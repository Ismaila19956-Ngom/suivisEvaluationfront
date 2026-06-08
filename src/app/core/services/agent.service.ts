import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Agent {
  id?: number;
  matricule?: string;
  nom?: string;
  prenom?: string;
  dateNaissance?: string;
  sexe?: string;
  email?: string;
  telephone?: string;
  photoProfil?: string;
  // Fallback fields for frontend dummy data matching until backend provides them:
  zone?: string;
  statut?: string;
  mat?: string;
  contact?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AgentService {
  private apiUrl = `${environment.baseUrl}/agents`;

  constructor(private http: HttpClient) {}

  getAllAgents(): Observable<Agent[]> {
    return this.http.get<Agent[]>(this.apiUrl);
  }
}
