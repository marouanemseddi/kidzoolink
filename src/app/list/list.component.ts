import { Component,  } from '@angular/core';
import { FilterComponent } from '../filter/filter.component';
import { TableComponent } from '../table/table.component';
import { Facture ,FactureService } from '../services/facture.service';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ClientService } from '../client.service';
@Component({
  selector: 'app-facture-list',
  standalone: true,
  imports: [FilterComponent, TableComponent ,FormsModule],
  templateUrl: './list.component.html',
  styleUrls: ['./list.component.scss'],
})
export class ListComponent   {
  allFactures: Facture[] = [];
  filteredFactures: Facture[] = [];

  constructor(  private router: Router, private FactureService: FactureService,private clientservice :ClientService ) {}

  factures: Facture[] = [];

clients: string[] = []; // Liste des clients pour le select

ngOnInit() {
  this.FactureService.getAllFactures().subscribe(data => {
    this.factures = data;
    this.allFactures = data;  
    console.log("Factures récupérées :", data); // pour debug
       this.filteredFactures = [...data];
         console.log('Réponse API brute :', data);
     this.clients = Array.from(new Set(data.map(f => f.clientNom)))
                        .filter(c => c) as string[];
    console.log('Liste clients pour filtre :', this.clients);
    
  });



    
  };



ajouterClient() {
  this.router.navigate(['/ajouter-client']);
}

    ajouterFacture() {
    this.router.navigate(['/create']);
  }
searchTerm: string = '';

  onFilterChanged(filters: any): void {
    console.log('Filtres appliqués:', filters);
      console.log('Factures avant filtre:', this.allFactures);

    this.filteredFactures = this.allFactures.filter((Facture) => {
      const matchClient = !filters.client || Facture.clientNom === filters.client;
 const matchStatut =
  !filters.status ||
  (filters.status === 'payée' && Facture.estPayee === 1) ||
  (filters.status === 'non-payée' && Facture.estPayee === 0);

      const matchType = !filters.type || String(filters.type).toLowerCase() === String((Facture as any).type || '').toLowerCase();

      return matchClient && matchStatut && matchType;
    });
     if (filters.order === 'date') {
    this.filteredFactures.sort(
      (a, b) => new Date(a.dateFacture).getTime() - new Date(b.dateFacture).getTime()
    );
  } else if (filters.order === 'montant') {
    this.filteredFactures.sort((a, b) => a.montantTotal - b.montantTotal);
  }
     console.log('Factures après filtre:', this.filteredFactures);
  }

  handleAction(event: any): void {
    if (event.type === 'edit') {
      console.log('Modifier la facture :', event.facture);
    } else if (event.type === 'view') {
      console.log('Voir détails de la facture :', event.facture);
    }
  }

}
