import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormArray, FormGroup, ReactiveFormsModule, FormsModule,FormControl, Validators } from '@angular/forms';
import { NgIf, NgFor, DatePipe, DecimalPipe } from '@angular/common';
import { Facture, FactureService } from '../services/facture.service';
import { Router } from '@angular/router';
import { ClientService,client } from '../client.service';
import pdfMake from 'pdfmake/build/pdfmake';
import pdfFonts from 'pdfmake/build/vfs_fonts';
import htmlToPdfmake from 'html-to-pdfmake';

// ⚡ Corrige l'erreur : 
(pdfMake as any).vfs = pdfFonts.vfs;

@Component({
  selector: 'app-create-facture',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss'],
  standalone: true,
  imports: [ReactiveFormsModule, FormsModule, NgIf, NgFor, DecimalPipe, DatePipe]
})
export class CreateComponent implements OnInit {
  today: Date = new Date();
  factureForm!: FormGroup;
  montantPaye: number = 0;
  clients: client[] = []; // Liste des clients pour le combo box
  docDefinition: any;
message: string = ""; // par défaut vide

  constructor(private fb: FormBuilder, private factureService: FactureService ,private clientService: ClientService, private router: Router) {}

  ngOnInit(): void {

    this.factureForm = this.fb.group({
    clientId: [''], // ici on va stocker l'Id du client sélectionné
      numero: [''],
      numerofacture: [''],
      clientNom: [''],
      matriculeFiscale: [''],
        adresse: [''],    
      montantPaye: [0],
      facturePayee: [false],
      lignes: this.fb.array([])
    });


    // ✅ Générer un numéro de facture affichable (prévisualisation, non réservé)
    this.factureForm.patchValue({ numerofacture: this.previewInvoiceNumberForCurrentYear() });
    this.ajouterLigne(true);
      this.clientService.getAllClients().subscribe((data) => {
    this.clients = data.filter(c => c.role === 0);
    console.log("aaaaaaa");
    console.log(this.clients); 
  this.clients.forEach(c => console.log(c.adresse)); // ✅ minuscule
  });
      // 🔄 Recalcul automatique du montant TTC en lettres
  this.factureForm.valueChanges.subscribe(() => {
    this.montantTTCEnLettres = this.nombreEnLettres(this.totalTTC);
    {
      const paye = Number(this.factureForm.get('montantPaye')?.value || 0);
      if (paye > this.totalTTC) {
        this.factureForm.patchValue({ montantPaye: this.totalTTC }, { emitEvent: false });
      }
    }
  });

  // Calcul initial
  this.montantTTCEnLettres = this.nombreEnLettres(this.totalTTC);
}
  onClientAdded(newClient: client) {
  if (newClient.role === 0) { // on ne garde que les Establishment
    this.clients.push(newClient);
    // Optionnel : sélectionner automatiquement ce client dans le combo
    this.factureForm.patchValue({ clientId: newClient.Id });
  }
}


  get lignes() {
    return this.factureForm.get('lignes') as FormArray;
  }

  createLigne(): FormGroup {
    return this.fb.group({
      designation: ['', Validators.required],
      quantite: [1, [Validators.required, Validators.min(1)]],
      puht: [0, [Validators.required, Validators.min(0)]],
      remise: [0, [Validators.required, Validators.min(0)]],
      type: ['application']
    });
  }

  derniereLigneValide(): boolean {
    if (this.lignes.length === 0) return false;
    const derniere = this.lignes.at(this.lignes.length - 1) as FormGroup;
    return derniere.valid; // ✅ Vérifie tous les Validators
  }

  ajouterLigne(init: boolean = false) {
    if (init || this.derniereLigneValide()) {
      this.lignes.push(this.createLigne());
    } else {
      alert('Veuillez remplir complètement la dernière ligne avant d’en ajouter une nouvelle.');
    }
  }

  supprimerLigne(index: number) {
    this.lignes.removeAt(index);
  }

  supprimerDerniereLigne(): void {
    const length = this.lignes.length;
    if (length > 1) {
      this.lignes.removeAt(length - 1);
    } else {
      alert('Impossible de supprimer la première ligne.');
    }
  }
get totalHT(): number {
  const total = this.lignes.value.reduce((acc: number, ligne: any) => {
    const montantLigne = ligne.quantite * ligne.puht * (1 - ligne.remise / 100);
    return acc + montantLigne;
  }, 0);
  
  return parseFloat(total.toFixed(3));
}

