import { Component, OnInit } from '@angular/core';
import { UserService } from '../../../Services/user.service';
import { SingltonserviceService } from '../../../Services/singltonservice.service';
import { CommonAlertService } from '../../../Helpers/common-alert.service';
import { Status } from '../../../Models/response-model';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent implements OnInit {
  name;
  shownavbar: boolean = false;
  UserPermision =[]
  navbarList: any[];
  currentRoleId: number;
  constructor(private router: Router,private userservice: UserService, private fn: SingltonserviceService,private alertService: CommonAlertService) {
    // var result = JSON.parse( window.sessionStorage.getItem("_UPO")); 
    // this.UserPermision = result.filter(f=> f.menuName=='Home');
    // debugger
    this.UserPermision.push(fn.GetObjectByName('Home'));
    this.UserPermision.push(fn.GetObjectByName('Operators'));
    this.UserPermision.push(fn.GetObjectByName('Machines'));
    this.UserPermision.push(fn.GetObjectByName('Category'));
    this.UserPermision.push(fn.GetObjectByName('Instruments'));
    this.UserPermision.push(fn.GetObjectByName('Sets'));
    this.UserPermision.push(fn.GetObjectByName('Control_Point'));
    this.UserPermision.push(fn.GetObjectByName('Missing'));
    this.UserPermision.push(fn.GetObjectByName('Damaged'));
    this.UserPermision.push(fn.GetObjectByName('Reports'));
    this.UserPermision.push(fn.GetObjectByName('OT_Locations'));
    this.UserPermision.push(fn.GetObjectByName('Serialized_Autoclave_Information_Report'));
    this.UserPermision.push(fn.GetObjectByName('Serialized_Operator_Information_Report'));
    this.UserPermision.push(fn.GetObjectByName('Autoclave_Performance_Report'));
    this.UserPermision.push(fn.GetObjectByName('Serialized_Lot_Information_Report'));
    this.UserPermision.push(fn.GetObjectByName('Serialized_Set_Information_Report'));
    this.UserPermision.push(fn.GetObjectByName('Missing_Instruments_Report'));
    this.UserPermision.push(fn.GetObjectByName('Damaged_Instruments_Report'));
    this.UserPermision.push(fn.GetObjectByName('Under_Repair_Instruments_Report'));
    this.UserPermision.push(fn.GetObjectByName('Discarded_Instruments_Report'));
    this.UserPermision.push(fn.GetObjectByName('Frequently_Used_Instruments_Set_Report'));
    this.UserPermision.push(fn.GetObjectByName('Never_Used_Instruments_Set_Report'));
    this.UserPermision.push(fn.GetObjectByName('Single_Instrument_Set_Usage_Report'));
    this.UserPermision.push(fn.GetObjectByName('Instrument_Purchase_Report'));
    this.UserPermision.push(fn.GetObjectByName('Serialized_Patient_Tracking_Information_Repor'));  
  }

  ngOnInit() {
    // console.log(this.UserPermision)
    let userdata = this.userservice.GetUserData();
    
    if (userdata != null) {
      this.currentRoleId = userdata.userrecord.RoleId;
      if ((userdata.userrecord.RoleId == 1 || userdata.userrecord.RoleId == 2 || userdata.userrecord.RoleId == 4) && (userdata.userrecord.PasswordExpired != true && userdata.userrecord.LastLogin != null && userdata.userrecord.ResetPassword != true)) {
        this.shownavbar = true;
      }
    }
    // this.navbarList= this.userservice.getnavbarlist('');
    
    this.navbarList = JSON.parse( window.sessionStorage.getItem("Navbar")); 
   
    // console.log(this.navbarList)
  }
  callmenu(menu){
    
     this.userservice.getAllnavbars().subscribe(rep => {
      if (rep.status == Status.Success) {
       
        window.sessionStorage.setItem("Navbar", JSON.stringify(rep.data));
        this.navbarList = [];
        this.navbarList = JSON.parse( window.sessionStorage.getItem("Navbar"));
        this.router.navigateByUrl(menu.routerLink);
      }
    })
    
    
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
