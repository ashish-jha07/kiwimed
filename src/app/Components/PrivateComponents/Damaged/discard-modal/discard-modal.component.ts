import { Component, OnInit, ChangeDetectorRef, ViewChild, ElementRef } from '@angular/core';
import { BsModalRef, BsDatepickerConfig, TypeaheadMatch, BsModalService } from 'ngx-bootstrap';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { UserService } from '../../../../Services/user.service';
import { DatePipe } from '@angular/common';
import { DamagedService } from '../../../../Services/damaged.service';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { Router } from '@angular/router';
import { Status } from '../../../../Models/response-model';
import { NgxSpinnerService } from 'ngx-spinner';
import { HomeService } from '../../../../Services/home.service';
import { combineLatest } from 'rxjs';
import { TimePickComponent } from '../../time-pick/time-pick.component';
import { UtilitiesService } from '../../../../Helpers/utilities.service';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';
@Component({
  selector: 'app-discard-modal',
  templateUrl: './discard-modal.component.html',
  styleUrls: ['./discard-modal.component.css']
})
export class DiscardModalComponent implements OnInit {
  @ViewChild('datePicker') datePicker  : ElementRef ;

  damagedInstrumentForm: FormGroup;
  userList: any[] = [];
  bsdatepickerConfig: Partial<BsDatepickerConfig>;
  maximumDate: Date = new Date();
  loginUser: any;
  selectedUser: any;
  id: any;
  damagedDate: Date;
  discardMinDate: any;
  subscriptionTimePicker: any[]=[];
  bsTimePickedModal: BsModalRef;
  UserPermisionButton:any;
  constructor(private bsmodalRef: BsModalRef,

    private fb: FormBuilder,
    private userService: UserService,
    private datepipe: DatePipe,
    private damagedService: DamagedService,
    private alertservice: CommonAlertService,
    private router: Router,
    private loader: NgxSpinnerService, private homeService: HomeService,
    private modalService: BsModalService, private changeDetection: ChangeDetectorRef,  private utilities: UtilitiesService,
    private fn:SingltonserviceService) { }

  ngOnInit() {
    // console.log(this.id);
    this.UserPermisionButton=this.fn.GetObjectByMenuName('Damaged');
    this.discardMinDate = new Date(this.damagedDate)
    this.bsdatepickerConfig = Object.assign({}, { containerClass: 'theme-dark-blue', dateInputFormat: 'D/MM/YYYY hh:mm A' });
    let user = this.userService.GetUserData();
    if (user) {
      this.loginUser = user.userrecord;
    }

    this.getUserList();
    this.createMissingForm();
    if(this.loginUser){
      let logedInUserName = this.loginUser.FirstName + " " + this.loginUser.LastName
      this.damagedInstrumentForm.get('discardedBy').setValue(logedInUserName);
    }
  }

  createMissingForm() {
    this.damagedInstrumentForm = this.fb.group({
      id: [''],
      discardedBy: ['', Validators.required],
      discardedOn: ['', Validators.required],
      comment: ['',Validators.required],
      createdBy: [''],
      
    })
  }

  selectValidation(event) {
    if (!this.selectedUser) {
      this.damagedInstrumentForm.get('discardedBy').setValue(null);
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
      this.loader.show()
      this.damagedInstrumentForm.value.discardedOn = this.damagedInstrumentForm.value.discardedOn != null && this.damagedInstrumentForm.value.discardedOn != "" ? this.datepipe.transform(this.damagedInstrumentForm.value.discardedOn, this.homeService.SystemDateFormats.serverDateFormat) : null;
      // this.damagedInstrumentForm.value.discardedBy = this.selectedUser;
      this.damagedInstrumentForm.value.discardedBy = this.loginUser.Id;
      this.damagedInstrumentForm.value.id = this.id;
      this.damagedInstrumentForm.value.createdBy = this.loginUser.Id;
      console.log(this.damagedInstrumentForm.value);
      this.damagedService.addDamagedDiscard(this.damagedInstrumentForm.value).subscribe(resp => {
        this.loader.hide()
        if (resp.status == Status.Success) {
          this.bsmodalRef.hide();
          this.alertservice.ShowSuccessAlert(resp.message);
          this.damagedInstrumentForm.reset();
          this.router.navigateByUrl("/private/damagedRepairList");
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

  cancel() {
    this.bsmodalRef.hide();
  }

  onValueChange(){

   
    if(this.damagedInstrumentForm.get('discardedOn').valid && this.damagedInstrumentForm.get('discardedOn').value !=null && this.damagedInstrumentForm.get('discardedOn').value !=""){
      const _combine = combineLatest(
        this.modalService.onHide
    
      ).subscribe(() => this.changeDetection.markForCheck());
    
      this.subscriptionTimePicker.push(
        this.modalService.onHide.subscribe(() => {
          debugger;
          let dateValue : Date = this.damagedInstrumentForm.get('discardedOn').value;
          var hrs = this.homeService.CurrentTime.hrs;
          var min   = this.homeService.CurrentTime.min;
           
          dateValue.setHours(hrs);
          dateValue.setMinutes(min);
          this.damagedInstrumentForm.get('discardedOn').setValue(dateValue);
          this.datePicker.nativeElement.value= this.datepipe.transform(dateValue,'dd-MM-yyyy hh:mm aa');
        })
      );
    
      this.bsTimePickedModal = this.modalService.show(TimePickComponent
        , { class: 'time_picker_model',backdrop: true,
        ignoreBackdropClick: true, keyboard: false  });
    }
      
      }

}
