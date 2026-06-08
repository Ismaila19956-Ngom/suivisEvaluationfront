import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

// PrimeNG
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { ProgressBarModule } from 'primeng/progressbar';
import { TagModule } from 'primeng/tag';
import { DropdownModule } from 'primeng/dropdown';
import { TooltipModule } from 'primeng/tooltip';

import { EntrepreneurService, Entrepreneur } from '../../core/services/entrepreneur.service';
import { StatistiquesService, StatRemboursementBeneficiaire, StatRemboursementDepartement } from '../../core/services/statistiques.service';

@Component({
  selector: 'app-recap-paiements',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    CardModule, TableModule, ButtonModule,
    ProgressBarModule, TagModule, DropdownModule, TooltipModule
  ],
  templateUrl: './recap-paiements.component.html',
  styleUrl: './recap-paiements.component.scss'
})
export class RecapPaiementsComponent implements OnInit {
  entrepreneurs: Entrepreneur[] = [];
  statsBeneficiaires: StatRemboursementBeneficiaire[] = [];
  statsDepartementGlobal: StatRemboursementDepartement | null = null;
  statsDepartementsList: StatRemboursementDepartement[] = [];

  // Filtres
  recapRegion = 'Tous';
  typePeriode = 'Trimestriel'; // 'Mensuel', 'Trimestriel', 'Annuel'
  recapPeriode = ''; // Valeur sélectionnée

  regionOptions: { label: string; value: string }[] = [];
  typePeriodeOptions = [
    { label: 'Mensuel', value: 'Mensuel' },
    { label: 'Trimestriel', value: 'Trimestriel' },
    { label: 'Annuel', value: 'Annuel' }
  ];
  periodeOptions: { label: string; value: string }[] = [];

  constructor(
    private service: EntrepreneurService,
    private statsService: StatistiquesService
  ) {}

  ngOnInit(): void {
    this.service.getAll().subscribe(data => {
      this.entrepreneurs = data;
      this.initFilters();
    });
    this.statsService.getAllStatsBeneficiaires().subscribe(stats => {
      this.statsBeneficiaires = stats;
    });
    this.statsService.getStatGlobal().subscribe(stat => {
      this.statsDepartementGlobal = stat;
    });
    this.statsService.getAllStatsDepartements().subscribe(stats => {
      this.statsDepartementsList = stats;
    });
  }

  // Départements composant le fonds reconstitué
  private depsFondsReconstitue = ['Fatick', 'Foundiougne', 'Gossas', 'Bambey'];

  initFilters(): void {
    const deps = [...new Set(this.entrepreneurs.map(e => e.departement))].filter(d => d).sort();
    this.regionOptions = [
      { label: 'Tous les départements', value: 'Tous' },
      ...deps.map(d => ({ label: d, value: d }))
    ];

    this.updatePeriodeOptions();
  }

  onTypePeriodeChange() {
    this.updatePeriodeOptions();
    this.recapPeriode = ''; // Reset selection
  }

  updatePeriodeOptions() {
    const periodSet = new Set<string>();
    
    this.entrepreneurs.forEach(e => {
      e.remboursements.forEach(r => {
        const d = new Date(r.date);
        const year = d.getFullYear();
        const month = d.getMonth() + 1;
        const q = Math.floor(d.getMonth() / 3) + 1;
        
        if (this.typePeriode === 'Annuel') {
          periodSet.add(`${year}`);
        } else if (this.typePeriode === 'Trimestriel') {
          periodSet.add(`${year}-T${q}`);
        } else if (this.typePeriode === 'Mensuel') {
          periodSet.add(`${year}-${month.toString().padStart(2, '0')}`);
        }
      });
    });

    // Generate recent periods even if empty
    const now = new Date();
    const currentYear = now.getFullYear();
    for (let y = currentYear - 1; y <= currentYear; y++) {
      if (this.typePeriode === 'Annuel') {
        periodSet.add(`${y}`);
      } else if (this.typePeriode === 'Trimestriel') {
        for (let q = 1; q <= 4; q++) periodSet.add(`${y}-T${q}`);
      } else if (this.typePeriode === 'Mensuel') {
        for (let m = 1; m <= 12; m++) periodSet.add(`${y}-${m.toString().padStart(2, '0')}`);
      }
    }

    this.periodeOptions = [
      { label: 'Toutes les périodes', value: '' },
      ...[...periodSet].sort().reverse().map(p => ({
        label: this.formatPeriode(p),
        value: p
      }))
    ];
  }

