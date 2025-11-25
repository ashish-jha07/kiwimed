import { Component, OnInit } from '@angular/core';
import { NgxSpinnerService } from 'ngx-spinner';
import { UserRPListingModel } from '../../../../Models/user-role-permissionModel';
import { UserRolePermissionService } from '../../../../Services/userRolePermission.service';
import { DatePipe } from '@angular/common';
import { Router } from '@angular/router';



@Component({
  selector: 'app-user-rplisting',
  templateUrl: './user-rplisting.component.html',
  styleUrls: ['./user-rplisting.component.css']
})
export class UserRPListingComponent implements OnInit {
  userList     : UserRPListingModel[] = [];
  SearchString : string ="";
  pageNumber   = 1;
  pageCount    : number;
  loading      = false;
  total        : number; //total no of records
  limit        = 10;

  constructor( private loader: NgxSpinnerService,
              private userRolePermissionService: UserRolePermissionService,
              private datePipe: DatePipe,
              private router  : Router,
             ) { }


  ngOnInit() {
    this.GetAllUsersList();
  }

  GetAllUsersList() {
    this.loader.show();
    this.userRolePermissionService.GetAllUsersList(this.SearchString, this.pageNumber).subscribe({
      
      next: (userData: any) => {
        this.loader.hide()
        this.userList = userData.data.list;
        this.total = userData.data.totalCount
      }
    });
  }



  OnSearch(){
    this.pageNumber = 1;

    this.GetAllUsersList();
  }
  SetPageNo(index){
    this.pageNumber = index;
    this.GetAllUsersList();
  }

  goToPage(n: number): void {
    console.log(n);
    this.pageNumber = n;
    this.GetAllUsersList();
   }
 
   onNext(): void {
     this.pageNumber++;
     this.GetAllUsersList();
    
   }
 
   onPrev(): void {
     this.pageNumber--;
     this.GetAllUsersList();
    
   }


   ExportASXL(){
    this.loader.show();
    this.userRolePermissionService.DownloadFileXl(this.SearchString).subscribe(resp=>{
    this.loader.hide();
      const blob = new Blob([resp], { type: 'application/vnd.ms-excel'  });  
     const fileName: string = "Roles_Permissions_"+ this.datePipe.transform(new Date,'dd_MM_yyyy_HH_mm_ss') + ".csv";
    const objectUrl: string = URL.createObjectURL(blob);
    const a: HTMLAnchorElement = document.createElement('a') as HTMLAnchorElement;
    a.href = objectUrl;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();        


    })
  }


  UpdateRolePermission(id){
    this.router.navigate(['/private/user-roles-persmission/'+id]);
  }
}
