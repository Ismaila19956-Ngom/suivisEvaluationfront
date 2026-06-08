import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';

// PrimeNG
import { TableModule, Table } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { CardModule } from 'primeng/card';
import { ProgressBarModule } from 'primeng/progressbar';
import { TooltipModule } from 'primeng/tooltip';
import { MenuModule } from 'primeng/menu';
import { ToastModule } from 'primeng/toast';
import { ConfirmModalComponent } from '../../shared/components/confirm-modal/confirm-modal.component';
import { MenuItem, MessageService } from 'primeng/api';
import { Router } from '@angular/router';

import { EntrepreneurService, Entrepreneur } from '../../core/services/entrepreneur.service';
import { AuthService } from '../../core/services/auth.service';
import { StatistiquesService } from '../../core/services/statistiques.service';

@Component({
  selector: 'app-list-entrepreneurs',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    FormsModule,
    TableModule,
    ButtonModule,
    InputTextModule,
    CardModule,
    ProgressBarModule,
    TooltipModule,
    MenuModule,
    ToastModule,
    ConfirmModalComponent
  ],
  providers: [MessageService],
  templateUrl: './list-entrepreneurs.component.html',
  styleUrl: './list-entrepreneurs.component.scss'
})
export class ListEntrepreneursComponent implements OnInit {
  @ViewChild('dt') dt!: Table;

  entrepreneurs: Entrepreneur[] = [];
  globalFilter = '';
  menuItems: MenuItem[] = [];
  targetEntrepreneur: Entrepreneur | null = null;

  showConfirmDelete = false;
  confirmDeleteMessage = '';
  entrepreneurToDelete: Entrepreneur | null = null;

  constructor(
    private service: EntrepreneurService,
    public authService: AuthService,
    private router: Router,
    private messageService: MessageService,
    private statsService: StatistiquesService
  ) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.service.getAll().subscribe({
      next: (data) => {
        this.entrepreneurs = data;
        // Fetch real stats to override the database static statutPaiement and montantPret
        this.statsService.getAllStatsBeneficiaires().subscribe(stats => {
          this.entrepreneurs = this.entrepreneurs.map(e => {
            const stat = stats.find(s => s.entrepreneurId === e.id);
            if (stat) {
              e.statutPaiement = Math.round(stat.tauxRemboursement);
              e.montantPret = stat.montantPret; // Force 500 000
            }
            return e;
          });
        });
      },
      error: (err) => {
        console.error('Erreur lors du chargement des entrepreneurs', err);
        this.messageService.add({severity:'error', summary:'Erreur', detail:'Impossible de charger les entrepreneurs. Vérifiez vos permissions ou la connexion au serveur.'});
      }
    });
  }

  toggleMenu(menu: any, event: Event, e: Entrepreneur) {
    this.targetEntrepreneur = e;
    this.menuItems = [];
    
    // L'option Consulter a été retirée à la demande de l'utilisateur

    // Modifier
    if (this.authService.hasPermission('UPDATE_ENTREPRENEUR') || this.authService.hasPermission('ALL_ACCESS')) {
      this.menuItems.push({
        label: 'Modifier',
        icon: 'pi pi-pencil',
        command: () => this.router.navigate(['/app/entrepreneurs/modifier', e.id])
      });
    }

    // Supprimer
    if (this.authService.hasPermission('DELETE_ENTREPRENEUR') || this.authService.hasPermission('ALL_ACCESS')) {
      this.menuItems.push({
        label: 'Supprimer',
        icon: 'pi pi-trash',
        command: () => this.confirmDelete(e)
      });
    }

    menu.toggle(event);
  }

  goToSuivi(e: Entrepreneur) {
    this.router.navigate(['/app/suivi-entrepreneurs', e.id]);
  }

  confirmDelete(e: Entrepreneur) {
    this.entrepreneurToDelete = e;
    this.confirmDeleteMessage = `Voulez-vous vraiment supprimer l'entrepreneur ${e.prenom} ${e.nom} ?`;
    this.showConfirmDelete = true;
  }

  onConfirmDelete(): void {
    if (!this.entrepreneurToDelete) return;
    const e = this.entrepreneurToDelete;
    this.service.delete(e.id!).subscribe({
      next: () => {
        this.messageService.add({ severity: 'success', summary: 'Succès', detail: 'Entrepreneur supprimé', life: 3000 });
        this.load();
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Erreur', detail: 'Impossible de supprimer', life: 5000 });
      }
    });
    this.entrepreneurToDelete = null;
  }

  onSearch(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    if (this.dt) {
      this.dt.filterGlobal(value, 'contains');
    }
  }

  getProgressSeverity(value: number): string {
    if (value >= 75) return 'success';
    if (value >= 40) return 'warning';
    return 'danger';
  }
}
