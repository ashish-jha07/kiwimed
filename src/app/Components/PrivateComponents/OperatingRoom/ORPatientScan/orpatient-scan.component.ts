//import { Component, OnInit } from '@angular/core';

//@Component({
//  selector: 'app-otpatient-scan',
//  templateUrl: './otpatient-scan.component.html',
//  styleUrls: ['./otpatient-scan.component.css']
//})
//export class OTPatientScanComponent implements OnInit {

//  constructor() { }

//  ngOnInit() {
//  }

//}
import { Component, OnInit } from '@angular/core';
//import { CssdService } from '../../../../Services/Cssd.service';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { Router } from '@angular/router';
import { Status } from '../../../../Models/response-model';
import { debug } from 'util';
@Component({
  selector: 'app-orpatient-scan',
  templateUrl: './orpatient-scan.component.html',
  styleUrls: ['./orpatient-scan.component.css']
})
export class ORPatientScanComponent implements OnInit {
  barcode;
  locationName;
  constructor(private alertservice: CommonAlertService, private router: Router) {

  }

  ngOnInit() {
    this.locationName = sessionStorage.getItem("OTLocation");
  }
  validateCode() {

    if (this.barcode != null && this.barcode != '') {

     // this.router.navigateByUrl("/private/ReportIncident");
      this.router.navigateByUrl('/private/PatientAssocation/' + this.barcode);
     
    }
    else {
      this.alertservice.ShowErrorAlert("please enter valid patient MRN number");
    }

  }
}
