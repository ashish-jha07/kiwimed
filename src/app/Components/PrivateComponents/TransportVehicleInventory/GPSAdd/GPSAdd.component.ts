import { FormGroup, FormBuilder, Validators, FormControl } from '@angular/forms';
import { CategoryService } from '../../../../Services/category.service';
import { InstrumentService } from '../../../../Services/instrument.service';
import { Status } from '../../../../Models/response-model';
import { UserService } from '../../../../Services/user.service';
import { TypeaheadMatch } from 'ngx-bootstrap';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';

import { Router, ActivatedRoute } from '@angular/router';
import { Component, OnInit, ChangeDetectorRef, ViewChild, ElementRef } from '@angular/core';
import { SetService } from '../../../../Services/set.service';
import { MachineService } from '../../../../Services/machine.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { HomeService } from '../../../../Services/home.service';
import { UtilitiesService } from '../../../../Helpers/utilities.service';
import { TimePickComponent } from '../../time-pick/time-pick.component';
import { BsModalService, BsModalRef, ModalDirective } from 'ngx-bootstrap/modal';
import { combineLatest, Subscription } from 'rxjs';
import { DatePipe, formatDate } from '@angular/common';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';
import { CaseCartInventoryService } from '../../../../Services/CaseCartInventory.service';




@Component({
  selector: 'app-GPSAdd-list',
  templateUrl: './GPSAdd.component.html',
  styleUrls: ['./GPSAdd.component.css']
})
export class GPSAddComponent implements OnInit {
  @ViewChild('file') file: ElementRef;
  @ViewChild('datePicker') datePicker: ElementRef;
  GPSaddForm: FormGroup;
  CartTypeList: any;
  categorylist: any;
  TruckNumber: any;
  statuslist: any;
  settypelist: any;

