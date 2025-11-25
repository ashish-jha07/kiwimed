import { Component, ViewChild,ElementRef,ChangeDetectorRef,OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validator, Validators } from '@angular/forms';
import { InstrumentService } from '../../../../Services/instrument.service';
import { Status } from '../../../../Models/response-model';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { BsModalRef } from 'ngx-bootstrap';
import { NgxSpinnerService } from 'ngx-spinner';
import { HomeService } from '../../../../Services/home.service';
import { ActivatedRoute, Router } from '@angular/router';
import { MachineService } from '../../../../Services/machine.service';
import { stat } from 'fs';
import { noComponentFactoryError } from '@angular/core/src/linker/component_factory_resolver';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';
import { DatePipe, formatDate } from '@angular/common';
import { UserService } from '../../../../Services/user.service';

import { TimePickComponent } from '../../time-pick/time-pick.component';
import { BsModalService, ModalDirective } from 'ngx-bootstrap/modal';
import { combineLatest, Subscription } from 'rxjs';
import { TypeaheadMatch } from 'ngx-bootstrap';

declare var $: any;
@Component({
  selector: 'app-instrument-individua-edit',
  templateUrl: './instrument-individua-edit.component.html',
  styleUrls: ['./instrument-individua-edit.component.css']
})
export class InstrumentIndividuaEditComponent implements OnInit {
  @ViewChild('datePicker') datePicker: ElementRef;
  InstrumentId: string;
  BarCode: string;
  Weight: string;
  Dimension: string;
  Cost: string;
  PurchasedOn: string;
  PurchasedBy: string;
  VendorCatLog: string;
  VendorName: string;
  IndividualEditForm: FormGroup;
  instrumentIndividualHistoryList: any[] = []
  Id: any;
  statuslist: any[] = [];
  CurrentStatus: number;
  StatusChanged: boolean = false;
  temperature: string;
  printername: string;
  eventid: number = 1;
  errormsg: string = null;
  UserPermision: any;
  Locations: any[] = [];
  InstrumentType: string;
  Associated:string;
  showdeleteconfirmmessage:string;
  isReadOnlyView : boolean;
  vendorsList: any;
  subscriptionTimePicker: any[] = [];
  bsTimePickedModal: BsModalRef;
  UserList: any[] = [];
  selectedUser: any;
  purchaesdByUser: string;
  id: any;
  ExpiryValue:string;
  ExpiryType:string;
  Instrumentid:any;
  SetBarCode:any;
  SetName:any;
  UserPermisionButton:any;
  constructor(private route: ActivatedRoute, 
    private formBuilder: FormBuilder,
     private bsref: BsModalRef, private router: Router, 
     private instrumentservice: InstrumentService, 
     private alert: CommonAlertService, 
     private bsmodalRef: BsModalRef, 
     private loader: NgxSpinnerService, 
     public homeService: HomeService,
     private fn: SingltonserviceService,private machineService: MachineService,
     private modalService: BsModalService,private changeDetection: ChangeDetectorRef,private datepipe: DatePipe,
     private userservice: UserService) {

      // this.UserPermision=fn.GetObjectByName('Instruments');
      this.UserPermisionButton=fn.GetObjectByMenuName('Instruments');
    this.LoadForm();
  }

