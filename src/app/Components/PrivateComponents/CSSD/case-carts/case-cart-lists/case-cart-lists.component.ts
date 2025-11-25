import { TimePickComponent } from './../../../time-pick/time-pick.component';
import { SetdetailCssdComponent } from './../../../CSSD/connected-cssd/setdetail-cssd/setdetail-cssd.component';
import { Component, ChangeDetectorRef, OnInit, ViewChild, ElementRef } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { CommonAlertService } from '../../../../../Helpers/common-alert.service';
import { SingltonserviceService } from '../../../../../Services/singltonservice.service';
import { PatientAssociationService } from '../../../../../Services/patientassociation.service';
import { ORSchedulerService } from '../../../../../Services/or-scheduler.service';
import { LocationTypeEnum } from '../../../../../Helpers/common-enum';
import { Status } from '../../../../../Models/response-model';
import { HomeService } from '../../../../../Services/home.service';
import { BsModalService, BsModalRef, ModalDirective } from 'ngx-bootstrap/modal';
import { combineLatest, Subscription, Subject } from 'rxjs';
import { DatePipe, formatDate } from '@angular/common';
import { debounceTime } from 'rxjs/operators';
import { StorageAreaService } from '../../../../../Services/storage-area.service';
declare var $: any;

@Component({
  selector: 'app-case-cart-lists',
  templateUrl: './case-cart-lists.component.html',
  styleUrls: ['./case-cart-lists.component.css']
})
export class CaseCartListsComponent implements OnInit {
  @ViewChild('datePicker') datePicker: ElementRef;
  @ViewChild('barcodeInput') barcodeInput: ElementRef
  barcode;
  barcodeerror: string;
  barCodeChanged: Subject<string> = new Subject<string>();
  selectedItem: any;
  bsModalRefDiscard: BsModalRef;
  filterForm: FormGroup
  UserPermision: any;
  otLocations: any = [];
  doctorsList: any = [];
  schedulerlist: any = [];
  bsdatepickerConfig;
  //Pagination
  pageCount: number;
  pageNo: number = 1;
  totalItems: number; //total no of records
  pageLimit = 10;//Item Per page
  total: any;
  objectlists: any = {};
  casesubdetaildata: any = [];
  caseid: any;
  caselistdata: any = [];
  subscriptionTimePicker: any[] = [];
  bsTimePickedModal: BsModalRef;
  show: boolean;
  typeid: any;
  constructor(
    private router: Router,
    private modalService: BsModalService,
    private formBuilder: FormBuilder,
    private alertService: CommonAlertService,
    private loader: NgxSpinnerService,
    private fn: SingltonserviceService,
    public homeService: HomeService,
    private orSchedulerService: ORSchedulerService,
    private patientAssociationService: PatientAssociationService,
    private changeDetection: ChangeDetectorRef,
    private storageAreaService: StorageAreaService,
    private datepipe: DatePipe
  ) { }

  ngOnInit() {
    this.initilizeFilterForm();
    this.getOTLocations();
    this.getDoctors();
    this.UserPermision = this.fn.GetObjectByName('OR Schedular');
    this.getCaseListing();
    this.barCodeChanged.pipe(
      debounceTime(500), // wait .5 sec after the last event before emitting last event
      //distinctUntilChanged(), // only emit if value is different from previous value
    ).subscribe(model => {
      this.barcode = model;
      this.onBarCodeChanged();
    });
  }

