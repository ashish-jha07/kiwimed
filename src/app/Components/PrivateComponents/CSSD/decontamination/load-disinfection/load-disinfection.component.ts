import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { PatientAssociationService } from '../../../../../Services/patientassociation.service';
import { Status } from '../../../../../Models/response-model';
import { CommonAlertService } from '../../../../../Helpers/common-alert.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { combineLatest, Subscription } from 'rxjs';
import { BsModalService, BsModalRef } from 'ngx-bootstrap';
import { SingltonserviceService } from '../../../../../Services/singltonservice.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-load-disinfection',
  templateUrl: './load-disinfection.component.html',
  styleUrls: ['./load-disinfection.component.css']
})
export class LoadDisinfectionComponent implements OnInit {
  constructor(
    private fn: SingltonserviceService,
    private router: Router) {
    
  }

  ngOnInit() {
  }

}
