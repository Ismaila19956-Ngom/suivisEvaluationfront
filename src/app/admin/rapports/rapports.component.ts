import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

// PrimeNG
import { CardModule } from 'primeng/card';
import { TabViewModule } from 'primeng/tabview';
import { ChartModule } from 'primeng/chart';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TooltipModule } from 'primeng/tooltip';
import { ProgressBarModule } from 'primeng/progressbar';
import { TagModule } from 'primeng/tag';
import { DropdownModule } from 'primeng/dropdown';

import { EntrepreneurService, Entrepreneur } from '../../core/services/entrepreneur.service';

@Component({
  selector: 'app-rapports',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    CardModule, TabViewModule, ChartModule, TableModule,
    ButtonModule, TooltipModule, ProgressBarModule, TagModule,
    DropdownModule
  ],
  templateUrl: './rapports.component.html',
  styleUrl: './rapports.component.scss'
})
export class RapportsComponent implements OnInit {
  entrepreneurs: Entrepreneur[] = [];

  // Data for charts
  chartOptions: any;
  financeChartData: any;
  secteurChartData: any;
  incubationChartData: any;
  visiteChartData: any;

  // KPI variables
  totalPret = 0;
  totalRembourse = 0;
  tauxRecouvrement = 0;
  nbEnRetard = 0;
  visitesMois = 0;
  mentoratComplets = 0;

  // Tables
  entrepreneursEnRetard: Entrepreneur[] = [];
  topVisites: any[] = [];

  // ── Récap tab ──────────────────────────────────
  recapRegion = 'Fatick';
  recapTrimestre = '';
  regionOptions: { label: string; value: string }[] = [];
  trimestreOptions: { label: string; value: string }[] = [];

  constructor(private service: EntrepreneurService) {}

  ngOnInit(): void {
    this.service.getAll().subscribe(data => {
      this.entrepreneurs = data;
      this.calculateKPIs();
      this.initCharts();
      this.initRecap();
    });

    const textColor = getComputedStyle(document.body).getPropertyValue('--text-color') || '#495057';
    const textColorSecondary = getComputedStyle(document.body).getPropertyValue('--text-color-secondary') || '#6c757d';
    const surfaceBorder = getComputedStyle(document.body).getPropertyValue('--surface-border') || '#dfe7ef';

    this.chartOptions = {
      plugins: {
        legend: { labels: { color: textColor } }
      },
      scales: {
        x: { ticks: { color: textColorSecondary }, grid: { color: surfaceBorder, drawBorder: false } },
        y: { ticks: { color: textColorSecondary }, grid: { color: surfaceBorder, drawBorder: false } }
      }
    };
  }

  calculateKPIs() {
    this.totalPret = 0;
    this.totalRembourse = 0;
    this.nbEnRetard = 0;
    this.visitesMois = 0;
    this.mentoratComplets = 0;
    this.entrepreneursEnRetard = [];
    const visitesStats: any = {};

    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    this.entrepreneurs.forEach(e => {
      this.totalPret += e.montantPret;
      
      const totalRemb = e.remboursements.reduce((sum, r) => sum + r.montant, 0);
      this.totalRembourse += totalRemb;

      // Check for delays
      const aDuRetard = e.remboursements.some(r => new Date(r.date) > new Date(r.echeance));
      if (aDuRetard || (e.montantPret > totalRemb)) {
        // Just checking if they have late payments or are behind schedule.
        // For simplicity, we just look if any payment was late.
        if (aDuRetard) {
          this.nbEnRetard++;
          this.entrepreneursEnRetard.push(e);
        }
      }

      // Incubation & Terrain
      if (e.incubation?.mentorat === 'Oui') this.mentoratComplets++;
      
      e.visites.forEach(v => {
        const vDate = new Date(v.date);
        if (vDate.getMonth() === currentMonth && vDate.getFullYear() === currentYear) {
          this.visitesMois++;
        }
      });

      visitesStats[e.id] = { nom: e.prenom + ' ' + e.nom, nb: e.visites.length };
    });

    this.tauxRecouvrement = this.totalPret > 0 ? Math.round((this.totalRembourse / this.totalPret) * 100) : 0;
    
    // Top visites
    this.topVisites = Object.values(visitesStats).sort((a: any, b: any) => b.nb - a.nb).slice(0, 5);
  }

  initCharts() {
    // 1. Finances par département
    const deps = [...new Set(this.entrepreneurs.map(e => e.departement))];
    const pretsParDep = deps.map(d => this.entrepreneurs.filter(e => e.departement === d).reduce((sum, e) => sum + e.montantPret, 0));
    const rembParDep = deps.map(d => this.entrepreneurs.filter(e => e.departement === d).reduce((sum, e) => sum + e.remboursements.reduce((s, r) => s + r.montant, 0), 0));

    this.financeChartData = {
      labels: deps,
      datasets: [
        { label: 'Prêts Octroyés', backgroundColor: '#e2e8f0', data: pretsParDep },
        { label: 'Remboursements', backgroundColor: '#10b981', data: rembParDep }
      ]
    };

    // 2. Secteurs
    const secteurs = [...new Set(this.entrepreneurs.map(e => e.domaineActivite))];
    const countParSecteur = secteurs.map(s => this.entrepreneurs.filter(e => e.domaineActivite === s).length);

    this.secteurChartData = {
      labels: secteurs,
      datasets: [{
        data: countParSecteur,
        backgroundColor: ['#3b82f6', '#10b981', '#f59e0b', '#6366f1', '#ec4899', '#14b8a6']
      }]
    };

    // 3. Incubation Status
    let mOui = 0, mNon = 0, mAv = 0;
    let vOui = 0, vNon = 0, vAv = 0;
    
    this.entrepreneurs.forEach(e => {
      if (e.incubation?.mentorat === 'Oui') mOui++;
      else if (e.incubation?.mentorat === 'Non') mNon++;
      else mAv++;

      if (e.incubation?.visiteEntreprise === 'Oui') vOui++;
      else if (e.incubation?.visiteEntreprise === 'Non') vNon++;
      else vAv++;
    });

    this.incubationChartData = {
      labels: ['Oui', 'Non', 'À venir'],
      datasets: [{ data: [mOui, mNon, mAv], backgroundColor: ['#10b981', '#ef4444', '#f59e0b'] }]
    };

    this.visiteChartData = {
      labels: ['Oui', 'Non', 'À venir'],
      datasets: [{ data: [vOui, vNon, vAv], backgroundColor: ['#10b981', '#ef4444', '#f59e0b'] }]
    };
  }

