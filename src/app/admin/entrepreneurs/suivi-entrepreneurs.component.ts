import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';

// PrimeNG
import { CardModule } from 'primeng/card';
import { TabViewModule } from 'primeng/tabview';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { CheckboxModule } from 'primeng/checkbox';
import { TagModule } from 'primeng/tag';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { DropdownModule } from 'primeng/dropdown';
import { InputNumberModule } from 'primeng/inputnumber';
import { TooltipModule } from 'primeng/tooltip';
import { ProgressBarModule } from 'primeng/progressbar';
import { CalendarModule } from 'primeng/calendar';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';

import { EntrepreneurService, Entrepreneur, Visite, Incubation, Remboursement, EtatIncubation } from '../../core/services/entrepreneur.service';
import { ParametresService, Parametre } from '../../core/services/parametres.service';
import { StatistiquesService, StatRemboursementBeneficiaire } from '../../core/services/statistiques.service';

@Component({
  selector: 'app-suivi-entrepreneurs',
  standalone: true,
  imports: [
    CommonModule, FormsModule, RouterLink,
    CardModule, TabViewModule, TableModule, ButtonModule,
    CheckboxModule, TagModule, DialogModule, InputTextModule,
    InputTextareaModule, DropdownModule, InputNumberModule,
    TooltipModule, ProgressBarModule, CalendarModule, ToastModule
  ],
  providers: [MessageService],
  templateUrl: './suivi-entrepreneurs.component.html',
  styleUrl: './suivi-entrepreneurs.component.scss'
})
export class SuiviEntrepreneursComponent implements OnInit {
  entrepreneur?: Entrepreneur;
  statRemboursement?: StatRemboursementBeneficiaire;
  statsAllBeneficiaires: StatRemboursementBeneficiaire[] = [];

  // ── Suivi Terrain (Wizard) ────────────────────────
  showVisiteDialog = false;
  currentStep = 1;
  totalSteps = 6;
  newVisite: Omit<Visite, 'id'> = this.emptyVisite();
  newVisiteDateObj?: Date;

  objetOptions: { label: string; value: string }[] = [];

  appreciationOptions = [
    { label: 'Très satisfaisant', value: 'Très satisfaisant' },
    { label: 'Satisfaisant', value: 'Satisfaisant' },
    { label: 'Peu satisfaisant', value: 'Peu satisfaisant' },
    { label: 'Insuffisant', value: 'Insuffisant' }
  ];

  ouiNonOptions = [
    { label: 'Oui', value: 'Oui' },
    { label: 'Non', value: 'Non' }
  ];

  // ── Incubation ─────────────────────────────────
  etatOptions: { label: string; value: EtatIncubation }[] = [
    { label: 'Oui', value: 'Oui' },
    { label: 'Non', value: 'Non' },
    { label: 'À venir', value: 'À venir' }
  ];
  incubation: Incubation = { mentorat: 'À venir', visiteEntreprise: 'À venir' };

  // ── Remboursements ─────────────────────────────
  showRembDialog = false;
  newRemb: Omit<Remboursement, 'id'> = this.emptyRemb();
  newRembDateObj?: Date;
  newRembEcheanceObj?: Date;

  // ── Impression ─────────────────────────────────────────────────────────
  showPrintDialog = false;
  allEntrepreneurs: Entrepreneur[] = [];
  printFilter: 'general' | string = 'general';
  departements = ['general', 'Fatick', 'Diourbel', 'Dakar', 'Saint-Louis', 'Thiès', 'Kaolack'];
  today = new Date();

  // ── Computed ───────────────────────────────────
  get totalVerse(): number {
    return this.statRemboursement?.totalVerse ?? 0;
  }
  get reliquat(): number {
    return this.statRemboursement?.reliquat ?? 0;
  }
  get tauxRemboursement(): number {
    return this.statRemboursement?.tauxRemboursement ?? 0;
  }

  constructor(
    private route: ActivatedRoute,
    private service: EntrepreneurService,
    private parametresService: ParametresService,
    private messageService: MessageService,
    private statsService: StatistiquesService
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.loadEntrepreneur(id);
    
    this.service.getAll().subscribe(list => this.allEntrepreneurs = list);
    this.statsService.getAllStatsBeneficiaires().subscribe(stats => this.statsAllBeneficiaires = stats);
    
    // Load Objets de visite from backend
    this.parametresService.getParametresActifsByType('OBJET_VISITE').subscribe((params: Parametre[]) => {
      this.objetOptions = params.map(p => ({
        label: p.libelle,
        value: p.libelle
      }));
    });
  }

  loadEntrepreneur(id: number) {
    this.service.getById(id).subscribe(e => {
      this.entrepreneur = e;
      if (e) this.incubation = { ...e.incubation };
    });
    this.statsService.getStatBeneficiaire(id).subscribe(stat => {
      this.statRemboursement = stat;
    });
  }

  // ── Terrain (Wizard) ───────────────────────────
  emptyVisite(): Omit<Visite, 'id'> {
    return {
      date: '', animateur: '', lieu: '',
      objet: '', objetAutre: '',
      activitesPrevues: '', activitesRealisees: '', niveauAvancement: 0, constatsTechniques: '',
      montantTotal: 0, montantUtilise: 0, utilisationConforme: '', piecesJustificatives: '', situationRemboursement: '',
      difficultesTechniques: false, difficultesFinancieres: false, difficultesOrganisationnelles: false, difficultesAutres: false, descriptionDifficultes: '',
      mesuresCorrectives: '', recommandations: '', appreciationGenerale: '',
      observations: '', engagementBeneficiaire: ''
    };
  }

