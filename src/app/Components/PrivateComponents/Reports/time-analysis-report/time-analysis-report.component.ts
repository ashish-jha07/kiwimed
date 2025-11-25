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
import { SingltonserviceService } from '../../../../Services/singltonservice.service';
@Component({
  selector: 'app-time-analysis-report',
  templateUrl: './time-analysis-report.component.html',
  styleUrls: ['./time-analysis-report.component.css']
})
export class TimeAnalysisReportComponent implements OnInit {
  TimeAnalysisForm: FormGroup;
  bsdatepickerConfig: { containerClass: string; };
  dataList: any=[];
  errormsg: string;
  downloadUrl: string;
  pdfUrl: string;
  UserPermisionButton:any;
  constructor(private fn:SingltonserviceService,private formBuilder: FormBuilder, private datepipe: DatePipe, private loader: NgxSpinnerService,
    private alert: CommonAlertService, private instrumentservice: InstrumentService,
    private cssdService: CssdService, private setservice: SetService,
    private router: Router, private userservice: UserService, private location: Location,
    private homeService: HomeService) { }

  ngOnInit() {
    this.UserPermisionButton=this.fn.GetObjectByMenuName('Reports');
    this.loadForm();
    this.getTimeAnalysisReport();
    this.bsdatepickerConfig = Object.assign({}, { containerClass: 'theme-dark-blue' });
  }
  loadForm(): any {
    this.TimeAnalysisForm = this.formBuilder.group({
      search: [''],
      fromDate: [new Date(new Date().setDate(new Date().getDate() - 30))],
      toDate: [new Date()],
    })
  }

  getTimeAnalysisReport(): any {
    this.loader.show();
    var value = this.TimeAnalysisForm.value;
    value.fromDate = value.fromDate == null || value.fromDate == '' ? '' : this.datepipe.transform(value.fromDate, this.homeService.SystemDateFormats.serverDateFormat);
    value.toDate = value.toDate == null || value.toDate == '' ? '' : this.datepipe.transform(value.toDate, this.homeService.SystemDateFormats.serverDateFormat);
    //let value=this.setReportForm.value;   
    this.cssdService.itemTimeAnalysisReport(value.search, value.fromDate, value.toDate,1,5000).subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {
        this.downloadUrl = `/OperationRoom/ItemTimeAnalysisReport?itemId=${value.search}&fromDate=${value.fromDate}&toDate=${value.toDate}`;
        this.pdfUrl = `home/TimeAnalysisReport?itemId=${value.search}&fromDate=${value.fromDate}&toDate=${value.toDate}`;

        this.dataList = resp.data.list;

      }
      else {
        this.alert.ShowErrorAlert(resp.message);
      }
    });

  }


  Search() {
    this.getTimeAnalysisReport();
  }
  Back() {
    this.location.back()
    // this.router.navigateByUrl("/private/machineoperator")
  }
}
