import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Secteur {
  id: number;
  nom: string;
  description: string;
  actif: boolean;
  montantPret: number;
}

export interface Subvention {
  id: number;
  annee: number;
  budgetGlobal: number;
  secteursEligibles: number[];
  statut: 'Ouvert' | 'Fermé';
}

@Injectable({ providedIn: 'root' })
export class ParametresService {

  private readonly secteursUrl = `${environment.baseUrl}/secteurs`;
  private readonly subventionsUrl = `${environment.baseUrl}/subventions`;

  constructor(private http: HttpClient) {}

  // --- Secteurs ---
  getSecteurs(): Observable<Secteur[]> {
    return this.http.get<Secteur[]>(this.secteursUrl);
  }

  getSecteursActifs(): Observable<Secteur[]> {
    return this.http.get<Secteur[]>(`${this.secteursUrl}/actifs`);
  }

  addSecteur(secteur: Partial<Secteur>): Observable<Secteur> {
    return this.http.post<Secteur>(this.secteursUrl, secteur);
  }

  updateSecteur(secteur: Secteur): Observable<Secteur> {
    return this.http.put<Secteur>(`${this.secteursUrl}/${secteur.id}`, secteur);
  }

  deleteSecteur(id: number): Observable<void> {
    return this.http.delete<void>(`${this.secteursUrl}/${id}`);
  }

  // --- Subventions ---
  getSubventions(): Observable<Subvention[]> {
    return this.http.get<Subvention[]>(this.subventionsUrl);
  }

  addSubvention(subvention: Partial<Subvention>): Observable<Subvention> {
    return this.http.post<Subvention>(this.subventionsUrl, subvention);
  }

  updateSubvention(subvention: Subvention): Observable<Subvention> {
    return this.http.put<Subvention>(`${this.subventionsUrl}/${subvention.id}`, subvention);
  }

  getSecteursForAnnee(annee: number): Observable<Secteur[]> {
    return this.http.get<Secteur[]>(`${this.secteursUrl}?annee=${annee}`);
  }

  // --- Parametres (Referentiels) ---
  private readonly parametresUrl = `${environment.baseUrl}/parametres`;

  getParametres(): Observable<Parametre[]> {
    return this.http.get<Parametre[]>(this.parametresUrl);
  }

  getParametresByType(type: string): Observable<Parametre[]> {
    return this.http.get<Parametre[]>(`${this.parametresUrl}/type/${type}`);
  }

  getParametresActifsByType(type: string): Observable<Parametre[]> {
    return this.http.get<Parametre[]>(`${this.parametresUrl}/type/${type}/actifs`);
  }

  addParametre(param: Partial<Parametre>): Observable<Parametre> {
    return this.http.post<Parametre>(this.parametresUrl, param);
  }

  updateParametre(param: Parametre): Observable<Parametre> {
    return this.http.put<Parametre>(`${this.parametresUrl}/${param.id}`, param);
  }

  deleteParametre(id: number): Observable<void> {
    return this.http.delete<void>(`${this.parametresUrl}/${id}`);
  }
}

export interface Parametre {
  id: number;
  type: string;
  code: string;
  libelle: string;
  actif: boolean;
  parentId?: number;
}
