
import { FormGroup, FormBuilder, Validators, FormControl } from '@angular/forms';
import { CategoryService } from '../../../../Services/category.service';
import { InstrumentService } from '../../../../Services/instrument.service';
import { Status } from '../../../../Models/response-model';
import { UserService } from '../../../../Services/user.service';
import { TypeaheadMatch } from 'ngx-bootstrap';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { BsModalService, BsModalRef } from 'ngx-bootstrap';
import { Router, ActivatedRoute } from '@angular/router';
import { ImageType } from '../../../../Models/ImageType';
import { Component, OnInit, ChangeDetectorRef, ViewChild, ElementRef } from '@angular/core';
import { SetService } from '../../../../Services/set.service';
import { MachineService } from '../../../../Services/machine.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { HomeService } from '../../../../Services/home.service';
import { UtilitiesService } from '../../../../Helpers/utilities.service';
import { TimePickComponent } from '../../time-pick/time-pick.component';

import { combineLatest, Subscription } from 'rxjs';
import { DatePipe, formatDate } from '@angular/common';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';
import { CaseCartInventoryService } from '../../../../Services/CaseCartInventory.service';
import { VehicleInventoryService } from '../../../../Services/VehicleInventory.service';
import { GPSAddComponent } from '../GPSAdd/GPSAdd.component';
import { DomSanitizer } from '@angular/platform-browser';
import { Observable} from 'rxjs';
@Component({
  selector: 'app-Vehicle-add',
  templateUrl: './Vehicle-add.component.html',
  styleUrls: ['./Vehicle-add.component.css']
})
export class VechileAddComponent implements OnInit {
  @ViewChild('file') file: ElementRef;
  @ViewChild('datePicker') datePicker: ElementRef;
  setaddForm: FormGroup;
  CartTypeList: any;
  categorylist: any;
  statuslist: any;
  settypelist: any;
  bsdatepickerConfig;
  UserList: any[] = [];
  CustomerList: any[] = [];
  DepartmentList: any[] = [];
  vandorList: any[] = [];
  Locations: any[] = [];
  selectedUser: any;
  PurchasedOn: Date;
  purchaesdByUser: string;
  imgurl: string = 'assets/images/upload-files.png';
  imgName: string;
  SelectedFiles: any[] = [];
  minmaxLendedDate: Date = new Date();
  ShowLonerDetails: boolean = false;
  DetergentTypeList: any;
  DeconTypeList: any;
  setlist: any[];
  ReceivedBy: any;
  pageno: number = 1;
  ReceivedById: any;
  minPPMDate: Date;
  madPurchaseDate: Date = new Date();
  eventid: number;
  GpsData: any[] = [];
  AssociationError: string = null;
  subscriptionTimePicker: any[] = [];
  bsTimePickedModal: BsModalRef;
  SetId;
  typeid: number;
  event: any;
  SetBarCode;
  NewGPS: boolean = true;
  UserPermision: any;
  bsModalRefDiscard: BsModalRef;
  subscription: Subscription;
  alllocationsubscription: Subscription[] = [];
  Files: any = [];

