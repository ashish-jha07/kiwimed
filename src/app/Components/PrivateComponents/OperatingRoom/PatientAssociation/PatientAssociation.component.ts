import { Component, OnInit, ChangeDetectorRef, ViewChild, ElementRef } from '@angular/core';
import { PatientAssociationService } from '../../../../Services/patientassociation.service';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { Router, ActivatedRoute } from '@angular/router';
import { Status } from '../../../../Models/response-model';
import { Console } from '@angular/core/src/console';
import { retry } from 'rxjs/operators';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';
import { Observable } from 'rxjs';
// import { element, $ } from 'protractor';
import { NgxSpinnerService } from 'ngx-spinner';
import { UserService } from '../../../../Services/user.service';
import { NotificationHubService } from '../../../../Helpers/notification-hub.service';

import { BsModalService } from 'ngx-bootstrap';
import { combineLatest, Subscription } from 'rxjs';
import { OTPatientAssociationModalComponent } from '../../PatientAssociation/otpatient-association-modal/otpatient-association-modal.component';
import { SetService } from '../../../../Services/set.service';

declare var $: any
@Component({
  selector: 'app-PatientAssociation',
  templateUrl: './PatientAssociation.component.html',
  styleUrls: ['./PatientAssociation.component.css']
})
export class PatientAssociationComponent implements OnInit {
  @ViewChild('barCodeInput') barcodeInput: ElementRef
  itemBarcode;
  patientMRNNo;
  name;
  barcodeSearched: string = "";
  errorMsg: string;
  subscriptionsOTAssociation: Subscription[] = [];
  bsModalRefAddStock: any;
  UserPermision: any;
  CountSheetList: any[] = [];
  locationName;
  UserItemBarCode;
  UsedorUnUsed;
  UnUsedassociationList: any[] = [];
  isDirty:boolean = false;
  UsedIndividualItemList: any[] = [];
  IndividualItemList: any[] = [];
  UsedIndividiualItemBarCode;
  unUsedIndividiualItemBarCode;
  incidentName
  SetItems: any[] = [];
  constructor(private userservice: UserService,
    private activeRoute: ActivatedRoute,
    private patientAssociationService: PatientAssociationService,
    private alertservice: CommonAlertService,
    private router: Router,
    private loader: NgxSpinnerService,
    private notification: NotificationHubService,
    private setService: SetService,
    private modalService: BsModalService,
    private changeDetection: ChangeDetectorRef,
    private fn: SingltonserviceService
  ) {
    this.UserPermision = fn.GetObjectByName('Operators');
  }
  ItemsList: any = [];
  associationList: any = [];
  associationListNew: any = [];
  SingleData;
  UnUsedSingleData;
  associationItemIntoTray: any = [];
  disposableList = [];
  MaxAvailableQty: number;
  ngOnInit() {
    this.locationName = sessionStorage.getItem("OTLocation");
    // this.barcodeInput.nativeElement.focus();
    //sessionStorage.removeItem("incident");
    let userdata = this.userservice.GetUserData();
    if (userdata != null) {
      this.name = userdata.userrecord.FirstName + " " + userdata.userrecord.LastName
    }
    const routeparams = this.activeRoute.snapshot.params;
    console.log(routeparams.id);
    this.patientMRNNo = routeparams.id;
    this.patientAssociationService.GetOTMiscellaneousList(this.barcodeSearched).subscribe(resp => {
      if (resp.status == Status.Success) {

        this.disposableList = resp.data
        this.disposableList.forEach((element) => {
          // 
          /// alert(element.barcode)
          var data = { barcode: element.barCode, name: element.name, ischeck: false, id: element.id, quantity: 1, maxAvailableQty: 0 };
          this.associationListNew.push(data);
          //alert(x);

        });
      }
      else {
        this.alertservice.ShowErrorAlert(resp.message);
      }
    });

  }
  AddItemIntoTray(disposable) {
    debugger;
    this.patientAssociationService.GetInstrumentStockDetail(disposable.id).subscribe(resp => {
      if (resp.status == Status.Success) {
        this.MaxAvailableQty = resp.data.availableQty;
        if (resp.data.availableQty > 0) {
          disposable.maxAvailableQty = resp.data.availableQty;
          this.associationItemIntoTray = this.associationListNew.filter(f => { return f.ischeck; })
        }
        else {
          disposable.maxAvailableQty = 0;
          disposable.ischeck = false;
          this.alertservice.ShowErrorAlert('Zero stock available');
        }

      }
    });

  }
  seacrhIteminListByBarcode() {

    var item = this.associationListNew.filter(item => { return item.barcode == this.barcodeSearched.trim() })
    if (item.length > 0) {
      item[0].ischeck = true;
      this.AddItemIntoTray(item[0]);

    }
    this.barcodeSearched = "";
  }
  OnAddDisposableItem() {
    this.loader.show();
    this.associationItemIntoTray.forEach(element => {
      if (element.quantity == 0 || element.quantity == null) {
        element.errorMsg = "* Quantity Cannot be zero"
        return;
      }
      else {
        if (element.quantity > element.maxAvailableQty) {
          element.errorMsg = "* Quantity Cannot be greater than Max Available Quantity"

          return;
        }
        else {
          this.patientAssociationService.GetAssociationDetailbyBarCodeMisc(element.barcode).subscribe(resp => {
            this.loader.hide();
            if (resp.status == Status.Success) {
              debugger;
              resp.data["quantity"] = element.quantity;
              resp.data["labelCode"] = '';
              this.CheckAndPushItem(resp.data, resp.data.barcode);
              $('#add-disposable').modal('hide');
            }
            else {
            }
          });

        }
      }
    });
    this.loader.hide();
  }
  onTextChanged() {
    if (this.itemBarcode != null && this.itemBarcode != '') {
      this.loader.show();
      this.patientAssociationService.GetAssociationDetailbyBarCode(this.itemBarcode).subscribe(resp => {
        this.loader.hide();

        if (resp.status == Status.Success) {
          const At: number = this.UnUsedassociationList.findIndex(item => item.barcode == resp.data.barcode);
          if (At !== -1) { this.UnUsedassociationList.splice(At, 1); }
          //  console.log(resp.data);
          // resp.data["quantity"] = 1;
          // if (!resp.data.isExpired) {
          if (!resp.data.isExpired) {
            if (resp.data.canbeUsed == "Y") {
              $("#Warning").modal('show');
              this.SingleData = resp.data;
              this.incidentName = resp.data.incidentName
            }
            else if (resp.data.canbeUsed == "N") {
              $("#ErrorIncident").modal('show');
              this.incidentName = resp.data.incidentName
            }
            else if (resp.data.itemStatus != 16) {
              if (resp.data.itemStatus == 17) {
                this.alertservice.ShowErrorAlert('Item already used to patient.');
              }
              else
                this.alertservice.ShowErrorAlert('Item not recieved in OT or already dispatched from OT.');
            }
            else {
              this.CheckAndPushItem(resp.data, resp.data.barcode);
            }
          }
          else {
            this.alertservice.ShowErrorAlert("Scanned item is expired, please scan another item");
          }
          this.itemBarcode = "";
        }
        else {
          this.alertservice.ShowErrorAlert(resp.message);
          this.itemBarcode = "";
        }
      });
    }
  }
  CheckAndPushItem(data, barcode) {
    if (this.associationList.filter(item => item.barcode == barcode).length == 0) {
      this.associationList.push(data);
    }
    else {
      this.associationList.map(item => {
        if (item.barcode == barcode) {
          item.quantity = data.quantity;
        }
        return item;
      });
    }
  }


