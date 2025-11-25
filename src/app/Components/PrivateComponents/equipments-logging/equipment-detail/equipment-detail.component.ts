import { Component, OnInit } from '@angular/core';
import { CssdService } from '../../../../Services/cssd.service';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { Status } from '../../../../Models/response-model';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { Router, ActivatedRoute } from '@angular/router';
import { HomeService } from '../../../../Services/home.service';
import { MachineService } from '../../../../Services/machine.service';
import { ImageType } from '../../../../Models/ImageType';
import { BsModalRef, BsModalService } from 'ngx-bootstrap';
import { SterilizationCycleResultComponent } from '../sterilization-cycle-result/sterilization-cycle-result.component';
import { SetdetailCssdComponent } from '../../CSSD/connected-cssd/setdetail-cssd/setdetail-cssd.component';
declare var $: any;

@Component({
  selector: 'app-equipment-detail',
  templateUrl: './equipment-detail.component.html',
  styleUrls: ['./equipment-detail.component.css']
})
export class EquipmentDetailComponent implements OnInit {
  machineData: any = {};
  disinfectorLoadHistory: any = [];
  disinfectorLoadParentHistory: any = [];
  disinfectorCurrentLoadHistory: any = [];
  loadHistory: any = [];
  washinginfectorLoadHistory: any = [];
  currentLotDetails: any = [];
  lotDetails: any = [];
  cycleResultData: any = {};
  bsModalRefDiscard: BsModalRef;
  imageUrl: any = '';
  MachineBarcode: any;
  timeCalculator: any;
  ShowdetailWashingTable:boolean = false;
  constructor(
    private activeRoute: ActivatedRoute,
    private cssdservice: CssdService,
    private fn: SingltonserviceService,
    private loader: NgxSpinnerService,
    private alertservice: CommonAlertService,
    private router: Router,
    private homeService: HomeService,
    private machineservice: MachineService,
    private modalService: BsModalService,
  ) { }

  ngOnInit() {
    const routeparams = this.activeRoute.snapshot.params;
    this.MachineBarcode = routeparams.machineBarCode;
    if (routeparams.machineBarCode)
      this.machineData.machineBarCode = routeparams.machineBarCode;

    this.getMachineDetailsFromLocalStorage();
    if (this.machineData.machineTypeId == 1) { // IF STERILIZER
      if (this.machineData.processStatus == 1 && this.machineData.lotNumber) {
        this.calculateAvgProcessingRemaningTime();
        this.calculateAvgProcessingRemaningTimer();
        this.getCurrentLotDetails(this.machineData.lotNumber, this.machineData.packagedOn)
      }
      this.getSterilizerLoadHistory();
    }
    else { //IF WASHER DISI.
      if (this.machineData.processStatus == 1) {
        this.getWasherDisinfectorLoadHistory(true)
      }
    }
    this.getWasherDisinfectorParentLoadHistory();

  }

  ngOnDestroy() {
    if (this.timeCalculator) {
      clearInterval(this.timeCalculator);
    }
  }

  calculateAvgProcessingRemaningTime() {
    //var diff = Math.abs(new Date() - new Date(this.machineData.sterilizedOn));
    //var minutes = Math.floor((diff / 1000) / 60);
    //console.log(minutes)
    var difference = new Date().getTime() - new Date(this.machineData.loadedOn).getTime(); // This will give difference in milliseconds
    var resultInMinutes = parseInt(this.machineData.avgRemaningTime) - Math.round(difference / 60000);
    this.machineData.avgRemaningTime1 = resultInMinutes > 0 ? resultInMinutes : 0;
  }
  calculateAvgProcessingRemaningTimer() {
    this.timeCalculator = setInterval(() => {
      this.calculateAvgProcessingRemaningTime();
    }, 60000);
  }
  getMachineDetailsFromLocalStorage() {

    let machineDataStr = this.fn.GetKeyValueFromStorage("current-machine-details");
    if (machineDataStr)
      this.machineData = JSON.parse(machineDataStr);
    if (this.machineData.machineBarCode != this.machineData.BarCode) {
      this.router.navigate(['/private/equipments-logging/dashboard']);
    }
  }

  showLotDetails(item) {
    var isVisible = item.showLotDetails;
    if (!isVisible) {
      this.getLotDetails(item.lotNumber, item.sterilizedOn);
    }
    this.loadHistory.forEach(item => item.showLotDetails = false);
    item.showLotDetails = !isVisible;
  }


