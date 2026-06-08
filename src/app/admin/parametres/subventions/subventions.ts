import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { CheckboxModule } from 'primeng/checkbox';
import { MultiSelectModule } from 'primeng/multiselect';
import { DialogModule } from 'primeng/dialog';
import { TooltipModule } from 'primeng/tooltip';
import { ToastModule } from 'primeng/toast';
import { MenuModule } from 'primeng/menu';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { MenuItem, MessageService } from 'primeng/api';
import { ParametresService, Secteur, Subvention } from '../../../core/services/parametres.service';
import { ConfirmModalComponent } from '../../../shared/components/confirm-modal/confirm-modal.component';

@Component({
  selector: 'app-subventions',
  standalone: true,
  imports: [
    CommonModule, FormsModule, TableModule, ButtonModule,
    InputTextModule, InputNumberModule, CheckboxModule, MultiSelectModule,
    DialogModule, TooltipModule, ToastModule, MenuModule, ConfirmModalComponent
  ],
  providers: [MessageService],
  templateUrl: './subventions.html',
  styleUrl: './subventions.scss',
})
export class SubventionsComponent implements OnInit {
  subventions: Subvention[] = [];
  secteurs: Secteur[] = [];
  showDialog = false;
  editMode = false;
  loading = false;
  saving = false;

  currentSubvention: Partial<Subvention> = {
    annee: new Date().getFullYear(),
    budgetGlobal: 0,
    secteursEligibles: [],
    statut: 'Ouvert'
  };

  targetSubvention: any;
  menuItems: MenuItem[] = [];

  showConfirmDelete = false;
  confirmDeleteMessage = '';
  subventionToDelete: Subvention | null = null;

  constructor(
    private parametresService: ParametresService,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.load();
    this.parametresService.getSecteurs().subscribe({
      next: (data) => this.secteurs = data,
      error: (err) => console.error('Erreur chargement secteurs:', err)
    });
  }

  load(): void {
    this.loading = true;
    this.parametresService.getSubventions().subscribe({
      next: (data) => {
        this.subventions = data;
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        const msg = err?.error?.message || 'Impossible de charger les campagnes';
        this.messageService.add({ severity: 'error', summary: 'Erreur', detail: `${msg} (HTTP ${err?.status})`, life: 7000 });
        console.error('Erreur GET subventions:', err);
      }
    });
  }

  openNew(): void {
    this.currentSubvention = {
      annee: new Date().getFullYear(),
      budgetGlobal: 0,
      secteursEligibles: [],
      statut: 'Ouvert'
    };
    this.editMode = false;
    this.showDialog = true;
  }

  openEdit(subvention: Subvention): void {
    this.currentSubvention = { ...subvention, secteursEligibles: [...subvention.secteursEligibles] };
    this.editMode = true;
    this.showDialog = true;
  }

  isSecteurSelected(id: number): boolean {
    return (this.currentSubvention.secteursEligibles || []).includes(id);
  }

  toggleSecteur(id: number): void {
    const list = this.currentSubvention.secteursEligibles || [];
    const idx = list.indexOf(id);
    if (idx === -1) {
      this.currentSubvention.secteursEligibles = [...list, id];
    } else {
      this.currentSubvention.secteursEligibles = list.filter(s => s !== id);
    }
  }

  getSecteurNoms(ids: number[]): string {
    return this.secteurs
      .filter(s => ids.includes(s.id))
      .map(s => s.nom)
      .join(', ');
  }

  save(): void {
    if (!this.currentSubvention.annee) {
      this.messageService.add({ severity: 'warn', summary: 'Champ requis', detail: "L'année est obligatoire", life: 3000 });
      return;
    }
    this.saving = true;
    const operation$ = this.editMode
      ? this.parametresService.updateSubvention(this.currentSubvention as Subvention)
      : this.parametresService.addSubvention(this.currentSubvention);

    operation$.subscribe({
      next: () => {
        this.saving = false;
        this.showDialog = false;
        this.messageService.add({
          severity: 'success',
          summary: 'Succès',
          detail: this.editMode ? 'Campagne modifiée' : 'Campagne créée avec succès',
          life: 3000
        });
        this.load();
      },
      error: (err) => {
        this.saving = false;
        const msg = err?.error?.message || 'Erreur lors de la sauvegarde';
        this.messageService.add({ severity: 'error', summary: 'Erreur', detail: `${msg} (HTTP ${err?.status})`, life: 7000 });
        console.error('Erreur save subvention:', err);
      }
    });
  }

  deleteSubvention(s: Subvention): void {
    this.subventionToDelete = s;
    this.confirmDeleteMessage = `Voulez-vous vraiment supprimer la campagne ${s.annee} ?`;
    this.showConfirmDelete = true;
  }

  onConfirmDelete(): void {
    this.messageService.add({ severity: 'info', summary: 'Info', detail: 'Suppression non disponible via API', life: 3000 });
    this.subventionToDelete = null;
  }

  toggleMenu(menu: any, event: Event, subvention: Subvention): void {
    this.targetSubvention = subvention;
    this.menuItems = [
      {
        label: 'Modifier',
        icon: 'pi pi-pencil',
        command: () => this.openEdit(this.targetSubvention)
      },
      {
        label: 'Supprimer',
        icon: 'pi pi-trash',
        command: () => this.deleteSubvention(this.targetSubvention)
      }
    ];
    menu.toggle(event);
  }
}
