import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { PatientAssociationService } from '../../../../../Services/patientassociation.service';
import { CssdService } from '../../../../../Services/cssd.service';
import { Status } from '../../../../../Models/response-model';
import { CommonAlertService } from '../../../../../Helpers/common-alert.service';
import { combineLatest, Subscription } from 'rxjs';
import { BsModalService, BsModalRef } from 'ngx-bootstrap';
import { NgxSpinnerService } from 'ngx-spinner';
import { SingltonserviceService } from '../../../../../Services/singltonservice.service';
import { HomeService } from '../../../../../Services/home.service';
import { IncidentTypeEntryModelComponent } from '../incident-type-entry-model/incident-type-entry-model.component';
import { Router, ActivatedRoute } from '@angular/router';
import { Location } from '@angular/common';

@Component({
  selector: 'app-incident-entry-model',
  templateUrl: './incident-entry-model.component.html',
  styleUrls: ['./incident-entry-model.component.css']
})
export class IncidentEntryModelComponent implements OnInit {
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
  itemTypeId: number = 0;
  barcodeerror: string;
  locationName;
  printername: string;
  incidentTypesubscription: Subscription[] = [];
  bsModalRefDiscard: BsModalRef;

  constructor(private fb: FormBuilder,
    private patientService: PatientAssociationService,
    private cssdService: CssdService,
    private homeService: HomeService,
    private alert: CommonAlertService,
    private loader: NgxSpinnerService,
    private fn: SingltonserviceService,
    private changeDetection: ChangeDetectorRef,
    private router: Router,
    private activeRoute: ActivatedRoute,
    private modalService: BsModalService,
    private location: Location) {
    this.UserPermision = fn.GetObjectByName('Incident_Reporting');

    this.incidentForm = this.fb.group({
      Id: [null],
      IncidentId: [null],
      IncidentFor: [null],
      ItemTypeId: [null],
      ItemId: [null, Validators.required],
      TypeId: [null, Validators.required],
      LocationId: [null, Validators.required],
      Description: [null, Validators.required],
    })
  }

  ngOnInit() {
    this.locationName = sessionStorage.getItem("OTLocation");
    const routeparams = this.activeRoute.snapshot.params;
    this.incidentFor = routeparams.id;
    if (this.incidentFor == 3) {
      this.userLocation = this.homeService.GetKeyValueFromStorage("OTLocation");
      this.incidentForm.get('LocationId').setValue(this.homeService.GetKeyValueFromStorage("OTLocationId"));
    }
    else {
      this.GetLocations();
    }

    this.getIncidentTypes();
    //if (this.id != null && this.id != undefined) {
    //  this.isEditMode = true;
    //  this.GetIncidentById();
    //}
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
        debugger;
        var userLocationId = this.homeService.GetKeyValueFromStorage("SAMLocation");
        this.incidentForm.get('LocationId').setValue(userLocationId);

      }
      else {
        this.locationsList = [];
      }
    })
  }
  save() {
    if (!this.validBarCode) {
      this.barcodeerror = "Enter valid item id";
      return;
    }
    if (this.incidentForm.valid) {
      this.loader.show();
      let value = this.incidentForm.value;
      value.IncidentFor = this.incidentFor;
      value.ItemId = this.validBarCode;
      value.ItemTypeId = this.itemTypeId;
      this.cssdService.SaveIncident(value).subscribe(resp => {
        this.loader.hide();

        //this.bsmodal.hide();

        if (resp.status == Status.Success) {

          this.alert.ShowSuccessAlert(resp.message);

        }
        else {
          this.alert.ShowErrorAlert(resp.message);

        }
        if (this.incidentFor != 3)
          this.router.navigateByUrl("/private/incidents")
        else
          this.router.navigateByUrl("/private/ReportIncident")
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

  //GetIncidentById(): any {
  //  this.patientService.getAllLocationsByIdOrBarCode(this.id, "").subscribe(resp => {
  //    if (resp.status == Status.Success) {
  //      debugger;
  //      this.incidentForm.get('Name').setValue(resp.data.name);
  //      this.incidentForm.get('Description').setValue(resp.data.description);
  //      this.incidentForm.get('IsActive').setValue(resp.data.isActive);
  //      this.incidentForm.get('LocationType').setValue(resp.data.locationTypeId);
  //      this.incidentForm.get('BarCode').setValue(resp.data.barCode);
  //      this.barCode = resp.data.barCode;
  //      this.locationTypeName = resp.data.locationTypeName;
  //    }
  //  })
  //}

  Cancel() {
    //this.bsmodal.hide();
    //this.router.navigateByUrl("/private/incidents");
    this.location.back();
  }

  onTextChanged() {
    if (this.barcode != null && this.barcode != '') {
      this.loader.show();
      this.cssdService.ValidateItemForIncident(this.incidentFor, this.barcode).subscribe(resp => {
        this.loader.hide();
        if (resp.status == Status.Success) {
          this.validBarCode = resp.data.barCode;
          this.itemName = resp.data.itemName;
          this.itemTypeId = resp.data.typeId;
          this.barcodeerror = '';
        }
        else {
          this.barcodeerror = resp.message;
          this.itemName = '';
        }
      });
    }
    else {
      this.barcodeerror = 'Enter Item Id';
      this.itemName = '';
    }

  }

  OnBarCodeScan() {
    this.barcode = this.incidentForm.get('ItemId').value;
    if (this.barcode.length > 5) {
      this.onTextChanged();
    }
  }

  addNewIncidentType() {
    const _combine = combineLatest(
      this.modalService.onHide

    ).subscribe(() => this.changeDetection.markForCheck());

    this.incidentTypesubscription.push(
      this.modalService.onHide.subscribe(() => {
        this.getIncidentTypes();
      })
    );
    const initialState = {
      // id: this.damagedEditData.id,
      header: "Add New Incident Type",
      incidentFor: this.incidentFor
    };
    this.bsModalRefDiscard = this.modalService.show(IncidentTypeEntryModelComponent, { initialState, class: 'add_incident_type_modal' });
  }

}
