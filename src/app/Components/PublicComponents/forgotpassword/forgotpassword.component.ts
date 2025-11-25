import { Component, OnInit } from '@angular/core';
import { UserService } from '../../../Services/user.service';
import { FormBuilder, Validators, FormGroup } from '@angular/forms';
import { Status } from '../../../Models/response-model';
import { CommonAlertService } from '../../../Helpers/common-alert.service';
import { Router } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';

@Component({
  selector: 'app-forgotpassword',
  templateUrl: './forgotpassword.component.html',
  styleUrls: ['./forgotpassword.component.css']
})
export class ForgotpasswordComponent implements OnInit {
  forgotPasswordForm: FormGroup;

  constructor(private userservice: UserService, private formBuilder: FormBuilder, private alert: CommonAlertService, private router: Router, private loader: NgxSpinnerService) { }

  ngOnInit() {
    this.forgotPasswordForm = this.formBuilder.group({
      Username: [null, Validators.required]
    })
  }
  reset() {
    if (this.forgotPasswordForm.valid) {
      this.loader.show();
      this.userservice.ForGotPassword(this.forgotPasswordForm.value.Username).subscribe(resp => {
        this.loader.hide();

        if (resp.status == Status.Success) {
          this.alert.ShowSuccessAlert(resp.message);
          this.router.navigateByUrl('/public/login');
        }
        else {
          this.alert.ShowErrorAlert(resp.message);
        }
      });
    }
    else {
      // Object.values(this.forgotPasswordForm.controls).forEach((ele) => {
      //   ele.markAsTouched();
      // })
      let obj = this.forgotPasswordForm.controls;
      Object.keys(obj).map(
        function(e){
          return obj[e]
        }
      ).forEach((ele)=>{
        ele.markAsTouched();
      })
    }
  }
}
