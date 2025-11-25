import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MissingService } from '../../../../Services/missing.service';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { Status } from '../../../../Models/response-model';
import { FormGroup, FormBuilder } from '@angular/forms';
import { MachineService } from '../../../../Services/machine.service';
import { CategoryService } from '../../../../Services/category.service';
import { HomeService } from '../../../../Services/home.service';
import { ImageType } from '../../../../Models/ImageType';
import { Location } from '@angular/common';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';

@Component({
  selector: 'app-machine-reports',
  templateUrl: './machine-reports.component.html',
  styleUrls: ['./machine-reports.component.css']
})
export class MachineReportsComponent implements OnInit {
  downloadUrl: string;
  searchString = "";
  machineList: any[] = [];
  specificationList: any[] = [];
  statusList: any[] = [];
  machineForm: FormGroup;
  imgurl: string;
  pdfUrl: string;
  UserPermisionButton:any;
  constructor(private router: Router,
    private alert: CommonAlertService,
    private missingService: MissingService,
    private loader: NgxSpinnerService,
    private fb: FormBuilder,
    private machineService: MachineService,
    private categoryService: CategoryService,
    private homeService: HomeService,
    private route:Router,
    private location:Location,
    private fn:SingltonserviceService
  ) { }

  ngOnInit() {
    this.UserPermisionButton=this.fn.GetObjectByMenuName('Reports');

    this.loadForm();
    this.loadAllMachineList();
    
    this.getSpecification();
    this.getStatus();
  

  }

  loadForm(): any {
    this.machineForm = this.fb.group({
      status: [''],
      spec: [''],
      search: ['']
    })
  }

  

  loadAllMachineList(): any {
    console.log('called');
    this.loader.show();
    this.machineService.getAllMachineList(this.machineForm.value).subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {
        var value=this.machineForm.value
        this.downloadUrl = "/machines/machinereportxlsx?spec="+value.spec+"&status="+value.status+"&search="+value.search;
        this.pdfUrl = "home/GetMachineReport?spec="+value.spec+"&status="+value.status+"&search="+value.search;

        this.machineList = resp.data.list;
        console.log( this.machineList);
        this.machineList.forEach(element => {
          this.homeService.GetBarcode(element.barCode).subscribe(resp=>{
          element.barCodeUrl = resp.data;
          })
          this.loader.hide();
          
          });
      } else {
        this.alert.ShowErrorAlert(resp.message);
      }
    });
  }

  getSpecification() {
    this.categoryService.getAllSpecification().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.specificationList = resp.data;
        console.log(this.specificationList);
      
      }
      else {
        this.specificationList = [];
      }
    })
  }
  

  getStatus(): any {
    this.machineService.GetMachineStatus().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.statusList = resp.data;
        console.log(this.statusList);
      }
      else {
        this.statusList = [];
      }
    })
  }

  UpdateMachine(id) {
    this.router.navigateByUrl('/private/machineentry?machineId=' + id);

  }
  GoTomachinestatus(id)
  {
    this.route.navigateByUrl('/private/machinestatus')
    this.router.navigateByUrl('/private/machinestatus?machineId=' +id);

  }

  
  GoToPPMReport(id)
  {
    this.route.navigateByUrl('/private/nextppmdate')
    this.router.navigateByUrl('/private/nextppmdate?machineId=' +id);

  }
  GoToMachineReport(id)
  {
    this.route.navigateByUrl('/private/machineoperator')
    this.router.navigateByUrl('/private/machineoperator?machineId=' +id);

  }
  Back(){
    this.location.back()
    // this.router.navigateByUrl("/private/operatorreports");
   }
  Search() {
    console.log( this.machineForm.value)
    this.loadAllMachineList();
  }

  LoadImage(filename): any {
    this.homeService.GetImageUrl(ImageType, filename).subscribe(resp => {
      if (resp.status == Status.Success) {
        this.imgurl = resp.data;
      }
      else {
        this.imgurl = '';
      }
    })
  }

}
