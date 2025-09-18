import { Routes } from '@angular/router';
import { NgModule } from '@angular/core';
import { CreateComponent } from './create/create.component';
import { ListComponent } from './list/list.component';
import { TableComponent } from './table/table.component';
import { FactureEditComponent } from './components/facture-edit/facture-edit.component';
import { ClientComponent } from './client/client.component';
import { DetailComponent } from './detail/detail.component';


export const routes: Routes = [
  { path: 'create', component: CreateComponent },
  { path: 'list', component: ListComponent },
  {path:'edit/:numerofacture',component:FactureEditComponent},  
 {path: 'ajouter-client', component: ClientComponent},
{ path: 'facture/:numerofacture', component: DetailComponent },

  { path: '', redirectTo: 'list', pathMatch: 'full' },
  { path: '**', redirectTo: 'list' }
];


