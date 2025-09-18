import {NgModule, Component,Output,EventEmitter,Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FactureService } from '../services/facture.service';
@Component({
  selector: 'app-filter-facture',
    standalone: true,
  imports: [CommonModule,FormsModule],
  templateUrl: './filter.component.html',
  styleUrls: ['./filter.component.scss']

})
export class FilterComponent {
  constructor(private factureservice :FactureService){}


  @Input() clients: string[] = []; // reçoit la liste depuis le parent
  // Valeurs sélectionnées
  selectedClient: string = '';
  selectedStatus: string = '';
  selectedType: string = '';
   order: string = '';

  // Envoi des filtres vers le parent
  @Output() filterChanged = new EventEmitter<any>();

  // Appelé à chaque changement dans un <select>
  onChange(): void {
    const filters = {
      client: this.selectedClient,
         status: this.selectedStatus, 
      type: this.selectedType,  order: this.order
    };

    this.filterChanged.emit(filters);
  }
}

