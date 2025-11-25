import { Component, OnInit, ViewChild, ElementRef, ChangeDetectorRef } from '@angular/core';
import { CssdService } from '../../../../Services/cssd.service';
import { StorageAreaService } from '../../../../Services/storage-area.service';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';
import { SetAssemblyDataService } from '../../../../Helpers/set-assembly-data.service';
import { Router, ActivatedRoute } from '@angular/router';
import { Status } from '../../../../Models/response-model';
import { HomeService } from '../../../../Services/home.service';
import { ImageType } from '../../../../Models/ImageType';
import { NgxSpinnerService } from 'ngx-spinner';
import { CountSheetComponent } from '../../distribution/CountSheet/CountSheet.component';
import { combineLatest, Subscription, Subject } from 'rxjs';
import { BsModalService, BsModalRef } from 'ngx-bootstrap';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { AssemblyStatusDataModel } from '../../../../Models/assembly-status-data-model';
import { validateConfig } from '@angular/router/src/config';
import { environment } from '../../../../../environments/environment';
import { Observable } from 'rxjs';
import { ActionButtons, KeyTypes } from '../../../../Helpers/common-enum';
declare var $: any
@Component({
  selector: 'app-validate-set-items',
  templateUrl: './validate-set-items.component.html',
  styleUrls: ['./validate-set-items.component.css']
})
export class ValidateSetItemsComponent implements OnInit {
  @ViewChild('barcodeInput') barcodeInput: ElementRef
  availableBarcode;
  damageBarcode;
  supplementaryBarcode;
  supplementaryChildBarcode;
  availableBarcodeerror: string;
  damageBarcodeerror: string;
  labelCode: string;
  currentItem: any = [];
  stockQtyError: string;
  assemblyStatus: any = new AssemblyStatusDataModel();
  imgUrl: string = 'assets/images/upload-files.png'
  availableBarCodeChanged: Subject<string> = new Subject<string>();
  damageBarCodeChanged: Subject<string> = new Subject<string>();
  supplementaryBarCodeChanged: Subject<string> = new Subject<string>();
  setProceedType: number = 1;
  baseurl = environment.reportBaseUrlExport;
  //Pagination
  pageCount: number;
  pageNo: number = 1;
  totalItems: number; //total no of records
  pageLimit = 10;//Item Per page
  isDirtyPage: boolean = false;
  outerBarCode: string = "";
  showSetItemsLoader: boolean = false;
  public onClose: Subject<boolean>;
  constructor(
    private cssdservice: CssdService,
    private storageAreaService: StorageAreaService,
    private alertservice: CommonAlertService,
    private dataShareService: SetAssemblyDataService,
    private router: Router,
    private homeService: HomeService,
    private loader: NgxSpinnerService,
    private fn: SingltonserviceService,
    private activeRoute: ActivatedRoute,
    private changeDetection: ChangeDetectorRef,
    private modalService: BsModalService,
    private elementRef: ElementRef,
    private _bsModalRef: BsModalRef
  ) { }

  ngOnInit() {

    this.currentItem.assemblyType = this.setProceedType;
    if (this.currentItem.isAlreadyProcessed != 1) {
      this.currentItem.isAlreadyProcessed = 1;
      this.loadSetItems();
    }
    this.LoadItemImage(this.currentItem, 1);

    this.availableBarCodeChanged.pipe(
      debounceTime(500), // wait .5 sec after the last event before emitting last event
    ).subscribe(model => {
      this.availableBarcode = model;
      this.onAvailableChanged();
    });

    this.damageBarCodeChanged.pipe(
      debounceTime(500), // wait .5 sec after the last event before emitting last event
    ).subscribe(model => {
      this.damageBarcode = model;
      this.onDamageChanged();
    });

    this.supplementaryBarCodeChanged.pipe(
      debounceTime(500),
    ).subscribe(model => {
      this.supplementaryBarcode = model;
      this.onSupplementaryBarCodeChange();
    });

    this.onClose = new Subject();
  }

