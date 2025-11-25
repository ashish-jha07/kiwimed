import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CssdService } from '../../../../../Services/cssd.service';
import { StorageAreaService } from '../../../../../Services/storage-area.service';
import { CommonAlertService } from '../../../../../Helpers/common-alert.service';
import { SingltonserviceService } from '../../../../../Services/singltonservice.service';
import { ORreceiveItemDataService } from '../../../../../Helpers/or-receive-item-data.service';
import { Router } from '@angular/router';
import { Status } from '../../../../../Models/response-model';
import { HomeService } from '../../../../../Services/home.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { debug } from 'util';
@Component({
  selector: 'app-or-receive-cart-scan',
  templateUrl: './or-receive-cart-scan.component.html',
  styleUrls: ['./or-receive-cart-scan.component.css']
})
export class ORReceiveCartScanComponent implements OnInit {
  @ViewChild('barcodeInput') barcodeInput: ElementRef
  barcode;
  configdata;
  barcodeerror: string;
  headingLabel: string = "Scan Case Cart Id / Receiver Id";
  barCodeChanged: Subject<string> = new Subject<string>();

  constructor(
    private cssdservice: CssdService,
    private storageAreaService: StorageAreaService,
    private alertservice: CommonAlertService,
    private router: Router,
    private home: HomeService,
    private loader: NgxSpinnerService,
    private fn: SingltonserviceService,
    private dataShareService: ORreceiveItemDataService,
  ) {
    this.barCodeChanged.pipe(
      debounceTime(500), // wait .5 sec after the last event before emitting last event
      //distinctUntilChanged(), // only emit if value is different from previous value
    ).subscribe(model => {
      this.barcode = model;
      this.onTextChanged();
    });
  }

  ngOnInit() {
    //console.log(this.dataShareService.getReceiveCarts());
    this.dataShareService.removeAllCarts();
    this.fn.UpadteCSSDUserMenuVisibility(false); // To hide main menues
    var isLoadMoreCarts = this.dataShareService.getData("isLoadMoreCarts");
    if (this.dataShareService.getCartCount() > 0 && isLoadMoreCarts != true) {
      this.headingLabel = "Scan Cart Id";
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
              if (cartRow.contactNumber != "1" && cartRow.contactNumber != "3") { // check that cart is dispatched from Storage Area & Sterilization.
                this.alertservice.ShowWarningAlert("Please scan cart dispatched from Storage Area or Sterilization");
              }
              else {
                this.dataShareService.addCart(this.barcode, cartRow.name);
                this.router.navigateByUrl("/private/OT-receive-cart-item-scan/" + this.barcode); // redirect on scan cart items
              }
            }
            else if (cartRow.typeId == 2) { // when operator id scan
              //this.dataShareService.setData("ReceiverId", cartRow.barCode);
              //this.dataShareService.setData("ReceiverData", cartRow);
              //this.router.navigateByUrl("/private/OT-receive-item-details"); // redirect on details screen

              this.dataShareService.addCart(this.barcode, cartRow.name);
              this.router.navigateByUrl("/private/OT-receive-cart-item-scan/" + this.barcode); // redirect on scan cart items

            }

            else {
              this.alertservice.ShowWarningAlert("Invalid Search Text");
            }
          }
          else {
            this.alertservice.ShowWarningAlert("This cart already received.");
          }
        }
        else {
          this.alertservice.ShowWarningAlert(resp.message);
        }
        this.barcode = '';

      });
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

  onScanButtonScan(buttonBarCode) {
    if (buttonBarCode) {
      //if (buttonBarCode == ActionButtons.Yes) {
      //  //this.SaveSetData(1);
      //}
    }
  }
}
