import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CssdService } from '../../../../../Services/cssd.service';
import { StorageAreaService } from '../../../../../Services/storage-area.service';
import { CommonAlertService } from '../../../../../Helpers/common-alert.service';
import { SingltonserviceService } from '../../../../../Services/singltonservice.service';
import { ReceiveItemDataService } from '../../../../../Helpers/receive-item-data.service';
import { Router } from '@angular/router';
import { Status } from '../../../../../Models/response-model';
import { HomeService } from '../../../../../Services/home.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
@Component({
  selector: 'app-receive-cart-scan',
  templateUrl: './receive-cart-scan.component.html',
  styleUrls: ['./receive-cart-scan.component.css']
})
export class ReceiveCartScanComponent implements OnInit {
  @ViewChild('barcodeInput') barcodeInput: ElementRef
  barcode;
  configdata;
  barcodeerror: string;
  headingLabel: string = "Scan Cart Id";
  barCodeChanged: Subject<string> = new Subject<string>();
  constructor(
    private cssdservice: CssdService,
    private storageAreaService: StorageAreaService,
    private alertservice: CommonAlertService,
    private router: Router,
    private home: HomeService,
    private loader: NgxSpinnerService,
    private fn: SingltonserviceService,
    private dataShareService: ReceiveItemDataService,
  ) {
    this.barCodeChanged.pipe(
      debounceTime(500), // wait .5 sec after the last event before emitting last event
    ).subscribe(model => {
      this.barcode = model;
      this.onTextChanged();
    });
  }

  ngOnInit() {
    this.fn.UpadteCSSDUserMenuVisibility(false); // To hide main menues
    var isLoadMoreCarts = this.dataShareService.getData("isLoadMoreCarts");
    if (this.dataShareService.getCartCount() > 0 && isLoadMoreCarts != true) {
      this.headingLabel = "Scan Cart Id / User Id";
    }
    this.barcodeInput.nativeElement.focus();
  }
  onTextChanged() {
    if (this.barcode != null && this.barcode != '') {
      this.loader.show();
      this.storageAreaService.ValidateCartOrOperatorForDispatchItems(3, this.barcode).subscribe(resp => {
        this.loader.hide();
        if (resp.status == Status.Success) {
          if (!this.dataShareService.isCartExists(this.barcode)) {
            var isLoadMoreCarts = this.dataShareService.getData("isLoadMoreCarts");
            var cartRow = resp.data[0]
            if (cartRow.typeId == 1) {
              if (cartRow.contactNumber != "3") { // check that cart is dispatched from Sterilization.
                this.barcodeerror = "Please scan cart that is dispatched from Sterilization.";
              }
              else {
                this.dataShareService.addCart(this.barcode, cartRow.name);
                this.router.navigateByUrl("/private/sterile-storage/receive-cart-item-scan/" + this.barcode); // redirect on scan cart items
              }
            }
            else if (cartRow.typeId == 2 && this.dataShareService.getCartCount() > 0 && isLoadMoreCarts != true) { // when operator id scan
              this.dataShareService.setData("ReceiverId", cartRow.barCode);
              this.dataShareService.setData("ReceiverData", cartRow);
              this.router.navigateByUrl("/private/sterile-storage/receive-item-details"); // redirect on details screen
            }
            else {
              this.barcodeerror = "Invalid Search Text";
            }
          }
          else {
            this.barcodeerror = "This cart already received.";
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

}
