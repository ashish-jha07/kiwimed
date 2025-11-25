import { Component, OnInit } from '@angular/core';
import { CssdService } from '../../../../Services/cssd.service';
import { Status } from '../../../../Models/response-model';
import { NgxSpinnerService } from 'ngx-spinner';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { HomeService } from '../../../../Services/home.service';
import { Router } from '@angular/router';
import { environment } from '../../../../../environments/environment';

declare var $: any;
@Component({
  selector: 'app-sterilization-review',
  templateUrl: './sterilization-review.component.html',
  styleUrls: ['./sterilization-review.component.css']
})
export class SterilizationReviewComponent implements OnInit {
  items: any[] = [];
  selectedItem: any;
  machinedata: any = null;
  LotNumber: string = sessionStorage.getItem('LotNumber');
  OperatorId: string = sessionStorage.getItem('OperatorBarCode');
  totalWeight = 0;
  public endpointurl = environment.apiEndpoint;
  public baseurl = environment.reportBaseUrlExport;

  constructor(private cssdService: CssdService, private loader: NgxSpinnerService, private alert: CommonAlertService, private homeService: HomeService, private router: Router) { }

  ngOnInit() {
    this.items = JSON.parse(sessionStorage.getItem("FinalData")).ItemData;
    this.machinedata = JSON.parse(sessionStorage.getItem("MachineRecord"));
    console.log(this.items);

    this.items.forEach(ele => {
      this.totalWeight = this.totalWeight + ele.ItemWeight;
    })

  }

  removeItem(item) {
    this.selectedItem = item;
    $('#deleteconfirm').modal('show');
  }
  deleteItems() {

    if (this.items.length > 1) {
      this.items.splice(this.items.indexOf((this.selectedItem)), 1);
      $('#deleteconfirm').modal('hide');
      let formdata = JSON.parse(sessionStorage.getItem("FinalData"));
      formdata.ItemData = this.items;
      sessionStorage.setItem("FinalData", JSON.stringify(formdata));

      let SterilizationData = JSON.parse(sessionStorage.getItem("SterilizationData"));
      SterilizationData.ItemData = this.items;
      sessionStorage.setItem("SterilizationData", JSON.stringify(SterilizationData));


      this.totalWeight = this.totalWeight - this.selectedItem.ItemWeight
    }
    else {
      $('#deleteconfirm').modal('hide');
      this.alert.ShowWarningAlert("Minimum one item is required for sterilization process");
    }
  }

  Finish() {
    this.loader.show();
    let formdata = JSON.parse(sessionStorage.getItem("FinalData"));
    formdata.ItemData = this.items;
    this.cssdService.SaveSterilizeProcess(formdata).subscribe(resp => {

      this.loader.hide();
      if (resp.status == Status.Success) {
        this.alert.ShowSuccessAlert(resp.message);
        window.open(resp.data + "&base=" + this.baseurl + "", "_blank")
      }
      else {
        this.alert.ShowErrorAlert(resp.message);
      }
      sessionStorage.removeItem('ItemRecord');
      sessionStorage.removeItem('MachineRecord');
      sessionStorage.removeItem('SterilizationData');
      sessionStorage.removeItem('OperatorBarCode');
      sessionStorage.removeItem('LotNumber');
      sessionStorage.removeItem('currentIndex');
      sessionStorage.removeItem('SterilizedData');
      sessionStorage.removeItem('FinalData');
      this.router.navigateByUrl(this.homeService.GetOSSDProcessPath(0));
    });
  }

  Cancel() {
    sessionStorage.removeItem('ItemRecord');
    sessionStorage.removeItem('MachineRecord');
    sessionStorage.removeItem('SterilizationData');
    sessionStorage.removeItem('LotNumber');
    sessionStorage.removeItem('currentIndex');
    sessionStorage.removeItem('SterilizedData');
    sessionStorage.removeItem('FinalData');
    this.router.navigateByUrl(this.homeService.GetOSSDProcessPath(0));

  }
  AddMore() {
    let cssdConfig: any[] = JSON.parse(sessionStorage.getItem('CSSDConig'));
    let index = cssdConfig.findIndex(x => x.name == "Scan Item Barcode");
    this.router.navigateByUrl(this.homeService.GetOSSDProcessPath(index));
    sessionStorage.setItem('currentIndex', index.toString());
  }
}
