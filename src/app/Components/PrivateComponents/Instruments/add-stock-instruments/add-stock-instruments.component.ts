import { Component, ViewChild, ElementRef, ChangeDetectorRef, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, Validators, FormControl } from '@angular/forms';
import { UserService } from '../../../../Services/user.service';
import { Status } from '../../../../Models/response-model';
import { TypeaheadMatch, BsModalRef } from 'ngx-bootstrap';
import { InstrumentService } from '../../../../Services/instrument.service';
import { CategoryService } from '../../../../Services/category.service';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { Router } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { MachineService } from '../../../../Services/machine.service';
import { HomeService } from '../../../../Services/home.service';
import { UtilitiesService } from '../../../../Helpers/utilities.service';
import { TimePickComponent } from '../../time-pick/time-pick.component';
import { BsModalService, ModalDirective } from 'ngx-bootstrap/modal';
import { combineLatest, Subscription } from 'rxjs';
import { DatePipe, formatDate } from '@angular/common';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';
import { debug } from 'util';
import { environment } from '../../../../../environments/environment';

@Component({
  selector: 'app-add-stock-instruments',
  templateUrl: './add-stock-instruments.component.html',
  styleUrls: ['./add-stock-instruments.component.css']
})
export class AddStockInstrumentsComponent implements OnInit {
  @ViewChild('datePicker') datePicker: ElementRef;
  
  @ViewChild('instruifuaddstockfile') instruifuaddstockfile: ElementRef;

