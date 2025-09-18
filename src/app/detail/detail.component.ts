import { Component, ElementRef, ViewChild,OnInit } from '@angular/core';

import { CommonModule, NgIf, NgFor, DatePipe, DecimalPipe } from '@angular/common';
import { FormBuilder, FormGroup, FormArray, ReactiveFormsModule ,FormsModule,Validators} from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { FactureService, Facture, LigneFacture } from '../services/facture.service';
import { ClientService } from '../client.service';
import { TableComponent } from '../table/table.component';
import pdfMake from 'pdfmake/build/pdfmake';
import pdfFonts from 'pdfmake/build/vfs_fonts';
import htmlToPdfmake from 'html-to-pdfmake';

// ⚡ Corrige l'erreur : 
(pdfMake as any).vfs = pdfFonts.vfs;

@Component({
  selector: 'app-facture-detail',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, NgIf, NgFor, DatePipe, DecimalPipe],
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.scss']
})
export class DetailComponent implements OnInit {
  factureForm!: FormGroup;
 @ViewChild('factureDetail') factureDetail!: ElementRef;
  get lignes(): FormArray {
    return this.factureForm.get('lignes') as FormArray;
  }

  totalHT = 0;
  tva = 0;
  timbre = 0.6;
  totalTTC = 0;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private factureService: FactureService,
    private clientService: ClientService
  ) {}

  ngOnInit(): void {
    this.factureForm = this.fb.group({
      numero: [''],
      clientNom: [''],
      adresse: [''],
      matriculeFiscale: [''],
      lignes: this.fb.array([]),
      montantPaye: [0]
    });

    const numeroFacture = this.route.snapshot.paramMap.get('numerofacture')!;
    console.log('Chargement de la facture:', numeroFacture);

   this.factureService.GetById(numeroFacture).subscribe(f => {
      console.log('Données facture reçues:', f);
      
      const numero = f.numerofacture || f.numeroFacture || f.id || f.Id || '';
      const parentId = String((f as any).parentId || (f as any).ParentId || '');

      // Charger les lignes de facture (gérer plusieurs conventions)
      const lignes = (f as any).lignes || (f as any).Lines || (f as any).lines || [];
      console.log('Lignes trouvées:', lignes);
      
      const lignesFormArray = this.fb.array(
        lignes.map((ligne: any) => {
          console.log('Création ligne:', ligne);
          return this.fb.group({
            designation: [ligne.designation || ligne.Designation || ligne.Description || ligne.description || '', Validators.required],
            quantite: [ligne.quantite || ligne.Quantity || ligne.quantity || 0, Validators.required],
            puht: [ligne.puht || ligne.UnitPrice || ligne.unitPrice || 0, Validators.required],
            remise: [ligne.remise || ligne.Discount || ligne.discount || 0]
          });
        })
      );

      console.log('FormArray créé avec', lignesFormArray.length, 'lignes');

      // Patch valeurs de base
      this.factureForm.patchValue({
        numero,
        clientNom: (f as any).clientNom || '',  // valeur temporaire
        adresse: (f as any).clientAdresse || (f as any).adresse || '',
        matriculeFiscale: (f as any).matriculeFiscale || (f as any).matriclule_fiscal || '',
        montantPaye: (f as any).montantPaye ?? (f as any).montantpaye ?? 0
      });

      // Mettre à jour les lignes
      this.factureForm.setControl('lignes', lignesFormArray);
      console.log('Lignes mises à jour dans le formulaire:', this.lignes.controls.length);

      // ➡️ Toujours chercher le vrai nom client par parentId
      if (parentId) {
        this.clientService.getAllClients().subscribe(clients => {
          const client = clients.find(c => String((c as any).Id || (c as any).id) === parentId);
          if (client) {
            this.factureForm.patchValue({
              clientNom: (client as any).name || (client as any).Name || 'Inconnu',
              adresse: this.factureForm.value.adresse || (client as any).adresse || '',
              matriculeFiscale: this.factureForm.value.matriculeFiscale || (client as any).matriclule_fiscal || ''
            });
          }
          this.finaliserChargement();
        });
      } else {
        this.finaliserChargement();
      }

      // Pour l'entête et export
      this.selectedFacture = {
        numerofacture: numero,
        clientNom: this.factureForm.value.clientNom,
        montantTotal: (f as any).montantTotal ?? (f as any).amountExclTax ?? 0,
        dateFacture: (f as any).dateFacture || (f as any).issueDate || '',
        estPayee: (f as any).estPayee ?? ((f as any).status == 1.00 ? 1 : 0),
        montantpaye: this.factureForm.value.montantPaye,
        totalTTC: (f as any).totalTTC ?? 0,
        lignes: lignes // Ajouter les lignes à selectedFacture
      } as any;
      
      console.log('selectedFacture mis à jour:', this.selectedFacture);
    });

    // recalculer totaux à chaque changement de lignes
    this.lignes.valueChanges.subscribe(() => {
      console.log('Changement détecté dans les lignes');
      this.calculerTotaux();
    });
  }

  private finaliserChargement() {
    console.log('Finalisation du chargement...');
    console.log('Nombre de lignes dans le formulaire:', this.lignes.controls.length);
    console.log('Valeurs des lignes:', this.lignes.value);
    
    this.calculerTotaux();
    
    // Désactiver le formulaire seulement après que tout soit chargé
    setTimeout(() => {
      this.factureForm.disable();
      console.log('Formulaire désactivé');
    }, 100);
  }

  today: Date = new Date();
  calculerTotaux() {
    this.totalHT = this.lignes.controls.reduce((acc, ctrl) => {
      const qte = ctrl.get('quantite')?.value || 0;
      const puht = ctrl.get('puht')?.value || 0;
      const remise = ctrl.get('remise')?.value || 0;
      return acc + qte * puht * (1 - remise / 100);
    }, 0);

    this.tva = this.totalHT * 0.19;
    this.totalTTC = this.totalHT + this.tva + this.timbre;
    this.updateMontantEnLettres();
  }
  selectedFacture: any = null;
