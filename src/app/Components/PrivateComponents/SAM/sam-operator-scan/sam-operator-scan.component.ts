import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CssdService } from '../../../../Services/cssd.service';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { Router } from '@angular/router';
import { Status } from '../../../../Models/response-model';
import { HomeService } from '../../../../Services/home.service';
import { NgxSpinnerService } from 'ngx-spinner';
@Component({
  selector: 'app-sam-operator-scan',
  templateUrl: './sam-operator-scan.component.html',
  styleUrls: ['./sam-operator-scan.component.css']
})
export class SAMOperatorScanComponent implements OnInit {
  @ViewChild('barcodeInput') barcodeInput: ElementRef
  barcode;
  configdata;
  barcodeerror: string;
  constructor(private cssdservice: CssdService, private alertservice: CommonAlertService, private router: Router, private home: HomeService, private loader: NgxSpinnerService) { }

  ngOnInit() {
    debugger;
    this.barcodeInput.nativeElement.focus();
  }
  onTextChanged() {

    if (this.barcode != null && this.barcode != '') {
      this.loader.show();
      this.cssdservice.GetOperaoterBarcode(this.barcode).subscribe(resp => {
        this.loader.hide();
        if (resp.status == Status.Success) {
          sessionStorage.setItem('SAMOperatorBarCode', this.barcode);
          //this.router.navigateByUrl(this.home.GetOSSDProcessPath(1));
          this.router.navigateByUrl('/private/sterile-storage/sam-location');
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
    if (this.barcode.length == 16) {
      this.onTextChanged();
    }
  }

}
