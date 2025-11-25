import { Component, OnInit, ElementRef, ViewChild, ChangeDetectorRef } from '@angular/core';
import { MissingService } from '../../../../Services/missing.service';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Status } from '../../../../Models/response-model';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { UserService } from '../../../../Services/user.service';
import { TypeaheadMatch, BsDatepickerConfig, BsModalService } from 'ngx-bootstrap';
import { DatePipe } from '@angular/common';
import { NgxSpinnerService } from 'ngx-spinner';
import { HomeService } from '../../../../Services/home.service';
import { TimePickComponent } from '../../time-pick/time-pick.component';
import { combineLatest } from 'rxjs';
import { UtilitiesService } from '../../../../Helpers/utilities.service';
import { ActivatedRoute ,Router} from '@angular/router';
import { Location } from '@angular/common';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';
import { Observable} from 'rxjs';
@Component({
  selector: 'app-missing-entry',
  templateUrl: './missing-entry.component.html',
  styleUrls: ['./missing-entry.component.css']
})
export class MissingEntryComponent implements OnInit {
  @ViewChild('datePicker') datePicker  : ElementRef ;

  missingInstrumentForm: FormGroup;
  loginUser: any;
  missingLocation: any[] = [];
  selectedUser = '';
  userList: any;
  barcodeDetails: any;
  bsdatepickerConfig: Partial<BsDatepickerConfig>;
  maximumDate: Date = new Date();
  barcodeErr: any;
  availableQty: any;
  subscriptionTimePicker: any[] = [];
  bsTimePickedModal: any;
  barcode: any;
  UserPermision: any;
  UserPermisionButton:any;
  constructor(private missingService: MissingService,
    private alertservice: CommonAlertService,
    private router: Router,
    private fb: FormBuilder,
    private userService: UserService,
    private datepipe: DatePipe,
    private loader : NgxSpinnerService,private homeService: HomeService,   private modalService: BsModalService, private changeDetection: ChangeDetectorRef,
    private utilities: UtilitiesService,
    private route: ActivatedRoute,
    private location:Location,
    private fn: SingltonserviceService) { 
      // this.UserPermision=fn.GetObjectByName('Missing');
      this.UserPermisionButton=fn.GetObjectByMenuName('Missing');
    }

  ngOnInit() {
    this.bsdatepickerConfig = Object.assign({}, { containerClass: 'theme-dark-blue', dateInputFormat: 'DD-MM-YYYY hh:mm A' });
    let user = this.userService.GetUserData();
    if (user) {
      this.loginUser = user.userrecord;
    }
    this.getUserList();
    this.getMissingLocations();
    this.createMissingForm();
    this.route.queryParams.subscribe(params => {
      // this.Lotnumber = params["lotnumber"];
      // this.Loadedon = params["lodedon"];
      if (params["BarCode"] != undefined) {
        this.barcode = params["BarCode"];
      }
      if (this.barcode != "" && this.barcode != null) {

        this.missingInstrumentForm.get('itemBarCode').setValue(this.barcode);
        this.getByBarcode(this.barcode);
       }
     
     
    });
    if(this.loginUser){
      let logedInUserName = this.loginUser.FirstName + " " + this.loginUser.LastName
      this.missingInstrumentForm.get('missingReportedBy').setValue(logedInUserName);
    }
  }

  createMissingForm() {
    this.missingInstrumentForm = this.fb.group({
      missingLocationId: [null, Validators.required],
      itemBarCode: [null, Validators.required],
      missingSince: [null, Validators.required],
      missingReportedBy: [null],
      quantity: [null],
      description: [null],
      createdBy: [null],
    })
  }

  selectValidation(event) {
    if (!this.selectedUser) {
      this.missingInstrumentForm.get('missingReportedBy').setValue(null);
    }
  }

