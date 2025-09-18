import { Component, Input, Output, EventEmitter,OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Facture,FactureService } from '../services/facture.service';
import { DetailComponent } from '../detail/detail.component';
import { Router } from '@angular/router';

import { FormsModule } from '@angular/forms';
import { ClientService ,client} from '../client.service';
@Component({
  selector: 'app-facture-table',
  standalone: true,
  imports: [CommonModule ,FormsModule ],
  templateUrl: './table.component.html',
  styleUrls: ['./table.component.scss'],
})
export class TableComponent {

clients: client[] = [];
    
  // ✅ Liste des factures reçues du parent
@Input() factures: Facture[] = [];


  // ✅ Événements émis vers le parent
  @Output() edit = new EventEmitter<Facture>();
  @Output() delete = new EventEmitter<Facture>();

  // ✅ Méthodes appelées depuis <app-facture-actions>
constructor(private factureService: FactureService, private router: Router,private clientservice:ClientService) {}
 ngOnInit() {
 
    // Injecte la police virtuelle une seule fois au démarrage
     this.factureService.getAllFactures().subscribe(f => this.factures = f);
  this.clientservice.getAllClients().subscribe(c => this.clients = c);
  
    this.loadFactures();
  }

searchTerm: string = '';

get filteredFactures() {
  const term = this.searchTerm.toLowerCase().trim();
  if (!term) return this.factures;

  return this.factures.filter(f =>
    (f.clientNom || '').toLowerCase().includes(term) ||
    (f.numerofacture || '').toLowerCase().includes(term) ||
    (f.estPayee ? 'payée' : 'non payée').includes(term)
  );
}
voirDetail(numerofacture: string) {
  this.router.navigate(['/facture', numerofacture]);
}
  loadFactures() {
 this.factureService.getAllFactures().subscribe(factures => {
  factures.forEach(facture => {
   /* this.clientservice.getAllClients(facture.parentId).subscribe(client => {
      if (client.role === 'Etablissement') {
        facture.clientNom = client.Name;
      }
    });*/
  });
  this.factures = factures;
});
  }

  private toNumber(value: any): number {
    const num = parseFloat(value);
    return isFinite(num) ? num : 0;
  }

  isFullyPaid(facture: any): boolean {
    const total = this.toNumber(facture.montantTotal);
    const paid = this.toNumber(facture.montantpaye);
    const paidFlag = facture.estPayee === 1 || facture.estPayee === true || facture.status === 1 || facture.status === 1.0;
    return paidFlag || Math.abs(total - paid) < 0.01;
  }

  isUnpaid(facture: any): boolean {
    const paid = this.toNumber(facture.montantpaye);
    return (facture.estPayee === 0 || facture.estPayee === false || facture.status === 0) && paid === 0;
  }

  isPartial(facture: any): boolean {
    const total = this.toNumber(facture.montantTotal);
    const paid = this.toNumber(facture.montantpaye);
    return !this.isFullyPaid(facture) && paid > 0 && paid < total;
  }

  remainingAmount(facture: any): number {
    const total = this.toNumber(facture.montantTotal);
    const paid = this.toNumber(facture.montantpaye);
    return Math.max(0, total - paid);
  }

  paymentStatus(facture: any): 'paid' | 'unpaid' | 'partial' {
    if (this.isFullyPaid(facture)) return 'paid';
    if (this.isUnpaid(facture)) return 'unpaid';
    return 'partial';
  }

deleteFacture(facture: Facture) {
  if (facture.montantpaye > 0||facture.estPayee) {
    alert("Suppression non autorisée : le client a déjà payé une partie ou la totalité.");
    return;
  }

  if (confirm(`Supprimer la facture ${facture.numerofacture} ?`)) {
    console.log('ID envoyé pour suppression :', facture.numerofacture);

    this.factureService.DeleteInvoice(facture.numerofacture).subscribe({
      next: () => {
        alert('Facture supprimée');
        this.loadFactures();
      },
      error: err => {
        console.error('Erreur suppression :', err.status, err.message);
      }
    });
  }
}



editFacture(facture: any) {
  console.log('Facture à éditer :', facture);
  this.router.navigate(['/edit', facture.numerofacture]);
}






}

