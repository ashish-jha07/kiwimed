
import { FormGroup, FormBuilder, Validators, FormControl } from '@angular/forms';
import { CategoryService } from '../../../../Services/category.service';
import { InstrumentService } from '../../../../Services/instrument.service';
import { Status } from '../../../../Models/response-model';
import { UserService } from '../../../../Services/user.service';
import { TypeaheadMatch } from 'ngx-bootstrap';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { ImageType } from '../../../../Models/ImageType';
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
import { DomSanitizer } from '@angular/platform-browser';
import { Observable} from 'rxjs';
@Component({
  selector: 'app-CaseCart-add',
  templateUrl: './CaseCart-add.component.html',
  styleUrls: ['./CaseCart-add.component.css']
})
export class CaseCartAddComponent implements OnInit {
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
  subscription: Subscription;
  Files: any = [];
  printername: string;
  temperature: any;

  constructor(private formBuilder: FormBuilder, private categoryservice: CategoryService, private instrumentservice: InstrumentService
    , private userservice: UserService, private alertservice: CommonAlertService, private router: Router, private datepipe: DatePipe,
    private setservice: SetService,
    private machineservice: MachineService, private loader: NgxSpinnerService,
    private homeservice: HomeService, private changeDetection: ChangeDetectorRef, private modalService: BsModalService,
    public homeService: HomeService, private utilities: UtilitiesService, private cartSaveService: CaseCartInventoryService, private activeRoute: ActivatedRoute,
    private fn: SingltonserviceService, public domSanitizer: DomSanitizer) {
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
      SetType: [null, Validators.required],
      AssociationId: [null],
      SerialNo: [null],
      id: [null],
      LDimension: [null],
      BDimension: [null],
      HDimension: [null],
      ShelfNo: [null, Validators.required],
      Modal: [null],
      LOverallDimension: [null],
      BOverallDimension: [null],
      HOverallDimension: [null],
      Name: [null, Validators.required],
      Description: [null],
      Vendor: [null],
      Vendorcatlogno: [null],
      Purchasedby: [null],
      Purchasedon: [null],
      Cost: [null],
      Warranty: [null],
      IsStorageTrolley: [null]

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
          debugger;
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
    if (!this.UserList.includes(event)) {
      this.setaddForm.get('Purchasedby').setValue(null);
    }
  }

  canDeactivate(): Observable<boolean> | boolean {
    if (this.setaddForm.dirty) {
      return this.alertservice.PageLeaveConfirmation();
    }
    return true;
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
      formdata.append("JsonData", JSON.stringify(this.setaddForm.value));
      formdata.append("ReportedBy", "1");
      formdata.append("ImageName", this.imgName);
      this.cartSaveService.InsertCartInventroy(formdata).subscribe(resp => {
        this.loader.hide();
        if (resp.status == Status.Success) {
          this.alertservice.ShowSuccessAlert(resp.message);
          this.setaddForm.reset();
          this.router.navigateByUrl("/private/CaseCartList")
        }
        else {
          this.alertservice.ShowErrorAlert(resp.message);
        }
      });
    }
    else {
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
    this.cartSaveService.GetCartRecordById(this.SetId).subscribe(resp => {
      if (resp.status == Status.Success) {
        this.setaddForm.get('AssociationId').setValue(resp.data.associationId);
        this.setaddForm.get('SetType').setValue(resp.data.cartTypeId);
        this.setaddForm.get('SerialNo').setValue(resp.data.serialNumber);
        this.setaddForm.get('Modal').setValue(resp.data.modal);
        this.setaddForm.get('Name').setValue(resp.data.cartName);
        this.setaddForm.get('Description').setValue(resp.data.description);
        this.setaddForm.get('ShelfNo').setValue(resp.data.noOfSelves);
        this.setaddForm.get('LDimension').setValue(resp.data.lDimension);
        this.setaddForm.get('BDimension').setValue(resp.data.bDimension);
        this.setaddForm.get('HDimension').setValue(resp.data.hDimension);
        this.setaddForm.get('HOverallDimension').setValue(resp.data.hOverallDimension);
        this.setaddForm.get('BOverallDimension').setValue(resp.data.bOverallDimension);
        this.setaddForm.get('LOverallDimension').setValue(resp.data.lOverallDimension);
        this.setaddForm.get('id').setValue(resp.data.id);
        this.setaddForm.get('Vendor').setValue(resp.data.vendorName);
        this.setaddForm.get('Vendorcatlogno').setValue(resp.data.vendorCatelogNo);
        this.setaddForm.get('Purchasedby').setValue(resp.data.purchaseBy);
        this.setaddForm.get('Purchasedon').setValue((resp.data.purchaseOn !== null && resp.data.purchaseOn != "") ? new Date(resp.data.purchaseOn) : null);
        this.setaddForm.get('Cost').setValue(resp.data.cost);
        this.setaddForm.get('Warranty').setValue(resp.data.warranty);
        this.setaddForm.get('IsStorageTrolley').setValue(resp.data.isStorageTrolley);
        this.SetBarCode = resp.data.barCode;
        this.PurchasedOn = resp.data.purchaseOn;
        this.imgName = resp.data.imageName;
        this.loadImage();


      }
    })
  }

  
  loadImage(): any {
    if (this.imgName) {
      this.homeService.GetImageUrl(ImageType.CartInventory, this.imgName).subscribe(resp => {
        debugger;
        if (resp.status == Status.Success) {
          this.imgurl = resp.data;
        }
      })
    }
  }
}