  save() {
    debugger
    if (this.missingInstrumentForm.valid) {
      this.loader.show();
      this.missingInstrumentForm.value.missingSince = this.missingInstrumentForm.value.missingSince != null && this.missingInstrumentForm.value.missingSince != "" ? this.datepipe.transform(this.missingInstrumentForm.value.missingSince, this.homeService.SystemDateFormats.serverDateFormat) : null;
      // this.missingInstrumentForm.value.missingReportedBy = this.selectedUser;
      this.missingInstrumentForm.value.missingReportedBy = this.loginUser.Id;
      this.missingInstrumentForm.value.createdBy = this.loginUser.Id;
      this.missingService.addMissing(this.missingInstrumentForm.value).subscribe(resp => {
        this.loader.hide();
        debugger
        if (resp.status == Status.Success) {

          this.alertservice.ShowSuccessAlert(resp.message);
          this.missingInstrumentForm.reset();
          this.router.navigateByUrl("/private/missingList")
        }
        else {
          this.alertservice.ShowErrorAlert(resp.message);
        }
      });
    }
    else {
      // Object.values(this.missingInstrumentForm.controls).forEach((ele) => {
      //   ele.markAsTouched();
      // })
      let obj = this.missingInstrumentForm.controls;
      Object.keys(obj).map(
        function(e){
          return obj[e]
        }
      ).forEach((ele)=>{
        ele.markAsTouched();
      })
    }
  }

  getMissingLocations() {
    //this.missingService.getMissingLocations().subscribe(resp => {
    this.homeService.getAllLocationsForDropDown().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.missingLocation = resp.data;
      }
      else {
        this.missingLocation = [];
      }
    });
  }

  getUserList() {
    this.userService.getActiveUsers().subscribe(res => {
      if (res.status == Status.Success) {
        this.userList = res.data;
      }
      else {
        this.userList = [];
      }
    });
  }

  getByBarcode(barcode) {
    if (this.missingInstrumentForm.get('itemBarCode').value) {
      this.missingService.getByBarcodeForMissing(barcode).subscribe(res => {
        if (res.status == Status.Success) {
          this.barcodeDetails = res.data;
          this.availableQty = this.barcodeDetails.availableQty;
          console.log( this.barcodeDetails)
          // if ((this.barcodeDetails.itemType === 1) || (this.barcodeDetails.itemType === 2 && this.barcodeDetails.inventoryTypeId === 1)) {

          //   if (this.barcodeDetails.statusId !== 1) {
          //     this.missingInstrumentForm.get('itemBarCode').setErrors({ barcodeidCheck: true });
          //   }
          // }
        } else {
          console.log(res);
          this.barcodeErr = res.message;
          if (!res.data) {
            this.missingInstrumentForm.get('itemBarCode').setErrors({ barcodeErrors: true });
          }
  
        }
      });
    }
   
  }

  onSelect(event: TypeaheadMatch) {
    this.selectedUser = event.item.id;
  }

  Cancel(){
    this.location.back()

  }
  onValueChange(){

    if(this.missingInstrumentForm.get('missingSince').valid && this.missingInstrumentForm.get('missingSince').value !=null)
    {

      const _combine = combineLatest(
        this.modalService.onHide
  
      ).subscribe(() => this.changeDetection.markForCheck());
  
      this.subscriptionTimePicker.push(
        this.modalService.onHide.subscribe(() => {
          debugger;
          let dateValue : Date = this.missingInstrumentForm.get('missingSince').value;

          var hrs = this.homeService.CurrentTime.hrs;
          var min   = this.homeService.CurrentTime.min;
           
          dateValue.setHours(hrs);
          dateValue.setMinutes(min);

          this.missingInstrumentForm.get('missingSince').setValue(dateValue);
          this.datePicker.nativeElement.value= this.datepipe.transform(dateValue,'dd-MM-yyyy hh:mm aa');
        })
      );
  
      this.bsTimePickedModal = this.modalService.show(TimePickComponent
        , {  class: 'time_picker_model',  backdrop: true,
        ignoreBackdropClick: true, keyboard: false });
    }

  }
  

  canDeactivate(): Observable<boolean> | boolean {
    if (this.missingInstrumentForm.dirty) {
      return this.alertservice.PageLeaveConfirmation();
    }
    return true;
  }
}
