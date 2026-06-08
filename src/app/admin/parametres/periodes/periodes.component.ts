import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { ToastModule } from 'primeng/toast';
import { TooltipModule } from 'primeng/tooltip';
import { MenuItem, MessageService } from 'primeng/api';

import { ParametresService, Parametre } from '../../../core/services/parametres.service';

import { MenuModule } from 'primeng/menu';
import { ConfirmModalComponent } from '../../../shared/components/confirm-modal/confirm-modal.component';

@Component({
  selector: 'app-periodes',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    CardModule,
    TableModule,
    ButtonModule,
    TagModule,
    DialogModule,
    InputTextModule,
    ToastModule,
    TooltipModule,
    MenuModule,
    ConfirmModalComponent
  ],
  providers: [MessageService],
  templateUrl: './periodes.component.html'
})
export class PeriodesComponent implements OnInit {
  periodes: Parametre[] = [];

  showDialog = false;
  currentPeriode: Partial<Parametre> = {};
  isEditing = false;

  showConfirmDelete = false;
  confirmDeleteMessage = '';
  periodeToDelete: Parametre | null = null;

  targetPeriode: any;
  menuItems: MenuItem[] = [];

  constructor(
    private parametresService: ParametresService,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.loadPeriodes();
  }

  loadPeriodes(): void {
    this.parametresService.getParametresByType('PERIODE').subscribe({
      next: (data) => {
        this.periodes = data;
      },
      error: (err) => console.error(err)
    });
  }

  openNew(): void {
    this.currentPeriode = { actif: true, type: 'PERIODE', code: '', libelle: '' };
    this.isEditing = false;
    this.showDialog = true;
  }

  editPeriode(periode: Parametre): void {
    this.currentPeriode = { ...periode };
    this.isEditing = true;
    this.showDialog = true;
  }

  savePeriode(): void {
    if (!this.currentPeriode.code || !this.currentPeriode.libelle) {
      this.messageService.add({ severity: 'warn', summary: 'Validation', detail: 'Veuillez remplir les champs obligatoires' });
      return;
    }

    const request = this.isEditing 
      ? this.parametresService.updateParametre(this.currentPeriode as Parametre)
      : this.parametresService.addParametre(this.currentPeriode);

    request.subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Succès', detail: 'Période enregistrée' });
        this.showDialog = false;
        this.loadPeriodes();
      },
      error: (err) => {
        this.messageService.add({ severity: 'error', summary: 'Erreur', detail: err.error?.message || 'Erreur lors de la sauvegarde' });
      }
    });
  }

  toggleStatus(periode: Parametre): void {
    this.parametresService.updateParametre({ ...periode, actif: !periode.actif }).subscribe({
      next: () => {
        this.loadPeriodes();
        this.messageService.add({ severity: 'info', summary: 'Statut modifié', detail: 'Le statut de la période a été mis à jour.' });
      },
      error: (err) => console.error(err)
    });
  }

  deletePeriode(periode: Parametre): void {
    this.periodeToDelete = periode;
    this.confirmDeleteMessage = `Voulez-vous vraiment supprimer "${periode.libelle}" ?`;
    this.showConfirmDelete = true;
  }

  onConfirmDelete(): void {
    if (!this.periodeToDelete) return;
    this.parametresService.deleteParametre(this.periodeToDelete.id!).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Succès', detail: 'Période supprimée' });
        this.loadPeriodes();
      },
      error: (err) => {
        this.messageService.add({ severity: 'error', summary: 'Erreur', detail: err.error?.message || 'Erreur lors de la suppression' });
      }
    });
    this.periodeToDelete = null;
  }

  toggleMenu(menu: any, event: Event, periode: Parametre): void {
    this.targetPeriode = periode;
    this.menuItems = [
      {
        label: 'Modifier',
        icon: 'pi pi-pencil',
        command: () => this.editPeriode(this.targetPeriode)
      },
      {
        label: this.targetPeriode.actif ? 'Désactiver' : 'Activer',
        icon: this.targetPeriode.actif ? 'pi pi-times-circle' : 'pi pi-check-circle',
        command: () => this.toggleStatus(this.targetPeriode)
      },
      {
        label: 'Supprimer',
        icon: 'pi pi-trash',
        command: () => this.deletePeriode(this.targetPeriode)
      }
    ];
    menu.toggle(event);
  }
}
