import { ImageType } from '../../../../../Models/ImageType';
import { Component, OnInit, Output, Input, EventEmitter, ViewChild, ElementRef } from '@angular/core';
import { PatientAssociationService } from '../../../../../Services/patientassociation.service';
import { Status } from '../../../../../Models/response-model';
import { CommonAlertService } from '../../../../../Helpers/common-alert.service';
import { Router } from '@angular/router';
import { DomSanitizer } from '@angular/platform-browser';
import { Subject, Observable } from 'rxjs';
import { FormControl, Validators } from '@angular/forms';
import { SetService } from '../../../../../Services/set.service';
import { InstrumentService } from '../../../../../Services/instrument.service';
import { MissingService } from '../../../../../Services/missing.service';
import { OperationRoomService } from '../../../../../Services/OperationRoom.service';
import { environment } from '../../../../../../../src/environments/environment';
import { LocationTypeEnum } from '../../../../../Helpers/common-enum';
import { HomeService } from '../../../../../Services/home.service';
import { BsModalRef } from 'ngx-bootstrap';


@Component({
  selector: 'app-LabelCode',
  templateUrl: './LabelCode.component.html',
  styleUrls: ['./LabelCode.component.css']
})
export class LabelCodeComponent implements OnInit {
  @ViewChild('barCodeInput') barcodeInput: ElementRef

  locationList: any[] = [];
  ItemWeight ;
  ItemID;
  ItemName;
  ItemSpefication;
  barcodeDetails: any;
  CountSheetData: any[] = [];
  LabelDetails;
  barcodeimg: string;

  public endpointurl = environment.apiEndpoint;
  public baseurl = environment.reportBaseUrlExport;
  SterilizationId;
  ShowDetail: boolean = false;
  ShowCountSheet: boolean = false;
  ShowValidateTextBox: boolean = false;
  IsItemValidate: boolean = false;
  locationName;
  LabelID: any;

  constructor(private bsmodal: BsModalRef,private patientAssociationService: PatientAssociationService, private homeService: HomeService,
    private alertService: CommonAlertService, private router: Router, private domSanitizer: DomSanitizer,
    private setService: SetService, private instrumentservice: InstrumentService, private missingService: MissingService, private operationService: OperationRoomService) { }

  ngOnInit() {
    if (this.LabelID != '' && this.LabelID != undefined && this.LabelID != null) {
      this.getCountSheetData(this.LabelID);
    }
  }


  LoadBarcode(Listbarcode): any {

    this.homeService.GetBarcode(Listbarcode).subscribe(resp => {
      if (resp.status == Status.Success) {
        this.barcodeimg = resp.data;
      }
    })

  }
  getCountSheetData(barcode) {

    this.setService.GetLabelCode(barcode).subscribe(res => {
      if (res.status == Status.Success) {
        this.ShowDetail = true;
        this.CountSheetData = res.data;
        console.log(this.CountSheetData)
        this.LabelDetails = this.CountSheetData[0];
        this.LoadBarcode(this.CountSheetData[0].countSheetBarcode)
        sessionStorage.setItem("SId", this.CountSheetData[0].detailId)
       
        //this.availableQty = this.barcodeDetails.availableQty;
      } else {

        this.alertService.ShowErrorAlert(res.message);
        console.log(res);
        
        //this.barcodeErr = res.message;

      }
    });
  }

  print() {
    this.homeService.openPrintWindow("instrutrackapp:type=6&ref=" + sessionStorage.getItem("SId") + "&spec=''&printer=''&base=" + this.baseurl + "");
    //window.open("instrutrackapp:type=6&ref=" + sessionStorage.getItem("SId") + "&spec=''&printer=''&base=" + this.baseurl + "", "_blank")

    //this.operationService.GetsterilizationID(sessionStorage.getItem("SId")).subscribe(res => {
    //  if (res.status == Status.Success) {

    //    this.SterilizationId = res.data;
       
    //    window.open("instrutrackapp:type=6&ref=" + this.LabelID + "&spec=''&printer=''&base=" + this.baseurl + "", "_blank")
    //    //this.availableQty = this.barcodeDetails.availableQty;
    //  } else {
    //    this.alertService.ShowErrorAlert(res.message);
    //    console.log(res);
    //    //this.barcodeErr = res.message;

    //  }
    //});
   
  }
  
 
 

  Cancel() {
    this.bsmodal.hide();
  }
}
