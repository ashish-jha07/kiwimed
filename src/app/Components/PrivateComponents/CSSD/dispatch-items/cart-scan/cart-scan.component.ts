import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CssdService } from '../../../../../Services/cssd.service';
import { StorageAreaService } from '../../../../../Services/storage-area.service';
import { CommonAlertService } from '../../../../../Helpers/common-alert.service';
import { SingltonserviceService } from '../../../../../Services/singltonservice.service';
import { DataShareService } from '../../../../../Helpers/data-share.service';
import { Router } from '@angular/router';
import { Status } from '../../../../../Models/response-model';
import { HomeService } from '../../../../../Services/home.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
@Component({
  selector: 'app-cart-scan',
  templateUrl: './cart-scan.component.html',
  styleUrls: ['./cart-scan.component.css']
})
export class CartScanComponent implements OnInit {
  @ViewChild('barcodeInput') barcodeInput: ElementRef
  barcode;
  configdata;
  barcodeerror: string;
  headingLabel: string = "Scan Cart Id";
  barCodeChanged: Subject<string> = new Subject<string>();
  scanedCarts: any[] = [];
  constructor(
    private cssdservice: CssdService,
    private storageAreaService: StorageAreaService,
    private alertservice: CommonAlertService,
    private router: Router,
    private home: HomeService,
    private loader: NgxSpinnerService,
    private fn: SingltonserviceService,
    private dataShareService: DataShareService,
  ) { }

  ngOnInit() {
    this.scanedCarts = this.dataShareService.getDispatchCarts();
    this.fn.UpadteCSSDUserMenuVisibility(false); // To hide main menues
    this.manageLabelHeading();
    this.barcodeInput.nativeElement.focus();

    this.barCodeChanged.pipe(
      debounceTime(500), // wait .5 sec after the last event before emitting last event
      //distinctUntilChanged(), // only emit if value is different from previous value
    ).subscribe(model => {
      this.barcode = model;
      this.onTextChanged();
    });
  }
  manageLabelHeading() {
    var isLoadMoreCarts = this.dataShareService.getData("isLoadMoreCarts");
    if (this.dataShareService.getCartCount() > 0 && isLoadMoreCarts != true) {
      this.headingLabel = "Scan Cart Id / Receiver Id";
    }
    else {
      this.headingLabel = "Scan Cart Id";
    }
  }
  onTextChanged() {

    if (this.barcode != null && this.barcode != '') {
      this.loader.show();
      this.storageAreaService.ValidateCartOrOperatorForDispatchItems(1, this.barcode).subscribe(resp => {
        this.loader.hide();
        if (resp.status == Status.Success) {
          if (!this.dataShareService.isCartExists(this.barcode)) {
            var isLoadMoreCarts = this.dataShareService.getData("isLoadMoreCarts");

            var cartRow = resp.data[0]
            if (cartRow.typeId == 1) {
              this.dataShareService.addCart(this.barcode, cartRow.name);
              this.router.navigateByUrl("/private/sterile-storage/cart-item-scan/" + this.barcode); // redirect on scan cart items

            }
            else if (cartRow.typeId == 2 && this.dataShareService.getCartCount() > 0 && isLoadMoreCarts != true) { // when operator id scan
              this.dataShareService.setData("ReceiverId", cartRow.barCode);
              this.dataShareService.setData("ReceiverData", cartRow);
              this.router.navigateByUrl("/private/sterile-storage/dispatch-item-details"); // redirect on details screen
            }
            else {
              this.barcodeerror = "Please scan valid case cart Id.";
              this.alertservice.ShowErrorAlert(this.barcodeerror);
            }
          }
          else {
            this.barcodeerror = "This cart already exist in current dispatch.";
            this.alertservice.ShowErrorAlert(this.barcodeerror);

          }
        }
        else {
          this.barcodeerror = resp.message;
          this.alertservice.ShowErrorAlert(this.barcodeerror);

        }
        this.barcode = '';

      });
    }
    else {
      this.barcodeerror = 'Please Scan a barcode';
      this.alertservice.ShowErrorAlert(this.barcodeerror);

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

  RemoveCart(id) {
    if (confirm("Are you sure you want to remove cart?")) {
      this.dataShareService.removeCart(id);
      this.manageLabelHeading();
    }
  }
  UpdateCart(id) {
    this.router.navigateByUrl("/private/sterile-storage/cart-item-scan/" + id); // redirect on scan cart items
  }
}
