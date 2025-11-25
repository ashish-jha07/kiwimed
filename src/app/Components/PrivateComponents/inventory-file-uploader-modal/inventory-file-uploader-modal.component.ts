import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { BsModalRef } from 'ngx-bootstrap';
import { FormBuilder, Validators, FormGroup } from '@angular/forms';
import { Status } from '../../../Models/response-model';
import { HomeService } from '../../../Services/home.service';
import { CommonAlertService } from '../../../Helpers/common-alert.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { UtilitiesService } from '../../../Helpers/utilities.service';

@Component({
  selector: 'app-inventory-file-uploader-modal',
  templateUrl: './inventory-file-uploader-modal.component.html',
  styleUrls: ['./inventory-file-uploader-modal.component.css']
})
export class InventoryFileUploaderModalComponent implements OnInit {

  @ViewChild('file') file: ElementRef;
  FileForm: FormGroup;
  UploadedFile: any;
  FileErrorMessage: string;

  typeid;
  entityid;

  constructor(private bsmodalRef: BsModalRef, private fb: FormBuilder, private homeservice: HomeService,
    private alert: CommonAlertService, private loader: NgxSpinnerService, private commonutility: UtilitiesService) { }

  ngOnInit() {
    console.log(this.typeid);
    console.log(this.entityid);
    this.loadForm();
  }

  Cancel() {
    this.bsmodalRef.hide();

  }

  loadForm(): any {
    this.FileForm = this.fb.group({
      Title: [null, Validators.required],
      Description: [null]
    })
  }

  OnFileSelect() {
    console.log(this.file.nativeElement.files);
    var file = this.file.nativeElement.files;

    if (file != null) {
      //if(this.commonutility.validateFile(file[0].name)){
      if (file[0].type == 'application/pdf') {
        if (this.commonutility.validateFileSige(file[0].size)) {
          this.UploadedFile = file;

        }
        else {
          this.UploadedFile = null;

          this.file.nativeElement.value = ''
          this.FileErrorMessage = "* File Size is too large, please upload file of size up to 50 MB";

        }
      }
      else {
        this.UploadedFile = null;
        this.file.nativeElement.value = '';
        //this.FileErrorMessage = "* Please Upload a valid PDF, DOC, Excel ,Image or text file only";
        this.FileErrorMessage = "* Please Upload a valid PDF file only";
      }
    }

  }

  Save() {
    if (this.FileForm.valid) {
      if (this.UploadedFile == null) {
        this.FileErrorMessage = "Please Upload a File.";
      }
      else {
        this.loader.show();

        let value = this.FileForm.value;
        value.TypeId = this.typeid;
        value.entityId = this.entityid;
        let formdata = new FormData();

        for (var key in value) {
          if (value[key] == null) {
            continue;
          }
          formdata.append(key, value[key]);
        }

        formdata.append("file", this.UploadedFile[0], this.UploadedFile.name);

        this.homeservice.UploadInventoryFile(formdata).subscribe(resp => {
          this.loader.hide();
          this.bsmodalRef.hide();

          if (resp.status == Status.Success) {
            this.alert.ShowSuccessAlert(resp.message);
          }
          else {
            this.alert.ShowErrorAlert(resp.message);

          }
        })

      }
    }
    else {
      if (this.UploadedFile == null) {
        this.FileErrorMessage = "Please Upload a File.";
      } ``
      // Object.values(this.FileForm.controls).forEach((ele)=>{
      //   ele.markAsTouched();
      // })
      let obj = this.FileForm.controls;
      Object.keys(obj).map(
        function (e) {
          return obj[e]
        }
      ).forEach((ele) => {
        ele.markAsTouched();
      })
    }
  }
}
