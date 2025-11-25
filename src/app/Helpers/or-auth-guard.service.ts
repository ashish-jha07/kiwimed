import { Injectable } from '@angular/core';
import { CanActivate, Router, RouterStateSnapshot, ActivatedRouteSnapshot } from '@angular/router';
import { UserService } from '../Services/user.service';
import { SingltonserviceService } from '../Services/singltonservice.service'

@Injectable({
  providedIn: 'root'
})
export class ORAuthGuardService implements CanActivate {


  constructor(public userservice: UserService,
    public fa: SingltonserviceService,
    public router: Router) { }

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot)  {
    if (!this.userservice.IsUserLogin()) {
      this.router.navigateByUrl('/public/login');
      return false;
    }
   //if (!this.userservice.HasModulePermission('CSSD')) {
   //   this.router.navigateByUrl('/public/login');
   //   return false;
   // }
    else if (!this.fa.GetKeyValueFromStorage("OperatorBarCode")) {  // && this.router.url != '/private/cssdoperatorscan'
      this.router.navigateByUrl('/private/OROperatorScan?redirectURL=' + state.url);
      return false;
    }
    else if (!this.fa.GetKeyValueFromStorage("OTLocation")) {
      this.router.navigateByUrl('/private/orlocation?redirectURL=' + state.url);
      return false;
    }
    return true;
  }

}