  get tva(): number {
    return this.totalHT * 0.19;
  }

  get timbre(): number {
    return 0.6;
  }
get totalTTC(): number {
  const total = this.totalHT + this.tva + this.timbre;
  return parseFloat(total.toFixed(3));
}

  envoyerMail() {
  const clientId = this.factureForm.get('clientId')?.value;
  const client = this.clients.find(c => (c.Id || c.id) == clientId);

  if (!client) {
    alert("❌ Client introuvable");
    return;
  }

  const mail = client.Email || client.email;
  if (!mail) {
    alert("❌ Ce client n’a pas d’email enregistré");
    return;
  }



  // Construire les lignes de la facture pour le tableau
 const lignesTable = (this.factureForm.get('lignes')?.value || []).map((l: any) => {
  // Forcer toutes les valeurs à Number ou string
  const designation = l.designation ?? '-';
  const quantite = Number(l.quantite ?? 0);
  const prixUnitaire = Number(l.puht ?? 0);
  const remise = Number(l.remise ?? 0);
  const total = ((quantite * prixUnitaire * (1 - remise/100)) || 0).toFixed(3);

  // Retourner exactement 5 colonnes
  return [designation, quantite, prixUnitaire, remise, total];
});

// Construire docDefinition
const docDefinition = {
  content: [
    { text: 'Facture', style: 'header', alignment: 'center' },
    { text: `Facture N°: ${this.factureForm.get('numerofacture')?.value}`, margin: [0, 10, 0, 5] },
    { text: `Date: ${new Date().toLocaleDateString()}`, margin: [0, 0, 0, 10] },

    { text: 'Client', style: 'subheader' },
    { ul: [
        `Nom: ${client.name || client.Name || ''}`,
        `Email: ${client.email || client.Email || ''}`,
        `Adresse: ${client.adresse || client.adresse || ''}`
      ], margin: [0, 0, 0, 10] 
    },

    { text: 'Détails des lignes', style: 'subheader' },
    {
      table: {
        headerRows: 1,
        widths: ['*', 'auto', 'auto', 'auto', 'auto'], // 5 colonnes
        body: [
          ['Désignation', 'Quantité', 'Prix Unitaire', 'Remise', 'Total'],
          ...lignesTable
        ]
      },
      layout: 'lightHorizontalLines',
      margin: [0, 0, 0, 10]
    },

  { text: `Montant payé: ${Number(this.factureForm.get('montantPaye')?.value ?? 0).toFixed(3)} DT`, style: 'totals' },

    { text: `Total HT: ${Number(this.totalHT ?? 0).toFixed(3)} DT`, style: 'totals' },
    { text: `TVA: ${Number(this.tva ?? 0).toFixed(3)} DT`, style: 'totals' },
    { text: `Total TTC: ${Number(this.totalTTC ?? 0).toFixed(3)} DT`, style: 'totals' },
     { text: `timbre fiscal: ${Number(this.timbre ?? 0).toFixed(3)} DT`, style: 'totals' },

    { text: `Reste à payer: ${(this.totalTTC - this.factureForm.get('montantPaye')?.value ).toFixed(3)} DT`, style: 'totalsBold' }
  ],
  styles: {
    header: { fontSize: 20, bold: true },
    subheader: { fontSize: 14, bold: true, margin: [0,5,0,5] },
    totals: { bold: true, margin: [0,2,0,2] },
    totalsBold: { bold: true, fontSize: 16, margin: [0,5,0,5] }
  },
  defaultStyle: {
    fontSize: 12
  }
};

  // Générer le PDF et récupérer en base64
  pdfMake.createPdf(docDefinition).getBase64((base64: string) => {
    console.log("✅ Base64 PDF généré :", base64.substring(0,50));

    // Appeler le service pour envoyer l'email
    this.factureService.SendInvoice(
      mail,
      this.factureForm.get('numerofacture')?.value, // ou sujet personnalisé
      base64,
     this.message
    ).subscribe({
      next: () => alert("📧 Facture envoyée ✅"),
      error: (err) => alert("Erreur envoi mail ❌ " + err.message)
    });
  });
}


