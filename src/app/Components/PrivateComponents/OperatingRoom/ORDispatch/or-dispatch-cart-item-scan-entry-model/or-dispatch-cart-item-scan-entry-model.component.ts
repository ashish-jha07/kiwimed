import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { Status } from '../../../../../Models/response-model';
import { BsModalRef } from 'ngx-bootstrap';
import { NgxSpinnerService } from 'ngx-spinner';
import { SingltonserviceService } from '../../../../../Services/singltonservice.service';
import { debug } from 'util';
import { StorageAreaService } from '../../../../../Services/storage-area.service';
import { ORDispatchDataShareService } from '../../../../../Helpers/ORDispatch-data-share.service';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

@Component({
  selector: 'app-OR-Dispatch-incident-type-entry-model',
  templateUrl: './or-dispatch-cart-item-scan-entry-model.component.html',
  styleUrls: ['./or-dispatch-cart-item-scan-entry-model.component.css']
})
export class ORDispatchCartItemScanEntryModelComponent implements OnInit {
  @ViewChild('barcodeInput') barcodeInput: ElementRef
  header: string;
  cartId: string;
  action: number = 1; // 1- Add new item, 2 delete item
  actionButtonText: string;
  barcode;
  barcodeerror: string;
  barCodeChanged: Subject<string> = new Subject<string>();

  constructor(
    private storageAreaService: StorageAreaService,
    private bsmodal: BsModalRef,
    private loader: NgxSpinnerService,
    private fn: SingltonserviceService,
    private dataShareService: ORDispatchDataShareService) {
    this.barCodeChanged.pipe(
      debounceTime(500), // wait .5 sec after the last event before emitting last event
      //distinctUntilChanged(), // only emit if value is different from previous value
    ).subscribe(model => {
      this.barcode = model;
      this.onTextChanged();
    });
  }

  ngOnInit() {
    this.barcodeInput.nativeElement.focus();
    this.actionButtonText = this.action == 1 ? "Add Item" : "Remove Item";
  }

  onTextChanged() {

    if (this.barcode != null && this.barcode != '') {
        this.loader.show();
        this.storageAreaService.ValidateItemIdForDispatchItems(4,this.barcode).subscribe(resp => {
          this.loader.hide();
          if (resp.status == Status.Success) {
            if (this.action == 1) { // in add item case
              if (!this.dataShareService.isItemExists(resp.data[0].itemId)) {
                var itemRow = resp.data[0]
                if (itemRow.typeId != 4) {
                  this.dataShareService.addItemToCart(this.cartId, itemRow);
                  this.bsmodal.hide(); // hide popup on new item add
                }
                else {
                  this.barcodeerror = "Invalid Search Text";
                }
              }
              else {
                this.barcodeerror = "This item already exist in current dispatch.";
              }
            }
            else { // in remove item case
              if (this.dataShareService.isItemExistsInCart(this.cartId, resp.data[0].itemId)) {
                this.dataShareService.removeItemFromCart(this.cartId, resp.data[0].itemId);
                this.bsmodal.hide(); // hide popup on new item add
              }
              else {
                this.barcodeerror = "Scaned item not exist in cart.";
              }
            }
          }
          else {
            this.barcodeerror = resp.message;
          }
          this.barcode = '';

        });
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

  Cancel() {
    this.bsmodal.hide();
  }
}
