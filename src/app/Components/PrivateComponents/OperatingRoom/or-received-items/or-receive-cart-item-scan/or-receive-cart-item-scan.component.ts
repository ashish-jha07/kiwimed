import { Component, OnInit, ViewChild, ElementRef, ChangeDetectorRef } from '@angular/core';
import { CssdService } from '../../../../../Services/cssd.service';
import { CommonAlertService } from '../../../../../Helpers/common-alert.service';
import { SingltonserviceService } from '../../../../../Services/singltonservice.service';
import { StorageAreaService } from '../../../../../Services/storage-area.service';
import { Router, ActivatedRoute } from '@angular/router';
import { Status } from '../../../../../Models/response-model';
import { HomeService } from '../../../../../Services/home.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { ORreceiveItemDataService } from '../../../../../Helpers/or-receive-item-data.service';
import { combineLatest, Subscription, Subject } from 'rxjs';
import { BsModalService, BsModalRef } from 'ngx-bootstrap';
import { ORReceiveItemIncidentEntryModelComponent } from '../or-receive-item-incident-entry-model/or-receive-item-incident-entry-model.component';
import { CountSheetComponent } from '../../../distribution/CountSheet/CountSheet.component';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { ValidateSetItemsComponent } from '../../validate-set-items/validate-set-items.component';
import { ValidateSetItemDataShareService } from '../../../../../Helpers/validate-set-items-data-share.service';


declare var $: any

@Component({
  selector: 'app-or-receive-cart-item-scan',
  templateUrl: './or-receive-cart-item-scan.component.html',
  styleUrls: ['./or-receive-cart-item-scan.component.css']
})
export class ORReceiveCartItemScanComponent implements OnInit {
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
  ItemBarcode;
  itemWeight;
  ItemNameforWeight;
  ItemSpecificationForWeight;
  ItemWeightInput;
  isdirty: boolean = false;
  scanTitle: any = "Scan Item Id";
  isPreCountEnabled: boolean = true;
  constructor(
    private cssdservice: CssdService,
    private storageAreaService: StorageAreaService,
    private alertservice: CommonAlertService,
    private homeService: HomeService,
    private loader: NgxSpinnerService,
    private fn: SingltonserviceService,
    private router: Router,
    private activeRoute: ActivatedRoute,
    private dataShareService: ORreceiveItemDataService,
    private alert: CommonAlertService,
    private changeDetection: ChangeDetectorRef,
    private modalService: BsModalService,
    private validateSetDataService:ValidateSetItemDataShareService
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
      //distinctUntilChanged(), // only emit if value is different from previous value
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
    this.storageAreaService.ValidateCartForReceiveItems(1, this.cartId).subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {
        this.cartItemsList = resp.data;
        this.dataShareService.addItemsArrayToCart(this.cartId, resp.data);
      }
      else {
        this.alertservice.ShowErrorAlert(resp.message);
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
                this.alertservice.ShowWarningAlert("This item already scanned.");
                this.barcode = '';
                return;
              }
              else {
                this.dataShareService.udpateCartItemStatus(this.cartId, resp.data[0].itemId, 1)
                // OPEN PAGE TO VALIDATE SET ITEMS
                if (resp.data[0].typeId == 3 && this.isPreCountEnabled) {
                  this.validateSetDataService.addSet(resp.data[0])
                  this.openValidateSetItemsDialog(resp.data[0]);
                }
                //
                this.scanTitle = `Scan Item Id / Case Cart Id <i class="f-12">(To submit data)</i>`;
              }
            }
            else {
              //this.barcodeerror = 'This item is not exist in current cart.';
              this.alertservice.ShowErrorAlert("This item is not exist in current cart.");
            }
          }
          else {
            this.alertservice.ShowErrorAlert(resp.message);
          }
          this.barcode = '';
        })
      }
      else {
        this.submit();
      }
    }
    else {
      this.alertservice.ShowErrorAlert('Please Scan a barcode');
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
      }
    })
  }
  validateItems(id) {
    let currItem = this.validateSetDataService.getSetById(id);
    if (currItem) {
      this.openValidateSetItemsDialog(currItem);
    }
  }
  validateWeight(item) {
    this.ItemWeightInput = '';
    this.itemWeight = item.itemWeight;
    this.ItemBarcode = item.itemId;
    this.ItemNameforWeight = item.itemName;
    this.ItemSpecificationForWeight = item.specification;
    $("#ValidateWeight").modal('show');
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
    this.isdirty = true;
    var invalidItems = this.cartItemsList.filter(a => a.itemStatus == 0);
    if (invalidItems.length > 0) {
      this.alert.ShowErrorAlert("Please validate all items.");
      return;
    }
    var validItems = this.cartItemsList;
    this.currentCart.items = validItems;
    var data = {
      operatorId: sessionStorage.getItem("UserID"),
      receiverId: this.dataShareService.getData("ReceiverId"),
      locationId: sessionStorage.getItem("OTLocationId"),
      carts: [this.currentCart],
      setItemsData: JSON.stringify(this.validateSetDataService.getAllSetAndRemoveImageContent())
    };

    // save data
    this.loader.show();
    this.storageAreaService.SaveOTReceivedItems(data).subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {
        //this.alert.ShowSuccessAlert(resp.message);
        this.validateSetDataService.removeAllSets();
        this.dataShareService.removeAllCarts();
        this.dataShareService.removeAllData();
        this.router.navigateByUrl("/private/OT-receive-cart-scan");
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

    //this.incidentTypesubscription.push(
    //  this.modalService.onHide.subscribe((isIncidentCreated:boolean) => {
    //    if (isIncidentCreated) {
    //      this.dataShareService.udpateCartItemStatus(this.cartId, itemId, 2); 
    //    }
    //  })
    //);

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
    this.bsModalRefDiscard = this.modalService.show(ORReceiveItemIncidentEntryModelComponent, { initialState, class: 'add_incident_modal modal-lg' });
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

  ItemWeightTextChanged() {
    if (this.ItemWeightInput >= this.itemWeight && this.ItemWeightInput <= (this.itemWeight + 200)) {
      this.dataShareService.udpateCartItemStatus(this.cartId, this.ItemBarcode, 1);
    }
    else {
      // const removeAt: number = this.cartItemsList.findIndex(item => item.barcode == this.ItemBarcode);
      this.dataShareService.udpateCartItemStatus(this.cartId, this.ItemBarcode, 2);
    }
    $("#ValidateWeight").modal('hide');
    this.ItemWeightInput = '';
  }

  Close() {
    $("#ValidateWeight").modal('hide');
  }

  canDeactivate(): Observable<boolean> | boolean {
    if (!this.isdirty) {
      return this.alertservice.PageLeaveConfirmation();
    }
    return true;
  }

  onScanButtonScan(buttonBarCode) {
    if (buttonBarCode) {
      //if (buttonBarCode == ActionButtons.Yes) {
      //  //this.SaveSetData(1);
      //}
    }
  }
}
