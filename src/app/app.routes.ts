import { Routes } from '@angular/router';
import { MainLayoutComponent } from './layout/main-layout.component';
import { AuthGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'portail',
    pathMatch: 'full'
  },
  {
    path: 'portail',
    loadComponent: () => import('./auth/portail/portail.component').then(m => m.PortailComponent)
  },
  {
    path: 'login',
    loadComponent: () => import('./auth/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'auth/login',
    redirectTo: 'login',
    pathMatch: 'full'
  },
  {
    path: 'app',
    component: MainLayoutComponent,
    canActivate: [AuthGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./admin/dashboard/dashboard.component')
            .then(m => m.DashboardComponent)
      },
      {
        path: 'entrepreneurs',
        loadComponent: () =>
          import('./admin/entrepreneurs/list-entrepreneurs.component')
            .then(m => m.ListEntrepreneursComponent)
      },
      {
        path: 'entrepreneurs/nouveau',
        loadComponent: () =>
          import('./admin/entrepreneurs/form-entrepreneurs.component')
            .then(m => m.FormEntrepreneursComponent)
      },
      {
        path: 'entrepreneurs/modifier/:id',
        loadComponent: () =>
          import('./admin/entrepreneurs/form-entrepreneurs.component')
            .then(m => m.FormEntrepreneursComponent)
      },
      {
        path: 'suivi-entrepreneurs/:id',
        loadComponent: () =>
          import('./admin/entrepreneurs/suivi-entrepreneurs.component')
            .then(m => m.SuiviEntrepreneursComponent)
      },
      {
        path: 'parametres/decoupage',
        loadComponent: () =>
          import('./admin/parametres/decoupage/decoupage.component')
            .then(m => m.DecoupageComponent)
      },
      {
        path: 'parametres/periodes',
        loadComponent: () =>
          import('./admin/parametres/periodes/periodes.component')
            .then(m => m.PeriodesComponent)
      },
      {
        path: 'parametres/subventions',
        loadComponent: () =>
          import('./admin/parametres/subventions/subventions')
            .then(m => m.SubventionsComponent)
      },
      {
        path: 'parametres/secteurs',
        loadComponent: () =>
          import('./admin/parametres/secteurs/secteurs')
            .then(m => m.SecteursComponent)
      },
      {
        path: 'rapports',
        loadComponent: () =>
          import('./admin/rapports/rapports.component')
            .then(m => m.RapportsComponent)
      },
      {
        path: 'recap-paiements',
        loadComponent: () =>
          import('./admin/recap-paiements/recap-paiements.component')
            .then(m => m.RecapPaiementsComponent)
      },
      {
        path: 'projets-soumis',
        loadComponent: () =>
          import('./admin/projets-soumis/projets-soumis.component')
            .then(m => m.ProjetsSoumisComponent)
      },
      {
        path: 'messages',
        loadComponent: () =>
          import('./admin/messages/messages.component')
            .then(m => m.MessagesComponent)
      },
      {
        path: 'securite/utilisateurs',
        loadComponent: () => import('./admin/securite/utilisateurs.component').then(m => m.UtilisateursComponent)
      },
      {
        path: 'securite/agents',
        loadComponent: () => import('./admin/securite/agents.component').then(m => m.AgentsComponent)
      },
      {
        path: 'securite/profil',
        loadComponent: () => import('./admin/securite/profil.component').then(m => m.ProfilComponent)
      },
      {
        path: 'securite/audit',
        loadComponent: () => import('./admin/securite/audit.component').then(m => m.AuditComponent)
      }
    ]
  },
  { path: '**', redirectTo: 'login' }
];
