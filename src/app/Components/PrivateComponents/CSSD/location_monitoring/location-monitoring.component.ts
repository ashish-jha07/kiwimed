import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { CssdService } from '../../../../Services/cssd.service';
import { Status } from '../../../../Models/response-model';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { combineLatest, Subscription } from 'rxjs';
import { BsModalService, BsModalRef } from 'ngx-bootstrap';
import { NgxSpinnerService } from 'ngx-spinner';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';
import { HomeService } from '../../../../Services/home.service';
import { Router, ActivatedRoute } from '@angular/router';
import { Location } from '@angular/common';
@Component({
  selector: 'app-location_monitoring',
  templateUrl: './location-monitoring.component.html',
  styleUrls: ['./location-monitoring.component.css']
})
export class LocationMonitoringComponent implements OnInit {
  header: string;
  id: number;
  incidentFor: number = 1; // 1- For Items , 2 For Equpments
  locationMonitoringForm: FormGroup;
  UserPermision: any;
  locationsList: any = [];
  printername: string;
  Location: string;
  LocationKey: string = "LMLocation"
  constructor(private fb: FormBuilder,
    private cssdService: CssdService,
    private homeService: HomeService,
    private alert: CommonAlertService,
    private loader: NgxSpinnerService,
    private fn: SingltonserviceService,
    private router: Router,
    private activeRoute: ActivatedRoute,
    private location: Location) {
    this.UserPermision = fn.GetObjectByName('Incident_Reporting');
    this.locationMonitoringForm = this.fb.group({
      Id: [null],
      LocationId: [null],
      Temperature: [null, Validators.required],
      Pressure: [null, Validators.required],
      Humidity: [null, Validators.required],
    })
  }
  ngOnInit() {
    this.GetLocations();
    this.fn.UpadteCSSDUserMenuVisibility(false); // To hide main menues
    this.Location = this.fn.GetKeyValueFromStorage(this.LocationKey + "Name");
  }
  
  GetLocations(): any {
    this.homeService.getAllLocationsForDropDown().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.locationsList = resp.data;
        var userLocationId = this.homeService.GetKeyValueFromStorage("SAMLocation");
        this.locationMonitoringForm.get('LocationId').setValue(userLocationId);
      }
      else {
        this.locationsList = [];
      }
    })
  }
  save() {
    if (this.locationMonitoringForm.valid) {
      this.loader.show();
      this.locationMonitoringForm.get('LocationId').setValue(this.fn.GetKeyValueFromStorage(this.LocationKey));
      let value = this.locationMonitoringForm.value;
      this.cssdService.SaveLocationMonitoring(value).subscribe(resp => {
        this.loader.hide();
        if (resp.status == Status.Success) {
          this.alert.ShowSuccessAlert(resp.message);
          this.locationMonitoringForm.reset();
        }
        else {
          this.alert.ShowSuccessAlert(resp.message);
        }
      })
    }
    else {
      let obj = this.locationMonitoringForm.controls;
      Object.keys(obj).map(
        function (e) {
          return obj[e]
        }
      ).forEach((ele) => {
        ele.markAsTouched();
      })
    }
  }

  Cancel() {
    this.location.back();
  }
  changeLocation() {
    this.router.navigateByUrl(`/private/cssd-change-location?locationKey=${this.LocationKey}&locationTypeId=0&pageTitle=Location Monitoring&redirectURL=/private/location-monitoring`);
  }
}
