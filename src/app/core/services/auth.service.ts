import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  username: string;
  permissions?: string[];
}

const TOKEN_KEY = 'auth_token';
const USER_KEY = 'auth_user';

@Injectable({ providedIn: 'root' })
export class AuthService {

  private readonly apiUrl = `${environment.baseUrl}/auth`;

  constructor(private http: HttpClient) {}

  signIn(credentials: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/signIn`, credentials).pipe(
      tap(response => {
        localStorage.setItem(TOKEN_KEY, response.token);
        localStorage.setItem(USER_KEY, response.username);
        localStorage.setItem('auth_permissions', JSON.stringify(response.permissions || []));
      })
    );
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem('auth_permissions');
  }

  getPermissions(): string[] {
    const perms = localStorage.getItem('auth_permissions');
    return perms ? JSON.parse(perms) : [];
  }

  hasPermission(perm: string): boolean {
    const perms = this.getPermissions();
    if (perms.includes('ALL_ACCESS')) return true;
    return perms.includes(perm);
  }

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  getUser(): string | null {
    return localStorage.getItem(USER_KEY);
  }

  isLoggedIn(): boolean {
    const token = this.getToken();
    if (!token) return false;
    // Basic JWT expiry check
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.exp * 1000 > Date.now();
    } catch {
      // Si le token n'est pas un vrai JWT (par exemple en dev local avec un faux token), on considère qu'il est connecté
      return true;
    }
  }
}