  ngAfterViewInit() {
    setTimeout(() => { if (this.barcodeInput) { this.barcodeInput.nativeElement.focus() } }, 0);

    //(<HTMLElement>document.querySelector('body'))
    //  .addEventListener('keyup', this.registerDocumentKeyUpEvent.bind(this));

    //(<HTMLElement>document.querySelector('body'))
    //  .addEventListener('keypress', this.registerDocumentKeyPressEventForActions.bind(this));
  }

  loadSetItems() {
    this.showSetItemsLoader = true;
    this.cssdservice.GetSetItems(this.currentItem.id, this.setProceedType).subscribe(resp => {
      this.showSetItemsLoader = false;
      if (resp.status == Status.Success) {
        //if (resp.data.length > 0) {
        this.currentItem.setItems = resp.data;
        this.totalItems = this.currentItem.setItems.length;
        this.CalculateAssemblyStatus();
        //}
        //else {
        //  this.alertservice.ShowErrorAlert("Items does not exist in this set. Please add items and try again.");
        //  this.router.navigateByUrl("/private/control-packing/assembly-packing");
        //}
      }
      else {
        this.alertservice.ShowErrorAlert(resp.message);
      }
    })
  }

  onAvailableChanged() {
    if (this.availableBarcode != null && this.availableBarcode != '') {
      this.loader.show();
      this.cssdservice.VarifyInstrument(this.currentItem.itemId, this.availableBarcode, this.currentItem.id).subscribe(resp => {
        this.loader.hide();
        if (resp.status == Status.Success) {
          var isItemExist = this.checkSetChildItemExist(resp.data.barCode);
          if (isItemExist) {
            this.updateAvailableItem(resp.data.barCode);
          }
          else {
            this.alertservice.ShowWarningAlert("Scanned item doesn't belong to set.")
          }
        }
        else {
          this.alertservice.ShowWarningAlert("Invalid Barcode.");//resp.message;
        }
        this.availableBarcode = '';
      });
    }
    else {
      this.alertservice.ShowWarningAlert('Please Scan a barcode');
    }
  }

  onDamageChanged() {
    if (this.damageBarcode != null && this.damageBarcode != '') {
      this.loader.show();
      this.cssdservice.VarifyInstrument(this.currentItem.itemId, this.damageBarcode, this.currentItem.id).subscribe(resp => {
        this.loader.hide();
        if (resp.status == Status.Success) {
          var isItemExist = this.checkSetChildItemExist(resp.data.barCode);
          if (isItemExist) {
            this.updateDamageItem(resp.data.barCode);
          }
          else {
            this.alertservice.ShowWarningAlert("Scanned item doesn't belong to set.");
          }
        }
        else {
          this.alertservice.ShowWarningAlert("Invalid Barcode.");
        }
        this.damageBarcode = '';
      });
    }
    else {
      this.alertservice.ShowWarningAlert('Please Scan a barcode');
    }
  }

  onSupplementaryChanged(parentItem, childItem) {
    if (this.supplementaryBarcode) {
      this.loader.show();
      this.cssdservice.GetItemRecordByBarCode(this.supplementaryBarcode).subscribe(resp => {
        this.loader.hide();
        if (resp.status == Status.Success && resp.data != null) {
          var isItemExist = this.checkItemExistForSupplementary(childItem.id, resp.data.barcode);
          if (!isItemExist) { // check that same item already scanned  or not
            if (resp.data.inventoryTypeId == parentItem.inventoryTypeId && resp.data.id == parentItem.id) { // check that belong from same parent or not
              if (resp.data.statusId == 1) { // check item status that available or not
                this.updateSupplementaryItem(resp.data.barcode);
              }
              else {  // check item status that available or not
                this.alertservice.ShowWarningAlert("Item not marked as available. Please scan another item.");
                childItem.supplementaryBarCode = '';
              }
            }
            else { // check that belong from same parent or not
              this.alertservice.ShowWarningAlert("Wrong Item Scanned.");
              childItem.supplementaryBarCode = '';
            }
          }
          else { // check that same item already scanned  or not
            this.alertservice.ShowWarningAlert("Scanned item already exist in set.");
            childItem.supplementaryBarCode = '';
          }
        }
        else {
          if (!resp.message) {
            this.alertservice.ShowWarningAlert("Invalid barcode");
          }
          else {
            this.alertservice.ShowWarningAlert(resp.message);
          }
          childItem.supplementaryBarCode = '';
        }
      });
    }
    else {
      this.alertservice.ShowWarningAlert('Please Scan a barcode');
      childItem.supplementaryBarCode = '';
    }
  }

