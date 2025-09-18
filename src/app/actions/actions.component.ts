import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-facture-actions',
  templateUrl: './actions.component.html',
  styleUrls: ['./actions.component.scss']
})
export class FactureActionsComponent {
  @Input() facture: any;
  @Output() edit = new EventEmitter<any>();
  @Output() view = new EventEmitter<any>();
}
