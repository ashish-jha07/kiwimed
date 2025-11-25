import { SetdetailCssdComponent } from './../../connected-cssd/setdetail-cssd/setdetail-cssd.component';
import { Component, OnInit, ElementRef, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { ORSchedulerService } from '../../../../../Services/or-scheduler.service';
import { CommonAlertService } from '../../../../../Helpers/common-alert.service';
import { Status } from '../../../../../Models/response-model';
import { HomeService } from '../../../../../Services/home.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { SingltonserviceService } from '../../../../../Services/singltonservice.service';
import { Subject, Observable } from 'rxjs';
import { CssdService } from '../../../../../Services/cssd.service';
import { debounceTime } from 'rxjs/operators';
import { StorageAreaService } from '../../../../../Services/storage-area.service';
import { BsModalService, BsModalRef } from 'ngx-bootstrap';
import { UserService } from '../../../../../Services/user.service';
import { ConfirmationDialogButtons } from '../../../../../Models/confirmation-dialog-buttons';
import { CommonConfirmationOnLeaveComponent } from '../../../common-confirmation-on-leave/common-confirmation-on-leave.component';
declare var $: any;

@Component({
  selector: 'app-case-cart-preparation',
  templateUrl: './case-cart-preparation.component.html',
  styleUrls: ['./case-cart-preparation.component.css']
})
export class CaseCartPreparationComponent implements OnInit {
  packedon: Date = new Date();
  bsModalRefDiscard: BsModalRef;
  @ViewChild('barcodeInput') barcodeInput: ElementRef
  @ViewChild('printButton') printButton: ElementRef
  caseCartDetails: any = {}
  caseCartRequestedItems: any = [];
  barcode;
  barcodeerror: string;
  barCodeChanged: Subject<string> = new Subject<string>();
  scanType: number = 1;
  scanTitle: string = "Scan Case Cart Id";
  currentCart: any
  quantityDiff: number = 0;
  comment: string = '';
  caseCartData: any = {};
  username: string;
  name: string;
  savetype: any;
  isDirty: boolean = false;
  requestStatus = 0;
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
    private userservice: UserService,
  ) {
  }

  ngOnInit() {
    let userdata = this.userservice.GetUserData();
    if (userdata != null) {
      this.name = userdata.userrecord.FirstName + " " + userdata.userrecord.LastName
    }
    debugger;
    this.caseCartDetails = JSON.parse(sessionStorage.getItem("case-cart-details"));
    if (!this.caseCartDetails) {
      this.router.navigateByUrl("/private/case-cart/case-cart-list");
    }
    else {
      if (this.caseCartDetails.cart_Status == 1 && this.caseCartDetails.cartId) {
        this.requestStatus = this.caseCartDetails.cart_Status;
        this.getCartDetailsIfRequestInProgress(this.caseCartDetails.cartId);
      }
    }
    this.barcodeInput.nativeElement.focus();
    this.barCodeChanged.pipe(
      debounceTime(500),
    ).subscribe(model => {
      this.barcode = model;
      this.onTextChanged();
    });
    this.getCaseCartRequestedItems();
  }
  //get case cart request details if request is in progress
  getCaseCartRequest() {
    this.orSchedulerService.GetCaseCartRequest(this.caseCartDetails.caseId).subscribe(resp => {
      if (resp.status == Status.Success) {
        if (resp.data.itemsJson) {
          this.currentCart.items = JSON.parse(resp.data.itemsJson).CartItems;
          this.currentCart.items.forEach(item => {
            if (item.childItems) {
              // item.childItems = JSON.parse(item.childItems)
            }
            else {
              item.childItems = [];
            }
          });
        }
      }
      else {
        this.alertService.ShowErrorAlert(resp.message);
      }
    })
  }
  getCaseCartRequestedItems() {
    this.orSchedulerService.GetCaseCartRequestedItems(this.caseCartDetails.caseId, 1).subscribe(resp => {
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
  getCartDetailsIfRequestInProgress(cartId) {
    this.cssdservice.ValidateCart(cartId, false).subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {
        //if (resp.data.cartStatus == 0) {
        this.currentCart = resp.data;
        this.currentCart.items = [];
        this.scanTitle = "Scan Item Id";
        this.scanType = 2;
        if (this.requestStatus == 1) {
          this.getCaseCartRequest();
        }
        //}
        //else {
        //  this.barcodeerror = "This cart is not free.";
        //}
      }
      else {
        //this.barcodeerror = resp.message;
      }
      this.barcode = '';
    })
  }
  onTextChanged() {
    if (this.barcode != null && this.barcode != '') {
      if (this.scanType == 1) {
        this.loader.show();
        this.cssdservice.ValidateCart(this.barcode, false).subscribe(resp => {
          this.loader.hide();
          if (resp.status == Status.Success) {
            if (resp.data.cartStatus == 0) {
              this.isDirty = true;
              this.currentCart = resp.data;
              this.currentCart.items = [];
              this.scanTitle = "Scan Item Id";
              this.scanType = 2;
            }
            else {
              this.barcodeerror = "This cart is not free.";
              this.alertService.ShowErrorAlert(this.barcodeerror);
            }
          }
          else {
            this.barcodeerror = resp.message;
            this.alertService.ShowErrorAlert(this.barcodeerror);

          }
          this.barcode = '';
        })
      }
      else {
        if (this.barcode != this.currentCart.barCode) {
          this.loader.show();
          this.storageAreaService.ValidateItemIdForDispatchItems(1, this.barcode).subscribe(resp => {
            this.loader.hide();
            if (resp.status == Status.Success) {
              this.isDirty = true;
              let verifiedItem = resp.data[0];
              debugger;
              var isItemExistInRequest = this.isItemExistsInRequestedItems(verifiedItem.parentItemId);
              if (isItemExistInRequest) {
                var itemRow = this.getRequestedItemById(verifiedItem.parentItemId);
                var cartItem = this.isItemExistsInCart(verifiedItem.parentItemId);
                if (cartItem) {
                  if (itemRow.itemTypeId == 2) {
                    var cartCurrentItem = this.currentCart.items.find(m => m.itemId == verifiedItem.parentItemId);
                    let isChildItemExist = this.checkChildItemAlreadyScanned(itemRow, verifiedItem.itemId);
                    if (cartCurrentItem && !isChildItemExist) {
                      if (cartCurrentItem.quantity < cartCurrentItem.requestedQuantity) {
                        cartCurrentItem.childItems.push({ ItemId: verifiedItem.itemId, LabelCode: verifiedItem.labelCode })
                        cartCurrentItem.quantity += 1;

                        if (cartCurrentItem.quantity == cartCurrentItem.requestedQuantity) {
                          cartCurrentItem.ItemStatus = 1;
                          this.udpateRequestedItemStatus(verifiedItem.parentItemId, 1);
                        }
                        this.barcode = '';
                        return;
                      }
                      else {
                        this.barcodeerror = 'This item already scanned.';
                        this.alertService.ShowErrorAlert(this.barcodeerror);

                        this.barcode = '';
                        return;
                      }
                    }
                    else {
                      this.barcodeerror = 'This item already scanned.';
                      this.alertService.ShowErrorAlert(this.barcodeerror);

                      this.barcode = '';
                      return;
                    }
                  }
                  else {
                    this.barcodeerror = 'This item already scanned.';
                    this.alertService.ShowErrorAlert(this.barcodeerror);

                    this.barcode = '';
                    return;
                  }
                }
                else if (itemRow.itemTypeId == 2) {
                  itemRow.quantity = 1;
                  itemRow.childItems = [];
                  itemRow.childItems.push({ ItemId: verifiedItem.itemId, LabelCode: verifiedItem.labelCode })
                  let itemStatus = itemRow.requestedQuantity == 1 ? 1 : 2;
                  itemRow.ItemStatus = itemStatus;
                  this.udpateRequestedItemStatus(verifiedItem.parentItemId, itemStatus);
                }
                else {
                  itemRow.ItemStatus = 1;
                  itemRow.quantity = itemRow.requestedQuantity;
                  this.udpateRequestedItemStatus(verifiedItem.parentItemId, 1);
                }
                itemRow.labelCode = verifiedItem.labelCode;
                this.currentCart.items.push(itemRow);
              }
              else {
                this.barcodeerror = 'This item is not exist in current load.';
                this.alertService.ShowErrorAlert(this.barcodeerror);

              }
            }
            else {
              this.barcodeerror = resp.message;
              this.alertService.ShowErrorAlert(this.barcodeerror);

            }
            this.barcode = '';
          })
        }
        else { // when user scan cart id again
          this.onSaveClick(1);
          this.barcode = '';
        }
      }
    }
    else {
      this.barcodeerror = 'Please Scan a barcode';
      this.alertService.ShowErrorAlert(this.barcodeerror);

    }
  }
  showSetDetails(itemId) {
    const initialState = {
      setId: itemId
    };
    this.bsModalRefDiscard = this.modalService.show(SetdetailCssdComponent, { initialState, class: 'modal-lg modal-80' });
  }
  getRequestedItemById(itemId: string) {
    return this.caseCartRequestedItems.find(m => m.itemId == itemId); // -3 to check main item from sub item id
  }
  udpateRequestedItemStatus(itemId, status) {
    let item = this.caseCartRequestedItems.find(m => m.itemId == itemId);
    item.itemStatus = status;
  }
  isItemExistsInRequestedItems(id: string): boolean {
    let isExist = false;
    let item = this.caseCartRequestedItems.find(m => m.itemId == id);
    if (item) {
      isExist = true;
    }
    return isExist;
  }
  isItemExistsInCart(id: string): boolean {
    let isExist = false;
    let item = this.currentCart.items.find(m => m.itemId == id); // -3 to check main item from sub item id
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
  onSaveClick(saveType) { //saveType==1 =save 2= print,3=partially save
    this.savetype = saveType
    if (this.currentCart.items.length == 0) {
      if (saveType != 3) {
        this.alertService.ShowErrorAlert("Please add at least one item in cart.");
      }
      return;
    }
    let invalidQuantityItems = this.currentCart.items.filter(a => a.quantity == 0 || a.quantity > a.requestedQuantity);
    if (invalidQuantityItems.length > 0) {
      if (saveType != 3) {
        this.alertService.ShowErrorAlert("Some items has invalid quantity or greater than requested quantity.");
      }
      return;
    }
    let requestedQuantity = this.caseCartRequestedItems.reduce((prev, curr) => prev + curr.requestedQuantity, 0);
    let quantity = this.currentCart.items.reduce((prev, curr) => prev + curr.quantity, 0);
    this.quantityDiff = requestedQuantity - quantity;
    if (this.quantityDiff > 0 && saveType != 3) {
      $('#quantityConfirmation').modal('show');
    }
    else {
      this.Save(saveType)
    }
  }

  Save(saveType) {
    this.caseCartData.CaseId = this.caseCartDetails.caseId;
    this.caseCartData.CartId = this.currentCart.barCode;
    this.caseCartData.CartItems = this.currentCart.items;
    this.caseCartData.CSSDComment = this.comment;
    this.caseCartData.ActionType = saveType != 3 ? 1 : 3;
    this.caseCartData.IsCartCompleted = this.quantityDiff > 0 ? 0 : 1;
    let formdata = new FormData();
    formdata.append("JsonData", JSON.stringify(this.caseCartData))
    this.orSchedulerService.PrepareRequestedCaseCart(formdata).subscribe(resp => {
      $('#quantityConfirmation').modal('hide');
      if (resp.status == Status.Success) {
        if (saveType != 3) {
          this.homeService.updateNotification();
          if (this.savetype == 2) {
            this.printButton.nativeElement.click();
          }
          this.isDirty = false;
          this.alertService.ShowSuccessAlert(resp.message);
          this.router.navigateByUrl('/private/case-cart/case-cart-list')
        }
      }
      else {
        this.alertService.ShowErrorAlert(resp.message);
      }
    });
  }
  onCancelClick() {
    //this.orSchedulerService.UpdateCaseCartRequestStatus(this.caseCartDetails.caseId, 0).subscribe(resp => {
    //  if (resp.status == Status.Success) {
    //  }
    //})
    this.router.navigateByUrl("/private/case-cart/case-cart-list");
  }

  onQuantityChange(item) {
    if (item.quantity > item.requestedQuantity) {
      item.quantity = item.requestedQuantity;
      this.alertService.ShowErrorAlert("Quantity can not grater then requested quantity");
    }
    this.udpateRequestedItemStatus(item.parentItemId, item.quantity == item.requestedQuantity ? 1 : 2);
    let cartItem = this.currentCart.items.find(m => m.itemId == item.parentItemId);
    if (cartItem) {
      cartItem.ItemStatus = item.quantity == item.requestedQuantity ? 1 : 2;
    }
  }

  //canDeactivate(): Observable<boolean> | boolean {
  //  if (this.isDirty) {
  //    let response = this.alertService.PageLeaveConfirmation();
  //    if (response) {
  //      this.onSaveClick(3);
  //    }
  //    return response;
  //  }
  //  return true;
  //}

  canDeactivate(): Observable<boolean> | boolean {
    if (this.isDirty) {
      const subject = new Subject<boolean>();
      const modal = this.modalService.show(CommonConfirmationOnLeaveComponent, { 'class': 'modal-dialog-primary' });
      modal.content.subject = subject;
      modal.content.addSaveButton();
      modal.content.onActionClick.subscribe((response) => {
        if (response == 1) {
          this.onSaveClick(3);
        }
      });
      return subject.asObservable();
    }
    return true;
  }
}
  