  ngOnInit() {
    this.eventid = 2;

    this.getIndividualData();
    this.GetStatus();
    this.GetIndividualHistory();
    this.GetLocations();
    this.GetVendors();
    this.IndividualEditForm.disable();
    this.GetActiveUsers();
  }
  OnPurchasedByChange(event) {
     let value = this.IndividualEditForm.get('PurchasedOn').value;
    if (!this.UserList.includes(event)) {
      this.IndividualEditForm.get('Purchasedby').setValue(null);
    }
  }
  GetIndividualHistory(): any {
    this.instrumentservice.GetIndividualInstrumentHistory(this.InstrumentId, this.Id).subscribe(resp => {
      if (resp.status == Status.Success) {
        this.instrumentIndividualHistoryList = resp.data;
      }
      else {
        this.instrumentIndividualHistoryList = [];
      }
    })
  }
  selected() {
    this.IndividualEditForm.get('ExpiryValue').setValue("INDEFINITE SHELF LIFE UNTIL DAMAGED OR OPENED OR WET");
    this.eventid = 2;
    this.IndividualEditForm.get('ExpiryValue').setValidators(null);
    this.IndividualEditForm.get('ExpiryValue').updateValueAndValidity();
  }
  unselected() {
    this.eventid = 1;

    this.IndividualEditForm.get('ExpiryValue').setValue("");
    this.IndividualEditForm.get('ExpiryValue').setValidators(null);
    this.IndividualEditForm.get('ExpiryValue').updateValueAndValidity();
  }
  getIndividualData(): any {
    this.instrumentservice.getInstrumentIndividualById(this.InstrumentId, this.Id).subscribe(resp => {
      if (resp.status == Status.Success) {
        this.VendorName = resp.data.vendorName
        this.VendorCatLog = resp.data.vendorCatalogNo
        this.PurchasedOn = resp.data.purchasedOn
        this.PurchasedBy = resp.data.purchasedByName
        this.Cost = resp.data.cost;
        this.Dimension = resp.data.dimension;
        this.Weight = resp.data.weight;
        this.IndividualEditForm.get('StatusId').setValue(resp.data.statusId)
        this.IndividualEditForm.get('Expiry').setValue(resp.data.expiryType.toString())
        this.IndividualEditForm.get('ExpiryValue').setValue(resp.data.expiryValue);
        this.IndividualEditForm.get('Location').setValue(resp.data.locationId);
        this.IndividualEditForm.get('RackNo').setValue(resp.data.rackNo);
        this.IndividualEditForm.get('ShelfNo').setValue(resp.data.shelfNo);
        this.IndividualEditForm.get('Vendor').setValue(resp.data.vendorName);
        //this.IndividualEditForm.get('Purchasedon').setValue(resp.data.purchasedOn);
        this.IndividualEditForm.get('Vendorcatlogno').setValue(resp.data.vendorCatalogNo);
        this.IndividualEditForm.get('Purchasedby').setValue(resp.data.purchasedByName);
        this.IndividualEditForm.get('Cost').setValue(resp.data.cost);
        this.IndividualEditForm.get('Dimensions').setValue(resp.data.dimension);
        this.IndividualEditForm.get('Weight').setValue(resp.data.weight);
        this.ExpiryValue=resp.data.expiryValue;
        this.IndividualEditForm.get('Purchasedon').setValue(resp.data.purchasedOn != null && resp.data.purchasedOn != '' ? new Date(resp.data.purchasedOn) : null);
        debugger
        this.selectedUser = resp.data.purchasedBy;
        this.Instrumentid=resp.data.instrumentId
        if(resp.data.typeId==2){
          this.InstrumentType="Supplementary Instrument";
        }
        else{
          this.InstrumentType="Set Instrument";
        }
        
        this.SetBarCode=resp.data.setBarCode;
        this.SetName=resp.data.setName;
        this.Associated=resp.data.associationId;
        this.eventid = resp.data.expiryType;
        this.IndividualEditForm.get('KeyDot').setValue(resp.data.keyDot);
        this.CurrentStatus = resp.data.statusId;
        this.temperature = resp.data.temperature;
        this.homeService.getPrinterName(3, this.temperature).subscribe(resp => {
          if (resp.status == Status.Success) {
            this.printername = resp.data;
          }
        })
      }
    })
  }

  onSelect(event: TypeaheadMatch) {
    this.selectedUser = event.item.id;
  }

