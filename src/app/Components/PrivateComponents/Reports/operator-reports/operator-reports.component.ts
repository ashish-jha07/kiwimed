import { Component, OnInit } from '@angular/core';
import { InstrumentService } from '../../../../Services/instrument.service';
import { Status } from '../../../../Models/response-model';
import { FormGroup,FormBuilder,Validators } from '@angular/forms';
import { UserService } from '../../../../Services/user.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { RouterLink, Router } from '@angular/router';
import { HomeService } from '../../../../Services/home.service';
import { Location } from '@angular/common';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';
@Component({
  selector: 'app-operator-reports',
  templateUrl: './operator-reports.component.html',
  styleUrls: ['./operator-reports.component.css']
})
export class OperatorReportsComponent implements OnInit {
  downloadUrl: string;
  statuslist: any;
  OperatorReportForm: any;
  operatorTypes: any;
  designationsList: any;
  designations: any;
  search ="";
  pageCount:number;
  pageno: number =1;
  instrumentlist:any[];

  loading = false;
  total; //total no of records
  limit = 10;//Item Per page
  OperatorReportList: any;
  pdfUrl: string;
  Select: string;
  errmsg: any;
  design: any;
  UserPermisionButton:any;
  constructor(private fn:SingltonserviceService,private instrumentservice:InstrumentService,private formBuilder:FormBuilder,private userservice:UserService,private loader : NgxSpinnerService,private alert:CommonAlertService,
    private router:Router,private homeService:HomeService,private location:Location) { 
    this.getDesignations();
    this.listOperatorForm();
  }

  ngOnInit() {



this.UserPermisionButton=this.fn.GetObjectByMenuName('Reports');
    this.getOperatorTypes();
this. LoadOperatorReport();
  }

  UpdateOperator(operator){
    if(operator.roleId==1 || operator.roleId==2){
        this.router.navigateByUrl('/private/adminoperatorreport/'+operator.operatorId);
    }
    else if(operator.roleId==3){
      this.router.navigateByUrl('/private/machineoperator?operatorId='+operator.operatorId);
    }
    else if(operator.roleId==4){
      this.router.navigateByUrl('/private/otoperatorreport/'+operator.operatorId);

    }
  }

  listOperatorForm():any{

    this.OperatorReportForm=this.formBuilder.group({
      gender:[''],
      DesignationId:[''],
      search:[''],
      RoleId : [''],
      Status : ['']
    
    
    })
  } 
  
  getDesignations(): any {

    this.userservice.getAllDesignations().subscribe((resp)=>{
      if (resp.status == Status.Success) {
        this.designationsList = resp.data;
        this.designations = this.designationsList;
      }
      else{
        this.designations= [];
      }
    });
 }
  getOperatorTypes(): any {
    this.userservice.GetAllOperatersType().subscribe((resp) => {
      if (resp.status == Status.Success) {
        this.operatorTypes = resp.data;
      }
      else{
        this.operatorTypes = [];
      }
    });
  }

  OnOperatorTypeChange() {
  
    let value = this.OperatorReportForm.get('RoleId').value;
    let list = this.designationsList;
    // if(value=="1")
    // {
    //   value=null;
    // }
    
    this.designations = list.filter(x => x.roleId == value);
  this.OperatorReportForm.get('DesignationId').setValue(null);
  // this.design=this.OperatorReportForm.get('DesignationId')
  // if(this.design==null || this.design=='')
  // {
  //   this.errmsg="Please Select Desigantion";
  // }


  }
  Search(){
    this.pageno = 1;
    this.LoadOperatorReport();

  }
  
  LoadOperatorReport(): any {
    debugger;
    let value=this.OperatorReportForm.value;
    
    if(value.RoleId!=null && value.RoleId!="")
    {
      if(value.DesignationId==null || value.DesignationId=='')
      {
          this.errmsg="* Please Select Desigantion";
       }
       else{
       this.getOperatorReport(value);
  }

  }
  else{
    this.getOperatorReport(value);
  }
  }
  getOperatorReport(value) {
    this.loader.show();     
    this.userservice.GetAllOperatorReport(value).subscribe(resp => {
      this.loader.hide();
     
     if(resp.status==Status.Success){
      this.downloadUrl = "/Operator/operatorlistxlsx?operatortype="+value.RoleId+"&designation="+value.DesignationId+"&status="+value.Status+"&gender="+value.gender+"&search="+value.search;
      this.pdfUrl = "home/GetOperatorReport?operatortype="+value.RoleId+"&designation="+value.DesignationId+"&status="+value.Status+"&gender="+value.gender+"&search="+value.search;
      this.OperatorReportList = resp.data;
      // this.operators = resp.data.list;
      this.OperatorReportList.forEach(element => {
        this.homeService.GetBarcode(element.barCode).subscribe(resp=>{
          
            element.barCodeUrl = resp.data;
        })

      });
      // this.pageCount = resp.data.pages;
      this.total = resp.data.totalCount;
     }
     else{
        this.alert.ShowErrorAlert(resp.message);
     }
    });
  }

  SetpageNO(pageno){
    
    this.pageno=pageno;
     this.LoadOperatorReport();
  }
  goToPage(n: number): void {

    console.log(n);
    this.pageno = n;
    this.LoadOperatorReport();
   }
 
   onNext(): void {
     this.pageno++;
     this.LoadOperatorReport();
    
   }
 
   onPrev(): void {
     this.pageno--;
     this.LoadOperatorReport()
    
   }
   Back(){
    this.location.back()
    // this.router.navigateByUrl("/private/operatorreports");
   }
   
}
