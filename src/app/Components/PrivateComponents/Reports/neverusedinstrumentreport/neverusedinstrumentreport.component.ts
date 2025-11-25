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
  selector: 'app-neverusedinstrumentreport',
  templateUrl: './neverusedinstrumentreport.component.html',
  styleUrls: ['./neverusedinstrumentreport.component.css']
})
export class NeverusedinstrumentreportComponent implements OnInit {
  downloadUrl: string;
  neverinstrumntlist: any = [];
  NeverUsedReportForm: FormGroup;
  bsdatepickerConfig: { containerClass: string; };
  DepartmentList: any;
  errormsg: string;
  pdfUrl: string;
  UserPermisionButton:any;
  constructor(private fn:SingltonserviceService,private formBuilder:FormBuilder,private datepipe:DatePipe,private loader : NgxSpinnerService,
    private alert:CommonAlertService,private instrumentsevice:InstrumentService,private setservice:SetService,private router:Router
    ,private location:Location,private homeService: HomeService ) {
      this.UserPermisionButton=this.fn.GetObjectByMenuName('Reports');
     }

  ngOnInit() {
    this.loadForm();
    this.GetDepartments();
    this.NeverUsedInstrumntDetail();
    this.bsdatepickerConfig =Object.assign({}, { containerClass: 'theme-dark-blue' });
  }
  loadForm(): any {
    this.NeverUsedReportForm = this.formBuilder.group({
      from: [this.homeService.defaultFromDateForReports()],
      to: [this.homeService.defaultToDateForReports()],
      vendorname:[''],
      search:[''],
      department:['0']
    })
   }
   GetItemBarcode(itembarcode)
   {
    this.router.navigateByUrl('/private/singleinstrumentreport')
    this.router.navigateByUrl('/private/singleinstrumentreport?itembarcode='+itembarcode);
   }
   NeverUsedInstrumntDetail(): any {
    this.loader.show();
    var value = this.NeverUsedReportForm.value;
    value.from = value.from==null || value.from==''?'': this.datepipe.transform(value.from,this.homeService.SystemDateFormats.serverDateFormat);
    value.to = value.to==null || value.to==''?'': this.datepipe.transform(value.to,this.homeService.SystemDateFormats.serverDateFormat);
    
  //let value=this.setReportForm.value;   
  this.instrumentsevice.GetAllNeverusedDetail(value).subscribe(resp => {
    this.loader.hide();
    
   if(resp.status==Status.Success){
    this.downloadUrl = "/Instruments/neverlyusedinstrumentxlsx?from="+value.from+"&to="+value.to+"&vendorname="+value.vendorname+"&search="+value.search+"&department="+value.department;
    this.pdfUrl = "home/GetNeverUsedReport?from="+value.from+"&to="+value.to+"&vendorname="+value.vendorname+"&search="+value.search+"&department="+value.department;

    this.neverinstrumntlist = resp.data;
   // console.log(this.neverinstrumntlist);
    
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
  
  var value = this.NeverUsedReportForm.value;
  if((value.from ==null || value.from=='') && (value.to !=null && value.to !='')){
    this.alert.ShowErrorAlert('Please Select From Date first');
    this.NeverUsedReportForm.get('to').setValue('');
  }
  if (new Date(value.to) < new Date(value.from)) {
    if(value.to==null || value.to=="")
    {
      this.NeverUsedInstrumntDetail();
    }
    else
    {
      this.errormsg = "To date should be Greater than From date";

    }   }  
  else{
    this.NeverUsedInstrumntDetail();
  }
}
Back()
{
  this.location.back()
 // this.router.navigateByUrl("/private/machineoperator")
}

}
