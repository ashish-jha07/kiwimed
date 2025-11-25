
import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CssdService } from '../../../../Services/cssd.service';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { Router } from '@angular/router';
import { Status } from '../../../../Models/response-model';
import { NgxSpinnerService } from 'ngx-spinner';
@Component({
  selector: 'app-otoperatorscan',
  templateUrl: './otoperatorscan.component.html',
  styleUrls: ['./otoperatorscan.component.css']
})
export class OtoperatorscanComponent  implements OnInit {
  @ViewChild('barCodeInput') barCodeInput : ElementRef;
  barcode;

  constructor(private cssdservice: CssdService, private alertservice: CommonAlertService, private router: Router,private loader: NgxSpinnerService) {

  }

  ngOnInit() {
    this.barCodeInput.nativeElement.focus();
  }
  onTextChanged() {
    
    if (this.barcode != null && this.barcode != '') {
      this.loader.show();
      this.cssdservice.GetOperaoterBarcode(this.barcode).subscribe(resp => {
        this.loader.hide();

        if (resp.status == Status.Success) {
          this.router.navigateByUrl('/private/otpatientscan');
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
