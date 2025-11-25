import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CssdService } from '../../../../../Services/cssd.service';
import { Status } from '../../../../../Models/response-model';
import { CommonAlertService } from '../../../../../Helpers/common-alert.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { combineLatest, Subscription, Subject } from 'rxjs';
import { BsModalService, BsModalRef } from 'ngx-bootstrap';
import { ActivatedRoute, Router } from '@angular/router';
import { debounceTime } from 'rxjs/operators';

@Component({
  selector: 'app-storage-trolleys-item',
  templateUrl: './storage-trolley-items.component.html',
  styleUrls: ['./storage-trolley-items.component.css']
})
export class StorageTrolleyItemsComponent implements OnInit {
  itemsList: any[] = [];
  alllocationsubscription: Subscription[] = [];
  bsModalRefDiscard: BsModalRef;
  trolleyId: string = "";
  barcode: string;
  barcodeerror: string;
  subscription: Subscription;
  barCodeChanged: Subject<string> = new Subject<string>();

  constructor(private cssdService: CssdService, private alert: CommonAlertService, private loader: NgxSpinnerService, private modalService: BsModalService,
    private changeDetection: ChangeDetectorRef, private activeRoute: ActivatedRoute, private router: Router) {
    this.barCodeChanged.pipe(
      debounceTime(500), // wait .5 sec after the last event before emitting last event
      //distinctUntilChanged(), // only emit if value is different from previous value
    ).subscribe(model => {
      this.barcode = model;
      this.onTextChanged();
    });
  }

  ngOnInit() {
    const routeparams = this.activeRoute.snapshot.params;
    this.trolleyId = routeparams.trolleyId;
    this.getAllStorageTrolleyItems();
  }
  getAllStorageTrolleyItems(): any {
    this.loader.show();
    this.cssdService.GetActiveStorageTrolleyItems(this.trolleyId).subscribe(resp => {
      this.loader.hide();

      if (resp.status == Status.Success) {
        console.log(resp.data);
        this.itemsList = resp.data;
      }
      else {
        this.itemsList = [];
        this.alert.ShowErrorAlert(resp.message);
      }
    })
  }
  onTextChanged() {
    if (this.barcode != null && this.barcode != '') {
      this.loader.show();
      this.cssdService.ValidateItem(4, this.barcode).subscribe(resp => {
        this.loader.hide();
        if (resp.status == Status.Success) {
          var isItemExistLot = this.isItemExistsInTrolley(resp.data.setBarCode);
          if (isItemExistLot) {
            var itemRow = this.getItemById(resp.data.setBarCode);
            //if (itemRow && itemRow.unloadStatus != 0 && this.sterilizationStatus == 1) {
            if (itemRow.statusId == 1) {
              this.barcodeerror = 'This item already scanned';
              this.showErrorAlert();
              this.barcode = '';
              return;
            }
            else {
              itemRow.statusId = 1;
            }
          }
          else {
            this.barcodeerror = 'Item is not exist.';
          }
        }
        else {
          this.barcodeerror = resp.message;
        }
        this.barcode = '';
        this.showErrorAlert();
      })
    }
    else {
      this.barcodeerror = 'Please Scan a barcode';
    }
    this.showErrorAlert();
  }
  showErrorAlert() {
    if (this.barcodeerror) {
      this.alert.ShowWarningAlert(this.barcodeerror);
    }
  }
  getItemById(itemId: string) {
    return this.itemsList.find(m => m.barCode == itemId);;
  }
  isItemExistsInTrolley(id: string): boolean {
    debugger;
    let isExist = false;
    let item = this.itemsList.find(m => m.barCode == id);
    if (item) {
      isExist = true;
    }
    return isExist;
  }
  onBarCodeChange(query: string) {
    if (query.length > 5) {
      this.barCodeChanged.next(query);
    }
  }
  ViewTrolleyItems(itemId) {
    this.router.navigateByUrl("/private/sterile-storage/change-item-location/" + itemId);
  }
  onBack() {
    this.router.navigateByUrl("/private/sterile-storage/storage-trolleys");
  }
}