  onAvailableBarCodeChange(query: string) {
    this.isDirtyPage = true;
    if (query.length > 5) {
      this.availableBarCodeChanged.next(query);
    }
  }

  onDamageBarCodeChange(query: string) {
    this.isDirtyPage = true;
    if (query.length > 5) {
      this.damageBarCodeChanged.next(query);
    }
  }

  onSupplementaryBarCodeChange(childBarCode: string = "") {
    var currentItem = this.getSetItem(childBarCode);
    this.isDirtyPage = true;
    if (currentItem) {
      var childItem = this.findSetChildItem(currentItem, childBarCode);
      if (childItem) {
        this.supplementaryBarcode = childItem.supplementaryBarCode;
        this.supplementaryChildBarcode = childBarCode;
        this.onSupplementaryChanged(currentItem, childItem);
      }
    }
  }
  getSetItem(itemBarCode) {
    if (!this.currentItem.setItems) {
      return;
    }
    var itemRow = this.currentItem.setItems.find(a => a.childItems.some(item => item.barCode === itemBarCode));
    if (itemRow) {
      return itemRow;
    }
    return null;
  }
  checkItemExistForSupplementary(currentChildId, itemBarCode) {
    if (!this.currentItem.setItems) {
      return;
    }
    var itemRow = this.currentItem.setItems.find(a => a.childItems.some(item => item.barCode === itemBarCode || (item.supplementaryBarCode === itemBarCode && item.id != currentChildId)));
    if (itemRow) {
      return true;
    }
    return false;
  }
  findSetChildItem(parentItem: any, childBarCode: string) {
    var itemRow = parentItem.childItems.find(a => a.barCode == childBarCode);
    return itemRow;
  }
  checkSetChildItemExist(itemBarCode) {
    if (this.getSetItem(itemBarCode)) {
      return true;
    }
    else {
      return false;
    }
  }
  updateAvailableItem(itemBarCode) {
    var parentItem = this.getSetItem(itemBarCode)
    if (!parentItem) {
      return;
    }
    var childRow = this.findSetChildItem(parentItem, itemBarCode);
    if (!childRow) {
      return;
    }
    if (childRow.itemStatus == 2) {
      childRow.itemStatus = 1;
      parentItem.available += 1;
      this.updateMissingAndUnmarkedItem(parentItem);
      this.CalculateAssemblyStatus();
    }
    else {
      this.alertservice.ShowWarningAlert("Item Already Scanned.");
    }
  }
  updateDamageItem(itemBarCode) {
    var parentItem = this.getSetItem(itemBarCode)
    if (!parentItem) {
      return;
    }
    var childRow = this.findSetChildItem(parentItem, itemBarCode);
    if (!childRow) {
      return;
    }
    if (childRow.itemStatus == 2) {
      childRow.itemStatus = 3;
      parentItem.damage += 1;
      this.updateMissingAndUnmarkedItem(parentItem);
      this.CalculateAssemblyStatus();
    }
    else {
      this.alertservice.ShowWarningAlert("Item Already Scanned.");
    }
  }
  updateSupplementaryItem(itemBarCode) {
    var parentItem = this.getSetItem(this.supplementaryChildBarcode)
    if (!parentItem) {
      return;
    }
    var childRow = this.findSetChildItem(parentItem, this.supplementaryChildBarcode);
    if (!childRow) {
      return;
    }
    if (childRow.itemStatus == 2 || childRow.itemStatus == 3) {
      childRow.supplementaryBarCode = itemBarCode;
      childRow.itemOrignalStatus = childRow.itemStatus;
      childRow.itemStatus = 4;
      parentItem.subsititutes += 1;
      this.updateMissingAndUnmarkedItem(parentItem);
      this.CalculateAssemblyStatus();
    }
    else {
      this.alertservice.ShowWarningAlert("Item Already Scanned.");
      childRow.supplementaryBarCode = '';
    }
  }

