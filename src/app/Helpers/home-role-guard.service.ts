import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { UserService } from '../Services/user.service';

@Injectable({
  providedIn: 'root'
})
export class HomeRoleGuardService implements  CanActivate {

  constructor(private userservice : UserService,public router: Router) { }

  
  canActivate(){
    
        if(!this.userservice.IsUserLogin()){
          this.router.navigateByUrl('/public/login');
          return false;
        }
        else{
          let userrecord = this.userservice.GetUserData().userrecord;
            if(userrecord.RoleId==1 ||  userrecord.RoleId==2)
            {
               return true;
            }
            else if( userrecord.RoleId==3) {
            this.router.navigateByUrl('/private/cssdoperatorscan');
             }
           else if( userrecord.RoleId==4) {
              this.router.navigateByUrl('/private/otlocation');
            }
        return true;
        }
      }
}
