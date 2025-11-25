import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { PatientAssociationService } from '../../../../Services/patientassociation.service';
import { Status } from '../../../../Models/response-model';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { combineLatest, Subscription } from 'rxjs';
import { BsModalService, BsModalRef } from 'ngx-bootstrap';
import { IncidentEntryModelComponent } from './incident-entry-model/incident-entry-model.component';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';
import { UserService } from '../../../../Services/user.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-incidents',
  templateUrl: './incidents.component.html',
  styleUrls: ['./incidents.component.css']
})
export class IncidentsComponent implements OnInit {
  UserPermision: any;
  Location: string;
  LocationKey: string = "IncidentLocation";
  CurrentUser: any;
  UserPermisionButton:any;
  constructor(
    private fn: SingltonserviceService,
    private router: Router,
    private userservice: UserService) {
    this.UserPermision = fn.GetObjectByName('Incident_Reporting');
    // this.UserPermision = fn.GetObjectByName('Incident_Reporting');
    this.UserPermisionButton=fn.GetObjectByMenuName('Incident_Reporting');
  }

  ngOnInit() {
    this.CurrentUser = this.userservice.GetUserData();
    this.fn.UpadteCSSDUserMenuVisibility(false); // To hide main menues
    this.Location = this.fn.GetKeyValueFromStorage(this.LocationKey+"Name");
  }
  changeLocation() {
    this.router.navigateByUrl(`/private/cssd-change-location?locationKey=${this.LocationKey}&locationTypeId=0&pageTitle=Incident Reporting&redirectURL=/private/incidents`);
  }


}
