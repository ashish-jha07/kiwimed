import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MachineService } from '../../../../../Services/machine.service';
import { Status } from '../../../../../Models/response-model';
import { DatePipe } from '@angular/common';
import { CommonAlertService } from '../../../../../Helpers/common-alert.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { FormGroup, FormBuilder } from '@angular/forms';
import { Location } from '@angular/common';
import { HomeService } from '../../../../../Services/home.service';
@Component({
  selector: 'app-machinestatus',
  templateUrl: './machinestatus.component.html',
  styleUrls: ['./machinestatus.component.css']
})
export class MachinestatusComponent implements OnInit {
  downloadUrl: string;
  machineId: any;
  machinestatuslist: any[] = [];
  machinestatusform: FormGroup;
  bsdatepickerConfig: { containerClass: string; };
  errormsg: string;
  pdfUrl: string;
  constructor(private route:ActivatedRoute,private machineservice:MachineService,private loader:NgxSpinnerService
    ,private datepipe:DatePipe,private alert:CommonAlertService,private formBuilder:FormBuilder,private router:Router
    ,private location:Location,private homeService: HomeService) { }

  ngOnInit() {
    this.bsdatepickerConfig =Object.assign({}, { containerClass: 'theme-dark-blue' });
    this.loadForm();
    this.route.queryParams.subscribe(params => {
      this.machineId = params["machineId"];

   if(this.machineId!="" && this.machineId !=null){
   
    this.GetMachineStatus()
    
   }
  });
  }
  loadForm(): any {
    this.machinestatusform = this.formBuilder.group({
      from: [''],
      to: ['']
      
    })
   }
  GetMachineStatus() {
    
    var value = this.machinestatusform.value;
    this.loader.show()
    value.from = value.from==null || value.from==''?'': this.datepipe.transform(value.from,this.homeService.SystemDateFormats.serverDateFormat);
    value.to = value.to==null || value.to==''?'': this.datepipe.transform(value.to,this.homeService.SystemDateFormats.serverDateFormat);
    value.id = this.machineId;
    this.machineservice.getMachineStatusList(value).subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {
        this.downloadUrl = "/machines/machinestatusxlsx?id=" + value.id + "&from=" + value.from + "&to=" + value.to;
        this.pdfUrl = "home/GetmachinestatusReport?id=" + value.id + "&from=" + value.from + "&to=" + value.to;

        this.machinestatuslist = resp.data;
      //  this.loadForm();
        console.log(this.machinestatuslist);
      
      }
      else {
        this.machinestatuslist = [];
        this.loadForm();
        this.alert.ShowErrorAlert(resp.message)
      }
    })
  }
  Search(){
    
    var value = this.machinestatusform.value;
    if((value.from ==null || value.from=='') && (value.to !=null && value.to !='')){
      this.alert.ShowErrorAlert('Please Select From Date first');
      this.machinestatusform.get('to').setValue('');
    }
    if ((value.to) < (value.from)) {
      if(value.to==null || value.to=="")
      {
        this.GetMachineStatus();
      }
      else
      {
        this.errormsg = "To date should be Greater than From date";
  
      }               }
    else{
      this.GetMachineStatus();
    }
 
      
    
  }
  Back(){
    // this.router.navigateByUrl("/private/machineReports");
    this.location.back()
   }

}
