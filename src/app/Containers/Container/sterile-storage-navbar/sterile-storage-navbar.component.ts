import { Component, OnInit } from '@angular/core';
import { UserService } from '../../../Services/user.service';
import { SingltonserviceService } from '../../../Services/singltonservice.service';
import { CommonAlertService } from '../../../Helpers/common-alert.service';
import { Status } from '../../../Models/response-model';

@Component({
  selector: 'app-sterile-storage-navbar',
  templateUrl: './sterile-storage-navbar.component.html',
  styleUrls: ['./sterile-storage-navbar.component.css']
})
export class SterileStorageNavbarComponent implements OnInit {
  name;
  shownavbar: boolean = false;
  UserPermision = []
  navbarList: any[];
  currentRoleId: number;
  constructor(private userservice: UserService, private fn: SingltonserviceService, private alertService: CommonAlertService) {

  }

  ngOnInit() {
    var navList = JSON.parse(window.sessionStorage.getItem("Navbar"));
    //var filtered = navList.filter(u => u.id == 44 ||);
    //var filtered = navList.filter(u => u.name == 'Change Item Location' || u.name == 'Receive Items' || u.name == 'Dispatch Items' || u.name == 'Storage Area Reports');
    //this.navbarList = filtered;

    this.navbarList = [
      {
        routerLink: "/private/sterile-storage/change-item-location/0",
        name: "Item Location"
      },
      //{
      //  routerLink: "/private/sterile-storage/receive-cart-scan",
      //  name: "Receive Items"
      //},
      {
        routerLink: "/private/sterile-storage/storage-trolleys",
        name: "Active Storage Trolleys"
      },

      {
        routerLink: "/private/sterile-storage/cart-scan",
        name: "Dispatch Items"
      },
      {
        routerLink: "/private/sterile-storage/reports",
        name: "Storage Area Reports"
      }
    ]

  }
  getNavbars(): any {


    // if () {
    //   this.navbarList = resp.data;
    // }
    // else {
    //   this.navbarList = [];
    // }

  }

}
