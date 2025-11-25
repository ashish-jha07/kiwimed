import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { UserService } from '../../../../../Services/user.service';
import { Status } from '../../../../../Models/response-model';
import { Location } from '@angular/common';
import { HomeService } from '../../../../../Services/home.service';
// import { SingltonserviceService } from '.../../../../Services/singltonservice.service';
import { SingltonserviceService } from '../../../../../Services/singltonservice.service';
@Component({
  selector: 'app-patientitemreport',
  templateUrl: './patientitemreport.component.html',
  styleUrls: ['./patientitemreport.component.css']
})
export class PatientitemreportComponent implements OnInit {
  AssociationId: any;
  associationitemlist: any;
  downloadUrl: string;
  pdfUrl: string;
  associationitemHeaderlist: any=null;
  Mrnno: string;
  UserPermisionButton:any;
  constructor(    private fn:SingltonserviceService,private route:ActivatedRoute,private loader:NgxSpinnerService,private operatorservice:UserService,
    private router:Router,private location:Location,private homeService:HomeService) { }

  ngOnInit() {



    this.UserPermisionButton=this.fn.GetObjectByMenuName('Reports');
    this.route.queryParams.subscribe(params => {
      // this.Lotnumber = params["lotnumber"];
      // this.Loadedon = params["lodedon"];
      
      if(params["accociationid"]!=undefined){
        this.AssociationId = params["accociationid"];

      }
   
   if(this.AssociationId!="" && this.AssociationId !=null){
         this.GetAssociationitemdetail();
         this.GetAssociationitemdetailHeader();
   }
  });
  this.downloadUrl = "/Operator/patientassociationxlsx?associationid=" +this.AssociationId
  this.pdfUrl = "home/PatientAssociationItemReport?associationid=" +this.AssociationId

  }
  GetAssociationitemdetail() {
    
    this.loader.show()
    this.operatorservice.Associationitem(this.AssociationId).subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {
      
        this.associationitemlist = resp.data;
        console.log(this.associationitemlist);
      
      }
      else {
        this.associationitemlist = [];
      }
    })
  }
  GetAssociationitemdetailHeader() {
    debugger;
    this.loader.show()
    this.Mrnno="";
    this.operatorservice.AssociationitemHeader(this.Mrnno,this.AssociationId).subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {
        debugger;


        this.associationitemHeaderlist = resp.data;
        console.log(this.associationitemHeaderlist);

      }
      else {
        this.associationitemHeaderlist = null;
      }
    })
  }
  patientitemsetdetail(itemBarCode,associationId)
  {
    this.router.navigateByUrl('/private/patientitemreportdetil')
    this.router.navigateByUrl('/private/patientitemreportdetil?itembarcode=' +itemBarCode+'&associationid='+associationId);
  }
  GoToSteriliazationProcess(steriliazation)
  {
   this.router.navigateByUrl('/private/sterilizationinfo')
   this.router.navigateByUrl('/private/sterilizationinfo?steriliazationid=' +steriliazation);
  }
  Back()
  {
    this.location.back();
    // this.router.navigateByUrl("/private/machineoperator")
  }
  
}
