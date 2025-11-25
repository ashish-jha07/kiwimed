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
  selector: 'app-unload-disinfection',
  templateUrl: './unload-disinfection.component.html',
  styleUrls: ['./unload-disinfection.component.css']
})
export class UnloadDisinfectionComponent implements OnInit {
  constructor(
    private fn: SingltonserviceService,
    private router: Router) {
    
  }

  ngOnInit() {
    this.fn.UpdatePageTitle("Decontamination Area <i class='fa fa-angle-double-right'></i> <span class='sub-heading'>Unload Disinfection</span>");
  }

}
