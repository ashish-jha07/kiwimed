import { Component, OnInit } from '@angular/core';
import { FormGroup, FormBuilder } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { DatePipe, Location } from '@angular/common';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { Status } from '../../../../Models/response-model';
import { PatientAssociationService } from '../../../../Services/patientassociation.service';
import { MachineService } from '../../../../Services/machine.service';
import { HomeService } from '../../../../Services/home.service';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';
@Component({
  selector: 'app-otoperatorreport',
  templateUrl: './otoperatorreport.component.html',
  styleUrls: ['./otoperatorreport.component.css']
})
export class OtoperatorreportComponent implements OnInit {
  downloadUrl: string;

  SearchformGroup:FormGroup
  OperatorId: any;
  bsdatepickerConfig: { containerClass: string; };
  associationDetails: any[]=[];
  MinToDate: Date;
  maxassociationdate = new  Date();
  errormsg: string;
  machineoperatorHeadlist: any=null;
  From: any;
  To: any;
  pdfUrl: string;
  UserPermisionButton:any;
  
  constructor(private fn:SingltonserviceService,private otservice: PatientAssociationService, private activeRoute:ActivatedRoute,
  private formBuilder:FormBuilder,private datepipe:DatePipe,private alert:CommonAlertService,private loader:NgxSpinnerService,
  private router:Router,private machineservice:MachineService,private homeService: HomeService) { }

  ngOnInit() {



   this.UserPermisionButton=this.fn.GetObjectByMenuName('Reports');
    const routeparams = this.activeRoute.snapshot.params;
    this.OperatorId = routeparams.id;
    this.bsdatepickerConfig =Object.assign({}, { containerClass: 'theme-dark-blue' });
    
    this.loadForm();
    this.GetPatientAssociationReports();
    this.GetMachineOperatorsHead()
  }
  loadForm(): any {
    this.SearchformGroup = this.formBuilder.group({
      from: [''],
      to: ['']
    })
   }
   GoToAssociationId(associationId,mrno)
  {
    this.router.navigateByUrl('/private/patientassocitationitem')
    this.router.navigateByUrl('/private/patientassocitationitem?accociationid=' +associationId);
    // this.router.navigateByUrl('/private/patientitemreportdetil?mrno=' +mrno);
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
         this.From=this.SearchformGroup.value.from;
         this.To=this.SearchformGroup.value.to;
        this.machineoperatorHeadlist = resp.data;
        console.log(this.machineoperatorHeadlist);

      }
      else {
        this.machineoperatorHeadlist = null;
      }
    })
  }
   GetPatientAssociationReports(): any {
    var value = this.SearchformGroup.value;
    this.loader.show()
    value.from = value.from==null || value.from==''?'': this.datepipe.transform(value.from,this.homeService.SystemDateFormats.serverDateFormat);
    value.to = value.to==null || value.to==''?'': this.datepipe.transform(value.to,this.homeService.SystemDateFormats.serverDateFormat);

    value.OperatorId = this.OperatorId;
    this.otservice.getPatientAssociationReport(value).subscribe(resp=>{
      this.loader.hide();
      //this.SearchformGroup.reset();
      if(resp.status==Status.Success){
        this.downloadUrl = "/PatientAssociation/patientassciationxlsx?operatorId="
        +value.OperatorId+"&from="+value.from+"&to="+value.to;
        this.pdfUrl = "home/GetOTPatientAssociationReport?operatorId="
        +value.OperatorId+"&from="+value.from+"&to="+value.to;

        this.associationDetails = resp.data;
      }
      else{
        this.associationDetails = [];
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
    if ((value.to) < (value.from)) {
      if(value.to==null || value.to=="")
      {
        this.GetPatientAssociationReports();
      }
      else
      {
        this.errormsg = "To date should be Greater than From date";
  
      }  }
  }

  Search(){
    
    var value = this.SearchformGroup.value;
    if((value.from ==null || value.from=='') && (value.to !=null && value.to !='')){
      this.alert.ShowErrorAlert('Please Select From Date first');
      this.SearchformGroup.get('to').setValue('');
    }
    else{
      this.GetPatientAssociationReports();
    }
  }

  Back(){
   this.router.navigateByUrl("/private/operatorreports");
  }
}
