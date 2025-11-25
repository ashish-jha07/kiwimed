import { CssdService } from './../../../../Services/cssd.service';
import { Component, OnInit, ChangeDetectorRef, ViewChild, ElementRef, NgZone } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, Validators, FormGroup, FormControl } from '@angular/forms';
import { InstrumentService } from '../../../../Services/instrument.service';
import { Status } from '../../../../Models/response-model';
import { combineLatest, Subscription } from 'rxjs';
import { BsModalService, BsModalRef } from 'ngx-bootstrap';
import { AddStockInstrumentsComponent } from '../add-stock-instruments/add-stock-instruments.component';
import { DisposeInstrumentsComponent } from '../dispose-instruments/dispose-instruments.component';
import { InstrumentsHistoryComponent } from '../instruments-history/instruments-history.component';
import { CategoryService } from '../../../../Services/category.service';
import { DomSanitizer } from '@angular/platform-browser';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { InstrumentIndividuaEditComponent } from '../instrument-individua-edit/instrument-individua-edit.component';
import { HomeService } from '../../../../Services/home.service';
import { ImageType } from '../../../../Models/ImageType';
import { NgxSpinnerService } from 'ngx-spinner';
import { Location } from '@angular/common';
import { UtilitiesService } from '../../../../Helpers/utilities.service';
import { UserService } from '../../../../Services/user.service';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';

declare var $: any;
@Component({
  selector: 'app-instrument-edit',
  templateUrl: './instrument-edit.component.html',
  styleUrls: ['./instrument-edit.component.css']
})
export class InstrumentEditComponent implements OnInit {
  @ViewChild('file') file: ElementRef;
  instrumentEditForm: FormGroup;
  instrumentStatusList: any;
  inventoryTypeList: any[];
  instrumentTypeList: any;
  subscriptionsAddStock: Subscription[] = [];
  subscriptionsDipose: Subscription[] = [];
  bsModalRefAddStock: BsModalRef;
  bsModalRefDispose: BsModalRef;
  subscriptionsInstrumentHistory: Subscription[] = [];
  bsModalRefInstrumentHistory: BsModalRef;
  specifications: any[] = [];
  Locations: any[] = [];
  categories: any;
  stockTypeList: any[];
  imgurl: string = 'assets/images/upload-files.png';
  InventoryTypeId
  InventoryType: string;
  DamagedRepaired: string;
  Specification: string;
  AvailableQuantity: any;
  DiscardedQuantity: any;
  PurchasedQuantity: any;
  barCode: any;
  subscriptionsInstrumentInd: Subscription[] = [];
  bsModalRefInstInd: BsModalRef;
  instrumentIndividualList: any[] = [];
  purchasedList: any[] = [];
  statuslist: any;
  individualInstrumentSearchFormGroup: FormGroup;
  InstrumentType: any;
  DisposedQty: any;
  ImageName: any;
  oldurl: string;
  DetergentTypeList: any;
  DeconTypeList: any;
  minDate: Date;
  printername: string;
  temperature: any;
  AssociationError: string;
  categorname: any;
  UserPermision: any;
  errmsg: string;
  locationName;
  typeid: number;
  subscription: Subscription;
  Files: any = [];
  instumentstatus: any;
  isReceivedItem: any;
  Instru_Data: any;
  instru_individual: any;
  isReadOnly:boolean = true;
  isReadOnlyView : boolean;
  specificationlistList: any;
  eventid: number;
  subcategorylist: any[] = [];
  subcategorname:any;
  firstParam:any;
  UserPermisionButton:any;
  constructor(private CssdService:CssdService,private activeRoute: ActivatedRoute, private router: Router, private alert: CommonAlertService,
    private formBuilder: FormBuilder, private instrumentservice: InstrumentService, private homeService: HomeService,
    private modalService: BsModalService, private changeDetection: ChangeDetectorRef, private categoryService: CategoryService, public domSanitizer: DomSanitizer
    , private userservice: UserService, private zone: NgZone, private loader: NgxSpinnerService
    , private location: Location,
    private utility: UtilitiesService,
    private alertService: CommonAlertService,
    private fn: SingltonserviceService) {
      debugger
    // this.UserPermision = fn.GetObjectByName('Instruments');
    this.UserPermisionButton=fn.GetObjectByMenuName('Instruments');
    debugger
    this.minDate = new Date();
    this.minDate.setDate(this.minDate.getDate() - 365 * 100);
  }
  InstrumentId: string;
  ngOnInit() {
   
    this.subscription = this.fn.GetItemClickedImage().subscribe(imageData => {
      this.Files = [];
      this.Files.push(imageData.image);
      this.ImageName = "test";
      this.imgurl = imageData.image.imgUrl;
    });

    this.locationName = sessionStorage.getItem("OTLocation");
    this.oldurl = this.imgurl;
    const routeparams = this.activeRoute.snapshot.params;
    const routequeryparams = this.activeRoute.queryParams;
    this.firstParam = this.activeRoute.snapshot.queryParamMap.get('id');

    this.InstrumentId = routeparams.id;
    this.GetInstrumentType();
    this.GetInventoryTypes();
    // this.getAllSpecification();
    this.getCategories();
    this.getStockType()
    this.loadForm();
    this.GetStatus();
    this.GetInstrumentData();
    this.getPurchasedRecord();
    this.individualInstrumentSearchForm();
    //this.GetDeconType();
   // this.GetDetergentType();
    this.GetLocations();
    this.instrumentEditForm.disable();
    this.GetSpecification();
    this.eventid = 2;

    

  }


