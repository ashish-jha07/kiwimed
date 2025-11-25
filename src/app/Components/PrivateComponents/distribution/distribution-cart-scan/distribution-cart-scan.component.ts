import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { StorageAreaService } from '../../../../Services/storage-area.service';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';
import { DistributionDataShareService } from '../../../../Helpers/distribution-data-share.service';
import { Router } from '@angular/router';
import { Status } from '../../../../Models/response-model';
import { NgxSpinnerService } from 'ngx-spinner';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { Subject } from 'rxjs';
@Component({
  selector: 'app-distribution-cart-scan',
  templateUrl: './distribution-cart-scan.component.html',
  styleUrls: ['./distribution-cart-scan.component.css']
})
export class DistributionCartScanComponent implements OnInit {
  @ViewChild('barcodeInput') barcodeInput: ElementRef
  barcode;
  configdata;
  barcodeerror: string;
  headingLabel: string = "Scan  Cart ID / Truck ID";
  barCodeChanged: Subject<string> = new Subject<string>();
  scanedCarts: any[] = [];
  constructor(
    private storageAreaService: StorageAreaService,
    private router: Router,
    private loader: NgxSpinnerService,
    private fn: SingltonserviceService,
    private dataShareService: DistributionDataShareService,
  ) {
    this.barCodeChanged.pipe(
      debounceTime(500), // wait .5 sec after the last event before emitting last event
      //distinctUntilChanged(), // only emit if value is different from previous value
    ).subscribe(model => {
      this.barcode = model;
      this.onTextChanged();
    });}

  ngOnInit() {
    this.scanedCarts = this.dataShareService.getdistributionCarts();
    this.fn.UpadteCSSDUserMenuVisibility(false); // To hide main menues
    this.barcodeInput.nativeElement.focus();
    this.manageLabelHeading();
  }
  manageLabelHeading() {
    let isOpratorScanned = this.dataShareService.getData('distribution-is-operator-scanned');
    let isCartScanned = this.dataShareService.getData('distribution-is-cart-scanned');
    let totalCarts = this.dataShareService.getCartCount();
    let isLoadMoreCarts = this.dataShareService.getData('isLoadMoreCarts');
    if ((isOpratorScanned == undefined && (isCartScanned == false || isCartScanned == undefined) && totalCarts == 0) || isLoadMoreCarts == true) {
      this.headingLabel = "Scan  Cart ID / Truck ID";
    }
    else {
      if (isCartScanned && totalCarts == 0) {
        this.headingLabel = "Scan Cart Id";
      }
      else if (totalCarts > 0 && isOpratorScanned == undefined && isCartScanned == true) {
        this.headingLabel = "Scan Cart Id / Truck Id";
      }
      else {
        this.headingLabel = "Scan  Driver ID";
      }
    }
  }
  onTextChanged() {
    debugger;
    if (this.barcode != null && this.barcode != '') {
      this.loader.show();
      this.storageAreaService.ValidateCartOrOperatorForDispatchItems(2,this.barcode).subscribe(resp => {
        this.loader.hide();
        let totalCarts = this.dataShareService.getCartCount();
        debugger;
        if (resp.status == Status.Success) {
          let cartRow = resp.data[0]
          let isOpratorScanned = this.dataShareService.getData('distribution-is-operator-scanned');
          if (false) {
            this.barcodeerror = "Please scan operator id";
          }
          else {
            if (!this.dataShareService.isCartExists(this.barcode)) {
              let isCartScanned = this.dataShareService.getData('distribution-is-cart-scanned');
              if (cartRow.typeId == 1 || cartRow.typeId == 3) {
                if (totalCarts > 0 && isCartScanned != true) {// if cart or truck scaned instead of driver
                  this.barcodeerror = "Please scan truck id";
                }
                else if (totalCarts > 0 && isCartScanned == true && cartRow.typeId!=1)
                {
                  this.dataShareService.setData("TruckId", cartRow.barCode);
                  this.dataShareService.setData("TruckData", cartRow);
                  this.dataShareService.setData('distribution-is-operator-scanned', true);
                  this.headingLabel = "Scan  Driver ID";
                }
                else if (isCartScanned && cartRow.typeId == 3) {
                  this.barcodeerror = "Please scan cart id";
                }
                else {
                  this.dataShareService.addCart(this.barcode, cartRow.name, cartRow.typeId == 1 ? "1" : "2");
                  this.dataShareService.setData('distribution-is-cart-scanned', cartRow.typeId == 1 ? true : false);
                  this.router.navigateByUrl("/private/distribution-cart-item-scan/" + this.barcode); // redirect on scan cart items
                }
              }
              else if (isOpratorScanned == undefined && cartRow.typeId == 2) { // when operator id scan
                this.dataShareService.setData("ReceiverId", cartRow.barCode);
                this.dataShareService.setData("ReceiverData", cartRow);
                this.dataShareService.setData('distribution-is-operator-scanned', true);
                this.headingLabel = 'Scan Cart Id / Truck Id';
              }
              else if (totalCarts > 0 && isCartScanned == true && cartRow.typeId == 4) {// driver
                this.dataShareService.setData("DriverID", cartRow.barCode);
                this.dataShareService.setData("DriverData", cartRow);
                this.dataShareService.setData('distribution-is-operator-scanned', true);
                this.router.navigateByUrl("/private/distribution-cart-item-details"); // redirect on details screen
              }
              else if (totalCarts > 0 && isCartScanned == false && cartRow.typeId == 4)
              {
                this.dataShareService.setData("DriverID", cartRow.barCode);
                this.dataShareService.setData("DriverData", cartRow);
                this.dataShareService.setData('distribution-is-operator-scanned', true);
                this.router.navigateByUrl("/private/distribution-cart-item-details"); // redirect on details screen
              }
              else {
                this.barcodeerror = "Invalid Search Text";
              }
            }
            else {
              this.barcodeerror = "This cart or truck already exist in current distribution.";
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

  RemoveCart(id) {
    if (confirm("Are you sure you want to remove cart?")) {
      this.dataShareService.removeCart(id);
      this.manageLabelHeading();
    }
  }
  UpdateCart(id) {
    this.router.navigateByUrl("/private/distribution-cart-item-scan/" + id); // redirect on scan cart items
  }

}
