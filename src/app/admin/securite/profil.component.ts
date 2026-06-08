import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { DialogModule } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { DropdownModule } from 'primeng/dropdown';
import { MessageService, MenuItem } from 'primeng/api';
import { ConfirmModalComponent } from '../../shared/components/confirm-modal/confirm-modal.component';
import { TableModule } from 'primeng/table';
import { InputSwitchModule } from 'primeng/inputswitch';
import { MenuModule } from 'primeng/menu';
import { ProfilService, Profil } from '../../core/services/profil.service';
import { AuthService } from '../../core/services/auth.service';

const ALL_PERMISSIONS = [
  { value: 'ALL_ACCESS', module: 'Système', sousMenu: 'Administration', fonctionnalite: 'Accès total' },
  { value: 'READ_DASHBOARD', module: 'Général', sousMenu: 'Tableau de bord', fonctionnalite: 'Consulter' },
  
  { value: 'READ_ENTREPRENEUR', module: 'Gestion', sousMenu: 'Entrepreneurs', fonctionnalite: 'Consulter' },
  { value: 'CREATE_ENTREPRENEUR', module: 'Gestion', sousMenu: 'Entrepreneurs', fonctionnalite: 'Créer' },
  { value: 'UPDATE_ENTREPRENEUR', module: 'Gestion', sousMenu: 'Entrepreneurs', fonctionnalite: 'Modifier' },
  { value: 'DELETE_ENTREPRENEUR', module: 'Gestion', sousMenu: 'Entrepreneurs', fonctionnalite: 'Supprimer' },
  
  { value: 'READ_REPORT', module: 'Gestion', sousMenu: 'Rapports', fonctionnalite: 'Consulter' },
  { value: 'READ_PAYMENT', module: 'Finance', sousMenu: 'Paiements', fonctionnalite: 'Consulter' },
  
  { value: 'READ_PROJECT', module: 'Gestion', sousMenu: 'Projets', fonctionnalite: 'Consulter' },
  { value: 'CREATE_PROJECT', module: 'Gestion', sousMenu: 'Projets', fonctionnalite: 'Créer' },
  { value: 'UPDATE_PROJECT', module: 'Gestion', sousMenu: 'Projets', fonctionnalite: 'Modifier' },
  { value: 'DELETE_PROJECT', module: 'Gestion', sousMenu: 'Projets', fonctionnalite: 'Supprimer' },
  
  { value: 'READ_INDICATOR', module: 'Gestion', sousMenu: 'Indicateurs', fonctionnalite: 'Consulter' },
  { value: 'CREATE_INDICATOR', module: 'Gestion', sousMenu: 'Indicateurs', fonctionnalite: 'Créer' },
  { value: 'UPDATE_INDICATOR', module: 'Gestion', sousMenu: 'Indicateurs', fonctionnalite: 'Modifier' },
  { value: 'DELETE_INDICATOR', module: 'Gestion', sousMenu: 'Indicateurs', fonctionnalite: 'Supprimer' },
  
  { value: 'READ_MESSAGE', module: 'Communication', sousMenu: 'Messages', fonctionnalite: 'Consulter' },
  
  { value: 'READ_SETTINGS', module: 'Système', sousMenu: 'Paramètres', fonctionnalite: 'Consulter' },
  { value: 'UPDATE_SETTINGS', module: 'Système', sousMenu: 'Paramètres', fonctionnalite: 'Modifier' },
  
  { value: 'READ_USER', module: 'Sécurité', sousMenu: 'Utilisateurs', fonctionnalite: 'Consulter' },
  { value: 'CREATE_USER', module: 'Sécurité', sousMenu: 'Utilisateurs', fonctionnalite: 'Créer' },
  { value: 'UPDATE_USER', module: 'Sécurité', sousMenu: 'Utilisateurs', fonctionnalite: 'Modifier' },
  { value: 'DELETE_USER', module: 'Sécurité', sousMenu: 'Utilisateurs', fonctionnalite: 'Supprimer' },
  
  { value: 'READ_PROFILE', module: 'Sécurité', sousMenu: 'Profils', fonctionnalite: 'Consulter' },
  { value: 'CREATE_PROFILE', module: 'Sécurité', sousMenu: 'Profils', fonctionnalite: 'Créer' },
  { value: 'UPDATE_PROFILE', module: 'Sécurité', sousMenu: 'Profils', fonctionnalite: 'Modifier' },
  { value: 'DELETE_PROFILE', module: 'Sécurité', sousMenu: 'Profils', fonctionnalite: 'Supprimer' },
  
  { value: 'READ_AGENT', module: 'Sécurité', sousMenu: 'Agents', fonctionnalite: 'Consulter' },
  { value: 'CREATE_AGENT', module: 'Sécurité', sousMenu: 'Agents', fonctionnalite: 'Créer' },
  { value: 'UPDATE_AGENT', module: 'Sécurité', sousMenu: 'Agents', fonctionnalite: 'Modifier' },
  { value: 'DELETE_AGENT', module: 'Sécurité', sousMenu: 'Agents', fonctionnalite: 'Supprimer' }
];

