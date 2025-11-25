import { Component, OnInit, ViewChild, ElementRef, Input } from '@angular/core';
import { PatientAssociationService } from '../../../../Services/patientassociation.service';
import { SingltonserviceService} from '../../../../Services/singltonservice.service'
import { Status } from '../../../../Models/response-model';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { Router, ActivatedRoute} from '@angular/router';
import { TypeaheadMatch } from 'ngx-bootstrap/typeahead';
import { LocationTypeEnum } from '../../../../Helpers/common-enum';

@Component({
  selector: 'app-cssd-change-location',
  templateUrl: './cssd-change-location.component.html',
  styleUrls: ['./cssd-change-location.component.css']
})
export class CSSDChangeLocationComponent implements OnInit {
  @ViewChild('barcodeInput') barcodeInput: ElementRef
  locationList: any[] = [];
  LocationKey: string;
  LocationTypeId: any;
  PageTitle: any;
  RedirectURL: any;
  Location: string;
  LocationId: any;
  errorMsg: string;
  selectedLocation: any;
  constructor(
    private patientAssociationService: PatientAssociationService,
    private alertService: CommonAlertService,
    private fa: SingltonserviceService,
    private activeRoute: ActivatedRoute,
    private router: Router
  ) { }

  ngOnInit() {
    let routeparams:any=this.activeRoute.snapshot.queryParamMap;
    this.LocationKey = routeparams.params.locationKey;
    this.LocationTypeId = routeparams.params.locationTypeId;
    this.PageTitle = routeparams.params.pageTitle;
    this.RedirectURL = routeparams.params.redirectURL;
    this.Location = this.fa.GetKeyValueFromStorage(this.LocationKey + "Name");
    this.getAllLocations()
    this.barcodeInput.nativeElement.focus();
  }

  getAllLocations(): any {
    this.patientAssociationService.getAllLocationsForDropDown(this.LocationTypeId).subscribe(resp => {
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
        this.LocationId = -1;
      this.patientAssociationService.getAllLocationsByIdOrBarCode(this.LocationId, this.Location, this.LocationTypeId).subscribe(resp => {
        if (resp.status == Status.Success) {
          if (resp.data && resp.data.isActive == true) {
            this.fa.SetKeyValueToStorage(this.LocationKey, resp.data.id);
            this.fa.SetKeyValueToStorage(this.LocationKey+"Name",resp.data.name);
            this.router.navigateByUrl(this.RedirectURL);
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
