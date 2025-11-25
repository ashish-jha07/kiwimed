import { Component, OnInit, ElementRef, ViewChild } from '@angular/core';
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
import { TypeaheadMatch } from 'ngx-bootstrap';

@Component({
  selector: 'app-or-dashboard',
  templateUrl: './or-dashboard.component.html',
  styleUrls: ['./or-dashboard.component.css']
})
export class ORDashboardComponent implements OnInit {
  @ViewChild('barcodeInput') barcodeInput: ElementRef
  barcode;
  orignalBarcode: string;
  barcodeerror: string;
  barCodeChanged: Subject<string> = new Subject<string>();
  departmentItemsList: any[] = [];
  itemsList: any[] = [];
  selectedItem: any;
  dashboardData: any = [];
  currentDepartment: any = [];
  showDetails: boolean = false;
  constructor(private cssdservice: CssdService,
    private fn: SingltonserviceService,
    private loader: NgxSpinnerService,
    private alertservice: CommonAlertService,
    private router: Router,
    private storageAreaService: StorageAreaService,) {

  }
  ngOnInit() {
    this.barcodeInput.nativeElement.focus();
    this.fn.UpadteCSSDUserMenuVisibility(true);
    this.getCSSDDashboardData();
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
            //this.itemsList = resp.data.filter(a => a.itemStatus == 10 || a.itemStatus == 13 || a.itemStatus == 14);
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
    this.orignalBarcode = item.barCode;
    this.cssdservice.GetItemDepartmentId(item.typeId, item.id, item.barCode).subscribe(resp1 => {
      this.loader.hide();
      var department = this.dashboardData.find(a => a.id == resp1.data);
      this.currentDepartment = department;
      this.getDepartmentItems();
    })
  }
  onSelect(event: TypeaheadMatch): void {
    this.selectedItem = event.item;
    if (this.selectedItem != undefined && this.selectedItem != "null" && this.selectedItem != null) {
      this.processItem(this.selectedItem)
    }
  }
  OnBarCodeScan() {
    //if (this.barcode.length > 5) {
    this.onTextChanged();
    //}
  }

  onDepartmentClick(department) {
    this.fn.SetKeyValueToStorage("CSSDSelectedDepartment", JSON.stringify(department));
    this.router.navigateByUrl(`/private/cssd-dashboard-department-items`);
  }

  onBarCodeChange(query: string) {
    if (query.length > 5) {
      this.barCodeChanged.next(query);
    }
  }

  getCSSDDashboardData() {
    this.loader.show();
    this.cssdservice.getCSSDDashboardData(1, this.orignalBarcode).subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {
        this.dashboardData = resp.data;
      }
      else {
        this.alertservice.ShowErrorAlert(resp.message);
      }
    })
  }

  getDepartmentItems(): any {
    this.loader.show();
    this.cssdservice.GetDashBoardItemsDetail(this.currentDepartment.id, this.orignalBarcode, 1, 500).subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {
        this.departmentItemsList = resp.data.list;
        this.showDetails = true;
        //this.totalItems = resp.data.totalCount;
      }
      else {
        this.departmentItemsList = [];
        this.alertservice.ShowErrorAlert(resp.message);
      }
    })
  }

  resetItemData() {
    this.currentDepartment = {}
    this.showDetails = false;
  }
}