const PORTEE_OPTIONS = [
  { label: 'Toutes zones', value: 'ALL' },
  { label: 'Local', value: 'LOCAL' },
  { label: 'Régional', value: 'REGION' },
];

@Component({
  selector: 'app-profil',
  standalone: true,
  imports: [
    CommonModule, FormsModule, ButtonModule, InputTextModule,
    DialogModule, ToastModule, DropdownModule, ConfirmModalComponent,
    TableModule, InputSwitchModule, MenuModule
  ],
  providers: [MessageService],
  template: `
    <p-toast position="top-right"></p-toast>
    <app-confirm-modal
      [(visible)]="showConfirmDelete"
      title="Êtes-vous sûr ?"
      [message]="confirmDeleteMessage"
      acceptLabel="Oui, supprimer"
      rejectLabel="Annuler"
      (accepted)="onConfirmDelete()">
    </app-confirm-modal>

    <div class="cnaas-layout">
      <!-- Left Sidebar: Profils -->
      <div class="cnaas-sidebar">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
           <h3 style="margin: 0; color: #2c3e50; font-size: 1.2rem;">Profils</h3>
           <button *ngIf="authService.hasPermission('CREATE_PROFILE')" pButton icon="pi pi-plus" class="p-button-rounded p-button-success p-button-text" pTooltip="Créer un profil" (click)="openNew()"></button>
        </div>

        <div class="profil-list">
          <div *ngFor="let p of profils" 
               class="profil-card" 
               [class.active]="selectedProfil?.id === p.id" 
               (click)="selectProfil(p)">
             <div class="profil-card-content">
                <div class="profil-name">{{ p.libelle }}</div>
                <div class="profil-code">{{ p.code }}</div>
             </div>
             <div class="profil-actions">
               <button pButton icon="pi pi-ellipsis-v" 
                       class="p-button-rounded p-button-text menu-btn" 
                       (click)="toggleMenu(menu, $event, p)"></button>
               <p-menu #menu [popup]="true" [model]="menuItems" appendTo="body"></p-menu>
             </div>
          </div>
          
          <div *ngIf="profils.length === 0 && !loading" class="empty-sidebar">
            Aucun profil
          </div>
        </div>
      </div>

      <!-- Right Main Content: Permissions -->
      <div class="cnaas-main" *ngIf="selectedProfil">
        <!-- Recherche Section -->
        <div class="recherche-section">
           <div class="recherche-header" (click)="searchExpanded = !searchExpanded">
              <span>Recherche</span>
              <i class="pi" [class.pi-chevron-up]="searchExpanded" [class.pi-chevron-down]="!searchExpanded"></i>
           </div>
           <div class="recherche-body" *ngIf="searchExpanded">
              <div class="grid" style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-bottom: 1.5rem;">
                 <div>
                    <label style="display:block; margin-bottom: 0.5rem; color: #555; font-size: 0.9rem;">Menu</label>
                    <p-dropdown [options]="menuOptions" [(ngModel)]="filterMenu" [style]="{'width':'100%'}" placeholder="Tous" (onChange)="applyFilters()"></p-dropdown>
                 </div>
                 <div>
                    <label style="display:block; margin-bottom: 0.5rem; color: #555; font-size: 0.9rem;">Sous menu</label>
                    <p-dropdown [options]="sousMenuOptions" [(ngModel)]="filterSousMenu" [style]="{'width':'100%'}" placeholder="Tous" (onChange)="applyFilters()"></p-dropdown>
                 </div>
              </div>
              <div style="display: flex; gap: 1.5rem; align-items: flex-end;">
                 <div style="flex: 1;">
                    <label style="display:block; margin-bottom: 0.5rem; color: #555; font-size: 0.9rem;">Recherche texte</label>
                    <input type="text" pInputText [(ngModel)]="filterText" placeholder="Ex: Ajouter, Modifier, Supprimer..." style="width: 100%;" (input)="applyFilters()">
                 </div>
                 <button pButton label="Tout cocher" icon="pi pi-check-square" class="p-button-outlined p-button-success" (click)="checkAll()"></button>
                 <button pButton label="Tout décocher" icon="pi pi-stop" class="p-button-outlined p-button-danger" (click)="uncheckAll()"></button>
                 <button pButton label="Réinitialiser" class="p-button-outlined" style="color: #6c757d; border-color: #ced4da;" (click)="resetFilters()"></button>
              </div>
           </div>
        </div>

        <!-- Permissions Datatable -->
        <p-table [value]="filteredPermissions" styleClass="p-datatable-sm cnaas-table">
          <ng-template pTemplate="header">
             <tr>
               <th style="width: 5rem; text-align: center;"></th>
               <th>MODULE</th>
               <th>SOUS MENU</th>
               <th>FONCTIONNALITÉ</th>
             </tr>
          </ng-template>
          <ng-template pTemplate="body" let-perm>
             <tr>
               <td style="text-align: center;">
                  <p-inputSwitch [ngModel]="hasPermission(perm.value)" (ngModelChange)="togglePermission(perm.value, $event)"></p-inputSwitch>
               </td>
               <td style="font-weight: 500; color: #333;">{{ perm.module }}</td>
               <td>{{ perm.sousMenu }}</td>
               <td>{{ perm.fonctionnalite }}</td>
             </tr>
          </ng-template>
          <ng-template pTemplate="emptymessage">
             <tr>
               <td colspan="4" style="text-align: center; padding: 2rem;">Aucune permission trouvée</td>
             </tr>
          </ng-template>
        </p-table>
      </div>

      <div class="cnaas-main empty-main" *ngIf="!selectedProfil && !loading">
         <i class="pi pi-shield" style="font-size: 3rem; color: #ccc; margin-bottom: 1rem;"></i>
         <p style="color: #666; font-size: 1.1rem;">Sélectionnez un profil pour configurer ses permissions</p>
      </div>
    </div>

    <!-- Dialog Créer / Modifier Profil -->
    <p-dialog
      [(visible)]="showDialog"
      [header]="editMode ? 'Modifier le profil' : 'Nouveau profil'"
      [modal]="true"
      [style]="{ width: '550px' }"
      [draggable]="false">

      <div class="dialog-form" style="display: flex; flex-direction: column; gap: 1.2rem; padding-top: 1rem;">
        <div>
          <label style="display:block; margin-bottom:0.5rem; font-weight: 500;">Code * <small style="color:#888;">(ex: SUPERVISEUR)</small></label>
          <input pInputText [(ngModel)]="currentProfil.code" placeholder="Code unique" style="width: 100%; text-transform:uppercase" [disabled]="editMode" />
        </div>
        <div>
          <label style="display:block; margin-bottom:0.5rem; font-weight: 500;">Libellé *</label>
          <input pInputText [(ngModel)]="currentProfil.libelle" placeholder="Nom du profil" style="width: 100%;" />
        </div>
        <div>
          <label style="display:block; margin-bottom:0.5rem; font-weight: 500;">Portée</label>
          <p-dropdown [options]="porteeOptions" [(ngModel)]="currentProfil.portee" optionLabel="label" optionValue="value" placeholder="Sélectionner" [style]="{'width': '100%'}" appendTo="body"></p-dropdown>
        </div>
      </div>

      <ng-template pTemplate="footer">
        <button pButton label="Annuler" class="p-button-text p-button-secondary" (click)="showDialog = false"></button>
        <button pButton label="Enregistrer" class="p-button-success" [loading]="saving" (click)="save()"></button>
      </ng-template>
    </p-dialog>
  `,
  styles: [`
    .cnaas-layout {
      display: flex;
      gap: 1.5rem;
      min-height: calc(100vh - 120px);
      align-items: flex-start;
    }
    .cnaas-sidebar {
      width: 320px;
      flex-shrink: 0;
      background: transparent;
    }
    .profil-list {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }
    .profil-card {
      background: white;
      border-radius: 8px;
      padding: 1.2rem 1rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      cursor: pointer;
      box-shadow: 0 1px 3px rgba(0,0,0,0.05);
      border-left: 4px solid transparent;
      transition: all 0.2s;
    }
    .profil-card:hover {
      box-shadow: 0 4px 6px rgba(0,0,0,0.08);
    }
    .profil-card.active {
      background: #075a26;
      color: white;
      border-left: 4px solid #f9a826; /* Accent color */
    }
    .profil-name {
      font-weight: 700;
      font-size: 1.05rem;
      margin-bottom: 0.3rem;
    }
    .profil-code {
      font-size: 0.8rem;
      color: #888;
      text-transform: uppercase;
    }
    .profil-card.active .profil-code {
      color: #a8d5ba;
    }
    .profil-actions .menu-btn {
      color: #888;
    }
    .profil-card.active .profil-actions .menu-btn {
      color: #fff;
      background: rgba(255,255,255,0.2);
    }
    .profil-card.active .profil-actions .menu-btn:hover {
      background: rgba(255,255,255,0.3);
    }

    .empty-sidebar {
      text-align: center;
      padding: 2rem;
      color: #888;
      background: white;
      border-radius: 8px;
    }

    .cnaas-main {
      flex: 1;
      background: transparent;
      min-width: 0;
    }
    .empty-main {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      background: white;
      border-radius: 8px;
      height: 400px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.05);
    }

    .recherche-section {
      background: white;
      border-radius: 8px;
      margin-bottom: 1.5rem;
      box-shadow: 0 1px 3px rgba(0,0,0,0.05);
      overflow: hidden;
    }
    .recherche-header {
      padding: 1rem 1.5rem;
      color: #075a26;
      font-weight: 600;
      font-size: 1rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      cursor: pointer;
      background: #fdfdfd;
      border-bottom: 1px solid #f0f0f0;
    }
    .recherche-header:hover {
      background: #f9fbfc;
    }
    .recherche-body {
      padding: 1.5rem;
      background: white;
    }

    /* Custom Datatable */
    ::ng-deep .cnaas-table .p-datatable-thead > tr > th {
      background: #075a26 !important;
      color: white !important;
      font-size: 0.85rem;
      font-weight: 600;
      padding: 1rem !important;
      border: none !important;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    ::ng-deep .cnaas-table .p-datatable-tbody > tr > td {
      padding: 1rem !important;
      border-bottom: 1px solid #f0f0f0;
      font-size: 0.95rem;
      color: #555;
    }
    ::ng-deep .cnaas-table .p-datatable-tbody > tr:hover {
      background: #f9fbfc !important;
    }

    /* Custom InputSwitch */
    ::ng-deep .p-inputswitch.p-inputswitch-checked .p-inputswitch-slider {
      background: #075a26 !important;
    }
    ::ng-deep .p-inputswitch .p-inputswitch-slider {
      border-radius: 30px;
    }
  `]
})
export class ProfilComponent implements OnInit {
  profils: Profil[] = [];
  selectedProfil: Profil | null = null;
  showDialog = false;
  editMode = false;
  loading = false;
  saving = false;

