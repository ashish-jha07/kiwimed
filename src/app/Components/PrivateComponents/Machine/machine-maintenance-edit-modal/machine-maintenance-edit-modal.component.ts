import { Status } from '../../../../Models/response-model';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MachineService } from '../../../../Services/machine.service';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { DatePipe } from '@angular/common';
import { NgxSpinnerService } from 'ngx-spinner';
import { Component, OnInit, ChangeDetectorRef, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { debug } from 'util';
import { HomeService } from '../../../../Services/home.service';
import { combineLatest, Subscription } from 'rxjs';
import { TimePickComponent } from '../../time-pick/time-pick.component';
import { BsDatepickerConfig, TypeaheadMatch, BsModalRef, BsModalService } from 'ngx-bootstrap';
import { UserService } from '../../../../Services/user.service';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';
import { UtilitiesService } from '../../../../Helpers/utilities.service';
import { environment } from '../../../../../environments/environment';
@Component({
  selector: 'app-machine-maintenance-edit-modal',
  templateUrl: './machine-maintenance-edit-modal.component.html',
  styleUrls: ['./machine-maintenance-edit-modal.component.css']
})
export class MachineMaintenanceEditModalComponent implements OnInit {
  @ViewChild('datePicker') datePicker: ElementRef;
  @ViewChild('file') file: ElementRef;
  public endpointurl = environment.apiEndpoint;
  bsdatepickerConfig: Partial<BsDatepickerConfig>;
  UserList: any[] = [];
  selectedUser: any;
  MaintenanceEditForm: FormGroup;
  machineId: string;
  LastPPMDate: Date;
  NextPPMDate: Date;
  minPPMDate: Date;
  imgurl: string = 'assets/images/damage_image1.jpg';
  oldurl: string;
  id;
  subscriptionTimePicker: Subscription[] = [];
  bsTimePickedModal: BsModalRef;
  maintenanceEdit: any;
  purchaesdByUser: any;
  UserPermision: any;
  FileErrorMessage: string;
  nextdate: string;
  PPMConductedDate: Date;
  ppmconducteddate:String;
  UserPermisionButton:any;
  machinedoc:string;
  constructor(private userservice: UserService, private bsmodalRef: BsModalRef, private loader: NgxSpinnerService,
    private formBuilder: FormBuilder, private machineService: MachineService, private alert: CommonAlertService, private datepipe: DatePipe, private homeService: HomeService,
    private changeDetection: ChangeDetectorRef, 
    private modalService: BsModalService, 
    private fn:SingltonserviceService, private utility: UtilitiesService
  ) {
    this.EditMaintenanceScheduleForm()
    // this.UserPermision=this.fn.GetObjectByName("Machines");
    this.UserPermisionButton=fn.GetObjectByMenuName('Machines');

  }
  ngOnInit() {
    this.bsdatepickerConfig = Object.assign({}, { containerClass: 'theme-dark-blue', dateInputFormat: 'DD-MM-YYYY' });
    this.GetMachineMaintenance();
  }
  EditMaintenanceScheduleForm(): any {
    this.MaintenanceEditForm = this.formBuilder.group({
      PPMConductedDate:  [this.NextPPMDate,Validators.required],

      LastPPMDate: [this.NextPPMDate, Validators.required],

      NextPPMDate: [null, Validators.required],
      PPMNotes: [null, Validators.required],
      MaintenanceBy: [null, Validators.required],
    })
  }
  GetMachineMaintenance() {
    if (this.id != null) {
      this.machineService.GetMachineEditDate(this.id).subscribe(resp => {
        if (resp.status == Status.Success) {
        debugger
          this.maintenanceEdit = resp.data;
          this.MaintenanceEditForm.get('PPMConductedDate').setValue(this.datepipe.transform(this.maintenanceEdit.ppmConductedDate,'dd-MM-yyyy'));
          //this.MaintenanceEditForm.get('PPMConductedDate').setValue(this.datepipe.transform(new Date (this.maintenanceEdit.ppmConductedDate),this.homeService.SystemDateFormats.longDateFormatClient));
          this.MaintenanceEditForm.get('LastPPMDate').setValue(this.datepipe.transform(this.maintenanceEdit.lastPpmdate, this.homeService.SystemDateFormats.longDateFormatClient));
          this.MaintenanceEditForm.get('NextPPMDate').setValue(this.datepipe.transform(this.maintenanceEdit.nextPpmdate,this.homeService.SystemDateFormats.longDateFormatClient));
          this.MaintenanceEditForm.get('PPMNotes').setValue(this.maintenanceEdit.ppmnotes);
          this.selectedUser = this.maintenanceEdit.maintenanceBy;
          this.machinedoc=this.maintenanceEdit.maintenanceDoc;
          this.GetActiveUsers();
        }
      })
    }
  }
  GetActiveUsers(): any {
    let module = this.machineId !=null ? "MM": '';
    let machineId = this.machineId !=null ? this.machineId:  '';
    this.userservice.getActiveEditUsers(module,machineId).subscribe(resp => {
      if (resp.status == Status.Success) {
        this.UserList = resp.data;
        if (this.selectedUser != null && this.selectedUser != '') {
          this.purchaesdByUser = this.UserList.find(x => x.id == this.selectedUser).name;
        }
      }
    })
  }
  
  onSelect(event) {
    this.selectedUser = event.item.id;
  }
  Edit() {
    debugger
    if (this.MaintenanceEditForm.valid && (this.FileErrorMessage ==null || this.FileErrorMessage=='')) {
      this.loader.show();
      let files = this.file.nativeElement.files;
      let value = this.MaintenanceEditForm.value;
      //value.LastPPMDate = this.datepipe.transform(this.MaintenanceEditForm.get('LastPPMDate').value,this.homeService.SystemDateFormats.serverDateFormat); 
     // value.LastPPMDate=this.MaintenanceEditForm.get('LastPPMDate').setValue(this.datepipe.transform(this.maintenanceEdit.lastPpmdate, this.homeService.SystemDateFormats.longDateFormatClient));
     value.LastPPMDate =null;
    this.nextdate= this.datepipe.transform(value.NextPPMDate,this.homeService.SystemDateFormats.serverDateFormat);
    this.ppmconducteddate =this.datepipe.transform(value.PPMConductedDate,this.homeService.SystemDateFormats.serverDateFormat);;
    value.ppmconducteddate=this.ppmconducteddate;
    value.PPMConductedDate=null;
    value.NextPPMDate =this.nextdate;

      value.MachineId = this.machineId;
      value.ImageName = this.imgurl;
      value.MaintenanceBy = this.selectedUser;
      value.id = this.id;
      let formdata = new FormData();
      if (files.length > 0) {
        for (var i = 0; i < files.length; i++) {
          formdata.append("file", files[i], files[i].name)
        }
      }
      for (var key in value) {
        if (value[key] == null) {
          continue;
        }
        formdata.append(key, value[key]);
      }
      this.machineService.EditSchedule(formdata).subscribe(resp => {
        this.loader.hide();
        if (resp.status == Status.Success) {
          this.bsmodalRef.hide();
          this.alert.ShowSuccessAlert(resp.message);
        }
        else {
          this.alert.ShowErrorAlert(resp.message);
        }
      })
    }
    else {
      // Object.values(this.MaintenanceForm.controls).forEach((ele)=>{
      //   ele.markAsTouched();
      // })
      let obj = this.MaintenanceEditForm.controls;
      Object.keys(obj).map(
        function (e) {
          return obj[e]
        }
      ).forEach((ele) => {
        ele.markAsTouched();
      })
    }
  }
  onFileChange() {
    //   var files = this.file.nativeElement.files;
    //   if (files && files[0]) {
    //     var reader = new FileReader();
    //     reader.onloadend = ()=>{
    //       this.imgurl = reader.result.toString();
    //     }
    //    reader.readAsDataURL(files[0]);
    // }
    var files = this.file.nativeElement.files;
    if (files && files[0]) {
      this.machinedoc=files[0].name;
      if(this.utility.validateFile(files[0].name))
      {
        if(this.utility.validateFileSige(files[0].size)){
          var type = files[0].type;
          if(type!=null){
            var reader = new FileReader();  
            reader.onloadend = ()=>{
              this.imgurl = reader.result.toString();
            }
           reader.readAsDataURL(files[0]);
          }
          else{
            this.file.nativeElement.files = null;
            this.imgurl = this.oldurl;
          }
        }
        else{
          this.FileErrorMessage = "* File Size is too large, please upload file of size up to 50 MB";
          this.file.nativeElement.files = null;
          this.imgurl = this.oldurl;
        }
    
      }
      else{
        this.FileErrorMessage = "* Please Upload a valid PDF, DOC, Excel ,Image or text file only";
        this.file.nativeElement.files = null;
        this.imgurl = this.oldurl;
      }
    }
    
    }
  Cancel() {
    this.MaintenanceEditForm.reset();
    this.bsmodalRef.hide();
  }
  OnMaintainedByChange(event) {

    if (!this.UserList.includes(event)) {
      this.MaintenanceEditForm.get('MaintenanceBy').setValue(null);
    }
  }
  OnLastPPmDateChange(date) {
    if (date != null) {
      var newdate = new Date(date);
      newdate.setDate(newdate.getDate() + 1);
      this.minPPMDate = newdate;
    }
    let value = this.MaintenanceEditForm.get('NextPPMDate').value;
    if (value != undefined) {
      if (date >= value) {
        this.MaintenanceEditForm.get('NextPPMDate').setValue(null);
      }
    }
  }
  onValueChange1(date){
    if(date){
     
        this.MaintenanceEditForm.get('PPMConductedDate').setValue(date);
     
     
    }
    debugger
  }
  onValueChange() {
    debugger;
    if (this.MaintenanceEditForm.get('LastPPMDate').valid && this.MaintenanceEditForm.get('LastPPMDate').value != null && this.MaintenanceEditForm.get('LastPPMDate').value != "") {
      const _combine = combineLatest(
        this.modalService.onHide
      ).subscribe(() => this.changeDetection.markForCheck());
      this.subscriptionTimePicker.push(
        this.modalService.onHide.subscribe(() => {
          debugger;
          let dateValue: Date = this.MaintenanceEditForm.get('LastPPMDate').value;
          var hrs = this.homeService.CurrentTime.hrs;
          var min = this.homeService.CurrentTime.min;
          dateValue.setHours(hrs);
          dateValue.setMinutes(min);
          this.MaintenanceEditForm.get('LastPPMDate').setValue(dateValue);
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
  downloadFile(file) {
    window.open(this.endpointurl + "/home/getDocument?type=4&filename=" + file, "_blank");
  }
}
