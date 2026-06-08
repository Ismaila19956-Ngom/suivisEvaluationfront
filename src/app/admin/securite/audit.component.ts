import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { AuditService, AuditLog } from './audit.service';
import { LazyLoadEvent } from 'primeng/api';

@Component({
  selector: 'app-audit',
  standalone: true,
  imports: [CommonModule, TableModule, CardModule, TagModule],
  template: `
    <div class="page-header">
      <h2>🛡️ Journal d'Audit</h2>
      <p class="text-muted">Traçabilité des actions effectuées sur la plateforme</p>
    </div>

    <p-card>
      <p-table [value]="logs" [paginator]="true" [rows]="15" [lazy]="true" (onLazyLoad)="loadLogs($event)" [totalRecords]="totalRecords" [loading]="loading" styleClass="p-datatable-sm p-datatable-gridlines p-datatable-striped">
        <ng-template pTemplate="header">
          <tr>
            <th>Date & Heure</th>
            <th>Utilisateur</th>
            <th>Action</th>
            <th>Module</th>
            <th>Détails</th>
            <th>Adresse IP</th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-l>
          <tr>
            <td>{{ l.dateAction | date:'yyyy-MM-dd HH:mm:ss' }}</td>
            <td><strong>{{ l.username }}</strong></td>
            <td>
              <p-tag [value]="l.action" [severity]="getSeverity(l.action)"></p-tag>
            </td>
            <td>{{ l.module }}</td>
            <td class="text-muted" style="font-size: 0.85rem;">{{ l.details }}</td>
            <td style="font-family: monospace; font-size: 0.85rem;">{{ l.ipAddress }}</td>
          </tr>
        </ng-template>
        <ng-template pTemplate="emptymessage">
          <tr>
            <td colspan="6" class="text-center p-4">Aucun enregistrement d'audit trouvé.</td>
          </tr>
        </ng-template>
      </p-table>
    </p-card>
  `,
  styles: [`
    .page-header { margin-bottom: 1.5rem; }
    h2 { margin: 0; font-size: 1.6rem; color: var(--text-primary); }
    .text-muted { color: #6c757d; margin-top: 4px; }
  `]
})
export class AuditComponent implements OnInit {
  logs: AuditLog[] = [];
  totalRecords: number = 0;
  loading: boolean = true;

  constructor(private auditService: AuditService) {}

  ngOnInit() {
    this.loading = true;
  }

  loadLogs(event: any) {
    this.loading = true;
    const page = event.first / event.rows;
    const size = event.rows;
    
    this.auditService.getLogs(page, size).subscribe({
      next: (data) => {
        this.logs = data.content;
        this.totalRecords = data.totalElements;
        this.loading = false;
      },
      error: (err) => {
        console.error('Error loading audit logs', err);
        this.loading = false;
      }
    });
  }

  getSeverity(action: string): 'success' | 'info' | 'warning' | 'danger' | undefined {
    switch(action) {
      case 'CONNEXION': return 'success';
      case 'CREATION': return 'info';
      case 'MODIFICATION': return 'warning';
      case 'SUPPRESSION': return 'danger';
      default: return undefined;
    }
  }
}
