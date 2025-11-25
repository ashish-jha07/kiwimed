import { Component, OnInit } from '@angular/core';
import { Status } from '../../../../Models/response-model';
import { NgxSpinnerService } from 'ngx-spinner';
import { DatePipe } from '@angular/common';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { FormGroup, FormBuilder } from '@angular/forms';
import { DamagedService } from '../../../../Services/damaged.service';
import { Location } from '@angular/common';
import { HomeService } from '../../../../Services/home.service';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';
@Component({
  selector: 'app-descardedreport',
  templateUrl: './descardedreport.component.html',
  styleUrls: ['./descardedreport.component.css']
})
export class DescardedreportComponent implements OnInit {
  downloadUrl: string;

  DescardedReportForm: FormGroup;
  statusList: any;
  descarddetaillist: any=[];
  bsdatepickerConfig: { containerClass: string; };
  errormsg: string;
  pdfUrl: string;
  UserPermisionButton:any;
  constructor(private fn:SingltonserviceService,private formBuilder:FormBuilder,private damagedService:DamagedService,private loader : NgxSpinnerService,
    private datepipe:DatePipe,private alert:CommonAlertService,private location:Location, private homeService: HomeService) { }

  ngOnInit() {
    this.UserPermisionButton=this.fn.GetObjectByMenuName('Reports');
    this.loadForm();
    this.LoadDescardDetail();
    this.getStatus() ;
    this.bsdatepickerConfig =Object.assign({}, { containerClass: 'theme-dark-blue' });
  }
  loadForm(): any {
    this.DescardedReportForm = this.formBuilder.group({
      from: [this.homeService.defaultFromDateForReports()],
      to: [this.homeService.defaultToDateForReports()],
      vendorname:[''],
      search:['']
    })
   }
  getStatus() {
    
    this.damagedService.getDamagedStatus().subscribe(resp=>{
      if(resp.status==Status.Success){
         this.statusList= resp.data;
         //console.log(this.statusList);
      }
      else{ 
       this.statusList= [];
 
      }
    })

  }
  LoadDescardDetail(): any {
    this.loader.show();
    var value = this.DescardedReportForm.value;
    value.from = value.from==null || value.from==''?'': this.datepipe.transform(value.from,this.homeService.SystemDateFormats.serverDateFormat);
    value.to = value.to==null || value.to==''?'': this.datepipe.transform(value.to,this.homeService.SystemDateFormats.serverDateFormat);
    
  //let value=this.setReportForm.value;   
  this.damagedService.GetAllDescardDetail(value).subscribe(resp => {
    this.loader.hide();
    
   if(resp.status==Status.Success){
    this.downloadUrl = "/DamagedRepair/discardedxlsx?from="+value.from+"&to="+value.to+"&vendorname="+value.vendorname+"&search="+value.search;
    this.pdfUrl = "home/GetDiscardedReport?from="+value.from+"&to="+value.to+"&vendorname="+value.vendorname+"&search="+value.search;

    this.descarddetaillist = resp.data;
    console.log(this.descarddetaillist);
    
   }
   else{
      this.alert.ShowErrorAlert(resp.message);
   }
  });
 
}
  
Search(){
  
  var value = this.DescardedReportForm.value;
  if((value.from ==null || value.from=='') && (value.to !=null && value.to !='')){
    this.alert.ShowErrorAlert('Please Select From Date first');
    this.DescardedReportForm.get('to').setValue('');
  }
  if (new Date(value.to) < new Date(value.from)) {
    if(value.to==null || value.to=="")
    {
      this.LoadDescardDetail();
    }
    else
    {
      this.errormsg = "To date should be Greater than From date";

    }
  }
  else{
    this.LoadDescardDetail();
  }
}
Back()
{
  this.location.back()
 // this.router.navigateByUrl("/private/machineoperator")
}
}
