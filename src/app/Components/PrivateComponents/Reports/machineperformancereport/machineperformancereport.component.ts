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
import { Location } from '@angular/common';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';
@Component({
  selector: 'app-machineperformancereport',
  templateUrl: './machineperformancereport.component.html',
  styleUrls: ['./machineperformancereport.component.css']
})
export class MachineperformancereportComponent implements OnInit {
  downloadUrl: string;
  machineperformanceForm: FormGroup;
  specificationList: any;
  statusList: any;
  machinePerformanceList: any=[];
  pdfUrl: string;
  UserPermisionButton:any;
  constructor(private fn:SingltonserviceService,private router: Router,
    private alert: CommonAlertService,
    private missingService: MissingService,
    private loader: NgxSpinnerService,
    private fb: FormBuilder,
    private machineService: MachineService,
    private categoryService: CategoryService,
    private homeService: HomeService,
    private route:Router,private location:Location) { }

  ngOnInit() {



this.UserPermisionButton=this.fn.GetObjectByMenuName('Reports');

    this.loadForm();
    this.loadAllMachinePerformanceList();
    
    this.getSpecification();
    this.getStatus();
    
  }

  loadForm(): any {
    this.machineperformanceForm = this.fb.group({
      status: [''],
      spec: [''],
      search: [''],
      vendorname:['']
    })
  }
  loadAllMachinePerformanceList(): any {
    console.log('called');
    this.loader.show();
    var value=this.machineperformanceForm.value
    this.machineService.getAllMachinePerformanceList(this.machineperformanceForm.value).subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {
        this.downloadUrl = "/machines/getautoclavemachineReportxlsx?spec=" + value.spec + "&status=" + value.status + "&search=" + value.search+"&vendorname="+value.vendorname;
        this.pdfUrl = "home/GetAutoclaveperformancereport?spec=" + value.spec + "&status=" + value.status + "&search=" + value.search+"&vendorname="+value.vendorname;

        this.machinePerformanceList = resp.data;
        console.log( this.machinePerformanceList);
        this.machinePerformanceList.forEach(element => {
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
  GoTomachinestatus(id)
  {
    this.route.navigateByUrl('/private/machinestatus')
    this.router.navigateByUrl('/private/machinestatus?machineId=' +id);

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
  MachinePerformanceReport(machine)
  {
    this.route.navigateByUrl('/private/autoclavereport')
    this.router.navigateByUrl('/private/autoclavereport?machineId=' +machine);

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
  Search() {
    console.log( this.machineperformanceForm.value)
    this.loadAllMachinePerformanceList();
  }
  Back() {
    this.location.back();
  }
}
