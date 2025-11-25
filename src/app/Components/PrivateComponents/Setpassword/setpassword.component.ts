import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators, FormGroup } from '@angular/forms';
import { UserService } from '../../../Services/user.service';
import { UserModal } from '../../../Models/usermodal';
import { Status } from '../../../Models/response-model';
import { Router } from '@angular/router';
import { CommonAlertService } from '../../../Helpers/common-alert.service';
import { NgxSpinnerService } from 'ngx-spinner';

@Component({
  selector: 'app-setpassword',
  templateUrl: './setpassword.component.html',
  styleUrls: ['./setpassword.component.css']
})
export class SetpasswordComponent implements OnInit {
    resetformgroup: FormGroup;
  showmismatcherror: boolean = false;

  constructor(private formBuilder: FormBuilder, private userservice: UserService, private router: Router,private alertservice:CommonAlertService,private loader:NgxSpinnerService) { }

  ngOnInit() {
    this.createform();
  }
    createform(): any {
      this.resetformgroup = this.formBuilder.group({
        NewPassword: [null, Validators.required],
        ConfirmPassword: [null, Validators.required]

      })
    }

  SetPassword() {
    if (this.resetformgroup.valid) {
      if (this.resetformgroup.get('NewPassword').value != this.resetformgroup.get('ConfirmPassword').value) {
        this.showmismatcherror = true;
      }
      else {
      this.loader.show();

        let userdata : UserModal = new UserModal();
        userdata.NewPassword = this.resetformgroup.value.NewPassword;
        let udata = this.userservice.GetUserData();
        userdata.Id = udata.userrecord.Id;
        userdata.Username = udata.username;
        this.showmismatcherror = false;
        this.userservice.SetPassword(userdata).subscribe(resp => {
      this.loader.hide();

          if (resp.status == Status.Success) {
            this.alertservice.ShowSuccessAlert(resp.message);
            this.router.navigateByUrl('/public/login');
          }
          else {
            this.alertservice.ShowErrorAlert(resp.message);
          }
        })
        
      }
    }
    else{
      // Object.values(this.resetformgroup.controls).forEach((ele)=>{
      //   ele.markAsTouched();
      // })
      let obj = this.resetformgroup.controls;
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
