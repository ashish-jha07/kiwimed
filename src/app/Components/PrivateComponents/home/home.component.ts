import { Component, OnInit } from '@angular/core';
import { UserService } from '../../../Services/user.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.css']
})  
export class HomeComponent implements OnInit {
  name: string;

  constructor(private userservice: UserService, private router: Router) { }

  ngOnInit() {
    let userdata = this.userservice.GetUserData();
    if(userdata){
      this.name =  userdata.userrecord.FirstName + " " + userdata.userrecord.LastName
    }
    // if (userdata.userrecord.RoleId==4)
    //   this.router.navigateByUrl("/private/or-dashboard");
    // else if (userdata.userrecord.RoleId == 3)
      this.router.navigateByUrl("/private/cssd-dashboard");
  }
  
}
