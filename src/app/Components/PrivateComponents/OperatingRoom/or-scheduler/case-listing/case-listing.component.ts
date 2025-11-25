import { SetdetailCssdComponent } from './../../../CSSD/connected-cssd/setdetail-cssd/setdetail-cssd.component';
import { Component, OnInit, ChangeDetectorRef, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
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
import { combineLatest, Subscription } from 'rxjs';
import { DatePipe, formatDate } from '@angular/common';
import { TimePickComponent } from '../../../time-pick/time-pick.component';
declare var $: any;

@Component({
  selector: 'app-case-listing',
  templateUrl: './case-listing.component.html',
  styleUrls: ['./case-listing.component.css']
})
export class CaseListingComponent implements OnInit {
  @ViewChild('datePicker') datePicker: ElementRef;
  bsModalRefDiscard: BsModalRef;
  filterForm: FormGroup
  UserPermision: any;
  otLocations: any = [];
  doctorsList: any = [];
  schedulerlist: any = [];
 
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

  constructor(
    private datepipe: DatePipe,
    private changeDetection: ChangeDetectorRef,
    private modalService: BsModalService,
    private formBuilder: FormBuilder,
    private alertService: CommonAlertService,
    private router: Router,
    private loader: NgxSpinnerService,
    private fn: SingltonserviceService,
    public homeService: HomeService,
    private orSchedulerService: ORSchedulerService,
    private patientAssociationService: PatientAssociationService,
  ) { }

  ngOnInit() {
    this.initilizeFilterForm();
    this.getOTLocations();
    this.getDoctors();
    this.UserPermision = this.fn.GetObjectByName('OR Schedular');
    //this.objectlists = this.filterForm.value;
    console.log(this.objectlists.CartStatus);
    this.getCaseListing();

  }

  initilizeFilterForm(): any {
    this.filterForm = this.formBuilder.group({
      CaseId: [''],
      OperationRoom: [0],
      DoctorId: [0],
      CartStatus: [-1],
      SurgeryDate: ['']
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


  //show case listing on case list component
  getCaseListing(): any {
    this.loader.show();
    let filterValues = this.filterForm.value;
    filterValues.SurgeryDate = filterValues.SurgeryDate == null || filterValues.SurgeryDate == '' ? '' : this.datepipe.transform(filterValues.SurgeryDate, 'MM/dd/yyyy');
    filterValues.PageNo = this.pageNo;
    filterValues.PageSize = this.pageLimit;
    this.orSchedulerService.GetschedulerList(filterValues).subscribe(resp => {
      debugger;
      //this.orSchedulerService.GetschedulerList(this.objectlists.CaseId, this.objectlists.OperationRoom, this.objectlists.DoctorId, this.objectlists.CartStatus, this.objectlists.SurgeryDate, this.pageNo, this.pageLimit).subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {

        this.schedulerlist = resp.data;
        this.caselistdata = this.schedulerlist.item1;
        console.log("dd",this.caselistdata);

        this.totalItems = this.schedulerlist.item2;
        console.log("dff", this.schedulerlist)
      }
      else {
        this.alertService.ShowErrorAlert(resp.message);
      }
    })
  }


  showDetails(item) {
    this.caseid = item.caseId;
    var isVisible = item.showcaseDetails;
    if (!isVisible) {
      this.casesubdetaildata = [];
      this.getCaseSubDetails();
    }
    this.caselistdata.forEach(item => item.showcaseDetails = false);
    item.showcaseDetails = !isVisible;
  }


  SetpageNO(pageno) {
    this.pageNo = pageno;
    this.getCaseListing();
  }


  goToPage(n: number): void {
    console.log(n);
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

  getCaseSubDetails() {
    this.loader.show();
    this.orSchedulerService.GetCaseCartRequestedItems(this.caseid, 1).subscribe(resp => {
      this.loader.hide();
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

  showScannedIndividualItems(itemlist) {
    var isVisible = itemlist.showsubcartDetails;
    // this.casesubdetaildata.childItems.forEach(item => item.showsubcartDetails = false);
    itemlist.showsubcartDetails = !isVisible;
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
  onEditClick(item) {
    this.fn.SetKeyValueToStorage('case-cart-request-details', JSON.stringify(item));
    this.router.navigateByUrl("/private/edit-case-request/"+item.caseId);
  }

  onDeletePopup(caseId: string) {
    $('#DeleteConfirmation').modal('show');
    this.caseid = caseId
  }
  Delete(DeletedCaseId: string) {
    this.orSchedulerService.DeleteCaseCart(DeletedCaseId).subscribe(resp => {
      $('#DeleteConfirmation').modal('hide');
      if (resp.status == Status.Success) {
        this.homeService.updateNotification();
        this.alertService.ShowSuccessAlert("Case cart request deleted successfully");
        this.getCaseListing();
      }
    })


  }


}