  showWasherdisfectionDetails(item){
    var isVisible = item.showChildDetails;
    if (!isVisible) {
      this.getWasherDisinfectorLoadHistory(false,item.batchNumber);
    }
    this.disinfectorLoadParentHistory.forEach(item => item.showLotDetails = false);
    item.showChildDetails = !isVisible;
  }

  
  getLotDetails(lotNumber, sterilizedOn) {
    this.loader.show()
    this.machineservice.getLotnumber(lotNumber, sterilizedOn).subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {
        this.lotDetails = resp.data;
      }
      else {
        this.lotDetails = null;
      }
    })
  }

  getCurrentLotDetails(lotNumber, sterilizedOn) {
    this.loader.show()
    this.machineservice.getLotnumber(lotNumber, sterilizedOn).subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {
        this.currentLotDetails = resp.data;
      }
      else {
        this.currentLotDetails = null;
      }
    })
  }

  getSterilizerLoadHistory() {
    var searchParams = {
      from: '',
      to: '',
      id: this.machineData.id,
      operatorid: 0
    };
    this.loader.show()
    this.machineservice.getMachineOperatorList(searchParams).subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {
        this.loadHistory = resp.data;
        console.log(this.loadHistory);
      }
      else {
        this.loadHistory = [];
      }
    })
  }


  showlotDetail(lotid) {
    const initialState = {
      setId: lotid,
    };
    this.bsModalRefDiscard = this.modalService.show(SetdetailCssdComponent, { initialState, class: 'modal-lg modal-80' });

  }

 


  getWasherDisinfectorLoadHistory(loadType,batchNumber='') {
    var searchParams = {
      FromDate: '01/01/2000',
      ToDate: '01/01/2099',
      MachineBarcode: this.machineData.barCode,
      IsCurrentLoad: loadType,
      BatchNumber:batchNumber
    };
    this.loader.show()
    this.cssdservice.GetLoadedItemsInWasherDisinfection(searchParams).subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {
        if (loadType) {
          this.disinfectorCurrentLoadHistory = resp.data;
          console.log("curnt", this.disinfectorCurrentLoadHistory)
        }
        else {
          this.disinfectorLoadHistory = resp.data;
          console.log("ss",this.disinfectorLoadHistory);
        }
      }
      else {
        if (loadType) {
          this.disinfectorCurrentLoadHistory = [];
        }
        else {
          this.disinfectorLoadHistory = [];
        }
      }
    })
  }

  getWasherDisinfectorParentLoadHistory() {
    var searchParams = {
      FromDate: '01/01/2000',
      ToDate: '01/01/2099',
      MachineBarcode: this.MachineBarcode
    };
    this.loader.show()
    this.cssdservice.GetWasherDisinfectionLoadHistory(searchParams).subscribe(resp => {
      debugger
      this.loader.hide();
      if (resp.status == Status.Success) {
          this.disinfectorLoadParentHistory = resp.data;
          console.log("curnt",this.disinfectorLoadParentHistory)
        }
    })
  }

 

  showResult(fileName, resultType, lotNumber) {
    if (resultType == 1) {
      this.downloadResultPicture(fileName, 1);
    }
    else if (resultType == 2) {
      this.showSterilizerCycleResult(lotNumber);
    }
  }
  
  ShowWashingDisinfectorData(itemId) {
    const initialState = {
      setId: itemId
    };
    this.bsModalRefDiscard = this.modalService.show(SetdetailCssdComponent, { initialState,class: 'modal-lg modal-80' });
  }

  downloadResultPicture(imageName, filetype): any {
    let img: any;
    debugger;
    if (filetype == 1) {
      img = ImageType.UnloadSterlizationResult;
    }
    else if (filetype == 2) {
      img = ImageType.UnloadSterlizationitemImage;
    }
    else if (filetype == 3) {
      img = ImageType.UnloadSterlizationResult;
    }
    else if (filetype == 4) {
      img = ImageType.UnloadDisinfectionItemImage;
    }

    this.homeService.GetImageUrl(img, imageName).subscribe(resp => {
      if (resp.status == Status.Success) {
        this.imageUrl = resp.data;
        $("#imageZoomModal").modal('show');
      } else {
        this.imageUrl = '';
        this.alertservice.ShowErrorAlert("File not found , Please try again.");
      }
    })
  }

  showSterilizerCycleResult(lotNumber) {
    const initialState = {
      header: "STERILIZATION CYCLE DATA REPORT",
      lotNumber: lotNumber,
      backdrop: true,
    };
    this.bsModalRefDiscard = this.modalService.show(SterilizationCycleResultComponent, { initialState, class: 'add_incident_type_modal modal-xl modal-custom-xl' });
  }

  onImageDialogClose() {
    $("#imageZoomModal").modal('hide');
  }

  showSetDetails(itemId) {
    const initialState = {
      setId: itemId,
    };
    this.bsModalRefDiscard = this.modalService.show(SetdetailCssdComponent, { initialState, class: 'modal-lg modal-80' });
  }
}
