import { Component, OnInit } from '@angular/core';
import { CategoryService } from '../../../../Services/category.service';
import { InstrumentService } from '../../../../Services/instrument.service';
import { Status } from '../../../../Models/response-model';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { SetService } from '../../../../Services/set.service';
import { Router } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';
import { CaseCartInventoryService } from '../../../../Services/CaseCartInventory.service';

@Component({
  selector: 'app-CaseCart-list',
  templateUrl: './CaseCart-list.component.html',
  styleUrls: ['./CaseCart-list.component.css']
})
export class CartListComponent implements OnInit {
  setListForm: FormGroup
  instrumentStatusList: any;
  inventoryTypeList: any[];
  instrumentTypeList: any;
  statuslist: any[];
  specificationlistList: any[];
  categorylist: any;
  search = "";
  pageCount: number;
  pageno: number = 1;
  setlist: any[]=[];
  SearchString = "";
  loading = false;
  total; //total no of records
  limit = 10;//Item Per page
  settypelist: any;
  DepartmentList: any;
  UserPermision: any;
  CartTypeList: any;
  constructor(private categoryservice: CategoryService, private instrumentservice: InstrumentService, private formBuilder: FormBuilder,
    private alert: CommonAlertService, private setservice: SetService, private cartSaveService: CaseCartInventoryService,
    private router: Router,
    private loader: NgxSpinnerService,
    private fn: SingltonserviceService) {

    // this.UserPermision=fn.GetObjectByName('Sets');

    this.listSetForm();
  }
  ngOnInit() {
    this.GetSpecification();
    this.LoadAllSets()

  }
  listSetForm(): any {
    this.setListForm = this.formBuilder.group({

      LDimension: '',
      BDimension: '',
      HDimension: '',
      Shelfno: '',
      cartType: [0],
      search: ''
    })
  }
  UpdateSet(id) {
    this.router.navigateByUrl("/private/EditCaseCart/" + id)
  }



  Search() {
    this.LoadAllSets();
  }
  Reset() {
    this.listSetForm();
    this.LoadAllSets();
  }
  LoadAllSets(): any {
    this.loader.show();
    let value = this.setListForm.value;
    this.cartSaveService.GetAllCaseCart(value, this.pageno).subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {
        //alert(JSON.stringify(resp.data.list))
        //alert(JSON.stringify(resp.data.list.item1[0].barCode))
        this.setlist = resp.data.list.item1;
        this.total = resp.data.totalCount;

        // this.operators = resp.data.list;
        // this.pageCount = resp.data.pages;
      }
      else {
        this.alert.ShowErrorAlert(resp.message);
      }
    });
  }
  SetpageNO(pageno) {
    this.pageno = pageno;
    this.LoadAllSets();
  }
  goToPage(n: number): void {
    console.log(n);
    this.pageno = n;
    this.LoadAllSets();
  }
  onNext(): void {
    this.pageno++;
    this.LoadAllSets();
  }
  onPrev(): void {
    this.pageno--;
    this.LoadAllSets()
  }

  GetSpecification(): any {
    this.categoryservice.getCartType().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.CartTypeList = resp.data;
      }
      else {
        this.CartTypeList = [];
      }
    })
  }
}
