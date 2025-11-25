import { Component, OnInit } from '@angular/core';
import { FormGroup, FormBuilder } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { NgxSpinnerService } from 'ngx-spinner';
import { Status } from '../../../../Models/response-model';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { InstrumentService } from '../../../../Services/instrument.service';
import { SetService } from '../../../../Services/set.service';
import { Router } from '@angular/router';
import { Location } from '@angular/common';
import { HomeService } from '../../../../Services/home.service';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';
@Component({
  selector: 'app-frequentlyusedinstrumentreport',
  templateUrl: './frequentlyusedinstrumentreport.component.html',
  styleUrls: ['./frequentlyusedinstrumentreport.component.css']
})
export class FrequentlyusedinstrumentreportComponent implements OnInit {
  FrequentlyUsedReportForm: FormGroup;
  frequentlyinstrumntlist: any=[];
  DepartmentList: any;
  bsdatepickerConfig: { containerClass: string; };
  errormsg: string;
  downloadUrl: string;
  pdfUrl: string;
  UserPermisionButton:any;
  constructor(private fn:SingltonserviceService,private formBuilder:FormBuilder,private datepipe:DatePipe,private loader : NgxSpinnerService,
    private alert:CommonAlertService,private instrumentsevice:InstrumentService,private setservice:SetService,private router:Router,private location:Location,private homeService: HomeService) { }

  ngOnInit() {
    this.UserPermisionButton=this.fn.GetObjectByMenuName('Reports');
    this.loadForm();
    this.GetDepartments();
    this.frequentlyUsedInstrumntDetail();
    this.bsdatepickerConfig =Object.assign({}, { containerClass: 'theme-dark-blue' });

  }
  loadForm(): any {
    this.FrequentlyUsedReportForm = this.formBuilder.group({
      from: [this.homeService.defaultFromDateForReports()],
      to: [this.homeService.defaultToDateForReports()],
      vendorname:[''],
      search:[''],
      department:['0']
    })
   }
   GetItemBarcode(itembarcode)
   {
    //this.router.navigateByUrl('/private/singleinstrumentreport')
    this.router.navigateByUrl('/private/singleinstrumentreport?itembarcode='+itembarcode);
   }
   frequentlyUsedInstrumntDetail(): any {
    this.loader.show();
    var value = this.FrequentlyUsedReportForm.value;
    value.from = value.from==null || value.from==''?'': this.datepipe.transform(value.from, 
      this.homeService.SystemDateFormats.serverDateFormat);
    value.to = value.to==null || value.to==''?'': this.datepipe.transform(value.to,
      this.homeService.SystemDateFormats.serverDateFormat);
    
  //let value=this.setReportForm.value;   
  this.instrumentsevice.GetAllfrequentlyusedDetail(value).subscribe(resp => {
    this.loader.hide();
    
   if(resp.status==Status.Success){
    this.downloadUrl = "/Instruments/frequentlyusedinstrumentxlsx?from="+value.from+"&to="+value.to+"&vendorname="+value.vendorname+"&search="+value.search+"&department="+value.department;
    this.pdfUrl = "home/GetFrequentlyUsedReport?from="+value.from+"&to="+value.to+"&vendorname="+value.vendorname+"&search="+value.search+"&department="+value.department;

    this.frequentlyinstrumntlist = resp.data;
    //console.log(this.frequentlyinstrumntlist);
    
   }
   else{
      this.alert.ShowErrorAlert(resp.message);
   }
  });
 
}
GetDepartments(): any {
  this.setservice.GetDepartments().subscribe(resp => {
    if (resp.status == Status.Success) {
      console.log(resp.data);
      this.DepartmentList = resp.data;

    }
    else {
      this.DepartmentList = [];
    }
  })
}
  
Search(){
  debugger;
  var value = this.FrequentlyUsedReportForm.value;
  if((value.from ==null || value.from=='') && (value.to !=null && value.to !='')){
    this.alert.ShowErrorAlert('Please Select From Date first');
    this.FrequentlyUsedReportForm.get('to').setValue('');
  }
  if (new Date(value.to) < new Date(value.from)) {
    if(value.to==null || value.to=="")
    {
      this.frequentlyUsedInstrumntDetail();
    }
    else
    {
      this.errormsg = "To date should be Greater than From date";

    } 
   }
  else{
    this.frequentlyUsedInstrumntDetail();
  }
}
Back()
{
  this.location.back()
 // this.router.navigateByUrl("/private/machineoperator")
}
}
