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
  selector: 'app-recall-lot',
  templateUrl: './recall-lot.component.html',
  styleUrls: ['./recall-lot.component.css']
})
export class RecallLotComponent implements OnInit {
  activeMenu: number = 1;
  constructor(
    private fn: SingltonserviceService,
    private router: Router) {
    this.fn.UpadteCSSDUserMenuVisibility(false); // To hide main menues
    if (this.router.url.includes('trigger-recall/2')) {
      this.activeMenu = 1;
    }
    else if (this.router.url.includes('trigger-recall/1')) {
      this.activeMenu = 2;
    }
    else if (this.router.url.includes('recall-report')) {
      this.activeMenu = 3;
    }
  }

  ngOnInit() {
    this.fn.UpdatePageTitle("Control And Packing Area <i class='fa fa-angle-double-right'></i> <span class='sub-heading'>Recall LOT</span>");
  }

}
