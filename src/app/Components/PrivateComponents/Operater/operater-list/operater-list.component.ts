import { Component, OnInit } from '@angular/core';
import { UserService } from '../../../../Services/user.service';
import { OperatorModal } from '../../../../Models/operatormodal';
import { Router } from '@angular/router';
import { Status } from '../../../../Models/response-model';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-operater-list',
  templateUrl: './operater-list.component.html',
  styleUrls: ['./operater-list.component.css']
})
export class OperaterListComponent implements OnInit {
  operatorList: OperatorModal[]= [];
  operators: OperatorModal[]= [];
  SearchString ="";
  pageCount:number;
  pageNo: number =1;
  loading = false;
  total; //total no of records
  limit = 10;//Item Per page
  UserPermision: any;
  isSuperAdmin  : Boolean = false;
  UserPermisionButton: any;
  constructor(private userservice: UserService, 
    private router: Router,
     private alert: CommonAlertService,
      private loader : NgxSpinnerService,
      private fn:SingltonserviceService,
      private datePipe:DatePipe) {
        let userdata = this.userservice.GetUserData();
        if (userdata != null) {
          let currentRoleID = userdata.userrecord.RoleId;
    
          if(currentRoleID == 1){
            this.isSuperAdmin=true
            // this.UserPermision=this.fn.GetObjectByName("Administrator");
            this.UserPermisionButton= this.fn.GetObjectByMenuName("Administrator");
          } else {
            this.isSuperAdmin = false
            // this.UserPermision=this.fn.GetObjectByName("Operators");
            this.UserPermisionButton= this.fn.GetObjectByMenuName("Operators");
          }
        }
    // console.log(this.UserPermision,'sfsf')
  
   }

  ngOnInit() {

    // if(history.state['id'] == 1){
    //   localStorage.setItem("superadmin", 'true')
    // }    

    this.LoadAllOperaters();
  }

  LoadAllOperaters(): any {
    this.loader.show();
    this.userservice.GetAllOperaters(this.SearchString,this.pageNo).subscribe(resp => {
     if(resp.status==Status.Success){
      this.operatorList = resp.data.list;
      
      this.operators = resp.data.list;
      this.pageCount = resp.data.pages;
      this.total = resp.data.totalCount;
     }
     else{
        this.alert.ShowErrorAlert(resp.message);
     }
    this.loader.hide();

    });
   
  }

  AddOperator(){
    this.router.navigateByUrl('/private/operatorentry');
  }
  UpdateOperator(id){
    // console.log(this.UserPermisionButton,"userpermission");
    
        if(this.UserPermisionButton && this.UserPermisionButton.isView !=null && this.UserPermisionButton.isView ){
    this.router.navigateByUrl('/private/operatorentry?operatorId='+id);
  }
  }
  OnSearch(){
    this.pageNo = 1;
    this.LoadAllOperaters();
  }
  SetPageNo(index){
    this.pageNo = index;
    this.LoadAllOperaters();
  }


  goToPage(n: number): void {

  //  console.log(n);
   this.pageNo = n;
   this.LoadAllOperaters();
  }

  onNext(): void {
    this.pageNo++;
    this.LoadAllOperaters();
   
  }

  onPrev(): void {
    this.pageNo--;
    this.LoadAllOperaters()
   
  }



  ExportASXL(){
    this.loader.show();
    this.userservice.DownloadFileXl(this.SearchString).subscribe(resp=>{
    this.loader.hide();
      const blob = new Blob([resp], { type: 'application/vnd.ms-excel'  });  
     const fileName: string = "Admistration_"+ this.datePipe.transform(new Date,'dd_MM_yyyy_HH_mm_ss') + ".csv";
    const objectUrl: string = URL.createObjectURL(blob);
    const a: HTMLAnchorElement = document.createElement('a') as HTMLAnchorElement;
    a.href = objectUrl;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();        


    })
  }

}
