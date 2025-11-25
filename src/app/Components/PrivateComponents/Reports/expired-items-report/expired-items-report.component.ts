import { Component, OnInit } from '@angular/core';
import { FormGroup, FormBuilder } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { NgxSpinnerService } from 'ngx-spinner';
import { Status } from '../../../../Models/response-model';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { InstrumentService } from '../../../../Services/instrument.service';
import { SetService } from '../../../../Services/set.service';
import { Router } from '@angular/router';
import { UserService } from '../../../../Services/user.service';
import { Location } from '@angular/common';
import { HomeService } from '../../../../Services/home.service';
import { OperationRoomService } from '../../../../Services/OperationRoom.service';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';
@Component({
  selector: 'app-expired-items-report',
  templateUrl: './expired-items-report.component.html',
  styleUrls: ['./expired-items-report.component.css']
})
export class ExpiredItemsReportComponent implements OnInit {
  ItemExpireForm: FormGroup;
  bsdatepickerConfig: { containerClass: string; };
  UserList: any;
  insttrumentExpirelist: any =[];
  errormsg: string;
  downloadUrl: string;
  pdfUrl: string;
  UserPermisionButton:any;
  constructor(private fn:SingltonserviceService,private formBuilder: FormBuilder, private datepipe: DatePipe, private loader: NgxSpinnerService,
    private alert: CommonAlertService, private operatingroomservice: OperationRoomService, private setservice: SetService,
    private router:Router,private userservice:UserService,private location:Location,private homeService: HomeService) { }

  ngOnInit() {
    this.UserPermisionButton=this.fn.GetObjectByMenuName('Reports');
    this.loadForm();
    this.GetActiveUsers();
    this. getExpireInstrumentDetail();
    this.bsdatepickerConfig =Object.assign({}, { containerClass: 'theme-dark-blue' });
  }
  loadForm(): any {
    this.ItemExpireForm = this.formBuilder.group({
      search:[''],
      operator:['0']
    })
   }
  GetActiveUsers(): any {
    this.userservice.getActiveUsers().subscribe(resp=>{
      if(resp.status==Status.Success){
        this.UserList = resp.data
        // console.log(this.UserList)
      }
      else {
        this.UserList = [];
      }
    })
   }
   getExpireInstrumentDetail(): any {
    this.loader.show();
    var value = this.ItemExpireForm.value;
    
  //let value=this.setReportForm.value;   
     this.operatingroomservice.GetAllExpiredInstrumentDetails(value.search).subscribe(resp => {
      this.loader.hide();
    
       if (resp.status == Status.Success) {
         this.downloadUrl = "/OperationRoom/ExportGetAllExpiredInstrumentDetails?itemId=" + value.search;
         this.pdfUrl = "home/expireditemsreport?itemId=" + value.search;

    this.insttrumentExpirelist = resp.data;
    console.log(this.insttrumentExpirelist);
    
   }
   else{
      this.alert.ShowErrorAlert(resp.message);
   }
  });
 
}

  
Search(){
  
  var value = this.ItemExpireForm.value;
  if((value.from ==null || value.from=='') && (value.to !=null && value.to !='')){
    this.alert.ShowErrorAlert('Please Select From Date first');
    this.ItemExpireForm.get('to').setValue('');
  }
  if ((value.to) < (value.from)) {
    if(value.to==null || value.to=="")
    {
      this.getExpireInstrumentDetail();
    }
    else
    {
      this.errormsg = "To date should be Greater than From date";

    }   }
  else{
    this.getExpireInstrumentDetail();
  }
}
Back()
{
  this.location.back()
 // this.router.navigateByUrl("/private/machineoperator")
}
}
