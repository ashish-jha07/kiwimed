import { Component, OnInit, ElementRef, ViewChild, ChangeDetectorRef } from '@angular/core';
import { FormGroup, Validators, FormBuilder } from '@angular/forms';
import { UserService } from '../../../../Services/user.service';
import { Status } from '../../../../Models/response-model';
import { MissingService } from '../../../../Services/missing.service';
import { TypeaheadMatch, BsDatepickerConfig, BsModalService } from 'ngx-bootstrap';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { DatePipe } from '@angular/common';
import { DamagedService } from '../../../../Services/damaged.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { HomeService } from '../../../../Services/home.service';
import { combineLatest } from 'rxjs/internal/observable/combineLatest';
import { TimePickComponent } from '../../time-pick/time-pick.component';
import { UtilitiesService } from '../../../../Helpers/utilities.service';
import { ActivatedRoute ,Router} from '@angular/router';
import { Location } from '@angular/common';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';
import {Observable} from 'rxjs';
import { DomSanitizer } from '@angular/platform-browser';
@Component({
  selector: 'app-entry-damaged',
  templateUrl: './entry-damaged.component.html',
  styleUrls: ['./entry-damaged.component.css']
})
export class EntryDamagedComponent implements OnInit {
  @ViewChild('datePicker') datePicker  : ElementRef ;

  damagedInstrumentForm: FormGroup;
  userList: any[] = [];
  barcodeDetails: any;
  selectedUser: any;
  loginUser: any;
  bsdatepickerConfig: Partial<BsDatepickerConfig>;
  maximumDate: Date = new Date();
  barcodeErr: any;
  availableQty: any;
  damagelocations: any[] =[];
  bsTimePickedModal: any;
  subscriptionTimePicker: any[]=[];
  barcode: any;
  UserPermision: any;
  purchaesdByUser: boolean;
  logedInUserName : string
  UserPermisionButton:any;
  constructor(private fb: FormBuilder,
    private userService: UserService,
    private missingService: MissingService,
    private alertservice: CommonAlertService,
    private router: Router,
    private datepipe: DatePipe,
    private damagedService: DamagedService,
    private loader: NgxSpinnerService,private homeService: HomeService,
    private modalService: BsModalService, private changeDetection: ChangeDetectorRef, private utilities: UtilitiesService
    ,private route: ActivatedRoute,private location:Location,
    private fn: SingltonserviceService,public domSanitizer: DomSanitizer) { 

      // this.UserPermision=fn.GetObjectByName('Damaged');
      this.UserPermisionButton=fn.GetObjectByMenuName('Damaged');
    }

  ngOnInit() {
    this.bsdatepickerConfig = Object.assign({}, { containerClass: 'theme-dark-blue',  dateInputFormat: 'DD-MM-YYYY hh:mm A' });
    let user = this.userService.GetUserData();
    if (user) {
      this.loginUser = user.userrecord;      
    }

    // let userdata = this.userService.GetUserData();
    // if (userdata != null) {
    //   this.name = userdata.userrecord.FirstName + " " + userdata.userrecord.LastName
    //   this.imageName = userdata.userrecord.ImageName;
    //   if (this.imageName) {
    //     this.loadUserImage();
    //   }
    // }

    this.getUserList();
    this.createMissingForm();
    this.getDamagedLocation();
    this.route.queryParams.subscribe(params => {
      // this.Lotnumber = params["lotnumber"];
      // this.Loadedon = params["lodedon"];
      if (params["BarCode"] != undefined) {
        debugger;
        this.barcode = params["BarCode"];
      }
      if (this.barcode != "" && this.barcode != null) {

       this.damagedInstrumentForm.get('itemBarCode').setValue(this.barcode);
      this.getByBarcode(this.barcode);
      }
     
     
    });

if(this.loginUser){
  this.logedInUserName = this.loginUser.FirstName + " " + this.loginUser.LastName
  console.log(this.loginUser.FirstName, "Test");
  this.damagedInstrumentForm.get('reportedBy').setValue(this.logedInUserName);
}

    
  }
  // name
  selectValidation(event) {
    if (!this.selectedUser) {
      this.damagedInstrumentForm.get('reportedBy').setValue(null);
    }
  }

  createMissingForm() {
    this.damagedInstrumentForm = this.fb.group({
      itemBarCode: ['', Validators.required],
      damagedOn: ['', Validators.required],
      damageLocation : ['0',Validators.required],
      reportedBy: ['', Validators.required],
      quantity: [''],
      comment: [''],
      createdBy: [''],
    })
  }

