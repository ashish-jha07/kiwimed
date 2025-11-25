import { Component, OnInit } from '@angular/core';
import { FormGroup, FormBuilder } from '@angular/forms';
import { DamagedService } from '../../../../Services/damaged.service';
import { Status } from '../../../../Models/response-model';
import { NgxSpinnerService } from 'ngx-spinner';
import { DatePipe } from '@angular/common';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { Location } from '@angular/common';
import { HomeService } from '../../../../Services/home.service';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';
@Component({
  selector: 'app-damagereport',
  templateUrl: './damagereport.component.html',
  styleUrls: ['./damagereport.component.css']
})
export class DamagereportComponent implements OnInit {
  bsdatepickerConfig: { containerClass: string; };
  downloadUrl: string;

  DamagedReportForm: FormGroup;
  statusList: any;
  damagedetaillist: any=[];
  errormsg: string;
  pdfUrl: string;
  UserPermisionButton:any;
  constructor(private fn:SingltonserviceService,private formBuilder:FormBuilder,private damagedService:DamagedService,private loader : NgxSpinnerService,
    private datepipe:DatePipe,private alert:CommonAlertService,private location:Location,private homeService: HomeService) { }

  ngOnInit() {
    this.UserPermisionButton=this.fn.GetObjectByMenuName('Reports');
    this.loadForm();
    this.LoadAlldamagedDetail();
    this.getStatus() ;
    this.bsdatepickerConfig =Object.assign({}, { containerClass: 'theme-dark-blue' });

  }
  loadForm(): any {
    this.DamagedReportForm = this.formBuilder.group({
      from: [this.homeService.defaultFromDateForReports()],
      to: [this.homeService.defaultToDateForReports()],
      status:['0'],
      search:['']
    })
   }
  getStatus() {
    
    this.damagedService.getDamagedStatus().subscribe(resp=>{
      if(resp.status==Status.Success){
         this.statusList= resp.data;
         console.log(this.statusList);
      }
      else{ 
       this.statusList= [];
 
      }
    })

  }
  LoadAlldamagedDetail(): any {
    this.loader.show();
    var value = this.DamagedReportForm.value;
    value.from = value.from==null || value.from==''?'': this.datepipe.transform(value.from,this.homeService.SystemDateFormats.serverDateFormat);
    value.to = value.to==null || value.to==''?'': this.datepipe.transform(value.to,this.homeService.SystemDateFormats.serverDateFormat);
    
  //let value=this.setReportForm.value;   
  this.damagedService.GetAlldamagedDetail(value).subscribe(resp => {
    this.loader.hide();
    
   if(resp.status==Status.Success){
    this.downloadUrl = "/DamagedRepair/damagedinstrumentxlsx?from="+value.from+"&to="+value.to+"&status="+value.status+"&search="+value.search;
    this.pdfUrl = "home/GetDamagedReport?from="+value.from+"&to="+value.to+"&status="+value.status+"&search="+value.search;

    this.damagedetaillist = resp.data;
      
    console.log(this.damagedetaillist);
    
   }
   else{
      this.alert.ShowErrorAlert(resp.message);
   }
  });
 
}
  
Search(){
  debugger;
  var value = this.DamagedReportForm.value;
  if((value.from ==null || value.from=='') && (value.to !=null && value.to !='')){
    this.alert.ShowErrorAlert('Please Select From Date first');
    this.DamagedReportForm.get('to').setValue('');
  }
  if (new Date(value.to) < new Date(value.from)) {
    if(value.to==null || value.to=="")
    {
      this.LoadAlldamagedDetail();
    }
    else
    {
      this.errormsg = "To date should be Greater than From date";

    }
  }
  else{
    this.LoadAlldamagedDetail();
  }

    
  
}
Back()
{
  this.location.back()
 // this.router.navigateByUrl("/private/machineoperator")
}
}
