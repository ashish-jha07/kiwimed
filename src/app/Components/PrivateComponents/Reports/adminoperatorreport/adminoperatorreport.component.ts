import { Component, OnInit } from '@angular/core';
import { InstrumentService } from '../../../../Services/instrument.service';
import { Status } from '../../../../Models/response-model';
import { ActivatedRoute, Router } from '@angular/router';
import { FormGroup, FormBuilder } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { MachineService } from '../../../../Services/machine.service';
import { HomeService } from '../../../../Services/home.service';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';
@Component({
  selector: 'app-adminoperatorreport',
  templateUrl: './adminoperatorreport.component.html',
  styleUrls: ['./adminoperatorreport.component.css']
})
export class AdminoperatorreportComponent implements OnInit {
  bsdatepickerConfig: { containerClass: string; };
  downloadUrl: string;
  maxpurchaseddate =new Date()
  purchaseDetails: any[] =[];
  OperatorId: any;
  SearchformGroup: FormGroup;
  MinToDate: Date;
  errorMessage: string;
  machineoperatorHeadlist: any=null;
  pdfUrl: string;
  UserPermisionButton:any;
  
  constructor(private fn:SingltonserviceService,private instrumentsService: InstrumentService,private activeRoute:ActivatedRoute,
    private formBuilder:FormBuilder,private datepipe:DatePipe,private alert:CommonAlertService,private loader:NgxSpinnerService,
    private router:Router,private machineservice:MachineService,private homeService: HomeService) { }

  ngOnInit() {
   this.UserPermisionButton=this.fn.GetObjectByMenuName('Reports');
    const routeparams = this.activeRoute.snapshot.params;
    this.loadForm();
    this.OperatorId = routeparams.id;
    this.bsdatepickerConfig =Object.assign({}, { containerClass: 'theme-dark-blue' });
    this.GetInstrumentPurchaseReport()
    this.GetMachineOperatorsHead();

  }
  loadForm(): any {
   this.SearchformGroup = this.formBuilder.group({
     from: [''],
     to: ['']
   })
  }
  GetMachineOperatorsHead() {
    debugger;
    var value = this.SearchformGroup.value;
    this.loader.show()

    value.id ="0";


    value.operatorid = this.OperatorId;
    this.machineservice.getMachineOperatorHeadList(value).subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {
        debugger;
        //this.machineservice.getLotnumberdate(resp.data.loadedOn);

        this.machineoperatorHeadlist = resp.data;
        console.log(this.machineoperatorHeadlist);

      }
      else {
        this.machineoperatorHeadlist = null;
      }
    })
  }
  GetInstrumentPurchaseReport(): any {
    debugger;
    var value = this.SearchformGroup.value;
    this.loader.show()
    value.from = value.from==null || value.from==''?'': this.datepipe.transform(value.from,this.homeService.SystemDateFormats.serverDateFormat);
    value.to = value.to==null || value.to==''?'': this.datepipe.transform(value.to,this.homeService.SystemDateFormats.serverDateFormat);

    value.OperatorId = this.OperatorId;
    this.instrumentsService.getInstrumentPurchaseReport(value).subscribe(resp=>{
      this.loader.hide();
     // this.SearchformGroup.reset();
      if(resp.status==Status.Success){
        this.downloadUrl = "/Instruments/instrumentpurchasexlsx?operatorId="
        +value.OperatorId+"&from="+value.from+"&to="+value.to;


        this.pdfUrl = "home/GetinstrumentPurchaseReport?operatorId="
        +value.OperatorId+"&from="+value.from+"&to="+value.to;

        this.purchaseDetails = resp.data;
      }
      else{
        this.purchaseDetails = [];
        this.alert.ShowErrorAlert(resp.message);
      }
    })
  }
  OnFromDateChange(date){
    if(date !=null && date !='')
    { 
      var newdate = new Date(date);
      newdate.setDate(newdate.getDate() +1);
      this.MinToDate= newdate;
    }

    var value = this.SearchformGroup.get('to').value;
    if(value !=undefined){
      if(date>=value){
        this.SearchformGroup.get('to').setValue('');
      }
    }
  }

  Search(){
    
    var value = this.SearchformGroup.value;
    if((value.from ==null || value.from=='') && (value.to !=null && value.to !='')){
      this.alert.ShowErrorAlert('Please Select From Date first');
      this.SearchformGroup.get('to').setValue('');

    }
    else{
      this.GetInstrumentPurchaseReport();
    }
  }
  Back(){
    this.router.navigateByUrl("/private/operatorreports");
   }
}
