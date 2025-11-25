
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
import { InstrumentService } from '../../../../../Services/instrument.service';
import { SetService } from '../../../../../Services/set.service';
import { CategoryService } from '../../../../../Services/category.service';
import { FormGroup, FormBuilder } from '@angular/forms';
import { ImageType } from '../../../../../Models/ImageType';
declare var $: any

@Component({
  selector: 'app-central-inventory',
  templateUrl: './central-inventory.component.html',
  styleUrls: ['./central-inventory.component.css']
})
export class CentralInventoryComponent implements OnInit {
  filterForm: FormGroup;
  itemsList: any = [];
  departmentsList: any = [];
  statusList: any = [];
  hospitalsList: any = [];
  inventoryTypeList: any = [];
  RequestItemsNotes: '';
  //Pagination
  pageCount: number;
  pageNo: number = 1;
  totalItems: number; //total no of records
  pageLimit = 50;//Item Per page

  constructor(
    private formBuilder: FormBuilder,
    private instrumentservice: InstrumentService,
    private setService: SetService,
    private categoryService: CategoryService,
    private activeRoute: ActivatedRoute,
    private alert: CommonAlertService,
    private cssdService: CssdService,
    private loader: NgxSpinnerService,
    private modalService: BsModalService,
    private changeDetection: ChangeDetectorRef,
    private homeService: HomeService,
    private userservice: UserService,
    private fn: SingltonserviceService) {

  }

  ngOnInit() {
    this.initializeForm();
    this.getInventoryTypes();
    this.GetDepartments();
    this.getItemStatus();
    this.getHospitals();
    this.getItemsList();
  }

  initializeForm() {
    this.filterForm = this.formBuilder.group({
      ItemId: [''],
      InventoryType: [0],
      DepartmentId: [0],
      CurrentStatus: [0],
      HospitalCode: [0],
    })
  }


  
  getInventoryTypes(): any {
    this.instrumentservice.GetInventoryTypes().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.inventoryTypeList = resp.data;
      }
      else {
        this.inventoryTypeList = [];

      }
    })
  }

  OnRequestItems() {
    let selectedItems = this.itemsList.filter(a => a.selected);
    if (selectedItems.length == 0) {
      this.alert.ShowErrorAlert("Please select records to request.");
      return;
    }
    let invalidQuantityItems = selectedItems.filter(a => a.quantity == 0 || a.quantity > a.availableQuantity);
    if (invalidQuantityItems.length > 0) {
      this.alert.ShowErrorAlert("Some items has invalid quantity or greater than available quantity.");
      return;
    }

    this.RequestItemsNotes = '';
    $("#RequestItemsNotesPopUp").modal({
      backdrop: 'static',
      keyboard: false
    });
  }


  OnRequestItemsMain() {
    let selectedItems = this.itemsList.filter(a => a.selected);
    if (selectedItems.length == 0) {
      this.alert.ShowErrorAlert("Please select records to request.");
      return;
    }
    var requestedItems = [];
    for (var i = 0; i < selectedItems.length; i++) {
      requestedItems.push({
        ItemName: selectedItems[i].itemName, ItemId: selectedItems[i].barCode, ItemTypeId: selectedItems[i].itemTypeId, HospitalCode: selectedItems[i].hospitalCode, Remark: this.RequestItemsNotes,
        Quantity: selectedItems[i].quantity, ItemParentId: selectedItems[i].itemId, ItemInventoryType: selectedItems[i].inventoryType, ItemSpecification: selectedItems[i].specification
      })
    }
    let jsonToPost = JSON.stringify(requestedItems);
    this.cssdService.SaveRequestedItem(jsonToPost).subscribe(resp => {
      if (resp.status == Status.Success) {
        this.getItemsList();
        $("#RequestItemsNotesPopUp").modal('hide');
        this.alert.ShowSuccessAlert("Items request sent successfully.");
      }
      else {
        this.alert.ShowErrorAlert(resp.message);
      }
    })
  }


  getItemStatus(): any {
    this.cssdService.GetItemsStatus().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.statusList = resp.data;
      }
      else {
        this.statusList = [];
      }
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

  GetDepartments(): any {
    this.setService.GetDepartments().subscribe(resp => {
      if (resp.status == Status.Success) {
        console.log(resp.data);
        this.departmentsList = resp.data;
      }
      else {
        this.departmentsList = [];
      }
    })
  }

  getItemsList(): any {
    this.loader.show();
    let filterValues = this.filterForm.value;
    filterValues.PageNo = this.pageNo;
    filterValues.PageSize = this.pageLimit;

    this.cssdService.GetItemsForCentralInventoryFromAllHospitals(filterValues).subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {
        resp.data.list.forEach(item => item.availableQuantity = item.quantity);
        this.itemsList = resp.data.list;
        this.totalItems = resp.data.totalCount;
        this.loadItemsImages();
      }
      else {
        this.itemsList = [];
        this.alert.ShowErrorAlert(resp.message);
      }
    })
  }

  loadItemsImages() {
    for (var i = 0; i < this.itemsList.length; i++) {
      this.loadImage(this.itemsList[i]);
    }
  }
  loadImage(item) {
    if (!item.itemImageURL && item.itemImage && item.applicationApiURL) {
      this.homeService.GetDataByBaseURL(item.applicationApiURL + "/outerhome/getimageurl?type=" + (item.itemTypeId != 1 ? ImageType.Instruments : ImageType.Set) + "&filename=" + item.itemImage).subscribe(resp => {
        if (resp.status == Status.Success) {
          item.itemImageURL = resp.data;
        } else {
          item.itemImageURL = '';
        }
      })
    }
  }
  OnSearch() {
    this.getItemsList();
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
