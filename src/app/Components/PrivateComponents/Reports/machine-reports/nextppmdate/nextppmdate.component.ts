import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MachineService } from '../../../../../Services/machine.service';
import { Status } from '../../../../../Models/response-model';
import { DatePipe } from '@angular/common';
import { FormGroup, FormBuilder } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { CommonAlertService } from '../../../../../Helpers/common-alert.service';
import { Location } from '@angular/common';
import { HomeService } from '../../../../../Services/home.service';
@Component({
  selector: 'app-nextppmdate',
  templateUrl: './nextppmdate.component.html',
  styleUrls: ['./nextppmdate.component.css']
})
export class NextppmdateComponent implements OnInit {
  downloadUrl: string;
  machineId: any;
  machinenextppmlist: any;
  nextppmdateForm: FormGroup;
  bsdatepickerConfig: { containerClass: string; };
  errormsg: string;
  pdfUrl: string;
  machineoperatorHeadlist: any=null;
  constructor(private route:ActivatedRoute,private machineservice:MachineService,private formBuilder:FormBuilder,private loader:NgxSpinnerService
  ,private datepipe:DatePipe,private alert:CommonAlertService,private router:Router,private location:Location,private homeService: HomeService) { }

  ngOnInit() {
    this.loadForm();
    this.bsdatepickerConfig =Object.assign({}, { containerClass: 'theme-dark-blue' });

    this.route.queryParams.subscribe(params => {
      this.machineId = params["machineId"];

   if(this.machineId!="" && this.machineId !=null){
   
    this.GetNextPPMDate();
    this.GetMachineOperatorsHead();

   }
  });
  }
  loadForm(): any {
    this.nextppmdateForm = this.formBuilder.group({
      from: [''],
      to: [''],
      ppmdate:['1']
    })
   }
   GetMachineOperatorsHead() {
    debugger;
    var value = this.nextppmdateForm.value;
    this.loader.show()

    value.id = value.id == "0" ? this.machineId : value.id;
    value.operatorid ="0"

    //value.operatorid = value.operatorid == "0" ? this.OperatorId : value.operatorid;
    this.machineservice.getMachineOperatorHeadList(value).subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {
        debugger;


        this.machineoperatorHeadlist = resp.data;
        //console.log(this.nextppmdateForm);

      }
      else {
        this.machineoperatorHeadlist = null;
      }
    })
  }
  GetNextPPMDate() {
    
    var value = this.nextppmdateForm.value;
    this.loader.show()
    value.from = value.from==null || value.from==''?'': this.datepipe.transform(value.from,this.homeService.SystemDateFormats.serverDateFormat);
    value.to = value.to==null || value.to==''?'': this.datepipe.transform(value.to,this.homeService.SystemDateFormats.serverDateFormat);
    value.id = this.machineId;
    this.machineservice.getMachinenextppmDateList(value).subscribe(resp => {
      this.loader.hide();
      //this.nextppmdateForm.reset();
      if (resp.status == Status.Success) {
        this.downloadUrl = "/machines/nextppmreportxlsx?id=" + value.id + "&from=" + value.from + "&to=" + value.to + "&ppmdate=" + value.ppmdate;
        this.pdfUrl = "home/GetNextPpmReport?id=" + value.id + "&from=" + value.from + "&to=" + value.to + "&ppmdate=" + value.ppmdate;

        this.machinenextppmlist = resp.data;
     //   this.loadForm();
        console.log(this.machinenextppmlist);
      
      }
      else {
        this.machinenextppmlist = [];
        this.loadForm();
        this.alert.ShowErrorAlert(resp.message);

      }
    })
  }
  Search(){
    
    var value = this.nextppmdateForm.value;
    if((value.from ==null || value.from=='') && (value.to !=null && value.to !='')){
      this.alert.ShowErrorAlert('Please Select From Date first');
      this.nextppmdateForm.get('to').setValue('');
    }
    if ((value.to) < (value.from)) {
      if(value.to==null || value.to=="")
      {
        this.GetNextPPMDate();
      }
      else
      {
        this.errormsg = "To date should be Greater than From date";
  
      } }
    else{
      this.GetNextPPMDate();
    }
 
      
    
  }
  Back(){
    // this.router.navigateByUrl("/private/machineReports");
    this.location.back()
   }
}
