import { Component, OnInit, ChangeDetectorRef, ViewChild, ElementRef } from '@angular/core';
import { BsModalRef, BsDatepickerConfig, TypeaheadMatch, BsModalService } from 'ngx-bootstrap';
import { FormGroup, Validators, FormBuilder } from '@angular/forms';
import { UserService } from '../../../../Services/user.service';
import { Status } from '../../../../Models/response-model';
import { DatePipe } from '@angular/common';
import { DamagedService } from '../../../../Services/damaged.service';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { Router } from '@angular/router';
import { MachineService } from '../../../../Services/machine.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { HomeService } from '../../../../Services/home.service';
import { combineLatest } from 'rxjs';
import { TimePickComponent } from '../../time-pick/time-pick.component';
import { UtilitiesService } from '../../../../Helpers/utilities.service';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';

@Component({
  selector: 'app-edit-repair-modal',
  templateUrl: './edit-repair-modal.component.html',
  styleUrls: ['./edit-repair-modal.component.css']
})
export class EditRepairModalComponent implements OnInit {
  @ViewChild('datePicker') datePicker  : ElementRef ;

  damagedInstrumentForm: FormGroup;
  userList: any[] = [];
  vendorsList: any[] = [];
  damagedDate: Date;
  bsdatepickerConfig: Partial<BsDatepickerConfig>;
  maximumDate: Date = new Date();
  loginUser: any;
  selectedUser: any;
  id: any;
  sentOnMinDate: any;
  subscriptionTimePicker: any[]=[];
  bsTimePickedModal: BsModalRef;
  bsdatepickerConfig2: Partial<BsDatepickerConfig>;
  UserPermision: any;
  UserPermisionButton:any;
  constructor(private bsmodalRef: BsModalRef,
    private fb: FormBuilder,
    private userService: UserService,
    private datepipe: DatePipe,
    private damagedService: DamagedService,
    private alertservice: CommonAlertService,
    private router: Router,
    private machineService: MachineService,
    private loader: NgxSpinnerService, private homeService: HomeService,
    private modalService: BsModalService,
     private changeDetection: ChangeDetectorRef,
     private utilities: UtilitiesService,
     private fn: SingltonserviceService
    ) {
      // this.UserPermision=fn.GetObjectByName('Damaged');
      this.UserPermisionButton=fn.GetObjectByMenuName('Damaged');
     }

  ngOnInit() {
    console.log(this.id);
    console.log(this.damagedDate);
    this.sentOnMinDate = new Date(this.damagedDate)
    this.bsdatepickerConfig = Object.assign({}, { containerClass: 'theme-dark-blue', dateInputFormat: 'DD-MM-YYYY hh:mm A' });
    this.bsdatepickerConfig2 = Object.assign({}, { containerClass: 'theme-dark-blue' });

    let user = this.userService.GetUserData();
    if (user) {
      this.loginUser = user.userrecord;
    }

    this.getUserList();
    this.createMissingForm();
    this.getVendors()

    if(this.loginUser){
      let logedInUserName = this.loginUser.FirstName + " " + this.loginUser.LastName
      this.damagedInstrumentForm.get('sentBy').setValue(logedInUserName);
    }
  }

  createMissingForm() {
    this.damagedInstrumentForm = this.fb.group({
      id: [''],
      sentBy: ['', Validators.required],
      vendorName: ['', Validators.required],
      sentOn: ['', Validators.required],
      expectedReceive: ['', Validators.required],
      comment: [''],
      createdBy: [''],
    })
  }

  selectValidation(event) {
    if (!this.selectedUser) {
      console.log('dasdsa')
      this.damagedInstrumentForm.get('sentBy').setValue(null);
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

  onSelect(event: TypeaheadMatch) {
    this.selectedUser = event.item.id;
  }

  save() {
    if (this.damagedInstrumentForm.valid) {
      this.loader.show();
      this.damagedInstrumentForm.value.sentOn = this.damagedInstrumentForm.value.sentOn != null && this.damagedInstrumentForm.value.sentOn != "" ? this.datepipe.transform(this.damagedInstrumentForm.value.sentOn, this.homeService.SystemDateFormats.serverDateFormat) : null;
      this.damagedInstrumentForm.value.expectedReceive = this.damagedInstrumentForm.value.expectedReceive != null && this.damagedInstrumentForm.value.expectedReceive != "" ? this.datepipe.transform(this.damagedInstrumentForm.value.expectedReceive, this.homeService.SystemDateFormats.serverDateFormat) : null;
      // this.damagedInstrumentForm.value.sentBy = this.selectedUser;
      this.damagedInstrumentForm.value.sentBy = this.loginUser.Id
      
      this.damagedInstrumentForm.value.id = this.id;
      this.damagedInstrumentForm.value.createdBy = this.loginUser.Id;
      console.log(this.damagedInstrumentForm.value);
      this.damagedService.addDamagedRepair(this.damagedInstrumentForm.value).subscribe(resp => {
        this.loader.hide();
        if (resp.status == Status.Success) {
          this.bsmodalRef.hide();

          this.alertservice.ShowSuccessAlert(resp.message);
          this.damagedInstrumentForm.reset();
          this.router.navigateByUrl("/private/damagedRepairList")
        }
        else {
          this.bsmodalRef.hide();
          this.alertservice.ShowErrorAlert(resp.message);
        }
      });
    }
    else {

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

  getVendors(): any {
    this.machineService.GetVendors().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.vendorsList = resp.data;
      }
      else {
        this.vendorsList = [];
      }
    })
  }

  cancel() {
    this.bsmodalRef.hide();
  }


  onValueChange(){

   
    if(this.damagedInstrumentForm.get('sentOn').valid && this.damagedInstrumentForm.get('sentOn').value !=null && this.damagedInstrumentForm.get('sentOn').value !=""){
      const _combine = combineLatest(
        this.modalService.onHide
    
      ).subscribe(() => this.changeDetection.markForCheck());
    
      this.subscriptionTimePicker.push(
        this.modalService.onHide.subscribe(() => {
          debugger;
          let dateValue : Date = this.damagedInstrumentForm.get('sentOn').value;
          var hrs = this.homeService.CurrentTime.hrs;
          var min   = this.homeService.CurrentTime.min;
           
          dateValue.setHours(hrs);
          dateValue.setMinutes(min);
          this.damagedInstrumentForm.get('sentOn').setValue(dateValue);
          this.datePicker.nativeElement.value= this.datepipe.transform(dateValue,'dd-MM-yyyy hh:mm aa');
        })
      );
    
      this.bsTimePickedModal = this.modalService.show(TimePickComponent
        , { class: 'time_picker_model',backdrop: true,
        ignoreBackdropClick: true, keyboard: false  });
    }
      
      }
}
