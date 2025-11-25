import { Component, OnInit, ViewChild, ElementRef, ChangeDetectorRef } from '@angular/core';
import { CssdService } from '../../../../../Services/cssd.service';
import { CommonAlertService } from '../../../../../Helpers/common-alert.service';
import { SingltonserviceService } from '../../../../../Services/singltonservice.service';
import { StorageAreaService } from '../../../../../Services/storage-area.service';
import { Router, ActivatedRoute } from '@angular/router';
import { Status } from '../../../../../Models/response-model';
import { HomeService } from '../../../../../Services/home.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { ReceiveItemDataService } from '../../../../../Helpers/receive-item-data.service';
import { combineLatest, Subscription, Subject } from 'rxjs';
import { BsModalService, BsModalRef } from 'ngx-bootstrap';
import { ReceiveItemIncidentEntryModelComponent } from '../receive-item-incident-entry-model/receive-item-incident-entry-model.component';
import { CountSheetComponent } from '../../../distribution/CountSheet/CountSheet.component';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

@Component({
  selector: 'app-receive-cart-item-scan',
  templateUrl: './receive-cart-item-scan.component.html',
  styleUrls: ['./receive-cart-item-scan.component.css']
})
export class ReceiveCartItemScanComponent implements OnInit {
  @ViewChild('barcodeInput') barcodeInput: ElementRef
  cartId: string;
  barcode;
  configdata;
  barcodeerror: string;
  cartItemsList: any[] = [];
  currentCart: any;
  incidentTypesubscription: Subscription[] = [];
  bsModalRefDiscard: BsModalRef;
  subscription: Subscription;
  barCodeChanged: Subject<string> = new Subject<string>();
  constructor(private cssdservice: CssdService,
    private storageAreaService: StorageAreaService,
    private alertservice: CommonAlertService,
    private homeService: HomeService,
    private loader: NgxSpinnerService,
    private fn: SingltonserviceService,
    private router: Router,
    private activeRoute: ActivatedRoute,
    private dataShareService: ReceiveItemDataService,
    private alert: CommonAlertService,
    private changeDetection: ChangeDetectorRef,
    private modalService: BsModalService,
  ) {
    this.subscription = this.fn.GetReceiveItemIncidentStatus().subscribe(
      incidentItemId => {
        if (incidentItemId) {
          this.dataShareService.udpateCartItemStatus(this.cartId, incidentItemId, 2);
        }
      }
    );
    this.barCodeChanged.pipe(
      debounceTime(500), // wait .5 sec after the last event before emitting last event
    ).subscribe(model => {
      this.barcode = model;
      this.onTextChanged();
    });
  }
  ngOnInit() {
    const routeparams = this.activeRoute.snapshot.params;
    this.cartId = routeparams.cartId;
    if (this.cartId) {
      this.currentCart = this.dataShareService.getCartById(this.cartId);
    }
    this.loadCartItems();
    this.fn.UpadteCSSDUserMenuVisibility(false); // To hide main menues
    this.barcodeInput.nativeElement.focus();
  }

  loadCartItems() {
    this.loader.show();
    debugger;
    this.storageAreaService.ValidateCartForReceiveItems(1, this.cartId).subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {
        this.cartItemsList = resp.data;
        this.dataShareService.addItemsArrayToCart(this.cartId, resp.data);
      }
      else {
        this.barcodeerror = resp.message;
      }
    });
  }
  onTextChanged() {
    if (this.barcode != null && this.barcode != '') {
      if (this.barcode != this.cartId) {
        this.loader.show();
        this.storageAreaService.ValidateItemIdForDispatchItems(3, this.barcode).subscribe(resp => {
          this.loader.hide();
          if (resp.status == Status.Success) {
            var isItemExistInCart = this.dataShareService.isItemExistsInCart(this.cartId, resp.data[0].itemId);
            if (isItemExistInCart) {
              var itemRow = this.dataShareService.getCartItemById(this.cartId, resp.data[0].itemId);
              if (itemRow && itemRow.itemStatus != 0) {
                this.barcodeerror = 'This item already scanned.';
                this.barcode = '';
                return;
              }
              this.dataShareService.udpateCartItemStatus(this.cartId, resp.data[0].itemId, 1);
            }
            else {
              this.barcodeerror = 'This item is not exist in current cart.';
            }
          }
          else {
            this.barcodeerror = resp.message;
          }
          this.barcode = '';
        })

      }
      else {
        this.submit();
      }
    }
    else {
      this.barcodeerror = 'Please Scan a barcode';
    }

  }
  OnBarCodeScan() {
    if (this.barcode.length > 5) {
      this.onTextChanged();
    }
  }
  onBarCodeChange(query: string) {
    if (query.length > 5) {
      this.barCodeChanged.next(query);
    }
  }
  submit() {
    var invalidItems = this.cartItemsList.filter(a => a.itemStatus == 0);
    if (invalidItems.length > 0) {
      this.alert.ShowErrorAlert("Please validate all items.");
      return;
    }
    var data = {
      operatorId: this.fn.GetKeyValueFromStorage("OperatorBarCode"),
      receiverId: this.dataShareService.getData("ReceiverId"),
      locationId: this.fn.GetKeyValueFromStorage("SAMLocation"),
      carts: [this.currentCart],
    };
    this.loader.show();
    this.storageAreaService.SaveReceivedItems(data).subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {
        this.router.navigateByUrl("/private/sterile-storage/receive-cart-scan");
      }
      else {
        this.alert.ShowErrorAlert(resp.message);
      }
    })
  }

  loadMoreCaseCarts() {
    this.submit();
  }

  reportIncident(itemId, itemName) {
    const _combine = combineLatest(
      this.modalService.onHide
    ).subscribe(() => this.changeDetection.markForCheck());
    this.incidentTypesubscription.push(
      this.modalService.onHide.subscribe(() => {
      })
    );
    const initialState = {
      header: "Add New Incident For-" + itemName,
      incidentFor: 1,
      itemId: itemId,
      itemName: itemName
    };
    this.bsModalRefDiscard = this.modalService.show(ReceiveItemIncidentEntryModelComponent, { initialState, class: 'add_incident_modal modal-lg' });
  }
  ViewCoutnSheet(LabelCode) {
    const _combine = combineLatest(
      this.modalService.onHide
    ).subscribe(() => this.changeDetection.markForCheck());
    const initialState = {
      header: "Count Sheet Details",
      LabelCode: LabelCode
    };
    this.bsModalRefDiscard = this.modalService.show(CountSheetComponent, { initialState, class: 'add_incident_type_modal modal-lg modal-xl' });
  }
}
