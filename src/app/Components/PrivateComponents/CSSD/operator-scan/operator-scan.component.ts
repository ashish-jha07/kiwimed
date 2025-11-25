import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CssdService } from '../../../../Services/cssd.service';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';
import { Router, ActivatedRoute } from '@angular/router';
import { Status } from '../../../../Models/response-model';
import { HomeService } from '../../../../Services/home.service';
import { NgxSpinnerService } from 'ngx-spinner';
@Component({
  selector: 'app-operator-scan',
  templateUrl: './operator-scan.component.html',
  styleUrls: ['./operator-scan.component.css']
})
export class OperatorScanComponent implements OnInit {
  @ViewChild('barcodeInput') barcodeInput: ElementRef
  barcode;
  configdata;
  barcodeerror: string;
  redirectURL: string;
  constructor(private cssdservice: CssdService,
    private alertservice: CommonAlertService,
    private router: Router,
    private home: HomeService,
    private loader: NgxSpinnerService,
    private activeRoute: ActivatedRoute,
    private fn: SingltonserviceService, ) { }
  ngOnInit() {
    this.fn.UpadteCSSDUserMenuVisibility(true); // To show main menues
    this.barcodeInput.nativeElement.focus();
    this.activeRoute.queryParams.subscribe(queryParams => {
      this.redirectURL = queryParams.redirectURL;
    });
  }
  onTextChanged() {
    if (this.barcode != null && this.barcode != '') {
      this.loader.show();
      this.cssdservice.GetOperaoterBarcode(this.barcode).subscribe(resp => {
        this.loader.hide();
        if (resp.status == Status.Success) {
          sessionStorage.setItem('OperatorBarCode', this.barcode);
          if (this.redirectURL)
            this.router.navigateByUrl("/private/cssd-location?redirectURL=" + this.redirectURL);
          else
            this.router.navigateByUrl("/private/cssd-location");
        }
        else {
          this.barcodeerror = resp.message;
          this.alertservice.ShowErrorAlert(this.barcodeerror);
          this.barcode = '';
        }
      });
    }
    else {
      this.barcodeerror = 'Please Scan a barcode';
      this.alertservice.ShowErrorAlert(this.barcodeerror);
      this.barcode = '';
    }
  }

  OnBarCodeScan() {
    if (this.barcode.length == 16) {
      this.onTextChanged();
    }
  }

}
