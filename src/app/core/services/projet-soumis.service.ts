import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface ProjetSoumis {
  id?: number;
  nomProjet?: string;
  entrepreneur?: string;
  domaineActivite?: string;
  secteur?: string;
  budget?: number;
  dateSoumission?: string;
  statut?: string;
  description?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ProjetSoumisService {
  private apiUrl = `${environment.baseUrl}/projets-soumis`;

  constructor(private http: HttpClient) {}

  getAllProjets(): Observable<ProjetSoumis[]> {
    return this.http.get<ProjetSoumis[]>(this.apiUrl);
  }

  createProjet(projet: ProjetSoumis): Observable<ProjetSoumis> {
    return this.http.post<ProjetSoumis>(this.apiUrl, projet);
  }

  updateStatut(id: number, statut: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/statut`, { statut });
  }
}
