import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface StatRemboursementBeneficiaire {
  entrepreneurId: number;
  nom: string;
  prenom: string;
  montantPret: number;
  totalVerse: number;
  reliquat: number;
  tauxRemboursement: number;
}

export interface StatRemboursementDepartement {
  departement: string;
  montantAttendu: number;
  totalVerse: number;
  reliquat: number;
  tauxRemboursement: number;
}

@Injectable({
  providedIn: 'root'
})
export class StatistiquesService {
  private apiUrl = `${environment.baseUrl}/statistiques`;

  constructor(private http: HttpClient) {}

  getStatBeneficiaire(id: number): Observable<StatRemboursementBeneficiaire> {
    return this.http.get<StatRemboursementBeneficiaire>(`${this.apiUrl}/beneficiaire/${id}`);
  }

  getAllStatsBeneficiaires(): Observable<StatRemboursementBeneficiaire[]> {
    return this.http.get<StatRemboursementBeneficiaire[]>(`${this.apiUrl}/beneficiaires`);
  }

  getStatDepartement(nomDepartement: string): Observable<StatRemboursementDepartement> {
    return this.http.get<StatRemboursementDepartement>(`${this.apiUrl}/departement/${nomDepartement}`);
  }

  getAllStatsDepartements(): Observable<StatRemboursementDepartement[]> {
    return this.http.get<StatRemboursementDepartement[]>(`${this.apiUrl}/departements`);
  }

  getStatGlobal(): Observable<StatRemboursementDepartement> {
    return this.http.get<StatRemboursementDepartement>(`${this.apiUrl}/global`);
  }
}
