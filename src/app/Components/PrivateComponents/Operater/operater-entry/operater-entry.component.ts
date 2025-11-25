import { Component, OnInit, ViewChild, ElementRef, NgZone, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { UserService } from '../../../../Services/user.service';
import { RoleModal } from '../../../../Models/rolemodel';
import { DesignationModal } from '../../../../Models/designationmodal';
import { Status } from '../../../../Models/response-model';
import { ActivatedRoute, Router } from '@angular/router';
import { OperatorModal } from '../../../../Models/operatormodal';
import { DatePipe, formatDate } from '@angular/common';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { DomSanitizer } from '@angular/platform-browser';
import { UserModal } from '../../../../Models/usermodal';
import { BsDatepickerConfig } from 'ngx-bootstrap/datepicker';
import { UtilitiesService } from '../../../../Helpers/utilities.service';
import { HomeService } from '../../../../Services/home.service';
import { ImageType } from '../../../../Models/ImageType';
import { NgxSpinnerService } from 'ngx-spinner';
import { Location } from '@angular/common';
import { combineLatest } from 'rxjs';
import { TimePickComponent } from '../../time-pick/time-pick.component';
import { BsModalService } from 'ngx-bootstrap';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';
import {Observable} from 'rxjs';
// import {  NgbTimeStruct } from 'ngx-bootstrap';

declare var $: any;
@Component({
  selector: 'app-operater-entry',
  templateUrl: './operater-entry.component.html',
  styleUrls: ['./operater-entry.component.css'],
})
export class OperaterEntryComponent implements OnInit {
  @ViewChild('datePicker') datePicker: ElementRef;
  @ViewChild('datePicker1') datePicker1: ElementRef;
  @ViewChild('file') file: ElementRef;
  printername: string;
  bsdatepickerConfig: Partial<BsDatepickerConfig>;
  maxdate = new Date();
  TempCardRFID: string;
  IsTempardCardAssigned: boolean = false;
  operatorForm: FormGroup;
  operatorTypes: RoleModal[] = [];
  designations: DesignationModal[] = [];
  tempcardformgroup: FormGroup;
  RFIDError: string;
  imgurl = "assets/images/image_icon.png";
  UserPermision: any;
  ;//"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGQAAABkCAYAAABw4pVUAAAAGXRFWHRTb2Z0d2FyZQBBZG9iZSBJbWFnZVJlYWR5ccllPAAAAyZpVFh0WE1MOmNvbS5hZG9iZS54bXAAAAAAADw/eHBhY2tldCBiZWdpbj0i77u/IiBpZD0iVzVNME1wQ2VoaUh6cmVTek5UY3prYzlkIj8+IDx4OnhtcG1ldGEgeG1sbnM6eD0iYWRvYmU6bnM6bWV0YS8iIHg6eG1wdGs9IkFkb2JlIFhNUCBDb3JlIDUuNi1jMTQ1IDc5LjE2MzQ5OSwgMjAxOC8wOC8xMy0xNjo0MDoyMiAgICAgICAgIj4gPHJkZjpSREYgeG1sbnM6cmRmPSJodHRwOi8vd3d3LnczLm9yZy8xOTk5LzAyLzIyLXJkZi1zeW50YXgtbnMjIj4gPHJkZjpEZXNjcmlwdGlvbiByZGY6YWJvdXQ9IiIgeG1sbnM6eG1wPSJodHRwOi8vbnMuYWRvYmUuY29tL3hhcC8xLjAvIiB4bWxuczp4bXBNTT0iaHR0cDovL25zLmFkb2JlLmNvbS94YXAvMS4wL21tLyIgeG1sbnM6c3RSZWY9Imh0dHA6Ly9ucy5hZG9iZS5jb20veGFwLzEuMC9zVHlwZS9SZXNvdXJjZVJlZiMiIHhtcDpDcmVhdG9yVG9vbD0iQWRvYmUgUGhvdG9zaG9wIENDIDIwMTkgKFdpbmRvd3MpIiB4bXBNTTpJbnN0YW5jZUlEPSJ4bXAuaWlkOkY5RTlFMUIzMTAyMDExRTlBMEFBOUM4RDZCRTAyOTM3IiB4bXBNTTpEb2N1bWVudElEPSJ4bXAuZGlkOkY5RTlFMUI0MTAyMDExRTlBMEFBOUM4RDZCRTAyOTM3Ij4gPHhtcE1NOkRlcml2ZWRGcm9tIHN0UmVmOmluc3RhbmNlSUQ9InhtcC5paWQ6RjlFOUUxQjExMDIwMTFFOUEwQUE5QzhENkJFMDI5MzciIHN0UmVmOmRvY3VtZW50SUQ9InhtcC5kaWQ6RjlFOUUxQjIxMDIwMTFFOUEwQUE5QzhENkJFMDI5MzciLz4gPC9yZGY6RGVzY3JpcHRpb24+IDwvcmRmOlJERj4gPC94OnhtcG1ldGE+IDw/eHBhY2tldCBlbmQ9InIiPz7yuEmUAAAG0UlEQVR42uxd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"
  designationsList: DesignationModal[] = [];
  operatorId: string = null;
  Username: string;
  barCode: string;
  barcodeimg: string
  usernameerror: any;
  emailerrormessage: any;
  oldurl: string;
  ImgName: string;
  MaxTempCardAssignDate: Date = new Date();
  MinTempCardBackDate: Date;
  errormsg: string;
  minDate: Date;
  maxDate: Date;
  madPurchaseDate: Date = new Date();
  AssociationError: string = null;
  subscriptionTimePicker: any[] = [];
  bsTimePickedModal: any;
  subscriptionTimePicker1: any[] = [];
  bsTimePickedModal1: any;
  currentDatePicker: string;
  bsdatepickerConfig1: Partial<BsDatepickerConfig>;
  errmsg: string;
  isDirty:boolean = true;
  isSuperAdmin  : Boolean = false;
  isViewMode    : Boolean = false;
  myTime: Date = new Date();
  minTime: Date = new Date();
  maxTime: Date = new Date();
  errmsgTime : string;
  valid: boolean=true;
  validForm: boolean= true;
  UserPermisionButton:any;
  constructor(private alertservice: CommonAlertService,private formBuilder: FormBuilder, private userservice: UserService, private route: ActivatedRoute,
    private datepipe: DatePipe,
    private router: Router,
    private alertService: CommonAlertService, public domSanitizer: DomSanitizer, private utility: UtilitiesService,
    private homeService: HomeService, private zone: NgZone, private loader: NgxSpinnerService, private modalService: BsModalService,
    private changeDetection: ChangeDetectorRef, private el: ElementRef,
    private fn: SingltonserviceService) {

      this.minTime.setHours(8);
      this.minTime.setMinutes(0);
      this.maxTime.setHours(23);
      this.maxTime.setMinutes(55); 
   
    this.minDate = new Date();
    this.maxDate = new Date();
    this.minDate.setDate(this.minDate.getDate() - 365 * 100);
    // this.maxDate.setDate(this.maxDate.getDate() + 365*100);
    this.tempcardform();
    this.getDesignations();
    this.CreateOperatorFormsuper()
    if(this.isSuperAdmin){
    // this.CreateOperatorFormsuper()
    }
    else{
    // this.CreateOperatorForm();
    }
    this.route.queryParams.subscribe(params => {
      this.operatorId = params["operatorId"];
      if (this.operatorId != "" && this.operatorId != null) {
        this.LoadFormValue();
        // this.LoadProfileImage();
        this.checkTempCardAssigned();
        if(this.isSuperAdmin){
        this.isViewMode = true;
        this.operatorForm.disable()
        }
      }
    })
  }

  
  isValid(event: boolean): void {
    this.valid = event;
  }
  isValidTo(event: boolean): void {
    this.validForm = event;
  }
  

  ngOnInit() {
    
   

    // this.hospitalConfigureForm.get('EndDate').valueChanges.subscribe( x => console.log("end date",x));
    let userdata = this.userservice.GetUserData();
    if (userdata != null) {
      let currentRoleID = userdata.userrecord.RoleId;
      debugger
      if(currentRoleID == 1){
        this.isSuperAdmin=true
       
        // this.UserPermision=this.fn.GetObjectByName("Administrator");
        this.UserPermisionButton= this.fn.GetObjectByMenuName("Administrator");

      } else {
        this.isSuperAdmin = false
        // this.UserPermision = this.fn.GetObjectByName('Operators');
        this.UserPermisionButton= this.fn.GetObjectByMenuName("Operators");

      }
      debugger
    }

    this.getOperatorTypes();
    
    if(this.isSuperAdmin){
      this.operatorForm.get('RoleId').disable({onlySelf: true});
      this.operatorForm.get('RoleId').setValue(2);

      
    }
    // console.log(this.homeService.SystemDateFormats);
    this.GetPrinterName();
    this.oldurl = this.imgurl;
    if (this.imgurl == "assets/images/image_icon.png") {
      return true;
    }
    this.bsdatepickerConfig = Object.assign({}, { containerClass: 'theme-dark-blue' }, { dateInputFormat: 'DD-MM-YYYY hh:mm A' });
    this.bsdatepickerConfig1 = Object.assign({}, { containerClass: 'theme-dark-blue', dateInputFormat: 'DD-MM-YYYY' });


  //  this.operatorForm.get('RoleId').setValue(2);
  //  this.operatorForm.get('RoleId').disable()

  }
  GetPrinterName(): any {
    this.homeService.getPrinterName(3, '').subscribe(resp => {
      if (resp.status == Status.Success) {
        this.printername = resp.data;
      }
    })
  }
  tempcardform(): any {
    this.tempcardformgroup = this.formBuilder.group({
      RfId: [null, Validators.required],
      TakeBackDateTime: [null, Validators.required],
      OperatorId: [null, Validators.required],
      AssignDateTime: [null, Validators.required]
    })
  }
  CreateOperatorForm(): any {
    this.operatorForm = this.formBuilder.group({
      AssociationId: [null],
      RoleId: [null, Validators.required ],
      FirstName: [null, Validators.required],
      LastName: [null, Validators.required],
      Email: [null, [Validators.required, Validators.email]],
      Gender: [null, Validators.required],
      DateofBirth: [null],
      ContactNumber: [null],
      Address: [null],
      DesignationId: [null, Validators.required],
      ShiftStart: [null],
      ShiftEnd: [null],
      UserName: [null, Validators.required],
      RFID: [null],
      IsActive: [true]
    })
  }


  CreateOperatorFormsuper(): any {
    this.operatorForm = this.formBuilder.group({
      AssociationId: [null],
      RoleId: [null, Validators.required ],
      FirstName: [null, Validators.required],
      LastName: [null, Validators.required],
      Email: [null, [Validators.required, Validators.email]],
      Gender: [null, Validators.required],
      DateofBirth: [null,Validators.required],
      ContactNumber: [null,Validators.required],
      Address: [null],
      DesignationId: [null, Validators.required],
      ShiftStart: [null],
      ShiftEnd: [null],
      UserName: [null, Validators.required],
      RFID: [null],
      IsActive: [true]
    })
  }

  ngAfterContentInit(){
  }

  async getDesignations() {
    // debugger
    // alert()
  await  this.userservice.getAllDesignations().subscribe((resp) => {
      if (resp.status == Status.Success) {
        this.designationsList = resp.data;
        
        this.designations = this.designationsList;
        // console.log(this.designationsList, "true part");
        
        if(this.isSuperAdmin){
          this.OnOperatorTypeChange()

        }
        
      }
      else {
        this.designations = [];
        console.log("else part");
      }
    });
  }
  getOperatorTypes(): any {
    this.userservice.GetAllOperatersType().subscribe((resp) => {
      if (resp.status == Status.Success) {
        this.operatorTypes = resp.data;
      }
      else {
        this.operatorTypes = [];
      }
    });
  }
  OnOperatorTypeChange() {    
    let value = this.operatorForm.get('RoleId').value;
    let list = this.designationsList;
    
    
    this.designations = list.filter(x => x.roleId == value);
    this.operatorForm.get('DesignationId').setValue(null);
  }
  Save() {
    debugger
    if(this.isSuperAdmin){
      if(this.operatorForm.get('ShiftStart').value > this.operatorForm.get('ShiftEnd').value){
        this.errmsgTime= "shift start time can not be greater"
     
      } else {
      this.errmsgTime =""
      }
    }
    this.isDirty = false;
   
    this.operatorForm.get('RoleId').enable();
    

    if (this.operatorForm.valid && (this.errmsg == null || this.errmsg == '' )) {
      
      let value = this.operatorForm.value;
      value.DateofBirth = value.DateofBirth != null && value.DateofBirth != "" ? this.datepipe.transform(value.DateofBirth, this.homeService.SystemDateFormats.serverDateFormat) : null;
      if(value.shiftStart!=null || value.ShiftEnd!=null){
        
        value.ShiftStart = this.utility.AMPMtoHRS(this.datepipe.transform(value.ShiftStart, "hh:mm:ss aa"));
        
        value.ShiftEnd = this.utility.AMPMtoHRS(this.datepipe.transform(value.ShiftEnd, "hh:mm:ss aa"));
      }
     
      let files = this.file.nativeElement.files;
      let formdata = new FormData();
      if (files.length > 0) {
        for (var i = 0; i < files.length; i++) {
          formdata.append("files", files[i], files[i].name)
        }
      }
      if (this.operatorId != "" && this.operatorId != null) {
        value.operatorId = this.operatorId;
        value.barCode = this.barCode;
        value.ImageName = this.ImgName;
        for (var key in value) {
          if (value[key] == null) {
            continue;
          }
          formdata.append(key, value[key]);
        }
        this.loader.show();
        this.userservice.UpdateOperator(formdata).subscribe(resp => {
          this.operatorForm.reset();
          if (resp.status == Status.Success) {
            this.router.navigateByUrl("/private/operaters")
            if(this.isSuperAdmin)
            this.alertService.ShowSuccessAlert('Administrator Updated Successfully');
            else
            this.alertService.ShowSuccessAlert('Operator Updated Successfully');
          }
          else {
            this.alertService.ShowErrorAlert(resp.message);
          }
          this.loader.hide();
        });
      }
      else {
        for (var key in value) {
          if (value[key] == null) {
            continue;
          }
          formdata.append(key, value[key]);
        }
        this.loader.show();
        this.userservice.SaveOperator(formdata).subscribe(resp => {
          this.operatorForm.reset();
          if (resp.status == Status.Success) {
            this.router.navigateByUrl("/private/operaters")
            if(this.isSuperAdmin)
            this.alertService.ShowSuccessAlert('Administrator Created Successfully and Password is sent to respective email id');
            else
            this.alertService.ShowSuccessAlert('Operator Created Successfully and Password is sent to respective email id');
            //this.alertService.ShowSuccessAlert("password is sent to respective email id");
          }
          else {
            this.alertService.ShowErrorAlert(resp.message);
          }
          this.loader.hide();
        });
      }
    }
    else {
      this.operatorForm.get('RoleId').disable();
      let obj = this.operatorForm.controls;
      Object.keys(obj).map(
        function (e) {

          return obj[e]
        }
      ).forEach((ele) => {
        ele.markAsTouched();

      })

    }
    // this.loader.hide()
  }
  LoadFormValue(): any {
    this.userservice.GetOperatorById(this.operatorId).subscribe(resp => {
      if (resp.status == Status.Success) {
        let value: OperatorModal = resp.data;
        this.isDirty = false;
        this.isViewMode = true;

        this.operatorForm.get('AssociationId').setValue(value.associationId);
        this.operatorForm.get('RoleId').setValue(value.roleId);
        this.operatorForm.get('FirstName').setValue(value.firstName);
        this.operatorForm.get('LastName').setValue(value.lastName);
        this.operatorForm.get('Email').setValue(value.email);
        this.operatorForm.get('Gender').setValue(value.gender);
        if (value.dateofBirth != null && value.dateofBirth != "") {
          this.operatorForm.get('DateofBirth').setValue(new Date(value.dateofBirth));
        }
        const startTime = new Date();
        let startTimesplitted = value.shiftStart.split(":");
        startTime.setHours(parseInt(startTimesplitted[0]));
        startTime.setMinutes(parseInt(startTimesplitted[1]));
        const endTime = new Date();
        let EndTimesplitted = value.shiftEnd.split(":");
        endTime.setHours(parseInt(EndTimesplitted[0]));
        endTime.setMinutes(parseInt(EndTimesplitted[1]));
        debugger
        this.operatorForm.get('ShiftStart').setValue(startTime);
        this.operatorForm.get('ShiftEnd').setValue(endTime);
        this.operatorForm.get('ContactNumber').setValue(value.contactNumber);
        this.operatorForm.get('Address').setValue(value.address);
        this.operatorForm.disable();
        this.OnOperatorTypeChange();
        this.operatorForm.get('DesignationId').setValue(value.designationId);
        this.operatorForm.get('UserName').setValue(value.userName);
        this.operatorForm.get('RFID').setValue(value.rfid);
        this.operatorForm.get('IsActive').setValue(value.isActive);
        this.Username = value.userName;
        this.zone.run(() => {
          this.barCode = value.barCode
        })
        this.ImgName = value.imageName;

        this.LoadProfileImage();

        // this.LoadBarcode(value.barCode);
      }
    })
  }
  OnUsernameChange() {
    let username = this.operatorForm.get('UserName');
    if (username.valid) {
      this.userservice.CheckUsername(username.value).subscribe(resp => {
        if (resp.status == Status.Success) {
          this.usernameerror = resp.message;
          //this.operatorForm.get('UserName').reset();
        }
        else {
          this.usernameerror = null;
        }
      })
    }
  }
  onEmailChange() {
    let email = this.operatorForm.get('Email');
    if (email.valid) {
      this.userservice.CheckEmail(email.value).subscribe(resp => {
        if (resp.status == Status.Success) {
          this.emailerrormessage = resp.message;
          this.operatorForm.get('Email').reset();
        }
        else {
          this.emailerrormessage = null;
        }
      })
    }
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
      // this.alertService.ShowErrorAlert("Please Upload Only Images");
      this.errmsg = "Selected image format is not supported, please select an image in .png, .gif, .jpeg, .jpg or .png format";
    }
  }
  Reset() {
   
    if (this.operatorId != "" && this.operatorId != null) {
      this.userservice.RemoveImage(this.operatorId).subscribe(resp => {
        if (resp.status == Status.Success) {
          this.alertService.ShowSuccessAlert(resp.message);
        }
        else {
          this.alertService.ShowErrorAlert(resp.message);
        }
      });
      this.file.nativeElement.files = null;
      this.file.nativeElement.value = null;
      this.imgurl = this.oldurl;
      this.ImgName = "";

    }
    else{
      this.imgurl = 'assets/images/image_icon.png';
      this.file.nativeElement.files = null;
      this.file.nativeElement.value = null;
      this.ImgName = "";
    }

  }
  OnAssignTempClick() {
    this.tempcardformgroup.get('OperatorId').setValue(this.operatorId)

    $("#tempcardmodal").modal('show');
  }
  LoadProfileImage(): any {
    this.homeService.GetImageUrl(ImageType.Users, this.ImgName).subscribe(resp => {
      if (resp.status == Status.Success) {
        this.imgurl = resp.data;
      }
    })
  }
  Assign() {
    if (this.tempcardformgroup.valid) {
      let value = this.tempcardformgroup.value;
      let userrecord: UserModal = this.userservice.GetUserData().userrecord;
      value.UserId = userrecord.Id;
      this.userservice.AssignTempCard(value).subscribe(resp => {
        if (resp.status == Status.Success) {
          $('#tempcardmodal').modal('hide');
          this.LoadFormValue()
          this.checkTempCardAssigned();
          this.alertService.ShowSuccessAlert(resp.message);
        } else {
          this.alertService.ShowErrorAlert(resp.message);
        }
      })
    }
    else {
      // Object.values(this.tempcardformgroup.controls).forEach((ele)=>{
      //   ele.markAsTouched();
      // })
      let obj = this.tempcardformgroup.controls;
      Object.keys(obj).map(
        function (e) {
          return obj[e]
        }
      ).forEach((ele) => {
        ele.markAsTouched();

      })
    }
  }
  DeleteConfirm() {
    $("#operatorDeleteConfirm").modal('show');
  }
  deleteOperator() {
    this.userservice.deleteOperator(this.operatorId).subscribe(resp => {
      if (resp.status == Status.Success) {
        $("#operatorDeleteConfirm").modal('hide');
        this.router.navigateByUrl("/private/operaters")
        this.alertService.ShowSuccessAlert(resp.message);
      }
      else {
        this.alertService.ShowErrorAlert(resp.message);
      }
    })
  }
  
  openresetconfirm() {
    $('#resetconfirm').modal('show');
  }
  reset() {
    this.loader.show();
    let value: any = new Object();
    value.Id = this.operatorId;
    value.Username = this.Username;
    this.userservice.resetpassword(value).subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {
        $("#resetconfirm").modal('hide');
        this.alertService.ShowSuccessAlert(resp.message);
      }
      else {
        $("#resetconfirm").modal('hide');
        this.alertService.ShowSuccessAlert(resp.message);
      }
    })
  }
  checkTempCardAssigned(): any {
    this.userservice.checkIsTempCardAssigned(this.operatorId).subscribe(resp => {
      if (resp.status == Status.Success) {
        this.IsTempardCardAssigned = resp.data;
        this.TempCardRFID = resp.message;
      }
      else if (resp.status == Status.Warning) {
        this.IsTempardCardAssigned = false;
        this.TempCardRFID = null
      }
    })
  }
  OnRFIDCardChange() {
    let value = this.operatorForm.get('RFID').value;
    if (this.operatorForm.get('RFID').valid && value != null && value != '') {
      this.userservice.CheckRFID(value, this.operatorId).subscribe(resp => {
        if (resp.status == Status.Warning) {
          if (resp.data == true) {
            this.errormsg = resp.message;
          }
          //this.RFIDError = resp.message;
        }
      })
    }
  }
  OnrFIDCardChange() {
    let value = this.tempcardformgroup.get('RfId').value;
    if (this.tempcardformgroup.get('RfId').valid && value != null && value != '') {
      this.userservice.CheckRFID(value).subscribe(resp => {
        if (resp.status == Status.Warning) {
          if (resp.data == true) {
            this.RFIDError = resp.message;
          }
        }
      })
    }
  }
  OnAssociationChange() {
    let value = this.operatorForm.get('AssociationId').value;
    if (this.operatorForm.get('AssociationId').valid && value != null && value != '') {
      let id = this.operatorId == undefined ? '' : this.operatorId;
      this.homeService.checkAssociationId(value, id).subscribe(resp => {
        if (resp.status == Status.Warning) {
          if (resp.data == true) {
            this.AssociationError = resp.message;
          }
        }
      })
    }
  }
  onValueChange(date) {
    if (date != null) {
      var newdate = new Date(date);
      newdate.setDate(newdate.getDate() + 1);
      this.MinTempCardBackDate = newdate;
    }
    let value = this.tempcardformgroup.get('TakeBackDateTime').value;
    if (value != undefined) {
      if (date >= value) {
        this.tempcardformgroup.get('TakeBackDateTime').setValue(null);
      }
    }
  }
  onDatePickerHide() {
    this.currentDatePicker = "AssignDateTime";
    if (this.tempcardformgroup.get('AssignDateTime').valid && this.tempcardformgroup.get('AssignDateTime').value != null && this.tempcardformgroup.get('AssignDateTime').value != "") {
      const _combine = combineLatest(
        this.modalService.onHide
      ).subscribe(() => this.changeDetection.markForCheck());
      this.subscriptionTimePicker.push(
        this.modalService.onHide.subscribe(() => {
          debugger;
          if (this.currentDatePicker == "AssignDateTime") {
            let dateValue = this.setTimeinControl();
            this.datePicker.nativeElement.value = this.datepipe.transform(dateValue, 'dd-MM-yyyy hh:mm aa');
          }
        })
      );
      this.bsTimePickedModal = this.modalService.show(TimePickComponent
        , {
          class: 'time_picker_model', backdrop: true,
          ignoreBackdropClick: true, keyboard: false
        });
    }

  }

  setTimeinControl() {
    debugger;
    let dateValue: Date = this.tempcardformgroup.get(this.currentDatePicker).value;
    var hrs = this.homeService.CurrentTime.hrs;
    var min = this.homeService.CurrentTime.min;

    dateValue.setHours(hrs);
    dateValue.setMinutes(min);
    this.tempcardformgroup.get(this.currentDatePicker).setValue(dateValue);
    return dateValue;

  }


  onDatePicker1Hide() {

    this.currentDatePicker = "TakeBackDateTime";
    if (this.tempcardformgroup.get('TakeBackDateTime').valid && this.tempcardformgroup.get('TakeBackDateTime').value != null && this.tempcardformgroup.get('TakeBackDateTime').value != "") {
      const _combine2 = combineLatest(
        this.modalService.onHide
      ).subscribe(() => this.changeDetection.markForCheck());
      this.subscriptionTimePicker1.push(
        this.modalService.onHide.subscribe(() => {
          debugger;

          if (this.currentDatePicker == "TakeBackDateTime") {

            let dateValue = this.setTimeinControl();
            this.datePicker1.nativeElement.value = this.datepipe.transform(dateValue, 'dd-MM-yyyy hh:mm aa');
          }
        })
      );
      this.bsTimePickedModal1 = this.modalService.show(TimePickComponent
        , {
          class: 'time_picker_model', backdrop: true,
          ignoreBackdropClick: true, keyboard: false
        });
    }
  }

  canDeactivate(): Observable<boolean> | boolean {
    if (this.operatorForm.dirty && this.isDirty) {
      return this.alertservice.PageLeaveConfirmation();
    }
    return true;
  }


  numberOnly(event): boolean {
    const charCode = (event.which) ? event.which : event.keyCode;
    if (charCode > 31 && (charCode < 48 || charCode > 57)) {
      return false;
    }
    return true;

  }


  onClickEdit(){
    this.isViewMode = false
    this.operatorForm.enable()

    if(this.isSuperAdmin)
    this.operatorForm.get('RoleId').disable({onlySelf: true});

    
    this.operatorForm.get('ShiftStart').enable({onlySelf: true});
    this.operatorForm.get('ShiftEnd').enable({onlySelf: true});
  }
}
