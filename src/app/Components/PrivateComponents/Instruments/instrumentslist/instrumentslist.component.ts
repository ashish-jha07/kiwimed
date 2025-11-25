import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { InstrumentService } from '../../../../Services/instrument.service';
import { CategoryService } from '../../../../Services/category.service';
import { Status } from '../../../../Models/response-model';
import { Specification } from '../../../../Models/SpecificationModel';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { FormGroup,FormBuilder,Validators } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';
import { PatientAssociationService } from '../../../../Services/patientassociation.service';
import { LocationTypeEnum } from '../../../../Helpers/common-enum';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-instrumentslist',
  templateUrl: './instrumentslist.component.html',
  styleUrls: ['./instrumentslist.component.css']
})
export class InstrumentslistComponent implements OnInit {
  instrumentListForm:FormGroup
  instrumentStatusList: any;
  inventoryTypeList: any[];
  instrumentTypeList: any;
  statuslist:any[];
  specificationlistList:any[];
  SearchString:string ="";
  categorylist:any;
  search ="";
  pageCount:number;
  pageno: number =1;
  instrumentlist:any[]=[];
  locationList: any[] = [];
  ShowLocation: boolean = false
  loading = false;
  total; //total no of records
  limit = 10;//Item Per page
  totalqty; //total no of totalqty

  specification;
  category;
  instrumenttype;
  inventorytype;
  UserPermision: any;
  LocationIDValue;
  locationName;
  UserPermisionButton:any;
  constructor(private router:Router,private route:ActivatedRoute,private instrumentservice:InstrumentService,private categoryservice:CategoryService,private alert:CommonAlertService,
    private formBuilder: FormBuilder, private loader: NgxSpinnerService, private patientAssociationService: PatientAssociationService,
    private fn: SingltonserviceService,private datePipe: DatePipe) {
      
    // this.UserPermision=fn.GetObjectByName('Instruments');
    this.UserPermisionButton=fn.GetObjectByMenuName('Instruments');
   
    this.listInstrumentForm();
   }

  ngOnInit() {
    this.GetInstrumentType();
    this.GetInventoryTypes();
    this.GetSpecification();
    this.GetCategory();
    this.GetStatus();
    this.LoadAllInstrument();
    this.getOTLocations();
    
  }
  listInstrumentForm(): any{
    
    this.locationName = sessionStorage.getItem("OTLocation");
    if (sessionStorage.getItem("RoleID") == "4") {
      this.LocationIDValue = sessionStorage.getItem("OTLocationId")
      this.ShowLocation = true;
      if (this.LocationIDValue == '' || this.LocationIDValue == null || this.LocationIDValue == undefined)
        this.LocationIDValue = 0;
    }
    else {
      this.LocationIDValue = 0;
      this.ShowLocation = false;
    }
    this.instrumentListForm=this.formBuilder.group({
      type:[0],
      inventory:[0],
      Location: this.LocationIDValue,
      category : [0],
      spec : [0],
      search: [''],
    //  LocationID:[0]
    
    })
  } 

  getOTLocations(): any {
    this.patientAssociationService.getAllLocationsForDropDown(LocationTypeEnum.OTRoom).subscribe(resp => {
      if (resp.status == Status.Success) {
        this.locationList = resp.data;
      }
      else {
        //this.alertService.ShowErrorAlert(resp.message);
      }
    })


  }

  ChangeLocation() {
    this.LocationIDValue = this.instrumentListForm.value.Location;
  }
  GetInventoryTypes(): any {
    
    this.instrumentservice.GetInventoryTypes().subscribe(resp=>{
      if(resp.status==Status.Success){
         this.inventoryTypeList= resp.data;
      }
      else{
       this.inventoryTypeList= [];
 
      }
    })
  }
  GetInstrumentType(): any {
    
    this.instrumentservice.GetInstrumentTypes().subscribe(resp=>{
      if(resp.status==Status.Success){
         this.instrumentTypeList= resp.data;
         debugger
      }
      else{
       this.instrumentTypeList= [];
 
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
    this.instrumentservice.GetInstrumentsStatus().subscribe(resp=>{
      if(resp.status==Status.Success){
         this.statuslist= resp.data;
      }
      else{
       this.statuslist= [];
 
      }
    })

  }
  Search(){
    this.pageno = 1;
    this.LoadAllInstrument();

  }
  Reset(){
   
        // this.instrumentListForm.get('type').reset();
        // this.instrumentListForm.get('inventory').reset();
        // this.instrumentListForm.get('category').reset();
        // this.instrumentListForm.get('spec').reset();
        this.listInstrumentForm();
        this.LoadAllInstrument();
  }
  UpdateInstrument(id){
    if(this.UserPermisionButton && this.UserPermisionButton.isView !=null && this.UserPermisionButton.isView ){
    this.router.navigateByUrl("/private/instrumentedit/"+id+"?id="
    +this.SearchString)
    }

  }
  LoadAllInstrument(): any {
    this.loader.show();
    let value = this.instrumentListForm.value;
    debugger
    this.instrumentservice.GetAllInstrumentList(value,this.pageno).subscribe(resp => {
     if(resp.status==Status.Success){
      debugger
     this.instrumentlist=[];
      this.instrumentlist = resp.data.list;
      
      // this.operators = resp.data.list;
      // this.pageCount = resp.data.pages;
      this.total = resp.data.totalCount;
      this.totalqty=resp.data.totalqty;
     }
     else{
        this.alert.ShowErrorAlert(resp.message);
     }
     this.loader.hide();
    });
   
  }
  
  SetpageNO(pageno){
    
    this.pageno=pageno;
     this.LoadAllInstrument();
  }
  goToPage(n: number): void {

    console.log(n);
    this.pageno = n;
    this.LoadAllInstrument();
   }
 
   onNext(): void {
     this.pageno++;
     this.LoadAllInstrument();
    
   }
 
   onPrev(): void {
     this.pageno--;
     this.LoadAllInstrument()
    
   }

   onTextChanged()
   {
    //  
    //  console.log(this.search)
    //  this.search;
    this.pageno = 1;
     this.LoadAllInstrument();
   }

   OnSearch(value){
    this.LoadAllInstrument();
  }

  ExportASXL(value){
    debugger
    this.loader.show();
    this.instrumentservice.DownloadFileXl(this.SearchString).subscribe(resp=>{
      debugger
    this.loader.hide();
      const blob = new Blob([resp], { type: 'application/vnd.ms-excel'  });  
     const fileName: string = "Instrument_"+ this.datePipe.transform(new Date,'dd_MM_yyyy_HH_mm_ss') + ".csv";
    const objectUrl: string = URL.createObjectURL(blob);
    const a: HTMLAnchorElement = document.createElement('a') as HTMLAnchorElement;
    a.href = objectUrl;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();        
    })
  }
}
