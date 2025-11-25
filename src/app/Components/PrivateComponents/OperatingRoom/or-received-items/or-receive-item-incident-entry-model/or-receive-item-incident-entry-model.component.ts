import { Component, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { CssdService } from '../../../../../Services/cssd.service';
import { Status } from '../../../../../Models/response-model';
import { CommonAlertService } from '../../../../../Helpers/common-alert.service';
import { BsModalRef } from 'ngx-bootstrap';
import { NgxSpinnerService } from 'ngx-spinner';
import { SingltonserviceService } from '../../../../../Services/singltonservice.service';
import { HomeService } from '../../../../../Services/home.service';
import { debug } from 'util';


@Component({
  selector: 'app-or-receive-item-incident-entry-model',
  templateUrl: './or-receive-item-incident-entry-model.component.html',
  styleUrls: ['./or-receive-item-incident-entry-model.component.css']
})
export class ORReceiveItemIncidentEntryModelComponent implements OnInit {
  header: string;
  id: number;
  incidentFor: number = 1; // 1- For Items , 2 For Equpments
  userLocation: string;
  incidentForm: FormGroup;
  UserPermision: any;
  incidentTypesList: any = [];
  locationsList: any = [];
  isEditMode: boolean = false;
  itemName: string = '';
  barcode: string = '';
  validBarCode: string = '';
  barcodeerror: string;
  locationName;
  printername: string;
  itemId: string;

  constructor(private fb: FormBuilder,
    private cssdService: CssdService,
    private homeService: HomeService,
    private alert: CommonAlertService,
    private bsmodal: BsModalRef,
    private loader: NgxSpinnerService,
    private fn: SingltonserviceService) {
    this.UserPermision = fn.GetObjectByName('Location_Configuration');

    this.incidentForm = this.fb.group({
      Id: [null],
      IncidentId: [null],
      IncidentFor: [null],
      ItemId: [null, Validators.required],
      TypeId: [null, Validators.required],
      LocationId: [null, Validators.required],
      Description: [null, Validators.required],
    })
  }


  ngOnInit() {
    this.GetLocations();
    this.getIncidentTypes();
    if (this.itemId) {
      this.incidentForm.get('ItemId').setValue(this.itemId);
    }
  }

  getIncidentTypes(): any {
    this.cssdService.GetIncidentTypes(this.incidentFor).subscribe(resp => {
      if (resp.status == Status.Success) {
        this.incidentTypesList = resp.data;
      }
      else {
        this.incidentTypesList = [];
        this.alert.ShowErrorAlert(resp.message);
      }
    })
  }
  GetLocations(): any {
    this.homeService.getAllLocationsForDropDown().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.locationsList = resp.data;
        var userLocationId = this.homeService.GetKeyValueFromStorage("SAMLocation");
        this.incidentForm.get('LocationId').setValue(userLocationId);
      }
      else {
        this.locationsList = [];
      }
    })
  }
  save() {
    if (this.incidentForm.valid) {
      this.loader.show();
      let value = this.incidentForm.value;
      value.IncidentFor = this.incidentFor;
      value.ItemId = this.itemId;
      this.cssdService.SaveIncident(value).subscribe(resp => {
        this.loader.hide();

        this.bsmodal.hide();
        this.fn.UpdateReceiveItemStatusOnIncidentReport(this.itemId); 
        if (resp.status == Status.Success) {

          this.alert.ShowSuccessAlert(resp.message);

        }
        else {
          this.alert.ShowSuccessAlert(resp.message);

        }
      })
    }
    else {
      // Object.values(this.alllocationForm.controls).forEach((ele) => {
      //   ele.markAsTouched();
      // })
      let obj = this.incidentForm.controls;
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
    this.bsmodal.hide();
  }









}
