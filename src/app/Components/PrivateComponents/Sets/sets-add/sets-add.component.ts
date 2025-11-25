
import { FormGroup, FormBuilder, Validators, FormControl } from '@angular/forms';
import { CategoryService } from '../../../../Services/category.service';
import { InstrumentService } from '../../../../Services/instrument.service';
import { Status } from '../../../../Models/response-model';
import { UserService } from '../../../../Services/user.service';
import { TypeaheadMatch } from 'ngx-bootstrap';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { Router } from '@angular/router';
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
import { TakePictureComponent } from '../../../../Containers/Container/take-picture/take-picture.component';
import {Observable} from 'rxjs';
@Component({
  selector: 'app-sets-add',
  templateUrl: './sets-add.component.html',
  styleUrls: ['./sets-add.component.css']
})
export class SetsAddComponent implements OnInit {
  
  @ViewChild('ifufileset') ifufileset: ElementRef;
  @ViewChild('file') file: ElementRef;
  @ViewChild('datePicker') datePicker: ElementRef;
  setaddForm: FormGroup;
  specificationlistList: any;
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
  typeid: number;
  typeid1: number=2;
  event: any;
  UserPermision: any;
  oldurl: string;
  takePictureSubscription: Subscription[] = [];
  bsModalRefDiscard: BsModalRef;
  subscription: Subscription;
  UserPermisionButton:any;
  seterrormessage;
  fileErrorMessage:any;
  constructor(private formBuilder: FormBuilder, private categoryservice: CategoryService, private instrumentservice: InstrumentService
    , private userservice: UserService, private alertservice: CommonAlertService, private router: Router, private datepipe: DatePipe,
    private setservice: SetService,
    private machineservice: MachineService, private loader: NgxSpinnerService,
    private homeservice: HomeService, private changeDetection: ChangeDetectorRef, private modalService: BsModalService,
    public homeService: HomeService, private utilities: UtilitiesService,
    private fn: SingltonserviceService) {
      // this.UserPermision=fn.GetObjectByName('Sets');
      this.UserPermisionButton=fn.GetObjectByMenuName('Sets');
    this.addsetForm();
  }
  ngOnInit() {

    this.subscription = this.fn.GetItemClickedImage().subscribe(imageData => {
      this.SelectedFiles = []; //DG11192019
      this.SelectedFiles.push(imageData.image);
      //this.imgurl = imageData.image.imgUrl;  //DG11192019
    });

    this.eventid = 2;
    this.typeid=2;
    this.GetSpecification();
    this.GetStatus();
    this.GetActiveUsers();
    this.GetSettype();
    this.GetCustomers();
    this.GetLocations();
    this.GetDepartments();
    this.GetVandor();
    // this.GetDeconType();
    // this.GetDetergentType();
    this.bsdatepickerConfig = Object.assign({}, { containerClass: 'theme-dark-blue', dateInputFormat: 'DD-MM-YYYY hh:mm A' });
  }
  addsetForm(): any {
    this.setaddForm = this.formBuilder.group({
      SetType: [null, Validators.required],
      AssociationId: [null],
      SerialNo: [null],
      Department: [null],
      Dimension: [null],
      Location: [null],
      RackNo: [null],
      ShelfNo: [null],
      Customer: [null],
      Indicatorrequired: [false],
      IndicatorType: [null],
      SpecificationId: [null, Validators.required],
      Name: [null, Validators.required],
      Description: [null],
      Vendor: [null],
      Vendorcatlogno: [null],
      Purchasedby: [null],
      Purchasedon: [null],
      Cost: [0],
      Status: [1],
      Expiry: [null, Validators.required],
      Enterexpiryvalue: [null, Validators.required],
      StockTypes: [null],
      Weightingrams: [0],
      DetergentType: [0],
      Decontype: [0],
      Passthrough: [false],
      Fastrack: [false],
      TempOfWater: [''],
      DeconIndicatorType: [null],
      DeconIndicatorRequired: [false],
      LoanFrom: [null],
      LoanOn: [null],
      ReturnDate: [null],
      ReceivedBy: [null],
      DisinfectionType:[1],
      IsUltrasonic:[null],
      UltrIndicatorrequired: [false],
      UltrIndicatorType: [null],
      OneSourceIFUURL:[''],
      IFU:[''],
      IFUType:['1'],
      IFUfile:[''],
      SpecialInstruction:[],
      SetSpecialInstruction:[] ,
      BiologicalIndicatorrequired:[]
      // Expiry: [null],
      // Enterexpiryvalue: [null],
    })
  }
  selected() {
    this.setaddForm.get('Enterexpiryvalue').setValue("INDEFINITE SHELF LIFE UNTIL DAMAGED OR OPENED OR WET");
    this.eventid = 2;
    this.setaddForm.get('Enterexpiryvalue').setValidators(Validators.required);
    this.setaddForm.get('Enterexpiryvalue').updateValueAndValidity();
  }
  unselected() {
    this.setaddForm.get('Enterexpiryvalue').setValue("");
    this.eventid = 1;
    this.setaddForm.get('Enterexpiryvalue').setValidators(Validators.required);
    this.setaddForm.get('Enterexpiryvalue').updateValueAndValidity();
  }
  uncheck(event)
  {
    debugger;
    
    if(event==false)
    {
      this.typeid1=2;
      // this.setaddForm.get('DeconIndicatorType').reset();
      this.setaddForm.get('DeconIndicatorType').setValidators(null);
      this.setaddForm.get('DeconIndicatorType').updateValueAndValidity();

    }
    else
    {
      this.typeid1=1;
      this.setaddForm.get('DeconIndicatorType').setValidators(Validators.required);
      this.setaddForm.get('DeconIndicatorType').updateValueAndValidity();
    }
  
  }
  unchecked(event)
  {
    if(event==false)
    {
      this.typeid=2;
      // this.setaddForm.get('DeconIndicatorType').reset();
      this.setaddForm.get('IndicatorType').setValidators(null);
      this.setaddForm.get('IndicatorType').updateValueAndValidity();

    }
    else
    {
      this.typeid=1;
      this.setaddForm.get('IndicatorType').setValidators(Validators.required);
      this.setaddForm.get('IndicatorType').updateValueAndValidity();
    }
  
  }
  UltrasonicIndicatorRequiredChanged(event) {
    if (event == false) {
      this.setaddForm.get('UltrIndicatorType').setValidators(null);
    }
    else {
      this.setaddForm.get('UltrIndicatorType').setValidators(Validators.required);
    }
    this.setaddForm.get('UltrIndicatorType').updateValueAndValidity();

  }
  DisinfectionTypeChange() {
    this.uncheck(false);
  }
  IsUltrasonicChanged(val) {
    if (val == false) {
      this.setaddForm.get('UltrIndicatorType').setValue(null);
      this.setaddForm.get('UltrIndicatorrequired').setValue(false);
      // this.UltrasonicIndicatorRequiredChanged(false);
    }
  }
  GetActiveUsers(): any {
    // let module = this.InstrumentId !=null ? "IP": '';

    // let InstrumentId = this.InstrumentId !=null ? this.InstrumentId:  '';
    this.userservice.getActiveEditUsers('','').subscribe(resp => {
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
  }
  OnReceivedSelect(event: TypeaheadMatch) {
    this.ReceivedById = event.item.id;
  }
  GetCustomers(): any {
    this.setservice.GetCustomers().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.CustomerList = resp.data;
      }
      else {
        this.CustomerList = [];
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
  GetDepartments(): any {
    this.setservice.GetDepartments().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.DepartmentList = resp.data;
      }
      else {
        this.DepartmentList = [];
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
    this.categoryservice.getAllSpecification().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.specificationlistList = resp.data;
      }
      else {
        this.specificationlistList = [];
      }
    })
  }
  GetStatus(): any {
    this.setservice.GetSetStatus().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.statuslist = resp.data;
      }
      else {
        this.statuslist = [];
      }
    })
  }
  onValueChange() {
    debugger;
    if (this.setaddForm.get('Purchasedon').valid && this.setaddForm.get('Purchasedon').value != null && this.setaddForm.get('Purchasedon').value != "") {
      const _combine = combineLatest(
       this.modalService.onHide
      ).subscribe(() => this.changeDetection.markForCheck());
      this.subscriptionTimePicker.push(
        this.modalService.onHide.subscribe(() => {
          debugger;
          let dateValue: Date = this.setaddForm.get('Purchasedon').value;
          var hrs = this.homeService.CurrentTime.hrs;
          var min   = this.homeService.CurrentTime.min;
           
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
  GetSettype(): any {
    this.setservice.GetSetType().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.settypelist = resp.data;
      }
      else {
        this.settypelist = [];
      }
    })
  }
  OnPurchasedByChange(event){
    //  let value = this.machineForm.get('PurchasedOn').value;
    if (!this.UserList.includes(event)) {
      this.setaddForm.get('Purchasedby').setValue(null);
    }
  }
  OnReceivedByChange(event) {
    if (!this.UserList.includes(event)) {
      this.setaddForm.get('Purchasedby').setValue(null);
    }
  }
  Save() {
    
    if (this.setaddForm.valid && (this.seterrormessage==null || this.seterrormessage=='')) {
      //this.setaddForm.value.Decontype = this.selectedDeconTypes.map(a => a.id).toString();
      let value = this.setaddForm.value;
      if (value.UltrIndicatorType == "null" || value.UltrIndicatorType == null)
        value.UltrIndicatorType = "";

      if (value.DeconIndicatorType == "null" || value.DeconIndicatorType == null)
        value.DeconIndicatorType = "";

      //if (value.Cost != 0.00 && value.Enterexpiryvalue != 0 && value.Weightingrams != 0) {
        this.loader.show();
        value.Purchasedon = value.Purchasedon != null && value.Purchasedon != "" ? this.datepipe.transform(value.Purchasedon, this.homeservice.SystemDateFormats.serverDateFormat) : null;
        value.Purchasedby = this.selectedUser;
        value.ImageName = this.imgurl;
        value.ReceivedBy = this.ReceivedById;
        if (this.ShowLonerDetails == true) {
          value.LoanOn = value.LoanOn != null && value.LoanOn != "" ? this.datepipe.transform(value.LoanOn, this.homeservice.SystemDateFormats.serverDateFormat) : null;
          value.ReturnDate = value.ReturnDate != null && value.ReturnDate != "" ? this.datepipe.transform(value.ReturnDate, this.homeservice.SystemDateFormats.serverDateFormat) : null;
        }
        let formdata = new FormData();
       if (this.SelectedFiles.length > 0) {
          for (var i = 0; i < this.SelectedFiles.length; i++) {
            formdata.append("file", this.SelectedFiles[i], this.SelectedFiles[i].name)
          }
        }
        for (var key in value) {
          if (value[key] == null) {
            continue;
          }
          formdata.append(key, value[key]);
        }
        console.log(formdata);
        this.setservice.savesets(formdata).subscribe(resp => {
          this.loader.hide();
          if (resp.status == Status.Success){
            this.alertservice.ShowSuccessAlert(resp.message);
            this.setaddForm.reset();
            this.router.navigateByUrl("/private/viewinstrument/" + resp.data)
          }
          else {
            this.alertservice.ShowErrorAlert(resp.message);
          }
        });
     // }
    }
    else {
      // Object.values(this.setaddForm.controls).forEach((ele) => {
      //   ele.markAsTouched();
      // })
        let obj = this.setaddForm.controls;
      Object.keys(obj).map(
        function(e){
          return obj[e]
        }
      ).forEach((ele)=>{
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


  
  
  changeValue($event: any) {
    //console.log(this.multiSelect);
    //alert(JSON.stringify(this.multiSelect));
  }
  TakePicture() {
    const _combine = combineLatest(
      this.modalService.onHide

    ).subscribe(() => this.changeDetection.markForCheck());

    this.takePictureSubscription.push(
      this.modalService.onHide.subscribe(() => {
      })
    );

    const initialState = {
      header: "Take Picture",
      itemId: "",
      outputAsBase64: false,
    };
    this.bsModalRefDiscard = this.modalService.show(TakePictureComponent, { initialState, class: 'add_incident_modal modal-lg' });
    
  }

  canDeactivate(): Observable<boolean> | boolean {
    if (this.setaddForm.dirty) {
      return this.alertservice.PageLeaveConfirmation();
    }
    return true;
  }



  changeIFU(value:any){
    
    this.setaddForm.get('OneSourceIFUURL').setValue('');
    this.setaddForm.get('IFUType').setValue(value);
    this.fileErrorMessage = ""
  }


  upload(event: any) {
    if(event.target.files[0].size > 20971520){
      this.ifufileset.nativeElement.value = ''
      this.fileErrorMessage = "* File Size is too large, please upload file of size up to 20 MB"
      return 
    }

    this.fileErrorMessage = ""
    if (event.target.files.length > 0) {
      this.setaddForm.patchValue({
        IFUfile: event.target.files[0],
      })
    }
  }

  onSetChange() {   
    let setValue = this.setaddForm.get('Name');
    // if(event.target.value == null)
    // {
    //   this.categoryerrormessage= null;
    // }
    if (setValue.valid) {
      this.setservice.CheckSet(setValue.value).subscribe(resp => {
        if (resp.status == Status.Success) {
          if(resp.message!=null)
          this.seterrormessage = resp.message;
         // this.categoryForm.get('Categoryname').reset();
        }
        else {
          this.seterrormessage = null;
        }
      })
    }
  }

}


