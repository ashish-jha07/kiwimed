import { Component, OnInit } from '@angular/core';
import { FormGroup, FormBuilder } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { NgxSpinnerService } from 'ngx-spinner';
import { Status } from '../../../../Models/response-model';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { InstrumentService } from '../../../../Services/instrument.service';
import { SetService } from '../../../../Services/set.service';
import { Router, ActivatedRoute } from '@angular/router';
import { UserService } from '../../../../Services/user.service';
import { Location } from '@angular/common';
import { HomeService } from '../../../../Services/home.service';
import { CssdService } from '../../../../Services/cssd.service';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';
@Component({
  selector: 'app-instrument-usages-detail-report',
  templateUrl: './instrument-usages-detail-report.component.html',
  styleUrls: ['./instrument-usages-detail-report.component.css']
})
export class InstrumentUsageDetailReportComponent implements OnInit {
  filterForm: FormGroup;
  bsdatepickerConfig: { containerClass: string; };
  dataList: any[];
  errormsg: string;
  downloadUrl: string;
  pdfUrl: string;
  itemId: string= '';
  UserPermisionButton:any;
  constructor(private fn:SingltonserviceService,private activeRoute: ActivatedRoute,private formBuilder: FormBuilder, private datepipe: DatePipe, private loader: NgxSpinnerService,
    private alert: CommonAlertService, private instrumentservice: InstrumentService,
    private cssdService: CssdService, private setservice: SetService,
    private router: Router, private userservice: UserService, private location: Location,
    private homeService: HomeService) { }

  ngOnInit() {
    this.UserPermisionButton=this.fn.GetObjectByMenuName('Reports');
    const routeparams = this.activeRoute.snapshot.params;
    if (routeparams.itemId)
      this.itemId = routeparams.itemId;
    else
      this.router.navigateByUrl("/private/instrument-usage-count-report")

    this.loadForm();
    this.getTimeAnalysisReport();
    this.bsdatepickerConfig = Object.assign({}, { containerClass: 'theme-dark-blue' });
  }
  loadForm(): any {
    this.filterForm = this.formBuilder.group({
      search: [this.itemId],
      fromDate: [new Date(new Date().setDate(new Date().getDate() - 30))],
      toDate: [new Date()],
    })
  }

  getTimeAnalysisReport(): any {
    this.loader.show();
    var value = this.filterForm.value;
    value.fromDate = value.fromDate == null || value.fromDate == '' ? '' : this.datepipe.transform(value.fromDate, this.homeService.SystemDateFormats.serverDateFormat);
    value.toDate = value.toDate == null || value.toDate == '' ? '' : this.datepipe.transform(value.toDate, this.homeService.SystemDateFormats.serverDateFormat);
    //let value=this.setReportForm.value;   
    this.cssdService.InstrumentUsageDetailReport(value).subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {
        //this.downloadUrl = `/OperationRoom/ItemTimeAnalysisReport?itemId=${value.search}&fromDate=${value.fromDate}&toDate=${value.toDate}`;
        //this.pdfUrl = `home/TimeAnalysisReport??itemId=${value.search}&fromDate=${value.fromDate}&toDate=${value.toDate}`;

        this.dataList = resp.data;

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
