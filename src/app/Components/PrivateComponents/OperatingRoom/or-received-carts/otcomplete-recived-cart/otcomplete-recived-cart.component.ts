import { SetdetailCssdComponent } from '../../../CSSD/connected-cssd/setdetail-cssd/setdetail-cssd.component';
import { Component, OnInit, ElementRef, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ORSchedulerService } from '../../../../../Services/or-scheduler.service';
import { CommonAlertService } from '../../../../../Helpers/common-alert.service';
import { Status } from '../../../../../Models/response-model';
import { HomeService } from '../../../../../Services/home.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { SingltonserviceService } from '../../../../../Services/singltonservice.service';
import { Subject } from 'rxjs';
import { CssdService } from '../../../../../Services/cssd.service';
import { debounceTime } from 'rxjs/operators';
import { StorageAreaService } from '../../../../../Services/storage-area.service';
import { BsModalService, BsModalRef } from 'ngx-bootstrap';
declare var $: any;

@Component({
  selector: 'app-otcomplete-recived-cart',
  templateUrl: './otcomplete-recived-cart.component.html',
  styleUrls: ['./otcomplete-recived-cart.component.css']
})
export class OTCompleteRecivedCartComponent implements OnInit {
  bsModalRefDiscard: BsModalRef;
  @ViewChild('barcodeInput') barcodeInput: ElementRef
  caseCartDetails: any = {}
  caseCartRequestedItems: any = [];
  barcode;
  barcodeerror: string;
  barCodeChanged: Subject<string> = new Subject<string>();
  scanType: number = 2;
  scanTitle: string = "Scan Item Id";
  currentCart: any
  quantityDiff: number = 0;
  comment: string = '';
  caseCartData: any = {};
  actionType: any = 1;
  constructor(
    private orSchedulerService: ORSchedulerService,
    private router: Router,
    private alertService: CommonAlertService,
    public homeService: HomeService,
    private loader: NgxSpinnerService,
    private fn: SingltonserviceService,
    private cssdservice: CssdService,
    private storageAreaService: StorageAreaService,
    private modalService: BsModalService,

  ) {

  }

  ngOnInit() {
    this.currentCart = JSON.parse(sessionStorage.getItem("received-cart-details"));
    if (!this.currentCart) {
      this.router.navigateByUrl("/private/or-received-carts");
    }
    this.currentCart.items = [];
    this.barcodeInput.nativeElement.focus();
    this.barCodeChanged.pipe(
      debounceTime(500),
    ).subscribe(model => {
      this.barcode = model;
      this.onTextChanged();
    });

    this.getCaseCartRequestedItems();

  }

  getCaseCartRequestedItems() {
    this.orSchedulerService.GetCaseCartRequestedItems(this.currentCart.caseId, 1).subscribe(resp => {
      if (resp.status == Status.Success) {
        this.caseCartRequestedItems = resp.data;
        this.caseCartRequestedItems.forEach(item => {
          if (item.childItems) {
            item.childItems = JSON.parse(item.childItems)
          }
          else {
            item.childItems = [];
          }
        });
      }
      else {
        this.alertService.ShowErrorAlert(resp.message);
      }
    })
  }

  onBarCodeChange(query: string) {
    if (query.length > 5) {
      this.barCodeChanged.next(query);
    }
  }

  showDetails(item) {
    var isVisible = item.showcartDetails;
    this.currentCart.items.forEach(item => item.showcartDetails = false);
    item.showcartDetails = !isVisible;
  }

  onTextChanged() {
    
    if (this.barcode != null && this.barcode != '') {
      if (this.barcode != this.currentCart.barCode) {
        this.loader.show();
        this.storageAreaService.ValidateItemIdForDispatchItems(1, this.barcode).subscribe(resp => {
          this.loader.hide();
          if (resp.status == Status.Success) {
            let verifiedItem = resp.data[0];
            var isItemExistInRequest = this.isItemExistsInRequestedItems(verifiedItem.itemId);
            if (isItemExistInRequest) {
              var itemRow = this.getRequestedItemById(verifiedItem.itemId);
              var cartItem = this.isItemExistsInCart(verifiedItem.itemId);
              if (itemRow.itemStatus != 1) {
                if (cartItem && (itemRow.itemStatus != 1 && itemRow.itemTypeId == 2)) {
                  if (itemRow.itemTypeId == 2) {
                    var cartCurrentItem = this.currentCart.items.find(m => m.itemId.includes(verifiedItem.itemId.substring(0, verifiedItem.itemId.length - 3)));
                    let isChildItemExist = this.checkChildItemAlreadyScanned(itemRow, verifiedItem.itemId);
                    let isIndividualItemScanned = this.checkIndividualItemAlreadyScannedInCart(itemRow, verifiedItem.itemId);
                    if (cartCurrentItem && !isChildItemExist && !isIndividualItemScanned) {
                      if (cartCurrentItem.quantity < cartCurrentItem.requestedQuantity) {
                        cartCurrentItem.childItems.push({ ItemId: verifiedItem.itemId, LabelCode: verifiedItem.labelCode })
                        cartCurrentItem.quantity += 1;
                        if (cartCurrentItem.quantity == cartCurrentItem.requestedQuantity) {
                          cartCurrentItem.ItemStatus = 1;
                          this.udpateRequestedItemStatus(verifiedItem.itemId, 1);
                        }
                        this.barcode = '';
                        return;
                      }
                      else {
                        this.barcodeerror = 'This item already scanned.';
                        this.barcode = '';
                        return;
                      }
                    }
                    else {
                      this.barcodeerror = 'This item already scanned.';
                      this.barcode = '';
                      return;
                    }
                  }
                  else {
                    this.barcodeerror = 'This item already scanned.';
                    this.barcode = '';
                    return;
                  }
                }

                else if (itemRow.itemTypeId == 2) {
                  //itemRow.quantity = 1;
                  let isIndividualItemScanned = this.checkIndividualItemAlreadyScannedInCart(itemRow, verifiedItem.itemId);
                  if (!isIndividualItemScanned) {
                    if(!itemRow.childItems)
                      itemRow.childItems = [];

                    itemRow.childItems.push({ ItemId: verifiedItem.itemId, LabelCode: verifiedItem.labelCode })
                    itemRow.quantity += 1;
                    if (itemRow.quantity == itemRow.requestedQuantity) {
                      itemRow.ItemStatus = 1;
                      this.udpateRequestedItemStatus(verifiedItem.itemId, 1);
                    }
                    else {
                      itemRow.ItemStatus = 2;
                      this.udpateRequestedItemStatus(verifiedItem.itemId, 2);
                    }
                  }
                  else {
                    this.barcodeerror = 'This item already scanned.';
                    this.barcode = '';
                    return;
                  }
                }
                else {
                  itemRow.ItemStatus = 1;
                  itemRow.quantity = itemRow.requestedQuantity;
                  this.udpateRequestedItemStatus(verifiedItem.itemId, 1);
                   
                }
                itemRow.labelCode = verifiedItem.labelCode;
                this.currentCart.items.push(itemRow);
              }
              else
              {
                this.barcodeerror = 'This item already scanned.';
              }
              
            }
            else {
              this.barcodeerror = 'This item is not exist in current request.';
            }
          }
          else {
            this.barcodeerror = resp.message;
          }
          this.barcode = '';
        })
      }
      else { // when user scan cart id again
        this.onSaveClick(1);
        this.barcode = '';
      }
    }
    else {
      this.barcodeerror = 'Please Scan a barcode';
    }

  }

