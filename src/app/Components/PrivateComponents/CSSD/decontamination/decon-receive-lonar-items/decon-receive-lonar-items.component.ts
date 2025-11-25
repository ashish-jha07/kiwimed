import { Component, OnInit, ViewChild, ElementRef, ChangeDetectorRef } from '@angular/core';
import { FormGroup, FormBuilder, Validators, FormControl } from '@angular/forms';
import { CssdService } from '../../../../../Services/cssd.service';
import { CommonAlertService } from '../../../../../Helpers/common-alert.service';
import { SingltonserviceService } from '../../../../../Services/singltonservice.service';
import { StorageAreaService } from '../../../../../Services/storage-area.service';
import { Router, ActivatedRoute } from '@angular/router';
import { Status } from '../../../../../Models/response-model';
import { HomeService } from '../../../../../Services/home.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { LoadDisinfectionDataShareService } from '../../../../../Helpers/load-disinfection-data-share.service';
import { combineLatest, Subscription, Subject } from 'rxjs';
import { BsModalService, BsModalRef } from 'ngx-bootstrap';
import { CountSheetComponent } from '../../../distribution/CountSheet/CountSheet.component';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { DatePipe, formatDate } from '@angular/common';
import { TimePickComponent } from '../../../time-pick/time-pick.component';
import { debug } from 'util';
import { DomSanitizer } from '@angular/platform-browser';

declare var $: any;
@Component({
  selector: 'app-decon-receive-lonar-items',
  templateUrl: './decon-receive-lonar-items.component.html',
  styleUrls: ['./decon-receive-lonar-items.component.css']
})
export class ReceiveLonarItemsComponent implements OnInit {
  @ViewChild('file') file: ElementRef;
  @ViewChild('datePicker') datePicker: ElementRef;

  imgurl: string = 'assets/images/upload-files.png';
  setaddForm: FormGroup;
  bsdatepickerConfig;
  SelectedFiles: any[] = [];
  subscriptionTimePicker: any[] = [];
  bsTimePickedModal: BsModalRef;
  barCodeChanged: Subject<string> = new Subject<string>();
  SetId;
  minPPMDate: Date;
  madPurchaseDate: Date = new Date();
  JsonData;
  subscription: Subscription;
  constructor(private cssdservice: CssdService, private formBuilder: FormBuilder,
    private storageAreaService: StorageAreaService,
    private alertservice: CommonAlertService,
    private homeService: HomeService,
    private loader: NgxSpinnerService,
    private fn: SingltonserviceService,
    private router: Router,
    private activeRoute: ActivatedRoute,
    public domSanitizer: DomSanitizer,
    private changeDetection: ChangeDetectorRef,
    private modalService: BsModalService,
    private datepipe: DatePipe,

  ) { }

  ngOnInit() {
    this.fn.UpdatePageTitle("Decontamination Area <i class='fa fa-angle-double-right'></i> <span class'sub-heading'>Receive Loaner Items</span>");
    this.subscription = this.fn.GetItemClickedImage().subscribe(imageData => {
      this.SelectedFiles = [];
      this.SelectedFiles.push(imageData.image);
      this.imgurl = imageData.image.imgUrl;
    });

    this.SetId = "9090";
    //this.fn.UpadteCSSDUserMenuVisibility(false); // To hide main menues
    this.addsetForm();
    this.bsdatepickerConfig = Object.assign({}, { containerClass: 'theme-dark-blue', dateInputFormat: 'DD-MM-YYYY hh:mm A' });
  }

  addsetForm(): any {
    this.setaddForm = this.formBuilder.group({

      AssociationId: [null],
      caseId: [null],
      CaseProcedureName: [null, Validators.required],
      CaseTime: [null, Validators.required],
      caseLocation: [null],
      Surgeon: [null],
      ORroom: [null],
      VendorName: [null, Validators.required],
      VendorEmailID: [null],
      VendorNumber: [null],
      VendorCompany: [null],
      Notes: [''],
    })
  }
  SaveData() {
    if (this.setaddForm.valid) {
      let formdata = new FormData();
      formdata.append("JsonString", JSON.stringify(this.setaddForm.value))
      if (this.SelectedFiles.length > 0) {
        formdata.append("LoanerFile", this.SelectedFiles[0], this.SelectedFiles[0].name)
      }

      this.cssdservice.SaveLonerItems(formdata).subscribe(resp => {
        this.loader.hide();
        if (resp.status == Status.Success) {
          this.alertservice.ShowSuccessAlert(resp.message);
          this.ClearData();
        }
        else {
          this.alertservice.ShowErrorAlert(resp.message);
        }
      });
    }
    else {
      let obj = this.setaddForm.controls;
      Object.keys(obj).map(
        function (e) {
          return obj[e]
        }
      ).forEach((ele) => {
        ele.markAsTouched();
      })
    }
  }

  ClearData() {
    this.setaddForm.reset();
    this.removeFile(this.SelectedFiles[0]);
    this.imgurl = 'assets/images/upload-files.png';
  }

  Reset(){
    
  }
  onValueChange() {
    if (this.setaddForm.get('CaseTime').valid && this.setaddForm.get('CaseTime').value != null && this.setaddForm.get('CaseTime').value != "") {
      const _combine = combineLatest(
        this.modalService.onHide
      ).subscribe(() => this.changeDetection.markForCheck());
      this.subscriptionTimePicker.push(
        this.modalService.onHide.subscribe(() => {
          let dateValue: Date = this.setaddForm.get('CaseTime').value;
          var hrs = this.homeService.CurrentTime.hrs;
          var min = this.homeService.CurrentTime.min;
          dateValue.setHours(hrs);
          dateValue.setMinutes(min);
          this.setaddForm.get('CaseTime').setValue(dateValue);
          this.datePicker.nativeElement.value = this.datepipe.transform(dateValue, 'dd-MM-yyyy hh:mm aa');
        })
      );
      this.bsTimePickedModal = this.modalService.show(TimePickComponent,
         {
          class: 'time_picker_model', backdrop: true,
          ignoreBackdropClick: true, keyboard: false
        });
    }
  }
  CaseIDValue() {
    this.SetId = this.setaddForm.value.caseId;
  }
  OnFileSelect() {
    var files: FileList = this.file.nativeElement.files;
    if (files != null && files.length > 0) {
      for (var i = 0; i < files.length; i++) {
        if (files[i].type == 'image/png' || files[i].type == 'image/jpg' || files[i].type == 'image/gif' || files[i].type == 'image/jpeg') {
          this.SelectedFiles.push(files[i]);
        }
        else {
          this.file.nativeElement.files[i] = null
        }
      }
    }
    if (this.SelectedFiles.length > 0) {
      this.SelectedFiles.forEach((ele: any) => {
        var reader = new FileReader();
        reader.onloadend = () => {
          ele.imgUrl = reader.result.toString();
        }
        reader.readAsDataURL(ele);
      })
    }
  }
  removeFile(file) {
    this.SelectedFiles.splice(this.SelectedFiles.indexOf(file), 1);
  }

}
