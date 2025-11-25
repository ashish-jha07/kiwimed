import { Component, OnInit, Inject } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Status } from '../../../../../Models/response-model';
import { CommonAlertService } from '../../../../../Helpers/common-alert.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { SingltonserviceService } from '../../../../../Services/singltonservice.service';
import { HomeService } from '../../../../../Services/home.service';
import { CssdService } from '../../../../../Services/cssd.service';
import { Router, ActivatedRoute } from '@angular/router';
import { DOCUMENT } from '@angular/platform-browser';

@Component({
  selector: 'cssd-dashboard-department-items',
  templateUrl: './cssd-dashboard-department-items.component.html',
  styleUrls: ['./cssd-dashboard-department-items.component.css']
})
export class CSSDDashboardDepartmentItemsComponent implements OnInit {
  itemsList: any[] = [];
  currentDepartment: any = [];
  barcode: string = '';
  departmentId: number = 1;
  pageCount: number;
  pageNo: number = 1;
  totalItems: number; //total no of records
  pageLimit = 20;//Item Per page
  constructor(private fb: FormBuilder,
    public homeService: HomeService,
    private alert: CommonAlertService,
    private cssdService: CssdService,
    private loader: NgxSpinnerService,
    private router: Router,
    private activeRoute: ActivatedRoute,
    private fn: SingltonserviceService) {
    this.router.routeReuseStrategy.shouldReuseRoute = () => false;
  }


  ngOnInit() {
    let queryparams: any = this.activeRoute.snapshot.queryParamMap;
    this.barcode = queryparams.params.barCode;
    if (!this.barcode)
      this.barcode = '';
    this.currentDepartment = JSON.parse(this.fn.GetKeyValueFromStorage("CSSDSelectedDepartment"));
    if (!this.currentDepartment) {
      this.router.navigateByUrl(`/private/cssd-dashboard`);
    }
    this.departmentId = this.currentDepartment.id
    this.getDepartmentItems();
  }


  getDepartmentItems(): any {
    this.loader.show();
    this.cssdService.GetDashBoardItemsDetail(this.currentDepartment.id, this.barcode, this.pageNo, this.pageLimit).subscribe(resp => {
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
    this.getDepartmentItems();
  }

  SetpageNO(pageno) {
    this.pageNo = pageno;
    this.OnSearch();
  }

  changeRouteOnClick(id, typeid) {
    if (typeid == 1) {
      this.router.navigateByUrl("/private/setedit/" + id)
    } else {
      this.router.navigateByUrl("/private/instrumentedit/" + id)
    }
  }

  onIncidentCodeClick(incidentCode, incidentId) {
    if (incidentCode.includes("MS")) {
      this.router.navigateByUrl("/private/missingEdit?id=" + incidentId)
    }
    else {
      this.router.navigateByUrl("/private/editDamaged?damagedId=" + incidentId)
    }
  }

  goToPage(n: number): void {
    console.log(n);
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
