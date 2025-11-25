import { Component, OnInit } from '@angular/core';
import { DamagedService } from '../../../../Services/damaged.service';
import { Status } from '../../../../Models/response-model';
import { FormGroup, FormBuilder } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { MissingService } from '../../../../Services/missing.service';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { DatePipe } from '@angular/common';
import { Location } from '@angular/common';
import { HomeService } from '../../../../Services/home.service';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';
@Component({
  selector: 'app-missingreport',
  templateUrl: './missingreport.component.html',
  styleUrls: ['./missingreport.component.css']
})
export class MissingreportComponent implements OnInit {
  bsdatepickerConfig: { containerClass: string; };
  statusList: any;
  downloadUrl: string;

  MissingReportForm: FormGroup;
  missingdetaillist: any;
  errormsg: string;
  pdfUrl: string;
  UserPermisionButton:any;
  constructor(private fn: SingltonserviceService,
    private damagedService:DamagedService,private formBuilder:FormBuilder,private loader : NgxSpinnerService
    ,private missingservice:MissingService, private alert:CommonAlertService,private datepipe:DatePipe ,private location:Location ,private homeService: HomeService) { }

  ngOnInit() {
    
    this.loadForm();
    this.LoadAllMissingDetail();
    this.getStatus() ;
    this.UserPermisionButton=this.fn.GetObjectByMenuName('Reports');
    this.bsdatepickerConfig =Object.assign({}, { containerClass: 'theme-dark-blue' });
  }
  loadForm(): any {
    this.MissingReportForm = this.formBuilder.group({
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
         //console.log(this.statusList);
      }
      else{
       this.statusList= [];
 
      }
    })

  }
  LoadAllMissingDetail(): any {
    this.loader.show();
    var value = this.MissingReportForm.value;
    value.from = value.from==null || value.from==''?'': this.datepipe.transform(value.from,this.homeService.SystemDateFormats.serverDateFormat);
    value.to = value.to==null || value.to==''?'': this.datepipe.transform(value.to,this.homeService.SystemDateFormats.serverDateFormat);
    
  //let value=this.setReportForm.value;   
  this.missingservice.GetAllmissingDetail(value).subscribe(resp => {
    this.loader.hide();
    
   if(resp.status==Status.Success){
    this.downloadUrl = "/Missing/Missingdetailxlsx?from="+value.from+"&to="+value.to+"&status="+value.status+"&search="+value.search;
    this.pdfUrl = "home/GetMissingReport?from="+value.from+"&to="+value.to+"&status="+value.status+"&search="+value.search;

    this.missingdetaillist = resp.data;
    console.log(this.missingdetaillist);
    
   }
   else{
      this.alert.ShowErrorAlert(resp.message);
   }
  });
 
}
Search(){
  
  var value = this.MissingReportForm.value;
  if((value.from ==null || value.from=='') && (value.to !=null && value.to !='')){
    this.alert.ShowErrorAlert('Please Select From Date first');
    this.MissingReportForm.get('to').setValue('');
  }
  if (new Date(value.to) < new Date(value.from)) {
    if(value.to==null || value.to=="")
    {
      this.LoadAllMissingDetail();
    }
    else
    {
      this.errormsg = "To date should be Greater than From date";

    }   }   
  else{
    this.LoadAllMissingDetail();
  }

    
  
}
Back()
{
  this.location.back()
 // this.router.navigateByUrl("/private/machineoperator")
}
}