  allPermissions = ALL_PERMISSIONS;
  filteredPermissions = ALL_PERMISSIONS;
  
  porteeOptions = PORTEE_OPTIONS;
  currentProfil: Partial<Profil> & { permissions: string[] } = { code: '', libelle: '', portee: 'ALL', permissions: [] };

  menuItems: MenuItem[] = [];

  showConfirmDelete = false;
  confirmDeleteMessage = '';
  profilToDelete: Profil | null = null;
  targetProfil: Profil | null = null;

  searchExpanded = true;
  filterMenu: string | null = null;
  filterSousMenu: string | null = null;
  filterText: string = '';

  menuOptions = [{ label: 'Tous', value: null }, ...[...new Set(ALL_PERMISSIONS.map(p => p.module))].map(m => ({ label: m, value: m }))];
  sousMenuOptions = [{ label: 'Tous', value: null }, ...[...new Set(ALL_PERMISSIONS.map(p => p.sousMenu))].map(sm => ({ label: sm, value: sm }))];

  constructor(
    private profilService: ProfilService,
    private messageService: MessageService,
    public authService: AuthService
  ) {}

  ngOnInit(): void {
    this.load();
    this.menuItems = [];
    if (this.authService.hasPermission('UPDATE_PROFILE')) {
      this.menuItems.push({ label: 'Modifier', icon: 'pi pi-pencil', command: () => { if (this.targetProfil) this.openEdit(this.targetProfil); } });
    }
    if (this.authService.hasPermission('DELETE_PROFILE')) {
      this.menuItems.push({ label: 'Supprimer', icon: 'pi pi-trash', command: () => { if (this.targetProfil) this.confirmDelete(this.targetProfil); } });
    }
  }

