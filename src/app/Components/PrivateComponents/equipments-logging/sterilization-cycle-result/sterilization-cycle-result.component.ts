import { Component, OnInit } from '@angular/core';
import { CssdService } from '../../../../Services/cssd.service';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { Status } from '../../../../Models/response-model';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { forEach } from '@angular/router/src/utils/collection';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { HomeService } from '../../../../Services/home.service';
import { TypeaheadMatch, BsModalRef } from 'ngx-bootstrap';
import { NotificationHubService } from '../../../../Helpers/notification-hub.service';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-sterilization-cycle-result',
  templateUrl: './sterilization-cycle-result.component.html',
  styleUrls: ['./sterilization-cycle-result.component.css']
})
export class SterilizationCycleResultComponent implements OnInit {

  header: string;
  lotNumber: number;
  resultId: number;
  cycleResultData: any = {};
  type = 'LineChart';
  customerChartData: any = [[]];
  data = [];
  isVisibleChart: boolean = true;
  columnNames = ["Cycle", "Chamber Temperature", "Chamber Pressure"];
  options = {
    'chartArea': { 'left': 70, 'bottom': 65, 'right': 50, 'top': 25 },
    vAxes: {
      0: { title: "℃" },
      1: { title: "bar" }

    },
    series: {
      0: { targetAxisIndex: 0 },
      1: { targetAxisIndex: 1 }
    }
  };
  width = 1000;
  height = 400;
  timegraph: any;
  temprature: any;
  presuregraph: any;
  constructor(private cssdservice: CssdService,
    private fn: SingltonserviceService,
    private loader: NgxSpinnerService,
    private alertservice: CommonAlertService,
    private router: Router,
    private homeService: HomeService,
    private bsmodal: BsModalRef,
    private notifications: NotificationHubService,
    private datePipe: DatePipe
  ) { }


  ngOnInit() {
    this.getSterilizationCycleResult();
  }


  getSterilizationCycleResult() {
    this.loader.show();
    var searchParams = {
      LotNumber: this.lotNumber,
      ResultId: 0,
      MachineId: '',
    }
    this.cssdservice.EquipmentLogging_GetSterilizationCycleResult(searchParams).subscribe(resp => {
      this.loader.hide();
      this.customerChartData = [];
      if (resp.status == Status.Success) {
        if (resp.data.resultJSON) {
          this.cycleResultData = (JSON.parse(resp.data.resultJSON))[0];
          if (resp.data.graphJSON) {
            let graphData = JSON.parse(resp.data.graphJSON);
            for (let i = 0; i < graphData.length; i++) {
              let grahptime = this.datePipe.transform(new Date(graphData[i].TimeGraph), "hh:mm:ss a");
              this.customerChartData.push([grahptime, parseFloat(graphData[i].Temperature), parseFloat(graphData[i].PressureGraph)]);
            }
          }
          else {
            this.isVisibleChart = false;
          }
        }
      }
      else {
        this.alertservice.ShowErrorAlert(resp.message);
      }
    })
  }

  Cancel() {
    this.bsmodal.hide();
  }
}
