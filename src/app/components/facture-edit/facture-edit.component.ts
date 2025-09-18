/*import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { FactureService } from '../../services/facture.service';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ClientService, client } from '../../client.service';
@Component({
  selector: 'app-edit-facture',
    standalone: true,
    imports: [CommonModule, FormsModule],
  templateUrl: './facture-edit.component.html',
  styleUrls: ['./facture-edit.component.scss']
})
export class FactureEditComponent implements OnInit {
  facture: any = {};
  clients: client[] = [];

  constructor(
    private route: ActivatedRoute,
      private router: Router,
    private factureService: FactureService,
    private clientService: ClientService
  ) {}

  ngOnInit(): void {
const id = this.route.snapshot.paramMap.get('numerofacture');

    if (id) {
      this.factureService.GetById(id).subscribe(data => {
        this.facture = data;
        console.log('Facture chargée :', this.facture);
      });
    }

    // Charger la liste des clients pour permettre la modification du nom via parentId
    this.clientService.getAllClients().subscribe(cs => {
      this.clients = cs;
    });
  }

save() {
  const estPayeeBool = this.facture.estPayee === 1;

  const payload = {
    parentId: this.facture.parentId, // référence au client
    dueDate: new Date(this.facture.dateFacture).toISOString(),
    amountExclTax: this.facture.montantTotal,
    montantpaye: this.facture.montantpaye,
    estPayee: estPayeeBool,
    lines: this.facture.lignes || []
  };
  

  console.log('Valeur estPayee dans facture:', this.facture.estPayee);
  console.log('Valeur estPayee envoyée au backend:', payload.estPayee);
 console.log('📤 Payload envoyé :', payload);
  this.factureService.UpdateInvoice(this.facture.numerofacture, payload)
    .subscribe({
      next: () => {
        alert('✅ Facture mise à jour');
        this.router.navigate(['/list']);
      },
      error: (err) => {
        console.error('❌ Erreur API :', err);
      }
    });
}

onClientNameChanged() {
  const sel = this.clients.find(c =>
    (c.name || c.Name)?.toLowerCase() === this.facture.clientNom?.toLowerCase()
  );

  if (sel) {
    this.facture.parentId = sel.id || sel.Id;
  } else {
    this.facture.parentId = null; // ou garder l'ancien si tu veux
  }
}


}*/
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { FactureService } from '../../services/facture.service';
import { ClientService, client } from '../../client.service';
import { of, forkJoin } from 'rxjs';

@Component({
  selector: 'app-edit-facture',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './facture-edit.component.html',
  styleUrls: ['./facture-edit.component.scss']
})
export class FactureEditComponent implements OnInit {
  facture: any = {};
  clients: client[] = [];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private factureService: FactureService,
    private clientService: ClientService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('numerofacture');

    // Charger clients + (éventuellement) facture, puis hydrater le nom
    const loadClients$ = this.clientService.getAllClients();
    const loadFacture$ = id ? this.factureService.GetById(id) : of(null);

    forkJoin([loadClients$, loadFacture$]).subscribe(([cs, f]) => {
      this.clients = cs || [];
      if (f) this.facture = f;

      // Si parentId présent, remplir clientNom depuis la table clients
      this.hydrateNameFromParentId();
    });
  }

  // Normalisation pour comparer les noms sans casse/espaces
  private norm(v: any): string {
    return String(v ?? '')
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, ''); // retire accents
  }

  private findClientById(id: any) {
    return this.clients.find(c => String(c.id || (c as any).Id) === String(id));
  }

  private findClientByName(name: string) {
    const target = this.norm(name);
    return this.clients.find(c => this.norm((c as any).name || (c as any).Name) === target);
  }

  // Quand facture a un parentId, on met à jour clientNom pour l'affichage
  private hydrateNameFromParentId() {
    if (!this.facture?.parentId) return;
    const sel = this.findClientById(this.facture.parentId);
    if (sel) {
      this.facture.clientNom = (sel as any).name || (sel as any).Name;
    } else if (!this.facture.clientNom) {
      this.facture.clientNom = 'Inconnu';
    }
  }

  // Quand l’utilisateur modifie le nom et sort du champ
  syncParentIdFromName() {
    const name = this.facture?.clientNom;
    if (!name) return;

    const sel = this.findClientByName(name);

    if (sel) {
      // on a trouvé → on met à jour parentId
      this.facture.parentId = (sel as any).id || (sel as any).Id;
    } else {
      // pas trouvé → on NE TOUCHE PAS au parentId pour éviter de casser la relation
      // (optionnel: afficher un message d’erreur/toast)
      // this.facture.parentId = null; // à éviter si l’API exige un parentId valide
    }
  }

  save() {
    const estPayeeBool = this.facture.estPayee === 1 || this.facture.estPayee === true;

    // Validation: montant payé ne doit pas dépasser le montant total
    const total = Number(this.facture.montantTotal || 0);
    const paye = Number(this.facture.montantpaye || 0);
    if (paye > total) {
      alert('Le montant payé ne peut pas dépasser le montant total.');
      return;
    }

    // ⚠️ On envoie parentId (source de vérité). clientNom est purement affichage.
    // Normaliser les lignes au format attendu par le backend
    const sourceLines = (this.facture.lignes || []) as any[];
    const normalizedLines = sourceLines.map(l => ({
      Designation: l.designation ?? l.Designation ?? l.Description ?? '',
      Description: l.designation ?? l.Designation ?? l.Description ?? '',
      Quantity: Number(l.quantite ?? l.Quantity ?? l.quantity ?? 0),
      UnitPrice: Number(l.puht ?? l.UnitPrice ?? l.unitPrice ?? 0),
      Discount: Number(l.remise ?? l.Discount ?? l.discount ?? 0),
      Type: (l.Type ?? l.type ?? this.facture.type ?? 'application')
    }));

    const isoDate = new Date(this.facture.dateFacture).toISOString();
    const normalizedType = String(this.facture.type || '').toLowerCase() as 'application' | 'jeu' | 'club';

    const payload = {
      parentId: this.facture.parentId,
      ParentId: this.facture.parentId,
      dueDate: isoDate,
      DueDate: isoDate,
      issueDate: isoDate,
      IssueDate: isoDate,
      amountExclTax: this.facture.montantTotal,
      AmountExclTax: this.facture.montantTotal,
      montantpaye: this.facture.montantpaye,
      status: estPayeeBool ? 1 : 0,
      Status: estPayeeBool ? 1 : 0,
      type: normalizedType || (normalizedLines[0]?.Type ?? 'application'),
      Type: normalizedType || (normalizedLines[0]?.Type ?? 'application'),
      Lines: normalizedLines
    } as any;

    console.log("📤 Payload envoyé :", payload);
    this.factureService.UpdateInvoice(this.facture.numerofacture, payload).subscribe({
      next: () => {
        alert('✅ Facture mise à jour');
        this.router.navigate(['/list']);
      },
      error: (err) => {
        console.error('❌ Erreur API :', err);
      }
    });
  }
}