  load(): void {
    this.loading = true;
    this.profilService.getProfils().subscribe({
      next: (data) => {
        this.profils = data;
        this.loading = false;
        if (this.selectedProfil) {
          this.selectedProfil = data.find(p => p.id === this.selectedProfil!.id) || null;
        } else if (data.length > 0) {
          this.selectedProfil = data[0]; // Select first by default
        }
      },
      error: (err) => {
        this.loading = false;
        const msg = err?.error?.message || 'Impossible de charger les profils';
        this.messageService.add({ severity: 'error', summary: 'Erreur', detail: `${msg} (HTTP ${err?.status})`, life: 7000 });
      }
    });
  }

  selectProfil(p: Profil): void {
    this.selectedProfil = p;
  }

  toggleMenu(menu: any, event: Event, profil: Profil) {
    this.targetProfil = profil;
    menu.toggle(event);
    event.stopPropagation();
  }

  openNew(): void {
    this.currentProfil = { code: '', libelle: '', portee: 'ALL', permissions: [] };
    this.editMode = false;
    this.showDialog = true;
  }

  openEdit(p: Profil): void {
    this.currentProfil = { ...p, permissions: [...(p.permissions || [])] };
    this.editMode = true;
    this.showDialog = true;
  }

  save(): void {
    if (!this.currentProfil.code?.trim() || !this.currentProfil.libelle?.trim()) {
      this.messageService.add({ severity: 'warn', summary: 'Champs requis', detail: 'Le code et le libellé sont obligatoires', life: 3000 });
      return;
    }
    this.saving = true;
    const profil = { ...this.currentProfil, code: this.currentProfil.code!.toUpperCase() };

    const op$ = this.editMode
      ? this.profilService.updateProfil(profil as Profil)
      : this.profilService.addProfil(profil);

    op$.subscribe({
      next: () => {
        this.saving = false;
        this.showDialog = false;
        this.messageService.add({ severity: 'success', summary: 'Succès', detail: this.editMode ? 'Profil modifié' : 'Profil créé', life: 3000 });
        this.load();
      },
      error: (err) => {
        this.saving = false;
        const msg = err?.error?.message || 'Erreur sauvegarde';
        this.messageService.add({ severity: 'error', summary: 'Erreur', detail: msg, life: 5000 });
      }
    });
  }

