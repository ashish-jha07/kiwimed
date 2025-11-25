
import { BsDatepickerConfig, TypeaheadMatch, BsModalRef, BsModalService } from 'ngx-bootstrap';
import { UserService } from '../../../../Services/user.service';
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
import { UtilitiesService } from '../../../../Helpers/utilities.service';
import { environment } from '../../../../../environments/environment';
@Component({
  selector: 'app-machine-maintenance-entry-modal',
  templateUrl: './machine-maintenance-entry-modal.component.html',
  styleUrls: ['./machine-maintenance-entry-modal.component.css']
})
export class MachineMaintenanceEntryModalComponent implements OnInit {
  @ViewChild('datePicker') datePicker  : ElementRef ;

  @ViewChild('file')  file : ElementRef;
  public endpointurl = environment.apiEndpoint;
  bsdatepickerConfig: Partial<BsDatepickerConfig>;
  UserList:any[]=[];
  selectedUser: any;
  MaintenanceForm: FormGroup;
  machineId: string;
  LastPPMDate: Date;
  NextPPMDate: Date;
  minPPMDate: Date;
  imgurl: string ='assets/images/damage_image1.jpg';
  oldurl: string;
  subscriptionTimePicker: Subscription[]= [];
  bsTimePickedModal: BsModalRef;
  FileErrorMessage: string;
  purchaesdByUser: any;
  machinedoc:string;
  constructor(private userservice: UserService, private bsmodalRef :   BsModalRef,private loader : NgxSpinnerService, 
    private formBuilder: FormBuilder,private machineService: MachineService,private alert: CommonAlertService,private datepipe:DatePipe,private homeService: HomeService,
    private changeDetection: ChangeDetectorRef,private modalService: BsModalService, private utility: UtilitiesService
    ) { }

  ngOnInit() {

    
    this.bsdatepickerConfig =Object.assign({}, { containerClass: 'theme-dark-blue', dateInputFormat:'DD-MM-YYYY' });
    this.GetActiveUsers();
    this.CreateMaintenanceScheduleForm()
  }

  CreateMaintenanceScheduleForm(): any {
    this.MaintenanceForm = this.formBuilder.group({
      LastPPMDate:   [this.NextPPMDate, Validators.required],
      NextPPMDate:  [null, Validators.required],
      PPMNotes:  [null,Validators.required],
      MaintenanceBy:  [null,Validators.required],
    })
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

   onSelect(event){
    this.selectedUser = event.item.id;
  }

  Add(){
    debugger;
    if(this.MaintenanceForm.valid && (this.FileErrorMessage ==null || this.FileErrorMessage=='')){
      
      let files = this.file.nativeElement.files;     
      let value = this.MaintenanceForm.value;
      value.LastPPMDate = this.datepipe.transform(value.LastPPMDate,this.homeService.SystemDateFormats.serverDateFormat); 
      value.NextPPMDate = this.datepipe.transform(value.NextPPMDate,this.homeService.SystemDateFormats.serverDateFormat);
      value.MachineId = this.machineId;
      value.ImageName=this.imgurl;  
      value.MaintenanceBy = this.selectedUser;   
      let formdata = new FormData();     
      if(files.length>0){
       for(var i=0;i<files.length;i++){
         formdata.append("file",files[i], files[i].name)
       }
      }
      for ( var key in value ) {
        if(value[key]==null)
        {
          continue;
        }
        formdata.append(key, value[key]);
        }
        this.loader.show();    
      this.machineService.AddNewSchedule(formdata).subscribe(resp=>{
        this.loader.hide();

        if(resp.status==Status.Success){
          this.bsmodalRef.hide();
         this.alert.ShowSuccessAlert(resp.message);
        }
        else{
          this.alert.ShowErrorAlert(resp.message);
        }
      })
    }
    else{
      // Object.values(this.MaintenanceForm.controls).forEach((ele)=>{
      //   ele.markAsTouched();
      // })
      let obj = this.MaintenanceForm.controls;
      Object.keys(obj).map(
        function(e){
          return obj[e]
        }
      ).forEach((ele)=>{
        ele.markAsTouched();
      })
    }
  }
  onFileChange(){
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
  Cancel(){
    this.MaintenanceForm.reset();
    this.bsmodalRef.hide();
  }
  OnMaintainedByChange(event){
    
   if(!this.UserList.includes(event)){
    this.MaintenanceForm.get('MaintenanceBy').setValue(null);
   }
  }
  OnLastPPmDateChange(date){
    
   
    if(date !=null)
    { 
      var newdate = new Date(date);
      newdate.setDate(newdate.getDate() +1);
      this.minPPMDate= newdate;
    }

    let value = this.MaintenanceForm.get('NextPPMDate').value;
    if(value !=undefined){
      if(date>=value){
        this.MaintenanceForm.get('NextPPMDate').setValue(null);
      }
    }


  }

  onValueChange(){

    debugger;
     if(this.MaintenanceForm.get('LastPPMDate').valid && this.MaintenanceForm.get('LastPPMDate').value !=null && this.MaintenanceForm.get('LastPPMDate').value !=""){
       const _combine = combineLatest(
         this.modalService.onHide
     
       ).subscribe(() => this.changeDetection.markForCheck());
     
       this.subscriptionTimePicker.push(
         this.modalService.onHide.subscribe(() => {
           debugger;
           let dateValue : Date = this.MaintenanceForm.get('LastPPMDate').value;
           var hrs = this.homeService.CurrentTime.hrs;
           var min   = this.homeService.CurrentTime.min;
            
           dateValue.setHours(hrs);
           dateValue.setMinutes(min);
           this.MaintenanceForm.get('LastPPMDate').setValue(dateValue);
 
           this.datePicker.nativeElement.value= this.datepipe.transform(dateValue,'dd-MM-yyyy hh:mm aa');
         })
       );
     
       this.bsTimePickedModal = this.modalService.show(TimePickComponent
         , { class: 'time_picker_model',backdrop: true,
         ignoreBackdropClick: true, keyboard: false  });
     }
     
       
       }
      
}
