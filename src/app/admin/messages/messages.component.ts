import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MessageService as ToastService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { MessageService } from '../../core/services/message.service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-messages',
  standalone: true,
  imports: [CommonModule, FormsModule, ToastModule],
  providers: [ToastService],
  template: `
    <p-toast position="top-right"></p-toast>
    <div style="background: #fff; border-radius: 10px; box-shadow: 0 4px 15px rgba(0,0,0,0.05); padding: 25px;">
        <h2 style="color: #333; margin-top: 0; margin-bottom: 25px; font-weight: 700; font-size: 1.5rem;">Liste des demandes de contact</h2>
        
        <!-- Toolbar -->
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
            <div style="display: flex; gap: 15px;">
                <input type="text" placeholder="Rechercher par nom, email..." [(ngModel)]="searchTerm" style="padding: 10px 15px; border: 1px solid #ddd; border-radius: 5px; width: 300px;">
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
                        <th style="padding: 15px; font-size: 0.85rem; letter-spacing: 1px;">PRÉNOM</th>
                        <th style="padding: 15px; font-size: 0.85rem; letter-spacing: 1px;">NOM</th>
                        <th style="padding: 15px; font-size: 0.85rem; letter-spacing: 1px;">TÉLÉPHONE</th>
                        <th style="padding: 15px; font-size: 0.85rem; letter-spacing: 1px;">EMAIL</th>
                        <th style="padding: 15px; font-size: 0.85rem; letter-spacing: 1px;">OBJET</th>
                        <th style="padding: 15px; font-size: 0.85rem; letter-spacing: 1px; text-align: center;">STATUT</th>
                        <th style="padding: 15px; font-size: 0.85rem; letter-spacing: 1px; text-align: center;">MESSAGE</th>
                    </tr>
                </thead>
                <tbody>
                    <tr *ngFor="let msg of filteredMessages()" style="border-bottom: 1px solid #eee; transition: background 0.2s;" onmouseover="this.style.background='#f9fbfc'" onmouseout="this.style.background='transparent'">
                        <td style="padding: 15px; color: #555;">{{ msg.dateEnvoi | date:'dd/MM/yyyy HH:mm' }}</td>
                        <td style="padding: 15px; color: #333; font-weight: 500;">{{ msg.prenom }}</td>
                        <td style="padding: 15px; color: #333; font-weight: 500;">{{ msg.nom }}</td>
                        <td style="padding: 15px; color: #555;">{{ msg.telephone }}</td>
                        <td style="padding: 15px; color: #555;">{{ msg.email }}</td>
                        <td style="padding: 15px; color: #333; font-weight: 600;">
                            <span style="background: #e8f4ec; color: #075a26; padding: 4px 10px; border-radius: 4px; font-size: 0.8rem;">
                                {{ msg.objet }}
                            </span>
                        </td>
                        <td style="padding: 15px; text-align: center;">
                            <!-- Dropdown trigger -->
                            <div style="position: relative; display: inline-block;">
                                <button (click)="openStatusMenu(msg)" [style.background]="msg.statut === 'Validé' ? '#20c997' : '#fd7e14'" style="color: white; border: none; padding: 6px 15px; border-radius: 4px; font-size: 0.85rem; font-weight: 600; cursor: pointer; display: flex; align-items: center; gap: 8px; width: 110px; justify-content: center;">
                                    {{ msg.statut }} <i class="pi pi-chevron-down" style="font-size: 0.7rem;"></i>
                                </button>
                                
                                <!-- Dropdown menu -->
                                <div *ngIf="activeMenuId === msg.id" style="position: absolute; top: 100%; left: 0; background: white; border: 1px solid #eee; border-radius: 5px; box-shadow: 0 5px 15px rgba(0,0,0,0.1); width: 150px; z-index: 100; margin-top: 5px; text-align: left; overflow: hidden;">
                                    <button (click)="confirmStatusChange(msg, 'Validé')" style="width: 100%; text-align: left; padding: 10px 15px; background: transparent; border: none; cursor: pointer; display: flex; align-items: center; gap: 10px; color: #333;" onmouseover="this.style.background='#f4f6f9'" onmouseout="this.style.background='transparent'">
                                        <i class="pi pi-check-circle" style="color: #20c997;"></i> Validé
                                    </button>
                                    <button (click)="confirmStatusChange(msg, 'En cours')" style="width: 100%; text-align: left; padding: 10px 15px; background: transparent; border: none; cursor: pointer; display: flex; align-items: center; gap: 10px; color: #333; border-top: 1px solid #eee;" onmouseover="this.style.background='#f4f6f9'" onmouseout="this.style.background='transparent'">
                                        <i class="pi pi-clock" style="color: #fd7e14;"></i> En cours
                                    </button>
                                </div>
                            </div>
                        </td>
                        <td style="padding: 15px; text-align: center;">
                            <button (click)="readMessage(msg)" style="background: transparent; border: none; cursor: pointer; position: relative;">
                                <i class="pi pi-envelope" style="font-size: 1.2rem; color: #555;"></i>
                                <div *ngIf="!msg.lu" style="position: absolute; top: -5px; right: -8px; background: #e83a74; color: white; border-radius: 50%; width: 16px; height: 16px; font-size: 0.6rem; display: flex; align-items: center; justify-content: center; font-weight: bold;">1</div>
                            </button>
                        </td>
                    </tr>
                    <tr *ngIf="filteredMessages().length === 0">
                        <td colspan="8" style="padding: 30px; text-align: center; color: #888;">Aucun message trouvé.</td>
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

    <!-- Read Message Modal -->
    <div *ngIf="viewingMessage" style="position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000;">
        <div style="background: white; border-radius: 12px; padding: 30px; width: 500px; max-width: 90vw; box-shadow: 0 10px 30px rgba(0,0,0,0.2);">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; border-bottom: 1px solid #eee; padding-bottom: 15px;">
                <h3 style="margin: 0; color: #333; font-size: 1.3rem;">Message de {{ viewingMessage.prenom }} {{ viewingMessage.nom }}</h3>
                <button (click)="closeMessage()" style="background: transparent; border: none; font-size: 1.5rem; color: #aaa; cursor: pointer;">&times;</button>
            </div>
            <div style="margin-bottom: 15px;">
                <strong>Objet:</strong> {{ viewingMessage.objet }}
            </div>
            <div style="margin-bottom: 15px; color: #666;">
                <strong>Email:</strong> {{ viewingMessage.email }} <br>
                <strong>Téléphone:</strong> {{ viewingMessage.telephone }}
            </div>
            <div style="background: #f9fbfc; padding: 15px; border-radius: 8px; border: 1px solid #eee; line-height: 1.6; color: #444; min-height: 100px;">
                {{ viewingMessage.message }}
            </div>
            <div style="margin-top: 25px; text-align: right;">
                <button (click)="closeMessage()" style="background: #075a26; color: white; border: none; padding: 10px 20px; border-radius: 5px; font-weight: 600; cursor: pointer;">Fermer</button>
            </div>
        </div>
    </div>
  `
})
export class MessagesComponent implements OnInit {
    messages: any[] = [];
    searchTerm: string = '';
    filterStatus: string = '';

