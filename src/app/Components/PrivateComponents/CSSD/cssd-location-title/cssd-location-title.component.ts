import { Component, OnInit, ViewChild, ElementRef, Input } from '@angular/core';
import { PatientAssociationService } from '../../../../Services/patientassociation.service';
import { SingltonserviceService } from '../../../../Services/singltonservice.service'
import { Status } from '../../../../Models/response-model';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { Router } from '@angular/router';
import { TypeaheadMatch } from 'ngx-bootstrap/typeahead';
import { LocationTypeEnum } from '../../../../Helpers/common-enum';

@Component({
  selector: 'app-cssd-location-title',
  templateUrl: './cssd-location-title.component.html',
  styleUrls: ['./cssd-location-title.component.css']
})
export class CSSDLocationTitleComponent implements OnInit {
  @Input() LocationKey: any;
  @Input() LocationTypeId: any = 0;
  @Input() PageTitle: any;
  @Input() RedirectURL: any;
  Location: string;
  LocationId: any;

  errorMsg: string;
  selectedLocation: any;
  constructor(
    private patientAssociationService: PatientAssociationService,
    private alertService: CommonAlertService,
    private fa: SingltonserviceService,
    private router: Router
  ) { }

  ngOnInit() {
    debugger;
  }

  changeLocation() {
    this.router.navigateByUrl(`/private/cssd-change-location?locatinKey=${this.LocationKey}&locationTypeId=${this.LocationTypeId}&pageTitle=${this.PageTitle}&redirectURL=${this.RedirectURL}`);
  }

}
