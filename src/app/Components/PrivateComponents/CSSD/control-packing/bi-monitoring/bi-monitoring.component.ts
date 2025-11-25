import { Component, OnInit, ViewChild, ElementRef, ChangeDetectorRef } from '@angular/core';
import { FormGroup, FormBuilder, Validators, FormControl } from '@angular/forms';
import { CssdService } from '../../../../../Services/cssd.service';
import { CommonAlertService } from '../../../../../Helpers/common-alert.service';
import { SingltonserviceService } from '../../../../../Services/singltonservice.service';
import { UserService } from '../../../../../Services/user.service';
import { Router, ActivatedRoute } from '@angular/router';
import { Status } from '../../../../../Models/response-model';
import { HomeService } from '../../../../../Services/home.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { UnloadSterilizerDataShareService } from '../../../../../Helpers/unload-sterilizer-data-share.service';
import { combineLatest, Subscription, Subject } from 'rxjs';
import { BsModalService, BsModalRef } from 'ngx-bootstrap';
import { debounceTime, distinctUntilChanged, timeInterval } from 'rxjs/operators';
import { TakePictureComponent } from '../../../../../Containers/Container/take-picture/take-picture.component';
import { tryParse } from 'selenium-webdriver/http';
import { MINUTE } from 'ngx-bootstrap/chronos/units/constants';
import { setTimeout } from 'timers';
import { DatePipe } from '@angular/common';
declare var $: any;

@Component({
  selector: 'app-bi-monitoring',
  templateUrl: './bi-monitoring.component.html',
  styleUrls: ['./bi-monitoring.component.css']
})
export class BIMonitoringComponent implements OnInit {
  @ViewChild('file') file: ElementRef;
  @ViewChild('barcodeInput') barcodeInput: ElementRef
  bsModalRefDiscard: BsModalRef;
  incubationItems: any[] = [];
  loadsForBI: any[] = [];
  biResult: number = 0;
  BIType: number = 0;
  biForm: FormGroup;
  uploadpictureerror: string;
  ResultFile: any = [];
  lotItemsList: any[] = [];
  biTime: string;
  subscription: Subscription;
  takePictureSubscription: Subscription[] = [];
  timeCalculator: any;
  constructor(private cssdservice: CssdService,
    private userService: UserService,
    private alertservice: CommonAlertService,
    private homeService: HomeService,
    private loader: NgxSpinnerService,
    private fn: SingltonserviceService,
    private router: Router,
    private activeRoute: ActivatedRoute,
    private dataShareService: UnloadSterilizerDataShareService,
    private changeDetection: ChangeDetectorRef,
    private modalService: BsModalService,
    private datepipe: DatePipe,
    private formBuilder: FormBuilder,
  ) {
    this.subscription = this.fn.GetItemClickedImage().subscribe(imageData => {
      this.ResultFile.push(imageData.image);
    });
    this.timeCalculator = setInterval(() => {
      if (this.userService.IsUserLogin()) {
        this.GetBIIncubations();
      }
    }, 10000);
    this.fn.UpdatePageTitle("Control And Packing Area <i class='fa fa-angle-double-right'></i> <span class='sub-heading'>BI Monitoring</span>");
  }

  ngOnInit() {
    this.GetBIIncubations();
    this.biForm = this.formBuilder.group({
      incubationID: [null],
      biLotNumber: ["", Validators.required],
      LotNumber: ["", Validators.required],
      timeofIncubationHours: [null, Validators.required],
      timeofIncubationMinutes: [null, Validators.required],
      BIIncubationLogId: [null],
      ValidateFor: [null]
    })
  }

  GetBIIncubations() {
    var currentDate = this.datepipe.transform(new Date(), this.homeService.SystemDateFormats.serverDateFormat);
    this.cssdservice.GetBIIncubations(currentDate).subscribe(resp => {
      if (resp.status == Status.Success) {
        this.incubationItems = resp.data;
      }
      else {
      }
    });
  }

