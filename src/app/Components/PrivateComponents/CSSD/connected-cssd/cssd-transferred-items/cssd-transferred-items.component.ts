import { Component, OnInit, ViewChild, ElementRef, ChangeDetectorRef } from '@angular/core';
import { NgxSpinnerService } from 'ngx-spinner';
import { CssdService } from '../../../../../Services/cssd.service';
import { Status } from '../../../../../Models/response-model';
import { CommonAlertService } from '../../../../../Helpers/common-alert.service';
import { HomeService } from '../../../../../Services/home.service';
import { combineLatest, Subscription, Subject } from 'rxjs';
import { BsModalService, BsModalRef } from 'ngx-bootstrap';
import { FormBuilder, FormGroup } from '@angular/forms';
@Component({
  selector: 'app-cssd-transferred-items',
  templateUrl: './cssd-transferred-items.component.html',
  styleUrls: ['./cssd-transferred-items.component.css']
})
export class CssdTransferredItemsComponent implements OnInit {
  filterForm: FormGroup;
  itemsList: any = [];
  hospitalsList: any = [];
  //Pagination
  pageCount: number;
  pageNo: number = 1;
  totalItems: number; //total no of records
  pageLimit = 50;//Item Per page
  incidentTypesubscription: Subscription[] = [];
  bsModalRefDiscard: BsModalRef;
  constructor(
    private loader: NgxSpinnerService,
    private cssdService: CssdService,
    private alert: CommonAlertService,
    private homeService: HomeService,
    private modalService: BsModalService,
    private changeDetection: ChangeDetectorRef,
    private formBuilder: FormBuilder,
  ) { }
  ngOnInit() {
    this.initializeForm();
    this.getHospitals();
    this.getTransferItemsList();
  }

  initializeForm() {
    this.filterForm = this.formBuilder.group({
      ItemId: [''],
      InventoryType: [0],
      DepartmentId: [0],
      CurrentStatus: [0],
      Status: [0],
      HospitalCode: [0],
    })
  }

  getHospitals(): any {
    this.cssdService.GetHospitals().subscribe(resp => {
      if (resp.status == Status.Success && resp.data) {
        this.hospitalsList = resp.data.filter(a => a.isCurrentHospital == false);
      }
      else {
        this.hospitalsList = [];
      }
    })
  }

  getTransferItemsList(): any {
    this.loader.show();
    let filterValues = this.filterForm.value;
    filterValues.PageNo = this.pageNo;
    filterValues.PageSize = this.pageLimit;
    this.cssdService.GetTransfredItemsReport(filterValues).subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {
        this.itemsList = resp.data.list;
        this.totalItems = resp.data.totalCount;
      }
      else {
        this.itemsList = [];
        this.alert.ShowErrorAlert(resp.message);
      }
    })
  }

  OnSearch() {
    this.getTransferItemsList();
  }

  OnReset() {
    this.initializeForm();
    this.OnSearch();
  }

  SetpageNO(pageno) {
    this.pageNo = pageno;
    this.OnSearch();
  }

  goToPage(n: number): void {
    this.pageNo = n;
    this.OnSearch();
  }

  onNext(): void {
    this.pageNo++;
    this.OnSearch();

  }
  onPrev(): void {
    this.pageNo--;
    this.OnSearch()
  }

}
