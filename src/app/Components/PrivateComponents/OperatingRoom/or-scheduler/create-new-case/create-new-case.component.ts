import { TimePickComponent } from './../../../time-pick/time-pick.component';
import { Component, OnInit, ChangeDetectorRef, ViewChild, ElementRef } from '@angular/core';
import { TypeaheadMatch, BsModalRef } from 'ngx-bootstrap';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { CommonAlertService } from '../../../../../Helpers/common-alert.service';
import { SingltonserviceService } from '../../../../../Services/singltonservice.service';
import { PatientAssociationService } from '../../../../../Services/patientassociation.service';
import { ORSchedulerService } from '../../../../../Services/or-scheduler.service';
import { LocationTypeEnum } from '../../../../../Helpers/common-enum';
import { Status } from '../../../../../Models/response-model';
import { debounceTime, mergeMap, map, debounce } from 'rxjs/operators';
import { Subject, Observable, of } from 'rxjs';
import { combineLatest, Subscription } from 'rxjs';
import { BsModalService, ModalDirective } from 'ngx-bootstrap/modal';
import { HomeService } from '../../../../../Services/home.service';
import { DatePipe, formatDate } from '@angular/common';
import { NgxPrintModule } from 'ngx-print';

declare var $: any;

@Component({
  selector: 'app-create-new-case',
  templateUrl: './create-new-case.component.html',
  styleUrls: ['./create-new-case.component.css']
})
export class CreateNewCaseComponent implements OnInit {
  @ViewChild('datePicker') datePicker: ElementRef;
  @ViewChild('barcodeInput') barcodeInput: ElementRef
  @ViewChild('printButton') printButton: ElementRef
  isDirty: boolean = false;
  bsdatepickerConfig;
  addCaseForm: FormGroup
  UserPermision: any;
  otLocations: any = [];
  doctorsList: any = [];
  minDate: any = new Date();
  barcode;
  barCodeChanged: Subject<string> = new Subject<string>();
  itemsList: any[] = [];
  selectedItem: any;
  caseCartItems: any = [];
  otcomments: string;
  subscriptionTimePicker: any[] = [];
  bsTimePickedModal: BsModalRef;
  caseCartData: any = {};
  caseId: any;
  caseCartOldDetails: any = [];
  registerDate: any;
  time: Date = new Date();

  typeaheadLoading: boolean;
  typeaheadNoResults: boolean;
  dataSource: Observable<any>;
  constructor(
    private formBuilder: FormBuilder,
    private alertService: CommonAlertService,
    private router: Router,
    private loader: NgxSpinnerService,
    private fn: SingltonserviceService,
    private orSchedulerService: ORSchedulerService,
    private patientAssociationService: PatientAssociationService,
    private modalService: BsModalService,
    private changeDetection: ChangeDetectorRef,
    public homeService: HomeService,
    private datepipe: DatePipe,
    private activeRoute: ActivatedRoute,
    private alertservice: CommonAlertService,

  ) {
    this.dataSource = Observable.create((observer: any) => {
      // Runs on every search
      observer.next(this.barcode);
    })
      .pipe(
        mergeMap((token: string) => this.getItemsAsObservable(token))
      );
  }

  getItemsAsObservable(token: string): Observable<any> {
    if (token) {
      return this.orSchedulerService.FindItemsByNameForORScheduler(token, 1).pipe(map((resp: any) => {
        if (resp.data) {
          return resp.data.map((item: any) => {
            item.quantity = item.availableQuantity;
            return item;
          })
        }
      }))
    }
    else {
      return new Observable<any>();
    }
  }