  loadInstrumentImage(): any {
    this.homeService.GetImageUrl(ImageType.Instruments, this.ImageName).subscribe(resp => {
      if (resp.status == Status.Success) {
        this.imgurl = resp.data;
      }
    })
  }

  getParentDetails() {
    this.CssdService.GetIndividualInstrumentDetailsForReceivedItems(this.InstrumentId).subscribe(resp =>{
      if (resp.status == Status.Success) {
        this.instru_individual = resp.data.item1;
        console.log("this.Instru_Data",resp);
      }
    })
  }

  OnCategoryTypeChange() {
    let value = this.instrumentEditForm.get('CategoryId').value;
    this.Specification = this.categories.find(x => x.id == value).specification;
  }
  individualInstrumentSearchForm(): any {
    this.individualInstrumentSearchFormGroup = this.formBuilder.group({
      search: [''],
      statusid: [0]
    })
  }
  GetDetergentType(): any {
    this.homeService.GetDetergentTypes().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.DetergentTypeList = resp.data;
      }
      else {
        this.DetergentTypeList = [];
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


  GetDeconType(): any {
    this.homeService.GetDeconTypes().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.DeconTypeList = resp.data;
      }
      else {
        this.DeconTypeList = [];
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
  getCategories(): any {
    this.categoryService.getCategory().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.categories = resp.data;
      }
      else {
        this.categories = []
      }
    })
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
  GetInstrumentData(): any {
   
    this.instrumentservice.GetInstrumentDataById(this.InstrumentId).subscribe(resp => {
      if (resp.status == Status.Success) {
        this.isReceivedItem = resp.data.isReceivedItem;
        if(this.isReceivedItem){
          this.isReadOnly = false;
        }else{
          this.isReadOnly = true;

        }
        this.instrumentEditForm.get('AssociationId').setValue(resp.data.associationId)
        this.instrumentEditForm.get('SerialNo').setValue(resp.data.serialNumber)
        this.instrumentEditForm.get('CategoryId').setValue(parseInt(resp.data.categoryId))
        this.instrumentEditForm.get('Name').setValue(resp.data.name)
        this.instrumentEditForm.get('Description').setValue(resp.data.description)
        this.instrumentEditForm.get('Dimension').setValue(resp.data.dimension)
        this.instrumentEditForm.get('Weightingrams').setValue(resp.data.weight)
        this.instrumentEditForm.get('tempofwater').setValue(resp.data.tempofWater)
        this.instrumentEditForm.get('fastrack').setValue(resp.data.fastrack)
        this.instrumentEditForm.get('Passthrough').setValue(resp.data.passthrough)
        // this.instrumentEditForm.get('Location').setValue(resp.data.locationId);
        // this.instrumentEditForm.get('RackNo').setValue(resp.data.rackNo);
        // this.instrumentEditForm.get('ShelfNo').setValue(resp.data.shelfNo);
        this.instrumentEditForm.get('DeconIndicatorType').setValue(resp.data.deconIndicatorType);
        this.instrumentEditForm.get('DeconIndicatorRequired').setValue(resp.data.deconIndicatorRequired);
        this.instrumentEditForm.get('DisinfectionType').setValue(resp.data.disinfectionType);
        this.instrumentEditForm.get('IsUltrasonic').setValue(resp.data.isUltrasonic);
        this.instrumentEditForm.get('UltrIndicatorrequired').setValue(resp.data.ultrIndicatorrequired);
        this.instrumentEditForm.get('UltrIndicatorType').setValue(resp.data.ultrIndicatorType);
        this.instrumentEditForm.get('OneSourceIFUURL').setValue(resp.data.oneSourceIFUURL);
        
        debugger
        this.instrumentEditForm.get('SterilizationId').setValue(resp.data.sterilizationId);
        this.instrumentEditForm.get('IsBiologicalIndicatorRequired').setValue(resp.data.isBiologicalIndicatorRequired);

        
        this.instrumentEditForm.get('SterilizationExpiryType').setValue(resp.data.expiryType.toString());
        this.instrumentEditForm.get('SterilizationExpiryValue').setValue(resp.data.expiryValue);
        this.instrumentEditForm.get('DisinfectionSpecialInstruction').setValue(resp.data.deConSpecialInstruction);
        
        this.instrumentEditForm.get('SterilizationSpecialInstruction').setValue(resp.data.specialInstruction);
        
        if(resp.data.subCategoryId>0){
          this.categoryService.GetSubCategoryById(resp.data.subCategoryId).subscribe(respcat => {
            if (respcat.status == Status.Success) { 
              
                this.subcategorname = respcat.data.subcategoryName;
               
            }  
                
          })
        }
       
        this.UltrasonicIndicatorRequiredChanged(resp.data.ultrIndicatorrequired);
        this.uncheck(resp.data.deconIndicatorRequired);
        this.Specification = resp.data.specificationName;
        this.categorname = resp.data.categoryName;
        this.InventoryTypeId = resp.data.inventoryTypeId;
        this.InventoryType = resp.data.inventoryTypeName;
        this.InstrumentType = resp.data.instrumentTypeName;
        this.AvailableQuantity = resp.data.availableQty;
        this.DamagedRepaired = resp.data.damagedRepairQty;
        this.DiscardedQuantity = resp.data.discardedQty;
        this.DisposedQty = resp.data.disposedQty;
        this.PurchasedQuantity = resp.data.purchasedQty;
        this.barCode = resp.data.barCode;
        debugger
        this.ImageName = resp.data.imageName;
        if (this.ImageName == "assets/images/upload-files.png") {
          this.ImageName = '';
        }
        //else {
        //  this.imgurl = this.ImageName;
        //}
        this.temperature = resp.data.temperature
        this.homeService.getPrinterName(3, this.temperature).subscribe(resp => {
          if (resp.status == Status.Success) {
            this.printername = resp.data;
          }
        })
        this.zone.run(() => {
          this.barCode = resp.data.barCode;

        })
        this.loadInstrumentImage(); 
        if (resp.data.inventoryTypeId == 2) {
          this.instrumentEditForm.addControl('StockTypeId', new FormControl(Validators.required))
          this.instrumentEditForm.get('StockTypeId').setValue(resp.data.stockTypeId);
          
          this.instrumentEditForm.get('StockTypeId').disable();
        }
        if (this.InventoryTypeId == 1) {
          this.getInstrumentIndividualList();
        }
      }
      else {
        this.alert.ShowErrorAlert(resp.message);
      }
      if(this.isReceivedItem && this.InventoryTypeId == 1)
      {
        this.getParentDetails();
      }
    })
  }



  
  getInstrumentIndividualList(): any {
    this.instrumentservice.getInstrumentIndividual(this.InstrumentId, this.individualInstrumentSearchFormGroup.value.search,
      this.individualInstrumentSearchFormGroup.value.statusid).subscribe(resp => {
        if (resp.status == Status.Success) {
          this.zone.run(() => {
            this.instrumentIndividualList = resp.data;
          })
        }
        else {
          this.instrumentIndividualList = [];
        }
      })
  }
  getPurchasedRecord(): any {
    this.instrumentservice.getPurchasedRecord(this.InstrumentId).subscribe(resp => {
      if (resp.status == Status.Success) {
        this.zone.run(() => {
          this.purchasedList = resp.data;
        })
      }
      else {
        this.purchasedList = [];
      }
    })
  }
  loadForm(): any {
    this.instrumentEditForm = this.formBuilder.group({
      AssociationId: [null],
      SerialNo: [null],
      CategoryId: [null, Validators.required],
      Name: [null, Validators.required],
      Description: [null],
      Dimension: [null],
      Weightingrams: [null],
      statusid: [null],
      KeyDot: [''],
      decon: [''],
      detergent: [''],
      Passthrough: [false],
      fastrack: [false],
      tempofwater: [''],
      // Location: [''],
      // RackNo: [null],
      // ShelfNo: [null],
      DeconIndicatorType: [null],
      DeconIndicatorRequired: [false],
      DisinfectionType: [1],
      IsUltrasonic: [null],
      UltrIndicatorrequired: [false],
      UltrIndicatorType: [null],
      OneSourceIFUURL:[''],
      SpecificationId: [0],
      DisinfectionSpecialInstruction:[null],
      Expiry: [null],
      Enterexpiryvalue: [null],
      SterilizationId: [null],
      IsBiologicalIndicatorRequired: [false],

      SterilizationExpiryType: [null,Validators.required],
      SterilizationExpiryValue: [null,Validators.required],
      SterilizationSpecialInstruction:[null]

  
    })
  }

