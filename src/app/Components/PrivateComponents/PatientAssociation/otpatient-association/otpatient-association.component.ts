import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { PatientAssociationService } from '../../../../Services/patientassociation.service';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { Router, ActivatedRoute } from '@angular/router';
import { Status } from '../../../../Models/response-model';
import { Console } from '@angular/core/src/console';
import { retry } from 'rxjs/operators';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';

// import { element, $ } from 'protractor';
import { NgxSpinnerService } from 'ngx-spinner';
import { UserService } from '../../../../Services/user.service';
import { NotificationHubService } from '../../../../Helpers/notification-hub.service';
import { OTPatientAssociationModalComponent } from '../otpatient-association-modal/otpatient-association-modal.component';
import { BsModalService } from 'ngx-bootstrap';
import { combineLatest, Subscription } from 'rxjs';
declare var $ :any
@Component({
  selector: 'app-otpatient-association',
  templateUrl: './otpatient-association.component.html',
  styleUrls: ['./otpatient-association.component.css']
})
export class OTPatientAssociationComponent implements OnInit {
  itemBarcode;
  patientMRNNo;
  name;
  barcodeSearched: string = "";
  errorMsg: string;
  subscriptionsOTAssociation: Subscription[] =[];
  bsModalRefAddStock: any;
  UserPermision: any;
    constructor(private userservice: UserService,
      private activeRoute: ActivatedRoute,
      private patientAssociationService: PatientAssociationService, 
      private alertservice: CommonAlertService,
       private router: Router,
       private loader: NgxSpinnerService,
       private notification : NotificationHubService,
      private modalService: BsModalService,
      private changeDetection: ChangeDetectorRef,
      private fn: SingltonserviceService
      ) {
        // this.UserPermision=fn.GetObjectByName('Operators');

       }

  // associationList = any();
  associationList: any = [];
  associationListNew: any = [];
  associationItemIntoTray: any = [];
  disposableList = [];
  MaxAvailableQty: number;
  ngOnInit() {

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
    debugger
    this.loader.show();
    this.associationItemIntoTray.forEach(element => {
      if(element.quantity==0 || element.quantity==null){
        element.errorMsg = "* Quantity Cannot be zero"
        return;
      }
      else{
        if(element.quantity >element.maxAvailableQty ){
          element.errorMsg = "* Quantity Cannot be greater than Max Available Quantity"

          return;
        }
        else{
          this.patientAssociationService.GetAssociationDetailbyBarCodeMisc(element.barcode).subscribe(resp => {
                  this.loader.hide();
                  if (resp.status == Status.Success) {
                    debugger;
                    resp.data["quantity"] = element.quantity;
                    resp.data["labelCode"] ='';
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
          
          console.log(resp.data);
         // resp.data["quantity"] = 1;
         if(!resp.data.isExpired){
  
          this.CheckAndPushItem(resp.data, resp.data.barcode);
         }
         else{
           this.alertservice.ShowErrorAlert("Scanned item is expired, please scan another item");
         }
          // console.log(resp.data.barcode);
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
        //
        if (item.barcode == barcode) {
          item.quantity = data.quantity
        }
        return item;

      });
    }
  }
  onFinishAssociation() {
    
      let data = {
        "patientMRNNo": this.patientMRNNo,
        "associationItem": this.associationList,
        "OTLocation": parseInt(sessionStorage.getItem("OTLocation"))
    };
    
    if (this.associationList.length > 0) {
      this.loader.show();
      this.patientAssociationService.AssociationInsert(data).subscribe(resp => {
    
        if (resp.status == Status.Success) {
          this.loader.hide();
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
    this.router.navigateByUrl("/private/OROperatorScan");
  }
  Back() {
    this.router.navigateByUrl("/private/otpatientscan");
   
  }
   
  keyPress(event: any) {
      
    const pattern = /[0-9\+\ ]/;
    let inputChar = String.fromCharCode(event.charCode);
    if (event.keyCode != 8 && !pattern.test(inputChar)) {
      event.preventDefault();
    }
  }

  OpenItemPopup(){
    
    var initialState =null;
     initialState = {
      AssociationList : this.associationList.filter(x=>x.stockTypeId !=1)
   }
   const _combine = combineLatest(
     this.modalService.onHide
     
   ).subscribe(() => this.changeDetection.markForCheck());

   this.subscriptionsOTAssociation.push(
     this.modalService.onHide.subscribe(() => {
           this.notification.GetNotificationCount('1,2,3')
          this.notification.GetNotificationsForSlider('1,2,3')
          this.notification.OnAllNotifications('1,2,3')
          this.router.navigateByUrl("/private/OROperatorScan");
     })
   );

   this.bsModalRefAddStock = this.modalService.show(OTPatientAssociationModalComponent, {initialState,class:'edit_damaged_modal'} );
  }

  OnBarCodeScan(){
    debugger;
    if(this.itemBarcode.length==19){
      this.onTextChanged();
    }
  }
  OnSearchItemScan(){
    if(this.barcodeSearched.length>0){
      this.seacrhIteminListByBarcode();
    }
  }

}
