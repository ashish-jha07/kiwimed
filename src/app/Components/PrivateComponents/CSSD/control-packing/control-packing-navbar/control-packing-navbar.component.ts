import { Component, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { SingltonserviceService } from '../../../../../Services/singltonservice.service';
import { Router } from '@angular/router';
@Component({
  selector: 'app-control-packing-navbar',
  templateUrl: './control-packing-navbar.component.html',
  styleUrls: ['./control-packing-navbar.component.css']
})
export class ControlPackingNavbarComponent implements OnInit {
  menuNavBarList: any[];
  Location: string;
  LocationKey: string = "ControlLocation"
  subscription: Subscription;
  pageTitle: string = "Control And Packing Area";
  constructor(private fn: SingltonserviceService, private router: Router) {
    this.subscription = this.fn.GetPageTitle().subscribe(pageTitle => { this.pageTitle = pageTitle; });
  }
  ngOnInit() {
    this.bindNavBarMenus();
    this.Location = this.fn.GetKeyValueFromStorage(this.LocationKey + "Name");
  }
  bindNavBarMenus() {
    this.menuNavBarList = [
      {
        routerLink: "/private/control-packing/assembly-packing",
        name: "Assembly And Packing"
      },
      {
        routerLink: "/private/control-packing/load-sterilizer-machine-scan",
        name: "Load Sterilizer"
      },
      {
        routerLink: "/private/control-packing/unload-sterilizer-machine-scan",
        name: "Unload Sterilizer"
      },
      {
        routerLink: "/private/control-packing/recall-lot/bi-recalls",
        name: "Recall LOT"
      },
      {
        routerLink: "/private/control-packing/bi-monitoring",
        name: "BI Monitoring"
      }
    ]
  }

  changeLocation() {
    this.router.navigateByUrl(`/private/cssd-change-location?locationKey=${this.LocationKey}&locationTypeId=0&pageTitle=Control and Packing&redirectURL=/private/control-packing`);
  }

}
