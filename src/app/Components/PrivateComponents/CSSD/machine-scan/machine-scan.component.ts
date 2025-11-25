
import { CssdService } from '../../../../Services/cssd.service';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { Status } from '../../../../Models/response-model';
import { Router } from '@angular/router';
import { Component, OnInit, ChangeDetectorRef, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { HomeService } from '../../../../Services/home.service';
import { Location } from '@angular/common';
import { SterilizationFormData } from '../sterilization/sterilization.component';
import { NgxSpinnerService } from 'ngx-spinner';
@Component({
  selector: 'app-machine-scan',
  templateUrl: './machine-scan.component.html',
  styleUrls: ['./machine-scan.component.css']
})
export class MachineScanComponent implements OnInit {
  @ViewChild('file') file: ElementRef;
  @ViewChild('barCodeInput') barcodeInput: ElementRef
  barcode;
  machinedata: any;
  id;
  filename: any;
  Step2 = false;
  barcodeErrorMsg: string;
  ShowFinalLoad: boolean;
  barcodeerror: any;
  constructor(private cssdservice: CssdService, private alertservice: CommonAlertService, private router: Router, private homeService: HomeService, private location: Location, private alert: CommonAlertService, private loader: NgxSpinnerService) { }
  ngOnInit() {
    this.ShowFinalLoad = this.homeService.ShowFinalLoad(parseInt(sessionStorage.getItem('currentIndex')) + 1)
    this.barcodeInput.nativeElement.focus();
  }
  onTextChanged() {
    if (this.barcode != null && this.barcode != '') {
      this.loader.show();
      this.cssdservice.GetMachineBarcode(this.barcode).subscribe(resp => {
        this.loader.hide();
        if (resp.status == Status.Success) {
          this.machinedata = resp.data;
          this.machinedata.barcode = this.barcode;
          if (resp.data.statusId == 1) {
            sessionStorage.setItem('MachineRecord', JSON.stringify(this.machinedata));
            let sterilizedData = JSON.parse(sessionStorage.getItem('SterilizationData'))
            if (sterilizedData != undefined && sterilizedData != '') {
              if (resp.data.specificationName != sterilizedData.ItemData[0].ItemSpecificationName) {
                this.alert.ShowErrorAlert("Specification of Scanned item does not matched with previous scanned item");
                return;
                this.Step2 = false;
              }
              else {
                this.Step2 = true;
                if (this.IsMaximumAllowedWeightExceed(resp, sterilizedData)) {
                  this.alert.ShowWarningAlert("Weight of Scanned Item is Greater than Maximum Allowed weight of scanned machine");
                }
                if (this.ShowFinalLoad) {
                  this.FinalSave();
                } else {
                  this.Next();
                }
              }
            }
            else {
              this.Step2 = true;
              if (this.ShowFinalLoad) {
                this.FinalSave();
              } else {
                this.Next();
              }
            }
          }
          else {
            this.barcodeErrorMsg = "Scanned machine is not an active machine";
            this.Step2 = false;
          }
        }
        else {
          this.barcodeErrorMsg = resp.message;
          this.Step2 = false;
        }
      });
    }
    else {
      this.barcodeErrorMsg = '* Please Enter or scan barcode';
    }

  }
  IsMaximumAllowedWeightExceed(resp: any, strilizationdata: any): any {
    let totalItemsWeight = 0;
    let items = strilizationdata.ItemData;
    for (let index = 0; index < items.length; index++) {
      totalItemsWeight = totalItemsWeight + items[index].ItemWeight;
    }
    if (totalItemsWeight > resp.data.maxAllowedWeight) {
      return true;
    }
    else {
      return false;
    }
  }
  onFileChange(event) {
    let reader = new FileReader();
    if (event.target.files && event.target.files.length) {
      var files = this.file.nativeElement.files;
      this.id = this.machinedata.id;
      let formdata = new FormData();
      if (files.length > 0) {
        for (var i = 0; i < files.length; i++) {
          formdata.append("file", files[i], files[i].name)
        }
      }
      formdata.append("id", this.id)
      this.cssdservice.Uploadfile(formdata).subscribe(resp => {
        if (resp.status == Status.Success) {
          this.filename = resp.data;
          this.machinedata.filename = this.filename;
          sessionStorage.setItem('MachineRecord', JSON.stringify(this.machinedata));
        }
        else {
          this.alertservice.ShowErrorAlert(resp.message);
        }
      });
    }
  }
  Next() {
    if (this.barcode != null && this.barcode != '' && this.barcodeErrorMsg == null) {
      if (this.barcodeErrorMsg == null || this.barcodeErrorMsg == '') {
        if (this.machinedata != null) {
          this.router.navigateByUrl(this.homeService.GetOSSDProcessPath(parseInt(sessionStorage.getItem('currentIndex')) + 1))
        }
      }
      else {
        this.barcodeErrorMsg = '* Please enter or scan a barcode';
      }
    }
  }
  FinalSave() {

    if (this.barcode != null && this.barcode != '') {
      if (this.barcodeErrorMsg == null || this.barcodeErrorMsg == '') {
        var SterilizationData: SterilizationFormData = new SterilizationFormData();
        if (sessionStorage.getItem('SterilizationData') != null && sessionStorage.getItem('SterilizationData') != undefined && sessionStorage.getItem('SterilizationData') != '') {
          SterilizationData = JSON.parse(sessionStorage.getItem('SterilizationData'));
          SterilizationData.MachineBarCode = this.machinedata.barcode;
          SterilizationData.MachineType = this.machinedata.specificationName;
          SterilizationData.Filename = this.machinedata.Filename;
          SterilizationData.LotNumber = sessionStorage.getItem('LotNumber');
          sessionStorage.setItem("FinalData", JSON.stringify(SterilizationData));
          this.router.navigateByUrl("/private/sterilizationreview");
        } else {
          this.Next();
        }
      }
    }
    else {
      this.barcodeErrorMsg = '* Please Enter or scan barcode';
    }
  }

  Back() {
    let itemData = sessionStorage.getItem('ItemRecord');
    if (itemData) {
      this.router.navigateByUrl('private/cssditemscan');
    } else {
      this.router.navigateByUrl('private/cssdoperatorscan');
    }
  }
  Cancel() {
    sessionStorage.removeItem("OperatorBarCode");
    sessionStorage.removeItem("LotNumber");
    sessionStorage.removeItem("ItemRecord");
    sessionStorage.removeItem("MachineRecord");
    sessionStorage.removeItem("SterilizedData");
    sessionStorage.removeItem("SterilizationData");
    this.router.navigateByUrl(this.homeService.GetOSSDProcessPath(0));
  }
  Onbarcodescan() {
    if (this.barcode.length == 16) {
      this.onTextChanged();
    }
  }

}
