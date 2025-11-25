import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { PatientAssociationService } from '../../../Services/patientassociation.service';
import { Status } from '../../../Models/response-model';
import { CommonAlertService } from '../../../Helpers/common-alert.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { combineLatest, Subscription } from 'rxjs';
import { BsModalService, BsModalRef } from 'ngx-bootstrap';
import { AllLocationEntryModelComponent } from './all-location-entry-model/all-location-entry-model.component';
import { SingltonserviceService } from '../../../Services/singltonservice.service';

@Component({
  selector: 'app-alllocation-list',
  templateUrl: './all-locations-list.component.html',
  styleUrls: ['./all-locations-list.component.css']
})
export class AllLocationListComponent implements OnInit {
  locationList: any[] = [];
  locationTypesList: any[] = [];
  statusList: any[] = ['Active', 'Inactive'];
  alllocationsubscription: Subscription[] = [];
  bsModalRefDiscard: BsModalRef;
  UserPermision: any;
  printername: string;
  temperature: any;
  //Search Params
  locationType: number = 0;
  status: number = -1;
  searchString = "";

  constructor(private patientService: PatientAssociationService, private alert: CommonAlertService, private loader: NgxSpinnerService, private modalService: BsModalService,
    private changeDetection: ChangeDetectorRef,
    private fn: SingltonserviceService) {
    this.UserPermision = fn.GetObjectByName('Location_Configuration');

  }

  ngOnInit() {
    this.getLocationTypes();
    this.getAllLocations();
  }
  getAllLocations(): any {
    this.loader.show();
    debugger;
    this.patientService.getAllLocationsList(this.searchString, this.locationType, this.status).subscribe(resp => {
      this.loader.hide();

      if (resp.status == Status.Success) {
        console.log(resp.data);
        this.locationList = resp.data;
      }
      else {
        this.locationList = [];
        this.alert.ShowErrorAlert(resp.message);
      }
    })
  }

  getLocationTypes(): any {
    this.patientService.getLocationTypes().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.locationTypesList = resp.data;
      }
      else {
        this.locationTypesList = [];
        this.alert.ShowErrorAlert(resp.message);
      }
    })
  }

  OnSearch() {
    this.getAllLocations();
  }
  Reset() {
    this.searchString = '';
    this.status = -1;
    this.locationType = 0;
    this.getAllLocations();
  }
  CreateNew() {
    const _combine = combineLatest(
      this.modalService.onHide

    ).subscribe(() => this.changeDetection.markForCheck());

    this.alllocationsubscription.push(
      this.modalService.onHide.subscribe(() => {
        this.getAllLocations();
      })
    );
    const initialState = {
      // id: this.damagedEditData.id,
      header: "Add New Location"
    };
    this.bsModalRefDiscard = this.modalService.show(AllLocationEntryModelComponent, { initialState, class: 'edit_damaged_modal' });
  }

  UpdateLocation(id) {
    const _combine = combineLatest(
      this.modalService.onHide

    ).subscribe(() => this.changeDetection.markForCheck());

    this.alllocationsubscription.push(
      this.modalService.onHide.subscribe(() => {
        this.getAllLocations();

      })
    );
    const initialState = {
      id: id,
      header: "Update Location"
    };
    this.bsModalRefDiscard = this.modalService.show(AllLocationEntryModelComponent, { initialState, class: 'edit_damaged_modal' });

  }

}