  public endpointurl = environment.apiEndpoint;
  InstrumentId: any;
  InventoryTypeId: any;
  purchaseid: any;
  id: any;
  AddStockForm: FormGroup
  UserList: any[] = [];
  selectedUser: any;
  purchaesdByUser: string;
  statuslist: any;
  bsdatepickerConfig;
  getinstrument;
  vendorsList: any;
  minPPMDate: Date;
  madPurchaseDate: Date = new Date();
  eventid: number;
  minDate: Date;
  subscriptionTimePicker: any[] = [];
  bsTimePickedModal: BsModalRef;
  UserPermision: any;
  Locations: any[] = [];
  cansubmit  : boolean ;
  fileURL:string;
  UserPermisionButton:any;
  fileErrorMessage:any;
  // isAddMode  : boolean= true;
  constructor(private formBuilder: FormBuilder, private userservice: UserService, private instrumentservice: InstrumentService,
    private categoryservice: CategoryService, private alertservice: CommonAlertService, private bsmodalRef: BsModalRef, private router: Router, private loader: NgxSpinnerService,
    private datepipe: DatePipe, private machineservice: MachineService,
     private changeDetection: ChangeDetectorRef,
      private modalService: BsModalService,
       public homeService: HomeService,
        private utilities: UtilitiesService,
        private fn: SingltonserviceService) {
    this.CreateAddStockForm();
    this.minDate = new Date();
    this.minDate.setDate(this.minDate.getDate() - 365 * 100);
    // this.UserPermision=fn.GetObjectByName('Instruments');
    this.UserPermisionButton=fn.GetObjectByMenuName('Instruments'); 
  }
  ngOnInit() {
    this.eventid = 2;
    console.log(this.InstrumentId)
    console.log(this.InventoryTypeId)
    // if(this.InventoryTypeId != 1){
    //   this.cansubmit = false;
    //   this.AddStockForm.disable()
    // }
   if(this.InventoryTypeId==0){
    this.AddStockForm.disable();
   }
   
    // this.addLocationFieldsInFrom();
    this.GetStatus();
    this.GetVendors();
    this.bsdatepickerConfig = Object.assign({}, { containerClass: 'theme-dark-blue', dateInputFormat: 'DD-MM-YYYY hh:mm A' });
    this.GetActiveUsers();
    
    debugger
    if (this.id != '' && this.id != null) {
      this.AddStockForm.get('Status').setValidators(null);
      this.AddStockForm.get('Status').updateValueAndValidity();
      this.GetStockById();
    }
    this.GetLocations();
  }
  GetVendors(): any {
    this.machineservice.GetVendors().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.vendorsList = resp.data;
      }
      else {
        this.vendorsList = [];
      }
    })
  }
  CreateAddStockForm(): any {
    this.AddStockForm = this.formBuilder.group({
      Vendor: [null, Validators.required],
      Vendorcatlogno: [null],
      Purchasedby: [null, Validators.required],
      Purchasedon: [null, Validators.required],
      Cost: [null],
      Status: [1],
      // Expiry: [null],
      Enterexpiryvalue: [null],
      Quantity: [null, Validators.required],
      Comment: [''],

      // 21-11-22
      Dimensions:[''],
      Weight:[''],
      IFU:[''],
      IFUURLorDoc: [''],
      IFUType:['1'],
      IFUfile:[''],
      Department:[''],
      Customer:[''],
      PurchaseByManualUser :['']
    })
    
  }


  EditMode() {
    this.cansubmit = true;
    this.AddStockForm.enable();

  }
  addLocationFieldsInFrom() {
    if (this.InventoryTypeId == 1) {
      this.AddStockForm.addControl("Location", new FormControl('', Validators.required));
      this.AddStockForm.addControl("RackNo", new FormControl('', Validators.required));
      this.AddStockForm.addControl("ShelfNo", new FormControl('', Validators.required));
    }
  }
  onValueChange() {
    debugger;
    if (this.AddStockForm.get('Purchasedon').valid && this.AddStockForm.get('Purchasedon').value != null && this.AddStockForm.get('Purchasedon').value != "") {
      const _combine = combineLatest(
        this.modalService.onHide

      ).subscribe(() => this.changeDetection.markForCheck());
      this.subscriptionTimePicker.push(
        this.modalService.onHide.subscribe(() => {
          debugger;
          let dateValue: Date = this.AddStockForm.get('Purchasedon').value;
          var hrs = this.homeService.CurrentTime.hrs;
          var min = this.homeService.CurrentTime.min;
          dateValue.setHours(hrs);
          dateValue.setMinutes(min);
          this.AddStockForm.get('Purchasedon').setValue(dateValue);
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
  onSelect(event: TypeaheadMatch) {
    this.selectedUser = event.item.id;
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
  Save() {
    debugger
    if (this.AddStockForm.valid) {
      this.loader.show();
      let value = this.AddStockForm.value;

      value.PurchaseByManualUser=value.Purchasedby;    
      let userId = this.UserList.find(x => x.name == value.PurchaseByManualUser);
      if(!userId){
      this.selectedUser=0;
      }

      value.Purchasedby = this.selectedUser;
      value.InstrumentId = this.InstrumentId;
      value.Id = this.id;
      let formData=new FormData();
      value.Purchasedon = value.Purchasedon != null && value.Purchasedon != "" ? this.datepipe.transform(value.Purchasedon, this.homeService.SystemDateFormats.serverDateFormat) : null;
      for (var key in value) {
            
        if (value[key] == null) {
          continue;
        }
        formData.append(key, value[key]);
      }
     
      // formData.append("IFUfile",  this.AddStockForm.controls['IFUfile'].value);
      debugger
      
      if (this.id != null && this.id != "") {
        value.categoryId = this.id;
        this.instrumentservice.EditStock(formData).subscribe(resp => {
          this.loader.hide();
          if (resp.status == Status.Success) {
            this.bsmodalRef.hide();
            this.alertservice.ShowSuccessAlert(resp.message);
            this.router.navigateByUrl("/private/instrumentedit/" + this.InstrumentId);
          }
          else {
            this.bsmodalRef.hide();
            this.alertservice.ShowErrorAlert(resp.message);
          }
        });
      }
      else {
        this.instrumentservice.AddStock(formData).subscribe(resp => {
          this.loader.hide();
          if (resp.status == Status.Success) {
            this.bsmodalRef.hide();
            this.alertservice.ShowSuccessAlert(resp.message);
            //this.router.navigateByUrl("/private/instrumentedit/"+this.InstrumentId)
          }
          else {
            this.bsmodalRef.hide();
            this.alertservice.ShowErrorAlert(resp.message);
          }
        });
      }
    }
    else {
      // Object.values(this.AddStockForm.controls).forEach((ele) => {
      //   ele.markAsTouched();
      // })
      let obj = this.AddStockForm.controls;
      Object.keys(obj).map(
        function (e) {
          return obj[e]
        }
      ).forEach((ele) => {
        ele.markAsTouched();
      })
    }
  }
  ifuuFileName
  fileURLl
  GetStockById() {
    this.instrumentservice.GetEditStock(this.id, this.InstrumentId).subscribe((resp) => {
      if (resp.status == Status.Success) {
        this.getinstrument = resp.data;
        this.AddStockForm.get('Vendor').setValue(this.getinstrument.vendorName);
        this.AddStockForm.get('Vendorcatlogno').setValue(this.getinstrument.vendorCatalogNo);
        this.AddStockForm.get('Purchasedby').setValue(this.getinstrument.purchasedByName);
        this.AddStockForm.get('Purchasedon').setValue(this.getinstrument.purchasedOn != null && resp.data.purchasedOn != '' ? new Date(resp.data.purchasedOn) : null);
        this.AddStockForm.get('Cost').setValue(this.getinstrument.cost);
        this.AddStockForm.get('Status').setValue(this.getinstrument.status);
        // this.AddStockForm.get('Expiry').setValue(this.getinstrument.expiryType.toString());
        // this.AddStockForm.get('Enterexpiryvalue').setValue(this.getinstrument.expiryValue);
        this.AddStockForm.get('Quantity').setValue(this.getinstrument.quantity);
        this.AddStockForm.get('Comment').setValue(this.getinstrument.comment);
        
        this.AddStockForm.get('Dimensions').setValue(this.getinstrument.dimension);
        this.AddStockForm.get('Weight').setValue(this.getinstrument.weight);
        
        this.AddStockForm.get('Customer').setValue(this.getinstrument.customerName);
        this.AddStockForm.get('IFUURLorDoc').setValue(this.getinstrument.ifuurLorDoc);
        this.AddStockForm.get('IFUType').setValue(this.getinstrument.purchaseIFUType);
        this.AddStockForm.get('Department').setValue(this.getinstrument.departmentName);
        if(this.getinstrument.purchaseIFUType=="2"){
          this.fileURL=this.getinstrument.ifuurLorDoc;
        }
        
        // if(this.fileURL!=null && this.fileURL!="")
        // {
        //   this.fileURL=this.fileURL.length>20?this.fileURL.substring(0,20)+"..":this.fileURL;
        // }
        
        if(resp.data.purchaseIFUType == 2){
          // debugger
          this.fileURL=this.getinstrument.ifuurLorDoc;
        if(this.fileURL!=null && this.fileURL!="")
        {
          if(this.fileURL.includes('-')){
          let fileName =this.fileURL.split('-')
          this.ifuuFileName= fileName[0]
          } else if(!this.fileURL.includes('-')){
            let fileName =this.fileURL.split('.')
            this.ifuuFileName= fileName[0]
          }
        }
      } else if(resp.data.purchaseIFUType == 1){
        this.fileURLl=this.getinstrument.ifuurLorDoc;
      }
       

        console.log(resp);
        this.selectedUser = this.getinstrument.purchasedBy;
      }
      else {
        // this.operatorTypes = [];
      }
    });
  }
  Cancel() {
    this.AddStockForm.reset();
    this.bsmodalRef.hide();
    this.router.navigateByUrl("/private/instrumentedit/" + this.InstrumentId);
  }
  selected() {
    this.AddStockForm.get('Enterexpiryvalue').setValue("INDEFINITE SHELF LIFE UNTIL DAMAGED OR OPENED OR WET");
    this.eventid = 2;
    this.AddStockForm.get('Enterexpiryvalue').setValidators(null);
    this.AddStockForm.get('Enterexpiryvalue').updateValueAndValidity();
  }
  unselected() {
    this.AddStockForm.get('Enterexpiryvalue').setValue("");
    this.eventid = 1;
    this.AddStockForm.get('Enterexpiryvalue').setValidators(null);
    this.AddStockForm.get('Enterexpiryvalue').updateValueAndValidity();
  }
  OnPurchasedByChange(event) {
    //  let value = this.machineForm.get('PurchasedOn').value;
    // if (!this.UserList.includes(event)) {
    //   this.AddStockForm.get('Purchasedby').setValue(null);
    // }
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



  // 21-11-22
  changeIFU(value:any){
    
    //this.AddStockForm.get('OneSourceIFUURL').setValue('');
    this.AddStockForm.get('IFUURLorDoc').setValue('');
    
    this.AddStockForm.get('IFUType').setValue(value);
    this.fileErrorMessage=""
  }

  upload(event: any) {
    if(event.target.files[0].size > 20971520){
      
      this.instruifuaddstockfile.nativeElement.value = ''
      this.fileErrorMessage = "* File Size is too large, please upload file of size up to 20 MB"
      return 
    }
    this.fileErrorMessage = ""
    if (event.target.files.length > 0) {
      this.AddStockForm.patchValue({
        IFUfile: event.target.files[0],
      })
    }
  }
  downloadifuurl(url){
    window.open(url,"_blank")
  }
  downloadFileDoc(file) {
    debugger
   
    window.open(this.endpointurl + "/home/getdownloadfileinstrument?fileName=" + file, "_blank");
       //window.open(this.endpointurl.replace("api","") + "/AppData/Images/MachineInventory/"+file, "_blank");
     
   }

}
