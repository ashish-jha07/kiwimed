import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CssdService } from '../../../../Services/cssd.service';
import { Status } from '../../../../Models/response-model';
import { Router } from '@angular/router';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { HomeService } from '../../../../Services/home.service';
import { Location } from '@angular/common';
import { NgxSpinnerService } from 'ngx-spinner';

@Component({
  selector: 'app-item-scan',
  templateUrl: './item-scan.component.html',
  styleUrls: ['./item-scan.component.css']
})
export class ItemScanComponent implements OnInit {
  @ViewChild('barCodeInput') barcodeInput: ElementRef
  ItemBarCode: string;
  barCodeErrorMessage: any;
  constructor(private cssdservice: CssdService, private router: Router, private alert: CommonAlertService, private homeService: HomeService, private location: Location, private loader: NgxSpinnerService) { }
  ngOnInit() {
    this.barcodeInput.nativeElement.focus();
    this.cssdservice.GetLotNumber().subscribe(resp => {
      if (resp.status == Status.Success) {
        sessionStorage.setItem('LotNumber', resp.data);
      }
    })
  }
  OnItemBarCodeScan() {
    if (this.ItemBarCode != null && this.ItemBarCode != '') {
      let alraedyScaned = false;
      this.loader.show();
      this.cssdservice.GetCSSDItemByBarCode(this.ItemBarCode).subscribe(resp => {
        this.loader.hide();
        if (resp.status == Status.Success) {
          let CurrentItemData = JSON.parse(sessionStorage.getItem('SterilizationData'))
          if (CurrentItemData != undefined && CurrentItemData != null) {
            for (var i = 0; i < CurrentItemData.ItemData.length; i++) {
              if (resp.data.barcode == CurrentItemData.ItemData[i].ItemBarCode) {
                this.barCodeErrorMessage = "* Item Already Scanned";
                alraedyScaned = true;
              }
            }
          }
          if (!alraedyScaned) {
            let machineData = JSON.parse(sessionStorage.getItem('MachineRecord'))
            if (machineData != undefined && machineData != '') {
              if (resp.data.specificationName != machineData.specificationName) {
                this.alert.ShowErrorAlert("Specification of Scanned item does not matched with machine specification");
                return;
              }
              else {
                if (this.IsMaximumAllowedWeightExceed(resp, machineData)) {
                  this.alert.ShowWarningAlert("Weight of Scanned Item is Greater than Maximum Allowed weight of scanned machine");

                }
                sessionStorage.setItem('ItemRecord', JSON.stringify(resp.data))
                this.router.navigateByUrl("/private/cssdsterilization");
              }
            }
            let sterilizedData = JSON.parse(sessionStorage.getItem('SterilizationData'));
            if (sterilizedData != undefined && sterilizedData != '') {
              if (resp.data.specificationName != sterilizedData.ItemData[0].ItemSpecificationName) {
                this.alert.ShowErrorAlert("Specification of Scanned item does not matched with previous scanned item");
              }
              else {
                sessionStorage.setItem('ItemRecord', JSON.stringify(resp.data))
                this.router.navigateByUrl("/private/cssdsterilization");
              }
            }
            else {
              sessionStorage.setItem('ItemRecord', JSON.stringify(resp.data))
              this.router.navigateByUrl("/private/cssdsterilization");
            }
          }
          this.ItemBarCode = null;
        }
        else {
          this.barCodeErrorMessage = resp.message
        }
      })
    }
    else {
      this.barCodeErrorMessage = "* Please enter or scan a barcode";
    }
  }
  IsMaximumAllowedWeightExceed(resp: any, machineData): any {
    let totalItemsWeight = resp.data.itemWeight;
    let sterilizedData = JSON.parse(sessionStorage.getItem('SterilizationData'))
    if (sterilizedData != undefined && sterilizedData != '') {
      let items = sterilizedData.ItemData;
      for (let index = 0; index < items.length; index++) {
        totalItemsWeight = totalItemsWeight + items[index].ItemWeight;
      }
    }
    if (totalItemsWeight > machineData.maxAllowedWeight) {
      return true;
    }
    else {
      return false;
    }
  }

  Cancel() {
    sessionStorage.removeItem("OperatorBarCode");
    sessionStorage.removeItem("LotNumber");
    sessionStorage.removeItem("MachineRecord");
    sessionStorage.removeItem("SterilizationData");
    this.router.navigateByUrl(this.homeService.GetOSSDProcessPath(0));
  }
  Back() {
    let machineData = sessionStorage.getItem('MachineRecord');
    let itemData = sessionStorage.getItem('ItemRecord');
    if (machineData && !itemData) {
      let index: any = parseInt(sessionStorage.getItem('currentIndex')) - 1;
      sessionStorage.setItem('currentIndex', index);
      this.router.navigateByUrl('private/cssdmachinescan');
    } else if (!machineData && !itemData) {
      this.router.navigateByUrl('private/cssdoperatorscan');
    } else if (machineData && itemData) {
      this.router.navigateByUrl('private/sterilizationreview');
    } else {
      this.location.back();
    }
  }

  OnBarCodeScan() {
    if (this.ItemBarCode.length == 19) {
      this.OnItemBarCodeScan();
    }
  }
}
