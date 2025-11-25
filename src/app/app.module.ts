import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';
import { AgmCoreModule } from '@agm/core';
import { ChartsModule } from 'ng2-charts';

import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { RouterModule } from '@angular/router';
import { NgxSpinnerModule } from 'ngx-spinner';

import { AppComponent } from './app.component';
import { AppRoutingModule } from './app.routing.module';
import { PublicLayoutComponent } from './Containers/Layout/public-layout/public-layout.component';
import { PrivateLayoutComponent } from './Containers/Layout/private-layout/private-layout.component';
import { PubliccommonleftviewComponent } from './Containers/Container/publiccommonleftview/publiccommonleftview.component';
import { HttpDataService } from './Services/http-data.service';
import { HeaderComponent } from './Containers/Container/header/header.component';
import { FooterComponent } from './Containers/Container/footer/footer.component';
import { SidebarComponent } from './Containers/Container/sidebar/sidebar.component';
import { NavbarComponent } from './Containers/Container/navbar/navbar.component';
import { CSSDNavbarComponent } from './Containers/Container/cssd-navbar/cssd-navbar.component';
import { SupportLayoutComponent, CreateTicketComponent, TicketListComponent, EditTicketComponent } from './Containers/Container/support'
import { UserService } from './Services/user.service';
import { CommonAlertService } from './Helpers/common-alert.service';
import { DataTableModule } from "angular-6-datatable";
import { DatePipe } from '@angular/common';
import { BsDatepickerModule,TimepickerModule, TypeaheadModule } from 'ngx-bootstrap';
import { UtilitiesService } from './Helpers/utilities.service';
import { MachineService } from './Services/machine.service';
import { OperationRoomService } from './Services/OperationRoom.service';
import { CaseCartInventoryService } from './Services/CaseCartInventory.service';
import {
  VehicleInventoryService
} from './Services/VehicleInventory.service';
import { JWTIntereptorService } from './Middleware/httpinterceptor';
import { InstrumentService } from './Services/instrument.service';
import { AuthGuardService } from './Helpers/auth-guard.service';
import { HomeService } from './Services/home.service';
import { CssdService } from './Services/cssd.service';

import { PatientAssociationService } from './Services/patientassociation.service';
import { NotificationHubService } from './Helpers/notification-hub.service';
import { DynamicScriptLoaderService } from './Helpers/dynamic-script-loader.service';
import { HomeRoleGuardService } from './Helpers/home-role-guard.service';
import { SharedModule } from './shared.module';
import { ngxZendeskWebwidgetModule, ngxZendeskWebwidgetConfig } from 'ngx-zendesk-webwidget';
import { TabsModule} from 'ngx-bootstrap/tabs';


export class ZendeskConfig extends ngxZendeskWebwidgetConfig {
  //accountUrl = 'q3techhelp.zendesk.com';
  accountUrl = 'kiwimedtechsupport.zendesk.com';
  beforePageLoad(zE) {
    zE.setLocale('en');
    zE.hide();
  }
}

@NgModule({
  declarations: [
    AppComponent,
    PubliccommonleftviewComponent,
    HeaderComponent,
    FooterComponent,
    SidebarComponent,
    PublicLayoutComponent,
    PrivateLayoutComponent,
    NavbarComponent,
    CSSDNavbarComponent,
    //SupportLayoutComponent,
    //CreateTicketComponent,
    //TicketListComponent,
   
  ],
  imports: [
    BrowserModule.withServerTransition({ appId: 'ng-cli-universal' }),
    HttpClientModule,
    FormsModule,
    ChartsModule,
    NgxSpinnerModule,
    DataTableModule,
    BsDatepickerModule.forRoot(),
    TimepickerModule.forRoot(),
    TypeaheadModule.forRoot(),
    TabsModule.forRoot(),
    AppRoutingModule,
    SharedModule,
    AgmCoreModule.forRoot({
      apiKey: 'AIzaSyAB8Pan6ionro4JK1FCwdS2kLFTJkZNQ44',
      libraries: ["places"]
    }),
    ngxZendeskWebwidgetModule.forRoot(ZendeskConfig)
    
  ],
  providers: [HttpDataService, PatientAssociationService    
      , UserService, CommonAlertService, DatePipe, UtilitiesService, MachineService, InstrumentService, AuthGuardService, HomeService, CssdService,{ provide: HTTP_INTERCEPTORS, useClass: JWTIntereptorService, multi: true },
    NotificationHubService, DynamicScriptLoaderService, HomeRoleGuardService, OperationRoomService, CaseCartInventoryService, VehicleInventoryService
    ],
  bootstrap: [AppComponent]

  
})

export class AppModule { }
