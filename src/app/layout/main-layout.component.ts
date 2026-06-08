import { Component, signal } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { EntrepreneurService, Entrepreneur } from '../core/services/entrepreneur.service';

import { AuthService } from '../core/services/auth.service';

interface NavItem {
  label: string;
  icon: string;
  route?: string;
  children?: NavItem[];
  expanded?: boolean;
  permission?: string;
}

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, CommonModule],
  templateUrl: './main-layout.component.html',
  styleUrl: './main-layout.component.scss'
})
export class MainLayoutComponent {
  sidebarOpen = signal(true);
  showNotifPanel = signal(false);
  alertes: any[] = [];
  nbNonLues = 0;
  userPermissions: string[] = [];

  constructor(private service: EntrepreneurService, private authService: AuthService) {
    this.userPermissions = this.authService.getPermissions();
    this.chargerAlertes();
    this.filterNavItems();
  }

  chargerAlertes() {
    this.service.getAll().subscribe((data: Entrepreneur[]) => {
      let nonLues = 0;
      this.alertes = []; // Clear existing alerts to prevent duplicates if called multiple times

      data.forEach((e: Entrepreneur) => {
        let aDuRetard = false;
        let messageRetard = `${e.prenom} ${e.nom} a un retard de paiement sur son prêt.`;

        // Si l'entrepreneur a fini de payer, pas d'alerte !
        if (e.statutPaiement >= 100) {
          return;
        }

        // Nouvelle logique basée sur la périodicité et le dernier paiement
        if (e.periodicite && e.dateEffetContrat) {
          
          // Helper pour convertir un tableau [YYYY, MM, DD] en chaine YYYY-MM-DD
          let effetStr = e.dateEffetContrat;
          if (Array.isArray(effetStr)) {
            effetStr = `${effetStr[0]}-${String(effetStr[1]).padStart(2, '0')}-${String(effetStr[2]).padStart(2, '0')}`;
          }
          
          let dateReference = new Date(effetStr);

          if (e.remboursements && e.remboursements.length > 0) {
            // Trier pour obtenir le paiement le plus récent
            const sorted = [...e.remboursements].sort((a: any, b: any) => {
              let d1 = Array.isArray(b.date) ? `${b.date[0]}-${String(b.date[1]).padStart(2, '0')}-${String(b.date[2]).padStart(2, '0')}` : b.date;
              let d2 = Array.isArray(a.date) ? `${a.date[0]}-${String(a.date[1]).padStart(2, '0')}-${String(a.date[2]).padStart(2, '0')}` : a.date;
              return new Date(d1).getTime() - new Date(d2).getTime();
            });
            let dRef = Array.isArray(sorted[0].date) ? `${sorted[0].date[0]}-${String(sorted[0].date[1]).padStart(2, '0')}-${String(sorted[0].date[2]).padStart(2, '0')}` : sorted[0].date;
            dateReference = new Date(dRef);
          }

          let dateLimite = new Date(dateReference);
          if (e.periodicite === 'Mensuel' || e.periodicite === 'MENSUEL') {
            dateLimite.setMonth(dateLimite.getMonth() + 1);
          } else if (e.periodicite === 'Bimestriel' || e.periodicite === 'BIMESTRIEL') {
            dateLimite.setMonth(dateLimite.getMonth() + 2);
          } else if (e.periodicite === 'Trimestriel' || e.periodicite === 'TRIMESTRIEL') {
            dateLimite.setMonth(dateLimite.getMonth() + 3);
          }

          const aujourdHui = new Date();
          
          // L'alerte se déclenche si la date limite théorique du prochain paiement est dépassée
          if (dateLimite < aujourdHui) {
            aDuRetard = true;
            const moisFormat = dateLimite.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
            messageRetard = `${e.prenom} ${e.nom} a un retard de paiement depuis le mois de ${moisFormat}.`;
          }
        } else {
          // Fallback sur l'ancienne logique au cas où la périodicité n'est pas définie
          aDuRetard = e.remboursements?.some((r: any) => r.echeance && new Date(r.date) > new Date(r.echeance)) || false;
        }

        if (aDuRetard) {
          this.alertes.push({
            id: e.id,
            titre: 'Retard de paiement',
            message: messageRetard,
            lue: false
          });
          nonLues++;
        }
      });
      this.nbNonLues = nonLues;
    });
  }

