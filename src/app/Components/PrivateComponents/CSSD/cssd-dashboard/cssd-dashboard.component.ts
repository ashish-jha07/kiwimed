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
@Component({
  selector: 'app-cssd-dashboard',
  templateUrl: './cssd-dashboard.component.html',
  styleUrls: ['./cssd-dashboard.component.css']
})
export class CSSDDashBoardComponent implements OnInit {
  @ViewChild('barcodeInput') barcodeInput: ElementRef
  dashboardData: any = [];
  SetCountData: any = [];
  InstrumentCountData: any = [];
  BottomLineData: any = [];
  barcode;
  barcodeOld: string;
  barcodeerror: string;
  barCodeChanged: Subject<string> = new Subject<string>();
  itemsList: any[] = [];
  selectedItem: any;
  UserPermisionButton:any;
  public statusChartData: ChartDataSets[] = [
    { data: [], label: 'Status' }
  ];
  public statusChartLabels: Label[] = ["Total", "Damaged", "Missing", "Repaired"];
  public statusChartColors = [
    {
      backgroundColor: [
        '#5bc0de',
        '#d9534f',
        '#f0ad4e',
        '#5cb85c'
      ]
    }
  ];


  public lineChartData: ChartDataSets[] = [
    { data: this.SetCountData, label: 'Items' }
  ];
  public lineChartLabels: Label[] = [];
  public lineChartColors: Color[] = [
    {
      borderColor: 'rgba(4, 189, 254, 0.7)',
      backgroundColor: 'rgba(4, 189, 254, 0.65)',
    },
  ];
  public options: any = {
    legend: {
      position: 'bottom',
      labels: {
        fontSize: 10,
        usePointStyle: true
      }
    }
  }
  public lineChartLegend = true;
  public lineChartType = 'line';
  public lineChartPlugins = [];
  constructor(private cssdservice: CssdService,
    private fn: SingltonserviceService,
    private loader: NgxSpinnerService,
    private alertservice: CommonAlertService,
    private router: Router,
    private storageAreaService: StorageAreaService,
    private homeService: HomeService,
    private renderer: Renderer,
    public notifications: NotificationHubService
  ) {
    // app-cssd-dashboard
    this.UserPermisionButton=fn.GetObjectByMenuName('Dashboard');
   }

  ngOnInit() {
    this.renderer.setElementClass(document.body, 'dashboard-page', true);
    this.barcodeInput.nativeElement.focus();
    this.fn.UpadteCSSDUserMenuVisibility(true);
    this.getCSSDDashboardData();
    this.getItemsFigureForDashboard();
    this.barCodeChanged.pipe(
      debounceTime(500), // wait .5 sec after the last event before emitting last event
    ).subscribe(model => {
      this.barcode = model;
      this.onTextChanged();
    });
  }


  onTextChanged() {
    if (this.barcode) {
      this.loader.show();
      this.barcodeOld = this.barcode;
      this.storageAreaService.ValidateItemToChangeLocation(this.barcode).subscribe(resp => {
        this.loader.hide();
        if (resp.status == Status.Success) {
          this.barcodeerror = '';
          if (resp.data.length == 1 && resp.data[0].itemName.includes(this.barcode) != true) {
            this.processItem(resp.data[0])
            this.itemsList = [];
          }
          else {
            this.itemsList = resp.data;
          }
        }
        else {
          this.barcodeerror = resp.message;
        }
      });
    }
    else {
      this.barcodeerror = "Enter Item Id.";
    }
  }

  processItem(item) {
    this.cssdservice.GetItemDepartmentId(item.typeId, item.id, item.barCode).subscribe(resp1 => {
      this.loader.hide();
      var department = this.dashboardData.find(a => a.id == resp1.data);
      this.fn.SetKeyValueToStorage("CSSDSelectedDepartment", JSON.stringify(department));
      if(this.UserPermisionButton.isView)
      this.router.navigateByUrl(`/private/cssd-dashboard-department-items?barCode=${item.barCode}`);
    })
  }

  onSelect(event: TypeaheadMatch): void {
    this.selectedItem = event.item;
    if (this.selectedItem != undefined && this.selectedItem != "null" && this.selectedItem != null) {
      this.processItem(this.selectedItem)
    }
  }

  OnBarCodeScan() {
    this.onTextChanged();
  }

  getCSSDDashboardData() {
    this.loader.show();
    this.cssdservice.getCSSDDashboardData(1, this.barcode).subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {
        this.dashboardData = resp.data.filter(a => a.isActive == true);
        this.SetCountData = [];
        this.BottomLineData = [];
        for (var i = 0; i < this.dashboardData.length; i++) {
          this.dashboardData[i].barClass = i == 0 ? "" : i == 1 ? "bg-danger" : i == 2 ? "bg-info" : i == 3 ? "bg-warning" : i == 4 ? "bg-danger" : i == 5 ? "bg-success" : "bg-warning";
          this.dashboardData[i].iconClass = i == 0 ? "fa-cog" : i == 1 ? "fa-refresh" : i == 2 ? "fa-hospital-o" : i == 3 ? "fa-database" : i == 4 ? "fa-truck" : i == 5 ? "fa fa-sitemap" : i == 6 ? "fas fa-file-medical-alt" : "";
          this.SetCountData.push(this.dashboardData[i].noOfItems);
          this.BottomLineData.push(this.dashboardData[i].departmentName);
        }
        this.lineChartLabels = this.BottomLineData;
        this.lineChartData = [
          { data: this.SetCountData, label: 'Items' }
        ];
      }
      else {
        this.alertservice.ShowErrorAlert(resp.message);
      }
    })
  }

  getItemsFigureForDashboard() {
    this.loader.show();
    this.cssdservice.getItemsFigureForDashboard().subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {
        var itemStatusData = [];
        itemStatusData.push(resp.data.totalItems);
        itemStatusData.push(resp.data.damagedItems);
        itemStatusData.push(resp.data.missingItems);
        itemStatusData.push(resp.data.repairedItems);
        this.statusChartData = [
          { data: itemStatusData, label: 'Status' }
        ];
      }
      else {
        this.alertservice.ShowErrorAlert(resp.message);
      }
    })
  }

  onDepartmentClick(department) {
    this.fn.SetKeyValueToStorage("CSSDSelectedDepartment", JSON.stringify(department));
    if(this.UserPermisionButton.isView)
    this.router.navigateByUrl(`/private/cssd-dashboard-department-items`);
  }

  onBarCodeChange(query: string) {
    if (query.length > 5) {
      this.barCodeChanged.next(query);
    }
  }

  ngOnDestroy() {
    this.renderer.setElementClass(document.body, 'dashboard-page', false);
  }

  OnNotificationClick(id) {
    if(this.UserPermisionButton.isView)
    this.router.navigateByUrl("/private/notifications/" + id);
  }

  itemStatusChartClick(event) {
    var index = event.active[0]._index;
    var redirectURL = '';
    if (index == 0) { //Total
      redirectURL = '/private/instrumentpurchasereport'
    }
    else if (index == 1) { //Damaged
      redirectURL = '/private/damagereport'
    }
    else if (index == 2) { //Missing
      redirectURL = '/private/missingreport'
    }
    else if (index == 3) { //Repaired
      redirectURL = '/private/senttorepair'
    }

    if(this.UserPermisionButton.isView)
    this.router.navigateByUrl(redirectURL);
  }
}
