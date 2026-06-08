import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { MenuModule } from 'primeng/menu';
import { ToastModule } from 'primeng/toast';
import { ConfirmModalComponent } from '../../shared/components/confirm-modal/confirm-modal.component';
import { MenuItem, MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { AuthService } from '../../core/services/auth.service';
import { ProjetSoumisService, ProjetSoumis } from '../../core/services/projet-soumis.service';

@Component({
  selector: 'app-projets-soumis',
  standalone: true,
  imports: [CommonModule, FormsModule, MenuModule, ToastModule, ConfirmModalComponent, ButtonModule],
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
    <div style="background: #fff; border-radius: 10px; box-shadow: 0 4px 15px rgba(0,0,0,0.05); padding: 25px;">
        <h2 style="color: #333; margin-top: 0; margin-bottom: 25px; font-weight: 700; font-size: 1.5rem;">Liste des projets soumis</h2>
        
        <!-- Toolbar -->
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
            <div style="display: flex; gap: 15px;">
                <input type="text" placeholder="Rechercher..." [(ngModel)]="searchTerm" style="padding: 10px 15px; border: 1px solid #ddd; border-radius: 5px; width: 300px;">
                <select [(ngModel)]="filterStatus" style="padding: 10px 15px; border: 1px solid #ddd; border-radius: 5px;">
                    <option value="">Tous les statuts</option>
                    <option value="Validé">Validé</option>
                    <option value="En cours">En cours</option>
                </select>
                <button style="background: #075a26; color: white; border: none; border-radius: 5px; padding: 0 20px; font-weight: 600; cursor: pointer;">
                    <i class="pi pi-filter"></i> Filtrer
                </button>
            </div>
        </div>

        <!-- Table -->
        <div style="overflow-x: auto;">
            <table style="width: 100%; border-collapse: collapse; min-width: 1000px;">
                <thead>
                    <tr style="background: #1e1e2d; color: white; text-align: left;">
                        <th style="padding: 15px; font-size: 0.85rem; letter-spacing: 1px;">DATE</th>
                        <th style="padding: 15px; font-size: 0.85rem; letter-spacing: 1px;">PRÉNOM & NOM</th>
                        <th style="padding: 15px; font-size: 0.85rem; letter-spacing: 1px;">TÉLÉPHONE</th>
                        <th style="padding: 15px; font-size: 0.85rem; letter-spacing: 1px;">EMAIL</th>
                        <th style="padding: 15px; font-size: 0.85rem; letter-spacing: 1px;">TITRE DU PROJET</th>
                        <th style="padding: 15px; font-size: 0.85rem; letter-spacing: 1px;">MONTANT</th>
                        <th style="padding: 15px; font-size: 0.85rem; letter-spacing: 1px; text-align: center;">STATUT</th>
                        <th style="padding: 15px; font-size: 0.85rem; letter-spacing: 1px; text-align: center; width: 5rem">ACTIONS</th>
                    </tr>
                </thead>
                <tbody>
                    <tr *ngFor="let projet of filteredProjets()" style="border-bottom: 1px solid #eee; transition: background 0.2s;" onmouseover="this.style.background='#f9fbfc'" onmouseout="this.style.background='transparent'">
                        <td style="padding: 15px; color: #555;">{{ projet.dateSoumission | date:'dd/MM/yyyy HH:mm' }}</td>
                        <td style="padding: 15px; color: #333; font-weight: 500;">{{ projet.nomComplet }}</td>
                        <td style="padding: 15px; color: #555;">{{ projet.telephone }}</td>
                        <td style="padding: 15px; color: #555;">{{ projet.email }}</td>
                        <td style="padding: 15px; color: #333; font-weight: 600;">
                            <span style="background: #e8f4ec; color: #075a26; padding: 4px 10px; border-radius: 4px; font-size: 0.8rem;">
                                {{ projet.titreProjet }}
                            </span>
                        </td>
                        <td style="padding: 15px; color: #555; font-weight: 600;">{{ projet.montantDemande }} FCFA</td>
                        <td style="padding: 15px; text-align: center;">
                            <!-- Dropdown trigger -->
                            <div style="position: relative; display: inline-block;">
                                <button (click)="openStatusMenu(projet)" [style.background]="projet.statut === 'Validé' ? '#20c997' : '#fd7e14'" style="color: white; border: none; padding: 6px 15px; border-radius: 4px; font-size: 0.85rem; font-weight: 600; cursor: pointer; display: flex; align-items: center; gap: 8px; width: 110px; justify-content: center;">
                                    {{ projet.statut }} <i class="pi pi-chevron-down" style="font-size: 0.7rem;"></i>
                                </button>
                                
                                <!-- Dropdown menu -->
                                <div *ngIf="activeMenuId === projet.id" style="position: absolute; top: 100%; left: 0; background: white; border: 1px solid #eee; border-radius: 5px; box-shadow: 0 5px 15px rgba(0,0,0,0.1); width: 150px; z-index: 100; margin-top: 5px; text-align: left; overflow: hidden;">
                                    <button (click)="confirmStatusChange(projet, 'Validé')" style="width: 100%; text-align: left; padding: 10px 15px; background: transparent; border: none; cursor: pointer; display: flex; align-items: center; gap: 10px; color: #333;" onmouseover="this.style.background='#f4f6f9'" onmouseout="this.style.background='transparent'">
                                        <i class="pi pi-check-circle" style="color: #20c997;"></i> Validé
                                    </button>
                                    <button (click)="confirmStatusChange(projet, 'En cours')" style="width: 100%; text-align: left; padding: 10px 15px; background: transparent; border: none; cursor: pointer; display: flex; align-items: center; gap: 10px; color: #333; border-top: 1px solid #eee;" onmouseover="this.style.background='#f4f6f9'" onmouseout="this.style.background='transparent'">
                                        <i class="pi pi-clock" style="color: #fd7e14;"></i> En cours
                                    </button>
                                </div>
                            </div>
                        </td>
                        <td style="text-align: center;">
                            <button pButton icon="pi pi-ellipsis-v" 
                                    class="p-button-rounded p-button-text menu-btn" 
                                    style="color: #6c757d;"
                                    (click)="toggleMenu(menu, $event, projet)"></button>
                            <p-menu #menu [popup]="true" [model]="menuItems" appendTo="body"></p-menu>
                        </td>
                    </tr>
                    <tr *ngIf="filteredProjets().length === 0">
                        <td colspan="7" style="padding: 30px; text-align: center; color: #888;">Aucun projet trouvé.</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>

    <!-- Confirmation Modal -->
    <div *ngIf="showConfirmModal" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000;">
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
  `
})
export class ProjetsSoumisComponent implements OnInit {
    projets: any[] = [];
    searchTerm: string = '';
    filterStatus: string = '';

    activeMenuId: number | null = null;
    
    showConfirmModal = false;
    pendingProject: any = null;
    pendingStatus: string = '';

    showConfirmDelete = false;
    confirmDeleteMessage = '';
    projectToDelete: any = null;
    targetProject: any = null;

    menuItems: MenuItem[] = [];

    constructor(
        private projetSoumisService: ProjetSoumisService,
        public authService: AuthService,
        private messageService: MessageService
    ) {}

    ngOnInit() {
        this.loadProjets();
        
        // Close dropdown when clicking outside
        document.addEventListener('click', (event) => {
            const target = event.target as HTMLElement;
            if (!target.closest('.position-relative') && !target.closest('button')) {
                this.activeMenuId = null;
            }
        });
    }

    loadProjets() {
        this.projetSoumisService.getAllProjets().subscribe({
            next: (data) => {
                this.projets = data;
            },
            error: (err) => {
                this.messageService.add({ severity: 'error', summary: 'Erreur', detail: 'Impossible de charger les projets soumis' });
                this.projets = [];
            }
        });
    }

    filteredProjets() {
        return this.projets.filter(p => {
            const matchSearch = p.nomComplet.toLowerCase().includes(this.searchTerm.toLowerCase()) || 
                                p.email.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                                p.titreProjet.toLowerCase().includes(this.searchTerm.toLowerCase());
            const matchStatus = this.filterStatus ? p.statut === this.filterStatus : true;
            return matchSearch && matchStatus;
        });
    }

    openStatusMenu(projet: any) {
        if (this.activeMenuId === projet.id) {
            this.activeMenuId = null;
        } else {
            this.activeMenuId = projet.id;
        }
    }

    confirmStatusChange(projet: any, newStatus: string) {
        this.activeMenuId = null; // Close dropdown
        if (projet.statut !== newStatus) {
            this.pendingProject = projet;
            this.pendingStatus = newStatus;
            this.showConfirmModal = true;
        }
    }

    cancelStatusChange() {
        this.showConfirmModal = false;
        this.pendingProject = null;
        this.pendingStatus = '';
    }

    applyStatusChange() {
        if (this.pendingProject) {
            this.projetSoumisService.updateStatut(this.pendingProject.id, this.pendingStatus).subscribe({
                next: (updatedProjet) => {
                    const index = this.projets.findIndex(p => p.id === this.pendingProject.id);
                    if (index !== -1) {
                        this.projets[index] = updatedProjet;
                    }
                    this.messageService.add({ severity: 'success', summary: 'Succès', detail: 'Statut mis à jour' });
                    this.cancelStatusChange();
                    this.loadProjets();
                },
                error: (err) => {
                    this.messageService.add({ severity: 'error', summary: 'Erreur', detail: 'Échec de la mise à jour' });
                    this.cancelStatusChange();
                }
            });
        }
    }

    toggleMenu(menu: any, event: Event, p: any) {
        this.targetProject = p;
        this.menuItems = [];
        
        if (this.authService.hasPermission('UPDATE_PROJECT') || this.authService.hasPermission('ALL_ACCESS')) {
            this.menuItems.push({
                label: 'Modifier',
                icon: 'pi pi-pencil',
                command: () => this.editProject(p)
            });
        }

        if (this.authService.hasPermission('DELETE_PROJECT') || this.authService.hasPermission('ALL_ACCESS')) {
            this.menuItems.push({
                label: 'Supprimer',
                icon: 'pi pi-trash',
                command: () => this.deleteProject(p)
            });
        }

        menu.toggle(event);
    }

    editProject(p: any) {
        // En vrai: ouvrir un form ou rediriger
        this.messageService.add({ severity: 'info', summary: 'Info', detail: 'Édition en cours (Bouchon)' });
    }

    deleteProject(p: any) {
        this.projectToDelete = p;
        this.confirmDeleteMessage = `Voulez-vous vraiment supprimer le projet de ${p.nomComplet} ?`;
        this.showConfirmDelete = true;
    }

    onConfirmDelete(): void {
        if (!this.projectToDelete) return;
        this.projets = this.projets.filter(proj => proj.id !== this.projectToDelete.id);
        this.messageService.add({ severity: 'success', summary: 'Succès', detail: 'Projet supprimé' });
        this.projectToDelete = null;
    }
}