  updateMissingAndUnmarkedItem(parentItem) {
    if (parentItem.missing > 0) {
      parentItem.missing += -1;
    }
    else if (parentItem.unmarked > 0) {
      parentItem.unmarked += -1;
    }
  }

  CalculateAssemblyStatus() {
    this.assemblyStatus.TotalRequired = this.calculateAssemblyStatusSum("quantity");
    this.assemblyStatus.Available = this.calculateAssemblyStatusSum("available");
    this.assemblyStatus.Damaged = this.calculateAssemblyStatusSum("damage");
    this.assemblyStatus.Missing = this.calculateAssemblyStatusSum("missing");
    this.assemblyStatus.Unmarked = this.calculateAssemblyStatusSum("unmarked");
    this.assemblyStatus.Subsititutes = this.calculateAssemblyStatusSum("subsititutes");
    this.assemblyStatus.TotalAssembled = this.assemblyStatus.Available + this.assemblyStatus.Damaged + this.assemblyStatus.Unmarked + this.assemblyStatus.Subsititutes;
  }

  calculateAssemblyStatusSum(propName) {
    var sum = this.currentItem.setItems.reduce((prev, curr) => prev + curr[propName], 0);
    if (sum)
      return sum;
    return 0;
  }
  onParentSetItemRowClick(parentItem) {
    // if (parentItem.inventoryTypeId != 2) {
    var isVisible = parentItem.isVisible;
    if (!isVisible) // load item image
      this.LoadItemImage(parentItem, 2);
    else // load set image
      this.LoadItemImage(this.currentItem, 1);

    this.currentItem.setItems.forEach(item => item.isVisible = false);
    parentItem.isVisible = !isVisible;
    // }
  }

  LoadItemImage(currentItem, itemTypeId) {
    if (!currentItem.imageURL) {
      this.homeService.GetImageUrl(itemTypeId != 1 ? ImageType.Instruments : ImageType.Set, currentItem.imageName).subscribe(resp => {
        if (resp.status == Status.Success) {
          this.imgUrl = resp.data;
          currentItem.imageURL = resp.data;
        }
        else {
          this.imgUrl = 'assets/images/upload-files.png'
        }
      })
    }
    else {
      this.imgUrl = currentItem.imageURL;
    }

    //if (currentItem.imageName) {
    //  this.imgUrl = currentItem.imageName;
    //}
    //else {
    //  this.imgUrl = 'assets/images/upload-files.png'
    //}
  }
  SaveData() {
    if (this.assemblyStatus.Missing > 0) {
      let message = this.assemblyStatus.Missing == 1 ? "1 item is still missing, do you want to still proceed?" : this.assemblyStatus.Missing + " items are still missing, do you want to still proceed?";
      if (!confirm(this.assemblyStatus.Missing + " items are still missing, do you want to still proceed?")) {
        return;
      }
    }
    this.onClose.next(this.currentItem);
    this._bsModalRef.hide();
    //if (this.itemInventoryTypeId == 2) {
    //  if (parseInt(this.currentItem.stockQty) == 0) {
    //    this.alertservice.ShowErrorAlert("Quantity should be not 0, blank or null");
    //    return;
    //  }
    //  else if (parseInt(this.currentItem.stockQty) > parseInt(this.currentItem.availableQty)) {
    //    this.alertservice.ShowErrorAlert("Quantity should not be greater than available quantity");
    //    return;
    //  }
    //}
    //if (this.setProceedType == 2)//  SET TAGGING
    //{
    //  this.currentItem.setItems.forEach(item => item.childItems.forEach(a => a.itemStatus = 1)); // change item status as available in case of set tagging
    //}
    //this.currentItem.items = this.currentItem.setItems
    //this.currentItem.locationID = this.fn.GetKeyValueFromStorage("ControlLocation"),
    //  this.loader.show();
    //this.cssdservice.SaveSetAssemblyData(this.currentItem).subscribe(resp => {
    //  this.loader.hide();
    //  if (resp.status == Status.Success) {
    //    this.currentItem.detailId = resp.data;
    //    if (callFrom == 3) {
    //      this.ViewLabelCode();
    //    }
    //    else if (callFrom == 2) {
    //      this.ViewCountSheet();
    //    }
    //    else {
    //      this.alertservice.ShowSuccessAlert(resp.message);
    //      if (this.itemTypeId == 1) { // Print Count Sheet
    //        this.homeService.openPrintWindow("instrutrackapp:type=2&ref=" + this.currentItem.detailId + "&spec=''&printer=''&base=" + this.baseurl + "");
    //        //window.open("instrutrackapp:type=2&ref=" + this.currentItem.detailId + "&spec=''&printer=''&base=" + this.baseurl + "", "_blank");
    //      }
    //      this.homeService.openPrintWindow("instrutrackapp:type=6&ref=" + this.currentItem.detailId + "&spec=''&printer=''&base=" + this.baseurl + "");
    //      this.isDirtyPage = false;
    //      this.router.navigateByUrl("/private/control-packing/assembly-packing");
    //    }
    //  }
    //  else {
    //    this.alertservice.ShowErrorAlert(resp.message);
    //  }
    //})
  }

