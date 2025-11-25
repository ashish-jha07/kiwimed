import { Component, OnInit, Input, ChangeDetectorRef, ViewChild, ElementRef } from '@angular/core';
import { SetService } from '../../../../Services/set.service';
import { TicketService } from '../../../../Services/ticket.service';
import { Status } from '../../../../Models/response-model';
import { FormGroup, FormBuilder, Validators, FormControl } from '@angular/forms';
import { NgxSpinnerService } from 'ngx-spinner';
import { CommonAlertService } from '../../../../Helpers/common-alert.service';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-createticket',
  templateUrl: './createticket.component.html',
  styleUrls: ['./createticket.component.css']
})
export class CreateTicketComponent implements OnInit {
  @ViewChild('file') file: ElementRef;
  @ViewChild('datePicker') datePicker: ElementRef;
  SelectedFiles: any[] = [];
  DepartmentList: any[] = [];
  TicketTypes: any[] = [];
  createTicketForm: FormGroup;
  errmsg: string;
  ticketId: string;
  submitted = false;
  ticketerrormessage;
  candelete: any = true;
  fileurl: string = 'assets/images/upload-files.png';
  oldurl: string;
  FileName: any;
  allowedFileTypes: Array<string> = ['image/png', 'image/jpg', 'image/gif', 'image/jpeg', 'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];

  constructor(private setservice: SetService, private ticketService: TicketService, private formBuilder: FormBuilder, private loader: NgxSpinnerService,
    private alertservice: CommonAlertService, private router: Router) {
    this.addTicketForm();
  }

  ngOnInit() {
    this.loader.show();
    this.oldurl = this.fileurl;
    this.addTicketForm();
    this.GetDepartments();
    this.GetAllTicketTypes();
    this.loader.hide();
  }

  addTicketForm(): any {
    this.createTicketForm = this.formBuilder.group({
      postedBy: [2],
      title: [null, Validators.required],
      requesterName: [null, Validators.required],
      requesterEmail: [null, Validators.required],
      ticketTypeId: [null, Validators.required],
      ticketPriority: [3, Validators.required],
      departmentId: [null, Validators.required],
      description: [null, Validators.required]

    })
  }

  Save() {
    debugger;
    if (this.createTicketForm.valid && (this.errmsg == null || this.errmsg == '')) {
      let value = this.createTicketForm.value;
      // let formData=new FormData();
      if (this.ticketId != null && this.ticketId != "") {
        value.FileName = this.FileName;
        value.ticketId = this.ticketId;
        let files = this.file.nativeElement.files;
        let formdata = new FormData();
        if (files.length > 0) {
          for (var i = 0; i < files.length; i++) {
            formdata.append("file", files[i], files[i].name)
          }
        }
        for (var key in value) {
          formdata.append(key, value[key]);
        }
        //this.ticketService.UpdateCategory(formdata).subscribe(resp => {
        //  if (resp.status == Status.Success) {
        //    this.loader.hide();
        //    this.alertservice.ShowSuccessAlert(resp.message);
        //    this.router.navigateByUrl('/private/raiseticket');
        //    //this.LoadAllInstrument();
        //  }
        //  else {
        //    this.alertservice.ShowErrorAlert(resp.message);
        //  }
        //});
      }
      else {
        let files = this.file.nativeElement.files;
        value.FileName = this.fileurl;
        const formdata = new FormData();
        if (files.length > 0) {
          for (var i = 0; i < files.length; i++) {
            formdata.append("file", files[i], files[i].name)
          }
        }
        for (var key in value) {
          if (value[key] == null) {
            continue;
          }
          formdata.append(key, value[key]);
        }

        this.ticketService.SaveTicket(formdata).subscribe(resp => {
          if (resp.status == Status.Success) {
            this.alertservice.ShowSuccessAlert(resp.message);
            this.router.navigateByUrl('/private/ticketlist');
          }
          else {
            this.alertservice.ShowErrorAlert(resp.message);
          }
        });
      }
    }
    else {
      let obj = this.createTicketForm.controls;
      Object.keys(obj).map(
        function (e) {
          return obj[e]
        }
      ).forEach((ele) => {
        ele.markAsTouched();
      })
    }
  }

  OnFileSelect() {
    debugger;
    var files: FileList = this.file.nativeElement.files;
    if (files != null && files.length > 0) {
      for (var i = 0; i < files.length; i++) {
        if (this.SelectedFiles.length > 4) {
          this.alertservice.ShowWarningAlert("You can't upload more than 5 files");
          return;
        }
        console.log(files[i].type);
        //if (files[i].type == 'image/png' || files[i].type == 'image/jpg' || files[i].type == 'image/jpeg' || files[i].type == 'application/pdf' || files[i].type == 'application/docx' || files[i].type == 'application/doc') {
        if (this.allowedFileTypes.some(x => x === files[i].type)) {
          this.SelectedFiles.push(files[i]);
        }
        else {
          //this.file.nativeElement.files[i] = null
          this.alertservice.ShowWarningAlert("This file type is not allowed.");
        }
      }
    }
    if (this.SelectedFiles.length > 0) {
      this.SelectedFiles.forEach((ele: any) => {
        var reader = new FileReader();
        reader.onloadend = () => {
          ele.fileurl = reader.result.toString();
        }
        reader.readAsDataURL(ele);
      })
    }
  }

  removeFile(file) {
    console.log(file);
    this.SelectedFiles.splice(this.SelectedFiles.indexOf(file), 1);
    console.log(this.SelectedFiles.length);
  }

  GetDepartments(): any {
    this.ticketService.GetDepartments().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.DepartmentList = resp.data;
        console.log(this.DepartmentList);
      }
      else {
        this.DepartmentList = [];
        console.log("error");
      }
    })
  }

  GetAllTicketTypes(): any {
    this.ticketService.GetAllTicketTypes().subscribe(resp => {
      if (resp.status == Status.Success) {
        this.TicketTypes = resp.data;

      }
      else {
        this.TicketTypes = [];
      }
    })
  }
}
