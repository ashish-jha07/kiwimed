
import { UserService } from '../../../../Services/user.service';
import { ActivatedRoute, Router } from '@angular/router';
import { AbstractControl, FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Status } from '../../../../Models/response-model';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { SELECT_VALUE_ACCESSOR } from '@angular/forms/src/directives/select_control_value_accessor';
import { Categorymodel } from '../../../../Models/Categorymodel';
import { Specification } from '../../../../Models/SpecificationModel';
import { CategoryService } from '../../../../Services/category.service';
import { Component, OnInit, ChangeDetectorRef, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { HomeService } from '../../../../Services/home.service';
import { ImageType } from '../../../../Models/ImageType';
import { InstrumentService } from '../../../../Services/instrument.service';
import { UtilitiesService } from '../../../../Helpers/utilities.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { SingltonserviceService } from '../../../../Services/singltonservice.service';
import { Subscription } from 'rxjs';
import { forEach } from '@angular/router/src/utils/collection';

declare var $: any;
@Component({
  selector: 'app-categoryentry',
  templateUrl: './categoryentry.component.html',
  styleUrls: ['./categoryentry.component.css']
})
export class CategoryentryComponent implements OnInit {
  @ViewChild('file') file: ElementRef;
  categoryForm: FormGroup;
  categoryId: string;
  SpecificationList: Specification[] = [];
  Specification: Specification[] = [];
  submitted = false;
  categoryerrormessage;
  candelete: any = true;
  imgurl: string = 'assets/images/upload-files.png';
  oldurl: string;
  ImageName: any;
  instrumentlist: any;
  instrumenttype: any;
  inventory: any;
  spec: any;
  search: [''];
  pageno: number = 1;
  model;
  UserPermision: any;
  errmsg: string;
  subscription: Subscription;
  Files: any = [];
  cansubmit: any = true;
  subcategoryList: any;
  IsHide: any = true;
  duplicateerrormessage: string;
  UserPermisionButton: any;
  UserPermisionButtonInstru: any;
  btnHide = false;
  constructor(private route: ActivatedRoute, private categoryservice: CategoryService, private alertservice: CommonAlertService, private formBuilder: FormBuilder
    , private router: Router, private utility: UtilitiesService, private homeService: HomeService,
    private instrumentservice: InstrumentService, private loader: NgxSpinnerService, private userservice: UserService,
    private fn: SingltonserviceService) {
    this.route.queryParams.subscribe(params => {
      this.categoryId = params["id"];
      if (this.categoryId != null && this.categoryId != "") {
        this.LoadFormValue();
        this.LoadAllInstrument();

        this.UserPermisionButton = fn.GetObjectByMenuName('Category');

      }
      else {
        this.UserPermisionButton = { 'isDiscard': true };

      }


    })
    if (this.categoryId == null || this.categoryId == "" || this.categoryId == undefined) {
      this.UserPermisionButton = fn.GetObjectByMenuName('Category');
    }

    // this.UserPermision=fn.GetObjectByName('Category');

    this.UserPermisionButtonInstru = fn.GetObjectByMenuName('Instruments');
  }
  ngOnInit() {

    this.subscription = this.fn.GetItemClickedImage().subscribe(imageData => {
      this.Files = [];
      this.Files.push(imageData.image);
      this.imgurl = imageData.image.imgUrl;
      //this.machineItemsList.forEach(function (element) { element.unloadStatus = 2 });
    });
    this.CreateCategoryForm();
    this.loader.show();
    this.oldurl = this.imgurl;

    this.GetSpecification();
    this.loader.hide();

    if (this.categoryId == null || this.categoryId == undefined) {
      this.IsHide = false;
    }


  }
  LoadAllInstrument(): any {
    //this.loader.show();
    let value = {
      "category": this.categoryId,
      "type": 0,
      "inventory": 0,
      "spec": 0,
      "search": "",
      "Location": 0,
    };
    //let value=this.categoryId
    this.instrumentservice.GetAllInstrument(value, this.pageno).subscribe(resp => {
      if (resp.status == Status.Success) {
        this.instrumentlist = resp.data.list;

        if (resp.data.list.length > 0) {
          this.model = true;
        }
        // this.operators = resp.data.list;
        // this.pageCount = resp.data.pages;
        // this.total = resp.data.totalCount;
      }
      else {
        //this.alert.ShowErrorAlert(resp.message);
      }
      //this.loader.hide();
    });
  }
  OnFileSelect() {

    var files = this.file.nativeElement.files;
    if (this.utility.validateImage(files[0].name)) {
      if (files && files[0]) {
        var type = files[0].type;
        if (type == 'image/x-png' || type == 'image/png' || type == 'image/gif' || type == 'image/jpeg' || type == 'image/jpg') {
          var reader = new FileReader();
          reader.onloadend = () => {
            this.imgurl = reader.result.toString();
          }
          reader.readAsDataURL(files[0]);
        }
        else {
          this.file.nativeElement.files = null;
          this.imgurl = this.oldurl;
        }
      }
    }
    else {
      this.file.nativeElement.files = null;
      this.file.nativeElement.value = null;
      //this.alertservice.ShowErrorAlert("Please Upload Only Images");
      this.errmsg = "Please Upload Only Images";
      this.imgurl = 'assets/images/upload-files.png';
    }
  }
  Reset() {

    if (this.categoryId != "" && this.categoryId != null) {
      this.categoryservice.RemoveImage(this.categoryId).subscribe(resp => {
        if (resp.status == Status.Success) {
          this.alertservice.ShowSuccessAlert(resp.message);
        }
        else {
          this.alertservice.ShowErrorAlert(resp.message);
        }
      });
      this.file.nativeElement.files = null;
      this.file.nativeElement.value = null;
      this.imgurl = this.oldurl;
      this.ImageName = "";

    }

  }
  loadCategoryImage(): any {
    this.homeService.GetImageUrl(ImageType.category, this.ImageName).subscribe(resp => {
      if (resp.status == Status.Success) {
        this.imgurl = resp.data;
      }
    })
  }
  CreateCategoryForm(): any {
    this.categoryForm = this.formBuilder.group({
      Categoryname: [null, Validators.required],
      // Temperature :  [null, Validators.required],
      description: [null],
      specificationid: [null],

      subcategories: this.formBuilder.array([
        // this.formBuilder.control(null)
        this.formBuilder.group({
          subcatId: [''],
          subcategoryName: [null, Validators.required]
        })
      ])

    })
  }
  get f() { return this.categoryForm.controls; }
  Save() {

    if ((<FormArray>this.categoryForm.get('subcategories')).length == 1) {
      this.clearValidations()
    }
    else if ((<FormArray>this.categoryForm.get('subcategories')).length > 0 && this.categoryForm.value.subcategories.length > 0 && (this.categoryForm.value.subcategories[0].subcategoryName == "" || this.categoryForm.value.subcategories[0].subcategoryName == null)) {
      this.clearValidations()
    }
    else {
      this.setValidation()
    }


    let subItems = (<FormArray>this.categoryForm.get('subcategories')).controls.map(c => {

      return c.get('subcategoryName').value != null ? c.get('subcategoryName').value.toLowerCase().trim() : c.get('subcategoryName').value;

    });


    const results = [];

    subItems.forEach(element => {
      if (element !== '') {
        results.push(element);
      }
    });
    subItems = results;

    let isDuplicatesubcat = subItems.some(function (item, idx) {
      return subItems.indexOf(item) != idx
    });

    if (isDuplicatesubcat) {
      this.duplicateerrormessage = "Same sub category is not allowed";
      return;
    }
    else {
      this.duplicateerrormessage = "";
    }
    debugger
    if (subItems.length > 1 && subItems.filter(x => x == null).length > 0) {
      this.duplicateerrormessage = "Please enter the sub category or delete the empty field.";
      return;
    }
    else {
      this.duplicateerrormessage = "";
    }

    if (this.categoryForm.valid && (this.errmsg == null || this.errmsg == '')) {
      let value = this.categoryForm.value;
      // let formData=new FormData();
      if (this.categoryId != null && this.categoryId != "") {
        value.ImageName = this.ImageName;
        value.categoryId = this.categoryId;
        let formdata = new FormData();

        //let files = this.file.nativeElement.files;
        //if (files.length > 0) {
        //  for (var i = 0; i < files.length; i++) {
        //    formdata.append("file", files[i], files[i].name)
        //  }
        //}
        if (this.Files.length > 0) {
          for (var i = 0; i < this.Files.length; i++) {
            formdata.append("file", this.Files[i], this.Files[i].name)
          }
        }
        for (var key in value) {

          formdata.append(key, value[key]);

        }
        if (value.subcategories.length > 0) {
          formdata.append('SubCategorynamejSON', JSON.stringify(value.subcategories))
        }

        this.categoryservice.UpdateCategory(formdata).subscribe(resp => {
          if (resp.status == Status.Success) {
            this.loader.hide();
            this.alertservice.ShowSuccessAlert(resp.message);
            this.router.navigateByUrl('/private/categories');
            this.LoadAllInstrument();
          }
          else {
            this.alertservice.ShowErrorAlert(resp.message);
          }
        });
      }
      else {
        // let files = this.file.nativeElement.files;
        // value.ImageName = this.imgurl;
        let formdata = new FormData();
        // if (files.length > 0) {
        //   for (var i = 0; i < files.length; i++) {
        //     formdata.append("file", files[i], files[i].name)
        //   }
        // }
        for (var key in value) {
          if (value[key] == null) {
            continue;
          }
          formdata.append(key, value[key]);

        }
        if (value.subcategories.length > 0) {
          formdata.append('SubCategorynamejSON', JSON.stringify(value.subcategories))
        }
        this.categoryservice.SaveCategory(formdata).subscribe(resp => {
          if (resp.status == Status.Success) {
            this.alertservice.ShowSuccessAlert(resp.message);
            this.router.navigateByUrl('/private/categories');
          }
          else {
            this.alertservice.ShowErrorAlert(resp.message);
          }
        });
      }
    }
    else {
      let obj = this.categoryForm.controls;
      Object.keys(obj).map(
        function (e) {
          return obj[e]
        }
      ).forEach((ele) => {
        ele.markAsTouched();
      })
    }
  }
  onCategoryChange() {
    let cat = this.categoryForm.get('Categoryname');
    // if(event.target.value == null)
    // {
    //   this.categoryerrormessage= null;
    // }
    if (cat.valid) {
      this.categoryservice.CheckCategory(cat.value).subscribe(resp => {
        if (resp.status == Status.Success) {
          if (resp.message != null)
            this.categoryerrormessage = resp.message;
          // this.categoryForm.get('Categoryname').reset();
        }
        else {
          this.categoryerrormessage = null;
        }
      })
    }
  }
  LoadFormValue(): any {
    this.categoryservice.GetCategoryById(this.categoryId).subscribe(resp => {
      if (resp.status == Status.Success) {
        let value: Categorymodel = resp.data
        this.candelete = resp.data.canDelete;
        // this.categoryForm.patchValue(resp.data)
        this.categoryForm.get('Categoryname').setValue(value.categoryname);
        // this.categoryForm.get('Temperature').setValue(value.temperature);
        this.categoryForm.get('description').setValue(value.description);
        this.categoryForm.get('specificationid').setValue(value.specificationid);
        this.ImageName = resp.data.imageName;


        let subcatList = resp.data.subcategories;
        this.patchResultList(subcatList)
        this.loadCategoryImage();
        this.cansubmit = false;


      }
    })
  }

  patchResultList(subcatList) {
    let control = (this.categoryForm.controls.subcategories as FormArray).reset();
    // Following is also correct
    // let control = <FormArray>this.form.controls['resultList'];
    console.log(subcatList.length);

    subcatList.forEach((x, index) => {

      // this.at(index)
      (this.categoryForm.controls.subcategories as FormArray).push(this.formBuilder.group({
        subcatId: x.subcatId,
        subcategoryName: x.subcategoryName,

      }));
    });
    (this.categoryForm.controls.subcategories as FormArray).removeAt(0)
  }

  GetSpecification(): any {
    this.categoryservice.getAllSpecification().subscribe((resp) => {
      if (resp.status == Status.Success) {
        this.SpecificationList = resp.data;
        this.Specification = this.SpecificationList;
      }
      else {
        this.Specification = [];
      }
    });
  }
  DeleteConfirm() {
    if (this.candelete) {
      $("#categoryDeleteConfirm").modal('show');
    }
  }
  deleteCategory() {
    this.categoryservice.deleteCategory(this.categoryId).subscribe(resp => {
      if (resp.status == Status.Success) {
        this.alertservice.ShowSuccessAlert(resp.message);
        $("#categoryDeleteConfirm").modal('hide');
        this.router.navigateByUrl('/private/categories');
      }
      else {
        this.alertservice.ShowErrorAlert(resp.message);
      }
    })
  }
  EditConfirm() {
    this.cansubmit = true;
    this.IsHide = false;
    this.btnHide = true;
  }
  get subCategory() {
    return this.categoryForm.get('subcategories') as FormArray;
  }


  clearValidations(): void {

    (<FormArray>this.categoryForm.get('subcategories')).controls.forEach(c => {
      console.log(c, "test");
      c.get('subcategoryName').clearValidators()
      c.get('subcategoryName').updateValueAndValidity()
    });

  }

  setValidation(): void {
    (<FormArray>this.categoryForm.get('subcategories')).controls.forEach(c => {

      c.get('subcategoryName').setValidators(Validators.required)
      c.get('subcategoryName').updateValueAndValidity()
    });
  }
  addSubCategory() {
    // debugger
    // if(this.subCategory!=null && this.subCategory.value.length>0 && (this.subCategory.value.filter(x=>x.subcategoryName==null).length==0)){

    // }
    debugger
    if (this.subCategory.invalid) {
      this.duplicateerrormessage = "Please enter the sub category or delete the empty field.";
      return;
    }
    else if (this.subCategory.valid && this.subCategory.value != null && this.subCategory.value.length == 1 && (this.subCategory.value[0].subcategoryName == null || this.subCategory.value[0].subcategoryName == "")) {
      this.duplicateerrormessage = "Please enter the sub category or delete the empty field.";
      return;
    }
    else {
      this.subCategory.push(this.formBuilder.group({
        subcatId: [''],
        subcategoryName: [null, Validators.required]
      }));
    }


    // if(this.subCategory.invalid){
    //   return
    // }

  }

  deleteSubCategory(index: number) {
    this.subCategory.removeAt(index);
    this.duplicateerrormessage = "";
  }

  UpdateInstrument(id) {
    if (this.UserPermisionButtonInstru && this.UserPermisionButtonInstru.isView != null && this.UserPermisionButtonInstru.isView) {
      this.router.navigateByUrl("/private/instrumentedit/" + id)
    }
  }
  onKeypressEvent() {
    this.duplicateerrormessage = "";
  }

}
