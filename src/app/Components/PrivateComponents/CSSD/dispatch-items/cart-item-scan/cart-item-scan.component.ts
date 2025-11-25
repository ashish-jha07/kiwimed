import { Component, OnInit, ViewChild, ElementRef, ChangeDetectorRef } from '@angular/core';
import { CssdService } from '../../../../../Services/cssd.service';
import { CommonAlertService } from '../../../../../Helpers/common-alert.service';
import { SingltonserviceService } from '../../../../../Services/singltonservice.service';
import { StorageAreaService } from '../../../../../Services/storage-area.service';
import { Router, ActivatedRoute } from '@angular/router';
import { Status } from '../../../../../Models/response-model';
import { HomeService } from '../../../../../Services/home.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { DataShareService } from '../../../../../Helpers/data-share.service';
import { combineLatest, Subscription, Subject } from 'rxjs';
import { BsModalService, BsModalRef } from 'ngx-bootstrap';
import { CountSheetComponent } from '../../../distribution/CountSheet/CountSheet.component';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

@Component({
  selector: 'app-cart-item-scan',
  templateUrl: './cart-item-scan.component.html',
  styleUrls: ['./cart-item-scan.component.css']
})
export class CartItemScanComponent implements OnInit {
  @ViewChild('barcodeInput') barcodeInput: ElementRef
  cartId: string;
  barcode;
  configdata;
  barcodeerror: string;
  cartItemsList: any[] = [];
  currentCart: any;
  incidentTypesubscription: Subscription[] = [];
  bsModalRefDiscard: BsModalRef;
  barCodeChanged: Subject<string> = new Subject<string>();

  constructor(
    private cssdservice: CssdService,
    private storageAreaService: StorageAreaService,
    private alertservice: CommonAlertService,
    private homeService: HomeService,
    private loader: NgxSpinnerService,
    private fn: SingltonserviceService,
    private router: Router,
    private activeRoute: ActivatedRoute,
    private dataShareService: DataShareService,
    private changeDetection: ChangeDetectorRef,
    private modalService: BsModalService,
  ) { }

  ngOnInit() {
    const routeparams = this.activeRoute.snapshot.params;
    this.cartId = routeparams.cartId;
    if (this.cartId) {
      this.currentCart = this.dataShareService.getCartById(this.cartId);
      this.cartItemsList = this.dataShareService.getCartItems(this.cartId);
    }
    this.fn.UpadteCSSDUserMenuVisibility(false); // To hide main menues
    this.barcodeInput.nativeElement.focus();
    this.barCodeChanged.pipe(
      debounceTime(500), // wait .5 sec after the last event before emitting last event
      //distinctUntilChanged(), // only emit if value is different from previous value
    ).subscribe(model => {
      this.barcode = model;
      this.onTextChanged();
    });
  }
  onTextChanged() {
    if (this.barcode != null && this.barcode != '') {
      if (this.barcode != this.cartId) {
        this.loader.show();
        this.storageAreaService.ValidateItemIdForDispatchItems(1, this.barcode).subscribe(resp => {
          this.loader.hide();
          if (resp.status == Status.Success) {
            if (!this.dataShareService.isItemExists(resp.data[0].itemId)) { // check aleady exist item in cart
              if (resp.data[0].typeId != 4) { //typeId=4 for Cart
                let itemStatus = resp.data[0].itemStatus;
                if (itemStatus == 14) {
                  this.dataShareService.addItemToCart(this.cartId, resp.data[0]);
                  this.cartItemsList = this.dataShareService.getCartItems(this.cartId);
                }
                else {
                  //this.barcodeerror = "Item not successfully sterilized or not in storage area.";
                  this.alertservice.ShowWarningAlert("Item not successfully sterilized or not in storage area.");
                }
              }
              else {
                //this.barcodeerror = "Invalid Search Text.";
                this.alertservice.ShowWarningAlert("Invalid Search Text.");
              }

            }
            else {
              //this.barcodeerror = "This item already scanned in current dispatch.";
              this.alertservice.ShowWarningAlert("This item already scanned in current dispatch.");
            }
          }
          else {
            //this.barcodeerror = resp.message;
            this.alertservice.ShowWarningAlert(resp.message);
          }
          this.barcode = "";
        });
      }
      else { // when user scan cart id again
        if (this.dataShareService.getCartItems(this.cartId).length > 0) {
          var isLoadMoreCarts = this.dataShareService.getData("isLoadMoreCarts");
          if (isLoadMoreCarts) { // check that user come again from details screen 
            this.router.navigateByUrl("/private/sterile-storage/dispatch-item-details"); // redirect on details screen
          }
          else {
            this.router.navigateByUrl("/private/sterile-storage/cart-scan");
          }
        }
        else {
          //this.barcodeerror = "Please add at least one item to proceed this cart.";
          this.alertservice.ShowWarningAlert("Please add at least one item to proceed this cart.");
          this.barcode = "";
        }
      }
    }
    else {
      //this.barcodeerror = 'Please Scan a barcode';
      this.alertservice.ShowWarningAlert('Please Scan a barcode');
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
