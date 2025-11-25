// import { Component, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, Validators, FormControl } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { InstrumentService } from '../../../../Services/instrument.service';
import { Status } from '../../../../Models/response-model';
import { CategoryService } from '../../../../Services/category.service';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { DatePipe, formatDate } from '@angular/common';
import { UserService } from '../../../../Services/user.service';
import { TypeaheadMatch } from 'ngx-bootstrap';
import { Component, OnInit, ChangeDetectorRef, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { MachineService } from '../../../../Services/machine.service';
import { SetService } from '../../../../Services/set.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { HomeService } from '../../../../Services/home.service';
import { UtilitiesService } from '../../../../Helpers/utilities.service';
import { TimePickComponent } from '../../time-pick/time-pick.component';
import { BsModalService, BsModalRef, ModalDirective } from 'ngx-bootstrap/modal';
import { combineLatest, Subject, Subscription, Observable } from 'rxjs';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';

declare var $: any;

@Component({
  selector: 'app-instrumentadd',
  templateUrl: './instrumentadd.component.html',
  styleUrls: ['./instrumentadd.component.css']
})
export class InstrumentaddComponent implements OnInit, AfterViewInit {
  @ViewChild('file') file: ElementRef;
  
  @ViewChild('instruifufile') instruifufile: ElementRef;
  @ViewChild('datePicker') datePicker: ElementRef;
  instrumentForm: FormGroup
  instrumentStatusList: any;
  inventoryTypeList: any[];
  instrumentTypeList: any;
  specificationlistList: any;
  categorylist: any[] = [];
  statuslist: any;
  id;
  specification;
  specificationid;
  bsdatepickerConfig;
  stockTypeList: any;
  UserList: any[] = [];
  selectedUser: any;
  purchaesdByUser: string;
  imgurl: string = 'assets/images/upload-files.png';
  oldurl: string;
  setmodule: boolean = false;
  minPPMDate: Date;
  madPurchaseDate: Date = new Date();
  Heading: string = 'Instrument Inventory'
  vendorsList: any;
  setId: any;
  SetInstrumentTypeId: any;
  SetInstrumentType: any;
  DetergentTypeList: any;
  Locations: any[] = [];
  DeconTypeList: any;
  price: any = 1;
  errmsg: string;
  minDate: Date;
  eventid: number;
  AssociationError: string = null;
  textbox: number;
  categoryerrormessage: any;
  subscriptionTimePicker: any[] = [];
  bsTimePickedModal: BsModalRef;
  UserPermision: any;
  locationName;
  typeid: number;
  subscription: Subscription;
  Files: any = [];
  instrumenterrormessage:any;
  subcategorylist: any[] = [];
  purchasedByManualUser: string;
  UserPermisionButton :any;
  fileErrorMessage:any;
  constructor(private machineService: MachineService, private formBuilder: FormBuilder, private route: ActivatedRoute, public domSanitizer: DomSanitizer, private router: Router, private instrumentservice: InstrumentService, private categoryservice: CategoryService, private alertservice: CommonAlertService
    , private changeDetection: ChangeDetectorRef,
    private modalService: BsModalService,
    private homeService: HomeService,
    private utilities: UtilitiesService,
    private datepipe: DatePipe,
    private utility: UtilitiesService,
    private userservice: UserService,
    private loader: NgxSpinnerService,
    private activatedRoute: ActivatedRoute,
    private setService: SetService,
    public homeservice: HomeService,
    private fn: SingltonserviceService) {

    // this.UserPermision = fn.GetObjectByName('Instruments');
    this.UserPermisionButton=fn.GetObjectByMenuName('Instruments');
    this.minDate = new Date();
    this.minDate.setDate(this.minDate.getDate() - 365 * 100);
    const routeparams = this.route.snapshot.params;
    this.setId = routeparams.setid
    if (this.setId != null && this.setId != "") {
      this.setmodule = true;
      this.Heading = "Set Item Inventory Module";
    }
    else {
      this.setmodule = false;
    }
    // alert()
    // debugger
    this.createInstrumentForm();
    // alert()
  }


  ngOnInit() {
    this.subscription = this.fn.GetItemClickedImage().subscribe(imageData => {
      this.Files = [];
      this.Files.push(imageData.image);
      this.imgurl = imageData.image.imgUrl;
    });
    this.locationName = sessionStorage.getItem("OTLocation");
    this.eventid = 2;
    this.oldurl = this.imgurl;
    this.GetCategory();
    this.bsdatepickerConfig = Object.assign({}, { containerClass: 'theme-dark-blue', dateInputFormat: 'DD-MM-YYYY hh:mm A' });
    this.GetInstrumentType();
    this.GetInventoryTypes();
    this.GetSpecification();
    this.GetStatus();
    this.getStockType();
    this.GetActiveUsers();
    this.GetVendors();
    this.GetLocations();
  }
  ngAfterViewInit() {
    if (this.setId != null && this.setId != '') {
      this.instrumentForm.get('Instrumentid').setValidators(null);
      this.instrumentForm.get('Instrumentid').updateValueAndValidity();
      this.setService.GetSetRecordById(this.setId).subscribe(resp => {
        if (resp.status == Status.Success) {
          this.SetInstrumentTypeId = 1
          this.SetInstrumentType = this.instrumentTypeList.find(x => x.id == 1).name;
          this.specification = resp.data.specificationName,
            this.categorylist = this.categorylist.filter(x => x.specificationid == resp.data.specificationId || x.specificationid == 0);
          this.specificationlistList = this.specificationlistList.filter(x => x.id == resp.data.specificationId)
        }
      })
    }
  }
  selected() {
    this.instrumentForm.get('SterilizationExpiryValue').setValue("INDEFINITE SHELF LIFE UNTIL DAMAGED OR OPENED OR WET");
    this.eventid = 2;
    this.instrumentForm.get('SterilizationExpiryValue').setValidators(null);
    this.instrumentForm.get('SterilizationExpiryValue').updateValueAndValidity();
  }
  unselected() {
    this.instrumentForm.get('SterilizationExpiryValue').setValue("");
    this.eventid = 1;
    this.instrumentForm.get('SterilizationExpiryValue').setValidators(null);
    this.instrumentForm.get('SterilizationExpiryValue').updateValueAndValidity();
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
  onValueChange() {
    if (this.instrumentForm.get('Purchasedon').valid && this.instrumentForm.get('Purchasedon').value != null && this.instrumentForm.get('Purchasedon').value != "") {
      const _combine = combineLatest(
        this.modalService.onHide
      ).subscribe(() => this.changeDetection.markForCheck());
      this.subscriptionTimePicker.push(
        this.modalService.onHide.subscribe(() => {
          let dateValue: Date = this.instrumentForm.get('Purchasedon').value;
          var hrs = this.homeService.CurrentTime.hrs;
          var min = this.homeService.CurrentTime.min;
          dateValue.setHours(hrs);
          dateValue.setMinutes(min);
          this.instrumentForm.get('Purchasedon').setValue(dateValue);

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

  createInstrumentForm(): any {
    this.instrumentForm = this.formBuilder.group({
      Instrumentid: [2, Validators.required],
      Inventoryid: [null, Validators.required],
      AssociationId: [null],
      SerialNo: [null],
      CategoryId: [null, Validators.required],
      SpecificationId: [null],
      Name: [null, Validators.required],
      Categoryname: [null, Validators.required],
      Description: [null],
      Vendor: [null, Validators.required],
      Vendorcatlogno: [null],
      Purchasedby: [null,Validators.required],
      Purchasedon: [null,Validators.required],
      Cost: [null],
      Status: [1],
      Expiry: ['1'],
      Enterexpiryvalue: [null],
      Quantity: [null, Validators.required],
      StockTypes: [null, Validators.required],
      Noofinstrument: [null, Validators.required],
      Dimension: [null],
      Weightingrams: [null],
      Keydot: [''],
      decon: [''],
      detergent: [''],
      Passthrough: [false],
      fastrack: [false],
      tempofwater: [''],
      Location: [sessionStorage.getItem("OTLocationId")],
      RackNo: [null],
      ShelfNo: [null],
      // DeconIndicatorType: [null],
      DeconIndicatorRequired: [false],
      DisinfectionType: [1,Validators.required],
      IsUltrasonic: [null],
      UltrIndicatorrequired: [false],
      UltrIndicatorType: [null],
      OneSourceIFUURL: [null],
      SubCategoryId: [null],
      SubCategoryname: [null],
      SpecialInstruction: [null],
      DepartmentName:[null],
      CustomerName:[null],
      PurchaseIFUType:['1'],
      SterilizationSpecialInstruction:[null],
      // OneSourceIFUURL: [''],
      IFUType:['1'],
      IFUfile:[''],
      PurchaseByManualUser :[''],
      SterilizationId: [null],
      IsBiologicalIndicatorRequired: [false],

      SterilizationExpiryType: [null,Validators.required],
      SterilizationExpiryValue: [null,Validators.required],

    })
    // debugger

    // console.log(this.instrumentForm.value, "test")
  }

  UltrasonicIndicatorRequiredChanged(event) {
    if (event == false) {
      this.instrumentForm.get('UltrIndicatorType').setValidators(null);
    }
    else {
      this.instrumentForm.get('UltrIndicatorType').setValidators(Validators.required);
    }
    this.instrumentForm.get('UltrIndicatorType').updateValueAndValidity();

  }

  changeIFU(value:any){
    
    this.instrumentForm.get('OneSourceIFUURL').setValue('');
    this.instrumentForm.get('IFUType').setValue(value);
    this.fileErrorMessage=""
  }
  upload(event: any) {
    if(event.target.files[0].size > 20971520){
      
      this.instruifufile.nativeElement.value = ''
      this.fileErrorMessage = "* File Size is too large, please upload file of size up to 20 MB"
      return 
    }
    this.fileErrorMessage = ""
    if (event.target.files.length > 0) {
      this.instrumentForm.patchValue({
        IFUfile: event.target.files[0],
      })
    }
  }
  IsUltrasonicChanged(val) {
    if (val == false) {
      this.instrumentForm.get('UltrIndicatorType').setValue(null);
      this.instrumentForm.get('UltrIndicatorrequired').setValue(false);
      this.UltrasonicIndicatorRequiredChanged(false);
    }
  }
  // DisinfectionTypeChange() {
  //   this.uncheck(false);
  // }
  // uncheck(event) {
  //   if (event == false) {
  //     this.typeid = 2;
  //     this.instrumentForm.get('DeconIndicatorType').setValidators(null);
  //     this.instrumentForm.get('DeconIndicatorType').updateValueAndValidity();
  //   }
  //   else {
  //     this.typeid = 1;
  //     this.instrumentForm.get('DeconIndicatorType').setValidators(Validators.required);
  //     this.instrumentForm.get('DeconIndicatorType').updateValueAndValidity();
  //   }
  // }

  OnInstrumentTypeChange() {
    this.id = this.instrumentForm.get('Inventoryid').value
    if (this.id == 2) {

      this.instrumentForm.addControl('StockTypes', new FormControl('', Validators.required))
      this.instrumentForm.addControl('Quantity', new FormControl('', Validators.required))
      this.instrumentForm.removeControl('Noofinstrument');


    }
    if (this.id == 1) {
      this.instrumentForm.removeControl('Quantity');
      this.instrumentForm.removeControl('StockTypes');
      this.instrumentForm.addControl('Noofinstrument', new FormControl('', Validators.required))
    }
  }
  GetInventoryTypes(): any {
    this.instrumentservice.GetInventoryTypes().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.inventoryTypeList = resp.data;
      }
      else {
        this.inventoryTypeList = [];
      }
    })
  }
  GetInstrumentType(): any {
    this.instrumentservice.GetInstrumentTypes().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.instrumentTypeList = resp.data;
      }
      else {
        this.instrumentTypeList = [];
      }
    })
  }
  getStockType(): any {
    this.instrumentservice.GetStockType().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.stockTypeList = resp.data;
      }
      else {
        this.stockTypeList = [];
      }
    })
  }

  OnFileSelect() {
    var files = this.file.nativeElement.files;
    if (this.utility.validateImage(files[0].name)) {
      if (files && files[0]) {
        var type = files[0].type;
        if (type == 'image/x-png' || type == 'image/gif' || type == 'image/jpeg' || type == 'image/jpg' || type == 'image/png') {
          var reader = new FileReader();
          reader.onloadend = () => {
            this.imgurl = reader.result.toString();
          }
          reader.readAsDataURL(files[0]);
        }
        else {
          this.file.nativeElement.files = null;
          this.imgurl = this.oldurl;
        }
      }
    }
    else {
      this.file.nativeElement.files = null;
      this.file.nativeElement.value = null;
      this.errmsg = "Selected image format is not supported, please select an image in .png, .gif, .jpeg, .jpg or .png format";
    }
  }
  GetDetergentType(): any {
    this.homeservice.GetDetergentTypes().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.DetergentTypeList = resp.data;
      }
      else {
        this.DetergentTypeList = [];

      }
    })
  }
  GetLocations(): any {
    this.homeservice.getAllLocationsForDropDown().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.Locations = resp.data;
      }
      else {
        this.Locations = [];
      }
    })
  }
  GetDeconType(): any {
    this.homeservice.GetDeconTypes().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.DeconTypeList = resp.data;
      }
      else {
        this.DeconTypeList = [];
      }
    })
  }
  OnCategoryTypeChange() {
    debugger
    let value = this.instrumentForm.get('CategoryId').value;
    if (value == "0") {
      this.textbox = 1
    }
    else {
      this.textbox = 2
      this.instrumentForm.get('Categoryname').setValue(null);
      this.instrumentForm.get('Categoryname').setValidators(null);
      this.instrumentForm.get('Categoryname').updateValueAndValidity();
      this.instrumentForm.get('SpecificationId').setValidators(null);
      this.instrumentForm.get('SpecificationId').updateValueAndValidity();
    }
    this.specification = this.categorylist.find(x => x.id == value).specification;

    this.instrumentservice.GetSubCategory(value).subscribe(resp => {
      if (resp.status == Status.Success) {  
          this.subcategorylist = resp.data.subcategories;
      }
      else {
        this.subcategorylist = [];
      }

    })

  }
  onCategoryChange() {
    let cat = this.instrumentForm.get('Categoryname');
    if (cat.valid) {
      this.categoryservice.CheckCategory(cat.value).subscribe(resp => {
        if (resp.status == Status.Success) {
          if (resp.message != null)
            this.categoryerrormessage = resp.message;
        }
        else {
          this.categoryerrormessage = null;
        }

      })
    }
  }
  GetSpecification(): any {
    this.categoryservice.getAllSpecification().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.specificationlistList = resp.data;
      }
      else {
        this.specificationlistList = [];
      }
    })
  }
  GetCategory(): any {
    this.categoryservice.getCategory().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.categorylist = resp.data;
      }
      else {
        this.categorylist = [];
      }
    })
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
  GetActiveUsers(): any {
    this.userservice.getActiveEditUsers("IP", '').subscribe(resp => {
      if (resp.status == Status.Success) {
        this.UserList = resp.data;
        if (this.selectedUser != null && this.selectedUser != '') {
          this.purchaesdByUser = this.UserList.find(x => x.id == this.selectedUser).name;
        }
      }
    })
  }
  onSelect(event: TypeaheadMatch) {
    this.selectedUser = event.item.id;
    this.purchasedByManualUser=event.item.name;
  }
  cancelinstrument() {
    if (this.setmodule == true && this.setId != null) {
      this.router.navigateByUrl('/private/viewinstrument/' + this.setId)
    }
    else {
      this.router.navigateByUrl('/private/instruments')
    }
  }
  Save() {
    
   debugger
    if (this.instrumentForm.valid && (this.errmsg == null || this.errmsg == '') && this.instrumenterrormessage==null || this.instrumenterrormessage=='') {

      let value = this.instrumentForm.value;
      value.PurchaseByManualUser=value.Purchasedby;    
      let userId = this.UserList.find(x => x.name == value.PurchaseByManualUser);
      if(!userId){
      this.selectedUser=0;
      }
  
    
      // if (value.UltrIndicatorType == "null" || value.UltrIndicatorType == null)
      //   value.UltrIndicatorType = "";
      // if (value.DeconIndicatorType == "null" || value.DeconIndicatorType == null)
      //   value.DeconIndicatorType = "";
      if (value.Quantity != 0 && value.Noofinstrument != 0 && value.Weightingrams != 0 && value.Enterexpiryvalue != 0) {
        this.loader.show();
        value.Purchasedon = value.Purchasedon != null && value.Purchasedon != "" ? this.datepipe.transform(value.Purchasedon, this.homeservice.SystemDateFormats.serverDateFormat) : null;
        value.Purchasedby = this.selectedUser;
        value.ImageName = this.imgurl;
        if (this.setId != null) {
          value.SetId = this.setId;
          value.Instrumentid = this.SetInstrumentTypeId;
        }
        let formdata = new FormData();
        if (this.Files.length > 0) {
          for (var i = 0; i < this.Files.length; i++) {
            formdata.append("file", this.Files[i], this.Files[i].name)
          }
        }
        for (var key in value) {
          if (value[key] == null) {
            continue;
          }
          formdata.append(key, value[key]);
        }
        
        formdata.append("IFUfile",  this.instrumentForm.controls['IFUfile'].value);
        this.instrumentservice.SaveInstrument(formdata).subscribe(resp => {
          if (resp.status == Status.Success) {
            this.alertservice.ShowSuccessAlert(resp.message);
            this.instrumentForm.reset();
            if (this.setId != null) {
              this.router.navigateByUrl("/private/viewinstrument/" + this.setId);
            }
            else {
              this.router.navigateByUrl("/private/instruments")
            }
          }
          else {
            this.alertservice.ShowErrorAlert(resp.message);
          }
          this.loader.hide();
        });
      }
    }
    else {
      let obj = this.instrumentForm.controls;
      Object.keys(obj).map(
        function (e) {
          return obj[e]
        }
      ).forEach((ele) => {
        ele.markAsTouched();
      })
    }
  }
  OnPurchasedByChange(event) {
    // if (!this.UserList.includes(event)) {
    //   this.instrumentForm.get('Purchasedby').setValue(null);
    // }
  }
  OnAssociationChange() {
    let value = this.instrumentForm.get('AssociationId').value;
    if (this.instrumentForm.get('AssociationId').valid && value != null && value != '') {
      this.homeservice.checkAssociationId(value, '').subscribe(resp => {
        if (resp.status == Status.Warning) {
          if (resp.data == true) {
            this.AssociationError = resp.message;
          }
        }
      })
    }
  }

  canDeactivate(): Observable<boolean> | boolean {
    if (this.instrumentForm.dirty) {
      return this.alertservice.PageLeaveConfirmation();
    }
    return true;
  }

  onInstrumentChange() {   
    let instrument = this.instrumentForm.get('Name');
  
    if (instrument.valid) {
      this.instrumentservice.CheckInstrument(instrument.value).subscribe(resp => {
        if (resp.status == Status.Success) {
          if(resp.message!=null)
          this.instrumenterrormessage = resp.message;
         // this.categoryForm.get('Categoryname').reset();
        }
        else {
          this.instrumenterrormessage = null;
        }
      })
    }
  }


}
