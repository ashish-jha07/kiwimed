import { Component,ViewChild,ElementRef,ChangeDetectorRef, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { BsModalRef, BsDatepickerConfig } from 'ngx-bootstrap';
import { InstrumentService } from '../../../../Services/instrument.service';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { UserService } from '../../../../Services/user.service';
import { Status } from '../../../../Models/response-model';
import { Router } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { HomeService } from '../../../../Services/home.service';
import { UtilitiesService } from '../../../../Helpers/utilities.service';
import { TimePickComponent } from '../../time-pick/time-pick.component';
import { BsModalService,  ModalDirective } from 'ngx-bootstrap/modal';
import { combineLatest, Subscription } from 'rxjs';
import { DatePipe, formatDate } from '@angular/common';

@Component({
  selector: 'app-dispose-instruments',
  templateUrl: './dispose-instruments.component.html',
  styleUrls: ['./dispose-instruments.component.css']
})
export class DisposeInstrumentsComponent implements OnInit {
  @ViewChild('datePicker') datePicker  : ElementRef ;

  DisposeForm: FormGroup;
  UserList : any[]=[];
  bsdatepickerConfig: Partial<BsDatepickerConfig>;
  selectedUser: any;
  InstrumentId: any;
  Reasons: any;
  AvailableQuantity:any;
  minPPMDate: Date;
  madPurchaseDate: Date=  new Date();
  subscriptionTimePicker: any[]=[];
  bsTimePickedModal: BsModalRef;
  purchaesdByUser: any;

  constructor(private router: Router,private userservice: UserService,private formBuilder: FormBuilder, 
    private instrumentservice: InstrumentService,private alert:CommonAlertService,private bsmodalRef : BsModalRef,
    private loader : NgxSpinnerService ,
    private changeDetection: ChangeDetectorRef,private modalService: BsModalService, 
    private homeService:HomeService,private utilities: UtilitiesService,private datepipe:DatePipe) { }

  ngOnInit() {
    this.bsdatepickerConfig =Object.assign({}, { containerClass: 'theme-dark-blue',dateInputFormat: 'DD-MM-YYYY hh:mm A' });
    this.LoadForm();
    this.GetActiveUsers();
    this.GetReasons();
  }
  GetReasons(): any {
    this.instrumentservice.GetDisposeReason().subscribe(Resp=>{
      if(Resp.status==Status.Success){
        this.Reasons = Resp.data;

      }
      else{
        this.Reasons = [];
      }
    })
  }
  LoadForm(): any {
    this.DisposeForm = this.formBuilder.group({
  
      DisposedBy : [null,Validators.required],
      DisposedOn :[null,Validators.required],
      Quanity :[null,Validators.required],
      ReasonId : ['0',Validators.required],
      Comment:['']
     })
  }
  onValueChange(){

    debugger;
     if(this.DisposeForm.get('DisposedOn').valid && this.DisposeForm.get('DisposedOn').value !=null && this.DisposeForm.get('DisposedOn').value !=""){
       const _combine = combineLatest(
         this.modalService.onHide
     
       ).subscribe(() => this.changeDetection.markForCheck());
     
       this.subscriptionTimePicker.push(
         this.modalService.onHide.subscribe(() => {
           debugger;
           let dateValue : Date = this.DisposeForm.get('DisposedOn').value;
           
           var hrs = this.homeService.CurrentTime.hrs;
           var min   = this.homeService.CurrentTime.min;
            
           dateValue.setHours(hrs);
           dateValue.setMinutes(min);
           this.DisposeForm.get('DisposedOn').setValue(dateValue);
 
           this.datePicker.nativeElement.value= this.datepipe.transform(dateValue,'dd-MM-yyyy hh:mm aa');
         })
       );
     
       this.bsTimePickedModal = this.modalService.show(TimePickComponent
         , { class: 'time_picker_model',backdrop: true,
         ignoreBackdropClick: true, keyboard: false  });
     }
       
       }

  GetActiveUsers(): any {
    let module = this.InstrumentId !=null ? "IP": '';

    let InstrumentId = this.InstrumentId !=null ? this.InstrumentId:  '';
    this.userservice.getActiveEditUsers(module,InstrumentId).subscribe(resp => {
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
  Save(){
    if(this.DisposeForm.valid){
      let value = this.DisposeForm.value;
    if(value.Quanity>0){
      this.loader.show();
      value.InstrumentId = this.InstrumentId;
      value.DisposedBy = this.selectedUser;
      this.instrumentservice.DisposeInstrument(value).subscribe(resp=>{
      this.loader.hide();

        if(resp.status==Status.Success){
          this.bsmodalRef.hide();
          this.alert.ShowSuccessAlert(resp.message);
      //this.router.navigateByUrl("/private/instruments");
      this.LoadForm();
      }
        else{
          this.bsmodalRef.hide();

          this.alert.ShowErrorAlert(resp.message);
        }
      })
    }
  }
    else{
      // Object.values(this.DisposeForm.controls).forEach((ele)=>{
      //   ele.markAsTouched();
      // })
      let obj = this.DisposeForm.controls;
      Object.keys(obj).map(
        function(e){
          return obj[e]
        }
      ).forEach((ele)=>{
        ele.markAsTouched();
      })
    }
  }
  Cancel(){
    
    this.bsmodalRef.hide();
  }
  OnDisposedByChange(event){
    
  //  let value = this.machineForm.get('PurchasedOn').value;
   if(!this.UserList.includes(event)){
    this.DisposeForm.get('DisposedBy').setValue(null);
   }
  }
}
