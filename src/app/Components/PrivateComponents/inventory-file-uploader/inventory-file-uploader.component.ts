import { CssdService } from './../../../Services/cssd.service';
import { Component, OnInit, ChangeDetectorRef, Input } from '@angular/core';
import { combineLatest, Subscription } from 'rxjs';
import { BsModalService } from 'ngx-bootstrap';
import { AddStockInstrumentsComponent } from '../Instruments/add-stock-instruments/add-stock-instruments.component';
import { InventoryFileUploaderModalComponent } from '../inventory-file-uploader-modal/inventory-file-uploader-modal.component';
import { HomeService } from '../../../Services/home.service';
import { Status } from '../../../Models/response-model';
import { CommonAlertService } from '../../../Helpers/common-alert.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { environment } from '../../../../environments/environment';
import { SingltonserviceService } from '../../../Services/singltonservice.service';
declare var $: any
@Component({
  selector: 'app-inventory-file-uploader',
  templateUrl: './inventory-file-uploader.component.html',
  styleUrls: ['./inventory-file-uploader.component.css']
})
export class InventoryFileUploaderComponent implements OnInit {
  subscriptionsAddStock: Subscription[] = [];
  bsModalRefAddStock: any;
  barcode: string;
  @Input('typeid') typeid: any;
  @Input('entityid') entityid: any;
  @Input('reciveditem') reciveditem: string;
  UploadedFileList: any;
  deletingFile: any;
  parentHopspitalAPIURL: any;
  itemParentDBId: number = 0;
  public endpointurl = environment.apiEndpoint;
  UserPermisionButton:any;
  UserPermisionButtoninstrument:any;
  constructor(private singltonserviceService:SingltonserviceService, private CssdService: CssdService, private modalService: BsModalService, private changeDetection: ChangeDetectorRef, private homeservice: HomeService, private alert: CommonAlertService, private loader: NgxSpinnerService) { }

  ngOnInit() {
    debugger
    this.GetUploadedFiles();
  }

  ngOnChanges(changes: any) {
    debugger
    // console.log(this.typeid,this.entityid,this.reciveditem, "testinstumeset")
    if (changes.reciveditem) {
      if (this.reciveditem) {
        this.getParentHospitalDetails();
      }
    }
debugger
    if(this.typeid ==3){
      this.UserPermisionButton=this.singltonserviceService.GetObjectByMenuName('Sets');
    } else if(this.typeid==2){
      this.UserPermisionButton = this.singltonserviceService.GetObjectByMenuName('Instruments');
    } else if(this.typeid==1){
      this.UserPermisionButton = this.singltonserviceService.GetObjectByMenuName('Machines');
    }
    else {
      this.UserPermisionButton={'isEdit':true};
    }
    debugger
  }

  AddDocuments() {
    var initialState = {
      typeid: this.typeid,
      entityid: this.entityid,
      reciveditem: this.reciveditem
    };
    const _combine = combineLatest(
      this.modalService.onHide
    ).subscribe(() => this.changeDetection.markForCheck());
    this.subscriptionsAddStock.push(
      this.modalService.onHide.subscribe(() => {
        this.GetUploadedFiles();
      })
    );
    this.bsModalRefAddStock = this.modalService.show(InventoryFileUploaderModalComponent, { initialState, class: 'edit_damaged_modal' })
  }



  GetUploadedFiles() {
    console.log(this.reciveditem);
    this.homeservice.GetUploadedFiles(this.entityid, this.typeid).subscribe(resp => {
      if (resp.status == Status.Success) {
        this.UploadedFileList = resp.data;
      }
      else {
        this.UploadedFileList = [];
      }
    })
  }


  removeFile(file) {
    this.deletingFile = file;
    $("#filedeleteconfirm").modal('show');
  }

  getParentHospitalDetails() {
    let object = {
      ItemTypeId: this.typeid,
      ItemId: this.entityid,
      ItemBarCode: ''
    }
    this.CssdService.GetReceivedItemsParentHospitalDetails(object).subscribe(resp => {
      if (resp.status == Status.Success) {
        this.parentHopspitalAPIURL = resp.data.item1[0].applicationApiURL;
        this.itemParentDBId = resp.data.item1[0].itemParentDBId;
        this.GetUploadedFilesFromParentHospital();
      }
      else {
        this.UploadedFileList = [];
      }

    })
  }
  GetUploadedFilesFromParentHospital() {
    if (this.itemParentDBId) {
      this.homeservice.GetUploadedFilesFromParentHospital(this.parentHopspitalAPIURL, this.itemParentDBId, this.typeid).subscribe(resp => {
        if (resp.status == Status.Success) {
          this.UploadedFileList = resp.data;
        }
        else {
          this.UploadedFileList = [];
        }
      })
    }
  }


  deletefile() {
    this.loader.show();
    this.homeservice.deleteFiles(this.deletingFile.id, this.deletingFile.typeId, this.entityid).subscribe(resp => {
      this.loader.hide();
      if (resp.status == Status.Success) {
        this.alert.ShowSuccessAlert(resp.message);
      }
      else {
        this.alert.ShowErrorAlert(resp.message);
      }
      $("#filedeleteconfirm").modal('hide');
      this.GetUploadedFiles();

    })
  }


  downloadFile(file) {
    if (this.reciveditem) {
      window.open(this.parentHopspitalAPIURL + "/outerhome/getInventoryDoc?id=" + file.id + "&type=" + file.typeId, "_blank");
    }
    else {
      window.open(this.endpointurl + "/home/getInventoryDoc?id=" + file.id + "&type=" + file.typeId, "_blank");
    }
  }
}
