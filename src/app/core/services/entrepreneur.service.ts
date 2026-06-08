import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Visite {
  id: number;
  date: string;
  animateur: string;
  lieu: string;
  objet: string;
  objetAutre?: string;
  activitesPrevues: string;
  activitesRealisees: string;
  niveauAvancement: number;
  constatsTechniques: string;
  montantTotal: number;
  montantUtilise: number;
  utilisationConforme: string;
  piecesJustificatives: string;
  situationRemboursement: string;
  difficultesTechniques: boolean;
  difficultesFinancieres: boolean;
  difficultesOrganisationnelles: boolean;
  difficultesAutres: boolean;
  descriptionDifficultes: string;
  mesuresCorrectives: string;
  recommandations: string;
  appreciationGenerale: string;
  observations: string;
  engagementBeneficiaire: string;
}

export type EtatIncubation = 'Oui' | 'Non' | 'À venir';

export interface Incubation {
  mentorat: EtatIncubation;
  visiteEntreprise: EtatIncubation;
}

export interface Remboursement {
  id: number;
  reference: string;
  date: string;
  echeance: string;
  montant: number;
}

export interface Entrepreneur {
  id: number;
  nom: string;
  prenom: string;
  departement: string;
  projet: string;
  domaineActivite: string;
  localisation: string;
  sexe?: string;
  dateNaissance?: string;
  telephone?: string;
  cniPassport?: string;
  montantPret: number;
  periodicite?: string;
  dateEffetContrat?: string;
  dateEcheanceContrat?: string;
  statutPaiement: number;
  incubation: Incubation;
  visites: Visite[];
  remboursements: Remboursement[];
}

@Injectable({ providedIn: 'root' })
export class EntrepreneurService {

  private readonly apiUrl = `${environment.baseUrl}/entrepreneurs`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<Entrepreneur[]> {
    return this.http.get<Entrepreneur[]>(this.apiUrl);
  }

  getById(id: number): Observable<Entrepreneur> {
    return this.http.get<Entrepreneur>(`${this.apiUrl}/${id}`);
  }

  add(e: Partial<Entrepreneur>): Observable<Entrepreneur> {
    return this.http.post<Entrepreneur>(this.apiUrl, e);
  }

  update(id: number, e: Partial<Entrepreneur>): Observable<Entrepreneur> {
    return this.http.put<Entrepreneur>(`${this.apiUrl}/${id}`, e);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  // --- Visites ---
  getVisites(entrepreneurId: number): Observable<Visite[]> {
    return this.http.get<Visite[]>(`${this.apiUrl}/${entrepreneurId}/visites`);
  }

  addVisite(entrepreneurId: number, visite: Omit<Visite, 'id'>): Observable<Visite> {
    return this.http.post<Visite>(`${this.apiUrl}/${entrepreneurId}/visites`, visite);
  }

  updateVisite(entrepreneurId: number, visiteId: number, visite: Partial<Visite>): Observable<Visite> {
    return this.http.put<Visite>(`${this.apiUrl}/${entrepreneurId}/visites/${visiteId}`, visite);
  }

  deleteVisite(entrepreneurId: number, visiteId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${entrepreneurId}/visites/${visiteId}`);
  }

  // --- Incubation ---
  updateIncubation(entrepreneurId: number, incubation: Incubation): Observable<Entrepreneur> {
    return this.http.put<Entrepreneur>(`${this.apiUrl}/${entrepreneurId}`, { incubation });
  }

  // --- Remboursements ---
  getRemboursements(entrepreneurId: number): Observable<Remboursement[]> {
    return this.http.get<Remboursement[]>(`${this.apiUrl}/${entrepreneurId}/remboursements`);
  }

  addRemboursement(entrepreneurId: number, remb: Omit<Remboursement, 'id'>): Observable<Remboursement> {
    return this.http.post<Remboursement>(`${this.apiUrl}/${entrepreneurId}/remboursements`, remb);
  }

  deleteRemboursement(entrepreneurId: number, remboursementId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${entrepreneurId}/remboursements/${remboursementId}`);
  }
}
