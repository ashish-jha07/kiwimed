import { Component, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { SingltonserviceService } from '../../../../../Services/singltonservice.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-decontamination-packing-navbar',
  templateUrl: './decontamination-packing-navbar.component.html',
  styleUrls: ['./decontamination-packing-navbar.component.css']
})
export class DecontaminationPackingNavbarComponent implements OnInit {
  menuNavBarList: any[];
  Location: string;
  LocationKey: string = "DeconLocation"
  subscription: Subscription;
  pageTitle: string = "Decontamination Area";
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
        routerLink: "/private/de-con/decon-receive-cart-scan",
        name: "Receive Items"
      },
      {
        routerLink: "/private/de-con/decon-cleaning-item-scan",
        name: "Cleaning"
      },
      {
        routerLink: "/private/de-con/decon-disinfection",
        name: "Disinfection"
      },
      {
        routerLink: "/private/de-con/decon-unload-disinfection",
        name: "Disinfection Unload"
      },
      {
        routerLink: "/private/de-con/decon-receive-lonar-item",
        name: "Receive Loaner Items"
      },
      {
        routerLink: "/private/incidents",
        name: "Incident Reporting"
      }
    ]
  }

  changeLocation() {
    this.router.navigateByUrl(`/private/cssd-change-location?locationKey=${this.LocationKey}&locationTypeId=0&pageTitle=Decontamination Area&redirectURL=/private/de-con`);
  }

}
