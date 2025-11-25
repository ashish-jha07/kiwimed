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

declare var $: any;
@Component({
  selector: 'app-hospitalconfigurationentry',
  templateUrl: './hospitalconfigurationentry.component.html',
  styleUrls: ['./hospitalconfigurationentry.component.css']
})
export class HospitalconfigurationentryComponent implements OnInit {
  @ViewChild('file') file       : ElementRef;
  bsModalRefDiscard             : BsModalRef;
  hospitalConfigureForm         : FormGroup;
  imgurl                        : string ='assets/images/upload-files.png';
  oldurl                        : string;
  ImageName                     : any;
  UserPermision                 : any;
  errmsg                        : string;
  // subscription                  : Subscription;
  // Files                         : any = [];
  isSubmitted                   : boolean = false;
  maximumDate                   : Date = new Date();
  bsdatepickerConfig            : Partial<BsDatepickerConfig>;
  hospitalId                    : any;
  // isAddmode                     : boolean = false;
  // isViewMode                    : boolean = true;
  hospitalConfigureDate         : any;
  private routeReuseStrategy:any;


  constructor(private route: ActivatedRoute,
     private hospitalconfigService: HospitalconfigurationService,
     private alertservice: CommonAlertService, 
     private formBuilder: FormBuilder,
     private router: Router, private utility: UtilitiesService ,
     private homeService: HomeService, 
     private loader : NgxSpinnerService, 
     private fn: SingltonserviceService,
     private datepipe: DatePipe,
     private changeDetectorRef: ChangeDetectorRef
     ) 
     {
      this.routeReuseStrategy = this.router.routeReuseStrategy.shouldReuseRoute;
      this.router.routeReuseStrategy.shouldReuseRoute = () => false;
      //this.isViewMode = false;
      this.LoadFormValue();
      
    // this.UserPermision=fn.GetObjectByName('Category');

  }

  ngOnInit() {
    this.bsdatepickerConfig = Object.assign({}, { containerClass: 'theme-dark-blue', dateInputFormat: 'DD-MM-YYYY' });
    
    this.CreatehospitalConfigureForm();
    this.loader.show();
    this.oldurl = this.imgurl;
   

    this.loader.hide();

    if(this.hospitalId==null || this.hospitalId==undefined){
      // this.IsHide=false;
    }
    // this.hospitalConfigureForm.get('StartDate').valueChanges.subscribe( x => console.log("start date",x));
    // this.hospitalConfigureForm.get('EndDate').valueChanges.subscribe( x => console.log("end date",x));


  }
  loadHospitalImage(): any {
    this.homeService.GetImageUrl(ImageType.Hospital, this.ImageName).subscribe(resp => {
      if (resp.status == Status.Success) {
        this.imgurl = resp.data;
      }
    })
  }


  CreatehospitalConfigureForm(): any {
    this.hospitalConfigureForm = this.formBuilder.group({
      Name           : [null, Validators.required],
      Id             : [0],
      Address        : [null,Validators.required],
      HospitalLogo   : [null, Validators.required],
      StartDate      : [null, Validators.required],
      EndDate        : [null, Validators.required],
      HospitalLogoName: [null]

    })
  }

// This method for access formcontrol
  get f() { return this.hospitalConfigureForm.controls; }
  maxDate(){
  // alert()
  return   this.hospitalConfigureForm.get('EndDate').value ? this.hospitalConfigureForm.get('EndDate').value : ''
  }
  minDatebs(){
    return   this.hospitalConfigureForm.get('StartDate').value ? this.hospitalConfigureForm.get('StartDate').value : this.maximumDate 
  }
  Save() {
    debugger
   

  // console.log(this.hospitalConfigureForm.value);
  
    this.isSubmitted = true
   if(this.hospitalConfigureForm.value.Id>0){
     if(this.hospitalConfigureForm.value.HospitalLogo!=null){
      this.hospitalConfigureForm.value.HospitalLogoName=null;
     }
     else{
     
      this.hospitalConfigureForm.get('HospitalLogo').setValidators(null);
       this.hospitalConfigureForm.get('HospitalLogo').updateValueAndValidity();
     }
    }
    if (this.hospitalConfigureForm.valid  && (this.errmsg ==null || this.errmsg=='')) {      
      let value  : Hospitalconfiguremodal= this.hospitalConfigureForm.value;
      
      value.StartDate = this.datepipe.transform(value.StartDate, this.homeService.SystemDateFormats.serverDateFormat);
      value.EndDate = this.datepipe.transform(value.EndDate, this.homeService.SystemDateFormats.serverDateFormat);
     
         let formdata = new FormData();
        
        for (var key in value) {
          if (value[key] == null) {
            continue;
          }
          formdata.append(key, value[key]);

        }
      
        this.hospitalconfigService.createhospital(formdata).subscribe(resp => {
          if (resp.status == Status.Success) {
            this.alertservice.ShowSuccessAlert(resp.message);
            // this.LoadFormValue();
            this.router.navigateByUrl('/private/hospitalConfiguration');
          }
          else {
            this.alertservice.ShowErrorAlert(resp.message);
          }
        });
      
    }
    else {
      let obj = this.hospitalConfigureForm.controls;
      Object.keys(obj).map(
        function(e){
          return obj[e]
        }
      ).forEach((ele)=>{
        ele.markAsTouched();
      })
    }
  }
  
