import { Component, OnInit } from '@angular/core';
import { FormGroup, FormBuilder } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { NgxSpinnerService } from 'ngx-spinner';
import { ActivatedRoute, Router } from '@angular/router';
import { Status } from '../../../../Models/response-model';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { InstrumentService } from '../../../../Services/instrument.service';
import { SetService } from '../../../../Services/set.service';
import { Location } from '@angular/common';
import { HomeService } from '../../../../Services/home.service';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';
@Component({
  selector: 'app-singleinstrumentreport',
  templateUrl: './singleinstrumentreport.component.html',
  styleUrls: ['./singleinstrumentreport.component.css']
})
export class SingleinstrumentreportComponent implements OnInit {
  SingleInstrumntReportForm: FormGroup;
  bsdatepickerConfig: { containerClass: string; };
  DepartmentList: any;
  singleinstrumntlist: any=[];
  ItemBarcode: any = '';
  isCallFromOtherPage: boolean = false;
  errormsg: string;
  downloadUrl: string;
  pdfUrl: string;
  UserPermisionButton:any;
  constructor(private fn:SingltonserviceService,private formBuilder:FormBuilder,private datepipe:DatePipe,private loader : NgxSpinnerService,
    private alert:CommonAlertService,private instrumentsevice:InstrumentService,private setservice:SetService,
    private route: ActivatedRoute, private location: Location, private homeService: HomeService, private router1: Router) { }

  ngOnInit() {
    this.UserPermisionButton=this.fn.GetObjectByMenuName('Reports');
    this.route.queryParams.subscribe(params => {
      // this.Lotnumber = params["lotnumber"];
      // this.Loadedon = params["lodedon"];      
      if (params["itembarcode"] != undefined) {  
        this.ItemBarcode = params["itembarcode"];
        this.isCallFromOtherPage = true;
        this.SingleInstrumntReportForm = this.formBuilder.group({
          from: [new Date('01/01/2000')], // pass defalt dates when page call from other page in and hide date textboxes
          to: [new Date('01/01/2099')],
          search: [this.ItemBarcode],
        })
      }
      else {
        this.loadForm();
      }
      this.SingleInstrumntReportDetail();  
  });  
    this.bsdatepickerConfig =Object.assign({}, { containerClass: 'theme-dark-blue' });
  }
  loadForm(): any {
    this.SingleInstrumntReportForm = this.formBuilder.group({
      from: [new Date()],
      to: [''],      
      search: [''],   
    })
   }
   SingleInstrumntReportDetail(): any {
    this.loader.show();
    var value = this.SingleInstrumntReportForm.value;
    // value.search=this.ItemBarcode;
    value.from = value.from==null || value.from==''?'': this.datepipe.transform(value.from,this.homeService.SystemDateFormats.serverDateFormat);
    value.to = value.to==null || value.to==''?'': this.datepipe.transform(value.to,this.homeService.SystemDateFormats.serverDateFormat);    
  //let value=this.setReportForm.value;   
  this.instrumentsevice.SingleInstrumentreportDetail(value).subscribe(resp => {
    this.loader.hide();
   if(resp.status==Status.Success){
    this.downloadUrl = "/Instruments/Singleinstrumentxlsx?from="+value.from+"&to="+value.to+"&search="+value.search;
    this.pdfUrl = "home/GetSingleInstrumentReport?from="+value.from+"&to="+value.to+"&search="+value.search;
    this.singleinstrumntlist = resp.data;
    console.log(this.singleinstrumntlist);    
   }
   else{
      this.alert.ShowErrorAlert(resp.message);
   }
  }); 
}
 neverinstrumntlist(neverinstrumntlist: any): any {
    throw new Error("Method not implemented.");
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
  var value = this.SingleInstrumntReportForm.value;
  if((value.from ==null || value.from=='') && (value.to !=null && value.to !='')){
    this.alert.ShowErrorAlert('Please Select From Date first');
    this.SingleInstrumntReportForm.get('to').setValue('');
  }
  if ((value.to) < (value.from))
  {
      if(value.to==null || value.to=="")
      {
          this.SingleInstrumntReportDetail();
      }
      else
      {
          this.errormsg = "To date should be Greater than From date";
      }    
  
  }
  else
  {
    this.SingleInstrumntReportDetail();
  }
  }

  GoToSteriliazationDetails(steriliazation) {
    this.setservice.GetSterilizationProcessIdByDetailsId(steriliazation).subscribe(resp => {
      if (resp.status == Status.Success) {
        this.router1.navigateByUrl('/private/sterilizationinfo?steriliazationid=' + resp.data);
      }
      else {
      }
    })
  }

Back()
  {
          this.location.back();
       // this.router.navigateByUrl("/private/machineoperator")
  }
}
