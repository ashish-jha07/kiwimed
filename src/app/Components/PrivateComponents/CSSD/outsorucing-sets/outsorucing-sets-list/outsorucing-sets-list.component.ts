
import { Component, OnInit, ChangeDetectorRef, Input } from '@angular/core';
import { CssdService } from '../../../../../Services/cssd.service';
import { Status } from '../../../../../Models/response-model';
import { CommonAlertService } from '../../../../../Helpers/common-alert.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { combineLatest, Subscription } from 'rxjs';
import { BsModalService, BsModalRef } from 'ngx-bootstrap';
import { SingltonserviceService } from '../../../../../Services/singltonservice.service';
import { ActivatedRoute } from '@angular/router';
import { HomeService } from '../../../../../Services/home.service';
import { UserService } from '../../../../../Services/user.service';
import { SetService } from '../../../../../Services/set.service';
import { environment } from '../../../../../../environments/environment';
import { FormGroup, FormBuilder } from '@angular/forms';
declare var $: any;
@Component({
  selector: 'app-outsorucing-sets-list',
  templateUrl: './outsorucing-sets-list.component.html',
  styleUrls: ['./outsorucing-sets-list.component.css']
})
export class OutSorucingSetsListComponent implements OnInit {
  setsList: any[] = [];
  departmentList: any[] = [];
  customersList: any[] = [];
  incidentsubscription: Subscription[] = [];
  bsModalRefDiscard: BsModalRef;
  UserPermision: any;
  filterForm: FormGroup
  pageCount: number;
  pageNo: number = 1;
  totalItems: number; //total no of records
  pageLimit = 10;//Item Per page
  baseurl = environment.reportBaseUrlExport;
  selectedSetId: number = 0;
  constructor(
    private setservice: SetService,
    private formBuilder: FormBuilder,
    private activeRoute: ActivatedRoute,
    private alert: CommonAlertService,
    private cssdService: CssdService,
    private loader: NgxSpinnerService,
    private modalService: BsModalService,
    private changeDetection: ChangeDetectorRef,
    public homeService: HomeService,
    private userservice: UserService,
    private fn: SingltonserviceService) {

  }

  ngOnInit() {
    this.initilizeFilterForm();
    this.getDepartments();
    this.getCustomers();
    this.getOutSourcingSets();
  }

  initilizeFilterForm(): any {
    this.filterForm = this.formBuilder.group({
      Id: [0],
      BarCode: [''],
      VendorName: [''],
      ItemName: [''],
      ItemType: [0],
      Department: [0],
      Customer: [0],
    })
  }

  getOutSourcingSets(): any {
    this.loader.show();
    let searchParams = this.filterForm.value;
    this.cssdService.GetOutSourcingSets(searchParams, this.pageNo, this.pageLimit).subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {
        this.setsList = resp.data.list;
        this.totalItems = resp.data.totalCount;
      }
      else {
        this.setsList = [];
        this.alert.ShowErrorAlert(resp.message);
      }
    })
  }

  getDepartments(): any {
    this.setservice.GetDepartments().subscribe(resp => {
      if (resp.status == Status.Success) {
        console.log(resp.data);
        this.departmentList = resp.data;
      }
      else {
        this.departmentList = [];
      }
    })
  }

  getCustomers(): any {
    this.setservice.GetCustomers().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.customersList = resp.data;
      }
      else {
        this.customersList = [];
      }
    })
  }
  onPrintLabelClick(id) {
    this.selectedSetId = id;
    $('#LabelPrintConfirmation').modal({
      backdrop: 'static',
      keyboard: false
    })
  }
  onPrintLabelClickMain(type) {
    if (type == 1) {
      this.onPrintLabelCode(this.selectedSetId);
    }
    else {
      this.cssdService.SaveOutSourcingSetSterilizationDetails(this.selectedSetId).subscribe(resp => {
        if (resp.status == Status.Success) {
          this.onPrintLabelCode(this.selectedSetId);
        }
        else {
          this.alert.ShowErrorAlert(resp.message);
        }
      })
    }
  }
  onPrintLabelCode(id) {
    $('#LabelPrintConfirmation').modal('hide');
    let refId = id - (id * 2) // converted into negative value to differentiate in print between outsorcing sets and normal items
    this.homeService.openPrintWindow("instrutrackapp:type=6&ref=" + refId + "&spec=''&printer=''&base=" + this.baseurl + "");
  }
  OnSearch() {
    this.getOutSourcingSets();
  }
  Reset() {
    this.initilizeFilterForm();
    this.OnSearch();
  }
  CreateNew() {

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
