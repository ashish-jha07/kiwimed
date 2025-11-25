import { Component, OnInit, Output, Input, EventEmitter, ViewChild, ElementRef } from '@angular/core';
import { PatientAssociationService } from '../../../../Services/patientassociation.service';
import { Status } from '../../../../Models/response-model';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { Router, ActivatedRoute } from '@angular/router';
import { TypeaheadMatch } from 'ngx-bootstrap/typeahead';
import { LocationTypeEnum } from '../../../../Helpers/common-enum';

@Component({
  selector: 'app-orlocation',
  templateUrl: './orlocation.component.html',
  styleUrls: ['./orlocation.component.css']
})
export class ORLocationComponent implements OnInit {
  @ViewChild('barcodeInput') barcodeInput: ElementRef
  locationList: any[] = [];
  Location: string;
  LocationId: any;
  errorMsg: string;
  selectedLocation: any;
  locationName;
  redirectURL: string;

  constructor(private patientAssociationService: PatientAssociationService,
              private alertService: CommonAlertService,
              private router: Router,
              private activeRoute: ActivatedRoute) { }

  ngOnInit() {
    this.locationName = sessionStorage.getItem("OTLocation");
    this.getOTLocations()
    this.barcodeInput.nativeElement.focus();
    this.activeRoute.queryParams.subscribe(queryParams => {
      this.redirectURL = queryParams.redirectURL;
    });
  }


  getOTLocations(): any {
    this.patientAssociationService.getAllLocationsForDropDown(LocationTypeEnum.OTRoom).subscribe(resp => {
      if (resp.status == Status.Success) {
        this.locationList = resp.data;
      }
      else {
        this.alertService.ShowErrorAlert(resp.message);
      }
    })


  }

  //Next() {
  //  debugger;
  //  if (this.Location != undefined &&  this.Location != null) {
  //    sessionStorage.setItem("OTLocation", this.Location.value);
  //    this.router.navigateByUrl("/private/ReceiveOTitem");
  //  }
  //  else {
  //    this.errorMsg = "Please Select Any Location";
  //  }
  //}

  onSelect(event: TypeaheadMatch): void {
   
    debugger;
    this.selectedLocation = event.item;
    if (this.selectedLocation != undefined && this.selectedLocation != "null" && this.selectedLocation != null) {
      this.LocationId = this.selectedLocation.id;
      this.Next();
    }
  }

  //onSelect(): void {
   
    
  //  //this.selectedLocation = event.item;
  //  if (this.Location != undefined && this.Location != "null" && this.Location != null) {
  //    this.LocationId = this.Location;
  //    this.Location = this.locationList.find(x => x.id == this.LocationId).name
  //    this.Next();
  //  }
  //}

  OnBarCodeScan() {
    if (this.Location.length == 16) {
      this.Next();
    }
  }

  Next() {
    if ((this.Location) || (this.LocationId)) {
      if (!this.LocationId)
        this.LocationId = -1;
      //this.loader.show();
      debugger;
      this.patientAssociationService.getAllLocationsByIdOrBarCode(this.LocationId, this.Location, LocationTypeEnum.OTRoom).subscribe(resp => {
        //this.loader.hide();
        if (resp.status == Status.Success) {
          if (resp.data && resp.data.isActive == true) {
            this.locationName = this.Location;
            sessionStorage.setItem("OTLocation", resp.data.name);
            sessionStorage.setItem("OTLocationId", resp.data.id);
            
            //this.router.navigateByUrl("/private/OT-receive-cart-scan");
            if (this.redirectURL) {
              this.router.navigateByUrl(this.redirectURL);
            }
            else {
              this.router.navigateByUrl("/private/cssd-dashboard");
            }
            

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
