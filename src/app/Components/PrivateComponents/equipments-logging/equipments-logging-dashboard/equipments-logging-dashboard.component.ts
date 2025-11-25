import { PrivateModule } from './../../Private.module';
import { Component, OnInit, ElementRef, ViewChild, Renderer } from '@angular/core';
import { CssdService } from '../../../../Services/cssd.service';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { Status } from '../../../../Models/response-model';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { ChartDataSets, ChartOptions } from 'chart.js';
import { Color, Label } from 'ng2-charts';
import { forEach } from '@angular/router/src/utils/collection';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { StorageAreaService } from '../../../../Services/storage-area.service';
import { HomeService } from '../../../../Services/home.service';
import { TypeaheadMatch } from 'ngx-bootstrap';
import { NotificationHubService } from '../../../../Helpers/notification-hub.service';
import { ImageType } from '../../../../Models/ImageType';

@Component({
  selector: 'app-equipments-logging-dashboard',
  templateUrl: './equipments-logging-dashboard.component.html',
  styleUrls: ['./equipments-logging-dashboard.component.css']
})
export class EquipmentsLoggingDashboardComponent implements OnInit {
  sterilizersList: any = [];
  washerDisinfectorsList: any = [];
  constructor(private cssdservice: CssdService,
    private fn: SingltonserviceService,
    private loader: NgxSpinnerService,
    private alertservice: CommonAlertService,
    private router: Router,
    private storageAreaService: StorageAreaService,
    private homeService: HomeService,
    private renderer: Renderer,
    private notifications: NotificationHubService
  ) { }

  ngOnInit() {
   this.getEquipmentDashboardData();
  }
  
  getEquipmentDashboardData() {
    this.loader.show();
    this.cssdservice.GetEquipmentLoging().subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {
        this.sterilizersList = resp.data.filter(a => a.machineTypeId == 1);
        for (var i = 0; i < this.sterilizersList.length; i++) {
          this.sterilizersList[i].loadedOn =new Date()
          this.LoadImage(this.sterilizersList[i]);
        }
        this.washerDisinfectorsList = resp.data.filter(a => a.machineTypeId == 3);
        for (var i = 0; i < this.washerDisinfectorsList.length; i++) {
          this.LoadImage(this.washerDisinfectorsList[i]);
        }

        //this.lineChartLabels.(this.dashboardData.cssdSetsDashboardData)
      }
      else {
        this.alertservice.ShowErrorAlert(resp.message);
      }
    })
  }

  onItemClick(item) {
    debugger
    console.log(item.barcode)
    this.fn.SetKeyValueToStorage('current-machine-details', JSON.stringify(item));
    this.router.navigate(['/private/equipments-logging/equipment-detail', item.barCode]);
  }

  LoadImage(item): any {
    this.homeService.GetImageUrl(ImageType.MachineInventory, item.imageName).subscribe(resp => {
      if (resp.status == Status.Success) {
        item.imageUrl = resp.data;
      }else{
        item.imageUrl = '';
      }
    })
  }
}
