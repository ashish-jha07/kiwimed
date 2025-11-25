import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CssdService } from '../../../../Services/cssd.service';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';
import { Router } from '@angular/router';
import { Status } from '../../../../Models/response-model';
import { HomeService } from '../../../../Services/home.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { DistributionDataShareService } from '../../../../Helpers/distribution-data-share.service';
@Component({
  selector: 'app-distribution-operator-scan',
  templateUrl: './distribution-operator-scan.component.html',
  styleUrls: ['./distribution-operator-scan.component.css']
})
export class DistributionOperatorScanComponent implements OnInit {
  @ViewChild('barcodeInput') barcodeInput: ElementRef
  barcode;
  configdata;
  barcodeerror: string;
  constructor(private cssdservice: CssdService,
    private alertservice: CommonAlertService,
    private router: Router,
    private home: HomeService,
    private loader: NgxSpinnerService,
    private fn: SingltonserviceService, private dataShareService: DistributionDataShareService,) { }

  ngOnInit() {
    this.fn.UpadteCSSDUserMenuVisibility(true); // To show main menues
    this.barcodeInput.nativeElement.focus();
  }
  onTextChanged()
  {
    
     if(this.barcode!=null && this.barcode!='')
     {
       this.loader.show();
       this.cssdservice.GetOperaoterBarcode(this.barcode).subscribe(resp=>{
         this.loader.hide();
        if(resp.status ==Status.Success)
        {
          sessionStorage.setItem('DistributionOperatorBarCode',this.barcode);
          this.router.navigateByUrl("/private/distribution-cart-scan");
          //this.dataShareService.getData('distribution-is-operator-scanned');

          //this.dataShareService.setData('distribution-is-operator-scanned', this.barcode);
        }
        else

        {
          this.barcodeerror =resp.message;
        }
       });
     }
     else{
         this.barcodeerror = 'Please Scan a barcode';
     }

  }

  OnBarCodeScan(){
    if(this.barcode.length==16){
      this.onTextChanged();
    }
  }

}
