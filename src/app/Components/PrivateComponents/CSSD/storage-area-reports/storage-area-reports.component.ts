import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CssdService } from '../../../../Services/cssd.service';
import { Status } from '../../../../Models/response-model';
import { Router } from '@angular/router';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { HomeService } from '../../../../Services/home.service';
import { Location } from '@angular/common';
import { NgxSpinnerService } from 'ngx-spinner';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';
@Component({
  selector: 'app-storage-area-reports',
  templateUrl: './storage-area-reports.component.html',
  styleUrls: ['./storage-area-reports.component.css']
})
export class StorageAreaReportsComponent implements OnInit {
  constructor(private fn: SingltonserviceService, ) {
  }
  ngOnInit() {
    this.fn.UpadteCSSDUserMenuVisibility(false); // To hide main menues
  }

}
