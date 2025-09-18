import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FactureService } from '../services/facture.service';
import { ClientService } from '../client.service';
import { ListComponent } from '../list/list.component';
import { NavbarComponent } from '../navbar/navbar.component';
import { CreateComponent } from '../create/create.component';
import { TableComponent } from '../table/table.component';
import { FilterComponent } from '../filter/filter.component';
import { FactureActionsComponent } from '../actions/actions.component';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { ReactiveFormsModule } from '@angular/forms';
import{ routes } from '../app.routes';
import { BrowserModule } from '@angular/platform-browser';
import { AppComponent } from '../app.component'; // Ton composant racine
import { FactureDetailComponent } from '../detail/detail.component';
@NgModule({
  declarations: [

  ],
  imports: [
 BrowserModule,
    ReactiveFormsModule,
    CommonModule,
    FormsModule,
    FactureDetailComponent,
    AppComponent,
        ListComponent,
    NavbarComponent,
    CreateComponent,
    TableComponent,
    FilterComponent,

    HttpClientModule 
  ],

})
export class AppModuleTsModule { }