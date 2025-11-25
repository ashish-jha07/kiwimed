import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { PatientAssociationService } from '../../../../Services/patientassociation.service';
import { Status } from '../../../../Models/response-model';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { Router } from '@angular/router';
import { TypeaheadMatch } from 'ngx-bootstrap/typeahead';
import { LocationTypeEnum } from '../../../../Helpers/common-enum';

@Component({
  selector: 'app-sam-location',
  templateUrl: './sam-location.component.html',
  styleUrls: ['./sam-location.component.css']
})
export class SAMLocationComponent implements OnInit {
  @ViewChild('barcodeInput') barcodeInput: ElementRef
  locationList: any[] = [];
  Location: string;
  LocationId: any;
  errorMsg: string;
  selectedLocation: any;
  constructor(private patientAssociationService: PatientAssociationService, private alertService: CommonAlertService, private router: Router) { }

  ngOnInit() {
    debugger;
    this.getAllLocations()
    this.barcodeInput.nativeElement.focus();
  }

  getAllLocations(): any {
    this.patientAssociationService.getAllLocationsForDropDown(LocationTypeEnum.SterileStorageArea).subscribe(resp => {
      if (resp.status == Status.Success) {
        this.locationList = resp.data;
      }
      else {
        this.alertService.ShowErrorAlert(resp.message);
      }
    })
  }

  onSelect(event: TypeaheadMatch): void {
    this.selectedLocation = event.item;
    if (this.selectedLocation != undefined && this.selectedLocation != "null" && this.selectedLocation != null) {
      this.LocationId = this.selectedLocation.id;
      this.Next();
    }
  }

  OnBarCodeScan() {
    if (this.Location.length == 16) {
      this.Next();
    }
  }

  Next() {
    if ((this.Location) || (this.LocationId)) {
      if (!this.LocationId)
        this.LocationId = 0;
      //this.loader.show();
      this.patientAssociationService.getAllLocationsByIdOrBarCode(this.LocationId, this.Location, LocationTypeEnum.SterileStorageArea).subscribe(resp => {
        //this.loader.hide();
        if (resp.status == Status.Success) {
          if (resp.data && resp.data.isActive == true) {
            sessionStorage.setItem("SAMLocation", resp.data.id);
            this.router.navigateByUrl("/private/sterile-storage/change-item-location");
          }
          else {
            this.errorMsg = "Please Select Valid Location";
          }
        }
        else {
          this.errorMsg = resp.message;
        }
      });


    }
    else {
      this.errorMsg = "Please Select Any Location";
    }
  }

}
