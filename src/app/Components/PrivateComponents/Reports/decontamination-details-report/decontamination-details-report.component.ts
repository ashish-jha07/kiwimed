import { Component, OnInit } from '@angular/core';
import { FormGroup, FormBuilder } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { NgxSpinnerService } from 'ngx-spinner';
import { Status } from '../../../../Models/response-model';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { InstrumentService } from '../../../../Services/instrument.service';
import { SetService } from '../../../../Services/set.service';
import { Router } from '@angular/router';
import { UserService } from '../../../../Services/user.service';
import { Location } from '@angular/common';
import { HomeService } from '../../../../Services/home.service';
import { CssdService } from '../../../../Services/cssd.service';
import { ImageType } from '../../../../Models/ImageType';
declare var $: any;
import { SingltonserviceService } from '../../../../Services/singltonservice.service';
@Component({
  selector: 'app-decontamination-details-report',
  templateUrl: './decontamination-details-report.component.html',
  styleUrls: ['./decontamination-details-report.component.css']
})
export class DecontaminationDetailsReportComponent implements OnInit {
  filterForm: FormGroup;
  bsdatepickerConfig: { containerClass: string; };
  dataList: any = [];
  errormsg: string;
  downloadUrl: string;
  pdfUrl: string;
  DepartmentList: any;
  UserList: any;
  selectedItem: any = {}
  UserPermisionButton:any;
  constructor(private fn:SingltonserviceService,private formBuilder: FormBuilder, private datepipe: DatePipe, private loader: NgxSpinnerService,
    private alert: CommonAlertService, private instrumentservice: InstrumentService,
    private cssdService: CssdService, private setservice: SetService,
    private router: Router, private userservice: UserService, private location: Location,
    public homeService: HomeService) { }

  ngOnInit() {
    this.UserPermisionButton=this.fn.GetObjectByMenuName('Reports');
    this.loadForm();
    this.GetDepartments();
    this.GetActiveUsers();
    this.getDeconReport();
    this.bsdatepickerConfig = Object.assign({}, { containerClass: 'theme-dark-blue' });
  }
  loadForm(): any {
    this.filterForm = this.formBuilder.group({
      search: [''],
      fromDate: [new Date(new Date().setDate(new Date().getDate() - 30))],
      toDate: [new Date()],
      department: [0],
      itemCleanedBy: [0]
    })
  }
  GetActiveUsers(): any {
    this.userservice.getActiveUsers().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.UserList = resp.data
        // console.log(this.UserList)
      }
      else {
        this.UserList = [];
      }
    })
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

  getDeconReport(): any {
    this.loader.show();
    var value = this.filterForm.value;
    value.fromDate = value.fromDate == null || value.fromDate == '' ? '' : this.datepipe.transform(value.fromDate, this.homeService.SystemDateFormats.serverDateFormat);
    value.toDate = value.toDate == null || value.toDate == '' ? '' : this.datepipe.transform(value.toDate, this.homeService.SystemDateFormats.serverDateFormat);
    //let value=this.setReportForm.value;   
    this.cssdService.DecontaminationDetailsReport(value).subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {
        this.downloadUrl = `/OperationRoom/DecontaminationDetailsReport?itemId=${value.search}&fromDate=${value.fromDate}&toDate=${value.toDate}&Department=${value.department}&ItemCleanedBy=${value.itemCleanedBy}`;
        this.pdfUrl = `home/DecontaminationDetailsReport?itemId=${value.search}&fromDate=${value.fromDate}&toDate=${value.toDate}&Department=${value.department}&ItemCleanedBy=${value.itemCleanedBy}`;

        this.dataList = resp.data;

      }
      else {
        this.alert.ShowErrorAlert(resp.message);
      }
    });

  }


  Search() {
    this.getDeconReport();
  }

  Back() {
    this.location.back()
    // this.router.navigateByUrl("/private/machineoperator")
  }

  downloadResultPicture(imageName): any {
    this.homeService.showImageInNewTab(ImageType.UnloadSterlizationResult, imageName);
  }

  viewHLDDetails(item) {
    this.selectedItem = item;
    $('#HLDDetailsPopUp').modal('show');
  }
}

