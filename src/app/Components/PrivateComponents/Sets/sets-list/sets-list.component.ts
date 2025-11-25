import { Component, OnInit } from '@angular/core';
import { CategoryService } from '../../../../Services/category.service';
import { InstrumentService } from '../../../../Services/instrument.service';
import { Status } from '../../../../Models/response-model';
import { FormGroup,FormBuilder,Validators } from '@angular/forms';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { SetService } from '../../../../Services/set.service';
import { Router } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';
import { DatePipe } from '@angular/common';
@Component({
  selector: 'app-sets-list',
  templateUrl: './sets-list.component.html',
  styleUrls: ['./sets-list.component.css']
})
export class SetsListComponent implements OnInit {
  setListForm:FormGroup
  instrumentStatusList: any;
  inventoryTypeList: any[];
  instrumentTypeList: any;
  statuslist:any[];
  specificationlistList:any[];
  categorylist:any;
  search ="";
  pageCount:number;
  pageno: number =1; 
  setlist:any[]=[];
  SearchString ="";
  loading = false;
  total; //total no of records
  limit = 10;//Item Per page
  settypelist: any;
  DepartmentList: any;
  UserPermision: any;
  UserPermisionButton:any;
  constructor(private categoryservice:CategoryService,private instrumentservice:InstrumentService,private formBuilder:FormBuilder,
    private alert:CommonAlertService,private setservice:SetService,private datePipe: DatePipe,
    private router: Router,
    private loader : NgxSpinnerService,
    private fn: SingltonserviceService) { 

      // this.UserPermision=fn.GetObjectByName('Sets');
      this.UserPermisionButton=fn.GetObjectByMenuName('Sets');

    this.listSetForm();
  }
  ngOnInit() {
    this.LoadAllSets()
    this.GetSettype();
    this.GetSpecification();
    this.GetCategory();
   this.GetDepartments();
    this.GetStatus();
  }
  test(Test){
  console.log(Test, "test");
  }

  
  ExportASXL(){
    this.loader.show();
    this.setservice.DownloadFileXl(this.SearchString).subscribe(resp=>{
    this.loader.hide();
      const blob = new Blob([resp], { type: 'application/vnd.ms-excel'  });  
     const fileName: string = "Set_"+ this.datePipe.transform(new Date,'dd_MM_yyyy_HH_mm_ss') + ".csv";
    const objectUrl: string = URL.createObjectURL(blob);
    const a: HTMLAnchorElement = document.createElement('a') as HTMLAnchorElement;
    a.href = objectUrl;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();        


    })
  }
  listSetForm():any{
    this.setListForm=this.formBuilder.group({
      type:[0],
      Status:[0],     
      department : [0],
      spec : [0],
      search : ['']   
    })
  }
  UpdateSet(id)
  {
    if(this.UserPermisionButton && this.UserPermisionButton.isView !=null && this.UserPermisionButton.isView ){
      this.router.navigateByUrl("/private/setedit/"+id)
      }

    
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
  GetSettype():any{
    this.setservice.GetSetType().subscribe(resp=>{
      if(resp.status==Status.Success){
         this.settypelist= resp.data;
      }
      else{
       this.settypelist= [];
 
      }
    })
  }
  GetSpecification() {   
    this.categoryservice.getAllSpecification().subscribe(resp=>{
      if(resp.status==Status.Success){
         this.specificationlistList= resp.data;
      }
      else{
       this.specificationlistList= [];
      }
    })
  }
  GetCategory():any{
    this.categoryservice.getCategory().subscribe(resp=>{
      if(resp.status==Status.Success){
         this.categorylist= resp.data;
      }
      else{
       this.categorylist= [];
      }
    })
  }
  GetStatus():any{
    this.setservice.GetSetStatus().subscribe(resp=>{
      if(resp.status==Status.Success){
         this.statuslist= resp.data;
      }
      else{
       this.statuslist= []; 
      }
    })
  }
  Search(){   
    this.LoadAllSets();
  }
  Reset(){
    debugger;    
        this.listSetForm();
        this.LoadAllSets();
  }
  LoadAllSets(): any {
    debugger
      this.loader.show();     
    let value=this.setListForm.value;   
    this.setservice.GetAllsets(value,this.pageno).subscribe(resp => {
      this.loader.hide();   
     if(resp.status==Status.Success){
      debugger
      this.setlist = resp.data.list;
      debugger
      // this.operators = resp.data.list;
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
     this.LoadAllSets();
  }
  goToPage(n: number): void {
    console.log(n);
    this.pageno = n;
    this.LoadAllSets();
   }
   onNext(): void {
     this.pageno++;
     this.LoadAllSets();
   }
   onPrev(): void {
     this.pageno--;
     this.LoadAllSets()    
   }
}
