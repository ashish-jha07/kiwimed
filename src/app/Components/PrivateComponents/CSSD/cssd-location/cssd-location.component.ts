import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { PatientAssociationService } from '../../../../Services/patientassociation.service';
import { SingltonserviceService} from '../../../../Services/singltonservice.service'
import { Status } from '../../../../Models/response-model';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { Router, ActivatedRoute } from '@angular/router';
import { TypeaheadMatch } from 'ngx-bootstrap/typeahead';
import { LocationTypeEnum } from '../../../../Helpers/common-enum';

@Component({
  selector: 'app-cssd-location',
  templateUrl: './cssd-location.component.html',
  styleUrls: ['./cssd-location.component.css']
})
export class CSSDLocationComponent implements OnInit {
  @ViewChild('barcodeInput') barcodeInput: ElementRef
  locationList: any[] = [];
  Location: string;
  LocationId: any;
  errorMsg: string;
  selectedLocation: any;
  redirectURL: string;
  constructor(
    private patientAssociationService: PatientAssociationService,
    private alertService: CommonAlertService,
    private fa: SingltonserviceService,
    private activeRoute: ActivatedRoute,
    private router: Router
  ) { }

  ngOnInit() {
    this.getAllLocations()
    this.barcodeInput.nativeElement.focus();
    this.activeRoute.queryParams.subscribe(queryParams => {
      this.redirectURL = queryParams.redirectURL;
    });
  }

  getAllLocations(): any {
    this.patientAssociationService.getAllLocationsForDropDown(0).subscribe(resp => {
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
      this.patientAssociationService.getAllLocationsByIdOrBarCode(this.LocationId, this.Location, LocationTypeEnum.All).subscribe(resp => {
        debugger;
        //this.loader.hide();
        if (resp.status == Status.Success) {
          if (resp.data && resp.data.isActive == true) {
            this.fa.UpadteCSSDLocationForAllScreens(resp.data.id, resp.data.name);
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
