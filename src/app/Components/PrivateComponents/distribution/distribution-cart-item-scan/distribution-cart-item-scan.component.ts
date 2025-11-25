import { Component, OnInit, ViewChild, ElementRef, ChangeDetectorRef } from '@angular/core';
import { CssdService } from '../../../../Services/cssd.service';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';
import { StorageAreaService } from '../../../../Services/storage-area.service';
import { Router, ActivatedRoute } from '@angular/router';
import { Status } from '../../../../Models/response-model';
import { HomeService } from '../../../../Services/home.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { DistributionDataShareService } from '../../../../Helpers/distribution-data-share.service';
import { OperationRoomService } from '../../../../Services/OperationRoom.service';
import { combineLatest, Subscription } from 'rxjs';
import { BsModalService, BsModalRef } from 'ngx-bootstrap';
import { CountSheetComponent } from '../CountSheet/CountSheet.component';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { Subject } from 'rxjs';
@Component({
  selector: 'app-distribution-cart-item-scan',
  templateUrl: './distribution-cart-item-scan.component.html',
  styleUrls: ['./distribution-cart-item-scan.component.css']
})
export class DistributionCartItemScanComponent implements OnInit {
  @ViewChild('barcodeInput') barcodeInput: ElementRef
  cartId: string;
  barcode;
  configdata;
  barcodeerror: string;
  cartItemsList: any[] = [];
  currentCart: any;
  isCart: boolean;
  bsModalRefDiscard: BsModalRef;
  barCodeChanged: Subject<string> = new Subject<string>();
  CountSheetData: any[] = [];
  
  constructor(private cssdservice: CssdService,
    private changeDetection: ChangeDetectorRef,
    private storageAreaService: StorageAreaService,
    private alertservice: CommonAlertService,
    private homeService: HomeService,
    private loader: NgxSpinnerService,
    private fn: SingltonserviceService,
    private router: Router,
    private activeRoute: ActivatedRoute,
    private dataShareService: DistributionDataShareService,
    private operationService: OperationRoomService,
    private modalService: BsModalService,
  ) {
    this.barCodeChanged.pipe(
      debounceTime(500), // wait .5 sec after the last event before emitting last event
      //distinctUntilChanged(), // only emit if value is different from previous value
    ).subscribe(model => {
      this.barcode = model;
      this.onTextChanged();
    }); }

  ngOnInit() {
    debugger;
    const routeparams = this.activeRoute.snapshot.params;
    this.cartId = routeparams.cartId;
    if (this.cartId) {
      this.currentCart = this.dataShareService.getCartById(this.cartId);
      this.cartItemsList = this.dataShareService.getCartItems(this.cartId);
    }
    this.fn.UpadteCSSDUserMenuVisibility(false); // To hide main menues
    this.isCart = this.dataShareService.getData('distribution-is-cart-scanned');
    this.barcodeInput.nativeElement.focus();

  }
  onTextChanged() {
    debugger;
    if (this.barcode != null && this.barcode != '') {
      if (this.barcode != this.cartId) {
        this.loader.show();
        this.storageAreaService.ValidateItemIdForDispatchItems(2, this.barcode).subscribe(resp => {
          debugger;
          this.loader.hide();
          if (resp.status == Status.Success) {
            if (!this.dataShareService.isItemExists(resp.data[0].itemId)) { // check aleady exist item in cart
              if (resp.data[0].typeId != 4 && resp.data[0].typeId != 5) { //typeId=4 for Cart
                this.dataShareService.addItemToCart(this.cartId, resp.data[0]);
                this.barcode = "";
                this.cartItemsList = this.dataShareService.getCartItems(this.cartId);
              }
              else {
                this.barcodeerror = "Invalid Search Text.";
                this.barcode = "";
              }
            }
            else {
              this.barcodeerror = "This item already scanned in current distribution.";
              this.barcode = "";
            }
          }
          else {
            this.barcodeerror = resp.message;
          }
        });
      }
      else { // when user scan cart id again
        if (this.dataShareService.getCartItems(this.cartId).length > 0) {
          var isLoadMoreCarts = this.dataShareService.getData("isLoadMoreCarts");
          if (isLoadMoreCarts) { // check that user come again from details screen 
            this.router.navigateByUrl("/private/distribution-cart-item-details"); // redirect on details screen
           
          }
          else {

            this.router.navigateByUrl("/private/distribution-cart-scan");
          }
        }
        else {
          this.barcodeerror = `Please add any item to this ${this.isCart == true ? 'cart' : 'truck'}.`;
          this.barcode = "";
        }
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
  ViewCoutnSheet(LabelCode) {
   
      const _combine = combineLatest(
        this.modalService.onHide

      ).subscribe(() => this.changeDetection.markForCheck());


      const initialState = {
        // id: this.damagedEditData.id,
        header: "Count Sheet Details",
        LabelCode: LabelCode
      };
    this.bsModalRefDiscard = this.modalService.show(CountSheetComponent, { initialState, class: 'add_incident_type_modal modal-xl' });
    
  }

}