  showSetDetails(itemId) {
    const initialState = {
      setId: itemId
    };
    this.bsModalRefDiscard = this.modalService.show(SetdetailCssdComponent, { initialState, class: 'modal-lg modal-80' });
  }
  getRequestedItemById(itemId: string) {
    return this.caseCartRequestedItems.find(m => m.itemId.includes(itemId.substring(0, itemId.length - 3))); // -3 to check main item from sub item id
  }

  udpateRequestedItemStatus(itemId, status) {
    let item = this.caseCartRequestedItems.find(m => m.itemId.includes(itemId.substring(0, itemId.length - 3)));
    item.itemStatus = status;
  }

  isItemExistsInRequestedItems(id: string): boolean {
    let isExist = false;
    let item = this.caseCartRequestedItems.find(m => m.itemId.includes(id.substring(0, id.length - 3))); // -3 to check main item from sub item id
    //let item = this.caseCartRequestedItems.find(m => m.itemId == id);
    if (item) {
      isExist = true;
    }
    return isExist;
  }

  isItemExistsInCart(id: string): boolean {
    let isExist = false;
    let item = this.currentCart.items.find(m => m.itemId.includes(id.substring(0, id.length - 3))); // -3 to check main item from sub item id
    if (item) {
      isExist = true;
    }
    return isExist;
  }

  checkChildItemAlreadyScanned(cartItem, id: string): boolean {
    let isExist = false;
    let item = cartItem.childItems.find(m => m.ItemId == id);
    if (item) {
      isExist = true;
    }
    return isExist;
  }

  checkIndividualItemAlreadyScannedInCart(cartItem, id: string): boolean {
    debugger;
    let isExist = false;
    let item = cartItem.childItems.find(m => m.ItemId == id);
    if (item) {
      isExist = true;
    }
    return isExist;
  }

  onSaveClick(saveType) { //saveType==1 =save 2= proceed without complete
    this.actionType = saveType;
    if (saveType == 2) {
      $('#proceedConfirmation').modal('show');
      return;
    }

    if (this.currentCart.items.length == 0) {
      this.alertService.ShowErrorAlert("Please add at least one item to proceed.");
      return;
    }

    let invalidQuantityItems = this.currentCart.items.filter(a => a.quantity == 0 || a.quantity > a.requestedQuantity);
    if (invalidQuantityItems.length > 0) {
      this.alertService.ShowErrorAlert("Some items has invalid quantity or greater than requested quantity.");
      return;
    }

    let requestedQuantity = this.caseCartRequestedItems.reduce((prev, curr) => prev + curr.requestedQuantity, 0);
    let quantity = this.caseCartRequestedItems.reduce((prev, curr) => prev + curr.quantity, 0);
    this.quantityDiff = requestedQuantity - quantity;
    if (this.quantityDiff > 0) {
      $('#quantityConfirmation').modal('show');
    }
    else {
      this.Save()
    }

  }

  Save() {
    this.caseCartData.CaseId = this.currentCart.caseId;
    this.caseCartData.CartId = this.currentCart.cartId;
    this.caseCartData.CartItems = this.currentCart.items;

    this.caseCartData.IsCartCompleted = this.quantityDiff > 0 ? 0 : 1;
    this.caseCartData.CartActionType = this.actionType;
    this.caseCartData.ActionType = 2;
    let formdata = new FormData();
    formdata.append("JsonData", JSON.stringify(this.caseCartData))
    this.orSchedulerService.PrepareRequestedCaseCart(formdata).subscribe(resp => {
      $('#quantityConfirmation').modal('hide');
      $('#proceedConfirmation').modal('hide');
      if (resp.status == Status.Success) {
        this.alertService.ShowSuccessAlert("Data saved successfully.");
        this.router.navigateByUrl('/private/or-received-carts')
      }
      else {
        this.alertService.ShowErrorAlert(resp.message);
      }
    });
  }
  onCancelClick() {
    this.router.navigateByUrl("/private/or-received-carts");
  }
}
