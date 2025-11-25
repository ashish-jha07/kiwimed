import { Injectable } from '@angular/core';
import * as CryptoJS from 'crypto-js';
import { Subject, Observable } from 'rxjs';
@Injectable({
  providedIn: 'root'
})
export class SingltonserviceService {
  UserPermision: any;
  UserPermisionButton: any;
  private subject = new Subject<any>();
  private subjectForPageTitle = new Subject<any>();
  private subjectForIncidentStatus = new Subject<any>();
  private subjectForSterilizerIncidentStatus = new Subject<any>();
  private subjectToItemGetImage = new Subject<any>();

  constructor() {
    
    this.UserPermision = JSON.parse(window.sessionStorage.getItem("_UPO"));
    this.UserPermisionButton = JSON.parse(window.sessionStorage.getItem("Navbar"));
  }
  GetObjectByName(name) {
    var result = this.UserPermision.filter(f => f.menuName == name);
    if (result.length > 0)
      return result[0];

    return null;
  }
  GetObjectByMenuName(name) {
    this.UserPermisionButton = JSON.parse(window.sessionStorage.getItem("Navbar"));
    
    var result = this.UserPermisionButton.navBarMenuViewModelLists.filter(f => f.name == name);
    if (result.length > 0)
      return result[0];

    return null;
  }
  Guid() {
    var result, i, j;
    result = '';
    for (j = 0; j < 32; j++) {
      if (j == 8 || j == 12 || j == 16 || j == 20)
        result = result + '-';
      i = Math.floor(Math.random() * 16).toString(16).toUpperCase();
      result = result + i;
    }
    return result;
  }
  GetKeyValueFromStorage(keyName): any {
    return sessionStorage.getItem(keyName);
  }
  SetKeyValueToStorage(keyName, value): any {
    return sessionStorage.setItem(keyName, value);
  }
  RemoveKeyFromStorage(keyName): any {
    return sessionStorage.removeItem(keyName);
  }
  UpadteCSSDLocationForAllScreens(locationId, locationName) {
    sessionStorage.setItem("CSSDLocation", locationId);
    sessionStorage.setItem("LMLocation", locationId); // For Location Monitoring
    sessionStorage.setItem("SAMLocation", locationId); // For Storage Area Module
    sessionStorage.setItem("ControlLocation", locationId); // For Control and packing
    sessionStorage.setItem("DeconLocation", locationId); // For Decontamination
    sessionStorage.setItem("IncidentLocation", locationId);// For Incident Reoprting
    //To Store Location Name
    sessionStorage.setItem("CSSDLocationName", locationName);
    sessionStorage.setItem("LMLocationName", locationName); // For Location Monitoring
    sessionStorage.setItem("SAMLocationName", locationName); // For Storage Area Module
    sessionStorage.setItem("ControlLocationName", locationName); // For Control and packing
    sessionStorage.setItem("DeconLocationName", locationName); // For Decontamination
    sessionStorage.setItem("IncidentLocationName", locationName);// For Incident Reoprting
  }
  UpadteCSSDUserMenuVisibility(isVisible: boolean) {
    setTimeout(() => {
      this.subject.next(isVisible);
    }, 10);
  }
  GetCSSDUserMenuVisibility() {
    return this.subject.asObservable();
  }

  UpdatePageTitle(title:string) {
    setTimeout(() => {
      this.subjectForPageTitle.next(title);
    }, 10);
  }
  GetPageTitle() {
    return this.subjectForPageTitle.asObservable();
  }

  UpdateReceiveItemStatusOnIncidentReport(incidentItemId: string) {
    this.subjectForIncidentStatus.next(incidentItemId);
  }
  GetReceiveItemIncidentStatus() {
    return this.subjectForIncidentStatus.asObservable();
  }
  UpdateSterilizerItemsStatusOnIncidentReport(incidentItemId: string) {
    this.subjectForSterilizerIncidentStatus.next(incidentItemId);
  }
  GetSterilizerIncidentStatus() {
    return this.subjectForSterilizerIncidentStatus.asObservable();
  }
  UpdateItemClickedImage(itemId: string, image: any) {
    var ii: any = [];
    ii.itemId = itemId;
    ii.image = image;
    this.subjectToItemGetImage.next(ii);
  }
  GetItemClickedImage() {
    return this.subjectToItemGetImage.asObservable();
  }

  permissionReinitalize(){
    this.UserPermision = JSON.parse(window.sessionStorage.getItem("_UPO"));
    this.UserPermisionButton = JSON.parse(window.sessionStorage.getItem("Navbar"));
  }
}
