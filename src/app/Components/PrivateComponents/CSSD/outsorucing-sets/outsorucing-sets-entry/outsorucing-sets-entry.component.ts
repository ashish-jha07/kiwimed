import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { PatientAssociationService } from '../../../../../Services/patientassociation.service';
import { CssdService } from '../../../../../Services/cssd.service';
import { Status } from '../../../../../Models/response-model';
import { CommonAlertService } from '../../../../../Helpers/common-alert.service';
import { combineLatest, Subscription } from 'rxjs';
import { BsModalService, BsModalRef } from 'ngx-bootstrap';
import { NgxSpinnerService } from 'ngx-spinner';
import { SingltonserviceService } from '../../../../../Services/singltonservice.service';
import { HomeService } from '../../../../../Services/home.service';
import { Router, ActivatedRoute } from '@angular/router';
import { Location } from '@angular/common';
import { SetService } from '../../../../../Services/set.service';
import { CategoryService } from '../../../../../Services/category.service';
import { DomSanitizer } from '@angular/platform-browser';
import { ImageType } from '../../../../../Models/ImageType';
import { environment } from '../../../../../../environments/environment';

@Component({
  selector: 'app-outsorucing-sets-entry',
  templateUrl: './outsorucing-sets-entry.component.html',
  styleUrls: ['./outsorucing-sets-entry.component.css']
})
export class OutSorucingSetsEntryComponent implements OnInit {
  header: string;
  id: number = 0;
  outSourcingSetForm: FormGroup;
  departmentList: any[] = [];
  customersList: any[] = [];
  specificationList: any[] = [];
  subscription: Subscription;
  imgURL = "assets/images/upload-files.png";
  imageFile: any;
  imageName: any;
  baseurl = environment.reportBaseUrlExport;
  constructor(
    public domSanitizer: DomSanitizer,
    private categoryService: CategoryService,
    private setservice: SetService,
    private formBuilder: FormBuilder,
    private cssdService: CssdService,
    private homeService: HomeService,
    private alert: CommonAlertService,
    private loader: NgxSpinnerService,
    private fn: SingltonserviceService,
    private changeDetection: ChangeDetectorRef,
    private router: Router,
    private activeRoute: ActivatedRoute,
    private modalService: BsModalService,
    private location: Location) {
    this.subscription = this.fn.GetItemClickedImage().subscribe(imageData => {
      this.imageFile = imageData.image;
      this.imgURL = imageData.image.imgUrl;
    });
  }

  ngOnInit() {
    this.getDepartments();
    this.getCustomers();
    this.getSpecification();
    const routeparams = this.activeRoute.snapshot.params;
    if (routeparams.id) {
      this.id = routeparams.id;
      this.loadOutsourcingSetDetails();
    }
    this.initilizeForm();
  }

  initilizeForm(): any {
    this.outSourcingSetForm = this.formBuilder.group({
      Id: [this.id],
      BarCode: [''],
      ItemName: ['', Validators.required],
      SpecificationId: [null, Validators.required],
      ItemTypeId: [null, Validators.required],
      ExpiryValue: ['', Validators.required],
      ItemWeight: [''],
      Department: ['', Validators.required],
      Customer: ['', Validators.required],
      VendorName: ['', Validators.required],
      VendorEmailId: [''],
      VendorContact: ['', Validators.required],
      VendorCompany: ['', Validators.required],
      Notes: [''],
      ImageFilePath: ['']
    })
  }
  loadOutsourcingSetDetails() {
    let searchParams = { Id: this.id, ItemType: 0, Department: 0, Customer: 0, BarCode: '', VendorName: '', ItemName: '' }
    this.cssdService.GetOutSourcingSets(searchParams, 1, 10).subscribe(resp => {
      if (resp.status == Status.Success) {
        if (resp.data.list[0]) {
          let oldValues = resp.data.list[0];
          this.outSourcingSetForm.get('ItemName').setValue(oldValues.itemName);
          this.outSourcingSetForm.get('SpecificationId').setValue(oldValues.specificationId);
          this.outSourcingSetForm.get('ItemTypeId').setValue(oldValues.itemTypeId);
          this.outSourcingSetForm.get('ExpiryValue').setValue(oldValues.expiryValue);
          this.outSourcingSetForm.get('ItemWeight').setValue(oldValues.itemWeight);
          this.outSourcingSetForm.get('Department').setValue(oldValues.departmentId);
          this.outSourcingSetForm.get('Customer').setValue(oldValues.customerId);
          this.outSourcingSetForm.get('VendorName').setValue(oldValues.vendorName);
          this.outSourcingSetForm.get('VendorEmailId').setValue(oldValues.vendorEmailId);
          this.outSourcingSetForm.get('VendorContact').setValue(oldValues.vendorContact);
          this.outSourcingSetForm.get('VendorCompany').setValue(oldValues.vendorCompany);
          this.outSourcingSetForm.get('Notes').setValue(oldValues.notes);
          this.outSourcingSetForm.get('ImageFilePath').setValue(oldValues.imageFilePath);
          this.imageName = oldValues.imageFilePath;
          //this.outSourcingSetForm.get('Notes').setValue(oldValues.notes);
          this.LoadImage();
        }
      }
    })
  }
  LoadImage(): any {
    this.homeService.GetImageUrl(ImageType.OutsourcingSet, this.imageName).subscribe(resp => {
      if (resp.status == Status.Success) {
        this.imgURL = resp.data;
      }
    })
  }
  getDepartments(): any {
    this.setservice.GetDepartments().subscribe(resp => {
      if (resp.status == Status.Success) {
        console.log(resp.data);
        this.departmentList = resp.data;
      }
      else {
        this.departmentList = [];
      }
    })
  }

  getCustomers(): any {
    this.setservice.GetCustomers().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.customersList = resp.data;
      }
      else {
        this.customersList = [];
      }
    })
  }

  getSpecification(): any {
    this.categoryService.getAllSpecification().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.specificationList = resp.data;
      }
      else {
        this.specificationList = [];
      }
    })
  }

  saveData() {
    if (this.outSourcingSetForm.valid) {
      this.loader.show();
      let formdata = new FormData();
      if (this.imageFile) {
        formdata.append("file", this.imageFile, this.imageFile.name)
      }
      let value = this.outSourcingSetForm.value;
      for (var key in value) {
        if (value[key] == null) {
          continue;
        }
        formdata.append(key, value[key]);
      }
      this.cssdService.SaveOutSourcingSets(formdata).subscribe(resp => {
        this.loader.hide();
        if (resp.status == Status.Success) {
          this.alert.ShowSuccessAlert(resp.message);
          if (this.id == 0) {
            let refId = resp.data - (resp.data * 2); // converted into negative value to differentiate in print between outsorcing sets and normal items
            this.homeService.openPrintWindow("instrutrackapp:type=6&ref=" + refId + "&spec=''&printer=''&base=" + this.baseurl + "");
          }
          this.router.navigateByUrl("/private/outsourcing-sets/list")
        }
        else {
          this.alert.ShowErrorAlert(resp.message);
        }
      })
    }
    else {
      let obj = this.outSourcingSetForm.controls;
      Object.keys(obj).map(
        function (e) {
          return obj[e]
        }
      ).forEach((ele) => {
        ele.markAsTouched();
      })
    }
  }

  Cancel() {
    this.location.back();
  }

 

}