  changeTypeaheadLoading(e: boolean): void {
    this.typeaheadLoading = e;
  }
  onTypeaHeadNoResults(event: boolean): void {
    this.typeaheadNoResults = event;
  }
  ngOnInit() {
    this.initilizeFilterForm();
    const routeparams = this.activeRoute.snapshot.params;
    this.caseId = routeparams.caseId;
    if (this.caseId) {
      this.caseCartOldDetails = JSON.parse(this.fn.GetKeyValueFromStorage('case-cart-request-details'));
      this.autoFillOldDetailsInEdit();
    }
    this.getDoctors();
    this.getOTLocations();
    this.bsdatepickerConfig = Object.assign({}, { containerClass: 'theme-dark-blue', dateInputFormat: 'DD-MM-YYYY hh:mm A' });

  }

  initilizeFilterForm(): any {
    let selectedLocation = '0';
    if (sessionStorage.getItem("OTLocationId"))
      selectedLocation = sessionStorage.getItem("OTLocationId");

    this.addCaseForm = this.formBuilder.group({
      Doctor: ['', Validators.required],
      OperationRoom: [selectedLocation, Validators.required],
      CaseDateTime: [new Date(), Validators.required],
      Priority: [''],
      CaseId: ['']
    })
  }

  getOTLocations(): any {
    this.patientAssociationService.getAllLocationsForDropDown(LocationTypeEnum.OTRoom).subscribe(resp => {
      if (resp.status == Status.Success) {
        this.otLocations = resp.data;
        if (this.caseId) { //auto fill location in edit mode
          let otLocation = this.otLocations.find(a => a.name == this.caseCartOldDetails.operatingRoom)
          if (otLocation) {
            this.addCaseForm.get('OperationRoom').setValue(otLocation.id);
          }
        }
      }
      else {
        this.alertService.ShowErrorAlert(resp.message);
      }
    })
  }