  getRetardGlobal(e: Entrepreneur): number {
    return e.montantPret - e.remboursements.reduce((sum, r) => sum + r.montant, 0);
  }

  printReport(type: string) {
    alert('Fonctionnalité d\'export ' + type + ' (Simulation)');
    // In a real app, we would use a library like jspdf and jspdf-autotable or xlsx.
  }

  // ── Récap ──────────────────────────────────────────────
  initRecap(): void {
    // Build region options from data
    const deps = [...new Set(this.entrepreneurs.map(e => e.departement))].sort();
    this.regionOptions = deps.map(d => ({ label: d, value: d }));

    // Build trimester options from payment dates
    const trimestreSet = new Set<string>();
    this.entrepreneurs.forEach(e => {
      e.remboursements.forEach(r => {
        const d = new Date(r.date);
        const year = d.getFullYear();
        const q = Math.floor(d.getMonth() / 3) + 1;
        trimestreSet.add(`${year}-T${q}`);
      });
    });

    // Also add current quarter + surrounding quarters for UX
    const now = new Date();
    const currentYear = now.getFullYear();
    for (let y = currentYear - 1; y <= currentYear; y++) {
      for (let q = 1; q <= 4; q++) {
        trimestreSet.add(`${y}-T${q}`);
      }
    }

    this.trimestreOptions = [
      { label: 'Tous les trimestres', value: '' },
      ...[...trimestreSet].sort().reverse().map(t => ({
        label: this.formatTrimestre(t),
        value: t
      }))
    ];
  }

  formatTrimestre(t: string): string {
    // '2024-T1' -> 'T1 2024 (Jan–Mar)'
    const [year, quarter] = t.split('-');
    const qNum = parseInt(quarter.replace('T', ''));
    const months: Record<number, string> = {
      1: 'Jan – Mars',
      2: 'Avr – Juin',
      3: 'Juil – Sept',
      4: 'Oct – Déc'
    };
    return `${quarter} ${year} (${months[qNum]})`;
  }

  get entrepreneursRecap(): any[] {
    const filtered = this.entrepreneurs.filter(e => e.departement === this.recapRegion);

    return filtered.map(e => {
      let rembFiltres = e.remboursements;

      if (this.recapTrimestre) {
        const [year, quarter] = this.recapTrimestre.split('-');
        const q = parseInt(quarter.replace('T', ''));
        const startMonth = (q - 1) * 3;
        const endMonth = startMonth + 3;
        const y = parseInt(year);

        rembFiltres = e.remboursements.filter(r => {
          const d = new Date(r.date);
          return d.getFullYear() === y && d.getMonth() >= startMonth && d.getMonth() < endMonth;
        });
      }

      const totalVerse = rembFiltres.reduce((s, r) => s + r.montant, 0);
      const totalVerseGlobal = e.remboursements.reduce((s, r) => s + r.montant, 0);
      const restant = e.montantPret - totalVerseGlobal;
      const taux = e.montantPret > 0 ? Math.min(100, Math.round((totalVerseGlobal / e.montantPret) * 100)) : 0;
      const nbVersements = rembFiltres.length;
      const enRetard = rembFiltres.some(r => new Date(r.date) > new Date(r.echeance));

      let statut: string;
      let statutSeverity: 'success' | 'warning' | 'danger' | 'info';
      if (totalVerseGlobal >= e.montantPret) {
        statut = 'Soldé';
        statutSeverity = 'success';
      } else if (enRetard) {
        statut = 'En retard';
        statutSeverity = 'danger';
      } else if (totalVerse > 0) {
        statut = 'À jour';
        statutSeverity = 'info';
      } else {
        statut = 'Aucun versement';
        statutSeverity = 'warning';
      }

      return {
        id: e.id,
        nom: e.nom,
        prenom: e.prenom,
        projet: e.projet,
        montantPret: e.montantPret,
        verseTrimestre: totalVerse,
        totalVerseGlobal,
        restant,
        taux,
        nbVersements,
        statut,
        statutSeverity
      };
    });
  }

  get recapTotalPret(): number {
    return this.entrepreneursRecap.reduce((s, e) => s + e.montantPret, 0);
  }
  get recapTotalVerseTrimestre(): number {
    return this.entrepreneursRecap.reduce((s, e) => s + e.verseTrimestre, 0);
  }
  get recapTotalVerseGlobal(): number {
    return this.entrepreneursRecap.reduce((s, e) => s + e.totalVerseGlobal, 0);
  }
  get recapTotalRestant(): number {
    return this.entrepreneursRecap.reduce((s, e) => s + e.restant, 0);
  }
  get recapNbSoldes(): number {
    return this.entrepreneursRecap.filter(e => e.statut === 'Soldé').length;
  }
  get recapNbRetard(): number {
    return this.entrepreneursRecap.filter(e => e.statut === 'En retard').length;
  }
  get recapNbAJour(): number {
    return this.entrepreneursRecap.filter(e => e.statut === 'À jour').length;
  }
}
