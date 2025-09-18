import { Component,OnInit,EventEmitter,Output  } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import {client, ClientService } from '../client.service';
@Component({
  selector: 'app-client',
    standalone: true,
  imports: [FormsModule,CommonModule],
  templateUrl: './client.component.html',
  styleUrl: './client.component.scss'
})
export class ClientComponent  {

  jeList: any[] = [];
  jeListFiltered: any[] = [];
  client: any = {};


/*const clientToSend = {
  Name: this.client.nomJE || '',
  Email: this.client.Email || '',
  Password: 'Default123!',
  role: 0, // Etablissement
  isVerified: false,
  Adresses: { latitude: '', longitude: '', location: '', userId: '' },
  Photo: '',
  phone: this.client.phone || 0,
  VerifiedEmail: null,
  forgetPassword: null,
  matriclule_fiscal: this.client.matriculeFiscale || '',
  adresse: this.client.adresse || '',
  activate: 1,
  establishmentId: '00000000-0000-0000-0000-000000000000'
};*/


 constructor(private clientService: ClientService, private router: Router) { } ngOnInit() {
    this.clientService.getAllClients().subscribe((data: any[]) => {
      this.jeList = data;
  console.log('Clients depuis API', data);
      // Filtrer uniquement les établissements (role = 0)
      this.jeListFiltered = this.jeList.filter(c => c.role === 0);
      
    });
  }


@Output() clientAdded = new EventEmitter<client>();

  onFileSelected(event: any) {
    const file = event.target.files[0];
    this.client.photo = file;
  }
   onSubmit() {
const clientToSend = {
  Name: this.client.nomJE || '',
  Email: this.client.Email || '',
  Password: 'Default123!',
  role: 0,

  phone: this.client.phone ? Number(this.client.phone) : 0,
  // 👉 Pas besoin d’envoyer VerifiedEmail et forgetPassword si backend accepte null
  matriclule_fiscal: this.client.matriculeFiscale || '',
  adresse: this.client.adresse || '',
  activate: 1,
  establishmentId: '00000000-0000-0000-0000-000000000000'
};



    console.log('Payload envoyé:', clientToSend);

    this.clientService.PostClients(clientToSend).subscribe({
      next: () => {
        console.log('Client enregistré avec succès');
        this.clientAdded.emit(this.client);
        this.router.navigate(['/list']);
      },
      error: (err) => {
        console.error('Erreur lors de l\'enregistrement du client', err);
      }
    });
  }

  
    onJESelected(): void {
    // Trouver le client sélectionné dans la liste filtrée
    const selectedJE = this.jeListFiltered.find(je => je.name === this.client.nomJE);

    if (selectedJE) {
      this.client.Email = selectedJE.email;
     
      this.client.phone = selectedJE.phone;
    }
}}

