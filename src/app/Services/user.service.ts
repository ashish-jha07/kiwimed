import { Injectable } from '@angular/core';
import { HttpDataService } from './http-data.service';
import { Observable } from 'rxjs';
import { ResponseModel } from '../Models/response-model';
import { Router } from '@angular/router';
import { JwtHelperService } from '@auth0/angular-jwt';
import { UserModal } from '../Models/usermodal';
import { ngxZendeskWebwidgetService } from 'ngx-zendesk-webwidget';

@Injectable()
export class UserService {
  jwthelper: JwtHelperService;
  constructor(private httpdataservice: HttpDataService, private router: Router, private _ngxZendeskWebwidgetService: ngxZendeskWebwidgetService) {

    this.jwthelper = new JwtHelperService();
  }


  GetUserData() {
    if (this.IsUserLogin()) {
      let token = sessionStorage.getItem('AuthToken');
      let decodedtoken = this.jwthelper.decodeToken(token);
      let userrecord: UserModal = JSON.parse(decodedtoken.Userrecord);
      let username: string = decodedtoken.Username;
      const userdata: any = { userrecord: userrecord, username: username };
      return userdata;
    }
    else {
      return null
    }
  }



  IsUserLogin() {
    if (this.isTokenExpired()) {
      sessionStorage.removeItem('AuthToken');
      sessionStorage.clear();
      this.router.navigateByUrl('/public/login');
      return false;
    }
    return true;

  }

  HasModulePermission(moduleName) {
    var allModules = JSON.parse(sessionStorage.getItem('UserModules'));
    if (allModules) {
      let item = allModules.find(m => m.moduleName == moduleName);
      if (item) {
        return true;
      }
    }
    return false;
  }

  isTokenExpired() {
    return this.jwthelper.isTokenExpired(sessionStorage.getItem('AuthToken'));
  }

  Login(data) {
    this._ngxZendeskWebwidgetService.hide();
    return <Observable<ResponseModel>>this.httpdataservice.PostData("/User/login", data);
  }
  userpermission() {
    return <Observable<ResponseModel>>this.httpdataservice.GetData("/users/userpermission");
  }

  Barcode(barcode, password) {
    return <Observable<ResponseModel>>this.httpdataservice.PostData("/User/barcode?barcode=" + barcode + "&password=" + password, null)
  }

  logout() {
    this._ngxZendeskWebwidgetService.show();
    sessionStorage.removeItem('AuthToken');
    sessionStorage.removeItem('Navbar');
    sessionStorage.removeItem('ReportPermission');
    sessionStorage.removeItem('_UPO');
    sessionStorage.removeItem('_UP');
    sessionStorage.removeItem('SAMOperatorBarCode');
    sessionStorage.removeItem('OperatorBarCode');
    sessionStorage.removeItem('SAMLocation');
    sessionStorage.removeItem('CSSDLocation');
    sessionStorage.removeItem('UserModules');
    sessionStorage.setItem('dispatchCarts', null);
    sessionStorage.setItem('appDataDispatch', null);
    var n = sessionStorage.length;
    while (n--) {
      var key = sessionStorage.key(n);
      sessionStorage.removeItem(key);
    }
    this.router.navigateByUrl('/public/login');
  }
  SetPassword(Data): any {
    return <Observable<ResponseModel>>this.httpdataservice.PostData("/User/setpassword", Data);
  }
  ChangePassword(Data): any {
    return <Observable<ResponseModel>>this.httpdataservice.PostData("/User/changepassword", Data);
  }

  GetAllOperaters(search: string, pno) {
    return <Observable<ResponseModel>>this.httpdataservice.GetData("/Operator/getalluser?search=" + search + "&pno=" + pno);
  }



  CreateOperator(formData: FormData): any {

    return <Observable<ResponseModel>>this.httpdataservice.PostData("/Operator/createuser", formData)
  }
  GetAllOperatersType(): any {
    return <Observable<ResponseModel>>this.httpdataservice.GetData("/User/role");

  }
  // getValidateLicense(value) {
  //   return <Observable<ResponseModel>>this.httpdataservice.GetDataAdmin("/UserLicense/ValidateUserLicense?key=" + value);
  // }
  getValidateLicense(value) {
    return <Observable<ResponseModel>>this.httpdataservice.GetData("/User/ValidateUserLicense?key=" + value);
  }