  formatPeriode(p: string): string {
    if (this.typePeriode === 'Annuel') return p;
    if (this.typePeriode === 'Trimestriel') {
      const [year, quarter] = p.split('-');
      const qNum = parseInt(quarter.replace('T', ''));
      const qLabels: Record<number, string> = { 1: 'Jan-Mar', 2: 'Avr-Juin', 3: 'Juil-Sep', 4: 'Oct-Déc' };
      return `${quarter} ${year} (${qLabels[qNum]})`;
    }
    if (this.typePeriode === 'Mensuel') {
      const [year, month] = p.split('-');
      const d = new Date(parseInt(year), parseInt(month) - 1, 1);
      return d.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
    }
    return p;
  }

  get entrepreneursRecap(): any[] {
    const filtered = this.recapRegion === 'Tous'
      ? this.entrepreneurs
      : this.entrepreneurs.filter(e => e.departement === this.recapRegion);

    return filtered.map(e => {
      let rembFiltres = e.remboursements;

      if (this.recapPeriode) {
        rembFiltres = e.remboursements.filter(r => {
          const d = new Date(r.date);
          if (this.typePeriode === 'Annuel') {
            return d.getFullYear().toString() === this.recapPeriode;
          } else if (this.typePeriode === 'Trimestriel') {
            const [year, quarter] = this.recapPeriode.split('-');
            const q = parseInt(quarter.replace('T', ''));
            return d.getFullYear() === parseInt(year) && Math.floor(d.getMonth() / 3) + 1 === q;
          } else if (this.typePeriode === 'Mensuel') {
            const [year, month] = this.recapPeriode.split('-');
            return d.getFullYear() === parseInt(year) && (d.getMonth() + 1) === parseInt(month);
          }
          return true;
        });
      }

      const totalVerse = rembFiltres.reduce((s, r) => s + r.montant, 0);
      
      const bStat = this.statsBeneficiaires.find(s => s.entrepreneurId === e.id);
      const totalVerseGlobal = bStat ? bStat.totalVerse : 0;
      const restant = bStat ? bStat.reliquat : 0;
      const taux = bStat ? Math.round(bStat.tauxRemboursement) : 0;
      const montantPret = bStat ? bStat.montantPret : 500000;
      const nbVersements = rembFiltres.length;
      const enRetard = rembFiltres.some(r => new Date(r.date) > new Date(r.echeance));

      let statut: string;
      let statutSeverity: 'success' | 'warning' | 'danger' | 'info';
      if (totalVerseGlobal >= montantPret) {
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
        montantPret: montantPret,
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
    if (this.recapRegion === 'Tous') return this.statsDepartementGlobal ? this.statsDepartementGlobal.montantAttendu : 0;
    const depStat = this.statsDepartementsList.find(s => s.departement === this.recapRegion);
    return depStat ? depStat.montantAttendu : 0;
  }
  get recapTotalVerseTrimestre(): number {
    return this.entrepreneursRecap.reduce((s, e) => s + e.verseTrimestre, 0);
  }
  get recapTotalVerseGlobal(): number {
    if (this.recapRegion === 'Tous') return this.statsDepartementGlobal ? this.statsDepartementGlobal.totalVerse : 0;
    const depStat = this.statsDepartementsList.find(s => s.departement === this.recapRegion);
    return depStat ? depStat.totalVerse : 0;
  }
  get recapTotalRestant(): number {
    if (this.recapRegion === 'Tous') return this.statsDepartementGlobal ? this.statsDepartementGlobal.reliquat : 0;
    const depStat = this.statsDepartementsList.find(s => s.departement === this.recapRegion);
    return depStat ? depStat.reliquat : 0;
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

  // ── Fonds reconstitué (Fatick + Foundiougne + Gossas + Bambey) ──
  get fondsReconstitue(): number {
    return this.entrepreneurs
      .filter(e => this.depsFondsReconstitue.includes(e.departement))
      .reduce((sum, e) => sum + e.remboursements.reduce((s, r) => s + r.montant, 0), 0);
  }

  get fondsReconstitueDetail(): { dep: string; total: number }[] {
    return this.depsFondsReconstitue.map(dep => ({
      dep,
      total: this.entrepreneurs
        .filter(e => e.departement === dep)
        .reduce((sum, e) => sum + e.remboursements.reduce((s, r) => s + r.montant, 0), 0)
    }));
  }
}
