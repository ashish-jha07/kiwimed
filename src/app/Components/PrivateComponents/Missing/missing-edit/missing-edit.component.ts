import { Component, OnInit, ChangeDetectorRef, ViewChild, ElementRef } from '@angular/core';
import { HttpDataService } from '../../../../Services/http-data.service';
import { MissingService } from '../../../../Services/missing.service';
import { ActivatedRoute, Router } from '@angular/router';
import { Status } from '../../../../Models/response-model';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { BsDatepickerConfig, TypeaheadMatch, BsModalService, BsModalRef } from 'ngx-bootstrap';
import { UserService } from '../../../../Services/user.service';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { MissingModal } from '../../../../Models/missingModal';
import { DatePipe } from '@angular/common';
import { NgxSpinnerService } from 'ngx-spinner';
import { HomeService } from '../../../../Services/home.service';
import { combineLatest, Subscription } from 'rxjs';
import { TimePickComponent } from '../../time-pick/time-pick.component';
import { UtilitiesService } from '../../../../Helpers/utilities.service';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';

@Component({
  selector: 'app-missing-edit',
  templateUrl: './missing-edit.component.html',
  styleUrls: ['./missing-edit.component.css']
})
export class MissingEditComponent implements OnInit {
  @ViewChild('datePicker') datePicker  : ElementRef ;
  foundOnDate: Date;
  missingId: string;
  editData: any;
  userList: any[] = [];
  selectedUser: any;
  missingLocation: any[] = [];
  missingForm: FormGroup;
  loginUser: any;
  missingEditModal: MissingModal;
  bsdatepickerConfig:Partial<BsDatepickerConfig>;
  maximumDate: Date = new Date();
  foundMinDate: Date;
  subscriptionTimePicker: Subscription[] = [];
  bsTimePickedModal: any;
  UserPermision: any;
  UserPermisionButton:any;
  constructor(private httpService: MissingService,
    private activeRoute: ActivatedRoute,
    private alert: CommonAlertService,
    private router: Router,
    private userService: UserService,
    private fb: FormBuilder,
    private datepipe: DatePipe, private loader: NgxSpinnerService,private homeService: HomeService,
    private modalService: BsModalService,
     private changeDetection: ChangeDetectorRef,  
     private utilities: UtilitiesService,private fn: SingltonserviceService
    ) {
      // this.UserPermision=fn.GetObjectByName('Missing');
      this.UserPermisionButton=fn.GetObjectByMenuName('Missing');

     }

  ngOnInit() {
    this.bsdatepickerConfig = Object.assign({}, { containerClass: 'theme-dark-blue', dateInputFormat: 'DD-MM-YYYY hh:mm A' });
    this.missingEditModal = new MissingModal();
    let user = this.userService.GetUserData();
    if (user) {
      this.loginUser = user.userrecord;
    }
    this.createMissingForm();
    this.getUserList();
    this.getMissingLocations();
    this.activeRoute.queryParams.subscribe(params => {
      this.missingId = params["id"];
      if (this.missingId) {
        this.getMissingEditData(this.missingId);
      }
    })

    if(this.loginUser){
      let logedInUserName = this.loginUser.FirstName + " " + this.loginUser.LastName
      this.missingForm.get('foundBy').setValue(logedInUserName);
    }
   
  }

  createMissingForm() {
    this.missingForm = this.fb.group({
      found: [false],
      foundBy: [''],
      foundOn: [null,Validators.required],
      foundLocationName: [null,Validators.required],
      description: ['']
    })
  }

  selectValidation(event) {
    if (!this.selectedUser) {
      this.missingForm.get('foundBy').setValue(null);
    }
  }

  getMissingEditData(missingId) {
    this.httpService.getMissingEditDataById(missingId).subscribe(resp => {
      if (resp.status == Status.Success) {
        this.editData = resp.data;
        console.log(this.editData)
        this.foundMinDate = new Date(this.editData.missingSince)
        this.missingForm.get('description').setValue(this.editData.description);

        
        if(this.UserPermisionButton!=null && this.UserPermisionButton.isEdit==false){
          this.missingForm.disable();
        }
      }
    });
  }


  editMissing() {
    if (!this.missingForm.get('found').value) {
      this.missingForm.get('found').setErrors({ foundRequired: true });
    }

    if (this.missingForm.valid) {
      this.loader.show();
      this.missingEditModal.missingId = this.editData.id;
      this.missingEditModal.found = this.missingForm.value.found;
      // this.missingEditModal.foundBy = this.selectedUser;
      this.missingEditModal.foundBy = this.loginUser.Id;
      this.missingEditModal.foundOn = this.missingForm.value.foundOn != null && this.missingForm.value.foundOn != "" ? this.datepipe.transform(this.missingForm.value.foundOn, this.homeService.SystemDateFormats.serverDateFormat) : null;;
      this.missingEditModal.foundLocationid = this.missingForm.value.foundLocationName;
      this.missingEditModal.description = this.missingForm.value.description;
      this.missingEditModal.updatedBy = this.loginUser.Id;

      this.httpService.updateMissing(this.missingEditModal).subscribe(resp => {
        this.loader.hide()
        if (resp.status == Status.Success) {
          this.alert.ShowSuccessAlert(resp.message);
          this.router.navigateByUrl("/private/missingList")
        }
        else {
          this.alert.ShowErrorAlert(resp.message);
        }
      })

    } else {
      // Object.values(this.missingForm.controls).forEach((ele) => {
      //   ele.markAsTouched();
      // })
      let obj = this.missingForm.controls;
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
    //this.httpService.getMissingLocations().subscribe(resp => {
    this.homeService.getAllLocationsForDropDown().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.missingLocation = resp.data;
      }
      else {
        this.missingLocation = [];
      }
    });
  }


  onSelect(event: TypeaheadMatch) {
    this.selectedUser = event.item.id;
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

  onValueChange(){

    if(this.missingForm.get('foundOn').valid && this.missingForm.get('foundOn').value !=null && this.missingForm.get('foundOn').value !=''){
      const _combine = combineLatest(
        this.modalService.onHide
  
      ).subscribe(() => this.changeDetection.markForCheck());
  
      this.subscriptionTimePicker.push(
        this.modalService.onHide.subscribe(() => {
          debugger;
          let dateValue : Date = this.missingForm.get('foundOn').value;
          var hrs = this.homeService.CurrentTime.hrs;
          var min   = this.homeService.CurrentTime.min;
           
          dateValue.setHours(hrs);
          dateValue.setMinutes(min);
          this.missingForm.get('foundOn').setValue(dateValue);
          this.datePicker.nativeElement.value= this.datepipe.transform(dateValue,'dd-MM-yyyy hh:mm aa');
        })
      );
  
      this.bsTimePickedModal = this.modalService.show(TimePickComponent
        , {  class: 'time_picker_model',backdrop: true,
        ignoreBackdropClick: true, keyboard: false  });
    }

    
  }
  

}
