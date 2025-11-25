import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { Status } from '../../../../../Models/response-model';
import { UserService } from '../../../../../Services/user.service';
import { PatientAssociationService } from '../../../../../Services/patientassociation.service';
import { Location } from '@angular/common';
import { HomeService } from '../../../../../Services/home.service';
@Component({
  selector: 'app-patientitemreportdetail',
  templateUrl: './patientitemreportdetail.component.html',
  styleUrls: ['./patientitemreportdetail.component.css']
})
export class PatientitemreportdetailComponent implements OnInit {
  downloadUrl: string;
  AssociationId: string;
  ItemBarcode: any;
  GetitemDetail: any[];
  Mrnno: any;
  GetitemDetaillist: any=null;
  pdfUrl: string;
  constructor(private route:ActivatedRoute,private loader:NgxSpinnerService,private operatorservice:UserService,
    private patientservice:PatientAssociationService,private location:Location, private homeService: HomeService) { }
  ngOnInit() {   
    this.route.queryParams.subscribe(params => {
      // this.Lotnumber = params["lotnumber"];
      // this.Loadedon = params["lodedon"];     
      if(params["itembarcode"]!=undefined){
        this.ItemBarcode = params["itembarcode"];
      }
      if(params["associationid"]!=undefined){
      this.AssociationId = params["associationid"];
      }
      if(params["mrno"]!=undefined){
        this.Mrnno = params["mrno"];
        }
   if(this.AssociationId!="" && this.AssociationId !=null){
   this.GetsitemReport();
   }
  });
  this.downloadUrl = "/PatientAssociation/patientassociationitemxlsx?itembarcode=" + this.ItemBarcode + "&associationid=" + this.AssociationId ;
  this.pdfUrl = "home/PatientAssociationItemDetailReport?itembarcode=" + this.ItemBarcode + "&associationid=" + this.AssociationId ;
  }
  GetsitemReport() {   
    this.loader.show();
    this.patientservice.GetItemDetail(this.ItemBarcode,this.AssociationId).subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {
      this.GetsitemReportDetail();
        this.GetitemDetail = resp.data;
        console.log(this.GetitemDetail);     
      }
      else {
        this.GetitemDetail = [];
      }
    })
  }
  GetsitemReportDetail() {  
    this.loader.show()
    this.patientservice.GetItemDetailReport(this.ItemBarcode,this.AssociationId).subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {     
        this.GetitemDetaillist = resp.data;
        console.log(this.GetitemDetaillist);      
      }
      else {
        this.GetitemDetaillist = null;
      }
    })
  }
  Back()
  {
    this.location.back();
  } 
}
