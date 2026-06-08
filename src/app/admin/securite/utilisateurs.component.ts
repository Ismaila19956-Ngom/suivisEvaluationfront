import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { DialogModule } from 'primeng/dialog';
import { DropdownModule } from 'primeng/dropdown';
import { InputSwitchModule } from 'primeng/inputswitch';
import { RadioButtonModule } from 'primeng/radiobutton';
import { TagModule } from 'primeng/tag';
import { MenuModule } from 'primeng/menu';
import { ToastModule } from 'primeng/toast';
import { ConfirmModalComponent } from '../../shared/components/confirm-modal/confirm-modal.component';
import { MenuItem, MessageService } from 'primeng/api';
import { AuthService } from '../../core/services/auth.service';
import { UserService } from '../../core/services/user.service';
import { AgentService } from '../../core/services/agent.service';
import { ProfilService } from '../../core/services/profil.service';

@Component({
  selector: 'app-utilisateurs',
  standalone: true,
  imports: [
    CommonModule, FormsModule, TableModule, ButtonModule, 
    InputTextModule, DialogModule, DropdownModule, 
    InputSwitchModule, RadioButtonModule, TagModule,
    MenuModule, ToastModule, ConfirmModalComponent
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
    <div class="cnaas-page">
      <div class="page-header">
        <h2 class="page-title">Liste des Utilisateurs</h2>
        <button *ngIf="authService.hasPermission('CREATE_USER')" pButton label="Nouveau" icon="pi pi-plus" class="p-button-success btn-nouveau" (click)="openNew()"></button>
      </div>

      <div class="table-container">
        <p-table [value]="users" styleClass="cnaas-table">
          <ng-template pTemplate="header">
            <tr>
              <th>LOGIN</th>
              <th>EMAIL</th>
              <th>PROFIL</th>
              <th>TYPE</th>
              <th>RATTACHÉ À</th>
              <th>STATUT</th>
              <th style="width: 120px; text-align: center;">ACTIONS</th>
            </tr>
          </ng-template>
          <ng-template pTemplate="body" let-u>
            <tr>
              <td style="color: #555; font-weight: 500;">{{ u.login }}</td>
              <td style="color: #666;">{{ u.email }}</td>
              <td>
                <span class="badge-cyan">{{ u.profil }}</span>
              </td>
              <td>
                <span [class]="u.type === 'Agent' ? 'badge-agent' : 'badge-client'">{{ u.type }}</span>
              </td>
              <td>
                <div style="font-weight: 600; color: #333;">{{ u.rattachementNom }}</div>
                <div style="font-size: 0.8rem; color: #888;" *ngIf="u.rattachementCode">{{ u.rattachementCode }}</div>
              </td>
              <td>
                <div class="statut-cell">
                   <p-inputSwitch [(ngModel)]="u.statut"></p-inputSwitch>
                   <span class="badge-actif" *ngIf="u.statut">Actif</span>
                   <span class="badge-inactif" *ngIf="!u.statut">Inactif</span>
                </div>
              </td>
              <td style="text-align: center;">
                <button pButton icon="pi pi-ellipsis-v" 
                        class="p-button-rounded p-button-text menu-btn" 
                        style="color: #6c757d;"
                        (click)="toggleMenu(menu, $event, u)"></button>
                <p-menu #menu [popup]="true" [model]="menuItems" appendTo="body"></p-menu>
              </td>
            </tr>
          </ng-template>
        </p-table>
      </div>
    </div>

    <!-- Modal Création Utilisateur -->
    <p-dialog
      [(visible)]="showModal"
      [modal]="true"
      [draggable]="false"
      [closable]="true"
      [style]="{ width: '850px' }"
      styleClass="cnaas-dialog"
      [showHeader]="false">
      
      <!-- Custom Header -->
      <div class="dialog-header">
        <h3>Créer Utilisateur - Étape {{ step }} / 2</h3>
        <button class="close-btn" (click)="showModal = false"><i class="pi pi-times"></i></button>
      </div>

      <div class="dialog-content">
        <!-- Stepper -->
        <div class="stepper">
          <div class="step-line"></div>
          <div class="step" [class.active]="step === 1">
            <div class="circle">1</div>
            <div class="label">RATTACHEMENT</div>
          </div>
          <div class="step" [class.active]="step === 2">
            <div class="circle">2</div>
            <div class="label">COMPTE</div>
          </div>
        </div>

        <!-- Etape 1 -->
        <div *ngIf="step === 1" class="step-container">
          <div class="section-title">
            <i class="pi pi-users"></i> Sélection du rattachement
          </div>
          
          <div class="form-field" style="margin-top: 1.5rem;">
            <label>Type de rattachement <span class="text-danger">*</span></label>
            <p-dropdown [options]="typeOptions" [(ngModel)]="newType" placeholder="Choisir..." styleClass="w-full"></p-dropdown>
          </div>

          <div *ngIf="newType === 'Agent'" class="agent-search-section">
            <div class="search-bar">
              <input pInputText placeholder="Rechercher par nom, email, matricule, numéro client..." class="w-full">
              <button pButton icon="pi pi-search" class="p-button-outlined btn-search"></button>
            </div>

            <p-table [value]="mockAgents" styleClass="cnaas-table modal-table">
              <ng-template pTemplate="header">
                <tr>
                  <th style="width: 3rem"></th>
                  <th>MATRICULE</th>
                  <th>NOM</th>
                  <th>EMAIL</th>
                  <th>COMPTE</th>
                </tr>
              </ng-template>
              <ng-template pTemplate="body" let-ag>
                <tr>
                  <td><p-radioButton name="agentGroup" [value]="ag" [(ngModel)]="selectedAgent"></p-radioButton></td>
                  <td>{{ ag.matricule }}</td>
                  <td>{{ ag.nom }}</td>
                  <td>{{ ag.email }}</td>
                  <td><span class="badge-deja-cree" *ngIf="ag.compteId">Déjà créé</span></td>
                </tr>
              </ng-template>
            </p-table>
          </div>
        </div>

        <!-- Etape 2 -->
        <div *ngIf="step === 2" class="step-container">
          <div class="section-title">
            <i class="pi pi-user-plus"></i> Informations du Compte
          </div>

          <div class="grid-form">
             <div class="form-field">
               <label>Email <span class="text-danger">*</span></label>
               <input pInputText [(ngModel)]="newUser.email" class="w-full" placeholder="ex: jean.dupont@email.com">
             </div>
             <div class="form-field">
               <label>Login <span class="text-danger">*</span></label>
               <input pInputText [(ngModel)]="newUser.login" class="w-full" placeholder="ex: jdupont">
             </div>
             <div class="form-field">
               <label>Profil <span class="text-danger">*</span></label>
               <p-dropdown [options]="profilOptions" [(ngModel)]="newUser.profileId" placeholder="Choisir..." styleClass="w-full"></p-dropdown>
             </div>
             <div class="form-field">
               <label>Statut initial</label>
               <p-dropdown [options]="statutOptions" [(ngModel)]="newUser.statut" styleClass="w-full"></p-dropdown>
             </div>
             <div class="form-field full-width">
               <label>Mot de passe par défaut <span class="text-muted">(laissez vide pour génération automatique)</span></label>
               <div class="p-inputgroup">
                 <input pInputText [(ngModel)]="newUser.password" placeholder="Ex: Mon@Passe123">
                  <button pButton icon="pi pi-refresh" label="Générer" class="p-button-outlined btn-generate" (click)="generatePassword()"></button>
               </div>
             </div>
          </div>
        </div>

      </div>

      <!-- Footer -->
      <div class="dialog-footer">
        <button pButton label="Annuler" class="btn-cancel" (click)="showModal = false"></button>
        <button pButton *ngIf="step === 2 && !editMode" icon="pi pi-arrow-left" label="Précédent" class="btn-prev" (click)="step = 1"></button>
        <button pButton *ngIf="step === 1 && !editMode" iconPos="right" icon="pi pi-arrow-right" label="Suivant" class="btn-next" (click)="step = 2"></button>
        <button pButton *ngIf="step === 2" icon="pi pi-check" [label]="editMode ? 'Enregistrer' : 'Créer'" class="btn-create" (click)="saveUser()"></button>
      </div>
    </p-dialog>
  `,
  styles: [`
    .cnaas-page {
      padding: 1rem;
    }
    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
    }
    .page-title {
      color: #333;
      font-size: 1.5rem;
      font-weight: 600;
      margin: 0;
    }
    .btn-nouveau {
      background: #075a26 !important;
      border: none !important;
      font-weight: 600 !important;
      padding: 0.6rem 1.2rem !important;
      border-radius: 6px !important;
    }
    .btn-nouveau:hover {
      background: #05421c !important;
    }

    .table-container {
      background: white;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.05);
      overflow: hidden;
    }

    /* Badges */
    .badge-cyan {
      background: #4bc0c0;
      color: white;
      padding: 4px 12px;
      border-radius: 12px;
      font-size: 0.8rem;
      font-weight: 600;
    }
    .badge-agent {
      background: #075a26;
      color: white;
      padding: 4px 10px;
      border-radius: 4px;
      font-size: 0.8rem;
      font-weight: 600;
    }
    .badge-client {
      background: #343a40;
      color: white;
      padding: 4px 10px;
      border-radius: 4px;
      font-size: 0.8rem;
      font-weight: 600;
    }
    .badge-actif {
      background: #20c997;
      color: white;
      padding: 4px 12px;
      border-radius: 12px;
      font-size: 0.8rem;
      font-weight: 600;
      margin-left: 8px;
    }
    .badge-inactif {
      background: #6c757d;
      color: white;
      padding: 4px 12px;
      border-radius: 12px;
      font-size: 0.8rem;
      font-weight: 600;
      margin-left: 8px;
    }
    .badge-deja-cree {
      background: #ef4444;
      color: white;
      padding: 4px 10px;
      border-radius: 12px;
      font-size: 0.75rem;
      font-weight: 600;
    }

    .statut-cell {
      display: flex;
      align-items: center;
    }

    /* Actions buttons */
    .action-buttons {
      display: flex;
      gap: 0.5rem;
      justify-content: center;
    }
    .btn-edit, .btn-delete {
      width: 32px !important;
      height: 32px !important;
      border: none !important;
      border-radius: 4px !important;
    }
    .btn-edit { background: #f59e0b !important; }
    .btn-edit:hover { background: #d97706 !important; }
    .btn-delete { background: #ef4444 !important; }
    .btn-delete:hover { background: #dc2626 !important; }

    /* Custom Table */
    ::ng-deep .cnaas-table .p-datatable-thead > tr > th {
      background: #075a26 !important;
      color: white !important;
      font-size: 0.85rem;
      font-weight: 600;
      padding: 1rem !important;
      border: none !important;
    }
    ::ng-deep .cnaas-table .p-datatable-tbody > tr > td {
      padding: 1rem !important;
      border-bottom: 1px solid #f0f0f0;
      font-size: 0.95rem;
      background: transparent !important;
    }
    ::ng-deep .cnaas-table .p-datatable-tbody > tr:nth-child(even) {
      background: #f8f9fc !important;
    }

    /* Custom InputSwitch */
    ::ng-deep .p-inputswitch.p-inputswitch-checked .p-inputswitch-slider {
      background: #20c997 !important;
    }
    ::ng-deep .p-inputswitch .p-inputswitch-slider {
      border-radius: 30px;
    }

    /* Dialog styling */
    ::ng-deep .cnaas-dialog .p-dialog-content {
      padding: 0;
      background: white;
      border-radius: 8px;
      overflow: hidden;
    }
    .dialog-header {
      background: #1e6c38;
      color: white;
      padding: 1.2rem 1.5rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .dialog-header h3 {
      margin: 0;
      font-size: 1.2rem;
      font-weight: 600;
    }
    .close-btn {
      background: rgba(255,255,255,0.2);
      border: none;
      color: white;
      width: 30px;
      height: 30px;
      border-radius: 50%;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .close-btn:hover { background: rgba(255,255,255,0.3); }

    .dialog-content {
      padding: 2rem 3rem;
      max-height: 65vh;
      overflow-y: auto;
    }

    /* Stepper */
    .stepper {
      display: flex;
      justify-content: space-between;
      position: relative;
      margin-bottom: 3rem;
      padding: 0 4rem;
    }
    .step-line {
      position: absolute;
      top: 15px;
      left: 6rem;
      right: 6rem;
      height: 2px;
      background: #e9ecef;
      z-index: 1;
    }
    .step {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.8rem;
      z-index: 2;
    }
    .step .circle {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      background: #e9ecef;
      color: #6c757d;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 1.1rem;
    }
    .step.active .circle {
      background: #075a26;
      color: white;
    }
    .step .label {
      color: #adb5bd;
      font-size: 0.85rem;
      font-weight: 700;
      letter-spacing: 0.5px;
    }
    .step.active .label {
      color: #075a26;
    }

    .section-title {
      color: #075a26;
      font-weight: 600;
      font-size: 1.1rem;
      margin-bottom: 1rem;
      border-bottom: 1px solid #f0f0f0;
      padding-bottom: 0.5rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .text-danger { color: #ef4444; }
    .text-muted { color: #888; font-size: 0.8rem; font-weight: 400; }
    
    .form-field { margin-bottom: 1.5rem; }
    .form-field label {
      display: block;
      margin-bottom: 0.5rem;
      color: #495057;
      font-weight: 500;
      font-size: 0.95rem;
    }
    .w-full { width: 100% !important; }

    .agent-search-section {
      margin-top: 2rem;
    }
    .search-bar {
      display: flex;
      gap: 0;
      margin-bottom: 1rem;
    }
    .search-bar input {
      border-top-right-radius: 0;
      border-bottom-right-radius: 0;
    }
    .btn-search {
      border-top-left-radius: 0 !important;
      border-bottom-left-radius: 0 !important;
      border-left: none !important;
      color: #075a26 !important;
      border-color: #ced4da !important;
    }

    ::ng-deep .modal-table .p-datatable-thead > tr > th {
      padding: 0.8rem !important;
    }

    /* Step 2 Grid */
    .grid-form {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1.5rem;
      margin-top: 1.5rem;
    }
    .full-width { grid-column: 1 / -1; }
    
    .btn-generate {
      color: #6a5acd !important;
      border-color: #ced4da !important;
      border-top-left-radius: 0 !important;
      border-bottom-left-radius: 0 !important;
    }

    /* Dialog Footer */
    .dialog-footer {
      background: #f8f9fa;
      padding: 1.2rem 2rem;
      display: flex;
      justify-content: flex-end;
      gap: 1rem;
      border-top: 1px solid #e9ecef;
    }
    .btn-cancel {
      background: #1e6c38 !important;
      color: white !important;
      border: none !important;
      font-weight: 600 !important;
    }
    .btn-cancel:hover { background: #144e27 !important; }
    .btn-next {
      background: #1e6c38 !important;
      border: none !important;
      font-weight: 600 !important;
    }
    .btn-prev {
      background: white !important;
      color: #1e6c38 !important;
      border: 1px solid #1e6c38 !important;
      font-weight: 600 !important;
    }
    .btn-create {
      background: #1e6c38 !important;
      border: none !important;
      font-weight: 600 !important;
    }
  `]
})
export class UtilisateursComponent implements OnInit {
  users: any[] = [];
  showModal = false;
  step = 1;
  newType: string | null = null;
  typeOptions = [
    { label: 'Choisir...', value: null },
    { label: 'Agent', value: 'Agent' },
    { label: 'Client', value: 'Client' }
  ];

  selectedAgent: any = null;
  mockAgents: any[] = [];

  newUser: any = { email: '', login: '', profileId: null, statut: true, password: '' };
  profilOptions: any[] = [{ label: 'Choisir...', value: null }];
  
  statutOptions = [
    { label: 'Inactif', value: false },
    { label: 'Actif', value: true }
  ];

  menuItems: MenuItem[] = [];
  showConfirmDelete = false;
  confirmDeleteMessage = '';
  userToDelete: any = null;
  targetUser: any = null;
  editMode = false;
  currentUserId: number | null = null;

  constructor(
    private userService: UserService,
    private agentService: AgentService,
    private profilService: ProfilService,
    public authService: AuthService,
    private messageService: MessageService
  ) {}

  ngOnInit() {
    this.loadUsers();
    this.loadAgents();
    this.loadProfiles();
  }

  loadUsers() {
    this.userService.getAllUsers().subscribe({
      next: (data) => {
        this.users = data.map(u => ({
          ...u,
          profil: (u as any).profile ? (u as any).profile.libelle : '-',
          type: (u as any).agent ? 'Agent' : 'Client',
          rattachementNom: (u as any).agent ? (u as any).agent.nom + ' ' + (u as any).agent.prenom : '-',
          rattachementCode: (u as any).agent ? (u as any).agent.matricule : '',
          email: (u as any).agent ? (u as any).agent.email : u.email
        }));
      },
      error: (err) => console.error('Erreur chargement utilisateurs', err)
    });
  }

  loadAgents() {
    this.agentService.getAllAgents().subscribe({
      next: (data) => {
        this.mockAgents = data.map(a => ({
          id: a.id,
          matricule: a.matricule,
          nom: a.nom + ' ' + a.prenom,
          email: a.email,
          compteId: null
        }));
      },
      error: (err) => console.error('Erreur chargement agents', err)
    });
  }

  loadProfiles() {
    this.profilService.getProfils().subscribe({
      next: (data) => {
        this.profilOptions = [
          { label: 'Choisir...', value: null },
          ...data.map(p => ({ label: p.libelle, value: p.id }))
        ];
      },
      error: (err) => console.error('Erreur chargement profils', err)
    });
  }

  openNew() {
    this.step = 1;
    this.editMode = false;
    this.newType = null;
    this.selectedAgent = null;
    this.newUser = { email: '', login: '', profileId: null, statut: true, password: '' };
    this.showModal = true;
  }

  toggleMenu(menu: any, event: Event, u: any) {
    this.targetUser = u;
    this.menuItems = [];
    
    if (this.authService.hasPermission('UPDATE_USER') || this.authService.hasPermission('ALL_ACCESS')) {
      this.menuItems.push({
        label: 'Modifier',
        icon: 'pi pi-pencil',
        command: () => this.editUser(u)
      });
    }

    if (this.authService.hasPermission('DELETE_USER') || this.authService.hasPermission('ALL_ACCESS')) {
      this.menuItems.push({
        label: 'Supprimer',
        icon: 'pi pi-trash',
        command: () => this.deleteUser(u)
      });
    }

    menu.toggle(event);
  }

  editUser(u: any) {
    this.editMode = true;
    this.step = 2; // On va directement au form du compte
    this.currentUserId = u.id;
    this.newUser = {
      email: u.email,
      login: u.login,
      profileId: u.profile ? u.profile.id : null,
      statut: u.statut,
      password: '' // empty so we don't change it unless provided
    };
    this.showModal = true;
  }

  deleteUser(u: any) {
    this.userToDelete = u;
    this.confirmDeleteMessage = `Voulez-vous vraiment supprimer l'utilisateur "${u.login}" ?`;
    this.showConfirmDelete = true;
  }

  onConfirmDelete(): void {
    if (!this.userToDelete) return;
    this.userService.deleteUser(this.userToDelete.id).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Succès', detail: 'Utilisateur supprimé', life: 3000 });
        this.loadUsers();
      },
      error: (err) => {
        console.error('Erreur suppression', err);
        this.messageService.add({ severity: 'error', summary: 'Erreur', detail: 'Impossible de supprimer', life: 5000 });
      }
    });
  }

  saveUser() {
    const payload: any = {
      login: this.newUser.login,
      status: this.newUser.statut,
      profileId: this.newUser.profileId,
      email: this.newUser.email
    };
    if (this.newUser.password) {
      payload.password = this.newUser.password;
    }

    if (this.editMode && this.currentUserId) {
      this.userService.updateUser(this.currentUserId, payload).subscribe({
        next: () => {
          this.showModal = false;
          this.messageService.add({ severity: 'success', summary: 'Succès', detail: 'Utilisateur modifié', life: 3000 });
          this.loadUsers();
        },
        error: (err) => {
          console.error('Erreur modification utilisateur', err);
          this.messageService.add({ severity: 'error', summary: 'Erreur', detail: 'Erreur lors de la modification', life: 5000 });
        }
      });
    } else {
      payload.agentId = this.selectedAgent ? this.selectedAgent.id : null;
      this.userService.createUser(payload).subscribe({
        next: () => {
          this.showModal = false;
          this.messageService.add({ severity: 'success', summary: 'Succès', detail: 'Utilisateur créé', life: 3000 });
          this.loadUsers();
        },
        error: (err) => {
          console.error('Erreur création utilisateur', err);
          this.messageService.add({ severity: 'error', summary: 'Erreur', detail: 'Erreur lors de la création', life: 5000 });
        }
      });
    }
  }

  generatePassword() {
    this.userService.generatePassword().subscribe({
      next: (res: any) => {
        // the backend returns a raw string or an object depending on backend implementation. Assuming object.
        this.newUser.password = typeof res === 'string' ? res : res.password;
      },
      error: (err) => {
        console.error('Erreur génération mot de passe', err);
      }
    });
  }
}
