import { Component, OnInit } from '@angular/core';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';
import { HomeService } from '../../../../Services/home.service';
import { Router, ActivatedRoute } from '@angular/router';
import { Location } from '@angular/common';

@Component({
  selector: 'app-sam-header',
  templateUrl: './sam-header.component.html',
  styleUrls: ['./sam-header.component.css']
})
export class SAMHeaderComponent implements OnInit {
  Location: string;
  LocationKey:string="SAMLocation"
  constructor(private fn: SingltonserviceService,
    private router: Router,) { }

  ngOnInit() {
    this.fn.UpadteCSSDUserMenuVisibility(false); // To hide main menues
      this.Location = this.fn.GetKeyValueFromStorage(this.LocationKey+"Name");
  }
  changeLocation() {
    this.router.navigateByUrl(`/private/cssd-change-location?locationKey=${this.LocationKey}&locationTypeId=5&pageTitle=Storage Area&redirectURL=/private/sterile-storage`);
  }
}
