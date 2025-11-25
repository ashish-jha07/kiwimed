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
import { SingltonserviceService } from '../../../../Services/singltonservice.service';
@Component({
  selector: 'app-instrumentpurchasereport',
  templateUrl: './instrumentpurchasereport.component.html',
  styleUrls: ['./instrumentpurchasereport.component.css']
})
export class InstrumentpurchasereportComponent implements OnInit {
  PurchaseInstrumentReportForm: FormGroup;
  bsdatepickerConfig: { containerClass: string; };
  UserList: any;
  insttrumentpurchaselist: any=[];
  errormsg: string;
  downloadUrl: string;
  pdfUrl: string;
  UserPermisionButton:any;
  constructor(private fn:SingltonserviceService,private formBuilder:FormBuilder,private datepipe:DatePipe,private loader : NgxSpinnerService,
    private alert:CommonAlertService,private instrumentsevice:InstrumentService,private setservice:SetService,
    private router:Router,private userservice:UserService,private location:Location,private homeService: HomeService) { }

  ngOnInit() {
    this.UserPermisionButton=this.fn.GetObjectByMenuName('Reports');
   
    this.loadForm();
    this.GetActiveUsers();
    this. getPurchaseInstrumentDetail();
    this.bsdatepickerConfig =Object.assign({}, { containerClass: 'theme-dark-blue' });
  }
  loadForm(): any {
    this.PurchaseInstrumentReportForm = this.formBuilder.group({
      from: [this.homeService.defaultFromDateForReports()],
      to: [this.homeService.defaultToDateForReports()],
      vendorname:[''],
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
   getPurchaseInstrumentDetail(): any {
    this.loader.show();
    var value = this.PurchaseInstrumentReportForm.value;
    value.from = value.from==null || value.from==''?'': this.datepipe.transform(value.from,this.homeService.SystemDateFormats.serverDateFormat);
    value.to = value.to==null || value.to==''?'': this.datepipe.transform(value.to,this.homeService.SystemDateFormats.serverDateFormat);
    
  //let value=this.setReportForm.value;   
  this.instrumentsevice.GetallpurchaseinstrumentDetail(value).subscribe(resp => {
    this.loader.hide();
    
   if(resp.status==Status.Success){
    this.downloadUrl = "/Instruments/instrumentpurchasedxlsx?from="+value.from+"&to="+value.to+"&vendorname="+value.vendorname+"&search="+value.search+"&operatorname="+value.operator;
    this.pdfUrl = "home/InstrumentPurchaseReport?from="+value.from+"&to="+value.to+"&vendorname="+value.vendorname+"&search="+value.search+"&operatorname="+value.operator;

    this.insttrumentpurchaselist = resp.data;
    console.log(this.insttrumentpurchaselist);
    
   }
   else{
      this.alert.ShowErrorAlert(resp.message);
   }
  });
 
}

  
Search(){
  
  var value = this.PurchaseInstrumentReportForm.value;
  if((value.from ==null || value.from=='') && (value.to !=null && value.to !='')){
    this.alert.ShowErrorAlert('Please Select From Date first');
    this.PurchaseInstrumentReportForm.get('to').setValue('');
  }
  if (new Date(value.to) < new Date(value.from)) {
    if(value.to==null || value.to=="")
    {
      this.getPurchaseInstrumentDetail();
    }
    else
    {
      this.errormsg = "To date should be Greater than From date";

    }   }
  else{
    this.getPurchaseInstrumentDetail();
  }
}
Back()
{
  this.location.back()
 // this.router.navigateByUrl("/private/machineoperator")
}
}
