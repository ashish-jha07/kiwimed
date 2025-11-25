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
  selector: 'app-senttorepairreport',
  templateUrl: './senttorepairreport.component.html',
  styleUrls: ['./senttorepairreport.component.css']
})
export class SenttorepairreportComponent implements OnInit {
  InstrumentrepairReportForm: FormGroup;
  statusList: any;
  repairdetaillist: any=[];
  bsdatepickerConfig: { containerClass: string; };
  errormsg: string;
  downloadUrl: string;
  pdfUrl: string;
  UserPermisionButton:any;
  constructor(private fn:SingltonserviceService,private formBuilder:FormBuilder,private damagedService:DamagedService,private loader : NgxSpinnerService,
    private datepipe:DatePipe,private alert:CommonAlertService,private location:Location,private homeService: HomeService) { }

  ngOnInit() {
    this.UserPermisionButton=this.fn.GetObjectByMenuName('Reports');
    this.loadForm();
    this.LoadSenttoRepairDetail();
    this.getStatus() ;
    this.bsdatepickerConfig =Object.assign({}, { containerClass: 'theme-dark-blue' });

  
  }
  loadForm(): any {
    this.InstrumentrepairReportForm = this.formBuilder.group({
      from: [this.homeService.defaultFromDateForReports()],
      to: [this.homeService.defaultToDateForReports()],
      status:['0'],
      search:[''],
      vendorname:['']
    })
   }
  getStatus() {
    
    this.damagedService.getDamagedStatus().subscribe(resp=>{
      if(resp.status==Status.Success){
        
         this.statusList= resp.data.filter(x=>x.id!=1 && x.id!=2);
         //console.log(this.statusList);
      }
      else{ 
       this.statusList= [];
 
      }
    })

  }
  LoadSenttoRepairDetail(): any {
    this.loader.show();
    var value = this.InstrumentrepairReportForm.value;
    value.from = value.from==null || value.from==''?'': this.datepipe.transform(value.from,this.homeService.SystemDateFormats.serverDateFormat);
    value.to = value.to==null || value.to==''?'': this.datepipe.transform(value.to,this.homeService.SystemDateFormats.serverDateFormat);
    
  //let value=this.setReportForm.value;   
  this.damagedService.GetAllRepairDetail(value).subscribe(resp => {
    this.loader.hide();
    
   if(resp.status==Status.Success){
    this.downloadUrl = "/DamagedRepair/senttorepairxlsx?from="+value.from+"&to="+value.to+"&status="+value.status+"&search="+value.search+"&vendorname="+value.vendorname
    this.pdfUrl = "home/GetSentTorepairReport?from="+value.from+"&to="+value.to+"&status="+value.status+"&search="+value.search+"&vendorname="+value.vendorname

    this.repairdetaillist = resp.data;
    console.log(this.repairdetaillist);
    
   }
   else{
      this.alert.ShowErrorAlert(resp.message);
   }
  });
 
}
  
Search(){
  
  var value = this.InstrumentrepairReportForm.value;
  if((value.from ==null || value.from=='') && (value.to !=null && value.to !='')){
    this.alert.ShowErrorAlert('Please Select From Date first');
    this.InstrumentrepairReportForm.get('to').setValue('');
  }
  if (new Date(value.to) < new Date(value.from)) {
    if(value.to==null || value.to=="")
    {
      this.LoadSenttoRepairDetail();
    }
    else
    {
      this.errormsg = "To date should be Greater than From date";

    }     }
  else{
    this.LoadSenttoRepairDetail();
  }

    
  
}
Back()
{
  this.location.back()
}
}
