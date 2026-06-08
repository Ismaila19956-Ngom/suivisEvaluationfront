import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DialogModule } from 'primeng/dialog';

@Component({
  selector: 'app-confirm-modal',
  standalone: true,
  imports: [CommonModule, DialogModule],
  template: `
    <p-dialog
      [(visible)]="visible"
      [modal]="true"
      [closable]="false"
      [draggable]="false"
      [resizable]="false"
      [showHeader]="false"
      [style]="{width: '460px'}"
      styleClass="confirm-modal-cnaas"
      (onHide)="onCancel()">

      <div class="cm-body">
        <!-- Icône orange cercle -->
        <div class="cm-icon-circle">
          <span class="cm-exclaim">!</span>
        </div>

        <!-- Titre -->
        <h3 class="cm-title">{{ title }}</h3>

        <!-- Message -->
        <p class="cm-message">{{ message }}</p>

        <!-- Boutons -->
        <div class="cm-actions">
          <button class="cm-btn cm-btn-accept" (click)="onAccept()">
            <span>✓</span> {{ acceptLabel }}
          </button>
          <button class="cm-btn cm-btn-reject" (click)="onCancel()">
            <span>✕</span> {{ rejectLabel }}
          </button>
        </div>
      </div>
    </p-dialog>
  `,
  styles: [`
    :host ::ng-deep .confirm-modal-cnaas {
      &.p-dialog {
        border-radius: 16px !important;
        overflow: hidden !important;
        box-shadow: 0 24px 64px rgba(0,0,0,0.18) !important;
        border: none !important;
      }
      .p-dialog-content {
        padding: 0 !important;
        border-radius: 16px !important;
        background: #fff !important;
      }
    }

    .cm-body {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 2.5rem 2rem 2rem;
      background: #ffffff;
      text-align: center;
    }

    .cm-icon-circle {
      width: 80px;
      height: 80px;
      border-radius: 50%;
      background: #fff8f0;
      border: 3px solid #f97316;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 1.5rem;
    }

    .cm-exclaim {
      font-size: 2.5rem;
      font-weight: 900;
      color: #f97316;
      line-height: 1;
      font-style: italic;
      font-family: Georgia, serif;
    }

    .cm-title {
      font-size: 1.35rem;
      font-weight: 800;
      color: #1e293b;
      margin: 0 0 0.6rem;
    }

    .cm-message {
      font-size: 0.95rem;
      color: #64748b;
      margin: 0 0 2rem;
      line-height: 1.5;
    }

    .cm-actions {
      display: flex;
      gap: 1rem;
      justify-content: center;
    }

    .cm-btn {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 0.7rem 1.75rem;
      border-radius: 8px;
      font-size: 0.95rem;
      font-weight: 600;
      cursor: pointer;
      border: none;
      transition: all 0.2s ease;

      span { font-size: 1rem; font-weight: 700; }
    }

    .cm-btn:hover {
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    }

    .cm-btn-accept {
      background: #16a34a;
      color: #fff;
    }

    .cm-btn-accept:hover { background: #15803d; }

    .cm-btn-reject {
      background: #ef4444;
      color: #fff;
    }

    .cm-btn-reject:hover { background: #dc2626; }
  `]
})
export class ConfirmModalComponent {
  @Input() visible = false;
  @Input() title = 'Êtes-vous sûr ?';
  @Input() message = 'Cette action est irréversible.';
  @Input() acceptLabel = 'Oui, supprimer';
  @Input() rejectLabel = 'Annuler';

  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() accepted = new EventEmitter<void>();
  @Output() rejected = new EventEmitter<void>();

  onAccept() {
    this.visible = false;
    this.visibleChange.emit(false);
    this.accepted.emit();
  }

  onCancel() {
    this.visible = false;
    this.visibleChange.emit(false);
    this.rejected.emit();
  }
}
