import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { Status } from '../../../../Models/response-model';
import { BsModalRef } from 'ngx-bootstrap';
import { NgxSpinnerService } from 'ngx-spinner';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';
import { debug } from 'util';
import { StorageAreaService } from '../../../../Services/storage-area.service';
import { DataShareService } from '../../../../Helpers/data-share.service';
import { DistributionDataShareService } from '../../../../Helpers/distribution-data-share.service';

@Component({
  selector: 'app-distribution-type-entry-model',
  templateUrl: './distribution-item-scan-entry-model.component.html',
  styleUrls: ['./distribution-item-scan-entry-model.component.css']
})
export class DistributionItemScanEntryModelComponent implements OnInit {
  @ViewChild('barcodeInput') barcodeInput: ElementRef
  header: string;
  cartId: string;
  action: number = 1; // 1- Add new item, 2 delete item
  actionButtonText: string;
  barcode;
  barcodeerror: string;

  constructor(
    private storageAreaService: StorageAreaService,
    private bsmodal: BsModalRef,
    private loader: NgxSpinnerService,
    private fn: SingltonserviceService,
    private dataShareService: DistributionDataShareService) {

  }

  ngOnInit() {
    this.barcodeInput.nativeElement.focus();
    this.actionButtonText = this.action == 1 ? "Add Item" : "Remove Item";
  }

  onTextChanged() {

    if (this.barcode != null && this.barcode != '') {
        this.loader.show();
        this.storageAreaService.ValidateItemIdForDispatchItems(1,this.barcode).subscribe(resp => {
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
                  this.barcode = '';
                }
              }
              else {
                this.barcodeerror = "This Item already exist in current cart.";
                this.barcode = '';
              }
            }
            else { // in remove item case
              if (this.dataShareService.isItemExistsInCart(this.cartId, resp.data[0].itemId)) {
                this.dataShareService.removeItemFromCart(this.cartId, resp.data[0].itemId);
                this.bsmodal.hide(); // hide popup on new item add
              }
              else {
                this.barcodeerror = "Scaned item not exist in cart.";
                this.barcode = '';
              }
            }
          }
          else {
            this.barcodeerror = resp.message;
          }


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

  Cancel() {
    this.bsmodal.hide();
  }
}
