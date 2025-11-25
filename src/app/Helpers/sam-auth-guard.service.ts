import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { UserService } from '../Services/user.service';
import { StorageAreaService } from '../Services/storage-area.service';

@Injectable({
  providedIn: 'root'
})
export class SAMAuthGuardService implements CanActivate {


  constructor(public userservice: UserService, public storageAreaService: StorageAreaService,public router: Router) { }

  canActivate() {
    debugger;
    if (!this.userservice.IsUserLogin()) {
      this.router.navigateByUrl('/public/login');
      return false;
    }
    else if (!this.storageAreaService.GetUserScanedBarCode() && this.router.url != '/private/sterile-storage/sam-operator') {
      this.router.navigateByUrl('/private/sterile-storage/sam-operator');
      return false;
    }
    else if (!this.storageAreaService.GetUserScanedLocation() && this.router.url != '/private/sterile-storage/sam-location' && this.router.url != '/private/sterile-storage/sam-operator') {
      this.router.navigateByUrl('/private/sterile-storage/sam-location');
      return false;
    }
    return true;
  }

}