  GetSpecification(): any {
    this.categoryService.getAllSpecification().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.specificationlistList = resp.data;
      }
      else {
        this.specificationlistList = [];
      }
    })
  }
  UltrasonicIndicatorRequiredChanged(event) {
    if (event == false) {
      this.instrumentEditForm.get('UltrIndicatorType').setValidators(null);
    }
    else {
      this.instrumentEditForm.get('UltrIndicatorType').setValidators(Validators.required);
    }
    this.instrumentEditForm.get('UltrIndicatorType').updateValueAndValidity();
  }
  IsUltrasonicChanged(val) {
    if (val == false) {
      this.instrumentEditForm.get('UltrIndicatorType').setValue(null);
      this.instrumentEditForm.get('UltrIndicatorrequired').setValue(false);
      this.UltrasonicIndicatorRequiredChanged(false);
    }
  }
  DisinfectionTypeChange() {
    this.uncheck(false);
  }
  uncheck(event) {
    if (event == false) {
      this.typeid = 2;
      // this.setaddForm.get('DeconIndicatorType').reset();
      //this.instrumentEditForm.get('DeconIndicatorType').setValidators(null);
      //this.instrumentEditForm.get('DeconIndicatorType').updateValueAndValidity();
    }
    else {
      this.typeid = 1;
      //this.instrumentEditForm.get('DeconIndicatorType').setValidators(Validators.required);
      //this.instrumentEditForm.get('DeconIndicatorType').updateValueAndValidity();
    }
  }

  AddStock(purchase?) {
    var initialState = null;
    if (purchase == null) {
      initialState = {
        InstrumentId: this.InstrumentId,
        InventoryTypeId: this.InventoryTypeId
      };
    }
    else {
      initialState = {
        InstrumentId: this.InstrumentId,
        purchaseid: purchase.purchaseCode,
        id: purchase.id,
        InventoryTypeId: 0
      };
    }
    const _combine = combineLatest(
      this.modalService.onHide
    ).subscribe(() => this.changeDetection.markForCheck());
    this.subscriptionsAddStock.push(
      this.modalService.onHide.subscribe(() => {
        this.getPurchasedRecord();
        this.getInstrumentIndividualList();
        this.GetInstrumentData();
      })
    );
    this.bsModalRefAddStock = this.modalService.show(AddStockInstrumentsComponent, { initialState, class: 'edit_damaged_modal' });
  }


  InstrumentIndividualEdit(data) {
    const _combine = combineLatest(
      this.modalService.onHide
    ).subscribe(() => this.changeDetection.markForCheck());
    this.subscriptionsInstrumentInd.push(
      this.modalService.onHide.subscribe(() => {
        this.getInstrumentIndividualList();
        this.GetInstrumentData();
        this.getPurchasedRecord();
      })
    );
    const initialState = {
      InstrumentId: this.InstrumentId,
      BarCode: data.barcode,
      Id: data.id
    };
    this.bsModalRefInstInd = this.modalService.show(InstrumentIndividuaEditComponent, { initialState, class: 'edit_damaged_modal' });
  }
  DisposeDiscards() {
    const _combine = combineLatest(
      this.modalService.onHide
    ).subscribe(() => this.changeDetection.markForCheck());
    this.subscriptionsDipose.push(
      this.modalService.onHide.subscribe(() => {
        this.GetInstrumentData();
      })
    );
    const initialState = {
      InstrumentId: this.InstrumentId,
      AvailableQuantity: this.AvailableQuantity
    };
    this.bsModalRefDispose = this.modalService.show(DisposeInstrumentsComponent, { initialState, class: 'edit_damaged_modal' });
  }
  InstrumentHIstory() {
    const _combine = combineLatest(
      this.modalService.onHide
    ).subscribe(() => this.changeDetection.markForCheck());
    this.subscriptionsInstrumentHistory.push(
      this.modalService.onHide.subscribe(() => {
      })
    );
    const initialState = {
      InstrumentId: this.InstrumentId
    };
    this.bsModalRefInstrumentHistory = this.modalService.show(InstrumentsHistoryComponent, { initialState, class: 'edit_damaged_modal' });
  }
  getAllSpecification(): any {
    this.categoryService.getAllSpecification().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.specifications = resp.data;
      }
      else {
        this.specifications = []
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
      // this.alert.ShowErrorAlert("Please Upload Only Images");
      this.errmsg = "Selected image format is not supported, please select an image in .png, .gif, .jpeg, .jpg or .png format";
    }
  }
  Reset() {
    this.loader.show();
    if (this.InstrumentId != "" && this.InstrumentId != null) {
      this.instrumentservice.RemoveImage(this.InstrumentId).subscribe(resp => {
        this.loader.hide();
        if (resp.status == Status.Success) {
          this.alertService.ShowSuccessAlert(resp.message);
          this.imgurl = "";
        }
        else {
          this.alertService.ShowErrorAlert(resp.message);
        }
      });
      this.file.nativeElement.files = null;
      this.file.nativeElement.value = null;
      
     
    }
  }
  
  Cancel() {
    this.instrumentEditForm.reset();
    this.location.back();
  }
  Save() {
    this.instrumentEditForm.get('SterilizationId').enable();
    if (this.instrumentEditForm.valid && (this.errmsg == null || this.errmsg == '')) {
      let value = this.instrumentEditForm.value;
      if (value.UltrIndicatorType == "null" || value.UltrIndicatorType == null)
        value.UltrIndicatorType = "";
      if (value.DeconIndicatorType == "null" || value.DeconIndicatorType == null)
        value.DeconIndicatorType = "";
        if (value.SterilizationId == "null" || value.SterilizationId == null)
        value.SterilizationId = "";
     // if (value.Weightingrams != 0.00) {
        this.loader.show();
        value.ImageName = this.ImageName
        value.InstrumentId = this.InstrumentId;
        let formdata = new FormData();
        if (this.Files.length > 0) {
          for (var i = 0; i < this.Files.length; i++) {
            formdata.append("file", this.Files[i], this.Files[i].name)
          }
        }
        for (var key in value) {
          formdata.append(key, value[key]);
        }
        this.loader.show();
        this.instrumentservice.EditInstrument(formdata).subscribe(resp => {
          if (resp.status == Status.Success) {
            this.alert.ShowSuccessAlert(resp.message);
            this.location.back();
          }
          else {
            this.alert.ShowErrorAlert(resp.message);
          }
          this.loader.hide();
        })
      //}
    }
    else {
      let obj = this.instrumentEditForm.controls;
      Object.keys(obj).map(
        function (e) {
          return obj[e]
        }
      ).forEach((ele) => {
        ele.markAsTouched();
      })
    }
  }
  Delete() {
    $('#instrumentDeleteConfirm').modal('show');
  }
  deleteInstrument() {
    debugger
    this.loader.show();
    $('#instrumentDeleteConfirm').modal('hide');
    this.instrumentservice.deleteInstrument(this.InstrumentId).subscribe(resp => {
      if (resp.status == Status.Success) {
       
        this.router.navigateByUrl("/private/instruments");
        this.alert.ShowSuccessAlert(resp.message);
      }
      else {
        this.alert.ShowErrorAlert(resp.message);
      }
      this.loader.hide();
    })
  }
  Back() {
    this.location.back()
  }
  OnAssociationChange() {
    let value = this.instrumentEditForm.get('AssociationId').value;
    if (this.instrumentEditForm.get('AssociationId').valid && value != null && value != '') {
      this.homeService.checkAssociationId(value, this.InstrumentId).subscribe(resp => {
        if (resp.status == Status.Warning) {
          if (resp.data == true) {
            this.AssociationError = resp.message;
          }
        }
      })
    }
  }


  EditMode() {
    this.isReadOnlyView = true;
    this.instrumentEditForm.enable();
    this.instrumentEditForm.get('SterilizationId').disable();

  }
  selected() {
    this.instrumentEditForm.get('SterilizationExpiryValue').setValue("INDEFINITE SHELF LIFE UNTIL DAMAGED OR OPENED OR WET");
    this.eventid = 2;
    this.instrumentEditForm.get('SterilizationExpiryValue').setValidators(null);
    this.instrumentEditForm.get('SterilizationExpiryValue').updateValueAndValidity();
  }
  unselected() {
    this.instrumentEditForm.get('SterilizationExpiryValue').setValue("");
    this.eventid = 1;
    this.instrumentEditForm.get('SterilizationExpiryValue').setValidators(null);
    this.instrumentEditForm.get('SterilizationExpiryValue').updateValueAndValidity();
  }
}
