import { Component, OnInit } from '@angular/core';
import { UserService } from '../../../Services/user.service';
import { SingltonserviceService } from '../../../Services/singltonservice.service';
import { CommonAlertService } from '../../../Helpers/common-alert.service';
import { Status } from '../../../Models/response-model';
import { Subscription } from 'rxjs';
import { Router } from '@angular/router';

@Component({
  selector: 'app-cssd-navbar',
  templateUrl: './cssd-navbar.component.html',
  styleUrls: ['./cssd-navbar.component.css']
})
export class CSSDNavbarComponent implements OnInit {
  cssdNavBarList: any[];
  isMenuShow: boolean = true;
  subscription: Subscription;
  constructor(private userservice: UserService, private fn: SingltonserviceService, private alertService: CommonAlertService,private router: Router,) {
    this.subscription = this.fn.GetCSSDUserMenuVisibility().subscribe(isMenuShow =>
    { this.isMenuShow = isMenuShow;});
  }

  ngOnInit() {
    this.bindNavBarMenus();
  }
  bindNavBarMenus() {
    this.cssdNavBarList = [
      {
        routerLink: "/private/cssd-dashboard",
        name: "<i class='fa fa-user f-18'></i> Central Dashboard"
      },
      {
        routerLink: "/private/de-con/decon-receive-cart-scan",
        name: "<i class='fa fa-refresh f-18'></i> Decontamination"
      },
      {
        routerLink: "/private/control-packing",
        name: "<i class='fa fa-cubes f-18'></i> Control & Packing"
      },
      {
        routerLink: "/private/sterile-storage",
        name: "<i class='fa fa-database f-18'></i> Sterile Storage"
      },
      {
        routerLink: "/private/location-monitoring",
        name: "<i class='fa fa-user f-18'></i> Location Monitoring"
      },
      {
        routerLink: "/private/incidents",
        name: "<i class='fa fa-file-text f-18'></i> Incidents Reporting"
      }
    ]
  }

}
