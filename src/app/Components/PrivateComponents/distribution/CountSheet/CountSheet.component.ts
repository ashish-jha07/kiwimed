import { ImageType } from '../../../../Models/ImageType';
import { Component, OnInit, Output, Input, EventEmitter, ViewChild, ElementRef } from '@angular/core';
import { PatientAssociationService } from '../../../../Services/patientassociation.service';
import { Status } from '../../../../Models/response-model';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { Router } from '@angular/router';
import { Subject, Observable } from 'rxjs';
import { FormControl, Validators } from '@angular/forms';
import { SetService } from '../../../../Services/set.service';
import { InstrumentService } from '../../../../Services/instrument.service';
import { MissingService } from '../../../../Services/missing.service';
import { OperationRoomService } from '../../../../Services/OperationRoom.service';
import { environment } from '../../../../../../src/environments/environment';
import { LocationTypeEnum } from '../../../../Helpers/common-enum';
import { HomeService } from '../../../../Services/home.service';
import { BsModalRef } from 'ngx-bootstrap';


@Component({
  selector: 'app-CountSheet',
  templateUrl: './CountSheet.component.html',
  styleUrls: ['./CountSheet.component.css']
})
export class CountSheetComponent implements OnInit {
  @ViewChild('barCodeInput') barcodeInput: ElementRef

  locationList: any[] = [];
  ItemWeight ;
  ItemID;
  ItemName;
  ItemSpefication;
  barcodeDetails: any;
  CountSheetData: any[] = [];
  ItemValue;
  ItemPicture;
  CheckViewCountSheet;
  CheckValidateItem;
  imgUrl: string = 'assets/images/upload-files.png';
  public endpointurl = environment.apiEndpoint;
  public baseurl = environment.reportBaseUrlExport;
  SterilizationId;
  ShowDetail: boolean = false;
  ShowCountSheet: boolean = false;
  ShowValidateTextBox: boolean = false;
  IsItemValidate: boolean = false;
  locationName;
  LabelCode: any;

  constructor(private bsmodal: BsModalRef,private patientAssociationService: PatientAssociationService, private homeService: HomeService,
    private alertService: CommonAlertService, private router: Router,
    private setService: SetService, private instrumentservice: InstrumentService, private missingService: MissingService, private operationService: OperationRoomService) { }

  ngOnInit() {
    //this.barcodeInput.nativeElement.focus();
    // this.getOTLocations()
    //this.locationName = sessionStorage.getItem("OTLocation");
    //sessionStorage.removeItem("incident");
    if (this.LabelCode != '' && this.LabelCode != undefined && this.LabelCode != null) {
      debugger;
      this.getCountSheetData(this.LabelCode);
    }
  }


  getOTLocations(): any {
    this.patientAssociationService.getAllLocationsForDropDown(LocationTypeEnum.OTRoom).subscribe(resp => {
      if (resp.status == Status.Success) {
        this.locationList = resp.data;
      }
      else {
        this.alertService.ShowErrorAlert(resp.message);
      }
    })


  }

 

  

 


  

  getCountSheetData(barcode) {
    debugger;
    this.operationService.getCountSheetData(barcode).subscribe(res => {
      if (res.status == Status.Success) {
        this.ShowDetail = true;
        this.CountSheetData = res.data;
        console.log(this.CountSheetData)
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
  
    //this.operationService.GetsterilizationID(sessionStorage.getItem("SId")).subscribe(res => {
    //  if (res.status == Status.Success) {

    //    this.SterilizationId = res.data;
       
    //    window.open("instrutrackapp:type=2&ref=" + this.SterilizationId + "&spec=''&printer=''&base=" + this.baseurl + "", "_blank")
    //    //this.availableQty = this.barcodeDetails.availableQty;
    //  } else {
    //    this.alertService.ShowErrorAlert(res.message);
    //    console.log(res);
    //    //this.barcodeErr = res.message;

    //  }
    //});

    this.homeService.openPrintWindow("instrutrackapp:type=2&ref=" + sessionStorage.getItem("SId") + "&spec=''&printer=''&base=" + this.baseurl + "");
    //window.open("instrutrackapp:type=2&ref=" + sessionStorage.getItem("SId") + "&spec=''&printer=''&base=" + this.baseurl + "", "_blank")
  }
  LoadImage(filename): any {
    this.homeService.GetImageUrl(ImageType.Set, filename).subscribe(resp => {
      if (resp.status == Status.Success) {
        this.imgUrl = resp.data;
      }
    })
  }
  getByBarcode(barcode) {
   
      this.missingService.getByBarcode(barcode).subscribe(res => {
        if (res.status == Status.Success) {
          this.barcodeDetails = res.data;
          console.log(this.barcodeDetails);
          //this.imgUrl = res.data.ImageName;
          this.LoadImage(res.data.imageName);
          //this.availableQty = this.barcodeDetails.availableQty;
        } else {
          console.log(res);
          //this.barcodeErr = res.message;
         
        }
      });
   

  }
  checkViewCountSheetValue() {
    if (this.ShowCountSheet == true)
      this.ShowCountSheet = false;
    else
      this.ShowCountSheet = true;
  }

  checkValidateItemValue() {

    if (this.ShowValidateTextBox == true)
      this.ShowValidateTextBox = false;
    else
      this.ShowValidateTextBox = true;
     }

  Cancel() {
    this.bsmodal.hide();
  }
}
