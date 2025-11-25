import { Component, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { PatientAssociationService } from '../../../../Services/patientassociation.service';
import { Status } from '../../../../Models/response-model';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { BsModalRef } from 'ngx-bootstrap';
import { NgxSpinnerService } from 'ngx-spinner';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';
import { HomeService } from '../../../../Services/home.service';

@Component({
  selector: 'app-alllocation-entry-model',
  templateUrl: './all-location-entry-model.component.html',
  styleUrls: ['./all-location-entry-model.component.css']
})
export class AllLocationEntryModelComponent implements OnInit {
  header:string;
  id: number;
  alllocationForm: FormGroup;
  UserPermision: any;
  locationTypesList: any[] = [];
  isEditMode: boolean = false;
  barCode: string = '';
  locationTypeName: string = '';
  printername: string;
  constructor(private fb: FormBuilder,
    private patientService: PatientAssociationService,
    private homeService: HomeService,
     private alert: CommonAlertService,
      private bsmodal: BsModalRef,
       private loader: NgxSpinnerService,
       private fn: SingltonserviceService) {
    this.UserPermision = fn.GetObjectByName('Location_Configuration');

    this.alllocationForm = this.fb.group({
      Name: [null, Validators.required],
      LocationType: [null, Validators.required],
      Description :[null],
      IsActive: [true],
      BarCode: [null]
    })
   }

  ngOnInit() {
    this.getLocationTypes();
    if (this.id != null && this.id != undefined) {
      this.isEditMode = true;
      this.GetLocationById();
    }
  }

  getLocationTypes(): any {
    this.patientService.getLocationTypes().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.locationTypesList = resp.data;
      }
      else {
        this.locationTypesList = [];
        this.alert.ShowErrorAlert(resp.message);
      }
    })
  }

  save(){
    if(this.alllocationForm.valid){
        this.loader.show();
      let value = this.alllocationForm.value;
      value.Id = this.id;
      
      this.patientService.SaveAndUpdateAllLocation(value).subscribe(resp=>{
        this.loader.hide();
        this.bsmodal.hide();

        if(resp.status== Status.Success){

        this.alert.ShowSuccessAlert(resp.message);

        }
        else{
          this.alert.ShowSuccessAlert(resp.message);

        }

      })
    }
    else{
      // Object.values(this.alllocationForm.controls).forEach((ele) => {
      //   ele.markAsTouched();
      // })
      let obj = this.alllocationForm.controls;
      Object.keys(obj).map(
        function(e){
          return obj[e]
        }
      ).forEach((ele)=>{
        ele.markAsTouched();
      })
    }
  }

  GetLocationById(): any {
    this.patientService.getAllLocationsByIdOrBarCode(this.id,"").subscribe(resp=>{
      if(resp.status== Status.Success){
        debugger;
        this.alllocationForm.get('Name').setValue(resp.data.name);
        this.alllocationForm.get('Description').setValue(resp.data.description);
        this.alllocationForm.get('IsActive').setValue(resp.data.isActive);
        this.alllocationForm.get('LocationType').setValue(resp.data.locationTypeId);
        this.alllocationForm.get('BarCode').setValue(resp.data.barCode);
        this.barCode = resp.data.barCode;
        this.locationTypeName = resp.data.locationTypeName;
      }
    })
  }

  Cancel(){
    this.bsmodal.hide();
  }

  GetPrinterName(): any {
    this.homeService.getPrinterName(3, '').subscribe(resp => {
      if (resp.status == Status.Success) {
        this.printername = resp.data;
      }
    })
  }
}