  LoadFormValue(): any {
    // this.hospitalConfigureForm.reset()
    this.loader.show()
    this.hospitalconfigService.GetHospitalById().subscribe(resp => {
    
    debugger
      if (resp.status == Status.Success && resp.data!="") {      
        let value     = resp.data
        // this.isAddmode=false;
        // this.isViewMode=false;
        
       this.hospitalConfigureDate=value;
        
        this.hospitalConfigureForm.get('Name').setValue(value.name);
        this.hospitalConfigureForm.get('Id').setValue(value.id);
        this.hospitalConfigureForm.get('Address').setValue(value.address);


        this.hospitalConfigureForm.get('StartDate').setValue(new Date(value.startDate));
        // this.hospitalConfigureForm.get('Id').setValue(value.Id);
        this.hospitalConfigureForm.get('EndDate').setValue(new Date(value.endDate));
        if(value.hospitalLogo!=null)
        {
          this.hospitalConfigureForm.get('HospitalLogoName').setValue(value.hospitalLogo);
        }

        this.ImageName = resp.data.hospitalLogo;
        this.loadHospitalImage();
        
      }
      else{
        // this.isAddmode=true;
        this.hospitalConfigureDate=null;
      }
      this.loader.hide()
    })
  }

  

  
  
  
  EditConfirm(){  

    // this.isAddmode = true
    // this.isViewMode = true
    this.loader.show()

    this.hospitalconfigService.GetHospitalById().subscribe(resp => {
    this.loader.hide()
      if (resp.status == Status.Success && resp.data!="") {      
        let value     = resp.data
       
       this.hospitalConfigureDate=value;
        
        this.hospitalConfigureForm.get('Name').setValue(value.name);
        this.hospitalConfigureForm.get('Id').setValue(value.id);
        this.hospitalConfigureForm.get('Address').setValue(value.address);

        // console.log(value,"value");
        
        
        this.hospitalConfigureForm.get('StartDate').setValue(value.startDate != null && value.startDate != '' ? new Date(value.startDate) : null);
        // this.hospitalConfigureForm.get('Id').setValue(value.Id);
        this.hospitalConfigureForm.get('EndDate').setValue(new Date(value.endDate));
        if(value.hospitalLogo!=null)
        {
          this.hospitalConfigureForm.get('HospitalLogoName').setValue(value.hospitalLogo);
        }

        this.ImageName = resp.data.hospitalLogo;
        this.loadHospitalImage();
        
      }
      else{
        // this.isAddmode=true;
        this.hospitalConfigureDate=null;
      }
    })
  }



  

/**
 * This method used for show user upload image 
 */
  OnFileSelect() {
    
    
    
    var files = this.file.nativeElement.files;
    if (files && files[0])
    if(this.utility.validateImage(files[0].name)){
      this.errmsg = ""
    if (files && files[0]) {
     
      const max_width = 300;
      const max_height = 100;
      this.hospitalConfigureForm.patchValue({
        HospitalLogo: files[0],
      })
      var type = files[0].type;
      if (type == 'image/x-png' || type == 'image/png' || type == 'image/gif' || type == 'image/jpeg' || type == 'image/jpg') {
        var reader = new FileReader();
        reader.onloadend = () => {
          
          this.imgurl = reader.result.toString();
        }
       
        reader.onload = (e: any) => {
          const image = new Image();
          image.src = e.target.result;
          image.onload = rs => {
            const img_height = rs.currentTarget['height'];
            const img_width = rs.currentTarget['width'];
           if(img_width>max_width || img_height>max_height){
           this.errmsg="Image should be less then 300 pixel in width and 100 pixel in height"

           }
           else{
            this.errmsg="";
           }

          }

        }

        reader.readAsDataURL(files[0]);
      }
      else {
        this.file.nativeElement.files = null;
        this.imgurl = this.oldurl;
      }
    }
  }
  else{
    this.file.nativeElement.files =null;
    this.file.nativeElement.value =null;
    //this.alertservice.ShowErrorAlert("Please Upload Only Images");
    this.errmsg="Selected image format is not supported, please select an image in .png, .gif, .jpeg, .jpg or .png format";
    this.imgurl = 'assets/images/upload-files.png';
  }
  }
  Cancel(){
    // this.isAddmode=false;
    // this.isViewMode=false;
    // this.LoadFormValue()
    // this.errmsg= ""
    this.router.navigate(['/private/hospitalConfiguration'])
  }
  space(event) {
    if (event.target.selectionStart === 0 && event.code === 'Space'){
      event.preventDefault();
    }
  }
  
}
