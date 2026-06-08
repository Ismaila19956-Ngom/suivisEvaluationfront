import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface MessageContact {
  id?: number;
  nomComplet?: string;
  email?: string;
  sujet?: string;
  message?: string;
  telephone?: string;
  dateEnvoi?: string;
  lu?: boolean;
  statut?: string;
}

@Injectable({
  providedIn: 'root'
})
export class MessageService {
  private apiUrl = `${environment.baseUrl}/messages-contact`;

  constructor(private http: HttpClient) {}

  getAllMessages(): Observable<MessageContact[]> {
    return this.http.get<MessageContact[]>(this.apiUrl);
  }

  markAsRead(id: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/read`, {});
  }

  updateStatut(id: number, statut: string): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/statut`, { statut });
  }
}