  openNewVisite(): void {
    this.newVisite = this.emptyVisite();
    if (this.entrepreneur) {
      this.newVisite.montantTotal = this.entrepreneur.montantPret;
      this.newVisite.situationRemboursement = (this.reliquat > 0) ? 'En cours' : 'Soldé';
    }
    this.newVisiteDateObj = undefined;
    this.currentStep = 1;
    this.showVisiteDialog = true;
  }

  goToStep(step: number): void {
    if (step >= 1 && step <= this.totalSteps) {
      this.currentStep = step;
    }
  }

  nextStep(): void {
    if (this.currentStep < this.totalSteps) this.currentStep++;
  }

  prevStep(): void {
    if (this.currentStep > 1) this.currentStep--;
  }

  saveVisite(): void {
    if (!this.entrepreneur || !this.newVisiteDateObj) return;
    this.newVisite.date = this.newVisiteDateObj.toISOString().split('T')[0];
    this.service.addVisite(this.entrepreneur.id, this.newVisite).subscribe({
      next: () => {
        this.loadEntrepreneur(this.entrepreneur!.id);
        this.showVisiteDialog = false;
        this.messageService.add({ severity: 'success', summary: 'Succès', detail: 'Fiche de visite enregistrée avec succès' });
      },
      error: (err) => {
        console.error(err);
        this.messageService.add({ severity: 'error', summary: 'Erreur', detail: err.error?.message || 'Erreur lors de l\'enregistrement de la visite' });
      }
    });
  }
  
  
  visiteToPrint?: Visite;

  // Imprimer spécifiquement la fiche de suivi terrain
  printVisite(v: Visite): void {
    this.visiteToPrint = v;
    setTimeout(() => {
      window.print();
    }, 100);
  }

  // ── Incubation ─────────────────────────────────
  saveIncubation(): void {
    if (!this.entrepreneur) return;
    this.service.updateIncubation(this.entrepreneur.id, this.incubation).subscribe(() => {
      this.loadEntrepreneur(this.entrepreneur!.id);
    });
  }

  badgeSeverity(etat: EtatIncubation): 'success' | 'warning' | 'danger' {
    if (etat === 'Oui') return 'success';
    if (etat === 'Non') return 'danger';
    return 'warning';
  }

  // ── Remboursements ─────────────────────────────
  emptyRemb(): Omit<Remboursement, 'id'> {
    return { reference: '', date: '', echeance: '', montant: 0 };
  }

  openNewRemb(): void {
    this.newRemb = this.emptyRemb();
    this.newRembDateObj = undefined;
    this.newRembEcheanceObj = undefined;
    this.showRembDialog = true;
  }

  saveRemb(): void {
    if (!this.entrepreneur || !this.newRembDateObj || !this.newRemb.montant) return;
    this.newRemb.date = this.newRembDateObj.toISOString().split('T')[0];
    if (this.newRembEcheanceObj) {
      this.newRemb.echeance = this.newRembEcheanceObj.toISOString().split('T')[0];
    }
    this.service.addRemboursement(this.entrepreneur.id, this.newRemb).subscribe(() => {
      this.loadEntrepreneur(this.entrepreneur!.id);
      this.showRembDialog = false;
    });
  }

  isEnRetard(r: Remboursement): boolean {
    return new Date(r.date) > new Date(r.echeance);
  }

  joursRetard(r: Remboursement): number {
    const diff = new Date(r.date).getTime() - new Date(r.echeance).getTime();
    return Math.max(0, Math.round(diff / (1000 * 60 * 60 * 24)));
  }

  // ── Impression ─────────────────────────────────
  get entrepreneursPrint(): Entrepreneur[] {
    if (this.printFilter === 'general') return this.allEntrepreneurs;
    return this.allEntrepreneurs.filter(e => e.departement === this.printFilter);
  }

  totalVersePrint(e: Entrepreneur): number {
    const s = this.statsAllBeneficiaires.find(x => x.entrepreneurId === e.id);
    return s ? s.totalVerse : 0;
  }
  reliquatPrint(e: Entrepreneur): number {
    const s = this.statsAllBeneficiaires.find(x => x.entrepreneurId === e.id);
    return s ? s.reliquat : 0;
  }
  tauxPrint(e: Entrepreneur): number {
    const s = this.statsAllBeneficiaires.find(x => x.entrepreneurId === e.id);
    return s ? Math.round(s.tauxRemboursement) : 0;
  }

  get totalPretAll(): number {
    // Return fixed sum based on 500,000 to match new rules
    return this.entrepreneursPrint.length * 500000;
  }
  get totalVerseAll(): number {
    return this.entrepreneursPrint.reduce((s, e) => s + this.totalVersePrint(e), 0);
  }
  get totalReliquatAll(): number {
    return this.entrepreneursPrint.reduce((s, e) => s + this.reliquatPrint(e), 0);
  }

  print(): void {
    window.print();
  }
}
