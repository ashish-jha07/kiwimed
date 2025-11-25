import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { UserService } from '../../../../Services/user.service';
import { Status } from '../../../../Models/response-model';
import { Location } from '@angular/common';
import { FormGroup, FormBuilder } from '@angular/forms';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { DatePipe } from '@angular/common';
import { PatientAssociationService } from '../../../../Services/patientassociation.service';
import { ValueConverter } from '@angular/compiler/src/render3/view/template';
import { HomeService } from '../../../../Services/home.service';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';

@Component({
  selector: 'app-patientmrnnoreport',
  templateUrl: './patientmrnnoreport.component.html',
  styleUrls: ['./patientmrnnoreport.component.css']
})
export class PatientmrnnoreportComponent implements OnInit {
  patientMRNReportForm: FormGroup;
  patientmrnlist: any=[];
  downloadUrl: string;
  pdfUrl: string;
  Mrnno: string;
  AssociationId: string;
  associationitemHeaderlist: any[]=null;
  UserPermisionButton:any;
  constructor(private fn:SingltonserviceService, private route:ActivatedRoute,private loader:NgxSpinnerService,private operatorservice:UserService,
    private router:Router,private formBuilder:FormBuilder, private alert:CommonAlertService,private datepipe:DatePipe 
    ,private location:Location,private patientasociationservice:PatientAssociationService ,private homeService: HomeService) { }

  ngOnInit() {
    this.UserPermisionButton=this.fn.GetObjectByMenuName('Reports');
    this.loadForm();
    this.LoadpatientMRnoDetail();
    this.GetAssociationitemdetailHeader();

    
  }
  loadForm(): any {
    this.patientMRNReportForm = this.formBuilder.group({
      patientmrnno:['']
    })
   }
   LoadpatientMRnoDetail(): any {
    this.loader.show();
    var value = this.patientMRNReportForm.value;
 
  this.patientasociationservice.Getpatientmrninfo(this.patientMRNReportForm.value).subscribe(resp => {
    this.loader.hide();
    
   if(resp.status==Status.Success){
    this.downloadUrl = "/PatientAssociation/patientmrnoxlsx?mrnnumber=" + value.patientmrnno;
    this.pdfUrl = "home/GetPatientMRNnoReport?mrnnumber=" + value.patientmrnno;

    this.patientmrnlist = resp.data;
   console.log(this.patientmrnlist);
    
   }
   else{
      this.alert.ShowErrorAlert(resp.message);
   }
  });
 
}
GetAssociationitemdetailHeader() {
  this.loader.show()
  this.AssociationId="0";
  var value = this.patientMRNReportForm.value;
  this.Mrnno=value.patientmrnno;
  this.operatorservice.AssociationitemHeader(this.Mrnno,this.AssociationId).subscribe(resp => {
    this.loader.hide();
    if (resp.status == Status.Success) {
      this.associationitemHeaderlist = resp.data;
      console.log(this.associationitemHeaderlist);
    }
    else {
      this.associationitemHeaderlist = null;
    }
  })
}
patientmrnnodetail(associationid,itembarcode)
{
  //this.router.navigateByUrl('/private/serializediteminfo')
  this.router.navigateByUrl('/private/patientitemreportdetil?itembarcode=' +itembarcode+"&associationid="+associationid);
}
Search(){
  this.LoadpatientMRnoDetail();
  this.GetAssociationitemdetailHeader();

}
Back()
{
  this.location.back()
 // this.router.navigateByUrl("/private/machineoperator")
  }
  GoToMachineLotNumber(lotnumber, loadedon) {
    this.router.navigateByUrl('/private/lotnumber')
    this.router.navigateByUrl('/private/lotnumber?lotnumber=' + lotnumber + '&lodedon=' + loadedon);
  }

  MachinePerformanceReport(machine) {
    //this.route.navigateByUrl('/private/autoclavereport')
    this.router.navigateByUrl('/private/autoclavereport?machineId=' + machine);

  }
}