  confirmDelete(p: Profil): void {
    this.profilToDelete = p;
    this.confirmDeleteMessage = `Voulez-vous vraiment supprimer le profil "${p.libelle}" ?`;
    this.showConfirmDelete = true;
  }

  onConfirmDelete(): void {
    if (!this.profilToDelete) return;
    this.profilService.deleteProfil(this.profilToDelete.id!).subscribe({
      next: () => {
        if (this.selectedProfil?.id === this.profilToDelete?.id) this.selectedProfil = null;
        this.messageService.add({ severity: 'success', summary: 'Supprimé', detail: 'Profil supprimé', life: 3000 });
        this.load();
        this.profilToDelete = null;
      },
      error: (err) => {
        const msg = err?.error?.message || 'Erreur suppression';
        this.messageService.add({ severity: 'error', summary: 'Erreur', detail: msg, life: 5000 });
        this.profilToDelete = null;
      }
    });
  }

  // Permissions logic
  hasPermission(value: string): boolean {
    return (this.selectedProfil?.permissions || []).includes(value);
  }

  togglePermission(permValue: string, checked: boolean) {
    if (!this.selectedProfil) return;
    
    let perms = [...(this.selectedProfil.permissions || [])];
    if (checked) {
      if (!perms.includes(permValue)) perms.push(permValue);
    } else {
      perms = perms.filter(p => p !== permValue);
    }
    
    this.updatePermissionsBatch(perms);
  }