openFactureDetail(facture: Facture) {
  this.selectedFacture = facture;

  this.factureForm = this.fb.group({
    clientNom: [facture.clientNom, Validators.required],
   
    montantPaye: [facture.montantpaye],
    lignes: this.fb.array(
      facture.lignes.map(ligne => this.fb.group({
        designation: [ligne.designation, Validators.required],
        quantite: [ligne.quantite, Validators.required],
        puht: [ligne.puht, Validators.required],
        remise: [ligne.remise]
      }))
    )
  });

  this.updateMontantEnLettres();
}
 montantTTCEnLettres: string = '';


  nombreEnLettres(nombre: number): string {
    const dinars = Math.floor(nombre);
    const millimes = Math.round((nombre - dinars) * 1000);
    return `${this.convertirNombre(dinars)} dinars${millimes > 0 ? ' et ' + this.convertirNombre(millimes) + ' millimes' : ''}`;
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
      return (centaines > 1 ? nombres[centaines] + ' cent' : 'cent') + (reste > 0 ? ' ' + this.convertirNombre(reste) : '');
    } else {
      return nombre.toString(); // simplifié pour > 999
    }}
updateMontantEnLettres() {
  this.montantTTCEnLettres = this.nombreEnLettres(this.totalTTC);
}

/*openDetails(facture: any) {

  this.selectedFacture = facture;
}
setVfs(pdfFonts.pdfMake.vfs);*/

