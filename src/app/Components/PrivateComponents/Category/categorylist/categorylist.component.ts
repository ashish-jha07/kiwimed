import { Component, OnInit } from '@angular/core';
import { UserService } from '../../../../Services/user.service';
import { Categorymodel } from '../../../../Models/Categorymodel';
import { Router, ActivatedRoute } from '@angular/router';
import { CategoryService } from '../../../../Services/category.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { Status } from '../../../../Models/response-model';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-categorylist',
  templateUrl: './categorylist.component.html',
  styleUrls: ['./categorylist.component.css']
})
export class CategorylistComponent implements OnInit {
  categorylist:Categorymodel[]=[];
  search="";
  pageno:number=1;
  loading = false;
  total; //total no of records
  limit = 10;//Item Per page
  UserPermision: any;
  downloadUrl: string;
  pdfUrl: string;
  sortOrder: string ;
  sortColumn: string;
  UserPermisionButton: any;
  constructor(private categoryservice:CategoryService,private router:ActivatedRoute,private route:Router,private loader : NgxSpinnerService,
    private fn: SingltonserviceService, private datePipe: DatePipe, private userService: UserService) {
      //this.UserPermision=fn.GetObjectByName('Category');
      this.UserPermisionButton=fn.GetObjectByMenuName('Category');
      
    // this.router.queryParams.subscribe(params => {
    //   this.pageno = params["pageno"];


  // })
   }
   onTextChanged()
   {
    //  
    //  console.log(this.search)
    //  this.search;
    this.pageno = 1;
     this.LoadAllCategories();
   }
  ngOnInit() {
    // this.SetpageNO(this.pageno)


    // this.userService.getAllnavbars().subscribe(rep => {
    //   if (rep.status == Status.Success) {
       
    //     window.sessionStorage.setItem("Navbar", JSON.stringify(rep.data));
    //   }
    // })

    this.LoadAllCategories();

  }

  LoadAllCategories(){ 
    this.loader.show();
    
    this.categoryservice.GetAllCategories(this.search,this.pageno,this.sortColumn,this.sortOrder).subscribe(resp=>{
      if(resp.status==Status.Success){            
        this.categorylist=resp.data.list;
      this.total=resp.data.totalCount;
      
      }
      this.loader.hide();
    })
    // this.downloadUrl = "/machines/machinereportxlsx?spec=null&status=null&search=''";

  }
  AddCategory(){
    this.route.navigateByUrl('/private/categoryentry');
  }
  UpdateCategory(id){
    if(this.UserPermisionButton && this.UserPermisionButton.isView !=null && this.UserPermisionButton.isView ){
    this.route.navigateByUrl('/private/categoryentry?id='+id);
    }
  }

  SetpageNO(pageno){
    
    this.pageno=pageno;
     this.LoadAllCategories();
  }
  goToPage(n: number): void {

    console.log(n);
    this.pageno = n;
    this.LoadAllCategories();
   }
 
  onNext(): void {
    this.pageno++;
    this.LoadAllCategories();
    
  }
 
  onPrev(): void {
    this.pageno--;
    this.LoadAllCategories()
    
  }
  ExportASXL(){
    this.loader.show();
    this.categoryservice.DownloadFileXl(this.search).subscribe(resp=>{
    this.loader.hide();
      const blob = new Blob([resp], { type: 'application/vnd.ms-excel'  });  
     const fileName: string = "Category_"+ this.datePipe.transform(new Date,'dd_MM_yyyy_HH_mm_ss') + ".csv";
    const objectUrl: string = URL.createObjectURL(blob);
    const a: HTMLAnchorElement = document.createElement('a') as HTMLAnchorElement;
    a.href = objectUrl;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();        


    })
  }

  ExportASPDF(){
    
    this.loader.show();

    this.categoryservice.DownloadFilePdf(this.search).subscribe(resp=>{
    this.loader.hide();

      const blob = new Blob([resp], { type: 'application/pdf' });
        
     const fileName: string = "Category_"+ this.datePipe.transform(new Date,'dd_MM_yyyy_HH_mm_ss') + ".pdf";
    const objectUrl: string = URL.createObjectURL(blob);
    const a: HTMLAnchorElement = document.createElement('a') as HTMLAnchorElement;

    a.href = objectUrl;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();        


    })
  }

  SortData(col: string): void {
    
    if (this.sortColumn == col) {
      if (this.sortOrder == 'asc')
        this.sortOrder = 'desc';
      else
        this.sortOrder = 'asc';
    }
    else {
      this.sortColumn = col;
      this.sortOrder = 'asc';
    }

    this.LoadAllCategories();


  }

 
}
