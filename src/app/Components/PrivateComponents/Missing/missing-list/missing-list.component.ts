import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { Status } from '../../../../Models/response-model';
import { MissingService } from '../../../../Services/missing.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { HomeService } from '../../../../Services/home.service';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';
import { DatePipe } from '@angular/common';
@Component({
  selector: 'app-missing-list',
  templateUrl: './missing-list.component.html',
  styleUrls: ['./missing-list.component.css']
})
export class MissingListComponent implements OnInit {
  searchString = "";
  pageCount:number;
  pageno: number =1;
  total; //total no of records
  limit = 10;//Item Per page
  missingList: any[] = [];
  UserPermision: any;
  UserPermisionButton:any;
  constructor(private router: Router,
    private alert: CommonAlertService,
    private missingService: MissingService,
    private loader : NgxSpinnerService,
    private homeService:HomeService,
    private datepipe :DatePipe,
    private fn: SingltonserviceService) {
      // this.UserPermision=fn.GetObjectByName('Missing');
      this.UserPermisionButton=fn.GetObjectByMenuName('Missing');

     }

  ngOnInit() {
    this.loadAllMissingList();
  }

  loadAllMissingList(): any {
    this.loader.show();
    this.missingService.getAllMissingList(this.searchString, this.pageno).subscribe(resp => {
      this.loader.hide();
      debugger
      if (resp.status == Status.Success) {
         this.missingList = resp.data.list;
         //this.pageCount = resp.data.pages;
         this.total = resp.data.totalCount;
      } else {
        this.alert.ShowErrorAlert(resp.message);
      }
    });
  }

  addMissing() {
    this.router.navigateByUrl('/private/missingEntry');
  }

  updateMissing(id) {
    if(this.UserPermisionButton && this.UserPermisionButton.isView !=null && this.UserPermisionButton.isView ){
    this.router.navigateByUrl('/private/missingEdit?id=' + id);
    }
  }
 
  OnSearch() {
    this.pageno = 1;
    this.loadAllMissingList();
  }
  SetpageNO(pageno){
    
    this.pageno=pageno;
     this.loadAllMissingList();
  }
  goToPage(n: number): void {
    
    this.pageno = n;
    this.loadAllMissingList();
  }

  onNext(): void {
    this.pageno++;
    this.loadAllMissingList();

  }

  onPrev(): void {
    this.pageno--;
    this.loadAllMissingList()
  }
  ExportASXL(){
    this.loader.show();
    this.missingService.DownloadFileXl(this.searchString).subscribe(resp=>{
    this.loader.hide();
      const blob = new Blob([resp], { type: 'application/vnd.ms-excel'  });  
     const fileName: string = "Missing_"+ this.datepipe.transform(new Date,'dd_MM_yyyy_HH_mm_ss') + ".csv";
    const objectUrl: string = URL.createObjectURL(blob);
    const a: HTMLAnchorElement = document.createElement('a') as HTMLAnchorElement;
    a.href = objectUrl;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();        


    })
  }
}