  canDeactivate(): Observable<boolean> | boolean {
    if (this.isDirty && this.associationList.length>=1) {
      return this.alertservice.PageLeaveConfirmation();
    }
    return true;
  }

  pushIndividualInstrument(barcode, name, itemCategory, type) {
    let Setdata = {
      "barcode": barcode,
      "name": name,
      "itemCategory": itemCategory
    };
    if (type == "u") {
      if (this.UsedIndividualItemList.filter(item => item.barcode == barcode).length == 0) {
        if (this.IndividualItemList.filter(item => item.barcode == barcode).length == 0) {
          this.UsedIndividualItemList.push(Setdata);
        }
      }
    }
    else {
      if (this.IndividualItemList.filter(item => item.barcode == barcode).length == 0) {
        if (this.UsedIndividualItemList.filter(item => item.barcode == barcode).length == 0) {
          this.IndividualItemList.push(Setdata);
        }
      }
    }
  }


  onFinishAssociation() {
    this.ItemsList = [];
    this.associationList.forEach((element) => { element.isUsedToPatient = true; this.ItemsList.push(element); });
    this.UnUsedassociationList.forEach((element) => { element.isUsedToPatient = false; this.ItemsList.push(element); });
    let data = {
      "patientMRNNo": this.patientMRNNo,
      "associationItem": this.ItemsList,
      "OTLocation": sessionStorage.getItem("OTLocationId"),
      "SetItems":this.SetItems
    };

    if (this.associationList.length > 0) {
      this.loader.show();
      this.patientAssociationService.AssociationInsert(data).subscribe(resp => {
        if (resp.status == Status.Success) {
          this.isDirty = false;
          this.loader.hide();
          this.router.navigateByUrl("/private/ORPatientScan");
          this.OpenItemPopup();
        }
        else {
          this.loader.hide();
          this.alertservice.ShowErrorAlert(resp.message);
        }
      });
    }
    else {
      this.alertservice.ShowErrorAlert("Please add some items for association");
    }

  }
  Cancel() {
    this.router.navigateByUrl("/private/ORPatientScan");
  }
  Back() {
    this.router.navigateByUrl("/private/ORPatientScan");
  }

