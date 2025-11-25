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
declare var $: any
import { SingltonserviceService } from '../../../../Services/singltonservice.service';
@Component({
  selector: 'app-bi-monitoring-details-report',
  templateUrl: './bi-monitoring-details-report.component.html',
  styleUrls: ['./bi-monitoring-details-report.component.css']
})
export class BIMonitoringDetailsReportComponent implements OnInit {
  filterForm: FormGroup;
  bsdatepickerConfig: { containerClass: string; };
  dataList: any = [];
  errormsg: string;
  downloadUrl: string;
  pdfUrl: string;
  BiIncubationList ={};
  lotnumber: any;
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
    this.filterForm = this.formBuilder.group({
      lotNumber: [''],
      biLotNumber: [''],
      machineId: [0],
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
    this.cssdService.BIMonitoringDetailsReport(value).subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {
        this.downloadUrl = `/OperationRoom/BIMonitoringDetailsReport?fromDate=${value.fromDate}&toDate=${value.toDate}&lotNumber=${value.lotNumber}&bILotNumber=${value.biLotNumber}&machineId=${value.machineId}`;
        this.pdfUrl = `home/BIMonitoringDetailsReport?fromDate=${value.fromDate}&toDate=${value.toDate}&lotNumber=${value.lotNumber}&bILotNumber=${value.biLotNumber}&machineId=${value.machineId}`;

        this.dataList = resp.data;
        console.log(this.dataList);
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
  }
  redirectToRecallDetailsReport(item) {
    this.router.navigateByUrl(`/private/recall-details-report/1/${item.lotNumber}`);
  }
  downloadResultPicture(imageName, lotid, lotnumber): any {
    this.lotnumber = lotnumber;
    if (imageName.substring(imageName.length - 4) == '.xml') {
      // this.homeService.showImageInNewTab(ImageType.UnloadSterlizationResult, imageName);
      $("#biIncubationconfirm").modal('show');
      this.GetBiIncubationResult(lotid)

    }
    else {
      this.homeService.showImageInNewTab(ImageType.UnloadSterlizationResult, imageName);
    }
  }

  GetBiIncubationResult(lotid) {
    this.cssdService.GetBiIncubationresults(lotid).subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {
        this.BiIncubationList = resp.data;
      }
      else {
        this.alert.ShowErrorAlert(resp.message);
      }
    })
  }

  onbiIncubationDialogClose() {
    $("#biIncubationconfirm").modal('hide');
  }

}