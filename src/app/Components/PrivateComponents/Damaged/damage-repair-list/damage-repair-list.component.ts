import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { DamagedService } from '../../../../Services/damaged.service';
import { Status } from '../../../../Models/response-model';
import { NgxSpinnerService } from 'ngx-spinner';
import { HomeService } from '../../../../Services/home.service';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';
// import { UserService } from 'src/app/Services/user.service';
import { UserService } from '../../../../Services/user.service';
import { DatePipe } from '@angular/common';
@Component({
  selector: 'app-damage-repair-list',
  templateUrl: './damage-repair-list.component.html',
  styleUrls: ['./damage-repair-list.component.css']
})
export class DamageRepairListComponent implements OnInit {
  searchString = "";
  status: any = '';
  damagedList: any[] = [];
  pageCount: number;
  pageNo: number = 1;
  total;
  limit = 10;
  statusList: any[] = [];
  UserPermision: any;
  logedInUserName: string;
  UserPermisionButton:any;
  constructor(private router: Router,
    private alert: CommonAlertService,
    private damagedService: DamagedService, 
    private loader: NgxSpinnerService,
    private userService : UserService,
    private homeService:HomeService,
    private fn: SingltonserviceService,
    private     datepipe   :DatePipe
    ) {
      // this.UserPermision=fn.GetObjectByName('Damaged');
      this.UserPermisionButton=fn.GetObjectByMenuName('Damaged');
     }

  ngOnInit() {
    this.getStatus();
    this.loadAllDamagedList();
   
    let userdata = this.userService.GetUserData();
    if (userdata != null) {
      this.logedInUserName = userdata.userrecord.FirstName + " " + userdata.userrecord.LastName
    }
    
  }

  loadAllDamagedList(): any {
    this.loader.show()
    this.damagedService.getAllDamagedList(this.searchString, this.status, this.pageNo).subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {
        debugger
        this.damagedList = resp.data.list;
        console.log(this.damagedList);
         this.pageCount = resp.data.pages;
         this.total = resp.data.totalCount;
      }
      else {
        this.alert.ShowErrorAlert(resp.message);
      }
      
    });
  }

  updateDamaged(id) {
    if(this.UserPermisionButton && this.UserPermisionButton.isView !=null && this.UserPermisionButton.isView ){
    this.router.navigateByUrl('/private/editDamaged?damagedId=' + id);
    }
  }

  OnSearch() {
    this.pageNo = 1;
    this.loadAllDamagedList();
  }

  goToPage(n: number): void {
    console.log(n);
    this.pageNo = n;
    this.loadAllDamagedList();
  }

  onNext(): void {
    this.pageNo++;
    this.loadAllDamagedList();
  }

  onPrev(): void {
    this.pageNo--;
    this.loadAllDamagedList()
  }

  getStatus() {
    
    this.damagedService.getDamagedStatus().subscribe(resp=>{
      if(resp.status==Status.Success){
         this.statusList= resp.data;
         console.log(this.statusList);
      }
      else{
       this.statusList= [];
 
      }
    })

  }

  ExportASXL(){
    this.loader.show();
    this.damagedService.DownloadFileXl(this.searchString).subscribe(resp=>{
    this.loader.hide();
      const blob = new Blob([resp], { type: 'application/vnd.ms-excel'  });  
     const fileName: string = "Damaged_"+ this.datepipe.transform(new Date,'dd_MM_yyyy_HH_mm_ss') + ".csv";
    const objectUrl: string = URL.createObjectURL(blob);
    const a: HTMLAnchorElement = document.createElement('a') as HTMLAnchorElement;
    a.href = objectUrl;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();        


    })
  }







  
}
