import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-portail',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './portail.component.html',
  styleUrl: './portail.component.scss'
})
export class PortailComponent {
  menuOpen = false;

  stats = [
    { value: '500K', label: 'Prêt d\'Honneur', sublabel: 'par bénéficiaire' },
    { value: '0%', label: 'Taux d\'intérêt', sublabel: 'Prêt sans garantie' },
    { value: '2', label: 'Régions', sublabel: 'Fatick & Diourbel' },
    { value: '100%', label: 'Accompagnés', sublabel: 'De l\'idée à la réalisation' }
  ];

  services = [
    {
      icon: '💰',
      title: 'Prêt d\'Honneur',
      description: 'Financement de 500 000 FCFA sans intérêt et sans garantie pour concrétiser votre projet entrepreneurial.'
    },
    {
      icon: '🎓',
      title: 'Incubation & Mentorat',
      description: 'Accompagnement personnalisé par des experts pour développer vos compétences et votre entreprise.'
    },
    {
      icon: '📊',
      title: 'Suivi & Évaluation',
      description: 'Un suivi rigoureux de vos progrès et de vos remboursements pour maximiser vos chances de succès.'
    },
    {
      icon: '🤝',
      title: 'Réseau Entrepreneurial',
      description: 'Intégrez une communauté dynamique de jeunes entrepreneurs des régions de Fatick et Diourbel.'
    }
  ];

  steps = [
    { num: '01', title: 'Soumettez votre projet', desc: 'Présentez votre idée de business via notre formulaire en ligne simple et rapide.' },
    { num: '02', title: 'Évaluation & Sélection', desc: 'Notre comité analyse votre dossier et vous contacte pour un entretien de validation.' },
    { num: '03', title: 'Financement', desc: 'Recevez votre prêt d\'honneur de 500 000 FCFA pour lancer ou développer votre activité.' },
    { num: '04', title: 'Accompagnement', desc: 'Bénéficiez d\'un suivi terrain et de sessions de mentorat tout au long de votre parcours.' }
  ];

  constructor(private router: Router) {}

  goToLogin() {
    this.router.navigate(['/login']);
  }

  toggleMenu() {
    this.menuOpen = !this.menuOpen;
  }
}
