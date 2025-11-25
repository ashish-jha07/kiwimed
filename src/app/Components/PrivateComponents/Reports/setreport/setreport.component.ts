import { SetdetailCssdComponent } from './../../CSSD/connected-cssd/setdetail-cssd/setdetail-cssd.component';
import { Component, OnInit, ɵConsole } from '@angular/core';
import { SetService } from '../../../../Services/set.service';
import { Status } from '../../../../Models/response-model';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { CategoryService } from '../../../../Services/category.service';
import { Location } from '@angular/common';
import { BsModalService, BsModalRef } from 'ngx-bootstrap';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';
@Component({
  selector: 'app-setreport',
  templateUrl: './setreport.component.html',
  styleUrls: ['./setreport.component.css']
})
export class SetreportComponent implements OnInit {
  bsModalRefDiscard: BsModalRef;
  downloadUrl: string;
  setReportForm: FormGroup
  DepartmentList: any;
  settypelist: any;
  setnamelist: any=[];
  specificationlistList: any;
  pdfUrl: string;
  UserPermisionButton:any;
  constructor(
    private fn:SingltonserviceService,private setservice: SetService, private modalService: BsModalService, private formBuilder: FormBuilder,private loader : NgxSpinnerService,
    private alert:CommonAlertService,private categoryservice:CategoryService,private location:Location) { }
  ngOnInit() {
    this.UserPermisionButton=this.fn.GetObjectByMenuName('Reports');
    this.listSetForm();
    this.LoadAllSets();
    this.GetSettype();
    this.GetDepartments();
    this.GetSpecification();
    //this.GetSetname();
  }
  listSetForm(): any {
    this.setReportForm = this.formBuilder.group({
      type: [0],
      department: [0],
      spec:[0],
      search:['']
    })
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
  GetSettype(): any {
    this.setservice.GetSetType().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.settypelist = resp.data;
      }
      else {
        this.settypelist = [];
      }
    })
  }
  GetSetname(): any {
    this.setservice.Getsetname().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.setnamelist = resp.data;
      }
      else {
        this.setnamelist = [];
      }
    })
  }

  Report_Detail(itemId){
    debugger
    const initialState = {
      setId: itemId
    };
    console.log(itemId);
    this.bsModalRefDiscard = this.modalService.show(SetdetailCssdComponent, { initialState,class: 'modal-lg modal-80' });
   
  }


  GetSpecification() {    
    this.categoryservice.getAllSpecification().subscribe(resp=>{
      if(resp.status==Status.Success){
         this.specificationlistList= resp.data;
         console.log(this.specificationlistList);
      }
      else{
       this.specificationlistList= []; 
      }
    })
  }
  LoadAllSets(): any {
    this.loader.show();
     //let value=this.setReportForm.value;   
  var value=this.setReportForm.value;
  this.setservice.GetAllsetName(this.setReportForm.value).subscribe(resp => {
    this.loader.hide();    
   if(resp.status==Status.Success){
    this.downloadUrl = "/set/setReportxlsx?spec="+value.spec+"&department="+value.department+"&type="+value.type+"&search="+value.search;
    this.pdfUrl = "home/GetSerializedSetInformationReport?spec="+value.spec+"&department="+value.department+"&type="+value.type+"&search="+value.search;
    this.setnamelist = resp.data;
    console.log(this.setnamelist);
   
   }
   else{
      this.alert.ShowErrorAlert(resp.message);
   }
  });
}
Back() {
  this.location.back();
}
Search() {
  console.log( this.setReportForm.value)
  this.LoadAllSets();
}
}
