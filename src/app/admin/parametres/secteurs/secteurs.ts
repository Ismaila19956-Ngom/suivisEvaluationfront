import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { InputSwitchModule } from 'primeng/inputswitch';
import { DialogModule } from 'primeng/dialog';
import { TooltipModule } from 'primeng/tooltip';
import { ToastModule } from 'primeng/toast';
import { MenuModule } from 'primeng/menu';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { MenuItem, MessageService } from 'primeng/api';
import { ParametresService, Secteur } from '../../../core/services/parametres.service';
import { ConfirmModalComponent } from '../../../shared/components/confirm-modal/confirm-modal.component';

@Component({
  selector: 'app-secteurs',
  standalone: true,
  imports: [
    CommonModule, FormsModule, TableModule, ButtonModule,
    InputTextModule, InputSwitchModule, DialogModule, TooltipModule,
    ToastModule, MenuModule, ConfirmDialogModule, ConfirmModalComponent
  ],
  providers: [MessageService],
  templateUrl: './secteurs.html',
  styleUrl: './secteurs.scss',
})
export class SecteursComponent implements OnInit {
  secteurs: Secteur[] = [];
  showDialog = false;
  editMode = false;
  loading = false;
  saving = false;

  currentSecteur: Partial<Secteur> = { nom: '', description: '', actif: true, montantPret: 500000 };

  targetSecteur: any;
  menuItems: MenuItem[] = [];

  showConfirmDelete = false;
  confirmDeleteMessage = '';
  secteurToDelete: Secteur | null = null;

  constructor(
    private parametresService: ParametresService,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.parametresService.getSecteurs().subscribe({
      next: (data) => {
        this.secteurs = data;
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        const msg = err?.error?.message || err?.message || 'Impossible de charger les secteurs';
        this.messageService.add({ severity: 'error', summary: 'Erreur de chargement', detail: msg, life: 5000 });
        console.error('Erreur GET secteurs:', err);
      }
    });
  }

  openNew(): void {
    this.currentSecteur = { nom: '', description: '', actif: true, montantPret: 500000 };
    this.editMode = false;
    this.showDialog = true;
  }

  openEdit(secteur: Secteur): void {
    this.currentSecteur = { ...secteur };
    this.editMode = true;
    this.showDialog = true;
  }

  save(): void {
    if (!this.currentSecteur.nom?.trim()) {
      this.messageService.add({ severity: 'warn', summary: 'Champ requis', detail: 'Le nom du secteur est obligatoire', life: 3000 });
      return;
    }
    this.saving = true;
    const operation$ = this.editMode
      ? this.parametresService.updateSecteur(this.currentSecteur as Secteur)
      : this.parametresService.addSecteur(this.currentSecteur);

    operation$.subscribe({
      next: () => {
        this.saving = false;
        this.showDialog = false;
        this.messageService.add({
          severity: 'success',
          summary: 'Succès',
          detail: this.editMode ? 'Secteur modifié avec succès' : 'Secteur ajouté avec succès',
          life: 3000
        });
        this.load();
      },
      error: (err) => {
        this.saving = false;
        const msg = err?.error?.message || err?.message || 'Erreur lors de la sauvegarde';
        this.messageService.add({ severity: 'error', summary: 'Erreur', detail: `${msg} (Status: ${err?.status})`, life: 7000 });
        console.error('Erreur POST/PUT secteur:', err);
      }
    });
  }

  toggleActif(secteur: Secteur): void {
    this.parametresService.updateSecteur({ ...secteur, actif: !secteur.actif }).subscribe({
      next: () => this.load(),
      error: (err) => {
        const msg = err?.error?.message || 'Erreur lors de la mise à jour du statut';
        this.messageService.add({ severity: 'error', summary: 'Erreur', detail: msg, life: 5000 });
      }
    });
  }

  deleteSecteur(s: Secteur): void {
    this.secteurToDelete = s;
    this.confirmDeleteMessage = `Voulez-vous vraiment supprimer le secteur "${s.nom}" ?`;
    this.showConfirmDelete = true;
  }

  onConfirmDelete(): void {
    if (!this.secteurToDelete) return;
    const s = this.secteurToDelete;
    this.parametresService.deleteSecteur(s.id).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Supprimé', detail: `Secteur "${s.nom}" supprimé`, life: 3000 });
        this.load();
      },
      error: (err) => {
        const msg = err?.error?.message || 'Impossible de supprimer ce secteur';
        this.messageService.add({ severity: 'error', summary: 'Erreur', detail: msg, life: 5000 });
      }
    });
    this.secteurToDelete = null;
  }

  toggleMenu(menu: any, event: Event, secteur: Secteur): void {
    this.targetSecteur = secteur;
    this.menuItems = [
      {
        label: 'Modifier',
        icon: 'pi pi-pencil',
        command: () => this.openEdit(this.targetSecteur)
      },
      {
        label: this.targetSecteur.actif ? 'Désactiver' : 'Activer',
        icon: this.targetSecteur.actif ? 'pi pi-times-circle' : 'pi pi-check-circle',
        command: () => this.toggleActif(this.targetSecteur)
      },
      {
        label: 'Supprimer',
        icon: 'pi pi-trash',
        command: () => this.deleteSecteur(this.targetSecteur)
      }
    ];
    menu.toggle(event);
  }
}
