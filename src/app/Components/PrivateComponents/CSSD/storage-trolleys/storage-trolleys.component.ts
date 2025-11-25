import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CssdService } from '../../../../Services/cssd.service';
import { Status } from '../../../../Models/response-model';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { combineLatest, Subscription } from 'rxjs';
import { BsModalService, BsModalRef } from 'ngx-bootstrap';
import { Router } from '@angular/router';

@Component({
  selector: 'app-storage-trolleys',
  templateUrl: './storage-trolleys.component.html',
  styleUrls: ['./storage-trolleys.component.css']
})
export class StorageTrolleysComponent implements OnInit {
  trolleysList: any[] = [];
  alllocationsubscription: Subscription[] = [];
  bsModalRefDiscard: BsModalRef;
  UserPermision: any;
  //Search Params
  locationType: number = 0;
  status: number = -1;
  searchString = "";

  constructor(private cssdService: CssdService, private alert: CommonAlertService, private loader: NgxSpinnerService, private modalService: BsModalService,
    private changeDetection: ChangeDetectorRef, private router: Router) {

  }

  ngOnInit() {
    this.getAllStorageTrolleys();
  }
  getAllStorageTrolleys(): any {
    this.loader.show();
    this.cssdService.GetActiveStorageTrolleys().subscribe(resp => {
      this.loader.hide();

      if (resp.status == Status.Success) {
        console.log(resp.data);
        this.trolleysList = resp.data.filter(a => a.itemCount>0);
      }
      else {
        this.trolleysList = [];
        this.alert.ShowErrorAlert(resp.message);
      }
    })
  }
  ViewTrolleyItems(trolleyId) {
    this.router.navigateByUrl("/private/sterile-storage/storage-trolleys-items/" + trolleyId);
  }

}