  getAllDesignations(): any {
    return <Observable<ResponseModel>>this.httpdataservice.GetData("/User/designation");
  }
  // getAllnavbars(): any {
  //   return <Observable<ResponseModel>>this.httpdataservice.GetData("/User/navbar");
  // }
  getAllnavbars(): any {
    return <Observable<ResponseModel>>this.httpdataservice.GetData("/User/navbarbyrole");
  }

  getAllReportPermission(): any {
    return <Observable<ResponseModel>>this.httpdataservice.GetData("/User/reportpermission");
  }
  getnavbarlist(navbarlist) {
    if (navbarlist != null || navbarlist != '') {
      return navbarlist
    }
  }

  SaveOperator(Operator): any {
    return <Observable<ResponseModel>>this.httpdataservice.PostData("/Operator/createuser", Operator);
  }
  GetOperatorById(operatorId: string): any {
    return <Observable<ResponseModel>>this.httpdataservice.GetData("/Operator/getedituser?userid=" + operatorId)
  }

  RemoveImage(operatorId: string): any {
    return <Observable<ResponseModel>>this.httpdataservice.GetData("/Operator/Removeimage?userid=" + operatorId);
  }
  UpdateOperator(Operator: any): any {
    return <Observable<ResponseModel>>this.httpdataservice.PostData("/Operator/edituser", Operator)
  }
  UpdateOperatorProfile(Operator: any): any {
    return <Observable<ResponseModel>>this.httpdataservice.PostData("/Operator/updateoperatorprofile", Operator)
  }


  CheckUsername(username: any): any {
    return <Observable<ResponseModel>>this.httpdataservice.GetData("/Operator/username?username=" + username);

  }
  CheckEmail(email: any): any {
    return <Observable<ResponseModel>>this.httpdataservice.GetData("/Operator/email?email=" + email);

  }
  GetOperaters() {
    return <Observable<ResponseModel>>this.httpdataservice.GetData("/Operator/getallcssduser");
  }
  LoadUserProfileImage(operatorId: string): any {
    return <Observable<ResponseModel>>this.httpdataservice.GetData("/Operator/getimagesrc?id=" + operatorId);

  }
  AssignTempCard(value: any): any {

    return <Observable<ResponseModel>>this.httpdataservice.PostData("/Operator/createtempcard", value);

  }
  deleteOperator(operatorId: string): any {
    return <Observable<ResponseModel>>this.httpdataservice.GetData("/Operator/deleteuser?id=" + operatorId);

  }

  resetpassword(data): any {
    return <Observable<ResponseModel>>this.httpdataservice.PostData("/User/resetpassword", data);
  }

  checkIsTempCardAssigned(operatorId: string): any {
    return <Observable<ResponseModel>>this.httpdataservice.GetData("/Operator/checktempcardstatus?operaterId=" + operatorId);
  }
  getActiveUsers(): any {
    return <Observable<ResponseModel>>this.httpdataservice.GetData("/users/getactiveusers");

  }
  getActiveEditUsers(Module, id): any {
    return <Observable<ResponseModel>>this.httpdataservice.GetData("/users/getactiveEditusers?module=" + Module + "&id=" + id);

  }
  ForGotPassword(username): any {

    return <Observable<ResponseModel>>this.httpdataservice.GetData("/users/forgotpassword?Username=" + username);
  }

  GetAllOperatorReport(value) {
    return <Observable<ResponseModel>>this.httpdataservice.GetData("/Operator/getoperatorreports?operatortype=" + value.RoleId + "&designation=" + value.DesignationId + "&status=" + value.Status + "&gender=" + value.gender + "&search=" + value.search);
  }

  Associationitem(associationid: any): any {
    return <Observable<ResponseModel>>this.httpdataservice.GetData("/Operator/patientassociationitem?associationid=" + associationid);

  }
  AssociationitemHeader(mrnno, associationid: any): any {
    return <Observable<ResponseModel>>this.httpdataservice.GetData("/Operator/getassociationitemheader?mrnno=" + mrnno + "&associationid=" + associationid);

  }

  CheckRFID(value: any, operatorId?): any {
    if (operatorId == null) {
      return <Observable<ResponseModel>>this.httpdataservice.GetData("/Operator/checkrfid?rfid=" + value);

    }
    else {
      return <Observable<ResponseModel>>this.httpdataservice.GetData("/Operator/checkrfid?rfid=" + value + "&operatorId=" + operatorId);
    }
  }

  DownloadFileXl(search) {
    return <Observable<Blob>>this.httpdataservice.DownloadFileXL("/Operator/userlistreportxlsx?search="+search);
  }

}