  bsdatepickerConfig;
  UserList: any[] = [];
  CustomerList: any[] = [];
  DepartmentList: any[] = [];
  vandorList: any[] = [];
  Locations: any[] = [];
  selectedUser: any;
  purchaesdByUser: string;
  imgurl: string = 'assets/images/upload-files.png';
  SelectedFiles: any[] = [];
  minmaxLendedDate: Date = new Date();
  ShowLonerDetails: boolean = false;
  DetergentTypeList: any;
  DeconTypeList: any;
  ReceivedBy: any;
  ReceivedById: any;
  minPPMDate: Date;
  madPurchaseDate: Date = new Date();
  eventid: number;
  AssociationError: string = null;
  subscriptionTimePicker: any[] = [];
  bsTimePickedModal: BsModalRef;
  SetId;
  typeid: number;
  event: any;
  SetBarCode;
  UserPermision: any;
  GPSID: any
  AssociationI;
  header: string;
  constructor(private formBuilder: FormBuilder, private categoryservice: CategoryService, private instrumentservice: InstrumentService
    , private userservice: UserService, private alertservice: CommonAlertService, private router: Router, private datepipe: DatePipe,
    private setservice: SetService, private bsmodal: BsModalRef,
    private machineservice: MachineService, private loader: NgxSpinnerService,
    public homeservice: HomeService, private changeDetection: ChangeDetectorRef, private modalService: BsModalService,
    private utilities: UtilitiesService, private cartSaveService: CaseCartInventoryService, private activeRoute: ActivatedRoute,

    private fn: SingltonserviceService
    ) {

  }
  ngOnInit() {
    debugger;
    console.log();
    this.addsetForm();
    this.eventid = 2;
    this.typeid = 2;
    this.GetSpecification();
    const routeparams = this.activeRoute.snapshot.params;
    console.log(routeparams.id);
    this.GetVandor();
    this.GetActiveUsers();
    this.SetId = routeparams.id;
    
    if (this.GPSID != '' && this.GPSID != undefined && this.GPSID != null) {
      this.LoadFormData();
    }
    this.bsdatepickerConfig = Object.assign({}, { containerClass: 'theme-dark-blue', dateInputFormat: 'DD-MM-YYYY hh:mm A' });
  }
  addsetForm(): any {
    this.GPSaddForm = this.formBuilder.group({
      ModalNo: [null, Validators.required],
      AssociationID: [],
      Battery: [null],
      id: [null],
      TruckNumber: [this.TruckNumber],
      Frequency: [null],
      Range: [null],
      voltage: [null],
      chipset: [null,Validators.required],
      OperatingTemp: [null],
      Cost:[],
      Vendor: [null],
      Vendorcatlogno: [null],
      Warranty: [null]
    })
  }
  GetActiveUsers(): any {
    let module = this.SetId != null ? "S" : '';
    let InstrumentId = this.SetId != null ? this.SetId : '';
    this.userservice.getActiveEditUsers(module, InstrumentId).subscribe(resp => {
      if (resp.status == Status.Success) {
        this.UserList = resp.data;
        if (this.selectedUser != null && this.selectedUser != '') {
          this.purchaesdByUser = this.UserList.find(x => x.id == this.selectedUser).name;
        }
      }
    })
  }
  GetVandor(): any {
    this.machineservice.GetVendors().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.vandorList = resp.data;
      }
      else {
        this.vandorList = [];
      }
    })
  }
  GetSpecification(): any {
    this.categoryservice.getCartType().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.CartTypeList = resp.data;
      }
      else {
        this.CartTypeList = [];
      }
    })
  }



  



  OnPurchasedByChange(event) {
    //  let value = this.machineForm.get('PurchasedOn').value;
    if (!this.UserList.includes(event)) {
      this.GPSaddForm.get('Purchasedby').setValue(null);
    }
  }


  Save() {
    if (this.GPSaddForm.valid) {
    if (this.TruckNumber == null || this.TruckNumber == undefined || this.TruckNumber == '') {
      this.alertservice.ShowErrorAlert('Enter Truck Details First');
    }
    let formdata: any = {};
    this.GPSaddForm.value.Purchasedby = this.selectedUser;
    //this.GPSaddForm.setValue('id').value = "";
    formdata.JsonData = JSON.stringify(this.GPSaddForm.value);
    formdata.ReportedBy = 1;


    this.cartSaveService.InsertGPS(formdata).subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {
        this.alertservice.ShowSuccessAlert(resp.message);
        this.GPSaddForm.reset();
        this.Cancel();
        // this.router.navigateByUrl("/private/CaseCartList")
      }
      else {
        this.alertservice.ShowErrorAlert(resp.message);
      }
    });
    //console.log(JSON.stringify(this.GPSaddForm.value))
    //if (this.GPSaddForm.valid) {
    //  let value = this.GPSaddForm.value;
    //  if (value.Cost != 0.00 && value.Enterexpiryvalue != 0 && value.Weightingrams != 0) {
    //    this.loader.show();
    //    value.Purchasedon = value.Purchasedon != null && value.Purchasedon != "" ? this.datepipe.transform(value.Purchasedon, this.homeservice.SystemDateFormats.serverDateFormat) : null;
    //    value.Purchasedby = this.selectedUser;
    //    value.ImageName = this.imgurl;
    //    value.ReceivedBy = this.ReceivedById;
    //    if (this.ShowLonerDetails == true) {
    //      value.LoanOn = value.LoanOn != null && value.LoanOn != "" ? this.datepipe.transform(value.LoanOn, this.homeservice.SystemDateFormats.serverDateFormat) : null;
    //      value.ReturnDate = value.ReturnDate != null && value.ReturnDate != "" ? this.datepipe.transform(value.ReturnDate, this.homeservice.SystemDateFormats.serverDateFormat) : null;
    //    }
    //    let formdata = new FormData();
    //    if (this.SelectedFiles.length > 0) {
    //      for (var i = 0; i < this.SelectedFiles.length; i++) {
    //        formdata.append("file", this.SelectedFiles[i], this.SelectedFiles[i].name)
    //      }
    //    }
    //    for (var key in value) {
    //      if (value[key] == null) {
    //        continue;
    //      }
    //      formdata.append(key, value[key]);
    //    }
    //    this.setservice.savesets(formdata).subscribe(resp => {
    //      this.loader.hide();
    //      if (resp.status == Status.Success) {
    //        this.alertservice.ShowSuccessAlert(resp.message);
    //        this.GPSaddForm.reset();
    //        this.router.navigateByUrl("/private/viewinstrument/" + resp.data)
    //      }
    //      else {
    //        this.alertservice.ShowErrorAlert(resp.message);
    //      }
    //    });
    //  }
    }
    else {
      let obj = this.GPSaddForm.controls;
      Object.keys(obj).map(
        function (e) {
          return obj[e]
        }
      ).forEach((ele) => {
        ele.markAsTouched();
      })
    }
  }
  OnFileSelect() {
    var files: FileList = this.file.nativeElement.files;
    if (files != null && files.length > 0) {
      for (var i = 0; i < files.length; i++) {
        if (files[i].type == 'image/png' || files[i].type == 'image/jpg' || files[i].type == 'image/gif' || files[i].type == 'image/jpeg') {
          this.SelectedFiles.push(files[i]);
        }
        else {
          this.file.nativeElement.files[i] = null
        }
      }
    }
    if (this.SelectedFiles.length > 0) {
      this.SelectedFiles.forEach((ele: any) => {
        var reader = new FileReader();
        reader.onloadend = () => {
          ele.imgUrl = reader.result.toString();
        }
        reader.readAsDataURL(ele);
      })
    }
  }
  removeFile(file) {
    console.log(file);
    this.SelectedFiles.splice(this.SelectedFiles.indexOf(file), 1);
    console.log(this.SelectedFiles.length);
  }


  onSelect(event: TypeaheadMatch) {
    this.selectedUser = event.item.id;
  }

  OnAssociationChange() {
    let value = this.GPSaddForm.get('AssociationId').value;
    if (this.GPSaddForm.get('AssociationId').valid && value != null && value != '') {
      this.homeservice.checkAssociationId(value, '').subscribe(resp => {
        if (resp.status == Status.Warning) {
          if (resp.data == true) {
            this.AssociationError = resp.message;
          }
        }
      })
    }
  }

  LoadFormData() {
    this.cartSaveService.GetGPSRecordById(this.TruckNumber).subscribe(resp => {
     
      if (resp.status == Status.Success) {

        debugger;
        
       
        this.GPSaddForm.get('AssociationID').setValue(resp.data.assoicationId);
       
        this.GPSaddForm.get('ModalNo').setValue(resp.data.modelNo);

        this.GPSaddForm.get('id').setValue(resp.data.id);


        this.GPSaddForm.get('Vendor').setValue(resp.data.vendorName);
        this.GPSaddForm.get('Vendorcatlogno').setValue(resp.data.catalogNo);
        this.GPSaddForm.get('Battery').setValue(resp.data.battery);
        this.GPSaddForm.get('Frequency').setValue(resp.data.frequency);
        this.GPSaddForm.get('Cost').setValue(resp.data.cost);
        this.GPSaddForm.get('Range').setValue(resp.data.range);
        this.GPSaddForm.get('voltage').setValue(resp.data.voltage);
        this.GPSaddForm.get('chipset').setValue(resp.data.gPSChipSet);
        this.GPSaddForm.get('OperatingTemp').setValue(resp.data.operatingTemp);
       
        this.GPSaddForm.get('Warranty').setValue(resp.data.warrantyDays);
        this.SetBarCode = resp.data.barCode;
        debugger;
        var jsondata = JSON.stringify(this.GPSaddForm.value);
       


      }
    })
  }

  Cancel() {
    this.bsmodal.hide();
  }

}
