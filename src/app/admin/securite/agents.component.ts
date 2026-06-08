import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { DialogModule } from 'primeng/dialog';
import { DropdownModule } from 'primeng/dropdown';
import { MenuModule } from 'primeng/menu';
import { ToastModule } from 'primeng/toast';
import { ConfirmModalComponent } from '../../shared/components/confirm-modal/confirm-modal.component';
import { MenuItem, MessageService, ConfirmationService } from 'primeng/api';
import { AuthService } from '../../core/services/auth.service';

import { HttpClient } from '@angular/common/http';
import { AgentService, Agent } from '../../core/services/agent.service';

@Component({
  selector: 'app-agents',
  standalone: true,
  imports: [CommonModule, FormsModule, TableModule, CardModule, TagModule, ButtonModule, InputTextModule, DialogModule, DropdownModule, MenuModule, ToastModule, ConfirmModalComponent],
  providers: [MessageService, ConfirmationService],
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
    <div class="page-header">
      <h2>🧑‍💼 Agents de Terrain</h2>
      <p class="text-muted">Gestion du personnel sur le terrain (Fatick & Diourbel)</p>
    </div>

    <div class="kpi-grid">
      <p-card styleClass="kpi-card text-center">
        <h3>Total Agents</h3>
        <p class="text-2xl font-bold text-primary">{{ totalAgents }}</p>
      </p-card>
      <p-card styleClass="kpi-card text-center">
        <h3>Actifs sur le terrain</h3>
        <p class="text-2xl font-bold text-success">{{ actifs }}</p>
      </p-card>
      <p-card styleClass="kpi-card text-center">
        <h3>En congé / repos</h3>
        <p class="text-2xl font-bold text-warning">{{ enRepos }}</p>
      </p-card>
    </div>

    <p-card>
      <div class="flex justify-between items-center mb-4" style="display: flex; justify-content: space-between; margin-bottom: 1rem;">
        <span class="p-input-icon-left">
          <i class="pi pi-search"></i>
          <input pInputText type="text" placeholder="Rechercher un agent..." />
        </span>
        <button *ngIf="authService.hasPermission('CREATE_AGENT')" pButton icon="pi pi-plus" label="Ajouter un agent" class="p-button-primary" (click)="showDialog()"></button>
      </div>

      <p-table [value]="agents" [paginator]="true" [rows]="10" styleClass="p-datatable-gridlines">
        <ng-template pTemplate="header">
          <tr>
            <th>Matricule</th>
            <th>Nom & Prénom</th>
            <th>Zone d'affectation</th>
            <th>Contact</th>
            <th>Statut</th>
            <th style="text-align: center; width: 5rem">Actions</th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-a>
          <tr>
            <td><strong>{{ a.mat }}</strong></td>
            <td>{{ a.nom }}</td>
            <td><i class="pi pi-map-marker text-primary"></i> {{ a.zone }}</td>
            <td>{{ a.contact }}</td>
            <td>
                <!-- Dropdown trigger -->
                <div style="position: relative; display: inline-block;">
                    <button (click)="openStatusMenu(a)" [style.background]="a.statut === 'Sur le terrain' ? '#7cb342' : '#fbc02d'" style="color: white; border: none; padding: 6px 15px; border-radius: 4px; font-size: 0.85rem; font-weight: 600; cursor: pointer; display: flex; align-items: center; gap: 8px; width: 140px; justify-content: center;">
                        {{ a.statut }} <i class="pi pi-chevron-down" style="font-size: 0.7rem;"></i>
                    </button>
                    
                    <!-- Dropdown menu -->
                    <div *ngIf="activeMenuId === a.mat" style="position: absolute; top: 100%; left: 0; background: white; border: 1px solid #eee; border-radius: 5px; box-shadow: 0 5px 15px rgba(0,0,0,0.1); width: 150px; z-index: 100; margin-top: 5px; text-align: left; overflow: hidden;">
                        <button (click)="confirmStatusChange(a, 'Sur le terrain')" style="width: 100%; text-align: left; padding: 10px 15px; background: transparent; border: none; cursor: pointer; display: flex; align-items: center; gap: 10px; color: #333;" onmouseover="this.style.background='#f4f6f9'" onmouseout="this.style.background='transparent'">
                            <i class="pi pi-check-circle" style="color: #7cb342;"></i> Sur le terrain
                        </button>
                        <button (click)="confirmStatusChange(a, 'En repos')" style="width: 100%; text-align: left; padding: 10px 15px; background: transparent; border: none; cursor: pointer; display: flex; align-items: center; gap: 10px; color: #333; border-top: 1px solid #eee;" onmouseover="this.style.background='#f4f6f9'" onmouseout="this.style.background='transparent'">
                            <i class="pi pi-clock" style="color: #fbc02d;"></i> En repos
                        </button>
                    </div>
                </div>
            </td>
            <td style="text-align: center;">
                <button pButton icon="pi pi-ellipsis-v" 
                        class="p-button-rounded p-button-text menu-btn" 
                        style="color: #6c757d;"
                        (click)="toggleMenu(menu, $event, a)"></button>
                <p-menu #menu [popup]="true" [model]="menuItems" appendTo="body"></p-menu>
            </td>
          </tr>
        </ng-template>
      </p-table>
    </p-card>

    <p-dialog header="Nouvel Agent" [(visible)]="displayAgentDialog" [modal]="true" [style]="{width: '550px'}" [contentStyle]="{'overflow': 'visible'}" [draggable]="false" [resizable]="false">
      <div class="p-fluid">
        <div class="p-field mb-3">
          <label for="mat" style="font-weight: bold; margin-bottom: 0.5rem; display:block">Matricule</label>
          <input pInputText id="mat" [(ngModel)]="newAgent.mat" required autofocus />
        </div>
        <div class="p-field mb-3">
          <label for="nom" style="font-weight: bold; margin-bottom: 0.5rem; display:block">Nom & Prénom</label>
          <input pInputText id="nom" [(ngModel)]="newAgent.nom" required />
        </div>
        <div class="p-field mb-3">
          <label for="zone" style="font-weight: bold; margin-bottom: 0.5rem; display:block">Zone d'affectation</label>
          <p-dropdown [options]="zones" [(ngModel)]="newAgent.zone" appendTo="body"></p-dropdown>
        </div>
        <div class="p-field mb-3">
          <label for="contact" style="font-weight: bold; margin-bottom: 0.5rem; display:block">Contact</label>
          <input pInputText id="contact" [(ngModel)]="newAgent.contact" required />
        </div>
        <div class="p-field mb-3">
          <label for="statut" style="font-weight: bold; margin-bottom: 0.5rem; display:block">Statut</label>
          <p-dropdown [options]="statuts" [(ngModel)]="newAgent.statut" appendTo="body"></p-dropdown>
        </div>
      </div>
      <ng-template pTemplate="footer">
        <button pButton icon="pi pi-times" class="p-button-text p-button-secondary" label="Annuler" (click)="hideDialog()"></button>
        <button pButton icon="pi pi-check" class="p-button-primary" label="Enregistrer" (click)="saveAgent()"></button>
      </ng-template>
    </p-dialog>

    <!-- Confirmation Modal Statut -->
    <div *ngIf="showConfirmStatusModal" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000;">
        <div style="background: white; border-radius: 12px; padding: 40px; width: 400px; text-align: center; box-shadow: 0 10px 30px rgba(0,0,0,0.2);">
            <div style="width: 60px; height: 60px; border-radius: 50%; border: 3px solid #6c757d; color: #6c757d; font-size: 2rem; display: flex; align-items: center; justify-content: center; margin: 0 auto 20px;">
                ?
            </div>
            <h3 style="margin-top: 0; color: #333; font-size: 1.5rem; margin-bottom: 15px;">Confirmation</h3>
            <p style="color: #666; margin-bottom: 30px; font-size: 1.1rem;">Voulez-vous mettre à jour le statut ?</p>
            <div style="display: flex; justify-content: center; gap: 15px;">
                <button (click)="applyStatusChange()" style="background: #20c997; color: white; border: none; padding: 10px 25px; border-radius: 5px; font-weight: 600; font-size: 1.1rem; cursor: pointer;">Oui</button>
                <button (click)="cancelStatusChange()" style="background: #f87171; color: white; border: none; padding: 10px 25px; border-radius: 5px; font-weight: 600; font-size: 1.1rem; cursor: pointer;">Non</button>
            </div>
        </div>
    </div>
  `,
  styles: [`
    .page-header { margin-bottom: 1.5rem; }
    h2 { margin: 0; font-size: 1.6rem; color: var(--text-primary); }
    .text-muted { color: #6c757d; margin-top: 4px; }
    .kpi-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; margin-bottom: 1.5rem; }
    .text-2xl { font-size: 2rem; }
    .text-primary { color: #1565c0; }
    .text-success { color: #2e7d32; }
    .text-warning { color: #f57c00; }
    .mb-3 { margin-bottom: 1rem; }
  `]
})
export class AgentsComponent implements OnInit {
  agents: Agent[] = [];
  activeMenuId: string | null = null;
  
  // KPIs
  totalAgents: number = 0;
  actifs: number = 0;
  enRepos: number = 0;

  constructor(
    public authService: AuthService,
    private messageService: MessageService,
    private confirmationService: ConfirmationService,
    private agentService: AgentService,
    private http: HttpClient
  ) {}

  ngOnInit() {
    this.loadAgents();
    document.addEventListener('click', (event) => {
      const target = event.target as HTMLElement;
      if (!target.closest('.position-relative') && !target.closest('button')) {
          this.activeMenuId = null;
      }
    });
  }

  loadAgents() {
    this.agentService.getAllAgents().subscribe({
      next: (data) => {
        // Map backend fields to frontend table if needed
        this.agents = data.map(a => ({
          ...a,
          mat: (a as any).matricule || 'AG-' + (a as any).id,
          contact: (a as any).telephone || (a as any).email || 'Non spécifié',
          zone: (a as any).zone || 'Non assignée',
          statut: (a as any).statut || 'Sur le terrain'
        }));
        this.calculateKPIs();
      },
      error: (err) => {
        this.messageService.add({ severity: 'error', summary: 'Erreur', detail: 'Impossible de charger les agents' });
      }
    });
  }

  calculateKPIs() {
    this.totalAgents = this.agents.length;
    this.actifs = this.agents.filter(a => a.statut === 'Sur le terrain').length;
    this.enRepos = this.agents.filter(a => a.statut === 'En repos').length;
  }

  displayAgentDialog: boolean = false;
  editMode: boolean = false;
  newAgent: any = { mat: 'AG-006', nom: '', zone: 'Fatick', contact: '', statut: 'Sur le terrain' };

  zones = ['Fatick', 'Diourbel', 'Foundiougne', 'Gossas', 'Bambey'];
  statuts = ['Sur le terrain', 'En repos'];

  menuItems: MenuItem[] = [];
  targetAgent: any = null;

  showConfirmDelete = false;
  confirmDeleteMessage = '';
  agentToDelete: any = null;


  showConfirmStatusModal = false;
  pendingAgent: any = null;
  pendingStatus: string = '';

  showDialog() {
    this.editMode = false;
    this.newAgent = { mat: 'AG-00' + (this.agents.length + 1), nom: '', zone: 'Fatick', contact: '', statut: 'Sur le terrain' };
    this.displayAgentDialog = true;
  }

  hideDialog() {
    this.displayAgentDialog = false;
  }

  saveAgent() {
    if (this.newAgent.nom && this.newAgent.contact) {
      if (this.editMode) {
        const index = this.agents.findIndex(a => a.mat === this.newAgent.mat);
        if (index !== -1) {
          this.agents[index] = { ...this.newAgent };
        }
        this.messageService.add({ severity: 'success', summary: 'Succès', detail: 'Agent modifié' });
      } else {
        this.agents.unshift({ ...this.newAgent });
        this.messageService.add({ severity: 'success', summary: 'Succès', detail: 'Agent ajouté' });
      }
      this.displayAgentDialog = false;
    }
  }

  toggleMenu(menu: any, event: Event, a: any) {
    this.targetAgent = a;
    this.menuItems = [];
    
    if (this.authService.hasPermission('UPDATE_AGENT') || this.authService.hasPermission('ALL_ACCESS')) {
      this.menuItems.push({
        label: 'Modifier',
        icon: 'pi pi-pencil',
        command: () => this.editAgent(a)
      });
    }

    if (this.authService.hasPermission('DELETE_AGENT') || this.authService.hasPermission('ALL_ACCESS')) {
      this.menuItems.push({
        label: 'Supprimer',
        icon: 'pi pi-trash',
        command: () => this.deleteAgent(a)
      });
    }

    menu.toggle(event);
  }

  editAgent(a: any) {
    this.editMode = true;
    this.newAgent = { ...a };
    this.displayAgentDialog = true;
  }

  deleteAgent(a: any) {
    this.agentToDelete = a;
    this.confirmDeleteMessage = `Voulez-vous vraiment supprimer l'agent "${a.nom}" ?`;
    this.showConfirmDelete = true;
  }

  onConfirmDelete(): void {
    if (!this.agentToDelete) return;
    this.agents = this.agents.filter(ag => ag.mat !== this.agentToDelete.mat);
    this.messageService.add({ severity: 'success', summary: 'Succès', detail: 'Agent supprimé' });
    this.agentToDelete = null;
  }

  openStatusMenu(agent: any) {
      if (this.activeMenuId === agent.mat) {
          this.activeMenuId = null;
      } else {
          this.activeMenuId = agent.mat;
      }
  }

  confirmStatusChange(agent: any, newStatus: string) {
      this.activeMenuId = null;
      if (agent.statut !== newStatus) {
          this.pendingAgent = agent;
          this.pendingStatus = newStatus;
          this.showConfirmStatusModal = true;
      }
  }

  cancelStatusChange() {
      this.showConfirmStatusModal = false;
      this.pendingAgent = null;
      this.pendingStatus = '';
  }

  applyStatusChange() {
      if (this.pendingAgent) {
          // Utilisation du endpoint pour valider le statut
          this.http.put(`http://localhost:8080/api/agents/${this.pendingAgent.mat}/statut?statut=${this.pendingStatus}`, {}).subscribe({
              next: (updatedAgent) => {
                  const index = this.agents.findIndex(a => a.mat === this.pendingAgent.mat);
                  if (index !== -1) {
                      this.agents[index].statut = this.pendingStatus;
                  }
                  this.messageService.add({ severity: 'success', summary: 'Statut mis à jour', detail: 'Le statut a été mis à jour avec succès.' });
                  this.cancelStatusChange();
              },
              error: (err) => {
                  console.error('Erreur API, mode hors ligne (simulation)', err);
                  const index = this.agents.findIndex(a => a.mat === this.pendingAgent.mat);
                  if (index !== -1) {
                      this.agents[index].statut = this.pendingStatus;
                  }
                  this.messageService.add({ severity: 'success', summary: 'Statut mis à jour', detail: 'Le statut a été mis à jour avec succès (simulation).' });
                  this.cancelStatusChange();
              }
          });
      }
  }
}

