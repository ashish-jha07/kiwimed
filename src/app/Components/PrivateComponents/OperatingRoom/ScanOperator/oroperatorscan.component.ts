
import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CssdService } from '../../../../Services/cssd.service';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { Router, ActivatedRoute } from '@angular/router';
import { Status } from '../../../../Models/response-model';
import { NgxSpinnerService } from 'ngx-spinner';
@Component({
  selector: 'app-oroperatorscan',
  templateUrl: './oroperatorscan.component.html',
  styleUrls: ['./oroperatorscan.component.css']
})
export class ORoperatorscanComponent  implements OnInit {
  @ViewChild('barCodeInput') barCodeInput : ElementRef;
  barcode;
  locationName;
  redirectURL: string;
  constructor(private cssdservice: CssdService, private alertservice: CommonAlertService, private router: Router, private loader: NgxSpinnerService, private activeRoute: ActivatedRoute) {

  }

  ngOnInit() {
    this.locationName = sessionStorage.getItem("OTLocation");
    //this.barCodeInput.nativeElement.focus();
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
            this.router.navigateByUrl("/private/orlocation?redirectURL=" + this.redirectURL);
          else
            this.router.navigateByUrl("/private/orlocation");
        }
        else {
          this.alertservice.ShowErrorAlert(resp.message);

        }
      });
    }

  }
  OnBarCodeScan(){
    if(this.barcode.length==16){
      this.onTextChanged();
    }
  }
}
