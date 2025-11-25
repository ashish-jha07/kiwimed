import { ActivatedRoute, Router } from '@angular/router';
import {  FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Status } from '../../../../Models/response-model';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { Component, OnInit, ViewChild, ElementRef,ChangeDetectorRef } from '@angular/core';
import { HomeService } from '../../../../Services/home.service';
import { ImageType } from '../../../../Models/ImageType';
import { UtilitiesService } from '../../../../Helpers/utilities.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';
// import { Subscription } from 'rxjs';
import {  BsModalRef } from 'ngx-bootstrap/modal';
import { Subscription } from 'rxjs';
import { BsDatepickerConfig } from 'ngx-bootstrap';
import { HospitalconfigurationService } from '../../../../Services/hospitalconfiguration.service';
import { Hospitalconfiguremodal } from '../../../../Models/hospitalconfiguremodal';
import { DatePipe } from '@angular/common';
import { UserService } from '../../../../Services/user.service';

declare var $: any;
@Component({
  selector: 'app-hospitalconfigurationview',
  templateUrl: './hospitalconfigurationview.component.html',
  styleUrls: ['./hospitalconfigurationview.component.css']
})
export class HospitalconfigurationviewComponent implements OnInit {
  
  imgurl                        : string ='assets/images/upload-files.png';
  oldurl                        : string;
  ImageName                     : any;
  hospitalConfigureDate         : any;
  isAdmin  : Boolean = false;


  constructor(private route: ActivatedRoute,
     private hospitalconfigService: HospitalconfigurationService,
     private alertservice: CommonAlertService, 
     private formBuilder: FormBuilder,
     private router: Router, private utility: UtilitiesService ,
     private homeService: HomeService, 
     private loader : NgxSpinnerService, 
     private userservice: UserService,
     ) 
     {
      this.LoadFormValue();
      
      let userdata = this.userservice.GetUserData();
      if (userdata != null) {
        let currentRoleID = userdata.userrecord.RoleId;
        if(currentRoleID == 2){
          this.isAdmin=true
        }
      }
      
  }

  ngOnInit() {
    // this.loader.show();
    // this.oldurl = this.imgurl;
    // this.loader.hide();
  }


  loadHospitalImage(): any {
    this.homeService.GetImageUrl(ImageType.Hospital, this.ImageName).subscribe(resp => {
      if (resp.status == Status.Success) {
        this.imgurl = resp.data;
      }
    })
  }

  
  LoadFormValue(): any {
    this.loader.show()
    this.hospitalconfigService.GetHospitalById().subscribe(resp => {
    
      if (resp.status == Status.Success && resp.data!="") {      
        let value     = resp.data
       this.hospitalConfigureDate=value;
        this.ImageName = resp.data.hospitalLogo;
        this.loadHospitalImage();
        
      }
      else{
        this.router.navigate(['/private/hospitalConfigurationadd'])
        // this.isAddmode=true;
        this.hospitalConfigureDate=null;
      }
      this.loader.hide()
    })
  }

  EditConfirm(){  
    this.router.navigate(['/private/hospitalConfigurationadd'])
  }
 
}