  // ====== Gestion numérotation annuelle ======
  private previewInvoiceNumberForCurrentYear(): string {
    const now = new Date();
    const year = now.getFullYear();
    const seq = this.getNextSequencePreview(year);
    const seqStr = String(seq).padStart(2, '0');
    return `${seqStr}-${year}`;
  }

  private getNextSequencePreview(year: number): number {
    const key = `invoice_seq_${year}`;
    const stored = localStorage.getItem(key);
    const current = stored ? parseInt(stored, 10) : 0;
    return isFinite(current) ? current + 1 : 1;
  }

  private commitInvoiceNumberForCurrentYear(): void {
    const now = new Date();
    const year = now.getFullYear();
    const key = `invoice_seq_${year}`;
    const stored = localStorage.getItem(key);
    const current = stored ? parseInt(stored, 10) : 0;
    const next = (isFinite(current) ? current : 0) + 1;
    localStorage.setItem(key, String(next));
  }

  enregistrer() {
    // Construire les lignes valides (au moins une)
    // Type désormais par ligne
    const lineItems = (this.lignes.value || [])
      .map((l: any) => ({
        designation: l.designation,
        quantite: Number(l.quantite),
        puht: Number(l.puht),
        remise: Number(l.remise),
        // Duplicates in PascalCase for backend compatibility
        Designation: l.designation,
        Description: l.designation,
        Quantity: Number(l.quantite),
        UnitPrice: Number(l.puht),
        Discount: Number(l.remise),
        Type: (l.type || 'application')
      }))
      .filter((li: any) => (li.designation || '').toString().trim().length > 0 && li.quantite > 0);

    if (!lineItems.length) {
      alert('Veuillez ajouter au moins une ligne valide (désignation et quantité > 0).');
      return;
    }

    // Vérifier l'ID client sélectionné
    const clientIdRaw = this.factureForm.value.clientId;
    const clientId = (clientIdRaw !== undefined && clientIdRaw !== null) ? String(clientIdRaw).trim() : '';
    if (!clientId) {
      alert('Veuillez sélectionner un client.');
      return;
    }

    // Retrouver l'objet client si besoin (pour nom affiché)
    const selectedClient = this.clients.find(c => String(c.Id || c.id) === clientId);
    if (!selectedClient) {
      alert("Le client sélectionné n'existe pas dans la liste locale. Rafraîchissez la page ou re-sélectionnez un client.");
      return;
    }

    const payload: any = {
      numerofacture: this.factureForm.value.numerofacture,
      clientNom: selectedClient ? (selectedClient.name || selectedClient.Name) : this.factureForm.value.clientNom,
      montantTotal: this.totalHT,
      dateFacture: new Date().toISOString(),
      // Echeance requise par le backend (DueDate non nullable)
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      DueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      estPayee: 0,
      totalTTC: this.totalTTC,
      tva: this.tva,
      timbre: this.timbre,
      montantpaye: this.factureForm.value.montantPaye,
      type: (lineItems[0]?.Type || 'application'),
      // Champs pour backend
      parentId: String(selectedClient.Id || selectedClient.id),
      ParentId: String(selectedClient.Id || selectedClient.id),
      amountExclTax: this.totalHT,
      AmountExclTax: this.totalHT,
      issueDate: new Date().toISOString(),
      IssueDate: new Date().toISOString(),
      status: 0,
      Status: 0,
      // IMPORTANT: le backend attend 'Lines' (min length 1)
      Lines: lineItems
    };

    // Validation métier: montant payé ne doit pas dépasser le total TTC
    if (payload.montantpaye > this.totalTTC) {
      alert('Le montant payé ne peut pas dépasser le Total TTC.');
      return;
    }

    this.factureService.AddInvoice(payload).subscribe({
      next: () => {
        // ✅ Valider et incrémenter le compteur uniquement après succès
        this.commitInvoiceNumberForCurrentYear();
        alert('Facture enregistrée');
        this.router.navigate(['/list']);
      },
      error: (err) => {
        console.error('Erreur lors de l\'enregistrement de la facture', err);
        const apiTitle = err?.error?.title || err?.error?.message;
        const apiErrors = err?.error?.errors;
        let details = '';
        if (apiErrors && typeof apiErrors === 'object') {
          details = Object.entries(apiErrors)
            .map(([k, v]) => `${k}: ${(Array.isArray(v) ? v.join(', ') : v)}`)
            .join('\n');
        }
        alert(`Erreur lors de l'enregistrement.\n${apiTitle ? apiTitle + '\n' : ''}${details}`);
      }
    });
  }



montantTTCEnLettres: string = '';

nombreEnLettres(nombre: number): string {
  const dinars = Math.floor(nombre); // partie entière
  const millimes = Math.round((nombre - dinars) * 1000); // 3 chiffres après la virgule

  return `${this.convertirNombre(dinars)} dinars${
    millimes > 0 ? ' et ' + this.convertirNombre(millimes) + ' millimes' : ''
  }`;
}

private generateInvoiceNumber(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');
  return `FAC-${y}${m}${d}-${hh}${mm}${ss}`;
}

convertirNombre(nombre: number): string {
  const nombres = [
    'zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf',
    'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize',
    'dix-sept', 'dix-huit', 'dix-neuf'
  ];
  const dizaines = [
    '', '', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante',
    'soixante', 'quatre-vingt', 'quatre-vingt'
  ];

  if (nombre < 20) {
    return nombres[nombre];  
  } else if (nombre < 100) {
    let dizaine = Math.floor(nombre / 10);
    let unite = nombre % 10;
    if (dizaine === 7 || dizaine === 9) {
      return dizaines[dizaine] + '-' + nombres[10 + unite];
    } else {
      return dizaines[dizaine] + (unite > 0 ? '-' + nombres[unite] : '');
    }
  } else if (nombre < 1000) {
    let centaines = Math.floor(nombre / 100);
    let reste = nombre % 100;
    return (centaines > 1 ? nombres[centaines] + ' cent' : 'cent') + 
           (reste > 0 ? ' ' + this.convertirNombre(reste) : '');
  } else {
    return nombre.toString(); // simplifié pour > 999
  }
}
onClientIdSelected(): void {
  const selectedId = this.factureForm.controls['clientId'].value;

  if (!selectedId) {
    return;
  }

  const selectedClient = this.clients.find(c => String(c.Id || c.id) === String(selectedId));

  if (selectedClient) {
    this.factureForm.patchValue({
      clientNom: selectedClient.name || selectedClient.Name || '',
      adresse: selectedClient.adresse || '',
      matriculeFiscale: selectedClient.matriclule_fiscal || ''
    });
  }
}
generatePdfDefinition() {
  this.docDefinition = {
    content: [
      { text: `Facture N° ${this.factureForm.get('numerofacture')?.value}`, style: 'header' },
      { text: `Client: ${this.clients.find(c => c.id == this.factureForm.get('clientId')?.value)?.name}` },
      { text: `Date: ${new Date().toLocaleDateString()}` },
      // ici tu ajoutes tes lignes de facture...
    ]
  };
}

// Getter pour le FormControl clientNom
get clientNomControl(): FormControl {
  return this.factureForm.get('clientNom') as FormControl;
}
onTypeChange(index: number) {
  console.log("⚡ onTypeChange déclenché pour la ligne:", index);

  const ligne = this.factureForm.get('lignes') as FormArray;
  const ligneGroup = ligne.at(index) as FormGroup;

  const typeValue = ligneGroup.get('type')?.value;
  console.log("Type choisi:", typeValue);
  
  if (typeValue === 'application') {
    const clientId = this.factureForm.get('clientId')?.value;
    console.log("Client sélectionné:", clientId);

    if (clientId) {
      this.factureService.getClientById(clientId).subscribe(client => {
        const nbEnfants = client.nombreEnfants;
        console.log("Nb enfants récupérés:", nbEnfants);

        ligneGroup.patchValue({
          quantite: nbEnfants,
          puht: 29
        });

        // Calcul de la remise
        let remise = 0;
        if (nbEnfants >= 0 && nbEnfants <= 19) remise = 0;
        else if (nbEnfants >= 20 && nbEnfants <= 49) remise = 5;
        else if (nbEnfants >= 50 && nbEnfants <= 99) remise = 10;
        else if (nbEnfants >= 100) remise = 15;

        console.log("Remise calculée:", remise);
        ligneGroup.patchValue({ remise: remise });
      });
    }
  }
}


}