  ChangeSetItemQuantity(setItemRow, property, quantity) {
    if (quantity == 1) {
      var availableQuantity = setItemRow['available'];
      if (availableQuantity == 0) {
        return;
      }
      setItemRow['available'] += -1;
    }
    else {
      var currentPropValue = setItemRow[property];
      if (currentPropValue == 0) {
        return;
      }
      setItemRow['available'] += 1;
    }
    setItemRow[property] += quantity;
    this.CalculateAssemblyStatus();
  }

  SetUnMarkedIndividualItem(setItemRow, property, quantity) {
    if (quantity == 1) {
      var missingQuantity = setItemRow['missing'];
      if (missingQuantity == 0) {
        return;
      }
      setItemRow['missing'] += -1;
    }
    else {
      var currentPropValue = setItemRow[property];
      if (currentPropValue == 0) {
        return;
      }
      setItemRow['missing'] += 1;
    }
    setItemRow[property] += quantity;
    this.CalculateAssemblyStatus();
  }

  onSetStockQuantityChange(setItemRow) {
    var totalQuantity = isNaN(parseInt(setItemRow['quantity'])) ? 0 : parseInt(setItemRow['quantity']);
    var availableQuantity = isNaN(parseInt(setItemRow['availablestock'])) ? 0 : parseInt(setItemRow['availablestock']);
    if (availableQuantity > totalQuantity) {
      setItemRow['available'] = 0;
      setItemRow['missing'] = totalQuantity;
      setItemRow.errormessage = "Maximum Available Quantity is " + totalQuantity;
      setItemRow['availablestock'] = 0;
    }
    else {
      setItemRow['available'] = availableQuantity;
      setItemRow['missing'] = totalQuantity - availableQuantity
      setItemRow.errormessage = "";
    }
    this.CalculateAssemblyStatus();
  }


  SetpageNO(pageno) {
    this.pageNo = pageno;
  }
  goToPage(n: number): void {
    this.pageNo = n;
  }

  onNext(): void {
    this.pageNo++;
  }

  onPrev(): void {
    this.pageNo--;
  }

  canDeactivate(): Observable<boolean> | boolean {
    if (this.isDirtyPage) {
      return this.alertservice.PageLeaveConfirmation();
    }
    return true;
  }

  onScanButtonScan(buttonBarCode) {
    if (buttonBarCode) {
      //if (buttonBarCode == ActionButtons.Done) {
      //  this.SaveSetData(1);
      //}
      //else if (buttonBarCode == ActionButtons.CountSheet) {
      //  this.SaveSetData(2);
      //}
      //else if (buttonBarCode == ActionButtons.Label) {
      //  this.SaveSetData(3);
      //}
    }
  }
}
