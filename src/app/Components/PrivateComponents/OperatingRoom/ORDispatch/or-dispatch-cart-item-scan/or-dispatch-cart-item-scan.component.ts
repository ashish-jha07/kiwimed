import { Component, OnInit, ViewChild, ElementRef, ChangeDetectorRef } from '@angular/core';
import { CssdService } from '../../../../../Services/cssd.service';
import { CommonAlertService } from '../../../../../Helpers/common-alert.service';
import { SingltonserviceService } from '../../../../../Services/singltonservice.service';
import { StorageAreaService } from '../../../../../Services/storage-area.service';
import { Router, ActivatedRoute } from '@angular/router';
import { Status } from '../../../../../Models/response-model';
import { HomeService } from '../../../../../Services/home.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { ORDispatchDataShareService } from '../../../../../Helpers/ORDispatch-data-share.service';
import { combineLatest, Subscription, Subject } from 'rxjs';
import { BsModalService, BsModalRef } from 'ngx-bootstrap';
import { CountSheetComponent } from '../../../distribution/CountSheet/CountSheet.component';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { ValidateSetItemsComponent } from '../../validate-set-items/validate-set-items.component';
import { ValidateSetItemDataShareService } from '../../../../../Helpers/validate-set-items-data-share.service';

@Component({
  selector: 'app-or-dispatch-item-scan',
  templateUrl: './or-dispatch-cart-item-scan.component.html',
  styleUrls: ['./or-dispatch-cart-item-scan.component.css']
})
export class ORDispatchCartItemScanComponent implements OnInit {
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
  isPreCountEnabled: boolean = true;

  constructor(private cssdservice: CssdService,
    private storageAreaService: StorageAreaService,
    private alertservice: CommonAlertService,
    private homeService: HomeService,
    private loader: NgxSpinnerService,
    private fn: SingltonserviceService,
    private router: Router,
    private activeRoute: ActivatedRoute,
    private dataShareService: ORDispatchDataShareService,
    private changeDetection: ChangeDetectorRef,
    private modalService: BsModalService,
    private validateSetDataService: ValidateSetItemDataShareService
  ) { }

  ngOnInit() {
    const routeparams = this.activeRoute.snapshot.params;
    this.cartId = routeparams.cartId;
    if (this.cartId) {
      this.currentCart = this.dataShareService.getCartById(this.cartId);
      if (this.currentCart) {
        this.cartItemsList = this.dataShareService.getCartItems(this.cartId);
        this.validateSetDataService.removeAllSets();
        this.validateSetDataService.setAllSets(this.currentCart.cartSetItemsDetail);
      }
      else {
        this.router.navigateByUrl("/private/OT-cart-scan");
      }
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
        this.storageAreaService.ValidateItemIdForDispatchItems(4, this.barcode).subscribe(resp => {
          this.loader.hide();
          if (resp.status == Status.Success) {
            if (!this.dataShareService.isItemExists(resp.data[0].itemId)) { // check aleady exist item in cart
              if (resp.data[0].typeId != 4) { //typeId=4 for Cart
                if (resp.data[0].itemStatus == 17) {
                  this.dataShareService.addItemToCart(this.cartId, resp.data[0]);
                  this.cartItemsList = this.dataShareService.getCartItems(this.cartId);
                  // OPEN PAGE TO VALIDATE SET ITEMS
                  if (resp.data[0].typeId == 3 && this.isPreCountEnabled) {
                    this.validateSetDataService.addSet(resp.data[0])
                    this.openValidateSetItemsDialog(resp.data[0]);
                  }
                }
                else {
                  this.alertservice.ShowWarningAlert("Item not associated, only associated items can dispatched in cart.");
                }
              }
              else {
                this.alertservice.ShowWarningAlert("Invalid Search Text.");
              }

            }
            else {
              this.alertservice.ShowWarningAlert("This item already scanned in current dispatch.");
            }
          }
          else {
            this.alertservice.ShowWarningAlert(resp.message);
          }
          this.barcode = "";
        });
      }
      else { // when user scan cart id again
        if (this.dataShareService.getCartItems(this.cartId).length > 0) {
          var isLoadMoreCarts = this.dataShareService.getData("isLoadMoreCarts");
          if (isLoadMoreCarts) { // check that user come again from details screen 
            this.router.navigateByUrl("/private/OT-dispatch-item-details"); // redirect on details screen
          }
          else {
            this.router.navigateByUrl("/private/OT-cart-scan");
          }
        }
        else {
          this.alertservice.ShowWarningAlert("Please add any item to this cart.");
          this.barcode = "";
        }
      }
    }
    else {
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

  openValidateSetItemsDialog(setDetails) {
    const initialState = {
      // id: this.damagedEditData.id,
      header: "Validate Set Items",
      currentItem: setDetails,
    };
    this.bsModalRefDiscard = this.modalService.show(ValidateSetItemsComponent, { initialState, class: 'modal-lg modal-xl', backdrop: 'static', keyboard: false });
    this.bsModalRefDiscard.content.onClose.subscribe(result => {
      console.log('results', result);
      if (result) {
        var currentSet = this.validateSetDataService.findSet(result.id);
        currentSet = result;
        this.dataShareService.updateCartSetItemValidateStatus(this.cartId, result.itemId, 1);
        this.currentCart.cartSetItemsDetail = this.validateSetDataService.getAllSetAndRemoveImageContent();
      }
    })
  }
  validateItems(id) {
    let currItem = this.validateSetDataService.getSetById(id);
    if (currItem) {
      this.openValidateSetItemsDialog(currItem);
    }
  }

  ViewCoutnSheet(LabelCode) {

    const _combine = combineLatest(
      this.modalService.onHide

    ).subscribe(() => this.changeDetection.markForCheck());


    const initialState = {
      // id: this.damagedEditData.id,
      header: "Count Sheet Details",
      LabelCode: LabelCode
    };
    this.bsModalRefDiscard = this.modalService.show(CountSheetComponent, { initialState, class: 'add_incident_type_modal modal-lg modal-xl' });

  }

  ngOnDestroy() {
    this.validateSetDataService.removeAllSets();
  }
}
