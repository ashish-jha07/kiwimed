import { Component, OnInit } from '@angular/core';
import { FormGroup, FormBuilder } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { NgxSpinnerService } from 'ngx-spinner';
import { Status } from '../../../../../Models/response-model';
import { CommonAlertService } from '../../../../../Helpers/common-alert.service';
import { InstrumentService } from '../../../../../Services/instrument.service';
import { SetService } from '../../../../../Services/set.service';
import { Router } from '@angular/router';
import { UserService } from '../../../../../Services/user.service';
import { Location } from '@angular/common';
import { HomeService } from '../../../../../Services/home.service';
import { OperationRoomService } from '../../../../../Services/OperationRoom.service';
import { SetdetailCssdComponent } from './../../../CSSD/connected-cssd/setdetail-cssd/setdetail-cssd.component';
import { BsModalService, BsModalRef } from 'ngx-bootstrap';
@Component({
  selector: 'app-or-received-carts-list',
  templateUrl: './or-received-carts-list.component.html',
  styleUrls: ['./or-received-carts-list.component.css']
})
export class ORReceivedCartsListComponent implements OnInit {
  bsModalRefDiscard: BsModalRef;
  filterForm: FormGroup;
  bsdatepickerConfig: { containerClass: string; };
  cartsList: any = [];
  itemsList: any = [];
  errormsg: string;

  //Pagination
  pageCount: number;
  pageNo: number = 1;
  totalItems: number; //total no of records
  pageLimit = 10;//Item Per page

  constructor(private formBuilder: FormBuilder, private datepipe: DatePipe, private loader: NgxSpinnerService,
    private alert: CommonAlertService, private operatingroomservice: OperationRoomService, private setservice: SetService,
    private router: Router, private userservice: UserService, private location: Location, public homeService: HomeService, private modalService: BsModalService) { }

  ngOnInit() {
    this.loadForm();
    this.getReceivedCarts();
    this.bsdatepickerConfig = Object.assign({}, { containerClass: 'theme-dark-blue' });

  }
  loadForm(): any {
    this.filterForm = this.formBuilder.group({
      CartId: [''],
      From: [new Date(new Date().setDate(new Date().getDate() - 7))],
      To: [new Date()],
    })
  }

  completeCart(item) {
    sessionStorage.setItem('received-cart-details', JSON.stringify(item));
    this.router.navigateByUrl("/private/or-complete-received-cart")
  }

  getReceivedCarts(): any {
    this.loader.show();
    var value = this.filterForm.value;
    value.From = value.From == null || value.From == '' ? '' : this.datepipe.transform(value.From, 'MM/dd/yyyy');
    value.To = value.To == null || value.To == '' ? '' : this.datepipe.transform(value.To, 'MM/dd/yyyy');
    value.Page = this.pageNo;
    value.PageSize = this.pageLimit;
    //let value=this.setReportForm.value;
    this.operatingroomservice.GetOTReceivedCarts(value).subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {
        this.cartsList = resp.data.list;
        this.totalItems = resp.data.totalCount;
      }
      else {
        this.alert.ShowErrorAlert(resp.message);
      }
    });

  }

  getCartItems(dispatchCartId) {
    this.operatingroomservice.GetCartItems(dispatchCartId).subscribe(resp => {
      if (resp.status == Status.Success) {
        this.itemsList = resp.data;

      }
      else {
        this.alert.ShowErrorAlert(resp.message);
      }
    })
  }

  showItemsDetails(item) {
    var isVisible = item.showItemsDetails;
    if (!isVisible) {
      this.itemsList = [];
      this.getCartItems(item.id);
    }
    this.cartsList.forEach(item => item.showItemsDetails = false);
    item.showItemsDetails = !isVisible;
  }

  showSetItemsDetails(itemId) {
    const initialState = {
      setId: itemId
    };
    this.bsModalRefDiscard = this.modalService.show(SetdetailCssdComponent, { initialState, class: 'modal-lg modal-80' });
  }

  OnSearch() {
    var value = this.filterForm.value;
    if ((value.From == null || value.From == '') && (value.To != null && value.To != '')) {
      this.alert.ShowErrorAlert('Please Select From Date first');
      this.filterForm.get('To').setValue('');
    }
    if ((new Date(value.To)) < new Date(value.From)) {
      if (value.To == null || value.To == "") {
        this.getReceivedCarts();
      }
      else {
        this.errormsg = "To date should be Greater than From date";

      }
    }
    else {
      this.getReceivedCarts();
    }
  }

  OnReset() {
    this.loadForm();
    this.OnSearch();
    this.errormsg = '';
  }

  SetpageNO(pageno) {

    this.pageNo = pageno;
    this.OnSearch();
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
