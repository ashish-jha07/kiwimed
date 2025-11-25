
import { Component, OnInit, ChangeDetectorRef, Input } from '@angular/core';
import { CssdService } from '../../../../../Services/cssd.service';
import { Status } from '../../../../../Models/response-model';
import { CommonAlertService } from '../../../../../Helpers/common-alert.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { combineLatest, Subscription } from 'rxjs';
import { BsModalService, BsModalRef } from 'ngx-bootstrap';
import { IncidentEntryModelComponent } from '../incident-entry-model/incident-entry-model.component';
import { SingltonserviceService } from '../../../../../Services/singltonservice.service';
import { ActivatedRoute } from '@angular/router';
import { HomeService } from '../../../../../Services/home.service';
import { UserService } from '../../../../../Services/user.service';

@Component({
  selector: 'app-incidents-list',
  templateUrl: './incidents-list.component.html',
  styleUrls: ['./incidents-list.component.css']
})
export class IncidentListComponent implements OnInit {
  incidentsList: any[] = [];
  incidentTypesList: any[] = [];
  userList: any[] = [];
  incidentsubscription: Subscription[] = [];
  bsModalRefDiscard: BsModalRef;
  UserPermision: any;
  @Input() listType: number; // 1- For Items , 2 For Equpments,3- For OR Module
  incidentType: number = 0;
  reportedBy: number = 0;
  reportedAt: number = 0;
  itemId = "";
  pageCount: number;
  pageNo: number = 1;
  totalItems:number; //total no of records
  pageLimit = 10;//Item Per page
  UserPermisionButton:any;
  constructor(
    private activeRoute: ActivatedRoute,
    private alert: CommonAlertService,
    private cssdService: CssdService,
    private loader: NgxSpinnerService,
    private modalService: BsModalService,
    private changeDetection: ChangeDetectorRef,
    private homeService: HomeService,
    private userservice: UserService,
    private fn: SingltonserviceService) {
    // this.UserPermision = fn.GetObjectByName('Incident_Reporting');
    this.UserPermisionButton=fn.GetObjectByMenuName('Incident Reporting');
  }

  ngOnInit() {
    this.getUsers();
    this.getIncidentTypes();
    this.getIncidentReport();
  }
  getIncidentReport(): any {
    this.loader.show();
    this.cssdService.GetIncidentReport(this.listType, this.incidentType, this.reportedBy, this.reportedAt, this.itemId,this.pageNo,this.pageLimit).subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {
        this.incidentsList = resp.data.list;
        this.totalItems = resp.data.totalCount;
      }
      else {
        this.incidentsList = [];
        this.alert.ShowErrorAlert(resp.message);
      }
    })
  }

  getIncidentTypes(): any {
    this.cssdService.GetIncidentTypes(this.listType).subscribe(resp => {
      if (resp.status == Status.Success) {
        this.incidentTypesList = resp.data;
      }
      else {
        this.incidentTypesList = [];
        this.alert.ShowErrorAlert(resp.message);
      }
    })
  }
  getUsers(): any {
    this.userservice.getActiveEditUsers(1, 0).subscribe(resp => {
      if (resp.status == Status.Success) {
        this.userList = resp.data;
      }
    })
  }

  OnSearch() {
    this.getIncidentReport();
  }
  Reset() {
    this.incidentType = 0;
    this.reportedBy = 0;
    this.reportedAt = 0;
    this.itemId = "";
    this.OnSearch();
  }
  CreateNew() {
    //const _combine = combineLatest(
    //  this.modalService.onHide

    //).subscribe(() => this.changeDetection.markForCheck());

    //this.incidentsubscription.push(
    //  this.modalService.onHide.subscribe(() => {
    //    this.getIncidentReport();
    //  })
    //);
    //const initialState = {
    //  // id: this.damagedEditData.id,
    //  header: "Add New Incident",
    //  incidentFor: this.listType,
    //};
    //this.bsModalRefDiscard = this.modalService.show(IncidentEntryModelComponent, { initialState, class: 'edit_damaged_modal' });
  }

  UpdateLocation(id) {
    //const _combine = combineLatest(
    //  this.modalService.onHide

    //).subscribe(() => this.changeDetection.markForCheck());

    //this.incidentsubscription.push(
    //  this.modalService.onHide.subscribe(() => {
    //    this.getIncidentReport();

    //  })
    //);
    //const initialState = {
    //  id: id,
    //  header: "Update Incedent"
    //};
    //this.bsModalRefDiscard = this.modalService.show(IncidentEntryModelComponent, { initialState, class: 'edit_damaged_modal' });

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
