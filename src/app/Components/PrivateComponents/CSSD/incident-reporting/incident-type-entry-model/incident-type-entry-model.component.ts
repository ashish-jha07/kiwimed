import { Component, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { CssdService } from '../../../../../Services/cssd.service';
import { Status } from '../../../../../Models/response-model';
import { CommonAlertService } from '../../../../../Helpers/common-alert.service';
import { BsModalRef } from 'ngx-bootstrap';
import { NgxSpinnerService } from 'ngx-spinner';
import { SingltonserviceService } from '../../../../../Services/singltonservice.service';
import { HomeService } from '../../../../../Services/home.service';
import { debug } from 'util';

@Component({
  selector: 'app-incident-type-entry-model',
  templateUrl: './incident-type-entry-model.component.html',
  styleUrls: ['./incident-type-entry-model.component.css']
})
export class IncidentTypeEntryModelComponent implements OnInit {
  header: string;
  id: number;
  incidentFor: number = 1; // 1- For Items , 2 For Equpments,3- For OR Module
  incidentTypeForm: FormGroup;
  UserPermision: any;
  isEditMode: boolean = false;
  constructor(private fb: FormBuilder,
    private cssdService: CssdService,
    private homeService: HomeService,
    private alert: CommonAlertService,
    private bsmodal: BsModalRef,
    private loader: NgxSpinnerService,
    private fn: SingltonserviceService) {
    this.UserPermision = fn.GetObjectByName('Location_Configuration');

    this.incidentTypeForm = this.fb.group({
      Id: [null],
      IncidentFor: [null],
      Name: [null, Validators.required],
      ItemCanUseFurther: [null, Validators.required]
    })
  }

  ngOnInit() {
    debugger;
  }

  save() {
    
    if (this.incidentTypeForm.valid) {
      this.loader.show();
      let value = this.incidentTypeForm.value;
      value.IncidentFor = this.incidentFor;
      this.cssdService.SaveIncidentType(value).subscribe(resp => {
        this.loader.hide();
        this.bsmodal.hide();
        if (resp.status == Status.Success) {
          this.alert.ShowSuccessAlert(resp.message);
        }
        else {
          this.alert.ShowErrorAlert(resp.message);
        }

      })
    }
    else {
      let obj = this.incidentTypeForm.controls;
      Object.keys(obj).map(
        function (e) {
          return obj[e]
        }
      ).forEach((ele) => {
        ele.markAsTouched();
      })
    }
  }

  Cancel() {
    this.bsmodal.hide();
  }
}
