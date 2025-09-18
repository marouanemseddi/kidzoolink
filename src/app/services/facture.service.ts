import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable ,map,forkJoin, catchError, throwError, of, switchMap } from 'rxjs';


export interface Facture {

numerofacture: string;
  clientNom: string;
  montantTotal: number;
  dateFacture: string; // ISO string ou Date
  estPayee: number;
    lignes: any[];
      totalTTC: number;
        tva: number;
  timbre: number;
  montantpaye: number;
  datePaiement?: string; // optionnel si payée
  type : 'jeu' | 'application' | 'club' | 'non spécifié'
}

export interface LigneFacture {
  designation: string;
  quantite: number;
  puht: number;
  remise: number;
   
}
@Injectable({
  providedIn: 'root'
})
export class FactureService {
 

  constructor(private http: HttpClient) {}
 private apiUrl = 'https://localhost:5001/api/invoice'; // à adapter
 private apiUrl2 = 'https://localhost:5001/api/invoiceline/{GUID}'; 
getAllFactures(): Observable<any[]> {
  return forkJoin({
    factures: this.http.get<any[]>(this.apiUrl),
    clients: this.http.get<any[]>('https://localhost:5001/api/client')
  }).pipe(
    map(({ factures, clients }) => {
      console.log('Factures:', factures);
      console.log('Clients:', clients);

      return factures.map(f => {
        const client = clients.find(c => 
          String(c.id || c.Id).toLowerCase() === String(f.parentId || f.ParentId).toLowerCase()
        );
        const lineType = (f.lines?.[0]?.Type || f.Lines?.[0]?.Type || f.lines?.[0]?.type || f.Lines?.[0]?.type);
        const rawType = (f.type || (f as any).Type || lineType);
        return {
          ...f,
          numerofacture: f.id || f.Id,
          clientNom: client ? (client.name || client.Name) : 'Client inconnu',
          dateFacture: f.issueDate?.split('T')[0],
          montantTotal: f.amountExclTax,
          montantpaye: f.montantpaye,
          datePaiement: (f.datePaiement || f.paymentDate || f.paidDate || f.DatePaiement || null) as any,
          totalTTC: +(f.amountExclTax * 1.19 + 0.6).toFixed(2),
          estPayee: f.status == 1.00 ? 1 : 0,
          status: f.status == 1.00 ? 'Payée' : 'Non payée',
          type: (rawType ? String(rawType).toLowerCase() : 'application')
        };
      });
    })
  );
}
getClientById(id: string) {
  return this.http.get<any>(`https://localhost:5001/api/client/${id}`);
}

    AddInvoice(facture: Facture) {
    // Essaie plusieurs endpoints possibles jusqu'à trouver le bon
    const base = this.apiUrl;
    const plural = this.apiUrl.replace('/invoice', '/invoices');
    const attempts = [
      { url: base, body: facture },
      { url: `${base}/create`, body: facture },
      { url: `${base}/add`, body: facture },
      { url: `${base}/addInvoice`, body: facture },
      { url: `${base}/addInvoices`, body: [facture] },
      { url: plural, body: facture },
      { url: `${plural}/create`, body: facture },
      { url: `${plural}/add`, body: facture },
      { url: `${plural}/addInvoice`, body: facture },
      { url: `${plural}/addInvoices`, body: [facture] },
    ];

    const tryNext = (i: number, lastErr?: any): Observable<any> => {
      if (i >= attempts.length) return throwError(() => lastErr || new Error('No create endpoint matched'));
      const a = attempts[i];
      return this.http.post(a.url, a.body).pipe(
        catchError(err => {
          if (err.status === 405 || err.status === 404) {
            return tryNext(i + 1, err);
          }
          return throwError(() => err);
        })
      );
    };

    return tryNext(0);
  }
UpdateInvoice(id: string, facture: any) {
  return this.http.put(`${this.apiUrl}/${id}`, facture);
}

  DeleteInvoice(numero: string) {
  return this.http.delete(`${this.apiUrl}/${numero}`);
}
 AddLine(facture: Facture) {
    return this.http.post(this.apiUrl2, facture);
  }

  getInvoiceLines(invoiceId: string) {
    // Basé sur l'erreur 404, essayons l'endpoint correct
    const urls = [
      `https://localhost:5001/api/invoiceline/${invoiceId}`, // Endpoint original
      `https://localhost:5001/api/invoice/${invoiceId}/lines`, // Endpoint alternatif
      `https://localhost:5001/api/invoice/${invoiceId}/lignes` // Endpoint français
    ];

    const tryNext = (index: number): Observable<any[]> => {
      if (index >= urls.length) {
        console.log('Aucune URL valide trouvée pour les lignes');
        return of([]);
      }

      const url = urls[index];
      console.log(`Tentative ${index + 1} pour récupérer les lignes:`, url);

      return this.http.get<any[]>(url).pipe(
        catchError(error => {
          console.log(`Échec de l'URL ${url}:`, error.status);
          return tryNext(index + 1);
        })
      );
    };

    return tryNext(0);
  }
SendInvoice(mail: string, subject: string, pdfBase64: string ,message: string) {
  const body = {
    toEmail: mail,
    subject: subject,
    body: message,
    pdfBase64: pdfBase64,
    fileName: "facture.pdf"
  };

  return this.http.post("https://localhost:5001/api/mail/send-invoice", body, {
    headers: { "Content-Type": "application/json" }
  });
}



  GetById(id: string) {
    console.log('Récupération de la facture avec ID:', id);
    return this.http.get<any>(`${this.apiUrl}/${id}`).pipe(
      switchMap(facture => {
        console.log('Facture reçue:', facture);
        
        // Vérifier si les lignes sont dans la facture elle-même
        const lignesFromFacture = facture.lines || facture.Lines || facture.lignes || [];
        console.log('Lignes trouvées dans la facture:', lignesFromFacture);
        // Si pas de lignes dans la facture, essayer de les récupérer séparément
        const lignes$ = lignesFromFacture.length === 0
          ? this.getInvoiceLines(facture.id)
          : of(lignesFromFacture);

        return lignes$.pipe(
          map(lignes => {
            const normalizedLines = (lignes || []).map((l: any) => ({
              designation: l.designation || l.Designation || l.Description || l.description || '',
              quantite: l.quantite ?? l.Quantity ?? l.quantity ?? 0,
              puht: l.puht ?? l.UnitPrice ?? l.unitPrice ?? 0,
              remise: l.remise ?? l.Discount ?? l.discount ?? 0,
              type: l.type || l.Type || 'application'
            }));

            const lineType = (normalizedLines?.[0]?.type || normalizedLines?.[0]?.Type);
            const rawType = (facture.type || (facture as any).Type || lineType);

            return {
              ...facture,
              numerofacture: facture.id,
              parentId: facture.parentId,
              clientNom: facture.parent?.name || 'Client inconnu',
              dateFacture: facture.issueDate?.split('T')[0],
              montantTotal: facture.amountExclTax,
              montantpaye: facture.montantpaye,
              datePaiement: (facture.datePaiement || facture.paymentDate || facture.paidDate || facture.DatePaiement || null) as any,
              totalTTC: +(facture.amountExclTax * 1.19 + 0.6).toFixed(2),
              estPayee: facture.status == 1.00 ? 1 : 0,
              status: facture.status == 1.00 ? 'Payée' : 'Non payée',
              type: (rawType ? String(rawType).toLowerCase() : 'application'),
              lignes: normalizedLines
            };
          })
        );
      }),
      catchError(error => {
        console.error('Erreur lors de la récupération de la facture:', error);
        throw error;
      })
    );
  }

}
