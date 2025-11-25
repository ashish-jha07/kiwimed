
import { Component, OnInit, ChangeDetectorRef, Input, ElementRef, ViewChild } from '@angular/core';
import { NgxSpinnerService } from 'ngx-spinner';
import { CssdService } from '../../../../../Services/cssd.service';
import { Status } from '../../../../../Models/response-model';
import { CommonAlertService } from '../../../../../Helpers/common-alert.service';
import { HomeService } from '../../../../../Services/home.service';
import { Subject } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { BsModalService, BsModalRef } from 'ngx-bootstrap';
import { SetdetailCssdComponent } from '../../../../PrivateComponents/CSSD/connected-cssd/setdetail-cssd/setdetail-cssd.component';
declare var $: any
@Component({
  selector: 'app-sent-items',
  templateUrl: './sent-items.component.html',
  styleUrls: ['./sent-items.component.css']
})
export class SentItemsComponent implements OnInit {
  @ViewChild('barcodeInput') barcodeInput: ElementRef
  bsModalRefDiscard: BsModalRef;
  filterValues: any = {};
  itemsList: any = [];
  totalItems: number; //total no of records
  pageNo: number = 1;
  pageLimit = 50;//Item Per page
  scannedQuantity = 0;
  scannedIndividualItems: any = [];
  RequestItemsNotes: string = '';
  statusParams: any = {};
  selectedItem: any = {};
  selectedStatus: any = 0;
  barCodeChanged: Subject<string> = new Subject<string>();
  barcode;
  barcodeerror: string;
  isValidBarCode: boolean = false;
  constructor(
    private loader: NgxSpinnerService,
    private cssdService: CssdService,
    private alert: CommonAlertService,
    private homeService: HomeService,
    private modalService: BsModalService,
  ) {
    this.barCodeChanged.pipe(
      debounceTime(500), // wait .5 sec after the last event before emitting last event
    ).subscribe(model => {
      this.barcode = model;
      this.onTextChanged();
    });
  }
  ngOnInit() {
    this.getSentItemsList();
  }
  getSentItemsList(): any {
    this.loader.show();
    this.filterValues.RequestType = 4;
    this.filterValues.CurrentStatus = 0;
    this.filterValues.HospitalCode = 0;
    this.filterValues.ItemId = '';
    this.filterValues.PageNo = this.pageNo;
    this.filterValues.PageSize = this.pageLimit;
    this.cssdService.GetConnectedCSSDRequestedItems(this.filterValues).subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {
        this.itemsList = resp.data.list;
        console.log(this.itemsList)
        this.totalItems = resp.data.totalCount;
      }
      else {
        this.itemsList = [];
        this.alert.ShowErrorAlert(resp.message);
      }
    })
  }
  OnSearch() {
    this.getSentItemsList();
  }
  onNext(): void {
    this.pageNo++;
    this.OnSearch();
  }
  onPrev(): void {
    this.pageNo--;
    this.OnSearch()
  }
  OnRequestActionClick(item, status) {
    this.selectedItem = item;
    this.selectedStatus = status;
    this.RequestItemsNotes = '';
    this.scannedQuantity = 0;
    this.scannedIndividualItems = [];
    if (status == 6) {
      this.barcode = '';
      this.isValidBarCode = false;
      this.barcodeInput.nativeElement.focus();
      $("#ReceiveItemPopUp").modal({
        backdrop: 'static',
        keyboard: false
      });
    }
  }
  onBarCodeChange(query: string) {
    if (query.length > 5) {
      this.barCodeChanged.next(query);
    }
  }
  ShowInstrumentData(itemId) {
    const initialState = {
      setId: itemId
    };
    this.bsModalRefDiscard = this.modalService.show(SetdetailCssdComponent, { initialState, class: 'modal-lg modal-80' });
  }
  onTextChanged() {
    if (this.barcode != null && this.barcode != '') {
      this.loader.show();
      this.cssdService.ValidateReceiveItem(3, this.barcode, 2).subscribe(resp => {
        this.loader.hide();
        if (resp.status == Status.Success) {
          if (this.selectedItem.itemTypeId != 2) {
            if (this.selectedItem.barCode == resp.data.setBarCode) {
              this.isValidBarCode = true;
              this.scannedQuantity = this.scannedQuantity + 1;
            }
            else {
              this.barcodeerror = "Invalid Barcode.";
              this.barcode = '';
            }
          }
          else {
            if (this.selectedItem.itemId == resp.data.id) {
              if (!this.checkIndividualItemAlreadyScanned(resp.data.setBarCode)) {
                this.scannedQuantity = this.scannedQuantity + 1;
                this.scannedIndividualItems.push({ Barcode: resp.data.setBarCode });
                this.barcode = '';
              }
              else {
                this.barcodeerror = "Item Already Scanned.";
                this.barcode = '';
              }
              if (this.selectedItem.quantity == this.scannedQuantity) {
                this.isValidBarCode = true;
              }
            }
            else {
              this.barcodeerror = "Invalid Barcode.";
              this.barcode = '';
            }
          }
        }
        else {
          this.barcodeerror = resp.message;
          this.barcode = '';
        }
      })
    }
    else {
      this.barcodeerror = 'Please Scan a barcode';
    }
  }
  checkIndividualItemAlreadyScanned(barCode) {
    let items = this.scannedIndividualItems.filter(a => a.Barcode == barCode);
    if (items.length > 0) {
      return true;
    }
    else {
      return false;
    }
  }
  OnChangeItemStatus() {
    if (this.isValidBarCode) {
      this.statusParams.ItemId = this.selectedItem.barCode;
      this.statusParams.RequestId = this.selectedItem.requestId;
      this.statusParams.ItemTypeId = this.selectedItem.itemTypeId;
      this.statusParams.Status = this.selectedStatus;
      this.statusParams.Comment = this.RequestItemsNotes;
      this.cssdService.AcceptRequestedItem(this.statusParams).subscribe(resp => {
        if (resp.status == Status.Success) {
          this.getSentItemsList();
          $("#ReceiveItemPopUp").modal('hide');
          this.alert.ShowSuccessAlert(this.selectedStatus == 6 ? "Item received successfully." : "");
        }
        else {
          this.alert.ShowErrorAlert(resp.message);
        }
      })
    }
    else {
      this.alert.ShowErrorAlert("Please scan item to validate.");
    }
  }
}
