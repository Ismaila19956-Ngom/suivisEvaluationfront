import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

// PrimeNG
import { CardModule } from 'primeng/card';
import { ChartModule } from 'primeng/chart';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';

import { EntrepreneurService, Entrepreneur } from '../../core/services/entrepreneur.service';
import { StatistiquesService } from '../../core/services/statistiques.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule, RouterModule,
    CardModule, ChartModule, TableModule, ButtonModule, TagModule
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit {
  entrepreneurs: Entrepreneur[] = [];
  
  // KPIs
  totalEntrepreneurs = 0;
  totalPret = 0;
  tauxRemboursement = 0;
  nbAlertes = 0;

  // Alertes (Notifications Intelligentes)
  alertes: any[] = [];

  // Charts
  financeChartData: any;
  chartOptions: any;

  // Prochains rendez-vous (Agenda)
  prochainesVisites: any[] = [];

  constructor(
    private service: EntrepreneurService,
    private statsService: StatistiquesService
  ) {}

  ngOnInit() {
    this.service.getAll().subscribe(data => {
      this.entrepreneurs = data;
      this.calculateDashboardData();
    });
    
    this.statsService.getStatGlobal().subscribe(stats => {
      this.totalPret = stats.montantAttendu;
      this.tauxRemboursement = Math.round(stats.tauxRemboursement);
    });

    const textColor = getComputedStyle(document.body).getPropertyValue('--text-color') || '#495057';
    const surfaceBorder = getComputedStyle(document.body).getPropertyValue('--surface-border') || '#dfe7ef';

    this.chartOptions = {
      plugins: { legend: { display: false } },
      scales: {
        x: { ticks: { color: textColor }, grid: { color: surfaceBorder, drawBorder: false } },
        y: { ticks: { color: textColor }, grid: { color: surfaceBorder, drawBorder: false } }
      }
    };
  }

  calculateDashboardData() {
    this.totalEntrepreneurs = this.entrepreneurs.length;
    let totalRemb = 0;
    
    const now = new Date();
    
    this.entrepreneurs.forEach(e => {
      // this.totalPret += e.montantPret; // Now handled by backend
      
      const rmb = e.remboursements.reduce((sum, r) => sum + r.montant, 0);
      totalRemb += rmb;

      // Check alerts
      const aDuRetard = e.remboursements.some(r => new Date(r.date) > new Date(r.echeance));
      if (aDuRetard) {
        this.alertes.push({
          type: 'danger',
          icon: 'pi pi-exclamation-triangle',
          titre: 'Retard de paiement',
          message: `${e.prenom} ${e.nom} a un retard de paiement.`,
          id: e.id
        });
        this.nbAlertes++;
      } else if (rmb === e.montantPret && e.montantPret > 0) {
        this.alertes.push({
          type: 'success',
          icon: 'pi pi-check-circle',
          titre: 'Prêt soldé',
          message: `${e.prenom} ${e.nom} a remboursé la totalité de son prêt !`,
          id: e.id
        });
      }

      // Check prochaines visites
      e.visites.forEach(v => {
        const vDate = new Date(v.date);
        if (vDate >= now) {
          this.prochainesVisites.push({
            entrepreneur: `${e.prenom} ${e.nom}`,
            date: vDate,
            objectif: v.observations || 'Visite de routine',
            id: e.id
          });
        }
      });
    });

    // this.tauxRemboursement = this.totalPret > 0 ? Math.round((totalRemb / this.totalPret) * 100) : 0; // Now handled by backend


    // Trier les visites par date croissante
    this.prochainesVisites.sort((a, b) => a.date.getTime() - b.date.getTime());
    this.prochainesVisites = this.prochainesVisites.slice(0, 5); // 5 prochaines

    // Init charts
    const deps = [...new Set(this.entrepreneurs.map(e => e.departement))];
    const pretsParDep = deps.map(d => this.entrepreneurs.filter(e => e.departement === d).reduce((sum, e) => sum + e.montantPret, 0));

    this.financeChartData = {
      labels: deps,
      datasets: [
        { 
          label: 'Fonds alloués', 
          backgroundColor: '#10b981', 
          data: pretsParDep,
          borderRadius: 4
        }
      ]
    };
  }

  getSeverity(type: string) {
    switch (type) {
      case 'success': return 'success';
      case 'warning': return 'warning';
      case 'danger': return 'danger';
      default: return 'info';
    }
  }
}
