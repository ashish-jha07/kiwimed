import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { UserService } from '../../../Services/user.service';
import { Status } from '../../../Models/response-model';
import { Router } from '@angular/router';
import { CommonAlertService } from '../../../Helpers/common-alert.service';
import { CssdService } from '../../../Services/cssd.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { UtilitiesService } from '../../../Helpers/utilities.service';
import { DataShareService } from '../../../Helpers/data-share.service';
import { ReceiveItemDataService } from '../../../Helpers/receive-item-data.service';
import { environment } from '../../../../environments/environment';
import * as CryptoJS from 'crypto-js';
import { Alert } from 'selenium-webdriver';
// import { SingltonserviceService } from './../../Services/singltonservice.service';
import { SingltonserviceService } from '../../../Services/singltonservice.service';
@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit ,OnDestroy {
  public LicenseKey:any = environment.LicenseKey;
  loginFormGroup: FormGroup;
  barcodeFormGroup: FormGroup;
  loginerrormessage: string;
  loginwithbarcode: boolean = false;
  barcode: string;
  barcodeerrmessage: string;
  navbarList: any;
  reportpermission: any;

  constructor(
    private formBuilder: FormBuilder,
    private userservice: UserService,
    private router: Router,
    private alertservice: CommonAlertService,
    private cssdservice: CssdService,
    private loader: NgxSpinnerService,
    private fn: UtilitiesService,
    private dataShareService: DataShareService,
    private receiveDataShareService: ReceiveItemDataService,
    private singleTonService : SingltonserviceService
  ) { }

  ngOnInit() {

    this.userservice.IsUserLogin();


    this.createform();

    if (sessionStorage.getItem('username') != null && sessionStorage.getItem('username') != "") {
      this.loginFormGroup.get('Username').setValue(sessionStorage.getItem('username'));
      this.loginFormGroup.get('RememberMe').setValue(true);
    }

  }
  createform(): void {
    this.loginFormGroup = this.formBuilder.group({
      Username: [null, Validators.required],
      Password: [null, Validators.required],
      RememberMe: [false]
    });

    this.barcodeFormGroup = this.formBuilder.group({
      barcode: [null, Validators.required],
      barcodepassword: [null, Validators.required],
    })
  }
  login() {

   
   
    if (this.loginFormGroup.valid) {

      this.loader.show();

      if (this.loginFormGroup.get('RememberMe').value == true) {
        sessionStorage.setItem('username', this.loginFormGroup.value.Username);

      }
      else {
        sessionStorage.removeItem('username');
      }
      this.userservice.Login(this.loginFormGroup.value).subscribe(resp => {

        if (resp.status == Status.Success) {
          // remove data of dispatch and receive item
          this.dataShareService.removeAllCarts();
          this.dataShareService.removeAllData();
          this.receiveDataShareService.removeAllCarts();
          this.receiveDataShareService.removeAllData();
          //

          window.sessionStorage.setItem("AuthToken", resp.data);
         this.userservice.getValidateLicense(this.LicenseKey).subscribe(respe => {
          //  if (respe.status == Status.Success) {
          //    sessionStorage.setItem("UserModules", JSON.stringify(respe.data))

           
            if (respe.status == Status.Success && respe.data) {
             
              sessionStorage.setItem("UserModules", JSON.stringify(respe.data))
          let details: any = this.userservice.GetUserData();
          this.userservice.getAllnavbars().subscribe(rep => {
            if (rep.status == Status.Success) {
              
              this.navbarList = rep.data;
              window.sessionStorage.setItem("Navbar", JSON.stringify(rep.data));
              

              // console.log(this.navbarList);
              //this.userservice.getAllReportPermission().subscribe(resp => {

                // if (resp.status == Status.Success) {
                //   this.reportpermission = resp.data;
                //   window.sessionStorage.setItem("ReportPermission", JSON.stringify(resp.data));

                  this.userservice.userpermission().subscribe(res => {
                    window.sessionStorage.setItem("_UPO", JSON.stringify(res.data));
                    window.sessionStorage.setItem("_UP", JSON.stringify(this.fn.arrayToKeyObject(res.data, 'menuName,contextId')));
                    //  window.sessionStorage.setItem("_UPC",CryptoJS.AES.encrypt(CryptoJS.enc.Utf8.parse(JSON.stringify(this.fn.arrayToKeyObject(res.data,'menuName,contextId'))), '_encryUT').toString());                 
                    CryptoJS.AES.encrypt(JSON.stringify(res.data), '_encryUT').toString();
                    var encrypted = CryptoJS.AES.encrypt(CryptoJS.enc.Utf8.parse(res.data), '_encryUT');
                    var decrypted = CryptoJS.AES.decrypt(encrypted, '_encryUT')
                    //console.log(decrypted);
                    if(this.navbarList!=null && this.navbarList.navBarMenuViewModelLists!=null){
                      this.router.navigateByUrl(this.navbarList.navBarMenuViewModelLists[0].routerLink);
                    }
                    else{
                      this.router.navigateByUrl('/private/setpassword');
                    }

                    // else if (details.userrecord.LastLogin == null || details.userrecord.ResetPassword == true || details.userrecord.PasswordExpired == true) {
                     
                    //   this.router.navigateByUrl('/private/setpassword');
                    // }
                    //else {
                     
                      // if (details.userrecord.RoleId == 1 || details.userrecord.RoleId == 2) {
                      //   this.router.navigateByUrl('/private');

                      // }
                      // else if (details.userrecord.RoleId == 3) {
                      //   this.cssdservice.GetConfiguration().subscribe(resp => {
                      //     if (resp.status == Status.Success) {
                      //       sessionStorage.setItem('CSSDConig', JSON.stringify(resp.data));
                      //     }
                      //     else {
                      //       this.alertservice.ShowErrorAlert(resp.message);
                      //     }
                      //   });

                      //   this.router.navigateByUrl('/private/cssdoperatorscan');
                      // }
                      // else if (details.userrecord.RoleId == 4) {
                      //   sessionStorage.setItem("UserID", details.userrecord.Id)
                      //   sessionStorage.setItem("RoleID", details.userrecord.RoleId)

                      //   this.router.navigateByUrl('/private/OROperatorScan');
                        
                      //   //this.router.navigateByUrl('/private/ReceiveOTitem');

                      // }
                    //}

                  });

                //}
                // else {
                //   this.reportpermission = [];
                // }
              //});
            }
            else {
              this.navbarList = [];
            }
          });
            }
            else {
              if (resp.message) {
                this.loginerrormessage = resp.message;
              }
              else {
                this.loginerrormessage = "This Hospital is not active, Please contact to system admin.";
              }
            }
          });
        }
        else {
          this.loginerrormessage = resp.message;
        }
        this.loader.hide();
      });
    }
    else {
      // Object.values(this.loginFormGroup.controls).forEach((ele)=>{
      //   ele.markAsTouched();
      // })
      let obj = this.loginFormGroup.controls;
      Object.keys(obj).map(
        function (e) {
          return obj[e]
        }
      ).forEach((ele) => {
        ele.markAsTouched();
      })
    }
  }
  Loginwithbarcode() {

    this.loginwithbarcode = !this.loginwithbarcode;
    this.loginFormGroup.reset();
    this.loginerrormessage = null;
    this.barcodeFormGroup.reset();
    this.barcodeFormGroup.get('barcode').reset();
    this.barcodeFormGroup.get('barcodepassword').reset();
    this.barcodeerrmessage = null;
  }

  BarcodeLogin() {
    if (this.barcodeFormGroup.valid) {
      this.loader.show();

      this.userservice.Barcode(this.barcodeFormGroup.value.barcode, this.barcodeFormGroup.value.barcodepassword).subscribe(resp => {
        this.loader.hide();

        if (resp.status == Status.Success) {
          sessionStorage.setItem("AuthToken", resp.data);
          let details: any = this.userservice.GetUserData();
          if (details.userrecord.LastLogin == null || details.userrecord.ResetPassword == true || details.userrecord.PasswordExpired == true) {
            this.router.navigateByUrl('/private/setpassword');
          }
          else {
            if (details.userrecord.RoleId == 1 || details.userrecord.RoleId == 2) {
              this.router.navigateByUrl('/private');
            }
            else if (details.userrecord.RoleId == 3) {
              this.cssdservice.GetConfiguration().subscribe(resp => {
                if (resp.status == Status.Success) {
                  sessionStorage.setItem('CSSDConig', JSON.stringify(resp.data));
                }
                else {
                  this.alertservice.ShowErrorAlert(resp.message);
                }
              });

              this.router.navigateByUrl('/private/cssdoperatorscan');
            }
            else if (details.userrecord.RoleId == 4) {

              this.router.navigateByUrl('/private/ReportIncident');
            }
          }
        }
        else {
          this.barcodeerrmessage = resp.message;
        }
      });

    } else {
      // Object.values(this.barcodeFormGroup.controls).forEach((ele) => {
      //   ele.markAsTouched();
      // })
      let obj = this.barcodeFormGroup.controls;
      Object.keys(obj).map(
        function (e) {
          return obj[e]
        }
      ).forEach((ele) => {
        ele.markAsTouched();
      })
    }

  }
  ngOnDestroy() {
    if(this.navbarList){
      this.singleTonService.permissionReinitalize()
    }
  }
}