  Cancel(){
    this.location.back()

  }
  getDamagedLocation() {
    //this.missingService.getMissingLocations().subscribe(resp => {
    this.homeService.getAllLocationsForDropDown().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.damagelocations = resp.data;
      }
      else {
        this.damagelocations = [];
      }
    });
  }


  save() {
    if (this.damagedInstrumentForm.valid) {
      this.loader.show();
      this.damagedInstrumentForm.value.damagedOn = this.damagedInstrumentForm.value.damagedOn != null && this.damagedInstrumentForm.value.damagedOn != "" ? this.datepipe.transform(this.damagedInstrumentForm.value.damagedOn, this.homeService.SystemDateFormats.serverDateFormat) : null;
      // this.damagedInstrumentForm.value.reportedBy = this.selectedUser;
      this.damagedInstrumentForm.value.reportedBy = this.loginUser.Id
      this.damagedInstrumentForm.value.createdBy = this.loginUser.Id;
      this.damagedService.addDamaged(this.damagedInstrumentForm.value).subscribe(resp => {
        this.loader.hide();
        if (resp.status == Status.Success) {
          this.alertservice.ShowSuccessAlert(resp.message);
          this.damagedInstrumentForm.reset();
          this.router.navigateByUrl("/private/damagedRepairList")
        }
        else {
          this.alertservice.ShowErrorAlert(resp.message);
        }
      });
    }
    else {
      // Object.values(this.damagedInstrumentForm.controls).forEach((ele) => {
      //   ele.markAsTouched();
      // })
      let obj = this.damagedInstrumentForm.controls;
      Object.keys(obj).map(
        function(e){
          return obj[e]
        }
      ).forEach((ele)=>{
        ele.markAsTouched();
      })
    }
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
   
    if (this.damagedInstrumentForm.get('itemBarCode')  ) {
      this.missingService.getByBarcode(barcode.trim()).subscribe(res => {
        debugger
        if (res.status == Status.Success) {
          this.barcodeDetails = res.data;
          this.availableQty = this.barcodeDetails.availableQty;
          console.log(this.barcodeDetails);

          if ((this.barcodeDetails.itemType === 1) || (this.barcodeDetails.itemType === 2 && this.barcodeDetails.inventoryTypeId === 1)) {

            if (this.barcodeDetails.statusId !== 1) {
              this.damagedInstrumentForm.get('itemBarCode').setErrors({ barcodeidCheck: true });
            }
          }
        } else {
          debugger
          this.barcodeDetails=null;
          console.log(res);
          this.barcodeErr = res.message;
          if (!res.data) {
            this.damagedInstrumentForm.get('itemBarCode').setErrors({ barcodeErrors: true });
          }

        }
      });
    }

  }

  onSelect(event: TypeaheadMatch) {
    this.selectedUser = event.item.id;
  }


  onValueChange(){

   
if(this.damagedInstrumentForm.get('damagedOn').valid && this.damagedInstrumentForm.get('damagedOn').value !=null && this.damagedInstrumentForm.get('damagedOn').value !=""){
  const _combine = combineLatest(
    this.modalService.onHide

  ).subscribe(() => this.changeDetection.markForCheck());

  this.subscriptionTimePicker.push(
    this.modalService.onHide.subscribe(() => {
      debugger;
      let dateValue : Date = this.damagedInstrumentForm.get('damagedOn').value;
      var hrs = this.homeService.CurrentTime.hrs;
      var min   = this.homeService.CurrentTime.min;
       
      dateValue.setHours(hrs);
      dateValue.setMinutes(min);

      this.damagedInstrumentForm.get('damagedOn').setValue(dateValue);
      this.datePicker.nativeElement.value= this.datepipe.transform(dateValue,'dd-MM-yyyy hh:mm aa');
    })
  );

  this.bsTimePickedModal = this.modalService.show(TimePickComponent
    , { class: 'time_picker_model',backdrop: true,
    ignoreBackdropClick: true, keyboard: false  });
}
  
  }

  canDeactivate(): Observable<boolean> | boolean {
    if (this.damagedInstrumentForm.dirty) {
      return this.alertservice.PageLeaveConfirmation();
    }
    return true;
  }

  // loadInstrumentImage(): any {
  //   this.homeService.GetImageUrl(ImageType.Instruments, this.ImageName).subscribe(resp => {
  //     if (resp.status == Status.Success) {
  //       this.imgurl = resp.data;
  //     }
  //   })
  // }
}