  checkAll() {
    if (!this.selectedProfil) return;
    const allPerms = this.filteredPermissions.map(p => p.value);
    const currentPerms = new Set(this.selectedProfil.permissions || []);
    allPerms.forEach(p => currentPerms.add(p));
    this.updatePermissionsBatch(Array.from(currentPerms));
  }

  uncheckAll() {
    if (!this.selectedProfil) return;
    const allPerms = this.filteredPermissions.map(p => p.value);
    const currentPerms = (this.selectedProfil.permissions || []).filter(p => !allPerms.includes(p));
    this.updatePermissionsBatch(currentPerms);
  }

  updatePermissionsBatch(newPerms: string[]) {
    if (!this.selectedProfil) return;
    
    const updatedProfil = { ...this.selectedProfil, permissions: newPerms };
    this.selectedProfil.permissions = newPerms; // optimistic UI
    
    this.profilService.updateProfil(updatedProfil as Profil).subscribe({
      next: () => {
         this.messageService.add({ severity: 'success', summary: 'Enregistré', detail: 'Permissions mises à jour', life: 2000 });
      },
      error: () => {
         this.load(); // Revert on error by reloading from server
         this.messageService.add({ severity: 'error', summary: 'Erreur', detail: 'Impossible de mettre à jour', life: 3000 });
      }
    });
  }

  // Filtering logic
  applyFilters() {
    this.filteredPermissions = this.allPermissions.filter(p => {
       const matchMenu = this.filterMenu ? p.module === this.filterMenu : true;
       const matchSousMenu = this.filterSousMenu ? p.sousMenu === this.filterSousMenu : true;
       const searchTxt = this.filterText ? this.filterText.toLowerCase() : '';
       const matchText = searchTxt ? (
         p.module.toLowerCase().includes(searchTxt) ||
         p.sousMenu.toLowerCase().includes(searchTxt) ||
         p.fonctionnalite.toLowerCase().includes(searchTxt)
       ) : true;
       
       return matchMenu && matchSousMenu && matchText;
    });
  }

  resetFilters() {
    this.filterMenu = null;
    this.filterSousMenu = null;
    this.filterText = '';
    this.applyFilters();
  }
}
