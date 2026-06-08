import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';

// PrimeNG
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { DropdownModule } from 'primeng/dropdown';
import { ButtonModule } from 'primeng/button';
import { DividerModule } from 'primeng/divider';
import { CalendarModule } from 'primeng/calendar';
import { RadioButtonModule } from 'primeng/radiobutton';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';

import { EntrepreneurService } from '../../core/services/entrepreneur.service';
import { ParametresService, Secteur, Parametre } from '../../core/services/parametres.service';
import { StepsModule } from 'primeng/steps';
import { MenuItem } from 'primeng/api';

@Component({
  selector: 'app-form-entrepreneurs',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    CardModule,
    InputTextModule,
    DropdownModule,
    ButtonModule,
    DividerModule,
    CalendarModule,
    RadioButtonModule,
    ToastModule,
    StepsModule
  ],
  providers: [MessageService],
  templateUrl: './form-entrepreneurs.component.html',
  styleUrl: './form-entrepreneurs.component.scss'
})
export class FormEntrepreneursComponent implements OnInit {
  form: FormGroup;
  submitted = false;
  isEditMode = false;
  editId: number | null = null;

  items: MenuItem[] = [];
  activeIndex: number = 0;

  departements: { label: string; value: string }[] = [];

  sexes = [
    { label: 'Homme', value: 'Homme' },
    { label: 'Femme', value: 'Femme' },
  ];

  periodiciteOptions = [
    { label: 'Mensuel', value: 'Mensuel' },
    { label: 'Bimestriel', value: 'Bimestriel' },
    { label: 'Trimestriel', value: 'Trimestriel' }
  ];

  domaines: { label: string; value: string; montantPret: number }[] = [];
  secteurSelectionneLabel = '';
  montantSecteur: number | null = null;

  constructor(
    private fb: FormBuilder,
    private service: EntrepreneurService,
    private parametresService: ParametresService,
    private router: Router,
    private route: ActivatedRoute,
    private messageService: MessageService
  ) {
    this.form = this.fb.group({
      nom: ['', [Validators.required]],
      prenom: ['', [Validators.required]],
      sexe: ['', [Validators.required]],
      dateNaissance: ['', [Validators.required]],
      telephone: ['', [Validators.required]],
      cniPassport: ['', [Validators.required]],
      departement: ['', [Validators.required]],
      projet: ['', [Validators.required]],
      domaineActivite: ['', [Validators.required]],
      localisation: ['', [Validators.required]],
      montantRecu: ['500000', [Validators.required]],
      periodicite: ['', [Validators.required]],
      dateEffetContrat: ['', [Validators.required]],
      dateEcheanceContrat: ['', [Validators.required]]
    });
  }

  ngOnInit(): void {
    this.items = [
      { label: 'Identification' },
      { label: 'Projet' },
      { label: 'Contrat' }
    ];

    this.parametresService.getSecteursActifs().subscribe((secteurs: Secteur[]) => {
      this.domaines = secteurs.map(s => ({
        label: s.nom,
        value: s.nom,
        montantPret: s.montantPret
      }));
    });

    this.parametresService.getParametresActifsByType('DEPARTEMENT').subscribe((params: Parametre[]) => {
      this.departements = params.map(p => ({
        label: p.libelle,
        value: p.libelle
      }));
    });

    // Écouter le changement de domaine pour auto-remplir le montant
    this.form.get('domaineActivite')?.valueChanges.subscribe((valeur: string) => {
      const secteur = this.domaines.find(d => d.value === valeur);
      if (secteur) {
        this.montantSecteur = secteur.montantPret;
        this.form.get('montantRecu')?.setValue(secteur.montantPret);
      }
    });

    // Edit Mode check
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.isEditMode = true;
        this.editId = +id;
        this.service.getById(this.editId).subscribe({
          next: (data: any) => {
            // Helper to format date if backend returns an array like [2026, 4, 1] instead of "2026-04-01"
            const formatForInput = (d: any) => {
              if (!d) return null;
              if (Array.isArray(d)) {
                return `${d[0]}-${String(d[1]).padStart(2, '0')}-${String(d[2]).padStart(2, '0')}`;
              }
              return d; // Assume it's already YYYY-MM-DD
            };

            // Ensure periodicite matches exactly the Dropdown value (e.g., "Mensuel" instead of "MENSUEL")
            let per = data.periodicite;
            if (per && typeof per === 'string') {
              per = per.charAt(0).toUpperCase() + per.slice(1).toLowerCase();
            }

            this.form.patchValue({
              ...data,
              periodicite: per,
              dateNaissance: formatForInput(data.dateNaissance),
              dateEffetContrat: formatForInput(data.dateEffetContrat),
              dateEcheanceContrat: formatForInput(data.dateEcheanceContrat),
              montantRecu: data.montantPret
            });
          },
          error: (err) => {
            this.messageService.add({ severity: 'error', summary: 'Erreur', detail: 'Impossible de charger les données' });
          }
        });
      }
    });
  }

  isInvalid(field: string): boolean {
    const ctrl = this.form.get(field);
    return !!ctrl && ctrl.invalid && (ctrl.dirty || ctrl.touched || this.submitted);
  }

  nextStep(): void {
    if (this.activeIndex < this.items.length - 1) {
      // Optionnel : on pourrait valider spécifiquement les champs de l'étape courante ici
      this.activeIndex++;
    }
  }

  prevStep(): void {
    if (this.activeIndex > 0) {
      this.activeIndex--;
    }
  }

  save(): void {
    this.submitted = true;
    if (this.form.invalid) {
      this.messageService.add({ severity: 'warn', summary: 'Validation', detail: 'Veuillez remplir tous les champs obligatoires' });
      return;
    }
    
    // Convert to EntrepreneurDTO payload
    const rawValues = this.form.getRawValue();
    
    // Format dates if they are Date objects (from p-calendar)
    const formatDate = (val: any) => {
      if (val instanceof Date) {
        return val.toISOString().split('T')[0];
      }
      return val;
    };

    const payload = { 
      ...rawValues, 
      dateNaissance: formatDate(rawValues.dateNaissance),
      dateEffetContrat: formatDate(rawValues.dateEffetContrat),
      dateEcheanceContrat: formatDate(rawValues.dateEcheanceContrat),
      montantPret: Number(rawValues.montantRecu) || 500000, 
      statutPaiement: 0 
    };
    
    if (this.isEditMode && this.editId) {
      this.service.update(this.editId, payload).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'Succès', detail: 'Entrepreneur modifié avec succès' });
          setTimeout(() => this.router.navigate(['/app/entrepreneurs']), 1500);
        },
        error: (err) => {
          console.error(err);
          this.messageService.add({ 
            severity: 'error', 
            summary: 'Erreur', 
            detail: err.error?.message || 'Erreur lors de la modification'
          });
        }
      });
    } else {
      this.service.add(payload).subscribe({
        next: () => {
          this.messageService.add({ severity: 'success', summary: 'Succès', detail: 'Entrepreneur ajouté avec succès' });
          setTimeout(() => this.router.navigate(['/app/entrepreneurs']), 1500);
        },
        error: (err) => {
          console.error(err);
          this.messageService.add({ 
            severity: 'error', 
            summary: 'Erreur', 
            detail: err.error?.message || 'Erreur lors de l\'enregistrement'
          });
        }
      });
    }
  }

  cancel(): void {
    this.router.navigate(['/app/entrepreneurs']);
  }
}