    activeMenuId: number | null = null;
    
    showConfirmModal = false;
    pendingMessage: any = null;
    pendingStatus: string = '';

    viewingMessage: any = null;

    constructor(
        private messageService: MessageService,
        private toastService: ToastService
    ) {}

    ngOnInit() {
        this.loadMessages();
        
        document.addEventListener('click', (event) => {
            const target = event.target as HTMLElement;
            if (!target.closest('.position-relative') && !target.closest('button')) {
                this.activeMenuId = null;
            }
        });
    }

    loadMessages() {
        this.messageService.getAllMessages().subscribe({
            next: (data) => {
                this.messages = data;
            },
            error: (err) => {
                this.toastService.add({ severity: 'error', summary: 'Erreur', detail: 'Impossible de charger les messages' });
                this.messages = [];
            }
        });
    }

    filteredMessages() {
        return this.messages.filter(m => {
            const matchSearch = m.prenom.toLowerCase().includes(this.searchTerm.toLowerCase()) || 
                                m.nom.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                                m.email.toLowerCase().includes(this.searchTerm.toLowerCase());
            const matchStatus = this.filterStatus ? m.statut === this.filterStatus : true;
            return matchSearch && matchStatus;
        });
    }

    openStatusMenu(msg: any) {
        if (this.activeMenuId === msg.id) {
            this.activeMenuId = null;
        } else {
            this.activeMenuId = msg.id;
        }
    }

    confirmStatusChange(msg: any, newStatus: string) {
        this.activeMenuId = null;
        if (msg.statut !== newStatus) {
            this.pendingMessage = msg;
            this.pendingStatus = newStatus;
            this.showConfirmModal = true;
        }
    }

    cancelStatusChange() {
        this.showConfirmModal = false;
        this.pendingMessage = null;
        this.pendingStatus = '';
    }

    applyStatusChange() {
        if (this.pendingMessage) {
            this.messageService.updateStatut(this.pendingMessage.id, this.pendingStatus).subscribe({
                next: (updatedMsg) => {
                    const index = this.messages.findIndex(m => m.id === this.pendingMessage.id);
                    if (index !== -1) {
                        this.messages[index] = updatedMsg;
                    }
                    this.toastService.add({ severity: 'success', summary: 'Succès', detail: 'Statut mis à jour' });
                    this.cancelStatusChange();
                    this.loadMessages();
                },
                error: (err) => {
                    this.toastService.add({ severity: 'error', summary: 'Erreur', detail: 'Échec de la mise à jour' });
                    this.cancelStatusChange();
                }
            });
        }
    }

    readMessage(msg: any) {
        this.viewingMessage = msg;
        if (!msg.lu) {
            this.messageService.markAsRead(msg.id).subscribe({
                next: (updatedMsg) => {
                    msg.lu = true;
                },
                error: (err) => {
                    console.error('Erreur lors du marquage comme lu', err);
                }
            });
        }
    }

    closeMessage() {
        this.viewingMessage = null;
    }
}
