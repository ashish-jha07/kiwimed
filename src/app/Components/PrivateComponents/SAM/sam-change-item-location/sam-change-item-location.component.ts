import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { FormBuilder, Validators, FormGroup, FormControl } from '@angular/forms';
import { CssdService } from '../../../../Services/cssd.service';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { Router, ActivatedRoute } from '@angular/router';
import { Status } from '../../../../Models/response-model';
import { HomeService } from '../../../../Services/home.service';
import { StorageAreaService } from '../../../../Services/storage-area.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { ImageType } from '../../../../Models/ImageType';
import { DomSanitizer } from '@angular/platform-browser';
import { TypeaheadMatch } from 'ngx-bootstrap';
import { Location } from '@angular/common';


@Component({
  selector: 'app-change-item-location',
  templateUrl: './sam-change-item-location.component.html',
  styleUrls: ['./sam-change-item-location.component.css']
})
export class ChangeItemLocationComponent implements OnInit {

  @ViewChild('barcodeInput') barcodeInput: ElementRef
  barcode;
  configdata;
  barcodeerror: string;
  itemDetails: [] = [];
  isShowDetails: boolean = false;
  changeLocationForm: FormGroup;
  Locations: any[] = [];
  selectedItem: any;
  itemsList: any[] = [];
  imgurl: string = 'assets/images/upload-files.png';
  calledFrom: number = 0;
  constructor(private homeService: HomeService,
    private alertservice: CommonAlertService,
    private router: Router,
    private home: HomeService,
    private loader: NgxSpinnerService,
    private storageAreaService: StorageAreaService,
    private formBuilder: FormBuilder,
    private activeRoute: ActivatedRoute,
    private _location: Location
  ) { }

  ngOnInit() {
    const routeparams = this.activeRoute.snapshot.params;
    if (routeparams.itemId && routeparams.itemId != "0") {
      this.barcode = routeparams.itemId;
      this.onTextChanged();
      this.calledFrom = 1;
    }
    this.barcodeInput.nativeElement.focus();
    this.loadForm();
    this.GetLocations();
  }
  onTextChanged() {
    if (this.barcode != null && this.barcode != '') {
      this.loader.show();
      this.storageAreaService.ValidateItemToChangeLocation(this.barcode).subscribe(resp => {
        this.loader.hide();
        if (resp.status == Status.Success) {
          this.barcodeerror = '';
          if (resp.data.length == 1 && resp.data[0].itemName.includes(this.barcode) != true) {
            this.processItem(resp.data[0])
            this.itemsList = [];
          }
          else {
            this.itemsList = resp.data;
            //this.itemsList = resp.data.filter(a => a.itemStatus == 10 || a.itemStatus == 13 || a.itemStatus == 14);
          }
        }
        else {
          this.barcodeerror = resp.message;
          this.alertservice.ShowErrorAlert(this.barcodeerror);
        }
      });
    }
    else {
      this.barcodeerror = 'Please Scan a barcode';
      this.alertservice.ShowErrorAlert(this.barcodeerror);

    }
  }
  processItem(item) {
    let itemStatus = item.itemStatus;
    this.loadInstrumentImage(item.imageName);
    this.itemDetails = item;
    this.isShowDetails = true;
    this.fillExistingDataInForm(item);
  }
  onSelect(event: TypeaheadMatch): void {
    this.selectedItem = event.item;
    if (this.selectedItem != undefined && this.selectedItem != "null" && this.selectedItem != null) {
      this.processItem(this.selectedItem)
    }
  }
  OnBarCodeScan() {
    this.onTextChanged();
  }

  loadForm(): any {
    this.changeLocationForm = this.formBuilder.group({
      ItemId: [null],
      ItemTypeId: [null],
      LocationId: [null, Validators.required],
      RackNo: [null, Validators.required],
      ShelfNo: [null, Validators.required]
    })
  }
  fillExistingDataInForm(data) {
    this.changeLocationForm.get('ItemId').setValue(data.id)
    this.changeLocationForm.get('ItemTypeId').setValue(data.typeId)
    this.changeLocationForm.get('LocationId').setValue(data.locationId)
    this.changeLocationForm.get('RackNo').setValue(data.rackNo)
    this.changeLocationForm.get('ShelfNo').setValue(data.shelfNo)
  }

  Save() {
    if (this.changeLocationForm.valid) {
      this.storageAreaService.UpdateItemCurrentLocation(this.changeLocationForm.value).subscribe(resp => {
        if (resp.status == Status.Success) {
          this.alertservice.ShowSuccessAlert(resp.message);
          this.Cancel()
        }
        else {
          this.alertservice.ShowErrorAlert(resp.message);
        }
        this.loader.hide();
      })
    }
    else {
      let obj = this.changeLocationForm.controls;
      Object.keys(obj).map(
        function (e) {
          return obj[e]
        }
      ).forEach((ele) => {
        ele.markAsTouched();
      })
    }
  }

  Cancel() {
    if (this.calledFrom == 0) {
      this.changeLocationForm.reset();
      this.itemDetails = null;
      this.isShowDetails = false;
      this.barcode = '';
      this.barcodeInput.nativeElement.focus();
    }
    else {
      //this.router.navigateByUrl("/private/sterile-storage/storage-trolleys-items/"+this.barcode);
      this._location.back();
    }
  }
  GetLocations(): any {
    this.homeService.getAllLocationsForDropDown().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.Locations = resp.data;
      }
      else {
        this.Locations = [];
      }
    })
  }

  loadInstrumentImage(imageName): any {
    this.homeService.GetImageUrl(ImageType.Instruments, imageName).subscribe(resp => {
      if (resp.status == Status.Success) {
        this.imgurl = resp.data;
      }
    })
  }

}
