import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
export interface client {
  Id?: string;
  id?: string;
  Name: string;
  name?: string;
  role: number; // 0 = Establishment
  Email: string;
  email?:string;
  Password: string;
  isVerified: boolean;
  Adresses: Adress;
  Photo: string;
  phone: number;
  VerifiedEmail?: any;
  forgetPassword?: any;
  matriclule_fiscal: string;
  adresse: string;
  activate: number;
  establishmentId: string;
}

export interface Adress{
  
      latitude :string ;
      longitude:string ;
      location :string;

      userId :string
}
@Injectable({
  providedIn: 'root'
})

export class ClientService {
  private apiUrl = 'https://localhost:5001/api/client'; // ✅ adapte selon ton backend

  constructor(private http: HttpClient) {}

 PostClients(client: any): Observable<any> {
  return this.http.post(`${this.apiUrl}/addClients`, [client]); 
  }
  getAllClients(): Observable<client[]> {
    return this.http.get<client[]>(this.apiUrl);
  }
   GetClient(): Observable<client[]> {
    return this.http.get<client[]>(this.apiUrl);
  }
  }

