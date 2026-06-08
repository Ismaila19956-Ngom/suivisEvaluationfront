import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { DropdownModule } from 'primeng/dropdown';
import { ToastModule } from 'primeng/toast';
import { TooltipModule } from 'primeng/tooltip';
import { MenuItem, MessageService } from 'primeng/api';

import { ParametresService, Parametre } from '../../../core/services/parametres.service';

import { TabViewModule } from 'primeng/tabview';
import { MenuModule } from 'primeng/menu';
import { ConfirmModalComponent } from '../../../shared/components/confirm-modal/confirm-modal.component';

@Component({
  selector: 'app-decoupage',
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
    DropdownModule,
    ToastModule,
    TooltipModule,
    TabViewModule,
    MenuModule,
    ConfirmModalComponent
  ],
  providers: [MessageService],
  templateUrl: './decoupage.component.html'
})
export class DecoupageComponent implements OnInit {
  parametres: Parametre[] = [];
  
  regions: Parametre[] = [];
  departements: Parametre[] = [];
  communes: Parametre[] = [];

  showDialog = false;
  currentParam: Partial<Parametre> = {};
  isEditing = false;

  parentOptions: { label: string, value: number }[] = [];

  showConfirmDelete = false;
  confirmDeleteMessage = '';
  paramToDelete: Parametre | null = null;

  targetParam: any;
  menuItems: MenuItem[] = [];

  constructor(
    private parametresService: ParametresService,
    private messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.loadParametres();
  }

  loadParametres(): void {
    this.parametresService.getParametres().subscribe({
      next: (data) => {
        this.parametres = data;
        this.regions = data.filter(p => p.type === 'REGION');
        this.departements = data.filter(p => p.type === 'DEPARTEMENT');
        this.communes = data.filter(p => p.type === 'COMMUNE');
      },
      error: (err) => console.error(err)
    });
  }

  openNew(type: string): void {
    this.currentParam = { actif: true, type: type };
    this.isEditing = false;
    this.updateParentOptions(type);
    this.showDialog = true;
  }

  editParam(param: Parametre): void {
    this.currentParam = { ...param };
    this.isEditing = true;
    this.updateParentOptions(param.type);
    this.showDialog = true;
  }

  updateParentOptions(type: string) {
    if (type === 'DEPARTEMENT') {
      this.parentOptions = this.regions.map(r => ({ label: r.libelle, value: r.id! }));
    } else if (type === 'COMMUNE') {
      this.parentOptions = this.departements.map(d => ({ label: d.libelle, value: d.id! }));
    } else {
      this.parentOptions = [];
    }
  }

  getParentName(parentId?: number): string {
    if (!parentId) return '-';
    const parent = this.parametres.find(p => p.id === parentId);
    return parent ? parent.libelle : '-';
  }

  saveParam(): void {
    if (!this.currentParam.code || !this.currentParam.libelle) {
      this.messageService.add({ severity: 'warn', summary: 'Validation', detail: 'Veuillez remplir les champs obligatoires' });
      return;
    }

    if ((this.currentParam.type === 'DEPARTEMENT' || this.currentParam.type === 'COMMUNE') && !this.currentParam.parentId) {
      this.messageService.add({ severity: 'warn', summary: 'Validation', detail: 'Veuillez sélectionner le parent (Région ou Département)' });
      return;
    }

    const request = this.isEditing 
      ? this.parametresService.updateParametre(this.currentParam as Parametre)
      : this.parametresService.addParametre(this.currentParam);

    request.subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Succès', detail: 'Référentiel enregistré' });
        this.showDialog = false;
        this.loadParametres();
      },
      error: (err) => {
        this.messageService.add({ severity: 'error', summary: 'Erreur', detail: err.error?.message || 'Erreur lors de la sauvegarde' });
      }
    });
  }

  toggleStatus(param: Parametre): void {
    this.parametresService.updateParametre({ ...param, actif: !param.actif }).subscribe({
      next: () => {
        this.loadParametres();
        this.messageService.add({ severity: 'info', summary: 'Statut modifié', detail: 'Le statut du référentiel a été mis à jour.' });
      },
      error: (err) => console.error(err)
    });
  }

  deleteParam(param: Parametre): void {
    this.paramToDelete = param;
    this.confirmDeleteMessage = `Voulez-vous vraiment supprimer "${param.libelle}" ?`;
    this.showConfirmDelete = true;
  }

  onConfirmDelete(): void {
    if (!this.paramToDelete) return;
    this.parametresService.deleteParametre(this.paramToDelete.id!).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Supprimé', detail: 'Référentiel supprimé avec succès' });
        this.loadParametres();
      },
      error: (err) => {
        this.messageService.add({ severity: 'error', summary: 'Erreur', detail: err.error?.message || 'Impossible de supprimer ce référentiel' });
      }
    });
    this.paramToDelete = null;
  }

  toggleMenu(menu: any, event: Event, param: Parametre): void {
    this.targetParam = param;
    this.menuItems = [
      {
        label: 'Modifier',
        icon: 'pi pi-pencil',
        command: () => this.editParam(this.targetParam)
      },
      {
        label: this.targetParam.actif ? 'Désactiver' : 'Activer',
        icon: this.targetParam.actif ? 'pi pi-times-circle' : 'pi pi-check-circle',
        command: () => this.toggleStatus(this.targetParam)
      },
      {
        label: 'Supprimer',
        icon: 'pi pi-trash',
        styleClass: 'text-red-500',
        command: () => this.deleteParam(this.targetParam)
      }
    ];
    menu.toggle(event);
  }
}
