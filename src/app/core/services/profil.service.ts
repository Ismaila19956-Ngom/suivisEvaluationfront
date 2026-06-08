import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Profil {
  id?: number;
  libelle: string;
  code: string;
  portee?: string;
  permissions?: string[];
}

export interface Permission {
  id?: number;
  profilId?: number;
  module: string;
  sousMenu: string;
  fonctionnalite: string;
  actif: boolean;
}

@Injectable({ providedIn: 'root' })
export class ProfilService {
  private readonly baseUrl = `${environment.baseUrl}/profils`;

  constructor(private http: HttpClient) {}

  getProfils(): Observable<Profil[]> {
    return this.http.get<Profil[]>(this.baseUrl);
  }

  addProfil(profil: Partial<Profil>): Observable<Profil> {
    return this.http.post<Profil>(this.baseUrl, profil);
  }

  updateProfil(profil: Profil): Observable<Profil> {
    return this.http.put<Profil>(`${this.baseUrl}/${profil.id}`, profil);
  }

  deleteProfil(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  getPermissions(profilId: number): Observable<Permission[]> {
    // Note: The backend ProfileEntity directly stores permissions as a List of strings inside the Profile.
    // To maintain compatibility with the UI, we might need a separate endpoint or just parse them from the profile.
    // For now, we keep the endpoint if we plan to add a custom controller mapping for it.
    return this.http.get<Permission[]>(`${this.baseUrl}/${profilId}/permissions`);
  }

  updatePermissions(profilId: number, permissions: Permission[]): Observable<Permission[]> {
    return this.http.put<Permission[]>(`${this.baseUrl}/${profilId}/permissions`, permissions);
  }
}
