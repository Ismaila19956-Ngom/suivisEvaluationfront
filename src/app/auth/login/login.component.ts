import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {
  isRightPanelActive = false;
  identifiant = '';
  motDePasse = '';
  showPassword = false;
  erreur = '';
  loading = false;

  constructor(private router: Router, private authService: AuthService) {}

  togglePanel() {
    this.isRightPanelActive = !this.isRightPanelActive;
  }

  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  login(event: Event) {
    event.preventDefault();
    this.erreur = '';
    this.loading = true;
    this.authService.signIn({ username: this.identifiant, password: this.motDePasse }).subscribe({
      next: () => {
        this.loading = false;
        if (this.authService.hasPermission('READ_DASHBOARD') || this.authService.hasPermission('ALL_ACCESS')) {
          this.router.navigate(['/app/dashboard']);
        } else if (this.authService.hasPermission('READ_ENTREPRENEUR')) {
          this.router.navigate(['/app/entrepreneurs']);
        } else if (this.authService.hasPermission('READ_USER')) {
          this.router.navigate(['/app/securite/utilisateurs']);
        } else {
          this.router.navigate(['/app/dashboard']);
        }
      },
      error: () => {
        this.loading = false;
        this.erreur = 'Identifiant ou mot de passe incorrect.';
      }
    });
  }
}