  getDoctors(): any {
    this.orSchedulerService.GetDoctors().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.doctorsList = resp.data;
      }
      else {
        this.alertService.ShowErrorAlert(resp.message);
      }
    })
  }

  autoFillOldDetailsInEdit() {
    this.addCaseForm.get('CaseId').setValue(this.caseId ? this.caseId : '');
    this.addCaseForm.get('Doctor').setValue(this.caseCartOldDetails.doctor);
    debugger;
    this.addCaseForm.get('CaseDateTime').setValue(this.caseCartOldDetails.surgery_Date);
    //this.addCaseForm.get('CaseDateTime').setValue(this.datepipe.transform(new Date(this.caseCartOldDetails.surgery_Date), this.homeService.SystemDateFormats.longDateFormatClient));
    this.addCaseForm.get('Priority').setValue(this.caseCartOldDetails.cart_Priority);
    this.otcomments = this.caseCartOldDetails.otComment;
    this.getCaseCartItems();
  }

  getCaseCartItems() {
    this.loader.show();
    this.orSchedulerService.FindItemsByNameForORScheduler(this.caseId, 2).subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {
        this.caseCartItems = resp.data;
      }
      else {
        this.caseCartItems = [];
      }
    });
  }

  onTextChanged() {
    if (this.barcode) {
      this.orSchedulerService.FindItemsByNameForORScheduler(this.barcode, 1).subscribe(resp => {
        this.itemsList = [];
        if (resp.status == Status.Success) {
          this.itemsList = resp.data;
          this.itemsList.forEach(item => item.quantity = item.availableQuantity);
        }
        else {
          this.itemsList = [];
        }
      });
    }
    else {
      this.itemsList = [];
    }
  }


  onclickverify() {

  }

  onItemNameChange(query: any) {
    this.barCodeChanged.next(this.barcode);
  }



  onSelect(event: TypeaheadMatch): void {
    this.isDirty = true;
    this.selectedItem = event.item;
    if (this) {
      this.processItem(this.selectedItem)
    }
  }

  processItem(item) {
    if (!this.checkItemAlreadyExist(item)) {
      this.caseCartItems.push(item);
    }
    else {
      this.alertService.ShowWarningAlert("Selected item already added in case cart.");
    }
    //this.addCaseForm.get('ItemName').setValue('');
    this.barcode = '';
  }

  checkItemAlreadyExist(item) {
    let existItem = this.caseCartItems.filter(a => a.barCode == item.barCode);
    if (existItem.length > 0) {
      return true;
    }
    else {
      return false;
    }
  }

  removeCartItem(item) {
    if (item) {
      this.caseCartItems.splice(this.caseCartItems.indexOf(item), 1);
    }
  }

  onSaveClick(saveType) {
    if (this.addCaseForm.valid) {
      if (this.caseCartItems.length == 0) {
        this.alertService.ShowErrorAlert("Please add at least one item in case cart requirement.");
        return;
      }
      let invalidQuantityItems = this.caseCartItems.filter(a => a.quantity == 0 || a.quantity > a.availableQuantity);
      if (invalidQuantityItems.length > 0) {
        this.alertService.ShowErrorAlert("Some items has invalid quantity or greater than available quantity.");
        return;
      }
      this.caseCartData = this.addCaseForm.value;
      this.caseCartData.CaseDateTime = this.caseCartData.CaseDateTime == null || this.caseCartData.CaseDateTime == '' ? '' : this.datepipe.transform(this.caseCartData.CaseDateTime, 'MM/dd/yyyy hh:mm a');
      this.caseCartData.Items = this.caseCartItems;
      this.caseCartData.OTComment = this.otcomments;
      if (saveType == 2) {
        let OTRoom = this.otLocations.find(a => a.id = this.caseCartData.OperationRoom);
        if (OTRoom) {
          this.caseCartData.OTRoomName = OTRoom.name;
        }
      }
      let formdata = new FormData();
      formdata.append("JsonData", JSON.stringify(this.caseCartData))
      this.orSchedulerService.SaveCaseCartRequest(formdata).subscribe(resp => {
        if (resp.status == Status.Success) {
          this.homeService.updateNotification();
          this.isDirty = false;
          this.caseCartData.CaseId = resp.data;
          this.alertService.ShowSuccessAlert(resp.message);
          if (saveType == 2) {
            setTimeout(()=> {
              debugger;
              this.printButton.nativeElement.click();
              this.router.navigateByUrl('/private/or-case-listing');
            }, 10)
          }
          else {
            this.router.navigateByUrl('/private/or-case-listing');
          }
          
        }
        else {
          this.alertService.ShowErrorAlert(resp.message);
        }
      });
    }
    else {
      let obj = this.addCaseForm.controls;
      Object.keys(obj).map(
        function (e) {
          return obj[e]
        }
      ).forEach((ele) => {
        ele.markAsTouched();
      })
    }
  }

  onValueChange() {
    if (this.addCaseForm.get('CaseDateTime').valid && this.addCaseForm.get('CaseDateTime').value != null && this.addCaseForm.get('CaseDateTime').value != "") {
      const _combine = combineLatest(
        this.modalService.onHide
      ).subscribe(() => this.changeDetection.markForCheck());
      this.subscriptionTimePicker.push(
        this.modalService.onHide.subscribe(() => {
          let dateValue: Date = this.addCaseForm.get('CaseDateTime').value;
          var hrs = this.homeService.CurrentTime.hrs;
          var min = this.homeService.CurrentTime.min;
          dateValue.setHours(hrs);
          dateValue.setMinutes(min);
          this.addCaseForm.get('CaseDateTime').setValue(dateValue);
          this.datePicker.nativeElement.value = this.datepipe.transform(dateValue, 'dd-MM-yyyy hh:mm aa');
        })
      );
      this.bsTimePickedModal = this.modalService.show(TimePickComponent
        , {
          class: 'time_picker_model', backdrop: true,
          ignoreBackdropClick: true, keyboard: false
        });
    }
  }

  onCancelClick() {
    this.router.navigateByUrl("/private/or-case-listing");
  }

  canDeactivate(): Observable<boolean> | boolean {
    if (this.isDirty) {
      return this.alertservice.PageLeaveConfirmation();
    }
    return true;
  }
}
