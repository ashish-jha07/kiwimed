import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';  

import { LoginComponent } from './login/login.component';
import { RouterModule, Routes } from '@angular/router';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { UserService } from '../../Services/user.service';
import { ForgotpasswordComponent } from './forgotpassword/forgotpassword.component';
import { UtilitiesService } from '../../Helpers/utilities.service';
import { ngxZendeskWebwidgetService } from 'ngx-zendesk-webwidget';


const routes : Routes = [
    {path : '', redirectTo:'login', pathMatch:'full'},
    {path : 'login', component : LoginComponent},
    {path:'forgotpassword',component:ForgotpasswordComponent}
]

@NgModule({
  declarations: [
    LoginComponent,
    ForgotpasswordComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    ReactiveFormsModule,
    FormsModule
  ],
  providers: [UtilitiesService],
  
})
export class PublicModule {
  constructor(private _ngxZendeskWebwidgetService: ngxZendeskWebwidgetService) {
    this._ngxZendeskWebwidgetService.show();
  }
}