  initilizeFilterForm(): any {
    this.filterForm = this.formBuilder.group({
      CaseId: [''],
      OperationRoom: [0],
      DoctorId: [0],
      CartStatus: [-1],
      SurgeryDate: [''],
      Purchasedon: [null],

    })
  }
  getcasedetailpopup(itemId) {
    const initialState = {
      setId: itemId
    };
    this.bsModalRefDiscard = this.modalService.show(SetdetailCssdComponent, { initialState, class: 'modal-lg modal-80' });
  }
  getOTLocations(): any {
    this.patientAssociationService.getAllLocationsForDropDown(LocationTypeEnum.OTRoom).subscribe(resp => {
      if (resp.status == Status.Success) {
        this.otLocations = resp.data;
      }
      else {
        this.alertService.ShowErrorAlert(resp.message);
      }
    })
  }
  getCaseListing(): any {
    this.loader.show();
    let filterValues = this.filterForm.value;
    filterValues.SurgeryDate = filterValues.SurgeryDate == null || filterValues.SurgeryDate == '' ? '' : this.datepipe.transform(filterValues.SurgeryDate, 'MM/dd/yyyy');
    filterValues.PageNo = this.pageNo;
    filterValues.PageSize = this.pageLimit;
    this.orSchedulerService.GetschedulerList(filterValues).subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {
        this.schedulerlist = resp.data;
        this.caselistdata = this.schedulerlist.item1;
        this.totalItems = this.schedulerlist.item2;
      }
      else {
        this.alertService.ShowErrorAlert(resp.message);
      }
    })
    this.bsdatepickerConfig = Object.assign({}, { containerClass: 'theme-dark-blue', dateInputFormat: 'DD-MM-YYYY hh:mm A' });

  }
  showDetails(item) {
    this.caseid = item.caseId;
    var isVisible = item.showcaseDetails;
    if (!isVisible) {
      this.casesubdetaildata = [];
      this.getCaseSubDetails(this.caseid, item.cart_Status >= 2 ? 0 : 1);
    }
    this.caselistdata.forEach(item => item.showcaseDetails = false);
    item.showcaseDetails = !isVisible;
  }

  SetpageNO(pageno) {
    this.pageNo = pageno;
    this.getCaseListing();
  }

  goToPage(n: number): void {
    this.pageNo = n;
    this.getCaseListing();
  }

  onNext(): void {
    this.pageNo++;
    this.getCaseListing();

  }

  onPrev(): void {
    this.pageNo--;
    this.getCaseListing();
  }

  OnSearch() {
    this.pageNo = 1;
    this.getCaseListing();
  }
  Reset() {
    this.initilizeFilterForm();
    this.OnSearch();
  }
  getCaseSubDetails(caseid, typeid) {
    this.orSchedulerService.GetCaseCartRequestedItems(caseid, typeid).subscribe(resp => {
      if (resp.status == Status.Success) {
        this.casesubdetaildata = resp.data;
        this.casesubdetaildata.forEach(item => {
          if (item.childItems) {
            item.childItems = JSON.parse(item.childItems)
          }
          else {
            item.childItems = [];
          }
        });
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

  onPrepareCartClick(item) {
    this.orSchedulerService.UpdateCaseCartRequestStatus(item.caseId, 1).subscribe(resp => {
      if (resp.status == Status.Success) {
      }
    })
    sessionStorage.setItem('case-cart-details', JSON.stringify(item));
    this.router.navigateByUrl("/private/case-cart/case-cart-preparation");
  }

  onDispatchClick(item) {
    debugger
    this.barcode = '';
    this.selectedItem = item;
    $('#quantityConfirmation').modal('show');
    setTimeout(() => {
      this.barcodeInput.nativeElement.focus();
    }, 500);
  }

  onDispatch() {
    var data = {
      operatorId: this.fn.GetKeyValueFromStorage("OperatorBarCode"),
      receiverId: this.selectedItem.operatorId,
      locationId: this.fn.GetKeyValueFromStorage("CSSDLocation"),
      dispatchFrom: 1,
      CaseCartRequestId: this.selectedItem.id,
      CaseId: this.selectedItem.caseId
    };
    this.loader.show();
    this.orSchedulerService.DispatchCaseCart(data).subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {
        this.alertService.ShowSuccessAlert(resp.message);
      }
      else {
        this.alertService.ShowErrorAlert(resp.message);
      }
      this.getCaseListing();
    })
  }

  onBarCodeChanged() {
    if (this.barcode != null && this.barcode != '') {
      this.loader.show();
      this.storageAreaService.ValidateCartOrOperatorForDispatchItems(1, this.barcode).subscribe(resp => {
        this.loader.hide();
        if (resp.status == Status.Success) {
          var cartRow = resp.data[0]
          if (cartRow.typeId == 2) {
            $('#quantityConfirmation').modal('hide');
            this.selectedItem.operatorId = this.barcode;
            this.onDispatch();
          }
          else {
            this.barcodeerror = "Invalid Search Text";
          }
        }
        else {
          this.barcodeerror = resp.message;
        }
        this.barcode = '';
      });
    }
    else {
      this.barcodeerror = 'Please Scan a barcode';
    }

  }

  onBarCodeChange(query: string) {
    if (query.length > 5) {
      this.barCodeChanged.next(query);
    }
  }

  showScannedIndividualItems(itemlist) {
    var isVisible = itemlist.showsubcartDetails;
    itemlist.showsubcartDetails = !isVisible;
  }
}