  keyPress(event: any) {
    const pattern = /[0-9\+\ ]/;
    let inputChar = String.fromCharCode(event.charCode);
    if (event.keyCode != 8 && !pattern.test(inputChar)) {
      event.preventDefault();
    }
  }

  OpenItemPopup() {
    var initialState = null;
    initialState = {
      AssociationList: this.ItemsList
    }
    const _combine = combineLatest(
      this.modalService.onHide
    ).subscribe(() => this.changeDetection.markForCheck());
    this.bsModalRefAddStock = this.modalService.show(OTPatientAssociationModalComponent, { initialState, class: 'edit_damaged_modal' });
  }

  OnBarCodeScan() {
    this.isDirty = true;
    if (this.itemBarcode.length == 19) {
      this.onTextChanged();
    }
  }

  OnSearchItemScan() {
    if (this.barcodeSearched.length > 0) {
      this.seacrhIteminListByBarcode();
    }
  }

  onUnUsedTextChanged() {
    if (this.UserItemBarCode) {
      this.patientAssociationService.GetAssociationDetailbyBarCode(this.UserItemBarCode).subscribe(resp => {
        this.loader.hide();
        if (resp.status == Status.Success) {
          const removeAt: number = this.associationList.findIndex(item => item.barcode == resp.data.barcode);
          if (removeAt !== -1) {
            if (this.UnUsedassociationList.some((item) => item.barcode == this.UserItemBarCode)) {
            }
            else {
              this.UnUsedassociationList.push(this.associationList[removeAt])
              this.associationList.splice(removeAt, 1);
            }
          }
          else {
            if (!resp.data.isExpired) {
              debugger;
              if (resp.data.canbeUsed == "Y") {
                $("#WarningUnsed").modal('show');
                this.UnUsedSingleData = resp.data;
                this.incidentName = resp.data.incidentName
              }
              else if (resp.data.canbeUsed == "N") {
                $("#ErrorIncident").modal('show');
                this.incidentName = resp.data.incidentName
              }
              else if (resp.data.itemStatus != 16) {
                if (resp.data.itemStatus == 17) {
                  this.alertservice.ShowErrorAlert('Item already used to patient.');
                }
                else
                  this.alertservice.ShowErrorAlert('Item not recieved in OT or already dispatched from OT.');
              }
              else {
                this.CheckAndPushItemUnUsed(resp.data, resp.data.barcode);
              }
            }
            else {
              this.alertservice.ShowErrorAlert("Scanned item is expired, please scan another item");
            }
            this.UserItemBarCode = "";
          }
          this.UserItemBarCode = "";
        }
        else {
          this.alertservice.ShowErrorAlert(resp.message);
          this.UserItemBarCode = "";
        }
      });
    }
  }