  GetLoadsForBI() {
    this.loader.show();
    this.cssdservice.GetLotNumbers().subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {
        this.loadsForBI = resp.data;
      }
      else {
        this.alertservice.ShowErrorAlert("Something went wrong . Please try again.")
      }
    });
  }

  OnWellButtonClick(item) {
    this.BIType = 0;
    this.biResult = 0;
    this.ResultFile = [];
    if (item.status == 0) {
      this.GetLoadsForBI();
      this.biForm.reset();
      this.biForm.get('LotNumber').setValue("");
      this.biForm.get('incubationID').setValue(item.id);
      this.biForm.get('BIIncubationLogId').setValue(item.biIncubationLogId);
      this.biForm.get('ValidateFor').setValue(1);
      $('#BITypePopUp').modal({
        backdrop: 'static',
        keyboard: false
      })
    }
    else if (item.status == 1) {
      this.biTime = this.datepipe.transform(item.timeOfIncubation, this.homeService.SystemDateFormats.serverDateFormat);
      $('#BIRemainingTimePopUp').modal({
        backdrop: 'static',
        keyboard: false
      })
    }

    else if (item.status == 2) {
      this.biForm.reset();
      this.biForm.get('incubationID').setValue(item.id);
      this.biForm.get('BIIncubationLogId').setValue(item.biIncubationLogId);
      this.biForm.get('ValidateFor').setValue(2);
      $('#ResultPopUp').modal({
        backdrop: 'static',
        keyboard: false
      })
    }
  }

  BITypeClicked(type) {
    $('#BITypePopUp').modal('hide');
    $('#BIMonitoringPopUp').modal({
      backdrop: 'static',
      keyboard: false
    })
  }

  TakePicture() {
    const _combine = combineLatest(
      this.modalService.onHide
    ).subscribe(() => this.changeDetection.markForCheck());
    this.takePictureSubscription.push(
      this.modalService.onHide.subscribe(() => {
      })
    );
    const initialState = {
      header: "Take Picture",
      itemId: "",
      outputAsBase64: false,
      allowedExtentions: ['jpg', 'png', 'jpeg', 'xml']
    };
    this.bsModalRefDiscard = this.modalService.show(TakePictureComponent, { initialState, class: 'modal-lg' });
  }


  SaveBiMonitoring() {
    if (this.biForm.valid) {
      this.Save();
    }
    else {
      let obj = this.biForm.controls;
      Object.keys(obj).map(
        function (e) {
          return obj[e]
        }
      ).forEach((ele) => {
        ele.markAsTouched();
      })
    }
  }

  SaveBIResult() {
    this.Save();
  }

  Save() {
    var timeofIncubation = new Date();
    var hours = parseInt(this.biForm.get('timeofIncubationHours').value);
    var minutes = parseInt(this.biForm.get('timeofIncubationMinutes').value);
    if (hours)
      timeofIncubation.setHours(timeofIncubation.getHours() + hours);
    if (minutes)
      timeofIncubation.setMinutes(timeofIncubation.getMinutes() + minutes);
    var validateFor = this.biForm.get('ValidateFor').value;
    let formdata = new FormData();
    formdata.append('BiType', this.BIType.toString());
    if (this.biForm.get('BIIncubationLogId').value)
      formdata.append('Id', this.biForm.get('BIIncubationLogId').value);
    formdata.append('incubationID', this.biForm.get('incubationID').value);
    formdata.append('LotNumber', this.biForm.get('LotNumber').value);
    formdata.append('BiLotNumber', this.biForm.get('biLotNumber').value);
    formdata.append('ValidateFor', validateFor);
    formdata.append('TimeofIncubation', timeofIncubation.toLocaleString("en-US"));
    formdata.append('BiResult', this.biResult.toString());
    if (this.ResultFile && this.ResultFile.length > 0) {
      formdata.append("ResultFile", this.ResultFile[0], this.ResultFile[0].name);
    }
    this.loader.show();
    this.cssdservice.SaveBIIncubationData(formdata).subscribe(resp => {
      this.ResultFile = [];
      this.loader.hide();
      if (resp.status == Status.Success) {
        this.alertservice.ShowSuccessAlert(resp.message);
        if (validateFor == 2) {
          $('#ResultPopUp').modal('hide');
          if (this.biResult == 1) {
            this.GetLotDetails();
          }
        }
        else
          $('#BIMonitoringPopUp').modal('hide');

        this.BIType = 0;
        this.biResult = 0;
        this.GetBIIncubations();
      }
      else {
        this.alertservice.ShowErrorAlert(resp.message);
      }
    })
  }

  GetLotDetails() {
    this.loader.show();
    this.cssdservice.GetRecallLotDetails(4, this.biForm.get('BIIncubationLogId').value).subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {
        this.lotItemsList = resp.data;
        if (this.lotItemsList.length > 0) {
          $('#LotDetailsPopUp').modal({
            backdrop: 'static',
            keyboard: false
          })
        }
      }
      else {
      }
    })
  }

  OnFileSelect() {
    this.uploadpictureerror = null;
    var files: FileList = this.file.nativeElement.files;
    if (files != null && files.length > 0) {
      for (var i = 0; i < files.length; i++) {
        if (files[i].type == 'image/png' || files[i].type == 'image/jpg' || files[i].type == 'image/gif' || files[i].type == 'image/jpeg') {
          this.ResultFile.push(files[i]);
        }
        else {
          this.file.nativeElement.files[i] = null
        }
      }
    }
    if (this.ResultFile.length > 0) {
      this.ResultFile.forEach((ele: any) => {
        var reader = new FileReader();
        reader.onloadend = () => {
          ele.imgUrl = reader.result.toString();
        }
        reader.readAsDataURL(ele);
      })
    }
  }

  ngOnDestroy() {
    if (this.timeCalculator) {
      clearInterval(this.timeCalculator);
    }
  }
}
