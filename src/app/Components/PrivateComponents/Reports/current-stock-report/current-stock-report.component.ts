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
import { OperationRoomService } from '../../../../Services/OperationRoom.service';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';
@Component({
  selector: 'app-current-stock-report',
  templateUrl: './current-stock-report.component.html',
  styleUrls: ['./current-stock-report.component.css']
})
export class CurrentStockReportComponent implements OnInit {
  CurrentStockForm: FormGroup;
  bsdatepickerConfig: { containerClass: string; };
  UserList: any;
  currentStockList: any=[];
  Locations: any = [];
  statuslist: any;
  errormsg: string;
  downloadUrl: string;
  pdfUrl: string;
  UserPermisionButton:any;
  constructor(private fn:SingltonserviceService,private formBuilder: FormBuilder, private datepipe: DatePipe, private loader: NgxSpinnerService,
    private alert: CommonAlertService, private instrumentservice: InstrumentService, private operatingroomservice: OperationRoomService, private setservice: SetService,
    private router: Router, private userservice: UserService, private location: Location, private homeService: HomeService) { }

  ngOnInit() {
    this.UserPermisionButton=this.fn.GetObjectByMenuName('Reports');
    this.loadForm();
    this.GetStatus();
    this.GetLocations();
    this.getCurrentStockReport();
    this.bsdatepickerConfig = Object.assign({}, { containerClass: 'theme-dark-blue' });
  }
  loadForm(): any {
    this.CurrentStockForm = this.formBuilder.group({
      search: [''],
      location: ['0'],
      status: ['0']
    })
  }
  GetStatus(): any {
    this.instrumentservice.GetInstrumentsStatus().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.statuslist = resp.data;
      }
      else {
        this.statuslist = [];
      }
    })
  }
  GetLocations(): any {
    this.homeService.getAllLocationsForDropDown().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.Locations = resp.data;
      }
      else {
        this.Locations = [];
      }
    })
  }
  getCurrentStockReport(): any {
    this.loader.show();
    var value = this.CurrentStockForm.value;

    //let value=this.setReportForm.value;   
    this.operatingroomservice.GetCurrentStockReport(value.search, value.location, value.status).subscribe(resp => {
      this.loader.hide();

      if (resp.status == Status.Success) {
        this.downloadUrl = `/OperationRoom/ExportGetCurrentStockReport?search=${value.search}&locationId=${value.location}&status=${value.status}`;
        this.pdfUrl = "home/currentstockreport?itemId=" + value.search + "&locationId=" + value.location + "&status=" + value.status;

        this.currentStockList = resp.data;

      }
      else {
        this.alert.ShowErrorAlert(resp.message);
      }
    });

  }


  Search() {
    this.getCurrentStockReport();
  }
  Back() {
    this.location.back()
    // this.router.navigateByUrl("/private/machineoperator")
  }
}