closeModal() {
  console.log('Avant fermeture :', this.selectedFacture);
  this.selectedFacture = null;
  console.log('Après fermeture :', this.selectedFacture);
  
}
  forceDisplay() {
    console.log('=== FORCER AFFICHAGE ===');
    console.log('selectedFacture:', this.selectedFacture);
    console.log('factureForm.value:', this.factureForm.value);
    console.log('lignes.controls.length:', this.lignes.controls.length);
    console.log('lignes.controls:', this.lignes.controls);
    console.log('lignes.value:', this.lignes.value);
    
    // Forcer la détection de changements
    this.lignes.updateValueAndValidity();
    
    // Réactiver temporairement le formulaire pour voir les lignes
    this.factureForm.enable();
    
    // Recalculer les totaux
    this.calculerTotaux();
    
    alert(`Affichage forcé.\nLignes trouvées: ${this.lignes.controls.length}\nVérifiez la console.`);
  }

  testAPI() {
    const numeroFacture = this.route.snapshot.paramMap.get('numerofacture')!;
    console.log('=== TEST API ===');
    console.log('ID de la facture:', numeroFacture);
    
    // Test direct de l'API facture
    this.factureService.GetById(numeroFacture).subscribe({
      next: (facture) => {
        console.log('=== DONNÉES FACTURE ===');
        console.log('Facture complète:', facture);
        console.log('Lignes dans facture:', facture.lignes || facture.Lines || facture.lines);
        console.log('Toutes les propriétés:', Object.keys(facture));
        
        // Test des URLs de lignes
        const urls = [
          `https://localhost:5001/api/invoiceline/${numeroFacture}`,
          `https://localhost:5001/api/invoice/${numeroFacture}/lines`,
          `https://localhost:5001/api/invoice/${numeroFacture}/lignes`,
          `https://localhost:5001/api/invoicelines?invoiceId=${numeroFacture}`,
          `https://localhost:5001/api/invoicelines/${numeroFacture}`
        ];
        
        urls.forEach((url, index) => {
          // Utiliser fetch pour éviter l'erreur de linter
          fetch(url)
            .then(response => response.json())
            .then(lignes => {
              console.log(`✅ URL ${index + 1} (${url}):`, lignes);
            })
            .catch(error => {
              console.log(`❌ URL ${index + 1} (${url}):`, error);
            });
        });
        
        alert('Test API terminé. Vérifiez la console pour les résultats.');
      },
      error: (error) => {
        console.error('Erreur lors du test API:', error);
        alert('Erreur lors du test API: ' + error.status);
      }
    });
  }

  debugLignes() {
    console.log('=== DEBUG LIGNES ===');
    console.log('selectedFacture:', this.selectedFacture);
    console.log('factureForm.value:', this.factureForm.value);
    console.log('lignes.controls.length:', this.lignes.controls.length);
    console.log('lignes.controls:', this.lignes.controls);
    
    if (this.selectedFacture?.lignes) {
      console.log('Lignes dans selectedFacture:', this.selectedFacture.lignes);
    }
    
    // Afficher les détails de chaque ligne
    this.lignes.controls.forEach((ctrl, index) => {
      console.log(`Ligne ${index}:`, ctrl.value);
    });
    
    alert(`Debug terminé. Vérifiez la console.\nLignes trouvées: ${this.lignes.controls.length}`);
  }

  reloadFacture() {
    const numeroFacture = this.route.snapshot.paramMap.get('numerofacture')!;
    console.log('Rechargement de la facture:', numeroFacture);
    
    this.factureService.GetById(numeroFacture).subscribe({
      next: (f) => {
        console.log('Facture rechargée:', f);
        this.loadFactureData(f);
      },
      error: (error) => {
        console.error('Erreur lors du rechargement:', error);
        alert('Erreur lors du rechargement de la facture');
      }
    });
  }

  private loadFactureData(f: any) {
    const numero = f.numerofacture || f.numeroFacture || f.id || f.Id || '';
    const parentId = String((f as any).parentId || (f as any).ParentId || '');

    // Charger les lignes de facture
    const lignes = (f as any).lignes || (f as any).Lines || [];
    console.log('Lignes trouvées lors du rechargement:', lignes);
    
    const lignesFormArray = this.fb.array(
      lignes.map((ligne: any) => {
        console.log('Création ligne lors du rechargement:', ligne);
        return this.fb.group({
          designation: [ligne.designation || ligne.Designation || ligne.Description || '', Validators.required],
          quantite: [ligne.quantite || ligne.Quantity || 0, Validators.required],
          puht: [ligne.puht || ligne.UnitPrice || 0, Validators.required],
          remise: [ligne.remise || ligne.Discount || 0]
        });
      })
    );

    // Patch valeurs de base
    this.factureForm.patchValue({
      numero,
      clientNom: (f as any).clientNom || '',
      adresse: (f as any).clientAdresse || (f as any).adresse || '',
      matriculeFiscale: (f as any).matriculeFiscale || (f as any).matriclule_fiscal || '',
      montantPaye: (f as any).montantPaye ?? (f as any).montantpaye ?? 0
    });

    // Mettre à jour les lignes
    this.factureForm.setControl('lignes', lignesFormArray);
    console.log('Lignes mises à jour lors du rechargement:', this.lignes.controls.length);

    // Mettre à jour selectedFacture
    this.selectedFacture = {
      numerofacture: numero,
      clientNom: this.factureForm.value.clientNom,
      montantTotal: (f as any).montantTotal ?? (f as any).amountExclTax ?? 0,
      dateFacture: (f as any).dateFacture || (f as any).issueDate || '',
      estPayee: (f as any).estPayee ?? ((f as any).status == 1.00 ? 1 : 0),
      montantpaye: this.factureForm.value.montantPaye,
      totalTTC: (f as any).totalTTC ?? 0,
      lignes: lignes
    } as any;

    this.calculerTotaux();
    this.factureForm.disable();
  }

  exportPDF() {
  if (!this.selectedFacture) {
    console.error('Aucune facture sélectionnée');
    alert('Aucune facture sélectionnée');
    return;
  }

  try {
    console.log('Début de l\'export PDF pour la facture:', this.selectedFacture.numerofacture);
    console.log('Lignes de facture:', this.lignes.controls.length);
    console.log('Valeurs du formulaire:', this.factureForm.value);

    // Créer le contenu du PDF
    const docDefinition = {
      pageSize: 'A4',
      pageMargins: [40, 60, 40, 60],
      content: [
        // En-tête avec logo et informations société
        {
          columns: [
            {
              width: '*',
              stack: [
                { text: 'Société:', style: 'header', fontSize: 14, bold: true },
                { text: 'Kidzoolink', fontSize: 12 },
                { text: 'Matricule Fiscale: 1479261B/A/M/000', fontSize: 10 },
                { text: 'Téléphone: +216 96 366 867', fontSize: 10 },
                { text: 'Adresse: 37 Route Mharza Km3, Sfax', fontSize: 10 }
              ]
            },
            {
              width: 100,
              stack: [
                {
                  text: 'KIDZOOLINK',
                  fontSize: 16,
                  bold: true,
                  color: '#2563eb',
                  alignment: 'center'
                },
                {
                  text: 'Solutions Digitales',
                  fontSize: 10,
                  color: '#6b7280',
                  alignment: 'center',
                  margin: [0, 5, 0, 0]
                }
              ]
            }
          ]
        },
        { text: '', margin: [0, 20] },
        
        // Titre FACTURE
        {
          text: 'FACTURE',
          style: 'header',
          fontSize: 24,
          bold: true,
          alignment: 'center',
          margin: [0, 0, 0, 20],
          color: '#1f2937'
        },
        
        // Numéro de facture
        {
          text: `N° ${this.selectedFacture.numerofacture || 'N/A'}`,
          fontSize: 12,
          bold: true,
          margin: [0, 0, 0, 20],
          color: '#374151'
        },
        
        // Informations client
        {
          stack: [
            { text: 'INFORMATIONS CLIENT', fontSize: 12, bold: true, color: '#1f2937', margin: [0, 0, 0, 10] },
            {
              columns: [
                {
                  width: '50%',
                  stack: [
                    { text: 'Nom Client:', fontSize: 11, bold: true, color: '#6b7280' },
                    { text: this.factureForm.value.clientNom || 'N/A', fontSize: 11, margin: [0, 5, 0, 10] }
                  ]
                },
                {
                  width: '50%',
                  stack: [
                    { text: 'Matricule Fiscale:', fontSize: 11, bold: true, color: '#6b7280' },
                    { text: this.factureForm.value.matriculeFiscale || 'N/A', fontSize: 11, margin: [0, 5, 0, 10] }
                  ]
                }
              ]
            },
            { text: 'Adresse:', fontSize: 11, bold: true, color: '#6b7280' },
            { text: this.factureForm.value.adresse || 'N/A', fontSize: 11, margin: [0, 5, 0, 20] }
          ]
        },
        
        // Tableau des lignes
        {
          text: 'DÉTAIL DES PRESTATIONS',
          fontSize: 12,
          bold: true,
          color: '#1f2937',
          margin: [0, 0, 0, 10]
        },
        {
          table: {
            headerRows: 1,
            widths: ['*', 'auto', 'auto', 'auto', 'auto'],
            body: [
              [
                { text: 'Désignation', style: 'tableHeader' },
                { text: 'Quantité', style: 'tableHeader' },
                { text: 'PU HT', style: 'tableHeader' },
                { text: 'Remise %', style: 'tableHeader' },
                { text: 'Total HT', style: 'tableHeader' }
              ],
              ...this.lignes.controls.map(ctrl => {
                const value = ctrl.value;
                const totalHT = value.quantite * value.puht * (1 - value.remise / 100);
                return [
                  { text: value.designation || '', fontSize: 10 },
                  { text: value.quantite || 0, fontSize: 10, alignment: 'center' },
                  { text: value.puht || 0, fontSize: 10, alignment: 'right' },
                  { text: value.remise || 0, fontSize: 10, alignment: 'center' },
                  { text: totalHT.toFixed(2), fontSize: 10, alignment: 'right' }
                ];
              })
            ]
          },
          margin: [0, 0, 0, 20]
        },
        
        // Totaux
        {
          stack: [
            { text: 'RÉCAPITULATIF', fontSize: 12, bold: true, color: '#1f2937', margin: [0, 0, 0, 10] },
            {
              columns: [
                { width: '*', text: '' },
                {
                  width: 'auto',
                  stack: [
                    { text: `Total HT: ${this.totalHT.toFixed(3)} DT`, fontSize: 11, alignment: 'right' },
                    { text: `TVA 19%: ${this.tva.toFixed(3)} DT`, fontSize: 11, alignment: 'right' },
                    { text: `Timbre fiscal: ${this.timbre.toFixed(3)} DT`, fontSize: 11, alignment: 'right' },
                    { 
                      text: `Total TTC: ${this.totalTTC.toFixed(3)} DT`, 
                      fontSize: 14, 
                      bold: true, 
                      color: '#1f2937',
                      margin: [0, 5, 0, 0],
                      alignment: 'right' 
                    }
                  ]
                }
              ]
            }
          ],
          margin: [0, 0, 0, 20]
        },
        
        // Montant payé
        {
          stack: [
            { text: 'PAIEMENT', fontSize: 12, bold: true, color: '#1f2937', margin: [0, 0, 0, 10] },
            { text: `Montant payé: ${this.factureForm.value.montantPaye || 0} DT`, fontSize: 11, margin: [0, 0, 0, 20] }
          ]
        },
        
        // Montant en lettres
        {
          stack: [
            { text: 'ARRÊTÉE AU MONTANT DE :', fontSize: 11, bold: true, color: '#6b7280' },
            { text: this.montantTTCEnLettres, fontSize: 12, italics: true, margin: [0, 5, 0, 30], color: '#1f2937' }
          ]
        },
        
        // Pied de page
        {
          columns: [
            {
              width: '*',
              stack: [
                { text: `Tunis le ${this.today.toLocaleDateString('fr-FR')}`, fontSize: 10, color: '#6b7280' },
                { text: 'Kidzoolink - Solutions Digitales', fontSize: 9, color: '#9ca3af', margin: [0, 5, 0, 0] }
              ]
            },
            {
              width: 'auto',
              stack: [
                { text: 'Signature :', fontSize: 10, alignment: 'right', color: '#6b7280' },
                { text: '_________________', fontSize: 10, alignment: 'right', margin: [0, 10, 0, 0] }
              ]
            }
          ]
        }
      ],
      styles: {
        header: {
          fontSize: 16,
          bold: true,
          margin: [0, 0, 0, 10]
        },
        tableHeader: {
          bold: true,
          fontSize: 10,
          color: 'white',
          fillColor: '#374151'
        }
      },
      defaultStyle: {
        fontSize: 10
      }
    };

    console.log('Définition du PDF créée, génération en cours...');

    // Générer et télécharger le PDF
    pdfMake.createPdf(docDefinition).download(`facture-${this.selectedFacture.numerofacture}.pdf`);
    
    console.log('PDF généré avec succès !');
  } catch (error) {
    console.error('Erreur lors de la génération du PDF:', error);
    alert('Erreur lors de la génération du PDF: ' + error);
  }
}
  updateSelectedFacture() {
  if (!this.selectedFacture) return;

  // Copie toutes les lignes actuelles du formulaire dans selectedFacture
  this.selectedFacture.lignes = this.lignes.value.map((l: any) => ({
    designation: l.designation,
    quantite: l.quantite,
    puht: l.puht,
    remise: l.remise
  }));
this.lignes.valueChanges.subscribe(() => {
  this.calculerTotaux();
  this.updateSelectedFacture();
});

  // Mettre à jour les totaux
  this.selectedFacture.totalHT = this.totalHT;
  this.selectedFacture.tva = this.tva;
  this.selectedFacture.totalTTC = this.totalTTC;
}

}