  toggleNotifPanel() {
    this.showNotifPanel.update(v => !v);
  }

  marquerToutLu() {
    this.alertes.forEach(a => a.lue = true);
    this.nbNonLues = 0;
    this.showNotifPanel.set(false);
  }

  navItems: NavItem[] = [
    { label: 'Tableau de bord', icon: 'pi pi-home', route: '/app/dashboard', permission: 'READ_DASHBOARD' },
    { label: 'Entrepreneurs', icon: 'pi pi-users', route: '/app/entrepreneurs', permission: 'READ_ENTREPRENEUR' },
    { label: 'Rapports', icon: 'pi pi-chart-bar', route: '/app/rapports', permission: 'READ_REPORT' },
    { label: 'Récap Paiements', icon: 'pi pi-list-check', route: '/app/recap-paiements', permission: 'READ_PAYMENT' },
    { label: 'Projets soumis', icon: 'pi pi-file-edit', route: '/app/projets-soumis', permission: 'READ_PROJECT' },
    { label: 'Messages', icon: 'pi pi-envelope', route: '/app/messages', permission: 'READ_MESSAGE' },
    {
      label: 'Paramètres',
      icon: 'pi pi-cog',
      expanded: false,
      children: [
        { label: 'Subventions', icon: 'pi pi-money-bill', route: '/app/parametres/subventions', permission: 'READ_SETTINGS' },
        { label: 'Secteurs d\'activité', icon: 'pi pi-briefcase', route: '/app/parametres/secteurs', permission: 'READ_SETTINGS' }
      ]
    },
    {
      label: 'Référentiels',
      icon: 'pi pi-database',
      expanded: false,
      children: [
        { label: 'Découpage administratif', icon: 'pi pi-map', route: '/app/parametres/decoupage', permission: 'READ_SETTINGS' },
        { label: 'Périodes', icon: 'pi pi-calendar', route: '/app/parametres/periodes', permission: 'READ_SETTINGS' }
      ]
    },
    {
      label: 'Sécurité & Audit',
      icon: 'pi pi-shield',
      expanded: false,
      children: [
        { label: 'Utilisateurs', icon: 'pi pi-circle', route: '/app/securite/utilisateurs', permission: 'READ_USER' },
        { label: 'Agents', icon: 'pi pi-circle', route: '/app/securite/agents', permission: 'READ_AGENT' },
        { label: 'Profil', icon: 'pi pi-circle', route: '/app/securite/profil', permission: 'READ_PROFILE' },
        { label: 'Journal d\'audit', icon: 'pi pi-circle', route: '/app/securite/audit', permission: 'ALL_ACCESS' }
      ]
    }
  ];

  filteredNavItems: NavItem[] = [];

  hasPermission(perm?: string): boolean {
    if (!perm) return true; // Si pas de permission exigée, c'est public
    if (this.userPermissions.includes('ALL_ACCESS')) return true; // L'accès total voit tout
    return this.userPermissions.includes(perm);
  }

  filterNavItems() {
    this.filteredNavItems = this.navItems.map(item => {
      const newItem = { ...item };
      if (newItem.children) {
        newItem.children = newItem.children.filter(child => this.hasPermission(child.permission));
      }
      return newItem;
    }).filter(item => {
      if (item.children && item.children.length === 0) return false; // Masquer le parent s'il n'a plus d'enfants
      return this.hasPermission(item.permission);
    });
  }

  toggleNav(item: NavItem) {
    if (item.children) {
      item.expanded = !item.expanded;
    }
  }

  toggleSidebar() {
    this.sidebarOpen.update(v => !v);
  }
}