  constructor(private formBuilder: FormBuilder, private categoryservice: CategoryService, private instrumentservice: InstrumentService
    , private userservice: UserService, private alertservice: CommonAlertService, private router: Router, private datepipe: DatePipe,
    private setservice: SetService,
    private machineservice: MachineService, private loader: NgxSpinnerService,
    private homeservice: HomeService, private changeDetection: ChangeDetectorRef, private modalService: BsModalService,
    public homeService: HomeService, private utilities: UtilitiesService,
    private cartSaveService: CaseCartInventoryService, private activeRoute: ActivatedRoute,
    public domSanitizer: DomSanitizer,
    private fn: SingltonserviceService) {
    this.UserPermision = fn.GetObjectByName('Sets');
    this.addsetForm();
  }
  ngOnInit() {
    this.subscription = this.fn.GetItemClickedImage().subscribe(imageData => {
      this.Files = [];
      this.Files.push(imageData.image);
      this.imgurl = imageData.image.imgUrl;
    });

    this.eventid = 2;
    this.typeid = 2;
    this.GetSpecification();
    const routeparams = this.activeRoute.snapshot.params;
    console.log(routeparams.id);
    this.GetVandor();
    this.GetActiveUsers();
    this.SetId = routeparams.id;
    if (this.SetId != '' && this.SetId != undefined && this.SetId != null) {

      this.LoadFormData();
    }
    this.bsdatepickerConfig = Object.assign({}, { containerClass: 'theme-dark-blue', dateInputFormat: 'DD-MM-YYYY hh:mm A' });
  }
  addsetForm(): any {
    this.setaddForm = this.formBuilder.group({
      RegNumber: [null, Validators.required],
      AssociationId: [],
      VehicleModalNo: [null, Validators.required],
      id: [null],
      VehicleType: [null, Validators.required],
      SerialNo: [null],
      VehicelCapacity: [null],
      Vendor: [null],
      Vendorcatlogno: [null],
      Purchasedby: [null],
      Purchasedon: [null],
      Cost: [null]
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



  onValueChange() {
    if (this.setaddForm.get('Purchasedon').valid && this.setaddForm.get('Purchasedon').value != null && this.setaddForm.get('Purchasedon').value != "") {
      const _combine = combineLatest(
        this.modalService.onHide
      ).subscribe(() => this.changeDetection.markForCheck());
      this.subscriptionTimePicker.push(
        this.modalService.onHide.subscribe(() => {
          let dateValue: Date = this.setaddForm.get('Purchasedon').value;
          var hrs = this.homeService.CurrentTime.hrs;
          var min = this.homeService.CurrentTime.min;

          dateValue.setHours(hrs);
          dateValue.setMinutes(min);
          this.setaddForm.get('Purchasedon').setValue(dateValue);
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



  OnPurchasedByChange(event) {
    //  let value = this.machineForm.get('PurchasedOn').value;
    if (!this.UserList.includes(event)) {
      this.setaddForm.get('Purchasedby').setValue(null);
    }
  }


  Save() {
    if (this.setaddForm.valid) {
      let formdata = new FormData();
      if (this.Files.length > 0) {
        for (var i = 0; i < this.Files.length; i++) {
          formdata.append("file", this.Files[i], this.Files[i].name)
        }
      }
      this.setaddForm.value.Purchasedby = this.selectedUser;
      //this.setaddForm.setValue('id').value = "";
      formdata.append("JsonData", JSON.stringify(this.setaddForm.value));
      formdata.append("ReportedBy", "1");
      formdata.append("ImageName", this.imgName);
      this.cartSaveService.InsertVehicleInventroy(formdata).subscribe(resp => {
        this.loader.hide();
        if (resp.status == Status.Success) {
          this.alertservice.ShowSuccessAlert(resp.message);
          this.setaddForm.reset();
          this.router.navigateByUrl("/private/VehicleList")
        }
        else {
          this.alertservice.ShowErrorAlert(resp.message);
        }
      });
      //console.log(JSON.stringify(this.setaddForm.value))
      //if (this.setaddForm.valid) {
      //  let value = this.setaddForm.value;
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
      //        this.setaddForm.reset();
      //        this.router.navigateByUrl("/private/viewinstrument/" + resp.data)
      //      }
      //      else {
      //        this.alertservice.ShowErrorAlert(resp.message);
      //      }
      //    });
      //  }
    }
    else {
      // Object.values(this.setaddForm.controls).forEach((ele) => {
      //   ele.markAsTouched();
      // })
      let obj = this.setaddForm.controls;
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
  OnSetTypeChange() {
    if (this.setaddForm.get('SetType').valid) {
      let value = this.setaddForm.get('SetType').value;
      if (value == '2') {
        this.setaddForm.get('LoanFrom').setValidators(Validators.required);
        this.setaddForm.get('LoanOn').setValidators(Validators.required);
        this.ShowLonerDetails = true;
      }
      else {
        this.setaddForm.get('LoanFrom').setValidators(null);
        this.setaddForm.get('LoanOn').setValidators(null);
        this.ShowLonerDetails = false;
      }
      this.setaddForm.get('LoanFrom').updateValueAndValidity();
      this.setaddForm.get('LoanOn').updateValueAndValidity();
    }
  }

  onSelect(event: TypeaheadMatch) {
    this.selectedUser = event.item.id;
  }

  OnAssociationChange() {
    let value = this.setaddForm.get('AssociationId').value;
    if (this.setaddForm.get('AssociationId').valid && value != null && value != '') {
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
    this.cartSaveService.GetVehicleRecordById(this.SetId).subscribe(resp => {
      if (resp.status == Status.Success) {
        debugger;
        this.setaddForm.get('AssociationId').setValue(resp.data.vehicleAssociationId);
        this.setaddForm.get('SerialNo').setValue(resp.data.serialNo);
        this.setaddForm.get('VehicleModalNo').setValue(resp.data.vehicleModel);
        this.setaddForm.get('VehicleType').setValue(resp.data.vehicleType);
        this.setaddForm.get('RegNumber').setValue(resp.data.vehicleRegistrationNo);
        this.setaddForm.get('VehicelCapacity').setValue(resp.data.capacity);
        this.setaddForm.get('id').setValue(resp.data.id);
        this.setaddForm.get('Vendor').setValue(resp.data.vendorName);
        this.setaddForm.get('Vendorcatlogno').setValue(resp.data.vendorCatalogNo);
        this.setaddForm.get('Purchasedby').setValue(resp.data.purchasedByName);
        if (resp.data.purchaseOn) {
          this.setaddForm.get('Purchasedon').setValue((resp.data.purchaseOn !== null && resp.data.purchaseOn != "") ? new Date(resp.data.purchaseOn) : null);
        }
        this.setaddForm.get('Cost').setValue(resp.data.cost);
        // this.setaddForm.get('Warranty').setValue(resp.data.warranty);
        this.SetBarCode = resp.data.barCode;
        this.getGPS();
        this.PurchasedOn = resp.data.purchasedOn;
        // this.UpdateGPS('')
        this.imgName = resp.data.imageName;
        this.loadImage();


      }
    })
  }

  getGPS() {
    this.cartSaveService.GetGPSRecordById(this.SetBarCode).subscribe(resp => {
      if (resp.status == Status.Success) {
        this.GpsData = resp.data
        if (this.GpsData != null)
          this.NewGPS = false;
        else
          this.NewGPS = true;

      }
    })
  }

  AddGPS() {
    const _combine = combineLatest(
      this.modalService.onHide
    ).subscribe(() => this.changeDetection.markForCheck());

    this.alllocationsubscription.push(
      this.modalService.onHide.subscribe(() => {
        this.getGPS();
      })
    );
    const initialState = {
      // id: this.damagedEditData.id,
      header: "Add GPS Details",
      TruckNumber: this.SetBarCode
    };
    this.bsModalRefDiscard = this.modalService.show(GPSAddComponent, { initialState, class: 'add_incident_type_modal modal-lg' });
  }


  updateGPS(id) {
    const _combine = combineLatest(
      this.modalService.onHide

    ).subscribe(() => this.changeDetection.markForCheck());


    this.alllocationsubscription.push(
      this.modalService.onHide.subscribe(() => {
        this.getGPS();
      })
    );
    const initialState = {
      // id: this.damagedEditData.id,
      header: "Edit GPS Details",
      TruckNumber: this.SetBarCode,
      GPSID: id
    };
    this.bsModalRefDiscard = this.modalService.show(GPSAddComponent, { initialState, class: 'add_incident_type_modal modal-lg' });


  }
  loadImage(): any {
    if (this.imgName) {
      this.homeService.GetImageUrl(ImageType.TruckInventory, this.imgName).subscribe(resp => {
        if (resp.status == Status.Success) {
          this.imgurl = resp.data;
        }
      })
    }
  }

  canDeactivate(): Observable<boolean> | boolean {
    if (this.setaddForm.dirty) {
      return this.alertservice.PageLeaveConfirmation();
    }
    return true;
  }
}