  GetVendors(): any {
    this.machineService.GetVendors().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.vendorsList = resp.data;
      }
      else {
        this.vendorsList = [];
      }
    })
  }
  GetActiveUsers(): any {
    let module = this.id != null ? "IP" : '';
    let InstrumentId = this.id != null ? this.id : '';
    this.userservice.getActiveEditUsers(module, InstrumentId).subscribe(resp => {
      if (resp.status == Status.Success){
        this.UserList=resp.data;
        if (this.selectedUser != null && this.selectedUser != '') {
          this.purchaesdByUser = this.UserList.find(x => x.id == this.selectedUser).name;
        }
      }
    })
  }

  LoadForm(): any {
    this.IndividualEditForm = this.formBuilder.group({

      StatusId: [1],
      Expiry: [null],
      ExpiryValue: [null],
      KeyDot: [''],
      StatusReason: [''],
      Location: [null],
      RackNo: [null],
      ShelfNo: [null],
      Vendor: [null, Validators.required],
      Purchasedon: [null, Validators.required],
      Vendorcatlogno: [null],
      Purchasedby: [null, Validators.required],
      Cost: [null],
      Dimensions:[''],
      Weight:['']
    })
  }

  onValueChange() {
    debugger;
    if (this.IndividualEditForm.get('Purchasedon').valid && this.IndividualEditForm.get('Purchasedon').value != null && this.IndividualEditForm.get('Purchasedon').value != "") {
      const _combine = combineLatest(
        this.modalService.onHide

      ).subscribe(() => this.changeDetection.markForCheck());
      this.subscriptionTimePicker.push(
        this.modalService.onHide.subscribe(() => {
          debugger;
          let dateValue: Date = this.IndividualEditForm.get('Purchasedon').value;
          var hrs = this.homeService.CurrentTime.hrs;
          var min = this.homeService.CurrentTime.min;
          dateValue.setHours(hrs);
          dateValue.setMinutes(min);
          this.IndividualEditForm.get('Purchasedon').setValue(dateValue);
          this.datePicker.nativeElement.value = this.datepipe.transform(dateValue, 'dd-MM-yyyy hh:mm aa');
        })
      );

      this.bsTimePickedModal = this.modalService.show(TimePickComponent
        , {
          class: 'time_picker_model', backdrop: true,
          ignoreBackdropClick: true, keyboard: false
        });
    }
  }


  EditMode() {
    this.isReadOnlyView = true;
    this.IndividualEditForm.enable();

    this.IndividualEditForm.get('Expiry').disable();
    this.IndividualEditForm.get('ExpiryValue').disable();
    this.IndividualEditForm.get('StatusId').disable();
    this.IndividualEditForm.get('Vendor').disable();
    this.IndividualEditForm.get('Vendorcatlogno').disable();
    this.IndividualEditForm.get('Purchasedby').disable();
    this.IndividualEditForm.get('Purchasedon').disable();


  }


  OnStatusChange() {
    debugger;
    let status = this.IndividualEditForm.get('StatusId').value;

    if (status != this.CurrentStatus) {
      this.StatusChanged = true;
      this.IndividualEditForm.get('StatusReason').setValidators(Validators.required);
      this.IndividualEditForm.get('StatusReason').updateValueAndValidity();

    }
    else {
      this.StatusChanged = false;
      this.IndividualEditForm.get('StatusReason').setValidators(null);
      this.IndividualEditForm.get('StatusReason').updateValueAndValidity();


    }

    debugger;
    if (status == "2" || status == "5")
      $('#StatuschangeConfirm').modal('show');
  }
  Status() {
    let status = this.IndividualEditForm.get('StatusId').value;
    debugger;
    this.bsref.hide();
    $('#StatuschangeConfirm').modal('hide');

    if (status == "2") {
      this.router.navigateByUrl("/private/damagedEntry?BarCode=" + this.BarCode);


    }
    if (status == "5") {
      this.router.navigateByUrl("/private/missingEntry?BarCode=" + this.BarCode);


    }
  }
  Modeldismiss()
  {
    $('#StatuschangeConfirm').modal('hide');
    $("#StatuschangeConfirm").css("display", "none");

  }
  Save() {
    debugger;
    this.IndividualEditForm.get('StatusId').enable();
    if (this.IndividualEditForm.valid) {
      if (this.errormsg == null || this.errormsg == undefined || this.errormsg == "") {
        this.IndividualEditForm.get('Vendor').enable();
        this.IndividualEditForm.get('Vendorcatlogno').enable();
        this.IndividualEditForm.get('Purchasedby').enable();
        this.IndividualEditForm.get('Purchasedon').enable();
        let value = this.IndividualEditForm.value;
        if (value.ExpiryValue != 0) {
          this.loader.show();

          value.Id = this.Id;
          value.InstrumentId = this.InstrumentId;
          value.StatusId=this.CurrentStatus;
          value.PurchaseByManualUser=value.Purchasedby;    
          let userId = this.UserList.find(x => x.name == value.PurchaseByManualUser);
          if(!userId){
          this.selectedUser=0;
          }
    
          value.Purchasedby = this.selectedUser;
          value.InstrumentId = this.InstrumentId;
          value.Id = this.Id;
          let formData=new FormData();
          value.Purchasedon = value.Purchasedon != null && value.Purchasedon != "" ? this.datepipe.transform(value.Purchasedon, this.homeService.SystemDateFormats.serverDateFormat) : null;
          for (var key in value) {
                
            if (value[key] == null) {
              continue;
            }
            formData.append(key, value[key]);
          }
         




          this.instrumentservice.EditInstrumentIndividual(value).subscribe(resp => {
            if (resp.status == Status.Success) {
              this.loader.hide();
              this.alert.ShowSuccessAlert(resp.message);
              this.bsmodalRef.hide();
              //this.router.navigateByUrl("/private/instruments");
            }
            else
             {
              this.bsmodalRef.hide();
              this.alert.ShowErrorAlert(resp.message);
            }

          })
        }
      }
    }

    else {
      // Object.values(this.IndividualEditForm.controls).forEach((ele)=>{
      //   ele.markAsTouched();
      // })
      let obj = this.IndividualEditForm.controls;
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
    this.IndividualEditForm.reset();
    this.bsmodalRef.hide();
  }
  no()
  {
        $('#StatuschangeConfirm').modal('hide');

  }

  GetStatus(): any {
    this.instrumentservice.GetInstrumentsStatus().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.statuslist = resp.data;
      }
      else {
        this.statuslist = [];

      }
    })

  }

  GetLocations(): any {
    this.homeService.getAllLocationsForDropDown().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.Locations = resp.data;
      }
      else {
        this.Locations = [];
      }
    })
  }

  OnKeyDotChange() {

    let value = this.IndividualEditForm.get('KeyDot').value;

    if (this.IndividualEditForm.get('KeyDot').valid && value != null && value != '') {
      this.homeService.checkKeyDot(value, this.InstrumentId, this.Id).subscribe(resp => {
        console.log(resp);
        if (resp.status == Status.Warning) {
          if (resp.data == true) {
            this.errormsg = resp.message;
          }
          //this.RFIDError = resp.message;
        }
        else if (resp.status == Status.Success) {
          this.errormsg = '';
        }
      })
    }
  }

  Delete() {
    
    // this.IndividualEditForm.reset();
    // this.bsmodalRef.hide();
    $('#instrumentIndividualDeleteConfirm').modal('show');
    
  }

  deleteIndividualInstrument() {
    this.loader.show();
    
    this.instrumentservice.deleteIndvidualInstrument(this.BarCode).subscribe(resp => {
      if (resp.status == Status.Success) {
        this.showdeleteconfirmmessage=resp.message;
        this.Cancel();
        //this.router.navigateByUrl("/private/instruments/");
        //this.alert.ShowSuccessAlert(resp.message);
      }
      else {
        this.showdeleteconfirmmessage=resp.message;
        //this.alert.ShowErrorAlert(resp.message);
      }
      $('#instrumentIndividualDeleteConfirm').modal('hide');
      this.loader.hide();
    })
  }
  viewSet(setid) { 
      this.router.navigateByUrl("/private/viewinstrument/" + setid);
    }
}