  CheckAndPushItemUnUsed(data, barcode) {
    if (this.UnUsedassociationList.filter(item => item.barcode == barcode).length == 0) {
      this.UnUsedassociationList.push(data);
    }
    else {
      this.UnUsedassociationList.map(item => {
        if (item.barcode == barcode) {
          item.quantity = 0;
        }
        return item;
      });
    }
  }

  OnUnUsedTextScan() {
    this.isDirty = true;
    this.onUnUsedTextChanged();
  }

  OnUsedIndividiualTextScan() {
    this.onUsedIndividiualTextChanged()
  }

  onUsedIndividiualTextChanged() {
    const removeIndividualAt: number = this.IndividualItemList.findIndex(item => item.barcode == this.UsedIndividiualItemBarCode);
    if (removeIndividualAt !== -1) {
      if (this.UsedIndividualItemList.some((item) => item.barcode == this.UsedIndividiualItemBarCode)) {
      }
      else {
        this.UpdateSetItemStatus(this.UsedIndividiualItemBarCode, 1);
        this.UsedIndividualItemList.push(this.IndividualItemList[removeIndividualAt])
        this.IndividualItemList.splice(removeIndividualAt, 1);
      }
    }
    this.UsedIndividiualItemBarCode = '';
  }


  OnunUsedIndividiualTextScan() {
    this.onunUsedIndividiualTextChanged()
  }

  onunUsedIndividiualTextChanged() {
    const removeIndividualAt: number = this.UsedIndividualItemList.findIndex(item => item.barcode == this.unUsedIndividiualItemBarCode);
    if (removeIndividualAt !== -1) {
      if (this.IndividualItemList.some((item) => item.barcode == this.unUsedIndividiualItemBarCode)) {
      }
      else {
        this.UpdateSetItemStatus(this.unUsedIndividiualItemBarCode, 0);
        this.IndividualItemList.push(this.UsedIndividualItemList[removeIndividualAt])
        this.UsedIndividualItemList.splice(removeIndividualAt, 1);
      }
    }
    this.unUsedIndividiualItemBarCode = '';
  }

  GetIndividualItem(SetBarCodeID, type, labelCode) {
    this.UsedIndividualItemList = [];
    this.IndividualItemList = [];
    this.unUsedIndividiualItemBarCode = "";
    this.UsedIndividiualItemBarCode = "";
    this.loader.show();
    this.setService.GetSetItemList(SetBarCodeID).subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {
        this.CountSheetList = resp.data
        this.setService.GetIndivisualremovelistByLabel(SetBarCodeID, labelCode, 0).subscribe(resp => {
          if (resp.status == Status.Success) {
            resp.data.forEach(element => {
              this.pushIndividualInstrument(element.barCode, element.name, element.category, type);
              this.AddSetItem(SetBarCodeID, element.barCode, type == 'u' ? 1 : 0);
            });
          }

        })
      }
    })

  }
  AddSetItem(setBarCode, itemBarCode, isUsedToPatient) {
    if (!this.CheckSetItemExists(itemBarCode)) {
      var data = {
        SetBarCode: setBarCode,
        BarCode: itemBarCode,
        IsUsedToPatient: isUsedToPatient
      };
      this.SetItems.push(data);
    }
  }
  UpdateSetItemStatus(itemBarCode, isUsedToPatient) {
    var item = this.SetItems.find(m => m.barCode == itemBarCode);
    if (item) {
      item.IsUsedToPatient = isUsedToPatient;
    }
  }
  CheckSetItemExists(itemBarCode) {
    var item = this.SetItems.find(m => m.barCode == itemBarCode);
    if (item) {
      return true;
    }
    return false;
  }
  AddSingleItem() {
    this.CheckAndPushItem(this.SingleData, this.itemBarcode);
    $("#Warning").modal('hide');
  }
  AddUnUsedSingleItem() {
    this.CheckAndPushItemUnUsed(this.UnUsedSingleData, this.UserItemBarCode);
    $("#WarningUnsed").modal('hide');
  }

  Hidethis() {
    $("#Warning").modal('hide');

  }

  HideUnUsedthis() {
    $("#WarningUnsed").modal('hide');
  }

  HideError() {
    $("#ErrorIncident").modal('hide');
  }

}
