import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { UserService } from '../../../Services/user.service';
import { NotificationHubService } from '../../../Helpers/notification-hub.service';
import { HomeService } from '../../../Services/home.service';
import { Router } from '@angular/router';
import { Status } from '../../../Models/response-model';
import { ImageType } from '../../../Models/ImageType';
import { ngxZendeskWebwidgetService } from 'ngx-zendesk-webwidget';
import { Subject, Observable,of } from 'rxjs';
import { debounceTime, mergeMap, map } from 'rxjs/operators';
import { SingltonserviceService } from '../../../Services/singltonservice.service';
import { StorageAreaService } from '../../../Services/storage-area.service';
import { CssdService } from '../../../Services/cssd.service';
import { CommonAlertService } from '../../../Helpers/common-alert.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { TypeaheadMatch } from 'ngx-bootstrap';
declare var $: any
@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent implements OnInit {

  name: string;
  imageName: any;
  imgUrl = "data:image/png;base64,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"
  //
  @ViewChild('barcodeInput') barcodeInput: ElementRef
  dashboardData: any = [];
  barcode;
  barcodeOld: string;
  barcodeerror: string;
  barCodeChanged: Subject<string> = new Subject<string>();
  itemsList: any[] = [];
  selectedItem: any;
  //

  typeaheadLoading: boolean;
  typeaheadNoResults: boolean;
  dataSource: Observable<any>;

  constructor(public userservice: UserService,
    public notifications: NotificationHubService,
    private homeService: HomeService,
    private fn: SingltonserviceService,
    private storageAreaService: StorageAreaService,
    private loader: NgxSpinnerService,
    private router: Router,
    private cssdservice: CssdService,
    private alertservice: CommonAlertService,
    private _ngxZendeskWebwidgetService: ngxZendeskWebwidgetService) {
    this.dataSource = Observable.create((observer: any) => {
      // Runs on every search
      observer.next(this.barcode);
    })
      .pipe(
        mergeMap((token: string) => this.getItemsAsObservable(token))
      );
  }

  getItemsAsObservable(token: string): Observable<any> {
    if (token) {
      return this.storageAreaService.ValidateItemToChangeLocation(this.barcode).pipe(map((resp: any) => {
        if (resp.data) {
          return resp.data.map((item: any) => {
            item.quantity = item.availableQuantity;
            return item;
          })
        }
      }))
    }
    else {
      return new Observable<any>();
    }
  }


  ngOnInit() {
    let userdata = this.userservice.GetUserData();
    if (userdata != null) {
      this.name = userdata.userrecord.FirstName + " " + userdata.userrecord.LastName
      this.imageName = userdata.userrecord.ImageName;
      if (this.imageName) {
        this.loadUserImage();
      }
    }
    this.barCodeChanged.pipe(
      debounceTime(500), // wait .5 sec after the last event before emitting last event
    ).subscribe(model => {
      this.barcode = model;
      this.onTextChanged();
    });
    this.getCSSDDashboardData();
  }

  OnNotificationClick(id) {
    this.router.navigateByUrl("/private/notifications/" + id);
  }
  loadUserImage() {
    if (this.imageName != null && this.imageName != '') {
      this.homeService.GetImageUrl(ImageType.Users, this.imageName).subscribe(resp => {
        if (resp.status == Status.Success) {
          this.imgUrl = resp.data;
        }
      })
    }
  }

  chatSupport() {
    this._ngxZendeskWebwidgetService.identify({
      name: 'Test client',
      email: 'tclient@instrutrack.com'
    })
    this._ngxZendeskWebwidgetService.show();
    //$('.src-component-launcher-WidgetLauncher-wrapper').click();
    $('#launcher').addClass('web_widget_inner')
    $('#launcher').removeClass('zEWidget-launcher')
  }
  ngOnDestroy() {
    this._ngxZendeskWebwidgetService.hide();
  }

  // Search Textbox code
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
    this.cssdservice.GetItemDepartmentId(item.typeId, item.id, item.barCode).subscribe(resp1 => {
      this.loader.hide();
      var department = this.dashboardData.find(a => a.id == resp1.data);
      this.fn.SetKeyValueToStorage("CSSDSelectedDepartment", JSON.stringify(department));
      this.router.navigateByUrl(`/private/cssd-dashboard-department-items?barCode=${item.barCode}`);
      this.barcode = '';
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

  getCSSDDashboardData() {
    this.loader.show();
    this.cssdservice.getCSSDDashboardData(1, this.barcode).subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {
        this.dashboardData = resp.data;
      }
      else {
        this.alertservice.ShowErrorAlert(resp.message);
      }
    })
  }

  changeTypeaheadLoading(e: boolean): void {
    this.typeaheadLoading = e;
  }
  onTypeaHeadNoResults(event: boolean): void {
    this.typeaheadNoResults = event;
  }

}

