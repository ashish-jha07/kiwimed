import { Component, OnInit } from '@angular/core';
import { FormGroup, FormBuilder } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { NgxSpinnerService } from 'ngx-spinner';
import { Status } from '../../../../Models/response-model';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { InstrumentService } from '../../../../Services/instrument.service';
import { Router } from '@angular/router';
import { UserService } from '../../../../Services/user.service';
import { Location } from '@angular/common';
import { HomeService } from '../../../../Services/home.service';
import { CssdService } from '../../../../Services/cssd.service';
import { CategoryService } from '../../../../Services/category.service';
import { SetService } from '../../../../Services/set.service';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';
@Component({
  selector: 'app-instrument-usage-count-report',
  templateUrl: './instrument-usage-count-report.component.html',
  styleUrls: ['./instrument-usage-count-report.component.css']
})
export class InstrumentUsageCountReportComponent implements OnInit {
  filterForm: FormGroup;
  bsdatepickerConfig: { containerClass: string; };
  dataList: any = [];
  errormsg: string;
  downloadUrl: string;
  pdfUrl: string;
  DepartmentList: any;
  specificationlistList: any;
  UserPermisionButton:any;
  constructor(private fn:SingltonserviceService,private formBuilder: FormBuilder, private datepipe: DatePipe, private loader: NgxSpinnerService,
    private alert: CommonAlertService, private instrumentservice: InstrumentService,
    private cssdService: CssdService, private setservice: SetService,
    private router: Router, private userservice: UserService, private location: Location,
    private homeService: HomeService, private categoryservice: CategoryService) { }

  ngOnInit() {
    this.UserPermisionButton=this.fn.GetObjectByMenuName('Reports');
    this.loadForm();
    this.getInstrumentUsageReport();
    this.bsdatepickerConfig = Object.assign({}, { containerClass: 'theme-dark-blue' });
    this.GetDepartments();
    this.GetSpecification();
  }
  loadForm(): any {
    this.filterForm = this.formBuilder.group({
      search: [''],
      department: [0],
      specification: [0]
    })
  }

  getInstrumentUsageReport(): any {
    this.loader.show();
    let value = this.filterForm.value
    this.cssdService.InstrumentUsageCountReport(this.filterForm.value).subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {
        this.downloadUrl = `/OperationRoom/InstrumentUsageCountReport?search=${value.search}&departmentId=${value.department}&specificationId=${value.specification}`;
        this.pdfUrl = `home/InstrumentUsageCountReport?search=${value.search}&departmentId=${value.department}&specificationId=${value.specification}`;


        this.dataList = resp.data;

      }
      else {
        this.alert.ShowErrorAlert(resp.message);
      }
    });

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
  GetSpecification() {
    this.categoryservice.getAllSpecification().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.specificationlistList = resp.data;
        console.log(this.specificationlistList);
      }
      else {
        this.specificationlistList = [];
      }
    })
  }

  Search() {
    this.getInstrumentUsageReport();
  }
  Back() {
    //this.location.back()
    this.router.navigateByUrl("/private/reportlist")
  }
  redirectToItemDetails(item) {
    this.router.navigateByUrl("/private/instrument-usage-detail-report/" + item.itemId);
  }
}
