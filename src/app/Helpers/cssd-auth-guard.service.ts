import { Injectable } from '@angular/core';
import { CanActivate, Router, RouterStateSnapshot, ActivatedRouteSnapshot } from '@angular/router';
import { UserService } from '../Services/user.service';
import { SingltonserviceService } from '../Services/singltonservice.service'

@Injectable({
  providedIn: 'root'
})
export class CSSDAuthGuardService implements CanActivate {


  constructor(public userservice: UserService,
    public fa: SingltonserviceService,
    public router: Router) { }

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot)  {
    if (!this.userservice.IsUserLogin()) {
      this.router.navigateByUrl('/public/login');
      return false;
    }
   if (!this.userservice.HasModulePermission('CSSD')) {
      this.router.navigateByUrl('/public/login');
      return false;
    }
    else if (!this.fa.GetKeyValueFromStorage("OperatorBarCode")) {  // && this.router.url != '/private/cssdoperatorscan'
     this.router.navigateByUrl('/private/cssdoperatorscan?redirectURL=' + state.url);
      return false;
    }
    else if (!this.fa.GetKeyValueFromStorage("CSSDLocation")) {
     this.router.navigateByUrl('/private/cssd-location?redirectURL=' + state.url);
      return false;
    }
    return true;
  }

}
